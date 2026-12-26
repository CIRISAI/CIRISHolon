// maps of law 6 with one part changed, to read what the density answers: node vary.mjs q6.json q6n.json OUT_DIR [name ...]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [, , full, rigid, out, ...only] = process.argv, K = process.env.KDIR;
const G = await import(`${K}grow5u.mjs`), KJ = 2625.49963948, B = 0.529177210903;
const J = JSON.parse(readFileSync(full)), H = JSON.parse(readFileSync(rigid)).head;
mkdirSync(out, { recursive: true });
const F = J.head, law = { head: { q: F.q, bend: F.bend, arm: F.arm, sin: F.sin, cos: F.cos, seat: F.seat, c6: F.c6, cut: F.cut }, C: null, rs: F.rs, c9: 0, damp: F.damp };
// the three's bending by the head, hartree, two rounds on the seat (WHOLE.md)
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul = (a, s) => a.map((v) => v * s), unit = (a) => mul(a, 1 / Math.sqrt(dot(a, a))), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const g3 = (r, c) => { const u = (r / c) ** 2; return u < 1 ? (4.375 - u * (5.25 - 1.875 * u)) / c ** 3 : 1 / r ** 3; }, g5 = (r, c) => { const u = (r / c) ** 2; return u < 1 ? (10.5 - 7.5 * u) / c ** 5 : 3 / r ** 5; };
function bend3(c, h) {
  const w = [0, 1, 2].map((m) => { const O = c.slice(9 * m, 9 * m + 3), a = c.slice(9 * m + 3, 9 * m + 6), b = c.slice(9 * m + 6, 9 * m + 9), z = unit(sub(add(a, b), mul(O, 2))), d = sub(a, b), x = unit(sub(d, mul(z, dot(d, z)))), y = cross(z, x); return { site: [add(O, mul(z, h.seat)), a, b], ax: [x, y, z] }; }), Q = [-2 * h.q, h.q, h.q];
  const field = (i, j) => { let e = [0, 0, 0]; for (let s = 0; s < 3; s++) { const d = sub(w[i].site[0], w[j].site[s]); e = add(e, mul(d, Q[s] * g3(Math.sqrt(dot(d, d)), h.rs))); } return e; };
  const A = (i, f) => w[i].ax.reduce((s, a, k) => add(s, mul(a, h.bend[k] * dot(a, f))), [0, 0, 0]), T = (i, j, m) => { const d = sub(w[i].site[0], w[j].site[0]), r = Math.sqrt(dot(d, d)); return sub(mul(d, g5(r, h.rs) * dot(d, m)), mul(m, g3(r, h.rs))); };
  const en = (set) => { const F0 = {}, m0 = {}; for (const i of set) { F0[i] = set.filter((j) => j !== i).reduce((s, j) => add(s, field(i, j)), [0, 0, 0]); m0[i] = A(i, F0[i]); } let U = 0, m = m0; for (const i of set) U -= 0.5 * dot(F0[i], m0[i]); for (let k = 0; k < 2; k++) { const g = {}; for (const i of set) g[i] = set.filter((j) => j !== i).reduce((s, j) => add(s, T(i, j, m[j])), [0, 0, 0]); for (const i of set) U -= 0.5 * dot(m0[i], g[i]); m = Object.fromEntries(set.map((i) => [i, A(i, g[i])])); } return U; };
  return en([0, 1, 2]) - en([0, 1]) - en([0, 2]) - en([1, 2]);
}
const seatOf = (c, m, h) => { const O = c.slice(9 * m, 9 * m + 3), a = c.slice(9 * m + 3, 9 * m + 6), b = c.slice(9 * m + 6, 9 * m + 9); return add(O, mul(unit(sub(add(a, b), mul(O, 2))), h.seat)); };
function far3(c, h) {
  const al = (h.bend[0] + h.bend[1] + h.bend[2]) / 3, mu = 2 * h.q * (h.arm * h.cos - h.seat), C9 = 0.75 * al * (h.c6 - 2 * al * mu * mu), s = [0, 1, 2].map((m) => seatOf(c, m, h)), a = sub(s[1], s[0]), b = sub(s[2], s[1]), d = sub(s[0], s[2]), r = [a, b, d].map((v) => Math.sqrt(dot(v, v))), cs = -(dot(a, d) * dot(a, b) * dot(b, d)) / (r[0] * r[1] * r[2]) ** 2;
  const damp = (x) => { let t = 1, p = 1; for (let m = 1; m < 7; m++) { p *= h.damp * x / m; t += p; } return 1 - Math.exp(-h.damp * x) * t; }, sw = (x) => { const t = Math.min(1, Math.max(0, ((14 / x) ** 2 - 1) / ((14 / 12.1) ** 2 - 1))); return t ** 3 * (10 - 15 * t + 6 * t * t); };
  return C9 * (1 + 3 * cs) / (r[0] * r[1] * r[2]) ** 3 * r.reduce((q, x) => q * (h.damp ? damp(x) : 1) * sw(x), 1);
}
const mix = (s) => ({ ...F, q: H.q + s * (F.q - H.q), bend: H.bend.map((v, k) => v + s * (F.bend[k] - v)) });
const P = (g) => J.pairs.map((r) => { const x = r.slice(); g(x); return x; }), T = (g) => J.thirds.map((r) => { const x = r.slice(); g(x); return x; });
const SPEC = {
  arms15: () => ({ head: mix(1.5), pairs: P((r) => { r[3] *= 1.5; }), thirds: T((r) => { r[4] *= 1.5; }) }),
  armst15: () => ({ head: { ...F, bend: mix(1.5).bend }, pairs: J.pairs, thirds: T((r) => { r[4] *= 1.5; }) }),
  armsp15: () => ({ head: F, pairs: P((r) => { r[3] *= 1.5; }), thirds: J.thirds }),
  bend105: () => ({ head: { ...F, bend: F.bend.map((v) => 1.05 * v) }, pairs: J.pairs, thirds: T((r) => { r[3] += 0.05 * bend3(r.slice(6), F); }) }),
  far05: () => ({ head: F, pairs: J.pairs, thirds: T((r) => { r[3] -= 0.5 * far3(r.slice(6), F); }) }),
  bond2: () => ({ head: F, pairs: P((r) => { const e = (r[1] + r[2]) * KJ, R = Math.hypot(r[4] - r[13], r[5] - r[14], r[6] - r[15]) * B; if (e < 0 && R < 3.4) r[2] += 0.02 * e / KJ; }), thirds: J.thirds }),
};
const check = J.thirds.slice(0, 5).map((r) => { const c = r.slice(6), a = G.partsOf({ head: { ...F }, C: null, rs: F.rs, c9: 0, damp: 0 }, c); return [bend3(c, F) * KJ, a.bend * KJ, far3(c, F) * KJ]; });
console.log('the bending\'s third here beside the referee host\'s, and the far one:', check.map((v) => v.map((x) => x.toFixed(4)).join(' ')).join(' | '));
for (const [name, make] of Object.entries(SPEC)) { if (only.length && !only.includes(name)) continue; const m = make(); writeFileSync(`${out}/${name}.json`, JSON.stringify({ ...J, by: `${name} of ${full.split('/').pop()}, a trial`, ...m })); console.log(`${name} written`); }
