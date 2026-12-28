// Line hot (issue #552), tasks 1 to 3: the readers of the hot slabs.
//
//   node read5h.mjs slabs [--runs DIR]     each slab of slab5h.mjs: both densities, the steam's push, the thickness
//   node read5h.mjs water                  the universal law's reader on real water's own densities (IAPWS-95)
//   node read5h.mjs law [--runs DIR]       law 7's critical point by that reader, from the slabs of 5 cells
//   node read5h.mjs vapour [--w3 DIR]      the vapour's conduction from the columns of press5v.mjs's W3 (task 5)
//
// The profile's reader: the first 200 ps of a walk's read are left out, for near the critical point the steam fills
// slower than the walk's wait. Over a part of 50 ps the oxygens' heights in bins of 1 angstrom are met by
//   rho(z) = rho_v + (rho_l - rho_v)/2 * (tanh((z - z1)/w) - tanh((z - z2)/w)),
// the bins within WALL of a wall left out. A slab's number is the mean over its parts, its error their scatter.
// The universal law's reader: rho_l - rho_v = B (1 - T/Tc)^BETA, so (rho_l - rho_v)^(1/BETA) is a line in T that
// crosses zero at Tc; the diameter (rho_l + rho_v)/2 is a line in T and gives rho_c at Tc; ln p is a line in 1/T
// and gives p_c at Tc. Lines are drawn by the errors' squares.
// Real water (iapws95.mjs) is printed beside and enters no number of law 7.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), KERNEL = resolve(HERE, '..', '..'), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const { state, TC, RHOC } = await import(pathToFileURL(join(KERNEL, 'iapws95.mjs')));
const { gauges, MPA } = await import(pathToFileURL(join(KERNEL, 'scripts5v.mjs')));
export const BETA = 0.326, NA = 0.602214076, WALL = 8.0, PART = 25, SKIP = 100;

const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const sem = (v) => { if (v.length < 2) return NaN; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0.0) / (v.length - 1) / v.length); };
// a mean and its error: the scatter of the parts, or of their means by threes or by sixes where that is more, for
// near the critical point a slab's density moves slower than a part
const by = (v, k) => Array.from({ length: Math.floor(v.length / k) }, (_, i) => mean(v.slice(i * k, (i + 1) * k)));
export const over = (v) => ({ mean: mean(v), err: Math.max(sem(v), ...[3, 6].filter((k) => v.length >= 4 * k).map((k) => sem(by(v, k)))) });

// ---- a line by the errors' squares: y = a + b (x - x0), x0 the weighted mean of x ------------------------------------
// returns a, b, their errors (a and b are not correlated about x0), and chi2 a degree of freedom
export function line(x, y, s) {
  const w = s.map((q) => 1.0 / (q * q)), W = w.reduce((a, b) => a + b, 0.0), x0 = x.reduce((a, q, i) => a + (w[i] * q), 0.0) / W;
  const a = y.reduce((p, q, i) => p + (w[i] * q), 0.0) / W, Sxx = x.reduce((p, q, i) => p + (w[i] * ((q - x0) ** 2)), 0.0);
  const b = x.reduce((p, q, i) => p + (w[i] * (q - x0) * (y[i] - a)), 0.0) / Sxx;
  const chi2 = x.reduce((p, q, i) => p + (w[i] * ((y[i] - a - (b * (q - x0))) ** 2)), 0.0), dof = x.length - 2;
  return { x0, a, b, a_err: Math.sqrt(1.0 / W), b_err: Math.sqrt(1.0 / Sxx), chi2: dof > 0 ? chi2 / dof : 0.0 };
}

