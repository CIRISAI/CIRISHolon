// CROSS-RATE-1 host check on the converged solve, item (b): at the 16 two-level cell-starts of amendment 1, how far the form's
// fidelity half-rates moved from the record's solve (form_one.mjs) to the converged one (form_one_conv.mjs), and the converged
// form against the walk under amendment 1's test (|h_walk - h_form| <= se_walk + se_form on each window, OR the stake's test).
// No kernel job: the walk's tables are the ones the kernel already answered.
//   node conv_check.mjs <record root> <converged root>
import { readFileSync } from 'node:fs';
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const lines = (p) => readFileSync(p, 'utf8').split('\n').filter(Boolean);
const fitSe = (F, a, b) => { const n = b - a + 1; let st = 0, sy = 0; for (let t = a; t <= b; t++) { st += t; sy += Math.log(F[t - 1]); } const mt = st / n, my = sy / n; let stt = 0, sty = 0; for (let t = a; t <= b; t++) { stt += (t - mt) ** 2; sty += (t - mt) * (Math.log(F[t - 1]) - my); } const sl = sty / stt; let ssr = 0; for (let t = a; t <= b; t++) { const r = Math.log(F[t - 1]) - my - sl * (t - mt); ssr += r * r; } return [-sl, Math.sqrt(ssr / (n - 2) / stt)]; };
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const U = 2 ** -52, T = 512, HALF = 288;
const oneRate = (F, z) => { const [g] = fitSe(F, 64, T), [a] = fitSe(F, 64, HALF), [b] = fitSe(F, HALF, T); return g > z && Math.abs(a - b) <= 0.125 * Math.max(Math.abs(a), Math.abs(b)); };
const [R0, R1] = process.argv.slice(2);
const load = (root, L) => { const m = {}; for (const l of lines(`${root}/form1/one_L${L}.txt`)) { const w = l.split(' | ')[0].split(' '); m[`${w[0]}|${w[1]}|${w[2]}`] = w.slice(3).map(fx); } return m; };
const CELLS = [[21, 'C0x18', [1, 2, 4]], [21, 'C18', [1, 2, 4]], [21, 'C2x18', [4]], [27, 'C0x18', [1, 2, 4]], [27, 'C18', [1, 2, 4]], [27, 'C2x18', [1, 2, 4]]];
const e = (x) => x.toExponential(3); const NM = ['', 'o_1', 'o_2', '', 'e_2'];
let allIn = true;
for (const [L, tg, starts] of CELLS) {
  const f0 = load(R0, L), f1 = load(R1, L), z = 4 * L * U;
  const tb = new Map(); for (const l of lines(`${R0}/L${L}/${tg}.tab`)) { const k = l.indexOf(' '); const [, key, st] = l.slice(0, k).split('|'); tb.set(`${key}|${st}`, l.slice(k + 1).trim().split(' ').map(fx)); }
  const keys = [...new Set([...tb.keys()].map((k) => k.split('|')[0]))];
  for (const i of starts) {
    const mvA = [], mvB = [], dA = [], dB = [], bA = [], bB = []; let pass = 0, failAmended = 0;
    for (const k of keys) { const a = f0[`${tg}|${k}|${i}`], b = f1[`${tg}|${k}|${i}`], F = tb.get(`${k}|${i}`); if (!a || !b || !F) continue;
      mvA.push(Math.abs(Math.log(b[0] / a[0]))); mvB.push(Math.abs(Math.log(b[2] / a[2])));
      const [hA, sA] = fitSe(F, 64, HALF), [hB, sB] = fitSe(F, HALF, T), [g] = fitSe(F, 64, T);
      dA.push(Math.abs(hA - b[0]) / b[0]); dB.push(Math.abs(hB - b[2]) / b[2]); bA.push((sA + b[1]) / b[0]); bB.push((sB + b[3]) / b[2]);
      const am = g > z && Math.abs(hA - b[0]) <= sA + b[1] && Math.abs(hB - b[2]) <= sB + b[3]; if (!am) failAmended++;
      if (am || oneRate(F, z)) pass++; }
    const green = 2 * pass > keys.length; allIn &&= green;
    console.log(`box ${L} ${tg} ${NM[i]}: the form's half-rates moved by median ${e(median(mvA))}, ${e(median(mvB))} (largest ${e(Math.max(...mvA))}, ${e(Math.max(...mvB))}); departure from the walk ${e(median(dA))}, ${e(median(dB))} against amendment 1's bar ${e(median(bA))}, ${e(median(bB))}; the amended test fails at ${failAmended}; one rate under amendment 1 at ${pass} of ${keys.length}${green ? '' : ' (RED)'}`);
  }
}
console.log(`amendment 1's G-ONE on the converged solve at the 16 two-level cell-starts: ${allIn ? 'every one green' : 'red at one or more'}`);
console.log('DONE conv_check');
