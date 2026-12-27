// LINE THREE, part 2 (on trial): N free waters of law 7 (N = 3, and 2 beside it), each held within HOLD angstrom of
// the centre of the N. A classical walk at six temperatures that swap gives places at the named temperatures. At each
// place: the law; the whole table of second slopes of the 6N motions (by the slopes at 12N places beside it) and the
// same of each pair alone; the mean of the law over free rings of P copies, one ring a water, each laid with its mean
// place and mean turning on the water's place, at 0.8, 1 and 1.25 of hbar².
//   node free.mjs N OUT [--samples 32768] [--seed 5] [--gap 36] [--burn 90000] [--hold 4.0] [--ps 8,16,32]
//                [--temps 300,400] [--ladder 300,346,400,462,533,615] [--wall 2.2]
// Two oxygens nearer than the wall count as a wall (virial5s.mjs), on the walk and for a ring's copies.
// OUT_T<kelvin>.bin holds a row a place, OUT_T<kelvin>.json says what a row is. read3.mjs reads them.
import { writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';

const args = process.argv.slice(2), flag = (n, o) => (args.includes(n) ? args[args.indexOf(n) + 1] : o);
const N = Number(args[0]), OUT = args[1], SAMPLES = Number(flag('--samples', 32768)), SEED = Number(flag('--seed', 5));
const GAP = Number(flag('--gap', 36)), BURN = Number(flag('--burn', 90000)), HOLD = Number(flag('--hold', 4.0)), WALL = Number(flag('--wall', 2.2));
const PS = flag('--ps', '8,16,32').split(',').map(Number), TEMPS = flag('--temps', '300,400').split(',').map(Number);
const LADDER = flag('--ladder', '300,346,400,462,533,615').split(',').map(Number), LS = [0.8, 1, 1.25];
const mod = T.moduleOf(), rnd = C.draws(SEED), t00 = T.cpu(), PAIRS = [];
for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) PAIRS.push([i, j]);
const NP = PAIRS.length, D6 = 6 * N, ORIGIN = [24, 24, 24];

// ---- the law on k waters, all of them moving ----------------------------------------------------------------------
// ev(cs, as, g) lays water i at centre cs[i] (less the mean centre `mid`, about ORIGIN) with axes as[i], reads the
// pass and, where g is given, the 6k slopes: for each water three of its place (kJ/mol/A) and three of its turning
// about its own axes (kJ/mol/rad). A wall where two oxygens are nearer than WALL.
function lawOf(k) {
  const m = T.lone(mod), e = T.cluster(m, k), r = new Float64Array(9 * k), F = new Float64Array(m.u8.buffer, T.S.F5, 9 * k), body = m.body, cc = [0, 0, 0];
  let passes = 0;
  const ev = (cs, as, g, mid) => {
    for (let i = 0; i < k; i++) { cc[0] = cs[i][0] - mid[0] + ORIGIN[0]; cc[1] = cs[i][1] - mid[1] + ORIGIN[1]; cc[2] = cs[i][2] - mid[2] + ORIGIN[2]; T.put(body, cc, as[i], r, 9 * i); }
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) if (Math.hypot(r[9 * i] - r[9 * j], r[9 * i + 1] - r[9 * j + 1], r[9 * i + 2] - r[9 * j + 2]) < WALL) return Infinity;
    const v = e(r); passes++;
    if (g) for (let i = 0; i < k; i++) {
      let tx = 0, ty = 0, tz = 0, gx = 0, gy = 0, gz = 0; const o = 9 * i, a = as[i], cx = cs[i][0] - mid[0] + ORIGIN[0], cy = cs[i][1] - mid[1] + ORIGIN[1], cz = cs[i][2] - mid[2] + ORIGIN[2];
      for (let q = 0; q < 3; q++) { const fx = F[o + 3 * q], fy = F[o + 3 * q + 1], fz = F[o + 3 * q + 2], x = r[o + 3 * q] - cx, y = r[o + 3 * q + 1] - cy, z = r[o + 3 * q + 2] - cz; gx -= fx; gy -= fy; gz -= fz; tx += y * fz - z * fy; ty += z * fx - x * fz; tz += x * fy - y * fx; }
      g[6 * i] = gx; g[6 * i + 1] = gy; g[6 * i + 2] = gz;
      for (let q = 0; q < 3; q++) g[6 * i + 3 + q] = -(tx * a[3 * q] + ty * a[3 * q + 1] + tz * a[3 * q + 2]);
    }
    return v;
  };
  return { ev, m, body, r, passes: () => passes };
}
const whole = lawOf(N), pair = N > 2 ? lawOf(2) : whole, body = C.bodyOf(whole.body), U = [];
for (let i = 0; i < N; i++) U.push(...body.u);
const midOf = (cs) => [0, 1, 2].map((y) => cs.reduce((s, c) => s + c[y], 0) / N);
const oxy = (c, a, o) => { o[0] = c[0] + body.zo * a[6]; o[1] = c[1] + body.zo * a[7]; o[2] = c[2] + body.zo * a[8]; return o; };