// ---- the universal law's reader ---------------------------------------------------------------------------------------
// rows: { T, rhoL: [x, err], rhoV: [x, err], p: [x, err] } in any one unit of density; beta the exponent.
// An error is widened by the root of chi2 a degree of freedom where that is over 1.
export function critical(rows, beta = BETA) {
  const T = rows.map((r) => r.T), gap = rows.map((r) => r.rhoL[0] - r.rhoV[0]), ge = rows.map((r) => Math.hypot(r.rhoL[1], r.rhoV[1]));
  if (gap.some((g) => !(g > 0.0))) throw new Error('a slab holds no two densities');
  const y = gap.map((g) => g ** (1.0 / beta)), ys = gap.map((g, i) => (y[i] / (beta * g)) * ge[i]);
  const L = line(T, y, ys), wide = (l) => Math.max(1.0, Math.sqrt(l.chi2));
  const Tc = L.x0 - (L.a / L.b), Tc_err = wide(L) * Math.hypot(L.a_err / L.b, (L.a * L.b_err) / (L.b * L.b));
  const B = (-L.b * Tc) ** beta;
  const D = line(T, rows.map((r) => 0.5 * (r.rhoL[0] + r.rhoV[0])), ge.map((e) => 0.5 * e));
  const rhoc = D.a + (D.b * (Tc - D.x0)), rhoc_err = Math.hypot(wide(D) * D.a_err, wide(D) * D.b_err * (Tc - D.x0), D.b * Tc_err);
  const out = { beta, Tc, Tc_err, B, rhoc, rhoc_err, slope: D.b, chi2_gap: L.chi2, chi2_diameter: D.chi2 };
  if (rows.every((r) => r.p && r.p[0] > 0.0)) {
    const P = line(rows.map((r) => 1.0 / r.T), rows.map((r) => Math.log(r.p[0])), rows.map((r) => r.p[1] / r.p[0]));
    const at = (1.0 / Tc) - P.x0, lnp = P.a + (P.b * at);
    out.pc = Math.exp(lnp); out.chi2_p = P.chi2;
    out.pc_err = out.pc * Math.hypot(wide(P) * P.a_err, wide(P) * P.b_err * at, (P.b * Tc_err) / (Tc * Tc));
  }
  return out;
}

// ---- real water's own two densities at T, kg/m3, and its push, MPa (IAPWS-95) -----------------------------------------
// Newton's steps on equal push and equal Gibbs energy, from the release's own auxiliary curves as the first guess
export function saturation(T) {
  const th = 1.0 - (T / TC), b = [1.99274064, 1.09965342, -0.510839303, -1.75493479, -45.5170352, -674694.45], c = [-2.0315024, -2.6830294, -5.38626492, -17.2991605, -44.7586581, -63.9201063];
  let l = RHOC * (1.0 + (b[0] * (th ** (1 / 3))) + (b[1] * (th ** (2 / 3))) + (b[2] * (th ** (5 / 3))) + (b[3] * (th ** (16 / 3))) + (b[4] * (th ** (43 / 3))) + (b[5] * (th ** (110 / 3))));
  let v = RHOC * Math.exp((c[0] * (th ** (2 / 6))) + (c[1] * (th ** (4 / 6))) + (c[2] * (th ** (8 / 6))) + (c[3] * (th ** (18 / 6))) + (c[4] * (th ** (37 / 6))) + (c[5] * (th ** (71 / 6))));
  const F = (a, q) => { const A = state(a, T), Q = state(q, T); return [(A.p - Q.p) / Q.p, (A.g - Q.g) / (461.51805 * T)]; };
  for (let it = 0; it < 60; it++) {
    const f = F(l, v), h = 1e-6, fl = F(l * (1 + h), v), fv = F(l, v * (1 + h));
    const J = [[(fl[0] - f[0]) / (l * h), (fv[0] - f[0]) / (v * h)], [(fl[1] - f[1]) / (l * h), (fv[1] - f[1]) / (v * h)]], det = (J[0][0] * J[1][1]) - (J[0][1] * J[1][0]);
    const dl = ((f[0] * J[1][1]) - (f[1] * J[0][1])) / det, dv = ((J[0][0] * f[1]) - (J[1][0] * f[0])) / det;
    l -= dl; v -= dv;
    if (Math.abs(dl) < 1e-10 * l && Math.abs(dv) < 1e-10 * v) break;
  }
  const A = state(l, T), Q = state(v, T);
  return { T, rhoL: l, rhoV: v, p: Q.p / 1e6, dp: Math.abs(A.p - Q.p) / Q.p, dg: Math.abs(A.g - Q.g) / (461.51805 * T) };
}
// real water as the reader's rows, every density with one error
export const waterRows = (temps, err = 1.0) => temps.map((T) => { const s = saturation(T); return { T, rhoL: [s.rhoL, err], rhoV: [s.rhoV, err], p: [s.p, 0.01 * s.p] }; });

