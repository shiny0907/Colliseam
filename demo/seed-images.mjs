// Makes the pictures used by the demo posts (design-system shots, logo ideas, app screens, a trail map).
// Run: node demo/seed-images.mjs  ->  demo/images/seed/*.svg (served at /storage/v1/object/public/seed/<name>)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'images', 'seed');
fs.mkdirSync(out, { recursive: true });
const F = `font-family="Inter, 'Segoe UI', Arial, sans-serif"`;
const svg = (w, h, body, bg = '#111111') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const text = (x, y, s, size, fill = '#fff', weight = 600, anchor = 'start', extra = '') => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${s}</text>`;
const files = {};

// ---------- Shiny: design system for a team of 7 ----------
{
  const blues = ['#EEF3FD', '#D3E0FA', '#A8C2F4', '#7CA3EE', '#5A8BEA', '#4178E6', '#3461BD', '#284B93', '#1C3568', '#11203F'];
  const grays = ['#FFFFFF', '#E5E5E5', '#B3B3B3', '#808080', '#4D4D4D', '#333333', '#222222', '#151515', '#111111', '#000000'];
  let b = text(100, 150, 'Color tokens', 64, '#fff', 700) + text(100, 205, 'One blue, ten steps. Every screen uses these names, never a raw hex.', 28, '#9A9A9A', 400);
  const row = (list, y, prefix) =>
    list
      .map((c, i) => {
        const x = 100 + i * 142;
        const step = i === 0 ? 50 : i * 100;
        return `<rect x="${x}" y="${y}" width="126" height="190" rx="18" fill="${c}" stroke="#2A2A2A"/>` + text(x, y + 232, `${prefix}-${step}`, 22, '#E6E6E6', 600) + text(x, y + 264, c, 20, '#7A7A7A', 400);
      })
      .join('');
  b += row(blues, 290, 'blue') + row(grays, 680, 'gray');
  b += `<rect x="100" y="1060" width="1400" height="2" fill="#262626"/>` + text(100, 1120, 'primary = blue-500   ·   surface = gray-700   ·   border = gray-500', 26, '#8FB4FF', 500);
  files['ds-colors.svg'] = svg(1600, 1200, b);
}
{
  const btn = (x, y, w, label, fill, color, r, stroke = 'none', size = 26) => `<rect x="${x}" y="${y}" width="${w}" height="72" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` + text(x + w / 2, y + 46, label, size, color, 600, 'middle');
  let b = `<rect x="800" y="0" width="800" height="1200" fill="#151515"/>`;
  b += text(100, 150, 'Before', 56, '#fff', 700) + text(100, 200, '3 buttons, 5 blues, 4 corner sizes', 26, '#9A9A9A', 400);
  b += btn(100, 300, 300, 'Submit', '#2F6BFF', '#fff', 6) + btn(100, 420, 360, 'Save changes', '#5B8DEF', '#fff', 22, 'none', 24) + btn(100, 540, 260, 'Continue', '#1E4FC2', '#DDE7FF', 0) + btn(100, 660, 320, 'Join project', '#3B82F6', '#fff', 12, 'none', 30) + btn(100, 780, 280, 'Cancel', 'none', '#6EA0FF', 4, '#6EA0FF');
  b += text(900, 150, 'After', 56, '#fff', 700) + text(900, 200, 'One shape, three levels', 26, '#9A9A9A', 400);
  b += btn(900, 300, 300, 'Primary', '#4178E6', '#fff', 36) + btn(900, 420, 300, 'Secondary', '#FFFFFF', '#111', 36) + btn(900, 540, 300, 'Tertiary', '#262626', '#fff', 36) + btn(900, 660, 300, 'Outline', 'none', '#fff', 36, '#4D4D4D');
  b += text(900, 860, 'Height 72 · radius full · 26 semibold', 24, '#8FB4FF', 500);
  files['ds-buttons.svg'] = svg(1600, 1200, b);
}
{
  const steps = [4, 8, 12, 16, 24, 32, 48, 64];
  let b = text(100, 150, 'Spacing', 64, '#fff', 700) + text(100, 205, 'Multiples of 4. Nothing in between.', 28, '#9A9A9A', 400);
  steps.forEach((s, i) => {
    const y = 300 + i * 100;
    b += text(100, y + 40, `space-${i + 1}`, 26, '#E6E6E6', 600) + text(330, y + 40, `${s}px`, 26, '#7A7A7A', 400) + `<rect x="480" y="${y + 6}" width="${s * 15}" height="48" rx="10" fill="#4178E6"/>`;
  });
  files['ds-spacing.svg'] = svg(1600, 1200, b);
}
{
  const sizes = [['Display', 88, 700], ['Heading 1', 56, 700], ['Heading 2', 40, 700], ['Heading 3', 30, 600], ['Body', 24, 400], ['Caption', 19, 500]];
  let b = text(100, 150, 'Type', 64, '#fff', 700) + text(100, 205, 'Inter, six sizes', 28, '#9A9A9A', 400);
  let y = 330;
  sizes.forEach(([n, s, w]) => {
    b += text(100, y, n, 22, '#7A7A7A', 500) + text(420, y, `Build together ${s}`, s, '#fff', w);
    y += s + 70;
  });
  files['ds-type.svg'] = svg(1600, 1200, b);
}

// ---------- Sofia: Beatboard logo explorations ----------
{
  const word = (fill = '#fff') => text(600, 1000, 'beatboard', 92, fill, 800, 'middle', 'letter-spacing="-2"');
  const caption = (n) => text(80, 120, n, 34, '#ffffffAA', 600);
  // 1. waveform
  let bars = '';
  for (let i = 0; i < 23; i++) {
    const h = 60 + Math.round(Math.abs(Math.sin(i * 0.55)) * 300 + (i % 3) * 30);
    bars += `<rect x="${196 + i * 36}" y="${520 - h / 2}" width="22" height="${h}" rx="11" fill="#fff"/>`;
  }
  files['beatboard-waveform.svg'] = svg(1200, 1200, `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7B3FE4"/><stop offset="1" stop-color="#E4407B"/></linearGradient></defs><rect width="1200" height="1200" fill="url(#g)"/>${caption('1 · Waveform')}${bars}${word()}`);
  // 2. grid (a step sequencer)
  const lit = new Set([0, 5, 10, 15, 2, 7, 12, 4]);
  let cells = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells += `<rect x="${340 + c * 136}" y="${250 + r * 136}" width="112" height="112" rx="24" fill="${lit.has(r * 4 + c) ? '#FFD23F' : '#2B2B2B'}"/>`;
  files['beatboard-grid.svg'] = svg(1200, 1200, `${caption('2 · Grid')}${cells}${word()}`, '#161616');
  // 3. B monogram
  const mono = `<path d="M420 230 h220 a150 150 0 0 1 60 287 a165 165 0 0 1 -50 323 h-230 z" fill="none" stroke="#111" stroke-width="64" stroke-linejoin="round"/><circle cx="560" cy="380" r="34" fill="#111"/><circle cx="580" cy="680" r="34" fill="#111"/>`;
  files['beatboard-monogram.svg'] = svg(1200, 1200, `${caption('3 · B monogram').replace('#ffffffAA', '#111111AA')}${mono}${word('#111')}`, '#F4EFE6');
}

