// LINE THREE, part 1 (on trial): one water of law 7 among n fixed neighbours placed as in law 7's ice at rest.
//   node one.mjs ICE.json N OUT [--samples 16384] [--seed 3] [--gap 50] [--burn 30000] [--hold 1.0] [--ps 8,16,32]
//                [--temps 240,300] [--pick 1,2] [--plant name]
// --pick names the neighbours (1 the nearest); without it the n nearest stand.
// A classical walk at six temperatures that swap gives places at the named temperatures. At each place: the law and
// its six slopes; the table of second slopes of the whole law, and of each pair alone; the mean of the law over free
// rings of P copies laid with their mean place and mean turning on the place, at 0.8, 1 and 1.25 of hbar².
// OUT_T<kelvin>.bin holds a row a place, OUT_T<kelvin>.json says what a row is. read1.mjs reads them.
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';

const args = process.argv.slice(2), flag = (n, o) => (args.includes(n) ? args[args.indexOf(n) + 1] : o);
const [ICE, N_, OUT] = args, n = Number(N_), SAMPLES = Number(flag('--samples', 16384)), SEED = Number(flag('--seed', 3));
const GAP = Number(flag('--gap', 50)), BURN = Number(flag('--burn', 30000)), HOLD = Number(flag('--hold', 1.0));
const PS = flag('--ps', '8,16,32').split(',').map(Number), TEMPS = flag('--temps', '240,300').split(',').map(Number);
const LS = [0.8, 1, 1.25], LADDER = [240, 270, 300, 340, 390, 450], PLANT = flag('--plant', '');
const ice = JSON.parse(readFileSync(ICE, 'utf8')), mod = T.moduleOf(), rnd = C.draws(SEED), t00 = T.cpu();

// ---- the law on the n + 1 waters, and on a pair -----------------------------------------------------------------
// eval(c, a, g) lays the moving water, reads the pass and, where g is given, its six slopes: three of its place
// (kJ/mol/A) and three of its turning about its own axes (kJ/mol/rad)
function among(count, fixed) {
  const m = T.lone(mod), e = T.cluster(m, count), r = new Float64Array(9 * count), F = new Float64Array(m.u8.buffer, T.S.F5, 9 * count);
  let passes = 0;
  const set = (ws) => ws.forEach((w, j) => r.set(w, 9 * (j + 1)));
  set(fixed);
  const ev = (c, a, g) => {
    T.put(m.body, c, a, r, 0); const v = e(r); passes++;
    if (g) {
      let tx = 0, ty = 0, tz = 0; g[0] = g[1] = g[2] = 0;
      for (let q = 0; q < 3; q++) { const fx = F[3 * q], fy = F[3 * q + 1], fz = F[3 * q + 2], x = r[3 * q] - c[0], y = r[3 * q + 1] - c[1], z = r[3 * q + 2] - c[2]; g[0] -= fx; g[1] -= fy; g[2] -= fz; tx += y * fz - z * fy; ty += z * fx - x * fz; tz += x * fy - y * fx; }
      for (let k = 0; k < 3; k++) g[3 + k] = -(tx * a[3 * k] + ty * a[3 * k + 1] + tz * a[3 * k + 2]);
    }
    return v;
  };
  return { ev, set, m, r, passes: () => passes };
}
const PICK = flag('--pick', Array.from({ length: n }, (_, j) => j + 1).join(',')).split(',').map(Number);
if (PICK.length !== n) throw new Error('--pick names n neighbours');
const fixed = PICK.map((j) => ice.waters[j]), whole = among(n + 1, fixed), pair = among(2, [fixed[0]]), body = C.bodyOf(whole.m.body);
const { c: c0, a: a0 } = T.rigidOf(whole.m.body, ice.waters[0]), Ofix = fixed.map((w) => w.slice(0, 3));
const V = (c, a) => whole.ev(c, a, null);