// ---- the profile's reader ---------------------------------------------------------------------------------------------
export const shape = (z, [rl, rv, z1, z2, w]) => rv + (0.5 * (rl - rv) * (Math.tanh((z - z1) / w) - Math.tanh((z - z2) / w)));
// z the bins' middles and rho their densities: the five numbers by least squares, Levenberg's damped steps
export function profile(z, rho) {
  const n = z.length, hi = Math.max(...rho), lo = Math.min(...rho), half = 0.5 * (hi + lo), inn = z.filter((_, i) => rho[i] > half);
  let p = [hi, lo, inn[0], inn.at(-1), 3.0], lam = 1e-3;
  const cost = (q) => z.reduce((s, x, i) => s + ((shape(x, q) - rho[i]) ** 2), 0.0);
  let c0 = cost(p);
  for (let it = 0; it < 200; it++) {
    const r = z.map((x, i) => shape(x, p) - rho[i]), J = z.map(() => new Array(5));
    for (let k = 0; k < 5; k++) { const h = 1e-6 * Math.max(1.0, Math.abs(p[k])), q = p.slice(); q[k] += h; for (let i = 0; i < n; i++) J[i][k] = (shape(z[i], q) - (r[i] + rho[i])) / h; }
    const A = Array.from({ length: 5 }, (_, a) => Array.from({ length: 5 }, (_, b) => J.reduce((s, row) => s + (row[a] * row[b]), 0.0))), g = Array.from({ length: 5 }, (_, a) => J.reduce((s, row, i) => s + (row[a] * r[i]), 0.0));
    let moved = false;
    for (let tries = 0; tries < 30 && !moved; tries++) {
      const M = A.map((row, a) => row.map((x, b) => (a === b ? x * (1.0 + lam) : x))), step = solve(M, g), q = p.map((x, k) => x - step[k]), c1 = q[4] > 0.2 ? cost(q) : Infinity;
      if (c1 < c0) { const done = c0 - c1 < 1e-14 * c0; p = q; c0 = c1; lam = Math.max(1e-9, lam / 3.0); moved = true; if (done) it = 1e9; } else lam *= 4.0;
    }
    if (!moved) break;
  }
  return { rhoL: p[0], rhoV: p[1], z1: p[2], z2: p[3], w: p[4], thick: p[3] - p[2], rms: Math.sqrt(c0 / n) };
}
function solve(M, g) {
  const n = g.length, a = M.map((row, i) => [...row, g[i]]);
  for (let i = 0; i < n; i++) {
    let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(a[k][i]) > Math.abs(a[m][i])) m = k;
    [a[i], a[m]] = [a[m], a[i]];
    for (let k = i + 1; k < n; k++) { const f = a[k][i] / a[i][i]; for (let j = i; j <= n; j++) a[k][j] -= f * a[i][j]; }
  }
  const x = new Array(n).fill(0.0);
  for (let i = n - 1; i >= 0; i--) { let s = a[i][n]; for (let j = i + 1; j < n; j++) s -= a[i][j] * x[j]; x[i] = s / a[i][i]; }
  return x;
}
// counts in bins of `width` over `takes` takes into g/cm3
export const gram = (count, takes, side, width, mass) => (count * mass) / (takes * side * side * width * NA);

