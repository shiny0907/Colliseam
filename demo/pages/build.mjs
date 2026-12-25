// Builds the GitHub Pages copy of Colliseam: the whole app as plain files, with the demo database running in
// each visitor's browser (sw.mjs). nexus/ itself is never changed: the build works on a copy in .pages-build/.
//   node demo/pages/build.mjs            build into .pages-build/out
//   node demo/pages/build.mjs --serve    then serve it at http://localhost:8765/Colliseam/ to look at
// Publish by copying .pages-build/out to the gh-pages branch (see REDESIGN-HANDOFF.md).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const nexus = path.join(root, 'nexus');
const work = path.join(root, '.pages-build');
const BASE = '/Colliseam';
const DEMO_EMAIL = 'demo@colliseam.demo'; // made up: any email and password signs in, nothing leaves the browser
const DEMO_PASSWORD = 'demo1234';
const SB_EXPR = `(typeof window === "undefined" ? "http://localhost${BASE}/sb" : window.location.origin + "${BASE}/sb")`;

// ---------- 1. a fresh copy of the app ----------
const keepOut = new Set(['node_modules', '.next', 'out', 'tree-maker', 'tsconfig.tsbuildinfo']);
if (fs.existsSync(path.join(work, 'app'))) fs.rmSync(path.join(work, 'app'), { recursive: true, force: true });
const app = path.join(work, 'app');
fs.mkdirSync(app, { recursive: true });
for (const f of fs.readdirSync(nexus)) if (!keepOut.has(f)) fs.cpSync(path.join(nexus, f), path.join(app, f), { recursive: true });
fs.symlinkSync(path.join(nexus, 'node_modules'), path.join(app, 'node_modules'), 'junction');
const src = path.join(app, 'src');
const A = path.join(src, 'app');

// ---------- 2. what has no server: the middleware and the API routes ----------
fs.rmSync(path.join(src, 'middleware.ts'), { force: true });
for (const r of ['messages', 'discussions', 'projects/categories']) {
  fs.mkdirSync(path.join(src, 'demo-api', r), { recursive: true });
  fs.copyFileSync(path.join(A, 'api', r, 'route.ts'), path.join(src, 'demo-api', r, 'route.ts'));
}
fs.rmSync(path.join(A, 'api'), { recursive: true, force: true });
const walk0 = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk0(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk0(A)) if (/^route\.(ts|js)$/.test(path.basename(f))) fs.rmSync(f); // sign-in callbacks for Google and GitHub, which need a server
fs.cpSync(path.join(here, 'app'), path.join(src, 'demo-pages'), { recursive: true });
fs.writeFileSync(path.join(src, 'demo-pages', 'base.ts'), `export const BASE = ${JSON.stringify(BASE)};\n`);
fs.copyFileSync(path.join(src, 'demo-pages', 'supabase-server.ts'), path.join(src, 'utils', 'supabase', 'server.ts'));