// ---------- Maya: recipe app onboarding screens ----------
{
  const phone = (inner, accent = '#2FA36B') => svg(900, 1800, `<rect x="40" y="40" width="820" height="1720" rx="90" fill="#FAF7F2"/><rect x="330" y="70" width="240" height="44" rx="22" fill="#111"/>${inner}<rect x="300" y="1690" width="300" height="10" rx="5" fill="#11111133"/>`.replace(/ACCENT/g, accent), '#0D0D0D');
  const btn = (y, label) => `<rect x="120" y="${y}" width="660" height="120" rx="60" fill="ACCENT"/>` + text(450, y + 76, label, 40, '#fff', 700, 'middle');
  files['pantry-welcome.svg'] = phone(`<circle cx="450" cy="620" r="230" fill="#E3F4EA"/><text x="450" y="700" font-size="220" text-anchor="middle">🥕</text>${text(450, 1040, 'Cook with what', 64, '#111', 800, 'middle')}${text(450, 1120, 'you already have', 64, '#111', 800, 'middle')}${text(450, 1210, 'Take a photo of your fridge, get recipes.', 34, '#666', 400, 'middle')}${btn(1440, 'Get started')}`);
  const corner = (x, y, dx, dy) => `<path d="M${x} ${y + dy * 90} V${y} H${x + dx * 90}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`;
  files['pantry-snap.svg'] = phone(`<rect x="40" y="40" width="820" height="1720" rx="90" fill="#2B3A33"/><rect x="140" y="300" width="620" height="900" rx="30" fill="#3D5247"/><rect x="220" y="420" width="200" height="300" rx="20" fill="#E9D8A6"/><rect x="460" y="460" width="220" height="140" rx="20" fill="#EE9B6B"/><rect x="460" y="640" width="220" height="200" rx="20" fill="#94D2BD"/><rect x="220" y="760" width="200" height="320" rx="20" fill="#F2F2F2"/>${corner(140, 300, 1, 1)}${corner(760, 300, -1, 1)}${corner(140, 1200, 1, -1)}${corner(760, 1200, -1, -1)}${text(450, 220, 'Snap your fridge', 52, '#fff', 800, 'middle')}${text(450, 1290, 'Fit everything inside the corners', 34, '#ffffffCC', 400, 'middle')}<circle cx="450" cy="1500" r="96" fill="none" stroke="#fff" stroke-width="12"/><circle cx="450" cy="1500" r="74" fill="#fff"/>`);
  const card = (y, emoji, name, meta) => `<rect x="100" y="${y}" width="700" height="200" rx="36" fill="#fff" stroke="#EAE4DA" stroke-width="3"/><rect x="130" y="${y + 30}" width="140" height="140" rx="28" fill="#F3EDE3"/><text x="200" y="${y + 128}" font-size="76" text-anchor="middle">${emoji}</text>${text(300, y + 92, name, 38, '#111', 700)}${text(300, y + 146, meta, 30, '#777', 400)}`;
  files['pantry-results.svg'] = phone(`${text(100, 250, 'We found 8 things', 34, '#2FA36B', 700)}${text(100, 330, 'You can cook', 64, '#111', 800)}${card(420, '🍳', 'Veggie frittata', '20 min · uses 5 of 8')}${card(660, '🥗', 'Carrot slaw', '10 min · uses 4 of 8')}${card(900, '🍝', 'Tomato pasta', '25 min · uses 3 of 8')}${card(1140, '🥞', 'Banana pancakes', '15 min · uses 3 of 8')}${btn(1440, 'See all 12 recipes')}`);
}

