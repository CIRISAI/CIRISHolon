// The harmonic count of a crystal between two held walls, on trial: every way a rigid water can move (three of its
// centre, three turnings about its own axes), the spring of each pair of ways from the module's forces, the frequencies.
// usage: node count.mjs rest OUT.json KIND a c na nz stacks seed LO HI        the crystal's rest, its waters cooled to nothing
//        node count.mjs part REST.json I K                                    the columns I of every K, to REST.json.I-K.bin
//        node count.mjs sum REST.json K KELVIN[,KELVIN...]                    the rest made exact, the frequencies, the free energies
import { drawn, places, laid, relay, G, S, R, GPA, KW, FLOOR, CEIL, W } from './lib7e.mjs';
import { crystal, SITES } from './lib6.mjs';
import { F5 } from '../../scripts5x.mjs';
import { eigenvalues } from '../../wells5g.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const [what, file, ...v] = process.argv.slice(2), MASS = [15.9994, 1.00794, 1.00794], TOT = MASS[0] + 2 * MASS[1], HBAR = 0.06350779923502961, KB = 0.0083144626;
const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], cross = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], unit = (x) => { const l = Math.hypot(...x); return x.map((y) => y / l); };
// a water's centre, its own axes (its axis, across it, over its plane) and the places of its three about the centre
const bodyOf = (r, q) => { const at = [0, 1, 2].map((s) => [0, 1, 2].map((k) => r[9 * q + 3 * s + k])), R0 = [0, 1, 2].map((k) => (MASS[0] * at[0][k] + MASS[1] * (at[1][k] + at[2][k])) / TOT);
  const up = unit([0, 1, 2].map((k) => 0.5 * (at[1][k] + at[2][k]) - at[0][k])), x = [0, 1, 2].map((k) => at[1][k] - at[2][k]), p = dot(x, up), over = unit(x.map((y, k) => y - p * up[k]));
  return { R0, axes: [up, over, cross(up, over)], arm: at.map((s) => s.map((y, k) => y - R0[k])) }; };
const turned = (x, e, t) => { const c = Math.cos(t), s = Math.sin(t), d = dot(e, x) * (1 - c), o = cross(e, x); return x.map((y, k) => y * c + o[k] * s + e[k] * d); };
// the generalized forces of every water: along x, y, z and about its own three axes at the rest
const waysOf = (F, B) => { const Q = new Float64Array(6 * B.length); B.forEach((b, q) => { const f = [0, 1, 2].map((s) => [0, 1, 2].map((k) => F[9 * q + 3 * s + k])); let T = [0, 0, 0]; for (let s = 0; s < 3; s++) { const c = cross(b.arm[s], f[s]); T = T.map((x, k) => x + c[k]); }
  for (let k = 0; k < 3; k++) { Q[6 * q + k] = f[0][k] + f[1][k] + f[2][k]; Q[6 * q + 3 + k] = dot(T, b.axes[k]); } }); return Q; };
const moved = (r, B, dq) => { const p = r.slice(); B.forEach((b, q) => { const u = [0, 1, 2].map((k) => dq[6 * q + 3 + k]), t = Math.hypot(...u), w = t > 0 ? [0, 1, 2].map((k) => (u[0] * b.axes[0][k] + u[1] * b.axes[1][k] + u[2] * b.axes[2][k]) / t) : null;
  for (let s = 0; s < 3; s++) { const a = t > 0 ? turned(b.arm[s], w, t) : b.arm[s]; for (let k = 0; k < 3; k++) p[9 * q + 3 * s + k] = b.R0[k] + dq[6 * q + k] + a[k]; } }); return p; };
const massOf = () => { const b = bodyOf([0, 0, 0, ...(() => { const h = (103.93659596153364 / 2) * Math.PI / 180, o = 0.9665126781437391; return [o * Math.cos(h), o * Math.sin(h), 0, o * Math.cos(h), -o * Math.sin(h), 0]; })()], 0);
  return [TOT, TOT, TOT, ...b.axes.map((e) => b.arm.reduce((s, x, i) => s + MASS[i] * (dot(x, x) - dot(x, e) ** 2), 0))]; };
