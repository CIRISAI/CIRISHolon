// THE ARMS' ZERO-POINT PART OF A FEW LONE WATERS: node arms.mjs FILE [FILE ...], each a file that cluster.mjs left
// Law 7's rows hold the arms' word of every pair and triple: what each water's two arms and angle answer to its
// neighbours' pull, by the lowest of the lone water's ten states (briefs/PULLS.md, B6 and B7; kernel_s4r.wasm). This
// host asks that module for the slopes g and the curves c of every water of every pair and triple of a form, and
// forms each answer twice in its own lines from the module's record (the ten levels, x and x squared between the
// states, the rest's move d):
//   kept:   the lowest level of diag(L) + sum (g + c d) x + c xx / 2, less L0, and sum (g d + c d d / 2): the module's
//           own answer, which r_pull returns; the two are printed side by side
//   heavy:  the same water with its nuclei at rest: sum (g d + c d d / 2) - (g + c d)' (1/chi + C)^-1 (g + c d) / 2,
//           chi = 2 sum_n x_0n x_n0 / (L_n - L_0), the lone water's own yielding, and C the curves on its diagonal.
//           It is second order in the pull: the arms' own unevenness past chi is left out of the heavy answer.
// The zero-point part is kept less heavy. A pair's is its two waters'. A triple's is, for each water, what it answers
// to both others less to each alone. The sum over a form's pairs and triples is the form's.
import { readFileSync, appendFileSync } from 'node:fs';
const S0 = (process.env.TRIAL_ROOT ?? '.') + '/', KD = `${S0}wt/tip/engine/kernel/`, OUT = `${S0}tmp/gap/critic/`;
const R = await import(KD + 'scripts4r.mjs');
const m = R.FRESH(new WebAssembly.Module(readFileSync(KD + 'kernel_s4r.wasm'))); m.X.m_boot(); m.X.k_reset();
const rec = R.recordOf(m), w = (i) => rec.word(i), KJ = R.KJ, AU = 0.529177210903, ten = (f) => Array.from({ length: 10 }, (_, i) => f(i));
const L = ten((i) => w(16 + i)), D = [0, 1, 2].map((k) => w(28 + k)), X = [0, 1, 2].map((k) => ten((i) => ten((j) => w(48 + 100 * k + 10 * i + j)))), XX = [0, 1, 2].map((k) => ten((i) => ten((j) => w(348 + 100 * k + 10 * i + j))));
// the lowest level of a symmetric matrix, by turns of pairs
const lowest = (H) => { const n = H.length, a = H.map((r) => r.slice()); for (let sweep = 0; sweep < 60; sweep++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2; if (off < 1e-30) break;
  for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-300) continue; const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < n; k++) { const u = a[k][p], v = a[k][q]; a[k][p] = c * u - s * v; a[k][q] = s * u + c * v; } for (let k = 0; k < n; k++) { const u = a[p][k], v = a[q][k]; a[p][k] = c * u - s * v; a[q][k] = s * u + c * v; } } }
  return Math.min(...a.map((r, i) => r[i])); };
