// first look: the pass on lone waters against the rows' own readings, and what a pass costs
import * as T from './lib.mjs';
const mod = T.moduleOf(), m = T.lone(mod), { E, A, body } = m;
console.log('E', E, 'A', A, 'body', body, 'c9', T.S.word(m, 'c9'), 'RC', T.S.word(m, 'RC'));
const draw = T.Y.draws(7), mat = ([a, b, c, d]) => [1 - 2 * (c * c + d * d), 2 * (b * c + a * d), 2 * (b * d - a * c), 2 * (b * c - a * d), 1 - 2 * (b * b + d * d), 2 * (c * d + a * b), 2 * (b * d + a * c), 2 * (c * d - a * b), 1 - 2 * (b * b + c * c)];
// pairs at 2.6 to 4 angstrom, random turns
const m2 = T.lone(mod), e2 = T.cluster(m2, 2), rows = [];
for (let i = 0; i < 200; i++) { const r = new Float64Array(18), d = draw.unit(3), R = 2.6 + 1.4 * draw.u(); T.put(body, [0, 0, 0], mat(draw.unit(4)), r, 0); T.put(body, d.map((v) => v * R), mat(draw.unit(4)), r, 9); rows.push(r); }
const byRow = T.G.pairsBy(m, rows.map((r) => ({ c: Array.from(r, (v) => v / A) }))).map((e) => e * E);
let off = 0; const t0 = T.cpu(); const mine = rows.map((r) => e2(r)); const t1 = T.cpu();
rows.forEach((r, i) => { off = Math.max(off, Math.abs(mine[i] - byRow[i])); });
console.log('pairs: pass against s_two, largest miss', off, 'kJ/mol; first', mine[0], byRow[0], 'a pass of two', ((t1 - t0) / rows.length * 1e6).toFixed(1), 'us');
// time
for (const n of [2, 3, 5]) { const mm = T.lone(mod), en = T.cluster(mm, n), r = new Float64Array(9 * n); for (let i = 0; i < n; i++) T.put(body, [2.8 * i, 0.3 * i * i, 0], mat(draw.unit(4)), r, 9 * i); let s = 0; const a = T.cpu(); for (let k = 0; k < 20000; k++) { r[0] += 1e-9; s += en(r); } console.log(n, 'waters:', ((T.cpu() - a) / 20000 * 1e6).toFixed(1), 'us a pass', s / 20000); }
// s_two timing
{ const at = m.X.s_room(), n = 2048, list = Array.from({ length: n }, (_, i) => rows[i % rows.length]); const a = T.cpu(); for (let rep = 0; rep < 10; rep++) { m.u8.fill(0, at, at + 256 * n); const f = new Float64Array(m.u8.buffer, at, 32 * n); list.forEach((r, j) => { for (let k = 0; k < 18; k++) f[32 * j + k] = r[k] / A; }); let s = 0; for (let j = 0; j < n; j++) s += m.X.s_two(j); } console.log('s_two:', ((T.cpu() - a) / (10 * n) * 1e6).toFixed(1), 'us a row'); }
