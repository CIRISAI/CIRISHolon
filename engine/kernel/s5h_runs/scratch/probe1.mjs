import { fresh, begin, f64, i32, genRow, genColumns, GEN5, MOL5, R5 } from './lib.mjs';
const s = begin(fresh());
console.log('side', s.side, 'E', s.E, 'floor', s.floor, 'ceil', s.ceil, 'cz', s.cz, 'half', s.half, 'n', s.X.m_n(), 'steps', s.X.m_steps(), 'closes', s.X.m_closes());
const zs = [], cells = {};
let lone = 0;
const dw = {};
for (let q = 0; q < 1296; q++) { const r = genRow(s, q); zs.push(r.r[2]); const iz = Math.floor(r.cell / 81); cells[iz] = (cells[iz] ?? 0) + 1; dw[r.dwell] = (dw[r.dwell] ?? 0) + 1; }
zs.sort((a, b) => a - b);
console.log('oxygen z: min', zs[0], 'max', zs[1295], 'median', zs[648]);
const h = new Array(16).fill(0); for (const z of zs) h[Math.min(15, Math.max(0, Math.floor((z - s.floor) / 1.0)))]++;
console.log('z histogram, 1 A bins from the floor:', h.join(' '));
console.log('cells by layer iz:', JSON.stringify(cells), 'dwell:', JSON.stringify(dw));
// element sizes in the record
const el = {}; for (let q = 0; q < 1296; q++) { const r = genRow(s, q); if (r.grp >= 0) el[r.grp] = (el[r.grp] ?? 0) + 1; }
const sz = {}; for (const k of Object.values(el)) sz[k] = (sz[k] ?? 0) + 1;
console.log('elements', Object.keys(el).length, 'sizes', JSON.stringify(sz));
// V5 and RELV5 of the record: are a member's three V5 equal? F5 nonzero?
let fnz = 0, vmax = 0, rmax = 0;
for (let q = 0; q < 1296; q++) { const r = genRow(s, q); for (let i = 0; i < 9; i++) { if (r.f[i] !== 0) fnz++; vmax = Math.max(vmax, Math.abs(r.v[i])); rmax = Math.max(rmax, Math.abs(r.relv[i])); } }
console.log('record: nonzero F5 words', fnz, 'largest |V5|', vmax, 'largest |RELV5|', rmax);
const r0 = genRow(s, 0); console.log(JSON.stringify(r0));
process.exit(0);
