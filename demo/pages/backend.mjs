// The demo database, run inside the visitor's browser (by sw.js) for the GitHub Pages copy of Colliseam.
// The same answers as demo/server.mjs gives on a computer: logins, reads and writes, RPC calls. Each visitor
// keeps their own copy, saved in their browser, so nobody sees anybody else's changes.
// The query code below is copied from server.mjs; keep the two in step.
let db = {};
let schema = { tables: {} };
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


// ---------- requests ----------
const b64u = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const EXP = 4102444800; // year 2100

export function createBackend({ schema: sch, seed, rpc: rpcHandlers, DEMO_USER, saved }) {
  schema = sch;
  db = {};
  for (const name of Object.keys(schema.tables)) db[name] = [];
  if (saved) Object.assign(db, saved);
  else for (const [name, rows] of Object.entries(seed)) db[name] = rows.map(r => ({ ...r }));
  for (const k of Object.keys(nextIds)) delete nextIds[k];

  const ACCESS = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: DEMO_USER.id, email: DEMO_USER.email, role: 'authenticated', aud: 'authenticated', exp: EXP, iat: 1700000000, session_id: 'demo' })}.ZGVtbw`;
  const authUser = {
    id: DEMO_USER.id, aud: 'authenticated', role: 'authenticated', email: DEMO_USER.email,
    email_confirmed_at: '2024-03-10T12:00:00Z', confirmed_at: '2024-03-10T12:00:00Z', last_sign_in_at: new Date().toISOString(),
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { full_name: DEMO_USER.full_name, user_name: DEMO_USER.username, avatar_url: DEMO_USER.avatar_url },
    identities: [], created_at: '2024-03-10T12:00:00Z', updated_at: new Date().toISOString(), is_anonymous: false,
  };
  const session = () => ({ access_token: ACCESS, token_type: 'bearer', expires_in: EXP - Math.floor(Date.now() / 1000), expires_at: EXP, refresh_token: 'demo-refresh', user: authUser });

  const json = (status, body, headers = {}) => ({ status, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? null : typeof body === 'string' ? body : JSON.stringify(body) });

  // path: what follows the database address, like /rest/v1/profiles. Returns { status, headers, body, changed }.
  function handle(method, path, search, headers, bodyText) {
    const url = new URL(path + search, 'http://demo');
    const p = url.pathname;
    const h = k => headers.get(k) || '';
    if (p.startsWith('/auth/v1/')) {
      const what = p.slice(9);
      if (what === 'token' || what === 'signup' || what === 'verify') return json(200, session());
      if (what === 'user') return h('authorization').includes(ACCESS) ? json(200, authUser) : json(401, { code: 401, error_code: 'no_authorization', msg: 'This endpoint requires a valid Bearer token' });
      if (what === 'logout') return json(204);
      if (what === 'settings') return json(200, { external: { email: true, github: true, google: true }, disable_signup: false });
      return json(200, {});
    }
    const rpcM = p.match(/^\/rest\/v1\/rpc\/(\w+)$/);
    if (rpcM) {
      const args = method === 'GET' ? Object.fromEntries(url.searchParams) : safeJson(bodyText) || {};
      const fn = rpcHandlers[rpcM[1]];
      const result = fn ? fn(args, db) : [];
      return { ...json(200, result === undefined ? null : result), changed: true };
    }
    const tm = p.match(/^\/rest\/v1\/(\w+)$/);
    if (!tm) return json(404, { message: 'not found' });
    const table = tm[1];
    if (!db[table]) return json(404, { code: '42P01', message: `relation "public.${table}" does not exist` });
    const prefer = h('prefer'), accept = h('accept');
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
        filters.push({ logic, parts: parseLogic(v), path: k.includes('.') ? k.slice(0, k.lastIndexOf('.')) : '' });
        continue;
      }
      filters.push(parseFilter(k, v));
    }
    if (h('range') && limit == null) { const [a, b] = h('range').split('-').map(Number); offset = a; limit = b - a + 1; }
    const top = filters.filter(f => !f.path);
    const matches = () => db[table].filter(r => top.every(f => test(r, f)));
    let rows, status = 200;
    if (method === 'GET' || method === 'HEAD') rows = matches();
    else if (method === 'POST') {
      const body = safeJson(bodyText);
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
      const body = safeJson(bodyText) || {};
      rows = matches();
      rows.forEach(r => Object.assign(r, body));
    } else if (method === 'DELETE') {
      rows = matches();
      db[table] = db[table].filter(r => !rows.includes(r));
    }
    const changed = method !== 'GET' && method !== 'HEAD';
    let shaped = shape(table, rows, sel, filters);
    if (order) shaped = sortRows(shaped, order);
    const total = shaped.length;
    if (offset) shaped = shaped.slice(offset);
    if (limit != null) shaped = shaped.slice(0, limit);
    const out = {};
    if (/count=(exact|planned|estimated)/.test(prefer)) out['Content-Range'] = shaped.length ? `${offset}-${offset + shaped.length - 1}/${total}` : `*/${total}`;
    if (method === 'HEAD') return { ...json(200, undefined, out), changed };
    if (method !== 'GET' && !prefer.includes('return=representation')) return { ...json(method === 'POST' ? 201 : 204, undefined, out), changed };
    if (accept.includes('vnd.pgrst.object')) {
      if (shaped.length !== 1) return { ...json(406, { code: 'PGRST116', details: `The result contains ${shaped.length} rows`, hint: null, message: 'JSON object requested, multiple (or no) rows returned' }), changed };
      return { ...json(status, shaped[0], out), changed };
    }
    return { ...json(status, shaped, out), changed };
  }
  return { handle, data: () => db };
}
