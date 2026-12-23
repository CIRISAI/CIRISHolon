import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const rows = [];
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.json')) continue;
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  rows.push({ id: j.id, standing: j.standing, status: j.status, below: (j.below||[]).map(b => `${b.id}:${b.relation}`), span: j.draw && j.draw.span_z, unit: j.carrier && j.carrier.unit_log10_m });
}
const lad = rows.filter(r => r.id.startsWith('ladder.')).sort((a,b) => (a.span?a.span[0]:99) - (b.span?b.span[0]:99));
console.log('ladder rungs:', lad.length);
lad.forEach((r,i) => console.log(i, r.id, r.standing, JSON.stringify(r.span), 'below=', r.below.join(',')));
const tiers = rows.filter(r => r.id.startsWith('tiers.') || r.id.startsWith('sectors.'));
console.log('\ntiers/sectors:');
tiers.forEach(r => console.log(r.id, r.standing, r.status, 'below=', r.below.join(',')));
// path from water down the below links
const byId = Object.fromEntries(rows.map(r => [r.id, r]));
function down(id, seen=[]) { const r = byId[id]; if (!r) return [...seen, id+'(missing)']; const s=[...seen, id]; if (!r.below.length) return s; return r.below.map(b => down(b.split(':')[0], s)); }
console.log('\nchains below ladder.water:'); console.log(JSON.stringify(down('ladder.water')));
console.log('chains below tiers.continuum:'); console.log(JSON.stringify(down('tiers.continuum')));
