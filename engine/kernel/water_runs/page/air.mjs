// The air's law under the page: nitrogen, oxygen and argon, two by two, solved from the electrons.
//   node air.mjs --lay FILE    writes docs/water-cube/air-law.js from ../air/air_laws.json, and checks it
//   node air.mjs               checks the law that the page holds
//   node air.mjs --plants      a planted fault for each test
// The tests, which smoke-waters.mjs runs too (W8):
//   places   the 72 places that came with the law: the page's function gives their energies within BAR_P kJ/mol, and
//            the engine's own tables, two molecules in a box, within BAR_T.
//   virial   each pair's second virial coefficient, by the page's own function (airEnergy: no table, no cut), against
//            the number sent, classical, for the page walks its atoms so: within 0.05 cm³/mol. It is -(N/2) times the
//            integral over all places and turns of exp(-u/kT) - 1, and where two atoms are nearer than 2 angstrom the
//            exponential is 0. The turns on 12 Gauss points a line and 12 round the axis, the middles by Simpson's
//            rule from RIN to ROUT, and past ROUT the tail that falls as the sixth power.
//   energy   dry air at 100 atm and 300 K with its bath off, 2 ps: the whole energy, places and motion together, moves
//            by at most 2 J/mol a molecule (a thousandth of its energy of motion, 6,240), and each of 6 atoms' pushes
//            is the slope of the energy within 1e-5 kJ/mol/angstrom.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const file = new URL('../../../../docs/water-cube/air-law.js', import.meta.url), A5 = await import(new URL('../../../../docs/water-cube/cube-atoms.js', import.meta.url));
export const BAR_P = 1e-9, BAR_T = 1e-5, BAR_B = 0.05, BAR_E = 2, BAR_F = 1e-5, RIN = 2.0, ROUT = 60;
function gauss(n) { const x = [], w = []; for (let i = 0; i < n; i++) { let t = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), d = 1; for (let it = 0; it < 50; it++) { let a = 1, b = t; for (let k = 2; k <= n; k++) [a, b] = [b, ((2 * k - 1) * t * b - (k - 1) * a) / k]; d = n * (t * b - a) / (t * t - 1); const s = b / d; t -= s; if (Math.abs(s) < 1e-15) break; } x.push(t); w.push(2 / ((1 - t * t) * d * d)); } return [x, w]; }
export function virial(law, kind, Ts) {
  const P = A5.airPairs(law, kind), k = Ts.map((T) => A5.KB * T), [gx, gw] = gauss(12), one = [[1], [2]], [ax, aw] = P.A === 'Ar' ? one : [gx, gw], [bx, bw] = P.B === 'Ar' ? one : [gx, gw], nf = P.A === 'Ar' || P.B === 'Ar' ? 1 : 12;
  // the mean over the turns of exp(-u/kT) - 1 at a distance; the middles stand along z
  const mean = (R) => { const s = k.map(() => 0); ax.forEach((ca, i) => { const sa = Math.sqrt(1 - ca * ca), ua = [sa, 0, ca]; bx.forEach((cb, j) => { const sb = Math.sqrt(1 - cb * cb); for (let f = 0; f < nf; f++) { const p = Math.PI * (f + 0.5) / nf, u = A5.airEnergy(P, [0, 0, R], ua, [sb * Math.cos(p), sb * Math.sin(p), cb], true), w = aw[i] * bw[j] / (4 * nf); for (let q = 0; q < k.length; q++) s[q] += w * (Math.exp(-u / k[q]) - 1); } }); }); return s; };
  const simpson = (a, b, n) => { const h = (b - a) / n, s = k.map(() => 0); for (let i = 0; i <= n; i++) { const R = a + i * h, m = mean(R), w = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * R * R * h / 3; m.forEach((x, q) => { s[q] += w * x; }); } return s; };
  const parts = [simpson(RIN, 6, 80), simpson(6, 12, 40), simpson(12, ROUT, 48), mean(ROUT).map((x) => x * ROUT ** 3 / 3)]; return Ts.map((_, q) => -2 * Math.PI * A5.NA * (-(RIN ** 3) / 3 + parts.reduce((s, x) => s + x[q], 0)));
}
export function places(law) {
  let off = 0, table = 0; const at = (kind, u, z) => { const S = A5.SPECIES[kind === 'N2' ? 1 : kind === 'O2' ? 2 : 3], b = kind === 'Ar' ? 0 : S.bonds[0][2] / 2; return { sp: S === A5.SPECIES[1] ? 1 : S === A5.SPECIES[2] ? 2 : 3, x: kind === 'Ar' ? [[20, 20, z]] : [1, -1].map((g) => [20 + g * b * u[0], 20 + g * b * u[1], z + g * b * u[2]]) }; };
  for (const t of law.tests) { const [a, b] = t.kind.split(' '), ua = t.a || [0, 0, 1], ub = t.b || [0, 0, 1]; off = Math.max(off, Math.abs(A5.airEnergy(A5.airPairs(law, t.kind), [0, 0, -t.r], ua, ub) - t.e));
    if (t.r < A5.AIR_EASE) { const A = new A5.Atoms({ box: [40, 40, 40], mols: [at(a, ua, 15), at(b, ub, 15 + t.r)], T: 300, seed: 1, energies: true, air: law }); A.forces(); table = Math.max(table, Math.abs(A.eair - t.e)); } }
  return { off, table };
}
export function keeps(law, step = (A) => A.step(1)) {
  const { A } = A5.begin({ phase: 'air', T: 300, p: 100 * 101325, xw: 0, seed: 3, energies: true, air: law }); A.step(300); A.thermostat = false; const E = []; for (let i = 0; i < 1000; i++) { step(A); E.push(A.total() / A.nm); }
  let off = 0; for (const a of [40, 200, 401, 700, 900, A.na - 1]) { const f = A.f[3 * a], q = A.x[3 * a], h = 1e-5, at = (x) => { A.listed = false; A.x[3 * a] = x; A.forces(); return A.epot; }, up = at(q + h), dn = at(q - h); at(q); off = Math.max(off, Math.abs(f + (up - dn) / (2 * h))); }
  return { swing: 1000 * (Math.max(...E) - Math.min(...E)), off };
}
// the tests' lines: [ok, words]
export function lines(law) {
  const out = [], p = places(law); out.push([law.tests.length >= 72 && p.off <= BAR_P && p.table <= BAR_T, `the air's law at the ${law.tests.length} places that came with it: the page's function within ${p.off.toExponential(1)} kJ/mol (bar ${BAR_P}), the engine's tables within ${p.table.toExponential(1)} (bar ${BAR_T})`]);
  for (const kind of A5.AIR_KINDS) { const v = law.virials[kind], got = virial(law, kind, v.kelvin), worst = Math.max(...got.map((u, i) => Math.abs(u - v.classical[i])));
    out.push([worst <= BAR_B, `${kind}: the second virial by the page's own function, ${v.kelvin.map((T, i) => `${got[i].toFixed(2)} at ${T} K (sent ${v.classical[i].toFixed(2)})`).join(', ')} cm³/mol; at most ${worst.toFixed(3)} apart (bar ${BAR_B})`]); }
  const e = keeps(law); out.push([e.swing <= BAR_E && e.off <= BAR_F, `dry air at 100 atm and 300 K with its bath off, 2 ps: its energy moves by ${e.swing.toFixed(3)} J/mol a molecule (bar ${BAR_E}); a push is the energy's slope within ${e.off.toExponential(1)} kJ/mol/angstrom (bar ${BAR_F})`]);
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), tell = (l) => { for (const [ok, t] of l) console.log(`${ok ? 'ok  ' : 'FAIL'}  ${t}`); return l.every(([ok]) => ok); };
  if (a[0] === '--lay') {
    const { half, damping, pairs, tests, virials } = JSON.parse(readFileSync(a[1], 'utf8')), law = { half, damping, pairs, tests, virials };
    if (!tell(lines(law))) { console.log('air-law.js is left as it was'); process.exit(1); }
    const text = readFileSync(file, 'utf8'), i = text.indexOf('export default'); writeFileSync(file, `${text.slice(0, i)}export default ${JSON.stringify(law)};\n`); console.log('air-law.js is written');
  } else if (a[0] === '--plants') {
    const law = (await import(file)).default, copy = () => structuredClone(law), T = [300], miss = (l, kind) => Math.abs(virial(l, kind, T)[0] - law.virials[kind].classical[1]) > BAR_B; let ok = true;
    const caught = (name, red) => { console.log(`${red ? 'ok  ' : 'FAIL'}  planted: ${name}: ${red ? 'caught' : 'NOT CAUGHT'}`); ok &&= red; };
    { const l = copy(); l.damping = 2.21; caught('the damping is 2.21 and not 2.2, by the places', places(l).off > BAR_P); }
    { const l = copy(); l.pairs['Ar Ar'].powers[6][0][0] *= 1.01; caught("argon's pull is 1% too strong, by the virial", miss(l, 'Ar Ar')); }
    { const l = copy(); l.pairs['N2 Ar'].s += 0.02; caught('the second pair of sites stands farther out, by the virial', miss(l, 'N2 Ar')); }
    { const p = A5.Atoms.prototype, was = p.airPush; p.airPush = function (i, j, x, y, z) { return was.call(this, i, j, 1.0001 * x, 1.0001 * y, 1.0001 * z); }; try { caught("the engine's tables are asked at another distance, by the places", places(law).table > BAR_T); } finally { p.airPush = was; } }
    caught('the law is let go at its cut with no easing, by the energy', keeps(law, (A) => { A.airEase = A.airCut = 6; A.step(1); }).swing > BAR_E);
    { const p = A5.Atoms.prototype, was = p.airPush; p.airPush = function (i, j, x, y, z) { const f = this.f.slice(), r = was.call(this, i, j, x, y, z); for (let t = 0; t < f.length; t++) if (this.f[t] !== f[t]) this.f[t] += 0.01 * (this.f[t] - f[t]); return r; }; try { caught('a push has 1% more than the slope, by the energy', keeps(law, () => {}).off > BAR_F); } finally { p.airPush = was; } }
    process.exit(ok ? 0 : 1);
  } else { const law = (await import(file)).default; if (!law) { console.log('the page holds no law of the air: the published model stands in'); process.exit(0); } process.exit(tell(lines(law)) ? 0 : 1); }
}