// ---- the slopes against the law's own differences, once --------------------------------------------------------
{
  const g = new Float64Array(6), c = c0.map((x) => x + 0.05), a = C.spun(a0, [0.05, -0.04, 0.03]); whole.ev(c, a, g);
  let worst = 0;
  for (let k = 0; k < 6; k++) { const h = 1e-4, d = [0, 0, 0], at = (s) => { if (k < 3) { const cc = c.slice(); cc[k] += s * h; return V(cc, a); } d[0] = d[1] = d[2] = 0; d[k - 3] = s * h; return V(c, C.spun(a, d)); }; worst = Math.max(worst, Math.abs((at(1) - at(-1)) / (2 * h) - g[k]) / (1 + Math.abs(g[k]))); }
  console.log(`n ${n}: the pass's six slopes are the law's differences within ${worst.toExponential(1)} of their size`);
  if (!(worst < 1e-5)) throw new Error('the slopes are not the law\'s');
}

// ---- the classical walk ---------------------------------------------------------------------------------------------
const chains = LADDER.map((K) => ({ K, kT: C.GAS * K, c: c0.slice(), a: a0.slice(), v: V(c0, a0), dt: 0.08, dr: 0.10, took: 0, tried: 0, swapped: 0, swaps: 0 }));
function step(ch) {
  const c = [ch.c[0] + ch.dt * (2 * rnd.u() - 1), ch.c[1] + ch.dt * (2 * rnd.u() - 1), ch.c[2] + ch.dt * (2 * rnd.u() - 1)];
  ch.tried++;
  if (Math.hypot(c[0] - c0[0], c[1] - c0[1], c[2] - c0[2]) > HOLD) return;
  const a = C.spun(ch.a, [ch.dr * (2 * rnd.u() - 1), ch.dr * (2 * rnd.u() - 1), ch.dr * (2 * rnd.u() - 1)]), v = V(c, a);
  if (v <= ch.v || rnd.u() < Math.exp(-(v - ch.v) / ch.kT)) { ch.c = c; ch.a = a; ch.v = v; ch.took++; }
}
function swap(par) {
  for (let i = par; i + 1 < chains.length; i += 2) {
    const p = chains[i], q = chains[i + 1], x = (1 / p.kT - 1 / q.kT) * (p.v - q.v); p.swaps++;
    if (x >= 0 || rnd.u() < Math.exp(x)) { [p.c, q.c] = [q.c, p.c]; [p.a, q.a] = [q.a, p.a]; [p.v, q.v] = [q.v, p.v]; p.swapped++; }
  }
}
for (let s = 0, par = 0; s < BURN; s++) {
  for (const ch of chains) step(ch);
  if (s % 10 === 9) swap(par ^= 1);
  if (s % 500 === 499 && s < BURN * 0.7) for (const ch of chains) { const r = ch.took / ch.tried; const f = r > 0.45 ? 1.15 : r < 0.3 ? 0.85 : 1; ch.dt = Math.min(0.5, ch.dt * f); ch.dr = Math.min(0.8, ch.dr * f); ch.took = ch.tried = 0; }
}
for (const ch of chains) { ch.took = ch.tried = ch.swapped = ch.swaps = 0; }
const kept = TEMPS.map(() => []);
for (let s = 0, par = 0; kept[0].length < SAMPLES; s++) {
  for (const ch of chains) step(ch);
  if (s % 10 === 9) swap(par ^= 1);
  if (s % GAP === GAP - 1) TEMPS.forEach((K, t) => { const ch = chains.find((x) => x.K === K); kept[t].push({ c: ch.c.slice(), a: ch.a.slice(), v: ch.v }); });
}
const walkSeconds = T.cpu() - t00;
console.log(`n ${n}: the walk, ${SAMPLES} places a temperature, ${walkSeconds.toFixed(0)} s; steps taken ${chains.map((ch) => `${ch.K} K ${(ch.took / ch.tried).toFixed(2)} (${ch.dt.toFixed(3)} A, ${ch.dr.toFixed(3)} rad)`).join(', ')}; swaps taken ${chains.slice(0, -1).map((ch) => (ch.swapped / Math.max(1, ch.swaps)).toFixed(2)).join(' ')}`);