// ---- a slab's files read ----------------------------------------------------------------------------------------------
// J is the files of slab5h.mjs of one slab, a walk each. The first SKIP blocks of each are left out. Parts of PART
// blocks, 50 ps. A part whose profile is no slab's (a steam under 0, a liquid over 1.5 g/cm³, or a skin wider than
// half the slab) is counted in `none` and enters no mean. Each block's bins are moved by
// whole bins so that the slab's middle stands at one place, for a slab wanders; a part's profile is
// read from the bins that every block of it covers, and its push by the two gauges. The parts of every walk are one
// list in the walks' order.
export function centred(P, bins, keep) {
  const A = new Array(3 * bins).fill(0), C = new Array(3 * bins).fill(0);
  for (const b of P) {
    // the slab's middle: of the bins over the half between the 20 fullest and the 20 emptiest, by what they hold
    // over the emptiest. The middle of all the molecules is not it, for the steam's own mass holds that back
    const sorted = b.z.filter((_, i) => keep[i]).sort((x, y) => x - y), lo = mean(sorted.slice(0, 20)), half = 0.5 * (lo + mean(sorted.slice(-20)));
    let n = 0, m = 0; for (let i = 0; i < bins; i++) if (keep[i] && b.z[i] > half) { n += b.z[i] - lo; m += (b.z[i] - lo) * i; }
    const c = Math.round(m / n) - Math.floor(bins / 2);
    for (let i = 0; i < bins; i++) if (keep[i]) { A[i - c + bins] += b.z[i]; C[i - c + bins]++; }
  }
  const at = []; for (let k = 0; k < 3 * bins; k++) if (C[k] === P.length) at.push(k);
  return { index: at.map((k) => k - bins), count: at.map((k) => A[k]) };
}
export function slabOf(J) {
  const j = J[0], { side, height, mass, bins, block_steps: BLOCK, every } = j, width = height / bins, takes = BLOCK / every;
  const keep = Array.from({ length: bins }, (_, i) => (i + 0.5) * width > WALL && (i + 0.5) * width < height - WALL);
  const every_ = [], push = [], blocks = J.flatMap((q) => q.blocks.slice(SKIP));
  for (const q of J) {
    for (let k = SKIP; k + PART <= q.blocks.length; k += PART) {
      const P = q.blocks.slice(k, k + PART), c = centred(P, bins, keep);
      every_.push(profile(c.index.map((i) => (i + 0.5) * width), c.count.map((n) => gram(n, PART * takes, side, width, mass))));
      push.push(gauges([0, 1, 2, 3, 4].map((i) => P.reduce((s, b) => s + b.s[i], 0.0)), PART * BLOCK, side, height));
    }
  }
  const isSlab = (f) => f.rhoV > 0.0 && f.rhoL < 1.5 && f.w < 0.5 * f.thick, fits = every_.filter(isSlab);
  // the kernel's own bins, counted at every step from the molecules' own places: the whole read's 20 Å about the
  // column's middle against the oxygens' bins over the same heights
  const kw = height / j.kbins, a = (0.5 * height) - 10.0, b = (0.5 * height) + 10.0;
  const inside = (w, n, of) => { let s = 0.0, len = 0.0; for (let i = 0; i < n; i++) { const x0 = i * w, x1 = x0 + w; if (x0 >= a && x1 <= b) { s += of(i); len += w; } } return [s, len]; };
  const [ks, kl] = inside(kw, j.kbins, (i) => blocks.reduce((s, q) => s + q.kn[i], 0)), [os, ol] = inside(width, bins, (i) => blocks.reduce((s, q) => s + q.z[i], 0));
  const half = Math.floor(fits.length / 2), col = (k, v = fits) => over(v.map((f) => f[k]));
  const all = gauges([0, 1, 2, 3, 4].map((i) => blocks.reduce((s, q) => s + q.s[i], 0.0)), blocks.length * BLOCK, side, height);
  return { unit: j.unit, walks: J.length, T: j.T, bath: j.bath, n: j.n, cells: j.cells, ps: blocks.length * BLOCK * j.dt, parts: every_.length, none: every_.length - fits.length, t: mean(blocks.map((q) => q.t)),
    rhoL: col('rhoL'), rhoV: col('rhoV'), thick: col('thick'), w: col('w'), rms: mean(fits.map((f) => f.rms)), each: every_.map((f) => [f.rhoL, f.rhoV, f.w, f.thick]),
    halves: { rhoL: [col('rhoL', fits.slice(0, half)), col('rhoL', fits.slice(half))], rhoV: [col('rhoV', fits.slice(0, half)), col('rhoV', fits.slice(half))] },
    walls: { ...over(push.map((g) => g.walls)), mean: all.walls }, molecules: { ...over(push.map((g) => g.molecules)), mean: all.molecules }, arm: all.arm,
    kernel_mid: gram(ks, blocks.length * BLOCK, side, kl, mass), oxygen_mid: gram(os, blocks.length * takes, side, ol, mass), height };
}
// every slab of a folder: S<T>[x<cells>][<letter>].json
export function runsOf(dir) {
  const by = new Map();
  for (const f of fs.readdirSync(dir).filter((x) => /^S\d+(x\d+)?[a-z]?\.json$/.test(x)).sort()) { const k = f.replace(/[a-z]?\.json$/, ''); by.set(k, [...(by.get(k) ?? []), JSON.parse(fs.readFileSync(join(dir, f), 'utf8'))]); }
  // a walk is fixed by its calls, and a read moves no molecule: a second walk of a slab with another wait is the
  // first walk again, read from another step on, and the longest read of it stands alone. A walk with another
  // melting is another walk, and is read with it
  const walks = (J) => [...new Set(J.map((q) => q.melt))].sort((x, y) => x - y).map((m) => J.filter((q) => q.melt === m).sort((x, y) => y.blocks.length - x.blocks.length)[0]);
  return [...by.values()].map((J) => slabOf(walks(J))).sort((a, b) => (a.cells - b.cells) || (a.T - b.T));
}
// the slabs that the law reads: of 5 cells, every part a slab
export const ofLaw = (S) => S.filter((s) => s.cells === 5 && s.none === 0);
// the slabs as the law's rows, kg/m3 and MPa; the places' temperature is the named one
export const rowsOf = (slabs) => slabs.map((s) => ({ T: s.T, rhoL: [1000 * s.rhoL.mean, 1000 * s.rhoL.err], rhoV: [1000 * s.rhoV.mean, 1000 * s.rhoV.err], p: [s.walls.mean, s.walls.err] }));

