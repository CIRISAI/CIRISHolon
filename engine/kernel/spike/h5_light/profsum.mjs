import { readFileSync } from 'node:fs';
const p = JSON.parse(readFileSync(process.argv[2]));
const self = new Map(); const byId = new Map(p.nodes.map(n => [n.id, n]));
const cnt = new Map(); for (const s of p.samples) cnt.set(s, (cnt.get(s) || 0) + 1);
// self time
for (const [id, c] of cnt) { const n = byId.get(id); const k = n.callFrame.functionName || '(anon)'; self.set(k, (self.get(k) || 0) + c); }
// inclusive time: walk parents
const parent = new Map(); for (const n of p.nodes) for (const c of (n.children || [])) parent.set(c, n.id);
const incl = new Map();
for (const [id, c] of cnt) { const seen = new Set(); let x = id; while (x !== undefined) { const k = byId.get(x).callFrame.functionName || '(anon)'; if (!seen.has(k)) { incl.set(k, (incl.get(k) || 0) + c); seen.add(k); } x = parent.get(x); } }
const tot = p.samples.length;
const rows = [...incl.keys()].map(k => [k, (self.get(k) || 0) / tot * 100, incl.get(k) / tot * 100]).filter(r => r[2] > 0.5).sort((a, b) => b[2] - a[2]);
for (const [k, s, i] of rows.slice(0, 45)) console.log(`${k.padEnd(28)} self=${s.toFixed(1).padStart(5)}%  incl=${i.toFixed(1).padStart(5)}%`);