// ---------- Leo: TrailMate map ----------
{
  let topo = '';
  for (let i = 0; i < 9; i++) topo += `<ellipse cx="${980 + i * 8}" cy="${430 + i * 6}" rx="${120 + i * 70}" ry="${80 + i * 48}" fill="none" stroke="#2E4A3A" stroke-width="3"/>`;
  for (let i = 0; i < 5; i++) topo += `<ellipse cx="330" cy="760" rx="${80 + i * 60}" ry="${50 + i * 40}" fill="none" stroke="#2E4A3A" stroke-width="3"/>`;
  const route = `<path d="M180 880 C 360 820, 420 640, 600 620 S 860 520, 980 430" fill="none" stroke="#FFB020" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 26"/>`;
  const pin = `<circle cx="980" cy="430" r="26" fill="#FFB020"/><circle cx="980" cy="430" r="10" fill="#14231B"/><circle cx="180" cy="880" r="18" fill="#fff"/>`;
  const panel = `<rect x="1120" y="680" width="400" height="240" rx="28" fill="#0E1712" stroke="#2E4A3A" stroke-width="2"/>${text(1160, 750, 'Eagle Peak Loop', 34, '#fff', 700)}${text(1160, 800, '6.4 km · 2 h 10 min', 26, '#9FB8A8', 400)}${text(1160, 870, '↑ 540 m', 30, '#FFB020', 700)}`;
  files['trailmate-map.svg'] = svg(1600, 1000, `${topo}${route}${pin}${panel}${text(80, 110, 'TrailMate', 44, '#fff', 800)}`, '#14231B');
}

for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(out, name), body);
console.log('wrote', Object.keys(files).length, 'pictures to', out);