// ---------- 3. every file: no server actions, browser stand-ins ----------
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const codeFiles = () => walk(src).filter(f => /\.(tsx?|jsx?|mdx)$/.test(f));
for (const f of codeFiles()) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  s = s.replace(/^[ \t]*["']use server["'];?[ \t]*\r?$/gm, '');
  s = s.replace(/process\.env\.NEXT_PUBLIC_SUPABASE_URL/g, SB_EXPR);
  s = s.replace(/process\.env\.NEXT_PUBLIC_BASE_URL/g, `(typeof window === "undefined" ? "http://localhost${BASE}" : window.location.origin + "${BASE}")`);
  s = s.replace(/process\.env\.SUPABASE_KEY\b/g, '"demo-anon-key"');
  s = s.replace(/process\.env\.NEXT_PUBLIC_BASE_PATH/g, JSON.stringify(BASE));   // asset() in lib/asset.ts
  s = s.replace(/from\s+["']next\/headers["']/g, 'from "@/demo-pages/headers"');
  s = s.replace(/from\s+["']next\/cache["']/g, 'from "@/demo-pages/next-cache"');
  if (f.includes(`${path.sep}demo-api${path.sep}`)) s = s.replace(/from\s+["']next\/server["']/g, 'from "@/demo-pages/next-server"');
  s = s.replace(/import\s*\{([^}]*)\}\s*from\s*["']next\/navigation["'];?/g, (m, names) => {
    const list = names.split(',').map(x => x.trim()).filter(Boolean);
    if (!list.some(n => /^useParams\b/.test(n))) return m;
    const rest = list.filter(n => !/^useParams\b/.test(n));
    return (rest.length ? `import { ${rest.join(', ')} } from "next/navigation";\n` : '') + 'import { useParams } from "@/demo-pages/params";';
  });
  s = s.replace(/(location\.href\s*=\s*)(["'])\/(?!\/)/g, `$1$2${BASE}/`);
  s = s.replace(/const DEMO = \(process\.env[^;]*;|const DEMO = \(\(typeof window[^;]*;/g, 'const DEMO = true;');
  s = s.replace(/^.*@vercel\/(analytics|speed-insights).*$/gm, '').replace(/<Analytics \/>|<SpeedInsights \/>/g, '');
  if (/[\\/]login[\\/]page\.tsx$|[\\/]LoginModal\.tsx$/.test(f)) {
    s = s.replace(/const \[email, setEmail\] = useState\(""\)/, `const [email, setEmail] = useState("${DEMO_EMAIL}")`);
    s = s.replace(/const \[password, setPassword\] = useState\(""\)/, `const [password, setPassword] = useState("${DEMO_PASSWORD}")`);
    s = s.replace(/autoComplete="(email|current-password)"/g, 'autoComplete="off"');
  }
  if (s !== before) fs.writeFileSync(f, s);
}

// ---------- 4. pages and layouts: built in the browser ----------
const isClient = s => /^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/))*\s*["']use client["']/.test(s);
function cutStatement(s, start) { // from start to the end of the statement (an export const or a function)
  const isFn = /^export\s+(async\s+)?function/.test(s.slice(start, start + 60));
  let depth = 0, inStr = null;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) { if (c === '\\') i++; else if (c === inStr) inStr = null; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
    if (c === '/' && s[i + 1] === '/') { const j = s.indexOf('\n', i); if (j < 0) return s.length; i = j - 1; continue; }
    if ('({['.includes(c)) depth++;
    else if (')}]'.includes(c)) { depth--; if (isFn && depth === 0 && c === '}') return i + 1; }
    else if (!isFn && depth === 0 && c === ';') return i + 1;
    else if (!isFn && depth === 0 && c === '\n') {
      const so = s.slice(start, i).trimEnd(), next = s.slice(i).trimStart()[0] || '';
      if (/[^=,(+\-*/&|?:]$/.test(so) && /=/.test(so) && !'.?:+-*/&|'.includes(next)) return i + 1;
    }
  }
  return s.length;
}
function stripServerExports(s) {
  const re = /export\s+(?:const\s+(?:metadata|viewport|dynamic|revalidate|runtime|fetchCache|dynamicParams|preferredRegion|maxDuration)\b|(?:async\s+)?function\s+(?:generateMetadata|generateStaticParams|generateViewport)\b)/;
  let m;
  while ((m = re.exec(s))) s = s.slice(0, m.index) + s.slice(cutStatement(s, m.index));
  return s;
}
function shimAsync(s) {
  const m = s.match(/^export\s+default\s+async\s+function\s*([A-Za-z_$][\w$]*)?\s*\(/m);
  if (!m) return s;
  const name = m[1] || 'ServerPage';
  s = s.replace(m[0], `async function __Server_${name}(`);
  return s + `\nimport { serverShim as __serverShim } from "@/demo-pages/ServerShim";\nconst __Shimmed_${name} = __serverShim(__Server_${name}, ${JSON.stringify(name)});\nexport default __Shimmed_${name};\n`;
}
function makeClient(s) { return isClient(s) ? s : '"use client";\n' + s; }
function wrapRoute(s, pattern, isPage, ts) {
  const T = ts ? ': any' : '', AS = ts ? ' as any' : ''; // the real names and ?query from the address, not the ones the build used
  let target;
  let m;
  if ((m = s.match(/^export\s+default\s+function\s+([A-Za-z_$][\w$]*)\s*\(/m))) { s = s.replace(/^export\s+default\s+function\s+/m, 'function '); target = m[1]; }
  else if ((m = s.match(/^export\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/m))) { s = s.replace(m[0], ''); target = m[1]; }
  else { s = s.replace(/^export\s+default\s+/m, 'const __Default = '); target = '__Default'; }
  s += `\nimport { createElement as __h, Suspense as __Suspense } from "react";\nimport { useSearchParams as __useSearchParams } from "next/navigation";\nimport { useRouteParams as __useRouteParams, thenable as __thenable } from "@/demo-pages/params";\n`;
  if (!isPage) return s + `export default function __Route(props${T}) {\n  const p = __useRouteParams(${JSON.stringify(pattern)});\n  return __h(${target}${AS}, { ...props, params: __thenable(p) });\n}\n`;
  return s + `function __RouteInner(props${T}) {\n  const p = __useRouteParams(${JSON.stringify(pattern)});\n  const q = __useSearchParams();\n  return __h(${target}${AS}, { ...props, params: __thenable(p), searchParams: __thenable(Object.fromEntries(q ? Array.from(q.entries()) : [])) });\n}\nexport default function __Route(props${T}) {\n  return __h(__Suspense, { fallback: null }, __h(__RouteInner, props));\n}\n`;
}
const routeOf = dir => '/' + path.relative(A, dir).split(path.sep).filter(x => x && !/^\(.*\)$/.test(x)).map(x => (/^\[.*\]$/.test(x) ? ':' + x.slice(1, -1) : x)).join('/');
const ROUTE_FILE = /^(page|layout|template|loading|error|not-found|default)\.(tsx|jsx|ts|js|mdx)$/;

for (const f of codeFiles()) {
  if (f.endsWith('.mdx')) continue;
  const base = path.basename(f);
  const inApp = f.startsWith(A + path.sep);
  const isRoute = inApp && ROUTE_FILE.test(base);
  const isRootLayout = path.dirname(f) === A && /^layout\./.test(base);
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  if (isRootLayout) {
    s = s.replace(/^export\s+default\s+async\s+function/m, 'export default function');
  } else if (isRoute && !/^(error|global-error)\./.test(base)) {
    s = stripServerExports(s);
    s = shimAsync(s);
    s = makeClient(s);
    const route = routeOf(path.dirname(f));
    const isPage = /^page\./.test(base);
    if (isPage || route.includes('/:')) s = wrapRoute(s, route, isPage, /\.tsx?$/.test(f));
  } else if (/^export\s+default\s+async\s+function/m.test(s) && !isClient(s) && /\.(tsx|jsx)$/.test(f)) {
    s = makeClient(shimAsync(s));
  }
  if (s !== before) fs.writeFileSync(f, s);
}

// every folder like [projectname]: a layout that tells the build to make one page, named "_"
const dirs = walk(A).map(f => path.dirname(f)).filter((d, i, a) => a.indexOf(d) === i);
const allDirs = new Set();
for (const d of dirs) { let x = d; while (x.startsWith(A)) { allDirs.add(x); x = path.dirname(x); } }
for (const d of allDirs) {
  const name = path.basename(d);
  if (!/^\[[^.\]]+\]$/.test(name)) continue;
  const param = name.slice(1, -1);
  const existing = fs.readdirSync(d).find(x => /^layout\.(tsx|jsx|ts|js)$/.test(x));
  let inner = '';
  if (existing) {
    const ext = path.extname(existing);
    fs.renameSync(path.join(d, existing), path.join(d, 'layout.client' + ext));
    inner = `import Inner from "./layout.client";\n`;
  }
  fs.writeFileSync(path.join(d, 'layout.tsx'),
    `${inner}export function generateStaticParams() {\n  return [{ ${JSON.stringify(param)}: "_" }];\n}\nexport default function DemoLayout({ children }: { children: React.ReactNode }) {\n  return ${existing ? '<Inner>{children}</Inner>' : '<>{children}</>'};\n}\n`);
}

// the address patterns, most specific first (for the service worker and useParams)
const ROUTES = walk(A).filter(f => /^page\.(tsx|jsx|ts|js|mdx)$/.test(path.basename(f))).map(f => routeOf(path.dirname(f)))
  .filter((r, i, a) => a.indexOf(r) === i)
  .map(r => ({ segs: r.split('/').filter(Boolean) }))
  .sort((a, b) => a.segs.filter(s => s.startsWith(':')).length - b.segs.filter(s => s.startsWith(':')).length || b.segs.length - a.segs.length);
fs.writeFileSync(path.join(src, 'demo-pages', 'routes.ts'), `export const ROUTES: { segs: string[] }[] = ${JSON.stringify(ROUTES)};\n`);

// Follows the demo data: when any of these files change, visitors' saved copies start over
const DATA_VERSION = createHash('sha256').update(['seed.mjs', 'fake-data.mjs', 'schema.json'].map(f => fs.readFileSync(path.join(root, 'demo', f), 'utf8').replace(/\r\n/g, '\n')).join('\n')).digest('hex').slice(0, 10);

// ---------- 5. the first visit: the service worker set up; signed in, the landing and sign-in pages go to Home ----------
const BOOT = `(function(){var B=${JSON.stringify(BASE)};var k="sb-"+location.hostname.split(".")[0]+"-auth-token";var signed=document.cookie.indexOf(k+"=")>=0||document.cookie.indexOf(k+".0=")>=0;
if(/[?&]reset-demo/.test(location.search)&&navigator.serviceWorker&&navigator.serviceWorker.controller){document.documentElement.classList.add("demo-boot");var ch=new MessageChannel();ch.port1.onmessage=function(){location.replace(B+"/home/")};navigator.serviceWorker.controller.postMessage("reset-demo",[ch.port2]);return;}
var p=location.pathname.slice(B.length).replace(/\\/$/,"")||"/";
if(signed&&(p==="/"||p==="/login"||p==="/signup")){location.replace(B+"/home/");return;}
if(!("serviceWorker" in navigator))return;
var reg=navigator.serviceWorker.register(B+"/sw.js",{scope:B+"/"});
// someone who was here before: when a newer demo takes over as the page opens, show it right away (not while they type)
if(navigator.serviceWorker.controller){var went=false;navigator.serviceWorker.addEventListener("controllerchange",function(){var a=document.activeElement;if(went||performance.now()>12000||location.pathname===B+"/"||(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.value))return;went=true;location.reload()});return;}
var n=+(sessionStorage.getItem("demo-boot")||0);if(n>2)return;sessionStorage.setItem("demo-boot",String(n+1));
document.documentElement.classList.add("demo-boot");
reg.then(function(){return navigator.serviceWorker.ready}).then(function(){location.reload()}).catch(function(){document.documentElement.classList.remove("demo-boot")});
})();`;
{
  const f = fs.readdirSync(A).find(x => /^layout\.(tsx|jsx)$/.test(x));
  let s = fs.readFileSync(path.join(A, f), 'utf8');
  s = `import DemoBoot from "@/demo-pages/Boot";\n` + s;
  s = s.replace(/<html([^>]*)>/, `<html$1>\n      <head>\n        <style>{"html.demo-boot body{visibility:hidden}"}</style>\n        <script dangerouslySetInnerHTML={{ __html: ${JSON.stringify(BOOT)} }} />\n      </head>`);
  s = s.replace(/<body([^>]*)>/, '<body$1>\n        <DemoBoot />');
  fs.writeFileSync(path.join(A, f), s);
}

// ---------- 6. build ----------
fs.writeFileSync(path.join(app, 'next.config.mjs'), `import createMDX from "@next/mdx";
const nextConfig = {
  output: "export",
  basePath: ${JSON.stringify(BASE)},
  trailingSlash: true,
  reactStrictMode: false,
  devIndicators: false,
  transpilePackages: ["three"],
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};
export default createMDX({})(nextConfig);
`);
if (!process.argv.includes('--no-build')) {
  execSync('node node_modules/next/dist/bin/next build', { cwd: app, stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
  const out = path.join(work, 'out');
  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(app, 'out'), out, { recursive: true });
  fs.cpSync(path.join(root, 'demo', 'images'), path.join(out, 'demo-images'), { recursive: true });
  fs.writeFileSync(path.join(out, '.nojekyll'), '');
  const version = Date.now().toString(36);
  execSync(`"${path.join(root, 'demo', 'node_modules', '.bin', 'esbuild')}" "${path.join(here, 'sw.mjs')}" --bundle --minify --format=iife --outfile="${path.join(out, 'sw.js')}" --define:__BASE__=${JSON.stringify(JSON.stringify(BASE))} --define:__VERSION__=${JSON.stringify(JSON.stringify(DATA_VERSION))} --define:__ROUTES__=${JSON.stringify(JSON.stringify(ROUTES.filter(r => r.segs.some(s => s.startsWith(':')))))} --loader:.json=json`, { stdio: 'inherit', cwd: path.join(root, 'demo') });
  console.log('Built', out, version);
}

// ---------- 7. look at it ----------
if (process.argv.includes('--serve')) {
  const out = path.join(work, 'out');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
  http.createServer((req, res) => { // behaves like GitHub Pages: folders get index.html, anything else 404.html
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!p.startsWith(BASE + '/')) { res.writeHead(404); return res.end('not found'); }
    let f = path.join(out, p.slice(BASE.length));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
      f = path.join(f, 'index.html');
    }
    if (!fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end(fs.readFileSync(path.join(out, '404.html'))); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  }).listen(8765, () => console.log(`Serving http://localhost:8765${BASE}/`));
}
