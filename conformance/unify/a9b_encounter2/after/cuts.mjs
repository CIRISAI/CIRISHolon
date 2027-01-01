// After the read, beside the independent reader's finding 1: are the three readers entangled, or joined without it?
// The three bits' state (8 x 8) of encounter2.mjs's own double leg, and the least eigenvalue of its partial transpose on each
// bit: below zero, that bit is entangled with the other two; for two bits alone the test is exact (Horodecki), for a bit
// against two it convicts and does not clear. Maps: PAIR, SET, and NONE (the meeting at three taken out, the meetings of two
// kept). No rule of the stake uses it. From conformance/unify/a9b_encounter2/: node after/cuts.mjs <work directory> > after/cuts.txt
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const W = process.argv[2]; if (!W) { console.error('usage: node after/cuts.mjs <work directory>'); process.exit(2); }
fs.mkdirSync(W, { recursive: true }); fs.copyFileSync('rules.mjs', path.join(W, 'rules.mjs'));
const src = fs.readFileSync('encounter2.mjs', 'utf8'), swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('not found once: ' + a); return s.replace(a, () => b); };
const LOOP = 'for (const n of order(INPUTS)) {';
const dump = "{ const out = []; for (const n of JSON.parse(process.env.ONLY)) { const x0 = legState('f64', (ri) => start(ri, IN20[n])); for (const m of ['PAIR', 'SET']) { const r = new St('f64', legState('f64', (ri) => beat(ri, x0, OPS[m]))).r(); out.push({ n, m, K: Kq('f64', r), R: [[...r.R.re], [...r.R.im]], two: Object.fromEntries(PAIRS.map((t) => [t, [[...r.two[t].re], [...r.two[t].im]]])) }); } } fs.writeFileSync(path.join(OUT, 'records.json'), JSON.stringify(out)); process.exit(0); }\n";
fs.writeFileSync(path.join(W, 'asis.mjs'), swap(src, LOOP, dump + LOOP));
fs.writeFileSync(path.join(W, 'none.mjs'), swap(swap(swap(src, "SET: [...F('x', '+'), 'g:1:+'],", "SET: F('x', '+'),"), 'if (KEYS.length !== 42)', 'if (KEYS.length !== 41)'), LOOP, dump + LOOP));
const half = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]], jobs = ['asis', 'none'].flatMap((f) => half.map((ns, i) => ({ f, ns, d: path.join(W, f + i) })));
await Promise.all(jobs.map((j) => new Promise((ok, no) => { const c = spawn('node', [path.join(W, j.f + '.mjs'), '--all', '--out', j.d], { env: { ...process.env, ONLY: JSON.stringify(j.ns) }, stdio: ['ignore', 'ignore', 'inherit'] }); c.on('exit', (x) => (x === 0 ? ok() : no(new Error(j.d + ' exit ' + x)))); })));
const rec = jobs.flatMap((j) => JSON.parse(fs.readFileSync(path.join(j.d, 'records.json'), 'utf8')).filter((q) => j.f === 'asis' || q.m === 'SET').map((q) => ({ ...q, m: j.f === 'asis' ? q.m : 'NONE' })));
// least eigenvalue of a hermitian n x n matrix: Jacobi on its real 2n x 2n form
function least([re, im], n) { const N = 2 * n, A = Array.from({ length: N }, (_, a) => Float64Array.from({ length: N }, (_, b) => { const x = re[(a % n) * n + (b % n)], y = im[(a % n) * n + (b % n)]; return a < n === b < n ? x : a < n ? -y : y; }));
  for (let sweep = 0; sweep < 60; sweep++) { let off = 0; for (let p = 0; p < N; p++) for (let q = p + 1; q < N; q++) { const g = A[p][q]; off += g * g; if (g === 0) continue; const t0 = (A[q][q] - A[p][p]) / (2 * g), t = Math.sign(t0 || 1) / (Math.abs(t0) + Math.hypot(t0, 1)), c = 1 / Math.hypot(t, 1), s = t * c;
    for (let k = 0; k < N; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x - s * y; A[k][q] = s * x + c * y; } for (let k = 0; k < N; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x - s * y; A[q][k] = s * x + c * y; } } if (off < 1e-34) break; }
  return Math.min(...A.map((r, k) => r[k])); }
const turned = ([re, im], n, sh) => { const f = (M) => M.map((_, k) => { const a = Math.floor(k / n), b = k % n, d = (((a ^ b) >> sh) & 1) << sh; return M[(a ^ d) * n + (b ^ d)]; }); return [f(re), f(im)]; }; // swap bit `sh` of row and column
const pure = (v) => [v.flatMap((a) => v.map((b) => a * b)), v.flatMap(() => v.map(() => 0))], h = Math.SQRT1_2;
const ghz = [0, 1, 2].map((s) => least(turned(pure([h, 0, 0, 0, 0, 0, 0, h]), 8, s), 8)), flat = [0, 1, 2].map((s) => least(turned(pure([0.5, 0.5, 0.5, 0.5, 0, 0, 0, 0]), 8, s), 8));
console.log(`the test on two known states: (|000> + |111>)/sqrt 2 gives ${ghz.map((x) => x.toFixed(6)).join(', ')} (-1/2 each); a product state gives ${flat.map((x) => (Math.abs(x) < 1e-15 ? 0 : x).toFixed(6)).join(', ')} (0 each)`);
const cert = new Map(fs.readFileSync('run1/cert.csv', 'utf8').trim().split('\n').slice(1).map((l) => { const q = l.replaceAll('"', '').split(','), r = q.splice(-3); return [q.join(','), +r[0]]; }));
console.log(`K of these matrices against run 1's, PAIR and SET, 40 rows: largest difference ${Math.max(...rec.filter((q) => q.m !== 'NONE').map((q) => Math.abs(q.K - cert.get(`K,${q.n},${q.m}`)))).toExponential(1)}`);
const e = (x) => x.toExponential(3).padStart(10);
console.log('input map  : bit 1, 2, 3 against the other two              : bits 12, 13, 23 alone');
const seen = { PAIR: [], SET: [], NONE: [] }, two = { PAIR: [], SET: [], NONE: [] };
for (const q of rec.sort((a, b) => a.n - b.n || a.m.localeCompare(b.m))) { const c = [2, 1, 0].map((s) => least(turned(q.R, 8, s), 8)), t = ['12', '13', '23'].map((ij) => least(turned(q.two[ij], 4, 0), 4)); if (c.every((x) => x < -1e-12)) seen[q.m].push(q.n); if (t.some((x) => x < -1e-12)) two[q.m].push(q.n);
  console.log(`${String(q.n).padStart(2)} ${q.m.padEnd(4)} : ${c.map(e).join(' ')} : ${t.map(e).join(' ')}`); }
for (const m of ['PAIR', 'SET', 'NONE']) console.log(`${m}: below zero on all three cuts at inputs [${seen[m].join(', ')}]; some two bits alone entangled at inputs [${two[m].join(', ')}]`);
