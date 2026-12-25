// probe2.mjs -- the record's kinetic temperature by depth: by cell layer and by 3 A bins of the oxygen's z
import { fresh, begin, genRow, sums, tempOf, KB } from './lib.mjs';
const s = begin(fresh());
const byL = [[], [], [], []], byZ = {};
for (let q = 0; q < 1296; q++) { const r = genRow(s, q); const home = r.grp >= 0 ? r.grp : r.cell; byL[Math.floor(home / 81)].push(r); const b = Math.floor((r.r[2] - s.floor) / 3.0); (byZ[b] ??= []).push(r); }
for (let iz = 0; iz < 4; iz++) { const t = sums(byL[iz]); console.log(`layer ${iz}: ${t.n} molecules, T ${tempOf(t.K, t.n).toFixed(2)} K`); }
for (const b of Object.keys(byZ).sort((a, c) => a - c)) { const t = sums(byZ[b]); console.log(`z from ${(s.floor + 3 * b).toFixed(1)} to ${(s.floor + 3 * b + 3).toFixed(1)}: ${t.n} molecules, T ${tempOf(t.K, t.n).toFixed(2)} K`); }
const all = sums(Array.from({ length: 1296 }, (_, q) => genRow(s, q)));
console.log(`all: T ${tempOf(all.K, all.n).toFixed(2)} K; the 144 of the first tile:`);
// the frame's box classes
for (const [name, c] of [['low', s.cz - 5], ['mid', s.cz], ['top', s.cz + 5]]) { const rows = []; for (let q = 0; q < 1296; q++) { const r = genRow(s, q); if (Math.abs(r.r[2] - c) <= s.half) rows.push(r); } const t = sums(rows); console.log(`oxygen within ${s.half.toFixed(2)} A of z = ${c.toFixed(2)} (${name}): ${t.n} molecules, T ${tempOf(t.K, t.n).toFixed(2)} K`); }
process.exit(0);
