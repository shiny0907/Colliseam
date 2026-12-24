// The service worker for the GitHub Pages copy of Colliseam (built by demo/pages/build.mjs into sw.js).
// GitHub Pages only hands out files, so this stands in for the server, inside each visitor's browser:
//   <base>/sb/...      the demo database (backend.mjs), each visitor's own copy, kept in IndexedDB
//   storage pictures   uploads kept in IndexedDB, the demo's pictures, or a drawn avatar or gradient
//   /path without the base, like /icons/x.svg: served from <base>/path
//   pages that GitHub doesn't have, like <base>/project/StudySync/: the page built for /project/_/
import { createBackend } from './backend.mjs';
import { seed, rpc, DEMO_USER } from '../seed.mjs';
import schema from '../schema.json';
import { createAvatar } from '@dicebear/core';
import { notionists, shapes } from '@dicebear/collection';

/* global __BASE__, __ROUTES__, __VERSION__ */
const BASE = __BASE__;
const SB = BASE + '/sb';
const ROUTES = __ROUTES__; // [{ segs: ['project', ':projectname', 'settings'] }], most specific first
const KEEP_DAYS = 3; // a visitor's copy starts over after this many days away

// ---------- IndexedDB ----------
const idb = new Promise((resolve, reject) => {
  const r = indexedDB.open('colliseam-demo', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); };
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
const tx = async (store, mode, fn) => {
  const d = await idb;
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
  });
};
const get = (store, k) => tx(store, 'readonly', s => s.get(k));
const put = (store, k, v) => tx(store, 'readwrite', s => s.put(v, k));

// ---------- the database ----------
let backendP = null;
function backend() {
  return backendP ??= (async () => {
    let saved = null;
    try {
      const rec = await get('kv', 'db');
      if (rec && rec.version === __VERSION__ && Date.now() - rec.at < KEEP_DAYS * 86400000) saved = rec.data;
    } catch (e) { /* start fresh */ }
    // the demo data names pictures at the computer's demo address; here they live under <base>/sb
    const here = JSON.parse(JSON.stringify(seed).split('http://localhost:54321').join(self.location.origin + SB));
    return createBackend({ schema, seed: here, rpc, DEMO_USER, saved });
  })();
}
const save = b => put('kv', 'db', { version: __VERSION__, at: Date.now(), data: b.data() }).catch(() => {});

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Content-Range, Content-Profile, Preference-Applied' };

async function database(request, url) {
  const path = url.pathname.slice(SB.length);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': '*', 'Access-Control-Allow-Headers': '*' } });
  if (path.startsWith('/storage/v1/')) return storage(request, path);
  if (path.startsWith('/realtime/')) return new Response('{}', { status: 404 });
  const b = await backend();
  const body = request.method === 'GET' || request.method === 'HEAD' ? null : await request.text();
  const r = b.handle(request.method, path, url.search, request.headers, body);
  if (r.changed) await save(b);
  return new Response(r.status === 204 ? null : r.body, { status: r.status, headers: { ...cors, ...r.headers } });
}

