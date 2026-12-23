// A small stand-in for Colliseam's old Supabase, for looking around the app locally.
// It answers logins, database reads and writes (kept in memory), RPC calls and storage,
// using the made-up data in seed.mjs. Nothing here talks to the internet.
// Run: node demo/server.mjs   (listens on http://localhost:54321)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { seed, DEMO_USER, rpc as rpcHandlers } from './seed.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(fs.readFileSync(path.join(here, 'schema.json'), 'utf8'));
const PORT = Number(process.env.PORT || 54321);
const VERBOSE = process.env.QUIET ? false : true;

// ---------- data ----------
const db = {};
for (const name of Object.keys(schema.tables)) db[name] = [];
for (const [name, rows] of Object.entries(seed)) db[name] = rows.map(r => ({ ...r }));
const nextIds = {};
const newId = (table, col = 'id') => {
  const t = schema.tables[table];
  const type = t?.columns?.[col] || 'string';
  if (type.startsWith('number')) {
    nextIds[table] ??= Math.max(0, ...db[table].map(r => Number(r[col]) || 0)) + 1;
    return nextIds[table]++;
  }
  return crypto.randomUUID();
};

// ---------- auth ----------
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const EXP = 4102444800; // year 2100
const ACCESS = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: DEMO_USER.id, email: DEMO_USER.email, role: 'authenticated', aud: 'authenticated', exp: EXP, iat: 1700000000, session_id: 'demo' })}.ZGVtbw`;
const authUser = {
  id: DEMO_USER.id, aud: 'authenticated', role: 'authenticated', email: DEMO_USER.email,
  email_confirmed_at: '2024-03-10T12:00:00Z', confirmed_at: '2024-03-10T12:00:00Z', last_sign_in_at: new Date().toISOString(),
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: { full_name: DEMO_USER.full_name, user_name: DEMO_USER.username, avatar_url: DEMO_USER.avatar_url },
  identities: [], created_at: '2024-03-10T12:00:00Z', updated_at: new Date().toISOString(), is_anonymous: false,
};
const session = () => ({ access_token: ACCESS, token_type: 'bearer', expires_in: EXP - Math.floor(Date.now() / 1000), expires_at: EXP, refresh_token: 'demo-refresh', user: authUser });
const signedIn = req => (req.headers.authorization || '').includes(ACCESS);

// ---------- select parsing ----------
function splitTop(s, sep = ',') {
  const out = []; let depth = 0, cur = '', q = false;
  for (const ch of s) {
    if (ch === '"') q = !q;
    if (!q && ch === '(') depth++;
    if (!q && ch === ')') depth--;
    if (!q && depth === 0 && ch === sep) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim() !== '') out.push(cur);
  return out.map(x => x.trim()).filter(Boolean);
}
function parseSelect(s) {
  if (!s) return [{ star: true }];
  return splitTop(s.replace(/\s+/g, ' ')).map(item => {
    const m = item.match(/^(?:([\w ]+):)?\s*([\w]+)((?:![\w]+)*)\s*\(([\s\S]*)\)$/);
    if (m) {
      const hints = m[3].split('!').filter(Boolean);
      const name = m[2];
      if (name === 'count' && m[4].trim() === '') return { agg: 'count', alias: m[1]?.trim() || 'count' };
      return { embed: name, alias: m[1]?.trim() || name, inner: hints.includes('inner'), hint: hints.find(h => h !== 'inner' && h !== 'left'), sub: parseSelect(m[4]) };
    }
    if (item === '*') return { star: true };
    const a = item.match(/^(?:([\w ]+):)?\s*([\w]+)((?:->>?'?[\w]+'?)*)(?:::\w+)?$/);
    if (a) {
      const jp = [...(a[3] || '').matchAll(/->>?'?([\w]+)'?/g)].map(x => x[1]);
      if (a[2] === 'count' && !jp.length) return { agg: 'count', alias: a[1]?.trim() || 'count', bare: true };
      return { col: a[2], alias: a[1]?.trim() || (jp.length ? jp[jp.length - 1] : a[2]), jp };
    }
    return { col: item, alias: item, jp: [] };
  });
}

// ---------- relationships ----------
function resolveEmbed(from, e) {
  const T = schema.tables[from] || { columns: {}, rels: [] };
  const name = e.embed, hint = e.hint;
  // many-to-one from this table
  let rel = T.rels.find(r => hint && (r.fk === hint || r.col === hint) && (r.ref === name || r.col === name || r.fk === name))
    || T.rels.find(r => r.col === name)
    || (hint ? T.rels.find(r => r.ref === name && (r.fk === hint || r.col === hint)) : null)
    || T.rels.find(r => r.ref === name);
  if (rel) return { kind: 'one', table: rel.ref, local: rel.col, remote: rel.refCol || 'id' };
  // one-to-many into another table
  const target = schema.tables[name];
  if (target) {
    const back = target.rels.filter(r => r.ref === from);
    const r = (hint && back.find(b => b.fk === hint || b.col === hint)) || back[0];
    if (r) return { kind: r.one ? 'one' : 'many', table: name, local: r.refCol || 'id', remote: r.col };
    // through a join table: from -> join -> name
    for (const [jn, jt] of Object.entries(schema.tables)) {
      const a = jt.rels.find(x => x.ref === from), b = jt.rels.find(x => x.ref === name);
      if (a && b && jn !== from && jn !== name) return { kind: 'through', table: name, join: jn, joinLocal: a.col, joinRemote: b.col, local: a.refCol || 'id', remote: b.refCol || 'id' };
    }
  }
  // guess by column naming
  if (T.columns[name + '_id'] && db[name]) return { kind: 'one', table: name, local: name + '_id', remote: 'id' };
  if (db[name]) return { kind: 'many', table: name, local: 'id', remote: from.replace(/s$/, '') + '_id' };
  return null;
}
const eq = (a, b) => a != null && b != null && String(a) === String(b);
function shape(table, rows, sel, filters) {
  return rows.map(row => shapeRow(table, row, sel, filters)).filter(Boolean);
}
function shapeRow(table, row, sel, filters, prefix = '') {
  const out = {};
  for (const s of sel) {
    if (s.star) Object.assign(out, row);
    else if (s.col) {
      let v = row[s.col];
      for (const k of s.jp) v = v == null ? null : (typeof v === 'string' ? safeJson(v) : v)?.[k];
      out[s.alias] = v === undefined ? null : v;
    } else if (s.agg === 'count') {
      out[s.alias] = 1;
    } else if (s.embed) {
      const r = resolveEmbed(table, s);
      const key = prefix + s.alias, key2 = prefix + s.embed;
      const sub = filters.filter(f => f.path === key || f.path === key2);
      const subOrder = filters.order?.[key] || filters.order?.[key2];
      const subLimit = filters.limit?.[key] ?? filters.limit?.[key2];
      if (!r) { out[s.alias] = null; continue; }
      let rel;
      if (r.kind === 'through') {
        const ids = db[r.join].filter(j => eq(j[r.joinLocal], row[r.local])).map(j => String(j[r.joinRemote]));
        rel = db[r.table].filter(x => ids.includes(String(x[r.remote])));
      } else rel = db[r.table].filter(x => eq(x[r.remote], row[r.local]));
      rel = rel.filter(x => sub.every(f => test(x, f)));
      if (subOrder) rel = sortRows(rel, subOrder);
      if (subLimit != null) rel = rel.slice(0, subLimit);
      const isCount = s.sub.length === 1 && s.sub[0].agg === 'count';
      if (isCount) { out[s.alias] = [{ count: rel.length }]; continue; }
      const shaped = rel.map(x => shapeRow(r.table, x, s.sub, filters, key + '.'));
      if (r.kind === 'one') {
        out[s.alias] = shaped[0] ?? null;
        if (s.inner && !shaped.length) return null;
        if (sub.length && !shaped.length) return null; // filtering on an embedded column acts like inner
      } else {
        out[s.alias] = shaped;
        if (s.inner && !shaped.length) return null;
      }
    }
  }
  return out;
}
const safeJson = s => { try { return JSON.parse(s); } catch { return null; } };

// ---------- filters ----------
function parseValue(v) { return v; }
function parseFilter(key, raw) {
  let neg = false, v = raw;
  if (v.startsWith('not.')) { neg = true; v = v.slice(4); }
  const i = v.indexOf('.');
  const op = i < 0 ? v : v.slice(0, i);
  const val = i < 0 ? '' : v.slice(i + 1);
  const dot = key.lastIndexOf('.');
  return { path: dot < 0 ? '' : key.slice(0, dot), col: dot < 0 ? key : key.slice(dot + 1), op, val, neg };
}
function parseLogic(s) { // "(a.eq.1,b.eq.2,and(c.eq.3,d.eq.4))"
  return splitTop(s.replace(/^\(|\)$/g, '')).map(p => {
    const m = p.match(/^(not\.)?(and|or)\(([\s\S]*)\)$/);
    if (m) return { logic: m[2], neg: !!m[1], parts: parseLogic('(' + m[3] + ')') };
    const k = p.indexOf('.');
    return parseFilter(p.slice(0, k), p.slice(k + 1));
  });
}
const unq = s => s.replace(/^"|"$/g, '');
function test(row, f) {
  if (f.logic) {
    const r = f.logic === 'or' ? f.parts.some(p => test(row, p)) : f.parts.every(p => test(row, p));
    return f.neg ? !r : r;
  }
  const v = row[f.col];
  let r;
  const val = unq(decodeURIComponent(f.val));
  switch (f.op) {
    case 'eq': r = val === 'true' || val === 'false' ? String(!!v) === val : eq(v, val); break;
    case 'neq': r = !eq(v, val); break;
    case 'gt': r = v != null && (isNaN(v) ? String(v) > val : Number(v) > Number(val)); break;
    case 'gte': r = v != null && (isNaN(v) ? String(v) >= val : Number(v) >= Number(val)); break;
    case 'lt': r = v != null && (isNaN(v) ? String(v) < val : Number(v) < Number(val)); break;
    case 'lte': r = v != null && (isNaN(v) ? String(v) <= val : Number(v) <= Number(val)); break;
    case 'is': r = val === 'null' ? v == null : val === 'true' ? v === true : val === 'false' ? v === false : v == null; break;
    case 'in': { const list = splitTop(val.replace(/^\(|\)$/g, '')).map(unq); r = list.some(x => eq(v, x)); break; }
    case 'like': case 'ilike': {
      const re = new RegExp('^' + val.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/[%*]/g, '.*') + '$', f.op === 'ilike' ? 'i' : '');
      r = v != null && re.test(String(v)); break;
    }
    case 'cs': { const want = val.startsWith('{') ? val.slice(1, -1).split(',').map(unq) : (safeJson(val) || []); r = Array.isArray(v) ? want.every(w => v.map(String).includes(String(w))) : v && typeof v === 'object' ? Object.entries(safeJson(val) || {}).every(([k, x]) => eq(v[k], x)) : false; break; }
    case 'cd': { const want = val.slice(1, -1).split(',').map(unq); r = Array.isArray(v) && v.every(x => want.includes(String(x))); break; }
    case 'ov': { const want = val.slice(1, -1).split(',').map(unq); r = Array.isArray(v) && v.some(x => want.includes(String(x))); break; }
    case 'fts': case 'plfts': case 'phfts': case 'wfts': r = v != null && String(v).toLowerCase().includes(val.replace(/^.*\)/, '').toLowerCase().split(/[ &|']+/)[0]); break;
    default: r = true;
  }
  return f.neg ? !r : r;
}
function sortRows(rows, order) {
  const keys = order.split(',').map(s => { const [col, ...mods] = s.split('.'); return { col, desc: mods.includes('desc'), nullsFirst: mods.includes('nullsfirst') }; });
  return [...rows].sort((a, b) => {
    for (const k of keys) {
      const x = a[k.col], y = b[k.col];
      if (x == null && y == null) continue;
      if (x == null) return k.nullsFirst ? -1 : 1;
      if (y == null) return k.nullsFirst ? 1 : -1;
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      if (c) return k.desc ? -c : c;
    }
    return 0;
  });
}

// ---------- http ----------
function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise(r => { let s = ''; req.on('data', d => s += d); req.on('end', () => r(s)); });
}
function log(...a) { if (VERBOSE) console.log(new Date().toISOString().slice(11, 19), ...a); }

const IMG_DIR = path.join(here, 'images');
const { createAvatar } = await import('@dicebear/core');
const styles = await import('@dicebear/collection');
const hueOf = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 360;
const BG = ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c7f0d8'];
function avatarSvg(filePath) {
  const [bucket] = filePath.split('/');
  const seedText = filePath.replace(/\.[a-z]+$/i, '');
  if (bucket === 'avatars') {
    const i = hueOf(seedText) % BG.length;
    return createAvatar(styles.notionists, { seed: seedText.split('/').pop(), backgroundColor: [BG[i]], size: 256 }).toString();
  }
  if (bucket === 'projects' || bucket === 'communities') {
    if (/thumbnail|banner/.test(filePath)) return gradientSvg(seedText, 1200, 630);
    return createAvatar(styles.shapes, { seed: seedText, size: 256 }).toString();
  }
  return gradientSvg(seedText, 1500, 500);
}
function gradientSvg(seedText, w, h) {
  const a = hueOf(seedText), b = (a + 60) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${a} 60% 35%)"/><stop offset="1" stop-color="hsl(${b} 65% 55%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * 0.8}" cy="${h * 0.3}" r="${h * 0.45}" fill="#fff" opacity=".08"/><circle cx="${w * 0.15}" cy="${h * 0.9}" r="${h * 0.35}" fill="#fff" opacity=".06"/></svg>`;
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Content-Profile, Preference-Applied');
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,HEAD,OPTIONS', 'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] || '*', 'Access-Control-Max-Age': '86400' });
    return res.end();
  }
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;
  try {
    // ---- auth ----
    if (p.startsWith('/auth/v1/')) {
      const what = p.slice(9);
      log('AUTH', req.method, what + url.search);
      if (what === 'token' || what === 'signup' || what === 'verify') return send(res, 200, session());
      if (what === 'user') return signedIn(req) ? send(res, 200, authUser) : send(res, 401, { code: 401, error_code: 'no_authorization', msg: 'This endpoint requires a valid Bearer token' });
      if (what === 'logout') return send(res, 204);
      if (what === 'settings') return send(res, 200, { external: { email: true, github: true, google: true }, disable_signup: false });
      if (what === 'authorize') { res.writeHead(302, { Location: 'http://localhost:3000/home' }); return res.end(); }
      return send(res, 200, {});
    }
    // ---- storage ----
    if (p.startsWith('/storage/v1/')) {
      const m = p.match(/^\/storage\/v1\/(?:object|render\/image)\/(?:public|sign|authenticated)\/(.+)$/);
      if (m) {
        const file = path.join(IMG_DIR, decodeURIComponent(m[1]));
        if (file.startsWith(IMG_DIR) && fs.existsSync(file) && fs.statSync(file).isFile()) {
          const ext = path.extname(file).toLowerCase();
          res.writeHead(200, { 'Content-Type': { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' }[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' });
          return fs.createReadStream(file).pipe(res);
        }
        res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'max-age=3600' });
        return res.end(avatarSvg(decodeURIComponent(m[1])));
      }
      // uploads: POST/PUT /storage/v1/object/<bucket>/<path> with the raw file as the body
      const up = p.match(/^\/storage\/v1\/object\/(?!public\/|sign\/|list\/)(.+)$/);
      if (up && (req.method === 'POST' || req.method === 'PUT')) {
        const rel = decodeURIComponent(up[1]);
        const file = path.join(IMG_DIR, rel);
        if (!file.startsWith(IMG_DIR)) return send(res, 400, { error: 'bad path' });
        const chunks = [];
        for await (const c of req) chunks.push(c);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, Buffer.concat(chunks));
        log('UPLOAD', rel, Buffer.concat(chunks).length, 'bytes');
        return send(res, 200, { Key: rel, path: rel.split('/').slice(1).join('/'), id: crypto.randomUUID() });
      }
      log('STORAGE', req.method, p);
      if (p.includes('/object/list')) return send(res, 200, []);
      return send(res, 200, { Key: p, path: p.split('/').slice(4).join('/'), id: crypto.randomUUID() });
    }
    // ---- rpc ----
    const rpcM = p.match(/^\/rest\/v1\/rpc\/(\w+)$/);
    if (rpcM) {
      const fn = rpcM[1];
      const args = req.method === 'GET' ? Object.fromEntries(url.searchParams) : safeJson(await readBody(req)) || {};
      const h = rpcHandlers[fn];
      const result = h ? h(args, db) : [];
      log('RPC ', fn, JSON.stringify(args).slice(0, 120), h ? '' : '(no handler, returned [])');
      return send(res, 200, result === undefined ? null : result);
    }
    // ---- tables ----
    const tm = p.match(/^\/rest\/v1\/(\w+)$/);
    if (tm) {
      const table = tm[1];
      if (!db[table]) { log('REST', req.method, table, 'UNKNOWN TABLE'); return send(res, 404, { code: '42P01', message: `relation "public.${table}" does not exist` }); }
      const prefer = req.headers.prefer || '';
      const accept = req.headers.accept || '';
      const sel = parseSelect(url.searchParams.get('select'));
      const filters = []; filters.order = {}; filters.limit = {};
      let order = null, limit = null, offset = 0, onConflict = null;
      for (const [k, v] of url.searchParams) {
        if (k === 'select' || k === 'columns') continue;
        if (k === 'order') { order = v; continue; }
        if (k.endsWith('.order')) { filters.order[k.slice(0, -6)] = v; continue; }
        if (k === 'limit') { limit = Number(v); continue; }
        if (k.endsWith('.limit')) { filters.limit[k.slice(0, -6)] = Number(v); continue; }
        if (k === 'offset') { offset = Number(v); continue; }
        if (k === 'on_conflict') { onConflict = v; continue; }
        if (k === 'or' || k === 'and' || k.endsWith('.or') || k.endsWith('.and')) {
          const logic = k.endsWith('or') ? 'or' : 'and';
          const pathPart = k.includes('.') ? k.slice(0, k.lastIndexOf('.')) : '';
          const f = { logic, parts: parseLogic(v), path: pathPart };
          filters.push(f); continue;
        }
        filters.push(parseFilter(k, v));
      }
      if (req.headers.range && limit == null) {
        const [a, b] = req.headers.range.split('-').map(Number);
        offset = a; limit = b - a + 1;
      }
      const top = filters.filter(f => !f.path);
      const matches = () => db[table].filter(r => top.every(f => test(r, f)));
      let rows, status = 200;
      const method = req.method;
      if (method === 'GET' || method === 'HEAD') {
        rows = matches();
      } else if (method === 'POST') {
        const body = safeJson(await readBody(req));
        const items = Array.isArray(body) ? body : [body || {}];
        const upsert = prefer.includes('resolution=merge-duplicates') || prefer.includes('resolution=ignore-duplicates');
        const keys = (onConflict || 'id').split(',');
        rows = items.map(item => {
          if (upsert) {
            const ex = db[table].find(r => keys.every(k => item[k] != null && eq(r[k], item[k])));
            if (ex) { if (!prefer.includes('ignore-duplicates')) Object.assign(ex, item, { updated_at: ex.updated_at !== undefined ? new Date().toISOString() : undefined }); return ex; }
          }
          const cols = schema.tables[table].columns;
          const row = { ...item };
          if (cols.id && row.id == null) row.id = newId(table);
          if (cols.created_at && row.created_at == null) row.created_at = new Date().toISOString();
          if (cols.updated_at && row.updated_at == null) row.updated_at = new Date().toISOString();
          db[table].push(row);
          return row;
        });
        status = 201;
      } else if (method === 'PATCH' || method === 'PUT') {
        const body = safeJson(await readBody(req)) || {};
        rows = matches();
        rows.forEach(r => Object.assign(r, body));
      } else if (method === 'DELETE') {
        rows = matches();
        db[table] = db[table].filter(r => !rows.includes(r));
      }
      let shaped = shape(table, rows, sel, filters);
      if (order) shaped = sortRows(shaped, order);
      const total = shaped.length;
      if (offset) shaped = shaped.slice(offset);
      if (limit != null) shaped = shaped.slice(0, limit);
      const headers = {};
      if (/count=(exact|planned|estimated)/.test(prefer)) headers['Content-Range'] = shaped.length ? `${offset}-${offset + shaped.length - 1}/${total}` : `*/${total}`;
      const qs = [...url.searchParams].filter(([k]) => k !== 'select').map(([k, v]) => `${k}=${v}`).join('&');
      log('REST', method.padEnd(6), table.padEnd(24), `${shaped.length} rows`, qs.slice(0, 140), url.searchParams.get('select') ? ' select=' + url.searchParams.get('select').replace(/\s+/g, ' ').slice(0, 160) : '');
      if (method === 'HEAD') return send(res, 200, undefined, headers);
      if (method !== 'GET' && !prefer.includes('return=representation')) return send(res, method === 'POST' ? 201 : 204, undefined, headers);
      if (accept.includes('vnd.pgrst.object')) {
        if (shaped.length !== 1) return send(res, 406, { code: 'PGRST116', details: `The result contains ${shaped.length} rows`, hint: null, message: 'JSON object requested, multiple (or no) rows returned' });
        return send(res, status, shaped[0], headers);
      }
      return send(res, status, shaped, headers);
    }
    if (p.startsWith('/realtime/')) return send(res, 404, {});
    log('OTHER', req.method, p);
    return send(res, 404, { message: 'not found' });
  } catch (e) {
    console.error('ERROR', req.method, req.url, e);
    return send(res, 500, { message: String(e.message || e) });
  }
});
server.on('upgrade', (req, socket) => socket.destroy()); // no live updates in the demo
server.listen(PORT, () => console.log(`Colliseam demo database running on http://localhost:${PORT}`));