// ---- the vapour's conduction (task 5) --------------------------------------------------------------------------------
// dir holds a folder a column, each with press5v.mjs's W3.json. A column's own number and error are press5v.mjs's.
// The columns' mean by their errors' squares; its error is the larger of that mean's own and of the columns' scatter.
export function vapourOf(dir) {
  const cols = fs.readdirSync(dir).filter((f) => fs.existsSync(join(dir, f, 'W3.json'))).sort().map((f) => ({ name: f, ...JSON.parse(fs.readFileSync(join(dir, f, 'W3.json'), 'utf8')).conduct }));
  if (!cols.length) return { cols };
  const w = cols.map((c) => 1.0 / (c.err * c.err)), W = w.reduce((a, b) => a + b, 0.0), kappa = cols.reduce((a, c, i) => a + (w[i] * c.kappa), 0.0) / W;
  const own = Math.sqrt(1.0 / W), scatter = cols.length > 1 ? sem(cols.map((c) => c.kappa)) : NaN;
  return { cols, kappa, own, scatter, err: Math.max(own, Number.isFinite(scatter) ? scatter : 0.0), t: mean(cols.map((c) => c.t)), ps: cols.reduce((a, c) => a + c.ps, 0.0),
    unkept: Math.max(...cols.map((c) => Math.abs(c.unkept) / c.I)) };
}
const fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none'), pm = (q, k = 3) => `${fx(q.mean, k)} ± ${fx(q.err, k)}`;
export const told = (c, unit = 'kg/m³') => `Tc ${fx(c.Tc, 1)} ± ${fx(c.Tc_err, 1)} K, ${fx(c.rhoc, 1)} ± ${fx(c.rhoc_err, 1)} ${unit}${c.pc ? `, ${fx(c.pc, 2)} ± ${fx(c.pc_err, 2)} MPa` : ''}; chi2 a degree ${fx(c.chi2_gap, 2)}, ${fx(c.chi2_diameter, 2)}${c.pc ? `, ${fx(c.chi2_p, 2)}` : ''}`;

