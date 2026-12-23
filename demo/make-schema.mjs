// Reads Colliseam's generated Supabase types (UTF-16) and writes schema.json:
// { tables: { name: { columns: {col: type}, rels: [{col, ref, refCol}] } }, functions: [...] }
import fs from 'node:fs';
const src = fs.readFileSync(process.argv[2]);
const text = (src[0] === 0xff && src[1] === 0xfe ? src.toString('utf16le') : src.toString('utf8')).replace(/^\uFEFF/, '').replace(/\r/g, '');
const lines = text.split('\n');
const out = { tables: {}, functions: [] };
let section = null, table = null, block = null, rel = null;
for (const raw of lines) {
  const ind = raw.match(/^ */)[0].length, l = raw.trim();
  if (ind === 4 && /^(Tables|Views|Functions|Enums|CompositeTypes): \{/.test(l)) { section = l.split(':')[0]; continue; }
  if (ind === 6 && /^[a-z_0-9]+: \{$/.test(l)) {
    const name = l.split(':')[0];
    if (section === 'Tables' || section === 'Views') { table = out.tables[name] = { view: section === 'Views', columns: {}, rels: [] }; }
    else if (section === 'Functions') { out.functions.push(name); table = null; }
    else table = null;
    continue;
  }
  if (!table) continue;
  if (ind === 8) { block = l.split(':')[0]; continue; }
  if (block === 'Row' && ind === 10) { const m = l.match(/^([a-zA-Z_0-9]+)\??: (.*)$/); if (m) table.columns[m[1]] = m[2]; }
  if (block === 'Relationships') {
    if (l === '{') rel = {};
    const m = l.match(/^(foreignKeyName|columns|referencedRelation|referencedColumns|isOneToOne): (.*)$/);
    if (m && rel) rel[m[1]] = m[2];
    if (l.startsWith('}') && rel && rel.referencedRelation) {
      const arr = s => (s.match(/"([^"]+)"/g) || []).map(x => x.slice(1, -1));
      table.rels.push({ fk: arr(rel.foreignKeyName)[0], col: arr(rel.columns)[0], ref: arr(rel.referencedRelation)[0], refCol: arr(rel.referencedColumns)[0], one: rel.isOneToOne === 'true' });
      rel = null;
    }
  }
}
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
for (const [n, t] of Object.entries(out.tables)) console.log(n.padEnd(30), Object.keys(t.columns).length + ' cols', t.rels.map(r => `${r.col}->${r.ref}`).join(', '));
console.log('functions:', out.functions.join(', '));
