// Points the local copy of Colliseam at the demo database instead of the old Supabase.
// Safe to run more than once. Undo everything with: git checkout nexus/src nexus/next.config.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'nexus');
const OLD = 'https://yerinlyysexrpzplasnt.supabase.co';
const NEW = 'http://localhost:54321';

let files = 0, hits = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (!/\.(jsx?|tsx?|mjs|mdx)$/.test(e.name)) continue;
    const s = fs.readFileSync(f, 'utf8');
    if (!s.includes(OLD)) continue;
    const n = s.split(OLD).length - 1;
    fs.writeFileSync(f, s.split(OLD).join(NEW));
    files++; hits += n;
  }
})(path.join(root, 'src'));
console.log(`Pointed ${hits} picture links in ${files} files at the demo database`);

// Show pictures straight from the demo database (it serves SVG avatars)
const cfgPath = path.join(root, 'next.config.mjs');
let cfg = fs.readFileSync(cfgPath, 'utf8');
if (!cfg.includes('reactStrictMode')) {
  cfg = cfg.replace('const nextConfig = {', 'const nextConfig = {\n  reactStrictMode: false, // demo: no double-loading in developer mode');
  fs.writeFileSync(cfgPath, cfg);
  console.log('next.config.mjs: strict mode off');
}
if (!cfg.includes('unoptimized: true')) {
  cfg = cfg.replace('images: {', 'images: {\n    unoptimized: true, // demo: load pictures directly');
  fs.writeFileSync(cfgPath, cfg);
  console.log('next.config.mjs: pictures load directly');
}

// Settings for the demo (this file is ignored by git)
fs.writeFileSync(path.join(root, '.env.local'), [
  '# Demo settings: the app talks to demo/server.mjs, not a real database',
  `NEXT_PUBLIC_SUPABASE_URL=${NEW}`,
  'NEXT_PUBLIC_SUPABASE_ANON_KEY=demo-anon-key',
  'SUPABASE_KEY=demo-service-key',
  'SUPABASE_PROJ_ID=demo',
  'NEXT_PUBLIC_BASE_URL=http://localhost:3000',
  '',
].join('\n'));
console.log('Wrote nexus/.env.local');