if (process.argv[1] && resolve(process.argv[1]) === me) {
  const what = argv[0], RUNS = resolve(flag('--runs', join(HERE, 'runs')));
  if (what === 'slabs' || what === 'law') {
    const S = runsOf(RUNS);
    for (const s of S) {
      const w = saturation(s.T);
      console.log(`${s.unit}: ${s.n} molecules, ${s.walks} walks, ${fx(s.ps, 0)} ps in ${s.parts} parts, ${s.none} of them no slab, the bath's ${fx(s.t, 1)} K, the places at ${s.T} K`);
      console.log(`  liquid ${pm(s.rhoL, 4)}, steam ${pm(s.rhoV, 4)} g/cm³; the slab ${pm(s.thick, 1)} Å thick, its skin's width ${pm(s.w, 2)} Å; the profile is met within ${fx(s.rms, 4)} g/cm³`);
      console.log(`  the steam pushes with ${pm(s.walls, 2)} MPa on the walls, ${pm(s.molecules, 2)} by the molecules, over an arm of ${fx(s.arm, 1)} Å`);
      console.log(`  halves: liquid ${pm(s.halves.rhoL[0], 4)} then ${pm(s.halves.rhoL[1], 4)}; steam ${pm(s.halves.rhoV[0], 4)} then ${pm(s.halves.rhoV[1], 4)}; the kernel's own bins ${fx(s.kernel_mid, 4)}, the oxygens' ${fx(s.oxygen_mid, 4)} in the middle 20 Å`);
      console.log(`  real water at ${s.T} K: ${fx(w.rhoL / 1000, 4)} and ${fx(w.rhoV / 1000, 4)} g/cm³, ${fx(w.p, 2)} MPa`);
    }
    if (what === 'law') {
      const five = ofLaw(S), c = critical(rowsOf(five));
      console.log(`law 7, classical, from ${five.map((s) => s.T).join(', ')} K by the exponent ${BETA}: ${told(c)}`);
      fs.writeFileSync(join(HERE, 'critical.json'), `${JSON.stringify({ slabs: S, critical: c }, null, 1)}\n`);
    }
  } else if (what === 'water') {
    for (const temps of [[590, 610, 625, 635], [413.72, 473.39, 523.39, 563.33]]) {
      const rows = waterRows(temps);
      for (const r of rows) console.log(`real water at ${r.T} K: ${fx(r.rhoL[0], 2)} and ${fx(r.rhoV[0], 2)} kg/m³, ${fx(r.p[0], 3)} MPa`);
      console.log(`real water from ${temps.join(', ')} K by the exponent ${BETA}: ${told(critical(rows))}; its own ${TC} K, ${RHOC} kg/m³, 22.064 MPa`);
    }
  } else if (what === 'vapour') {
    const v = vapourOf(resolve(flag('--w3', join(HERE, 'w3'))));
    for (const c of v.cols) console.log(`column ${c.name}: ${fx(c.kappa, 4)} ± ${fx(c.err, 4)} W/m/K at ${fx(c.t, 1)} K over ${fx(c.ps, 0)} ps; ${fx(c.I, 2)} ± ${fx(c.I_err, 2)} kJ/mol a ps crosses, ${fx(Math.abs(c.unkept) / c.I, 3)} of it is not kept; ${fx(c.slope, 3)} ± ${fx(c.slope_err, 3)} K/Å`);
    if (v.cols.length) console.log(`the vapour conducts ${fx(v.kappa, 4)} ± ${fx(v.err, 4)} W/m/K at ${fx(v.t, 1)} K, ${fx((100 * v.err) / v.kappa, 1)}% (bar 10%), over ${fx(v.ps, 0)} ps of ${v.cols.length} columns; by the columns' own errors ± ${fx(v.own, 4)}, by their scatter ± ${fx(v.scatter, 4)}`);
  } else { console.log('read5h: slabs | water | law | vapour'); process.exit(1); }
}