// ---------- pictures ----------
const hueOf = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 360;
const BG = ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', 'c7f0d8'];
function gradientSvg(seedText, w, h) {
  const a = hueOf(seedText), b = (a + 60) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${a} 60% 35%)"/><stop offset="1" stop-color="hsl(${b} 65% 55%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * 0.8}" cy="${h * 0.3}" r="${h * 0.45}" fill="#fff" opacity=".08"/><circle cx="${w * 0.15}" cy="${h * 0.9}" r="${h * 0.35}" fill="#fff" opacity=".06"/></svg>`;
}
function drawn(filePath) {
  const [bucket] = filePath.split('/');
  const seedText = filePath.replace(/\.[a-z]+$/i, '');
  if (bucket === 'avatars') {
    const i = hueOf(seedText) % BG.length;
    return createAvatar(notionists, { seed: seedText.split('/').pop(), backgroundColor: [BG[i]], size: 256 }).toString();
  }
  if (bucket === 'projects' || bucket === 'communities') {
    if (/thumbnail|banner/.test(filePath)) return gradientSvg(seedText, 1200, 630);
    return createAvatar(shapes, { seed: seedText, size: 256 }).toString();
  }
  return gradientSvg(seedText, 1500, 500);
}
async function storage(request, path) {
  const shown = path.match(/^\/storage\/v1\/(?:object|render\/image)\/(?:public|sign|authenticated)\/(.+)$/);
  if (shown) {
    const file = decodeURIComponent(shown[1]);
    const up = await get('files', file).catch(() => null);
    if (up) return new Response(up.blob, { headers: { 'Content-Type': up.type || 'application/octet-stream', ...cors } });
    const own = await fetch(BASE + '/demo-images/' + file.split('/').map(encodeURIComponent).join('/'));
    if (own.ok) return own;
    return new Response(drawn(file), { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'max-age=3600', ...cors } });
  }
  const upM = path.match(/^\/storage\/v1\/object\/(?!public\/|sign\/|list\/)(.+)$/);
  if (upM && (request.method === 'POST' || request.method === 'PUT')) {
    const rel = decodeURIComponent(upM[1]);
    let blob, type = request.headers.get('content-type') || '';
    if (type.includes('multipart/form-data')) {
      const form = await request.formData();
      for (const v of form.values()) if (v instanceof Blob) { blob = v; type = v.type; }
    } else blob = await request.blob();
    await put('files', rel, { blob, type });
    return new Response(JSON.stringify({ Key: rel, path: rel.split('/').slice(1).join('/'), id: crypto.randomUUID() }), { headers: { 'Content-Type': 'application/json', ...cors } });
  }
  if (path.includes('/object/list')) return new Response('[]', { headers: { 'Content-Type': 'application/json', ...cors } });
  return new Response(JSON.stringify({ Key: path, path: path.split('/').slice(4).join('/'), id: crypto.randomUUID() }), { headers: { 'Content-Type': 'application/json', ...cors } });
}

// ---------- pages ----------
// /project/StudySync/general/ -> /project/_/general/ when GitHub has no page for it.
function stand_in(rest) {
  const m = rest.match(/^(.*?)(\/index\.txt|\.txt|\/)?$/);
  const segs = m[1].split('/').filter(Boolean);
  for (const r of ROUTES) {
    if (r.segs.length !== segs.length) continue;
    if (r.segs.every((s, i) => s.startsWith(':') || s === segs[i])) {
      const mapped = '/' + r.segs.map((s, i) => (s.startsWith(':') ? '_' : segs[i])).join('/');
      if (mapped === '/' + segs.join('/')) return null;
      return mapped + (m[2] === '.txt' || m[2] === '/index.txt' ? '/index.txt' : '/');
    }
  }
  return null;
}
async function page(request, url) {
  const res = await fetch(request);
  if (res.status !== 404) return res;
  const mapped = stand_in(url.pathname.slice(BASE.length));
  if (!mapped) return res;
  const alt = await fetch(BASE + mapped + url.search, { headers: request.headers, credentials: 'same-origin' });
  return alt.ok ? new Response(alt.body, { status: 200, headers: alt.headers }) : res;
}

// <base>/?reset-demo asks for this: the visitor's copy goes back to the demo as it started
self.addEventListener('message', e => {
  if (e.data !== 'reset-demo') return;
  e.waitUntil((async () => {
    backendP = null;
    await tx('kv', 'readwrite', st => st.clear()).catch(() => {});
    await tx('files', 'readwrite', st => st.clear()).catch(() => {});
    e.ports[0]?.postMessage('done');
  })());
});
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith(SB + '/')) return e.respondWith(database(e.request, url));
  if (e.request.method !== 'GET') return;
  if (url.pathname !== BASE && !url.pathname.startsWith(BASE + '/')) {
    // a path the app wrote without the base, like /icons/bell.svg
    return e.respondWith(fetch(BASE + url.pathname + url.search));
  }
  e.respondWith(page(e.request, url));
});
