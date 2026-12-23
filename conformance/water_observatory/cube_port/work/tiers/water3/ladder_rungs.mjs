import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
const rows = [];
for (const f of fs.readdirSync(dir)) {
  if (!f.startsWith('ladder.') || !f.endsWith('.json')) continue;
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  let span = null, below = null, rel = null, standing = j.standing;
  const find = (o) => { if (o && typeof o === 'object') { if (Array.isArray(o.span_z)) span = o.span_z; for (const v of Object.values(o)) find(v); } };
  find(j);
  if (j.below) { below = j.below.id ?? j.below; rel = j.below.relation ?? null; }
  rows.push({ id: j.id, span, standing, below: typeof below === 'string' ? below : JSON.stringify(below), rel });
}
rows.sort((a, b) => (a.span?.[0] ?? 99) - (b.span?.[0] ?? 99));
rows.forEach((r, i) => console.log(String(i).padStart(2), r.id.padEnd(28), JSON.stringify(r.span).padEnd(16), String(r.standing).padEnd(9), r.rel ?? '', r.below ?? ''));