// ---- the table of second slopes of the 6k motions, each weighed by its mass: ps⁻² ------------------------------------
const HT = 0.004, HR = 0.004;
function tableOf(law, cs, as, mid, H) {
  const k = cs.length, n6 = 6 * k, gp = new Float64Array(n6), gm = new Float64Array(n6), d = [0, 0, 0];
  for (let i = 0; i < k; i++) for (let p = 0; p < 6; p++) {
    const keepC = cs[i], keepA = as[i], col = 6 * i + p, h = p < 3 ? HT : HR;
    for (const [s, g] of [[1, gp], [-1, gm]]) {
      if (p < 3) { const c = keepC.slice(); c[p] += s * h; cs[i] = c; } else { d[0] = d[1] = d[2] = 0; d[p - 3] = s * h; as[i] = C.spun(keepA, d); }
      law.ev(cs, as, g, mid); cs[i] = keepC; as[i] = keepA;
    }
    for (let q = 0; q < n6; q++) H[q][col] = (gp[q] - gm[q]) / (2 * h);
  }
  for (let p = 0; p < n6; p++) for (let q = 0; q <= p; q++) { const v = 0.5 * (H[p][q] + H[q][p]) * U[p] * U[q]; H[p][q] = H[q][p] = v; }
  return H;
}
const sq = (n) => Array.from({ length: n }, () => new Float64Array(n));
const block = (H, i, out) => { for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) out[p][q] = H[6 * i + p][6 * i + q]; return out; };

// ---- the start: the N at the corners of a ring of side 2.9 A, each turned at random; then tests ---------------------
const startC = Array.from({ length: N }, (_, i) => { const R = N === 2 ? 1.45 : 2.9 / (2 * Math.sin(Math.PI / N)), t = 2 * Math.PI * i / N; return [R * Math.cos(t), R * Math.sin(t), 0]; });
const startA = Array.from({ length: N }, () => C.mat((() => { const q = rnd.unit(4); return q; })()));
{
  const mid = midOf(startC), g = new Float64Array(D6), v = whole.ev(startC, startA, g, mid); let worst = 0;
  for (let i = 0; i < N; i++) for (let p = 0; p < 6; p++) {
    const h = 1e-4, at = (s) => { const cs = startC.map((c) => c.slice()), as = startA.map((a) => a.slice()); if (p < 3) cs[i][p] += s * h; else { const d = [0, 0, 0]; d[p - 3] = s * h; as[i] = C.spun(as[i], d); } return whole.ev(cs, as, null, mid); };
    worst = Math.max(worst, Math.abs((at(1) - at(-1)) / (2 * h) - g[6 * i + p]) / (1 + Math.abs(g[6 * i + p])));
  }
  // the same trio moved and turned as one
  const q = C.mat(rnd.unit(4)), turn = (x) => [0, 1, 2].map((y) => q[y] * x[0] + q[3 + y] * x[1] + q[6 + y] * x[2]), cs2 = startC.map((c) => turn(c).map((x, y) => x + [3.1, -2.2, 1.7][y])), as2 = startA.map((a) => [...turn(a.slice(0, 3)), ...turn(a.slice(3, 6)), ...turn(a.slice(6, 9))]);
  const v2 = whole.ev(cs2, as2, null, midOf(cs2)), v3 = whole.ev(cs2, as2, null, [0, 0, 0]);
  console.log(`N ${N}: start ${v.toFixed(3)} kJ/mol; the pass's ${D6} slopes are the law's differences within ${worst.toExponential(1)} of their size; moved and turned as one the law changes by ${Math.abs(v2 - v).toExponential(1)}, laid elsewhere by ${Math.abs(v3 - v).toExponential(1)} kJ/mol`);
  if (!(worst < 1e-5) || !(Math.abs(v2 - v) < 1e-6) || !(Math.abs(v3 - v) < 1e-6)) throw new Error('the law on the lone waters fails its own test');
}