if (what === 'rest') {
  const [kind] = v, [a, c, na, nz, stacks, seed, lo, hi] = v.slice(1).map(Number), side = na * a; let r;
  if (kind === 'vii') r = places(drawn(na, nz, seed), a, stacks);
  else { const x = crystal(SITES, a, c, na, nz, seed); r = new Float64Array(9 * x.n * stacks); for (let s = 0; s < stacks; s++) for (let i = 0; i < 9 * x.n; i++) r[9 * x.n * s + i] = x.r[i] + (i % 3 === 2 ? s * nz * c : 0); }
  const n = r.length / 9, z = Array.from({ length: n }, (_, q) => r[9 * q + 2]), zl = Math.min(...z), zh = Math.max(...z), s = (hi - lo - 0.6) / (zh - zl), off = 0.5 * (lo + hi) - 0.5 * s * (zl + zh);
  for (let q = 0; q < n; q++) { const u = r[9 * q + 2] * (s - 1) + off; for (const k of [2, 5, 8]) r[9 * q + k] += u; }
  const m = laid(r, side, [lo, hi]), { X } = m;
  // cooled: the walk's own steps with the heat taken away, then downhill by the forces with a step that grows while it falls (FIRE)
  for (const [k, t] of [[100, 0.2], [30, 0.2], [5, 0.3]]) { S.need(X.o_beat(0.001, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, k, 0.02); X.k_hold(0); S.need(X.k_steps(Math.round(t / 0.001)) === 0, 'k_steps', m); }
  let p = S.nine(m, S.R5); const M = massOf(); let vel = new Float64Array(6 * n), dt = 0.001, al = 0.1, good = 0, step = 0, most = 1e9; relay(m, p);
  for (; step < 4000; step++) { const B = Array.from({ length: n }, (_, q) => bodyOf(p, q)), Q = waysOf(S.nine(m, F5), B); most = Q.reduce((x, y) => Math.max(x, Math.abs(y)), 0); if (most < 0.02) break;
    const acc = Q.map((x, i) => (100 * x) / M[i % 6]); let P = 0, vv = 0, aa = 0; for (let i = 0; i < 6 * n; i++) { P += acc[i] * vel[i] * M[i % 6]; vv += vel[i] ** 2 * M[i % 6]; aa += acc[i] ** 2 * M[i % 6]; }
    if (P > 0) { const g = al * Math.sqrt(vv / aa); for (let i = 0; i < 6 * n; i++) vel[i] = (1 - al) * vel[i] + g * acc[i]; if (++good > 5) { dt = Math.min(0.006, dt * 1.1); al *= 0.99; } } else { vel.fill(0); dt *= 0.5; al = 0.1; good = 0; }
    const dq = new Float64Array(6 * n); for (let i = 0; i < 6 * n; i++) { vel[i] += acc[i] * dt; dq[i] = Math.max(-0.05, Math.min(0.05, vel[i] * dt)); }
    // the turnings' speeds are about each water's own axes, which turn with it
    p = moved(p, B, dq); relay(m, p); }
  writeFileSync(file, JSON.stringify({ kind, a, c, na, nz, stacks, seed, side, walls: [lo, hi], n, U: X.m_e_pot(), step, most, r: Array.from(p) }));
  console.log(`${file}: ${n} waters at rest, ${(X.m_e_pot() / n).toFixed(5)} kJ/mol, the largest force left ${most.toExponential(1)}, ${step} steps`);
}
const read = () => { const j = JSON.parse(readFileSync(file, 'utf8')), r = Float64Array.from(j.r), m = laid(r, j.side, j.walls); return { j, r, m, B: Array.from({ length: j.n }, (_, q) => bodyOf(r, q)) }; };
if (what === 'part') { const { j, r, m, B } = read(), [I, K] = v.map(Number), N = 6 * j.n, h = 1e-4, Q0 = waysOf(S.nine(m, F5), B), cols = []; for (let i = I; i < N; i += K) cols.push(i);
  const out = new Float64Array(cols.length * N);
  cols.forEach((i, at) => { const q = Math.floor(i / 6), k = i % 6, dq = new Float64Array(6); dq[k] = h; const one = moved(r.slice(9 * q, 9 * q + 9), [B[q]], dq), p = r.slice(); p.set(one, 9 * q); relay(m, p); const was = B[q]; B[q] = { ...was, arm: bodyOf(one, 0).arm }; const Q = waysOf(S.nine(m, F5), B); B[q] = was; for (let y = 0; y < N; y++) out[at * N + y] = -(Q[y] - Q0[y]) / h; });
  writeFileSync(`${file}.${I}-${K}.bin`, Buffer.from(out.buffer)); console.log(`${file}: columns ${I} of every ${K}, ${cols.length}`); }
if (what === 'sum') { const { j, r, m, B } = read(), K = Number(v[0]), kelvins = v[1].split(',').map(Number), n = j.n, N = 6 * n, H = new Float64Array(N * N), M = massOf();
  for (let I = 0; I < K; I++) { const b = readFileSync(`${file}.${I}-${K}.bin`), x = new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8); let at = 0; for (let i = I; i < N; i += K, at++) H.set(x.subarray(at * N, at * N + N), i * N); }
  let skew = 0, size = 0; for (let i = 0; i < N; i++) for (let k = 0; k < i; k++) { const x = 0.5 * (H[i * N + k] + H[k * N + i]); skew += (H[i * N + k] - H[k * N + i]) ** 2; size += x * x; H[i * N + k] = x; H[k * N + i] = x; }
  const Q0 = waysOf(S.nine(m, F5), B), left = Q0.reduce((x, y) => Math.max(x, Math.abs(y)), 0);
  writeFileSync(`${file}.H.bin`, Buffer.from(H.buffer)); writeFileSync(`${file}.Q.bin`, Buffer.from(Q0.buffer));
  console.log(`${file}: ${n} waters, U ${(m.X.m_e_pot() / n).toFixed(6)} kJ/mol a water, the largest force left ${left.toExponential(1)}, the springs' two halves apart ${(Math.sqrt(skew / size)).toExponential(1)}; moments ${M.slice(3).map((x) => x.toFixed(5)).join(' ')}`); }