// ---- at each place -----------------------------------------------------------------------------------------------------
const WIDTH = 3 + 9 + 1 + 6 + 6 + 6 + 6 * n + PS.length * 3 + 2 * n, LAYOUT = { c: 0, a: 3, v: 12, g: 13, whole: 19, summed: 25, pairs: 31, rings: 31 + 6 * n, oo_ring: 31 + 6 * n + PS.length * 3, oo: 31 + 7 * n + PS.length * 3 };
const gradW = (c, a, g) => whole.ev(c, a, g), gradP = (c, a, g) => pair.ev(c, a, g);
const H = Array.from({ length: 6 }, () => new Float64Array(6)), Hs = Array.from({ length: 6 }, () => new Float64Array(6)), g6 = new Float64Array(6);
const dpl = new Float64Array(3 * Math.max(...PS)), ax = new Float64Array(9), cc = [0, 0, 0], Opos = new Float64Array(3);
TEMPS.forEach((K, t) => {
  const kT = C.GAS * K, t0 = T.cpu(), rows = new Float64Array(SAMPLES * WIDTH);
  const pools = PS.map((P) => LS.map((l) => C.turnRings(P, kT, l, body, rnd, { plant: PLANT === 'moments' ? 'moments' : null }))), places = PS.map((P) => C.placeRings(P, kT, C.M, rnd));
  let odd = 0, low = Infinity;
  kept[t].forEach(({ c, a, v }, i) => {
    const o = i * WIDTH;
    for (let k = 0; k < 3; k++) rows[o + k] = c[k] - c0[k];
    for (let k = 0; k < 9; k++) rows[o + 3 + k] = a[k];
    rows[o + 12] = v; gradW(c, a, g6); for (let k = 0; k < 6; k++) rows[o + 13 + k] = g6[k];
    C.springs(C.tableOf(gradW, c, a, body.u, H)).forEach((l, k) => { rows[o + 19 + k] = l; });
    for (const r of Hs) r.fill(0);
    fixed.forEach((w, j) => { pair.set([w]); const Hj = C.tableOf(gradP, c, a, body.u); C.springs(Hj).forEach((l, k) => { rows[o + 31 + 6 * j + k] = l; }); for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) Hs[p][q] += Hj[p][q]; });
    C.springs(Hs).forEach((l, k) => { rows[o + 25 + k] = l; });
    // the oxygens' distances at the place
    for (let k = 0; k < 3; k++) Opos[k] = c[k] + body.zo * a[6 + k];
    Ofix.forEach((q, j) => { rows[o + LAYOUT.oo + j] = Math.hypot(Opos[0] - q[0], Opos[1] - q[1], Opos[2] - q[2]); });
    PS.forEach((P, p) => {
      places[p](dpl);
      LS.forEach((l, q) => {
        const sh = pools[p][q].draw(), sl = Math.sqrt(l), last = p === PS.length - 1 && q === 1; let s = 0;
        for (let k = 0; k < P; k++) {
          C.layTurn(sh, k, a, ax); cc[0] = c[0] + sl * dpl[3 * k]; cc[1] = c[1] + sl * dpl[3 * k + 1]; cc[2] = c[2] + sl * dpl[3 * k + 2];
          let e = V(cc, ax); if (!Number.isFinite(e)) { e = 1e6; odd++; } if (e < low) low = e; s += e;
          if (last) Ofix.forEach((w, j) => { rows[o + LAYOUT.oo_ring + j] += Math.hypot(cc[0] + body.zo * ax[6] - w[0], cc[1] + body.zo * ax[7] - w[1], cc[2] + body.zo * ax[8] - w[2]) / P; });
        }
        rows[o + LAYOUT.rings + 3 * p + q] = s / P;
      });
    });
  });
  const name = `${OUT}_T${K}`;
  writeFileSync(`${name}.bin`, Buffer.from(rows.buffer));
  writeFileSync(`${name}.json`, `${JSON.stringify({ n, T: K, rows: SAMPLES, width: WIDTH, layout: LAYOUT, P: PS, lam: LS, hold: HOLD, gap: GAP, seed: SEED, plant: PLANT, c0, a0, fixed, pick: PICK, R: PICK.map((j) => ice.R[j - 1]), kind: PICK.map((j) => ice.kind[j - 1]), body: whole.m.body, I: body.I, ladder: LADDER, odd, lowest: low, seconds: T.cpu() - t0, walkSeconds, passes: whole.passes() + pair.passes() })}\n`);
  console.log(`n ${n}, ${K} K: ${SAMPLES} places read in ${(T.cpu() - t0).toFixed(0)} s; ${odd} copies with no finite law, the lowest law of a copy ${low.toFixed(2)} kJ/mol, the walk's lowest ${Math.min(...kept[t].map((x) => x.v)).toFixed(2)}`);
});
