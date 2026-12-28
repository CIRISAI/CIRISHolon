// The air's law under the page: nitrogen, oxygen and argon, two by two, solved from the electrons.
//   node air.mjs --lay DIR     writes docs/water-cube/air-law.js from DIR: one .json a pair, { kind, s, names, c }, and
//                              virials.json, [[pair, K, cm³/mol], ...], and checks it
//   node air.mjs               checks the law that the page holds
//   node air.mjs --try         checks this file's own tests on made-up numbers, with a planted fault for each
// Two tests, which smoke-waters.mjs runs too (W8):
//   virial   each pair's second virial coefficient, by the page's own function (airEnergy: no table, no cut), against
//            the number sent: within 0.05 cm³/mol. Classical: -(N/2) times the integral over all places and turns of
//            exp(-u/kT) - 1. The turns on 12 Gauss points a line and 12 round the axis, the middles by Simpson's rule
//            from RIN to ROUT, and past ROUT the tail that falls as the sixth power. Nearer than RIN no two are.
//   energy   dry air at 100 atm and 300 K with its bath off, 2 ps: the whole energy, places and motion together, moves by
//            at most 2 J/mol a molecule (a thousandth of its energy of motion, 6,240), and each of 6 atoms' pushes is
//            the slope of the energy within 1e-5 kJ/mol/angstrom.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const file = new URL('../../../../docs/water-cube/air-law.js', import.meta.url), A5 = await import(new URL('../../../../docs/water-cube/cube-atoms.js', import.meta.url));
export const BAR_B = 0.05, BAR_E = 2, BAR_F = 1e-5, RIN = 2.0, ROUT = 60;
function gauss(n) { const x = [], w = []; for (let i = 0; i < n; i++) { let t = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), d = 1; for (let it = 0; it < 50; it++) { let a = 1, b = t; for (let k = 2; k <= n; k++) [a, b] = [b, ((2 * k - 1) * t * b - (k - 1) * a) / k]; d = n * (t * b - a) / (t * t - 1); const s = b / d; t -= s; if (Math.abs(s) < 1e-15) break; } x.push(t); w.push(2 / ((1 - t * t) * d * d)); } return [x, w]; }
// one number for a temperature, a list for a list
export function virial(L, Ts) {
  if (!Array.isArray(Ts)) return virial(L, [Ts])[0]; const P = A5.airPairs(L), k = Ts.map((T) => A5.KB * T), [gx, gw] = gauss(12), one = [[1], [2]], [ax, aw] = P.A === 'Ar' ? one : [gx, gw], [bx, bw] = P.B === 'Ar' ? one : [gx, gw], nf = P.A === 'Ar' || P.B === 'Ar' ? 1 : 12;
  // the mean over the turns of exp(-u/kT) - 1 at a distance; the middles stand along z
  const mean = (R) => { const s = k.map(() => 0); ax.forEach((ca, i) => { const sa = Math.sqrt(1 - ca * ca), ua = [sa, 0, ca]; bx.forEach((cb, j) => { const sb = Math.sqrt(1 - cb * cb); for (let f = 0; f < nf; f++) { const p = Math.PI * (f + 0.5) / nf; const u = A5.airEnergy(P, [0, 0, R], ua, [sb * Math.cos(p), sb * Math.sin(p), cb]), w = aw[i] * bw[j] / (4 * nf); for (let q = 0; q < k.length; q++) s[q] += w * (Math.exp(-u / k[q]) - 1); } }); }); return s; };
  const simpson = (a, b, n) => { const h = (b - a) / n, s = k.map(() => 0); for (let i = 0; i <= n; i++) { const R = a + i * h, m = mean(R), w = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * R * R * h / 3; m.forEach((x, q) => { s[q] += w * x; }); } return s; };
  const parts = [simpson(RIN, 6, 80), simpson(6, 12, 40), simpson(12, ROUT, 48), mean(ROUT).map((x) => x * ROUT ** 3 / 3)]; return Ts.map((_, q) => -2 * Math.PI * A5.NA * (-(RIN ** 3) / 3 + parts.reduce((s, x) => s + x[q], 0)));
}
export function keeps(pairs, step = (A) => A.step(1)) {
  const { A } = A5.begin({ phase: 'air', T: 300, p: 100 * 101325, xw: 0, seed: 3, energies: true, air: pairs }); A.step(300); A.thermostat = false; const E = []; for (let i = 0; i < 1000; i++) { step(A); E.push(A.total() / A.nm); }
  let off = 0; for (const a of [40, 200, 401, 700, 900, A.na - 1]) { const f = A.f[3 * a], q = A.x[3 * a], h = 1e-5, at = (x) => { A.listed = false; A.x[3 * a] = x; A.forces(); return A.epot; }, up = at(q + h), dn = at(q - h); at(q); off = Math.max(off, Math.abs(f + (up - dn) / (2 * h))); }
  return { swing: 1000 * (Math.max(...E) - Math.min(...E)), off, air: A.eair / A.nm };
}
// the tests' lines: [ok, words]
export function lines(law) {
  const out = [], lacks = A5.AIR_KINDS.filter((k) => !law.pairs.some((p) => p.kind === k) || !law.virials.some(([q]) => q === k));
  out.push([lacks.length === 0, `the air's law has its six pairs, each with second virials that came with it${lacks.length ? ` (not ${lacks.join(', ')})` : ''}`]); if (lacks.length) return out;
  for (const kind of A5.AIR_KINDS) { const L = law.pairs.find((p) => p.kind === kind), sent = law.virials.filter(([q]) => q === kind), by = virial(L, sent.map(([, T]) => T)), v = sent.map(([, T, b], i) => [T, b, by[i]]), worst = Math.max(...v.map(([, b, u]) => Math.abs(b - u)));
    out.push([worst <= BAR_B, `${kind}: the second virial by the page's own function, ${v.map(([T, b, u]) => `${u.toFixed(2)} at ${T} K (sent ${b.toFixed(2)})`).join(', ')} cm³/mol; at most ${worst.toFixed(3)} apart (bar ${BAR_B})`]); }
  const e = keeps(law.pairs); out.push([e.swing <= BAR_E && e.off <= BAR_F, `air at 100 atm and 300 K with its bath off, 2 ps: its energy moves by ${e.swing.toFixed(3)} J/mol a molecule (bar ${BAR_E}); a push is the energy's slope within ${e.off.toExponential(1)} kJ/mol/angstrom (bar ${BAR_F})`]);
  return out;
}
// made-up numbers in the shape of the real ones, for --try alone
export function madeUp() {
  const at = (k) => (k === 'Ar' ? [0] : [0, 1]), q = [-0.4, -0.4, 0, 0, 0.8], pairs = A5.AIR_KINDS.map((kind) => { const [a, b] = kind.split(' '), all = at(a).flatMap((i) => at(b).map((j) => [i, j])), names = [[all, 'e', 3.3], [all, 'r', 6], [all, 'r', 8]], c = [24 / all.length, -2.4 / all.length, -0.3];
    if (a !== 'Ar' && b !== 'Ar') { names.push([[[2, 2], [2, 3], [3, 2], [3, 3]], 'e', 4]); c.push(1); q.forEach((x, i) => q.forEach((y, j) => { if (x * y) { names.push([[i, j], 'q', 1]); c.push(x * y); } })); } return { kind, s: 0.8, names, c }; });
  return { pairs, virials: pairs.map((L) => [L.kind, 300, virial(L, 300)]) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), tell = (l) => { for (const [ok, t] of l) console.log(`${ok ? 'ok  ' : 'FAIL'}  ${t}`); return l.every(([ok]) => ok); };
  if (a[0] === '--lay') {
    const all = readdirSync(a[1]).filter((f) => f.endsWith('.json') && f !== 'virials.json').map((f) => JSON.parse(readFileSync(join(a[1], f), 'utf8'))), virials = JSON.parse(readFileSync(join(a[1], 'virials.json'), 'utf8')), pairs = A5.AIR_KINDS.map((k) => all.find((L) => L.kind === k)).filter(Boolean).map(({ kind, s, names, c }) => ({ kind, s, names, c }));
    if (!tell(lines({ pairs, virials }))) { console.log('air-law.js is left as it was'); process.exit(1); }
    const text = readFileSync(file, 'utf8'), i = text.indexOf('export default'); writeFileSync(file, `${text.slice(0, i)}export default ${JSON.stringify({ pairs, virials })};\n`); console.log('air-law.js is written');
  } else if (a[0] === '--try') {
    const law = madeUp(); let ok = tell(lines(law)); const flat = { kind: 'Ar Ar', s: 0, names: [[[0, 0], 'e', 3]], c: [5] };
    // against a sum done another way: two single sites, the plain integral on a fine line
    { let s = 0; const n = 60000, h = 30 / n, k = A5.KB * 300; for (let i = 0; i < n; i++) { const R = (i + 0.5) * h; s += R * R * (R < RIN ? -1 : Math.exp(-5 * Math.exp(-3 * (R - 3)) / k) - 1); } const b = -2 * Math.PI * A5.NA * s * h, u = virial(flat, 300); ok = tell([[Math.abs(b - u) < 0.01, `a single push by the plain integral on a fine line: ${b.toFixed(3)}, and here ${u.toFixed(3)} cm³/mol`]]) && ok; }
    const caught = (name, red) => { console.log(`${red ? 'ok  ' : 'FAIL'}  planted: ${name}: ${red ? 'caught' : 'NOT CAUGHT'}`); ok &&= red; };
    caught('one number of a pair is 1% off', Math.abs(virial({ ...law.pairs[0], c: law.pairs[0].c.map((x, i) => (i === 1 ? 1.01 * x : x)) }, 300) - law.virials[0][2]) > BAR_B);
    caught("the second pair of sites stands 0.05 angstrom farther", Math.abs(virial({ ...law.pairs[0], s: 0.85 }, 300) - law.virials[0][2]) > BAR_B);
    caught('the law is let go at its cut with no easing', (() => { const k = keeps(law.pairs, (A) => { A.airEase = A.airCut = 6; A.step(1); }); return k.swing > BAR_E; })());
    caught('the push has 1% more than the slope', (() => { const p = A5.Atoms.prototype, was = p.airPush; p.airPush = function (i, j, x, y, z) { const f = this.f.slice(), r = was.call(this, i, j, x, y, z); for (let t = 0; t < f.length; t++) if (this.f[t] !== f[t]) this.f[t] += 0.01 * (this.f[t] - f[t]); return r; }; try { return keeps(law.pairs, () => {}).off > BAR_F; } finally { p.airPush = was; } })());
    process.exit(ok ? 0 : 1);
  } else { const law = (await import(file)).default; if (!law) { console.log("the page holds no law of the air: the published model stands in"); process.exit(0); } process.exit(tell(lines(law)) ? 0 : 1); }
}