const chi = [0, 1, 2].map((k) => [0, 1, 2].map((l) => { let s = 0; for (let n = 1; n < 10; n++) s += 2 * X[k][0][n] * X[l][n][0] / (L[n] - L[0]); return s; }));
const inv3 = (a) => { const [[p, q, r], [s, t, u], [v, x, y]] = a, d = p * (t * y - u * x) - q * (s * y - u * v) + r * (s * x - t * v); return [[(t * y - u * x) / d, (r * x - q * y) / d, (q * u - r * t) / d], [(u * v - s * y) / d, (p * y - r * v) / d, (r * s - p * u) / d], [(s * x - t * v) / d, (q * v - p * x) / d, (p * t - q * s) / d]]; };
const stiff = inv3(chi);
// the two answers of a water to slopes g and curves c, hartree and bohr in, kJ/mol out
const kept = (g, c) => { const H = ten((i) => ten((j) => (i === j ? L[i] : 0) + [0, 1, 2].reduce((s, k) => s + (g[k] + c[k] * D[k]) * X[k][i][j] + 0.5 * c[k] * XX[k][i][j], 0))); return KJ * (lowest(H) - L[0] + [0, 1, 2].reduce((s, k) => s + g[k] * D[k] + 0.5 * c[k] * D[k] * D[k], 0)); };
const heavy = (g, c) => { const gt = g.map((v, k) => v + c[k] * D[k]), Ki = inv3(stiff.map((r, k) => r.map((v, l) => v + (k === l ? c[k] : 0)))); let e = 0; for (let k = 0; k < 3; k++) { e += g[k] * D[k] + 0.5 * c[k] * D[k] * D[k]; for (let l = 0; l < 3; l++) e -= 0.5 * gt[k] * Ki[k][l] * gt[l]; } return KJ * e; };
const say = (s) => { console.log(s); appendFileSync(`${OUT}arms.txt`, s + '\n'); };
say(`the lone water's levels over its lowest, cm-1: ${L.map((x) => ((x - L[0]) * 219474.6313).toFixed(1)).join(' ')}; its yielding chi, bohr^2/hartree: ${chi.map((r) => r.map((v) => v.toFixed(3)).join(' ')).join(' | ')}`);
let worst = 0;
for (const file of process.argv.slice(2)) { const J = JSON.parse(readFileSync(file, 'utf8')), g0 = J.g, K = J.K;
  for (const f of J.forms.slice(0, Number(process.env.FORMS ?? 6))) { if (f.form.startsWith('apart')) continue;
    const sites = (i) => { const o = []; for (const [a, b] of [[g0.zo, 0], [g0.zh, g0.x], [g0.zh, -g0.x]]) for (let y = 0; y < 3; y++) o.push((f.R[3 * i + y] + a * f.A[9 * i + 6 + y] + b * f.A[9 * i + y]) / AU); return o; };
    // one water's two answers to neighbour j of a row (0, 1) or to both (2); the module's own answer beside the kept one
    const both = (x, wt, j) => { const s = R.saidOf(m, x, wt, j), g = s.g.map((v) => v / KJ), c = s.c.map((v) => v / KJ), k = kept(g, c); worst = Math.max(worst, Math.abs(k - s.a)); return [s.a, heavy(g, c)]; };
    let pw = 0, pz = 0, tw = 0, tz = 0, list = [];
    for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) { const x = [...sites(i), ...sites(j)], [word] = R.wordsOf(m, [{ x, e: 0.0 }]), a = [both(x, 0, 0), both(x, 1, 0)]; pw += word; pz += a[0][0] - a[0][1] + a[1][0] - a[1][1]; list.push(Math.abs(word - a[0][0] - a[1][0])); }
    for (let i = 0; i < K; i++) for (let j = i + 1; j < K; j++) for (let k = j + 1; k < K; k++) { const x = [...sites(i), ...sites(j), ...sites(k)], [word] = R.wordsOf(m, [{ x }]); tw += word; for (let wt = 0; wt < 3; wt++) { const a = [0, 1, 2].map((q) => both(x, wt, q)); tz += (a[2][0] - a[2][1]) - (a[0][0] - a[0][1]) - (a[1][0] - a[1][1]); } }
    say(`${J.name}, ${f.e.toFixed(3)} kJ/mol, ${f.form}: the arms' words of its pairs ${pw.toFixed(3)} and of its triples ${tw.toFixed(3)}; the zero-point part of its pairs ${pz.toFixed(3)} and of its triples ${tz.toFixed(3)}, together ${(pz + tz).toFixed(3)}; without it ${(f.e - pz - tz).toFixed(3)} kJ/mol; a pair's word less its two waters' answers, the largest ${Math.max(...list).toExponential(1)}`); } }
say(`the kept answer formed here less the module's own, the largest of all: ${worst.toExponential(1)} kJ/mol`);