// ---- the classical walk ---------------------------------------------------------------------------------------------
const chains = LADDER.map((K) => ({ K, kT: C.GAS * K, c: startC.map((c) => c.slice()), a: startA.map((a) => a.slice()), v: 0, dt: 0.15, dr: 0.2, took: 0, tried: 0, swapped: 0, swaps: 0 }));
for (const ch of chains) ch.v = whole.ev(ch.c, ch.a, null, midOf(ch.c));
function step(ch) {
  const i = (rnd.u() * N) | 0, keepC = ch.c[i], keepA = ch.a[i];
  ch.tried++;
  ch.c[i] = [keepC[0] + ch.dt * (2 * rnd.u() - 1), keepC[1] + ch.dt * (2 * rnd.u() - 1), keepC[2] + ch.dt * (2 * rnd.u() - 1)];
  const mid = midOf(ch.c);
  for (let j = 0; j < N; j++) if (Math.hypot(ch.c[j][0] - mid[0], ch.c[j][1] - mid[1], ch.c[j][2] - mid[2]) > HOLD) { ch.c[i] = keepC; return; }
  ch.a[i] = C.spun(keepA, [ch.dr * (2 * rnd.u() - 1), ch.dr * (2 * rnd.u() - 1), ch.dr * (2 * rnd.u() - 1)]);
  const v = whole.ev(ch.c, ch.a, null, mid);
  if (v <= ch.v || rnd.u() < Math.exp(-(v - ch.v) / ch.kT)) { ch.v = v; ch.took++; } else { ch.c[i] = keepC; ch.a[i] = keepA; }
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
  if (s % 500 === 499 && s < BURN * 0.7) for (const ch of chains) { const r = ch.took / ch.tried, f = r > 0.45 ? 1.15 : r < 0.3 ? 0.85 : 1; ch.dt = Math.min(1.5, ch.dt * f); ch.dr = Math.min(1.2, ch.dr * f); ch.took = ch.tried = 0; }
}
for (const ch of chains) { ch.took = ch.tried = ch.swapped = ch.swaps = 0; }
const kept = TEMPS.map(() => []);
for (let s = 0, par = 0; kept[0].length < SAMPLES; s++) {
  for (const ch of chains) step(ch);
  if (s % 10 === 9) swap(par ^= 1);
  if (s % GAP === GAP - 1) TEMPS.forEach((K, t) => { const ch = chains.find((x) => x.K === K); kept[t].push({ c: ch.c.map((c) => c.slice()), a: ch.a.map((a) => a.slice()), v: ch.v }); });
}
const walkSeconds = T.cpu() - t00;
console.log(`N ${N}: the walk, ${SAMPLES} places a temperature, ${walkSeconds.toFixed(0)} s; steps taken ${chains.map((ch) => `${ch.K} K ${(ch.took / ch.tried).toFixed(2)} (${ch.dt.toFixed(2)} A, ${ch.dr.toFixed(2)} rad)`).join(', ')}; swaps taken ${chains.slice(0, -1).map((ch) => (ch.swapped / Math.max(1, ch.swaps)).toFixed(2)).join(' ')}`);

