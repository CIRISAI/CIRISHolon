// doubling.mjs -- from a saved diffusion.mjs output: the slope's gain per doubling of time, per reader.
// usage: node doubling.mjs <out file>
// A walk with <r^2> ~ t ln t gains a fixed amount per doubling; a power law t^alpha gains a fixed factor 2^(alpha-1).
import { readFileSync } from 'node:fs';
const txt = readFileSync(process.argv[2], 'utf8').split('\n');
console.log(txt[0]);
let name = null; const rows = {};
for (const line of txt) {
  if (line.startsWith('## ')) { name = line.slice(3).split(':')[0]; rows[name] = {}; continue; }
  const t = line.trim().split(/\s+/);
  if (name && /^\d+$/.test(t[0]) && t.length >= 17) rows[name][Number(t[0])] = { slope: Number(t[14]), alpha: Number(t[16]) };
}
for (const [n, r] of Object.entries(rows)) {
  const parts = [];
  for (const [a, b] of [[10, 20], [20, 40], [30, 60], [40, 80], [60, 120], [80, 160]]) if (r[a] && r[b]) parts.push(`${a}->${b}: +${(r[b].slope - r[a].slope).toFixed(5)} (x${(r[b].slope / r[a].slope).toFixed(4)})`);
  console.log(`${n.padEnd(8)} slope gain per doubling of time, cells^2/frame: ${parts.join('; ')}`);
}