// ---- at each place -----------------------------------------------------------------------------------------------------
// a row: places (3N, less the mean centre), axes (9N), the law, then springs: own (6N: each water's own table in the
// whole law), own2 (6N: each water's own table summed over its pairs alone), all (6N: the whole table), all2 (6N: the
// whole table of the pairs alone), pown (12 a pair: the two own tables in the pair alone), pall (12 a pair: the pair's
// whole table); rings (3 a P); the oxygens' distances at the place and over the largest ring's copies
const LAYOUT = { c: 0, a: 3 * N, v: 12 * N, own: 12 * N + 1, own2: 18 * N + 1, all: 24 * N + 1, all2: 30 * N + 1, pown: 36 * N + 1, pall: 36 * N + 1 + 12 * NP, rings: 36 * N + 1 + 24 * NP, oo: 36 * N + 1 + 24 * NP + 3 * PS.length, oo_ring: 36 * N + 1 + 25 * NP + 3 * PS.length };
const WIDTH = LAYOUT.oo_ring + NP;
const H = sq(D6), H2 = sq(D6), Hp = sq(12), B = sq(6), B2 = Array.from({ length: N }, () => sq(6));
const PMAX = Math.max(...PS), dpl = Array.from({ length: N }, () => new Float64Array(3 * PMAX)), shapes = Array.from({ length: N }, () => new Float64Array(9 * PMAX)), ax = Array.from({ length: N }, () => new Float64Array(9)), cs = Array.from({ length: N }, () => [0, 0, 0]), o1 = [0, 0, 0], o2 = [0, 0, 0];
TEMPS.forEach((K, t) => {
  const kT = C.GAS * K, t0 = T.cpu(), rows = new Float64Array(SAMPLES * WIDTH);
  const pools = PS.map((P) => LS.map((l) => C.turnRings(P, kT, l, body, rnd))), places = PS.map((P) => C.placeRings(P, kT, C.M, rnd));
  let walls = 0, low = Infinity;
  kept[t].forEach(({ c, a, v }, s) => {
    const o = s * WIDTH, mid = midOf(c);
    for (let i = 0; i < N; i++) { for (let y = 0; y < 3; y++) rows[o + 3 * i + y] = c[i][y] - mid[y]; for (let y = 0; y < 9; y++) rows[o + LAYOUT.a + 9 * i + y] = a[i][y]; }
    rows[o + LAYOUT.v] = v;
    tableOf(whole, c, a, mid, H);
    for (let i = 0; i < N; i++) C.springs(block(H, i, B)).forEach((l, y) => { rows[o + LAYOUT.own + 6 * i + y] = l; });
    C.springs(H).forEach((l, y) => { rows[o + LAYOUT.all + y] = l; });
    for (const r of H2) r.fill(0);
    for (const b of B2) for (const r of b) r.fill(0);
    PAIRS.forEach(([i, j], q) => {
      const pc = [c[i], c[j]], pa = [a[i], a[j]];
      if (N > 2) tableOf(pair, pc, pa, mid, Hp); else for (let p = 0; p < 12; p++) Hp[p].set(H[p]);
      [i, j].forEach((w, e) => { C.springs(block(Hp, e, B)).forEach((l, y) => { rows[o + LAYOUT.pown + 12 * q + 6 * e + y] = l; }); for (let p = 0; p < 6; p++) for (let u = 0; u < 6; u++) B2[w][p][u] += B[p][u]; });
      C.springs(Hp).forEach((l, y) => { rows[o + LAYOUT.pall + 12 * q + y] = l; });
      const at = [i, j]; for (let p = 0; p < 12; p++) for (let u = 0; u < 12; u++) H2[6 * at[Math.floor(p / 6)] + (p % 6)][6 * at[Math.floor(u / 6)] + (u % 6)] += Hp[p][u];
    });
    for (let i = 0; i < N; i++) C.springs(B2[i]).forEach((l, y) => { rows[o + LAYOUT.own2 + 6 * i + y] = l; });
    C.springs(H2).forEach((l, y) => { rows[o + LAYOUT.all2 + y] = l; });
    PAIRS.forEach(([i, j], q) => { oxy(c[i], a[i], o1); oxy(c[j], a[j], o2); rows[o + LAYOUT.oo + q] = Math.hypot(o1[0] - o2[0], o1[1] - o2[1], o1[2] - o2[2]); });
    PS.forEach((P, p) => {
      for (let i = 0; i < N; i++) places[p](dpl[i]);
      LS.forEach((l, q) => {
        const sl = Math.sqrt(l), last = p === PS.length - 1 && q === 1; let sum = 0;
        for (let i = 0; i < N; i++) shapes[i].set(pools[p][q].draw().subarray(0, 9 * P));
        for (let k = 0; k < P; k++) {
          for (let i = 0; i < N; i++) { C.layTurn(shapes[i], k, a[i], ax[i]); cs[i][0] = c[i][0] + sl * dpl[i][3 * k]; cs[i][1] = c[i][1] + sl * dpl[i][3 * k + 1]; cs[i][2] = c[i][2] + sl * dpl[i][3 * k + 2]; }
          const e = whole.ev(cs, ax, null, mid);
          if (!Number.isFinite(e)) { walls++; sum = Infinity; } else { if (e < low) low = e; sum += e; }
          if (last) PAIRS.forEach(([i, j], u) => { oxy(cs[i], ax[i], o1); oxy(cs[j], ax[j], o2); rows[o + LAYOUT.oo_ring + u] += Math.hypot(o1[0] - o2[0], o1[1] - o2[1], o1[2] - o2[2]) / P; });
        }
        rows[o + LAYOUT.rings + 3 * p + q] = sum / P;
      });
    });
  });
  const name = `${OUT}_T${K}`;
  writeFileSync(`${name}.bin`, Buffer.from(rows.buffer));
  writeFileSync(`${name}.json`, `${JSON.stringify({ N, T: K, rows: SAMPLES, width: WIDTH, layout: LAYOUT, pairs: PAIRS, P: PS, lam: LS, hold: HOLD, wall: WALL, gap: GAP, seed: SEED, ladder: LADDER, body: whole.body, I: body.I, walls, lowest: low, walkLowest: Math.min(...kept[t].map((x) => x.v)), seconds: T.cpu() - t0, walkSeconds, passes: whole.passes() + (N > 2 ? pair.passes() : 0) })}\n`);
  console.log(`N ${N}, ${K} K: ${SAMPLES} places read in ${(T.cpu() - t0).toFixed(0)} s; ${walls} copies at the wall, the lowest law of a copy ${low.toFixed(2)} kJ/mol, the walk's lowest ${Math.min(...kept[t].map((x) => x.v)).toFixed(2)}, the walk's mean ${(kept[t].reduce((s, x) => s + x.v, 0) / SAMPLES).toFixed(2)}`);
});
