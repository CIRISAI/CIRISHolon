// The cube's sheet in counts (briefs/COUNTED.md): what the nuclei's counts add at the places that the sheet is made
// from, as one function of density and temperature for the fluid and one of volume and temperature for ice, and the
// sheet's readings moved by the slopes of the two.
//
//   node count5v.mjs readings [options]     the counted readings, readings_counted.json, in the shape that the
//                                           builder of the sheet takes (examples/sheet5v.rs), each beside the
//                                           classical one
//   node count5v.mjs read [options]         each number of the sheet, classical and counted, beside real water's
//   node count5v.mjs test [options]         D0 to D5, a line a test; it ends with 1 where one is red
//   node count5v.mjs faults                 the planted faults, one after another, by the tests that make no walk
// options:
//   --readings FILE  the classical readings of `press5v.mjs readings`; <press>/readings.json
//   --sheet DIR      the folder of the classical sheet5v.json, which sheet5v wrote from those readings; <press>
//   --press DIR      the folder of press5v.mjs's units, heard with --count; s5v_runs/press
//   --row DIR        the folder of the row program's units, heard with --count; s5y_runs/row
//   --out DIR        where readings_counted.json goes; <press>/counted
//   --counted DIR    for read, D4 and D5: the folder of readings_counted.json and of the sheet laid from it; <out>
//   --module FILE --law FILE   for D0's walk: a module of build_s5n.sh and the program that lays its law. The clock
//                    and the lattice are those of --row. Without --module the walk of D0 is left out and named as
//                    such
//   --ridge N        for readings: the fluid's ridge by hand, in place of rule 2's. A trial's rows leave the liquid's
//                    push so loose that rule 2's function can lose the liquid at the coldest places
//   --fault NAME     plants a fault of the brief's part 5
//
// THE RULES. R = 0.0083144626 kJ/mol/K, T in K, δ = ρ/0.30 with ρ in g/cm³, τ = T0/T with the readings' T0, M the
// molecule's mass in g/mol. A heard row (hear5v.mjs) holds the free energy added, a, in kJ/mol, at the walk's T.
// 1. The heard T is that of the motion between two looks. The readings' `cool`, [t, c, error] by lines, gives the
//    walk's own, c·t, as press5v.mjs has it for every reading, and with the shares held a(T') = a + (a − e)(T' − t)/t
//    − c(T' − t)²/2t.
// 2. The fluid: Δa/RT is 13 numbers over 13 functions. Nine are a spring's own count, y/2 + ln((1 − e^−y)/y) with y
//    its quantum over kT, for springs of 200, 600 and 1,500 K, each under δ, δ² and δ³: it bends under the coldest
//    row as a liquid's own count does, where a sum of powers goes wherever its last row sends it. Four are the gas's,
//    δ^i τ^j e^(−δ²), i = 1, 2 and j = 2, 4. A spring's count is laid on τ^0 to τ^7 by least squares, from 0.68 of
//    the coldest row's T to 1.12 of the hottest one's, so Δa/RT is Σ d_ijc δ^i τ^j w_c, w_0 = 1 and w_c = e^(−δ^c),
//    as the sheet's own fluid is. The rows are the boxes', the liquid's of the row and the slabs' middles, each over
//    its error. Where the readings hold steam's second virial coefficient with its count, `counted` beside `B`, its
//    gain at 500 K and hotter is a row each, its error a tenth of it, and the heard rows under 0.2 g/cm³ are left
//    out. A ridge stands on the columns, each of length 1: none or one of nine from 1e-4 to 1e-1, the one that gives
//    each row best from all the others.
// 3. An error over fewer than four parts is no less than the scatter of the parts of like rows, those within a
//    quarter of its ln ρ, over the root of the row's own parts. A fluid row's doubt of its density is one of a too,
//    by the function's own slope with ln ρ, the function formed once with a·dρ/ρ in its place: the two add as
//    squares.
// 4. Ice: Δa/RT = Σ (p_j + s_j ln(v/v*)) τ^j, j = 1 to 3, v* the volume at rest of the heard R1, side* and rise*. The
//    s come from strained sides, a set for each heat they were walked at: R1's, almost at rest, and R1w's, where ice
//    meets water and its springs are softer. The slope of a/RT with ln v is Σ s_j τ^j at a set's own T and, a tenth
//    as loud, at the temperatures of `also` that no other set was walked nearer. The p come from the rows of R2 and
//    W4 and the sets' middles that stand over 0.4 of the hottest one's T: three powers of τ hold the count of a
//    spring over a factor of 2.5 and no further.
// 5. The fluid's functions. The classical one is sheet5v.json's own, a/RT = ln ρ − 3 ln T + Σ n_ijc δ^i τ^j w_c. The
//    counted one is that and Δa/RT. Then, at a T and a ρ, MPa and kJ/mol:
//      ΔP = 1000 ρ R T/M Σ (i − c δ^c) d_ijc δ^i τ^j w_c            ΔE = R T Σ j d_ijc δ^i τ^j w_c
//    The spectrum's own move with temperature is in ΔE, for d is formed over the temperatures.
//      W1: p gains ΔP, and an energy ΔE, at the box's ρ and T. B gains M/0.30 Σ d_1jc τ^j cm³/mol.
//      R3: ρ goes to ρ', where the counted function has the push that the classical one has at ρ: at first order
//        −ΔP over dP/dρ. e gains what the energy then differs by, E_counted(ρ') − E_classical(ρ).
//      W2: at the slab's T the two functions' lines, steam beside liquid of one push and one Gibbs energy, are
//        formed; p and rhoL move by the counted line's over the classical line's.
// 6. Ice's functions. v0(T) is the classical rest volume of sheet5v.json's ice, cm³/mol. K(T) is the stiffness, GPa:
//    the readings' `soft` holds the cold crystal's and the one where ice meets water, and the line through the two is
//    taken; without it K is sheet5v.json's. The count pushes outward with p_q = −∂Δa/∂v = −R T Σ s_j τ^j / v0, GPa,
//    and the volume moves by v0 p_q/K. Ice at no pressure then gains the free energy ΔG = Δa(v0) − v0 p_q²/2K, the
//    second part what it wins by giving way, and the energy ΔG − T dΔG/dT, in which R T Σ j (p_j + s_j ln(v0/v*)) τ^j
//    is the first part, v* here the readings' R1.
//      R1: rho over 1 + p_q/K at its T. K itself stays. R2: e gains ΔG − T dΔG/dT at its T, and under the 0.4 of
//        rule 4 the heard row's own e, with the spectrum held, stands for the first part; with none heard there the
//        row is left out.
//      W4: a rise gains rise·share·p_q/3K at its T, for a held side takes `share` of a free growth into the rise.
// 7. The front, R7. The classical functions' Gibbs energies meet at T_m, with ℓ(1 − T/T_m) between them near it and
//    the two heats' difference past that. The counted front stands where they meet with each one's count on it: the
//    liquid's Gibbs energy on the counted line, and ice's with ΔG. The zero is found on the functions. R7_below is a
//    front's bound: it goes to where the counted energies differ by what the classical ones did there. ice_over,
//    ice's free energy less the liquid's, gains the two counts' difference.
// 8. No other field moves. region.Tmin keeps its part of T_m where the front falls, and is a multiple of 5 K.
// 9. Errors: the heard rows are drawn again within their own errors 20 times (the generator of sheet5v.rs, seed 27),
//    the functions formed again, and each field's spread about its value is added to the reading's error, squares
//    summed.
// No number of real water's enters a rule. `read` alone shows them, from iapws95.mjs and from the table ICE below.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Ear, PLANT, WALL, inBox, inColumn } from './hear5v.mjs';
import { R as R_WATER, RHOC, TC, state as water95 } from './iapws95.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const FAULT = flag('--fault', null), fault = (name) => FAULT === name;
PLANT.name = FAULT;
const R = 0.0083144626, NA = 0.602214076, RHO0 = 0.30, SEED = 27, DRAWS = 20;   // R is the walk's own
export const RIDGES = [0, 1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 2e-2, 3e-2, 5e-2, 1e-1];
// rule 2: the springs' temperatures, K, and the powers of τ from 0 that one's count is laid on. A term is δ^i τ^j,
// and where c is over 0 times e^(−δ^c)
const SPRINGS = [200.0, 600.0, 1500.0], LAID = 8;
export const TERMS = [...[1, 2, 3].flatMap((i) => Array.from({ length: LAID }, (_, j) => [i, j, 0])), ...[1, 2].flatMap((i) => [2, 4].map((j) => [i, j, 2]))];
const term = ([i, j, c], de, ta) => (de ** i) * (ta ** j) * (c ? Math.exp(-(de ** c)) : 1.0), goes = (i, c, de) => i - (c ? c * (de ** c) : 0.0);
const POWERS = [1, 2, 3], WARM = 0.4, THIN = 0.2, STEAM = 0.1, NEAR = 0.25;   // g/cm³; the part of a coefficient's count that the first order leaves open; of ln ρ
const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none');

// ---- least squares ------------------------------------------------------------------------------------------------
// the columns of A are brought to length 1, the ridge's rows stand under them, and the whole is made orthogonal
// column by column, twice over. The numbers, and the root mean square of what each row is missed by from all the
// others
export function least(A, y, ridge) {
  const m = A.length, n = A[0].length, size = Array.from({ length: n }, (_, j) => Math.hypot(...A.map((r) => r[j])) || 1.0);
  const Q = size.map((s, j) => [...A.map((r) => r[j] / s), ...size.map((_, k) => (k === j ? ridge : 0.0))]), U = size.map(() => new Array(n).fill(0.0)), b = [...y, ...size.map(() => 0.0)];
  const dot = (u, v) => { let s = 0.0; for (let k = 0; k < u.length; k++) s += u[k] * v[k]; return s; };
  for (let j = 0; j < n; j++) {
    for (let turn = 0; turn < 2; turn++) for (let k = 0; k < j; k++) { const c = dot(Q[k], Q[j]); U[k][j] += c; Q[j] = Q[j].map((x, q) => x - (c * Q[k][q])); }
    U[j][j] = Math.sqrt(dot(Q[j], Q[j]));
    if (!(U[j][j] > 1e-13)) return null;
    Q[j] = Q[j].map((x) => x / U[j][j]);
  }
  const c = Q.map((q) => dot(q, b)), x = new Array(n).fill(0.0);
  for (let j = n - 1; j >= 0; j--) x[j] = (c[j] - U[j].reduce((s, u, k) => (k > j ? s + (u * x[k]) : s), 0.0)) / U[j][j];
  let out = 0.0, all = 0.0;
  for (let k = 0; k < m; k++) { const miss = y[k] - A[k].reduce((s, a, j) => s + ((a / size[j]) * x[j]), 0.0), held = Q.reduce((s, q) => s + (q[k] * q[k]), 0.0); out += (miss / Math.max(1e-3, 1.0 - held)) ** 2; all += miss ** 2; }
  return { x: x.map((v, j) => v / size[j]), left: Math.sqrt(out / m), miss: Math.sqrt(all / m) };
}
// rule 2's: the ridge named, or the one that leaves the least left out
export function through(A, y, ridge = null) {
  if (ridge !== null) return { ...least(A, y, ridge), ridge };
  const all = RIDGES.map((r) => ({ ...least(A, y, r), ridge: r })).filter((q) => q.x);
  return all.reduce((a, b) => (b.left < a.left ? b : a));
}
// sheet5v.rs's generator: a normal number as twelve of its fractions less 6
export function draws(seed) {
  let x = BigInt(seed);
  const one = () => { x = BigInt.asUintN(64, (x * 6364136223846793005n) + 1442695040888963407n); return Number(x >> 11n) * (2 ** -53); };
  return () => { let y = -6.0; for (let k = 0; k < 12; k++) y += one(); return y; };
}

// ---- the rows (rules 1 and 3) -------------------------------------------------------------------------------------
const walks = (rows, t) => {
  if (!rows) return t;
  const k = rows.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [rows.at(-1), rows.at(-1)] : [rows[Math.max(0, k - 1)], rows[k]];
  return t * (a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1])));
};
const moved = (a, e, c, t, to) => a + (((a - e) * (to - t)) / t) - ((c * ((to - t) ** 2)) / (2.0 * t));
export function rowsOf(heard, cool = null) {
  const many = heard.filter((q) => (q.parts?.length ?? 0) > 1), like = (q) => { const s = many.filter((p) => p.of === q.of && (!q.rho || Math.abs(Math.log(p.rho[0] / q.rho[0])) < NEAR)); return s.length > 2 ? s : many; };
  const one = (q) => { const s = like(q); return s.length ? Math.sqrt(s.reduce((z, w) => z + w.parts.reduce((y, p) => y + (((p.a / w.a[0]) - 1.0) ** 2), 0.0), 0.0) / s.reduce((z, w) => z + w.parts.length - 1, 0)) : 0.03; };
  return heard.map((q) => {
    const T = walks(cool, q.t), k = T / q.t, n = q.parts?.length ?? 4, its = q.a[1] ?? 0.0, own = n < 4 ? Math.max(its, (one(q) * Math.abs(q.a[0])) / Math.sqrt(n)) : its;
    // `wide` is the doubt of the density itself; functionsOf turns it into one of a
    const wide = q.rho ? (q.rho[1] ?? 0.0) / q.rho[0] : 0.0, err = Math.hypot(own, q.a[0] * wide);
    return { of: q.of, unit: q.unit, T, rho: q.rho?.[0], v: q.v, a: moved(q.a[0], q.e[0], q.c[0], q.t, T), own, wide, err, first: (q.first[0] * q.t) / T, first_err: err,
      also: (q.also ?? []).map((p) => ({ T: p.T * k, a: moved(p.a[0], p.e[0], 0.0, p.T, p.T * k), e: p.e[0] })), e: q.e[0], c: q.c[0] };
  });
}
// the units' files of a run, heard: [the rows, what the files say of themselves]
export function heardOf(dirs) {
  const rows = [], runs = new Set(), scales = new Set(), laws = new Set(); let rest_ = null;
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) throw new Error(`${dir} is no folder`);
    for (const f of fs.readdirSync(dir).filter((x) => /^(W[124]_?.*|R1w?|R2_.*|R3_.*)\.json$/.test(x)).sort()) {
      const j = JSON.parse(fs.readFileSync(join(dir, f), 'utf8'));
      if (!j.counted?.length) continue;
      rows.push(...j.counted.filter(Boolean).map((q) => ({ ...q, unit: j.unit }))); runs.add(j.kernel_sha256); scales.add(j.scale); laws.add(JSON.stringify(j.law));
      if (j.side_star) rest_ = (j.side_star * j.side_star * j.rise_star) / 120.0;   // a cell holds 120
    }
  }
  if (runs.size > 1 || laws.size > 1) throw new Error(`the heard units are of ${runs.size} modules and ${laws.size} laws`);
  if (scales.size > 1) throw new Error(`the heard units are of the scales ${[...scales].join(', ')}`);
  return { rows, rest: rest_, module: [...runs][0] ?? null, scale: [...scales][0] ?? null, law: laws.size ? JSON.parse([...laws][0]) : null };
}

// ---- the two functions (rules 2 and 4) ----------------------------------------------------------------------------
// a spring's own count over kT, y its quantum over kT
const spring = (y) => (fault('half_left_out') ? 0.0 : 0.5 * y) + Math.log(-Math.expm1(-y) / y);
// rule 2's functions as numbers over TERMS: each spring's count on the powers of τ, by least squares at 48 places
// from 0.68 of the coldest row's T to 1.12 of the hottest one's, under δ, δ² and δ³; and the gas's four as they are
export function basis(T0, cold, hot) {
  const lo = T0 / (1.12 * hot), hi = T0 / (0.68 * cold), at = Array.from({ length: 48 }, (_, k) => (0.5 * (lo + hi)) + (0.5 * (hi - lo) * Math.cos((Math.PI * (k + 0.5)) / 48)));
  const on = SPRINGS.map((q) => least(at.map((ta) => Array.from({ length: LAID }, (_, j) => ta ** j)), at.map((ta) => spring((q * ta) / T0)), 0).x);
  return [...[1, 2, 3].flatMap((i) => on.map((x) => TERMS.map(([a, j, c]) => (a === i && c === 0 ? x[j] : 0.0)))), ...TERMS.flatMap(([, , c], k) => (c ? [TERMS.map((_, m) => (m === k ? 1.0 : 0.0))] : []))];
}
const onto = (its, v) => its.map((b) => b.reduce((s, x, k) => s + (x * v[k]), 0.0));
export function fluidFit(rows, T0, ridge = null, key = 'a') {
  const its = basis(T0, Math.min(...rows.map((q) => q.T)), Math.max(...rows.map((q) => q.T)));
  const over = (q) => R * q.T * ((fault('error_root') ? Math.sqrt(q.err) : q.err) || 1.0), rt = (q) => (fault('rt_for_one') ? 1.0 : R * q.T) / (R * q.T);
  const A = rows.map((q) => (q.of === 'steam' ? TERMS.map(([i, j]) => (i === 1 ? ((T0 / q.T) ** j) / q.err : 0.0)) : TERMS.map((c) => (term(c, q.rho / RHO0, T0 / q.T) * R * q.T * R * q.T) / over(q))));
  const f = through(A.map((v) => onto(its, v)), rows.map((q) => (q.of === 'steam' ? q.a / q.err : (q[key] * R * q.T * rt(q)) / over(q))), ridge);
  return { d: TERMS.map((_, k) => its.reduce((s, b, m) => s + (b[k] * f.x[m]), 0.0)), g: f.x, springs: SPRINGS, ridge: f.ridge, left: f.left, miss: f.miss };
}
// three numbers through (x, y): y at x = 0, its slope there, and the bend where there are four places or more
function bent(x, y) {
  const n = x.length > 3 ? 3 : 2, s = Math.max(...x.map(Math.abs)) || 1.0, f = least(x.map((v) => Array.from({ length: n }, (_, k) => (v / s) ** k)), y, 0);
  if (!f) throw new Error("ice's strained sides lie at one volume");
  return { at: f.x[0], slope: f.x[1] / s };
}
export function iceFit(rows, T0, vStar, ridge = null) {
  // the strained sides by the heat of their walks: R1's, almost at rest, and R1w's, where ice meets water
  const sets = [], heat = (s) => mean(s.map((z) => z.T));
  for (const q of rows.filter((z) => z.also.length && !(fault('cold_sides') && z.T >= 100.0))) { const s = sets.find((z) => Math.abs((z[0].T / q.T) - 1.0) < 0.2); if (s) s.push(q); else sets.push([q]); }
  if (!sets.length || sets.some((s) => s.length < 3)) throw new Error('fewer than three strained sides of ice are heard');
  // a set's a/RT at one temperature, each side's brought to the sides' mean of it, and its slope at the sides' middle
  const at = (s, pick) => { const q = s.map(pick), T = heat(q), v = Math.exp(mean(s.map((z) => Math.log(z.v)))); return { T, v, ...bent(s.map((z) => Math.log(z.v / v)), q.map((z) => moved(z.a, z.e, 0.0, z.T, T) / (R * T))) }; };
  // a spectrum counted at another temperature speaks for it where no other set was walked nearer, a tenth as loud as
  // the slopes that were walked
  const near = (T) => sets.reduce((a, s) => (Math.abs(heat(s) - T) < Math.abs(heat(a) - T) ? s : a)), owns = sets.map((s) => ({ ...at(s, (q) => q), s }));
  const slopes = [...owns.map((q) => [q, 1.0]), ...sets.flatMap((s) => s[0].also.map((_, k) => at(s, (q) => q.also[k])).filter((q) => near(q.T) === s).map((q) => [q, 0.1]))];
  const s = through(slopes.map(([q, w]) => POWERS.map((j) => w * ((T0 / q.T) ** j))), slopes.map(([q, w]) => w * q.slope), slopes.length >= 3 ? 0 : 1e-3).x;
  const f = (q) => POWERS.reduce((z, j) => z + (s[j - 1] * Math.log(q.v / vStar) * ((T0 / q.T) ** j)), 0.0), hot = Math.max(...rows.map((q) => q.T));
  const warm = rows.filter((q) => !q.also.length && q.T >= WARM * hot);
  for (const o of owns) if (o.T >= WARM * hot) warm.push({ T: o.T, v: o.v, a: o.at * R * o.T, err: Math.hypot(...o.s.map((q) => q.err)) / o.s.length });
  if (new Set(warm.map((q) => Math.round(q.T / 5))).size < 3) throw new Error('ice is heard at fewer than three warm temperatures');
  const p = through(warm.map((q) => POWERS.map((j) => (((T0 / q.T) ** j) * R * q.T) / (q.err || 1.0))), warm.map((q) => (((q.a / (R * q.T)) - f(q)) * R * q.T) / (q.err || 1.0)), ridge);
  return { p: p.x, s, ridge: p.ridge, left: p.left, miss: p.miss, vStar, T0, warm: warm.length, from: WARM * hot, cold: rows.filter((q) => !q.also.length && q.T < WARM * hot).map((q) => ({ T: q.T, e: q.e, c: q.c })) };
}

// ---- the functions' states (rules 5 to 7) -------------------------------------------------------------------------
// the classical fluid of sheet5v.json; with `d`, the counted one: its terms and Δa/RT's stand in one sum
export const fluidOf = (own) => ({ T0: own.fluid.T0, M: (R * 1e6) / own.fluid.Rg, n: own.fluid.n, terms: own.fluid.terms ?? own.fluid.n.map((_, k) => [(k >> 2) + 1, k & 3, 0]) });
export const counted = (F, d) => ({ ...F, n: [...F.n, ...d], terms: [...F.terms, ...TERMS] });
// g's zero is that of sheet5v.json, whose ice is tied to the logarithm of a density in kg/m³. ρ here is in g/cm³
const ZERO = () => (fault('zero_of_grams') ? 0.0 : Math.log(1000.0));
// over RT: a's part past the ideal one, the push over ρ, the energy, g, and dπ/dρ
function at(F, rho, T) {
  const de = rho / RHO0, ta = F.T0 / T; let a = 0.0, z = 1.0, u = 3.0, s = 1.0;
  F.terms.forEach(([i, j, c], k) => { const dc = c ? de ** c : 0.0, y = i - (c * dc), x = F.n[k] * (de ** i) * (ta ** j) * Math.exp(-dc); a += x; z += y * x; u += j * x; s += ((y * (y + 1.0)) - (c * c * dc)) * x; });
  return { a, z, u, s, g: ZERO() + Math.log(rho) - (3.0 * Math.log(T)) + a + z };
}
const push = (F, rho, T) => ((1000.0 * rho * R * T) / F.M) * at(F, rho, T).z, energy = (F, rho, T) => R * T * at(F, rho, T).u;   // MPa, kJ/mol
// ΔP and ΔE by d's own slopes
export function gains(d, T0, M, rho, T) {
  const de = rho / RHO0, ta = T0 / T, RT = fault('rt_for_one') ? 1.0 : R * T, swap = fault('slopes_exchanged'); let p = 0.0, e = 0.0, b = 0.0;
  TERMS.forEach(([i, j, c], k) => { const x = d[k] * term([i, j, c], de, ta), y = goes(i, c, de); p += (swap ? j : y) * x; e += (swap ? y : j) * x; if (i === 1) b += d[k] * (ta ** j); });
  return { p: ((1000.0 * rho * RT) / M) * p, e: (fault('energy_sign') ? -1.0 : 1.0) * RT * e, b: (b * M) / RHO0 };
}
// how the count's free energy moves with ln ρ, kJ/mol
const slopeOf = (d, T0, rho, T) => { const de = rho / RHO0; return R * T * TERMS.reduce((s, [i, j, c], k) => s + (goes(i, c, de) * d[k] * term([i, j, c], de, T0 / T)), 0.0); };
// the liquid's density at a push, from a density near it; null where the isotherm turns on the way
export function dense(F, T, p, from) {
  let x = Math.log(from);
  for (let k = 0; k < 200; k++) {
    const rho = Math.exp(x), q = at(F, rho, T), slope = ((1000.0 * rho * R * T) / F.M) * q.s;
    if (!(q.s > 0.0)) return null;
    const step = (p - push(F, rho, T)) / slope; x += Math.max(-0.03, Math.min(0.03, step));
    if (Math.abs(step) < 1e-14) return Math.exp(x);
  }
  return Math.exp(x);
}
// steam beside liquid at T: Newton's steps on the logarithms of the two densities; null where no line stands
export function lineAt(F, T, from) {
  const l0 = dense(F, T, 1e-3, from) ?? from; let l = Math.log(l0), v = at(F, l0, T).g - ZERO() - 1.0 + (3.0 * Math.log(T));
  if (!(v < l)) return null;
  for (let k = 0; k < 400; k++) {
    const a = at(F, Math.exp(l), T), b = at(F, Math.exp(v), T), ra = Math.exp(l), rb = Math.exp(v);
    if (!(a.s > 0.0) || !(b.s > 0.0)) return null;
    const dg = a.g - b.g, dp = (ra * a.z) - (rb * b.z), dv = ((ra * dg) - dp) / (b.s * (ra - rb)), dl = ((b.s * dv) - dg) / a.s;
    l += Math.max(-0.05, Math.min(0.05, dl)); v += Math.max(-0.3, Math.min(0.3, dv));
    if (Math.abs(dl) + Math.abs(dv) < 1e-13) break;
  }
  const rho = Math.exp(l), steam = Math.exp(v), miss = Math.abs(at(F, rho, T).g - at(F, steam, T).g);
  return rho > 1.2 * steam && miss < 1e-9 ? { rho, steam, p: push(F, steam, T), g: R * T * at(F, rho, T).g } : null;
}
// sheet5v.json's ice in kJ/mol, cm³/mol and GPa; `soft` is the readings' own, the stiffness at two temperatures
export const iceOf = (own, M, soft = null) => { const i = own.ice; return { tm: i.tm, e: (i.e * M) / 1e6, c: (i.c * M) / 1e6, s: (i.s * M) / 1e6, v: i.v * M * 1000.0, t1: i.t1, b: i.b, K: i.k / 1e9, soft }; };
// the stiffness that the count's push meets at T, GPa, by the line through the two; and its slope with T
const softens = (I) => (I.soft && !fault('cold_stiffness') ? (I.soft[1][1] - I.soft[0][1]) / (I.soft[1][0] - I.soft[0][0]) : 0.0);
const stiff = (I, T) => (I.soft ? I.soft[0][1] + (softens(I) * (T - I.soft[0][0])) : I.K);
const rest = (I, T) => I.v * (1.0 + (I.b * (T - I.t1)));
const iceG = (I, T, p) => I.e + (I.c * (T - I.tm)) - (T * (I.s + (I.c * Math.log(T / I.tm)))) + (rest(I, T) * (p / 1000.0) * (1.0 - (p / (2000.0 * I.K))));   // p in MPa
// what the count gives ice at rest at T: the push, GPa, the free energy and the energy, kJ/mol.. u is
// the energy's first part
export function iceGains(C, I, T) {
  const ta = C.T0 / T, v0 = rest(I, T), L = Math.log(v0 / I.v), sum = (f) => POWERS.reduce((z, j) => z + (f(j) * (ta ** j)), 0.0), RT = R * T;
  const S = sum((j) => C.s[j - 1]), S1 = sum((j) => j * C.s[j - 1]), A = sum((j) => C.p[j - 1] + (C.s[j - 1] * L)), U = sum((j) => j * (C.p[j - 1] + (C.s[j - 1] * L)));
  const K = stiff(I, T), grow = I.b / (1.0 + (I.b * (T - I.t1))), way = (RT * RT) / (2.0 * K * v0);
  return { push: -(RT * S) / v0, a: RT * A, u: RT * U, g: (RT * A) - (way * S * S), e: (RT * U) - (RT * T * S * grow) + (way * ((S * S) - (2.0 * S * S1) - (T * S * S * (grow + (softens(I) / K))))) };
}
// a zero of f by the chord, from two places near it
function zero(f, a, b) {
  let fa = f(a), fb = f(b);
  for (let k = 0; k < 100 && fb !== 0.0 && Math.abs(b - a) > 1e-11 * Math.abs(b); k++) { const s = (fb * (b - a)) / (fb - fa), c = b - Math.max(-15.0, Math.min(15.0, s)); [a, fa, b, fb] = [b, fb, c, f(c)]; }
  if (!Number.isFinite(b) || !(Math.abs(fb) < 1e-8)) throw new Error('the two Gibbs energies meet nowhere near the classical front');
  return b;
}
// the liquid's Gibbs energy on its line less ice's, kJ/mol; with C, each with its count
function apart(F, I, T, from, C = null) {
  const q = lineAt(F, T, from);
  if (!q) throw new Error(`the liquid has no line at ${fx(T, 1)} K`);
  return q.g - iceG(I, T, q.p) - (C ? iceGains(C, I, T).g : 0.0);
}
// rule 7: where the counted energies differ by what the classical ones did at `at`
export function front(F, G, I, C, T, from) {
  const due = apart(F, I, T, from);
  if (fault('tie_classical')) { const h = 0.01, heat = -T * ((apart(F, I, T + h, from) - apart(F, I, T - h, from)) / (2.0 * h)); return T * (1.0 + ((apart(G, I, T, from, C) - due) / heat)); }
  return zero((x) => apart(G, I, x, from, C) - due, T, T - 1.0);
}

// ---- the readings moved -------------------------------------------------------------------------------------------
// the functions of one set of rows; `was` names the ridges of the heard rows for a draw of them
// where steam's own coefficients stand with their count they hold the thin end, and a heard row under THIN is left
// out; the doubt of a row's density is one of a by the function's own slope, formed once with a's own
export function functionsOf(rows, T0, vStar, was = null, ridge = null) {
  const steam = rows.filter((q) => q.of === 'steam'), wet = rows.filter((q) => q.of === 'fluid' && (!steam.length || q.rho >= THIN)), all = [...wet, ...steam];
  if (!was) { const d = fluidFit(all, T0, ridge).d; for (const q of wet) q.err = Math.hypot(q.own, slopeOf(d, T0, q.rho, q.T) * q.wide); }
  const fluid = fluidFit(all, T0, was?.fluid.ridge ?? ridge), ice = iceFit(rows.filter((q) => q.of === 'ice'), T0, vStar, was?.ice.ridge ?? null);
  return { fluid, ice };
}
// the liquid's density at the reading nearest to T
const near = (r, T) => [...r.R3].sort((a, b) => Math.abs(a.T - T) - Math.abs(b.T - T))[0].rho[0];
// every field that moves, by its place in the file, and the words of what does not stand
function moves(r, F, I, { fluid: { d }, ice: C }) {
  const G = counted(F, d), out = new Map(), gone = [], put = (at, x) => out.set(at, x), give = (T) => iceGains(C, I, T);
  const cold = [...r.R3].sort((a, b) => a.T - b.T)[0].rho[0];
  r.W1.forEach((q, k) => { const y = gains(d, F.T0, F.M, q.rho[0], q.T); put(`W1.${k}.p`, q.p[0] + y.p + (fault('ice_on_fluid') ? 1000.0 * give(q.T).push : 0.0)); if (q.e) put(`W1.${k}.e`, q.e[0] + y.e); });
  (r.B ?? []).forEach((q, k) => put(`B.${k}.B`, q.B[0] + gains(d, F.T0, F.M, RHO0, q.T).b));
  r.R3.forEach((q, k) => {
    const [rho] = q.rho, to = dense(G, q.T, push(F, rho, q.T), rho);
    if (to === null) { gone.push(`R3.${k}`); return; }
    put(`R3.${k}.rho`, to); put(`R3.${k}.e`, q.e[0] + (energy(F, to, q.T) - energy(F, rho, q.T)) + gains(d, F.T0, F.M, to, q.T).e);
  });
  r.W2.forEach((q, k) => {
    const a = lineAt(F, q.T, q.rhoL[0]), b = a && lineAt(G, q.T, a.rho);
    if (!b) { gone.push(`W2.${k}`); return; }
    put(`W2.${k}.p`, (q.p[0] * b.p) / a.p); put(`W2.${k}.rhoL`, (q.rhoL[0] * b.rho) / a.rho);
  });
  put('R1.rho', r.R1.rho[0] / (1.0 + (give(r.R1.T).push / stiff(I, r.R1.T))));
  r.R2.forEach((q, k) => {
    const y = give(q.T), own_ = q.T < C.from && C.cold.find((h) => Math.abs((h.T / q.T) - 1.0) < 0.05);
    if (q.T < C.from && !own_) gone.push(`R2.${k}`); else put(`R2.${k}.e`, q.e[0] + y.e + (own_ ? own_.e + (own_.c * (q.T - own_.T)) - y.u : 0.0));
  });
  r.W4.rows.forEach((q, k) => put(`W4.rows.${k}.rise`, q.rise[0] * (1.0 + ((r.W4.share * give(q.T).push) / (3.0 * stiff(I, q.T))))));
  const stand = (at, T) => { try { put(at, front(F, G, I, C, T, near(r, T))); } catch { gone.push(at); } };
  if (r.R7) stand('R7', r.R7[0]);
  if (r.R7_below) stand('R7_below', r.R7_below);
  (r.ice_over ?? []).forEach((q, k) => { const a = lineAt(F, q.T, cold), b = a && lineAt(G, q.T, a.rho); if (b) put(`ice_over.${k}.d`, q.d + give(q.T).g - (b.g - a.g)); });
  return { out, gone };
}
const pick = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
function lay(o, path, x) { const ks = path.split('.'), last = ks.pop(); ks.reduce((q, k) => q[k], o)[last] = x; }
// the counted readings from the classical ones, the classical sheet5v.json and the heard rows
export function countedReadings(r, own, heard, about = {}, ridge = null, at = null) {
  // a second virial coefficient with its count, less the classical one, is Δa/RT over δ at the thin end
  const steam = (r.B ?? []).filter((q) => q.counted && q.T >= 500.0).map((q) => { const x = q.counted[0] - q.B[0]; return { of: 'steam', T: q.T, a: (x * RHO0) / r.mass, err: (Math.hypot(STEAM * x, q.counted[1]) * RHO0) / r.mass, e: 0.0, also: [] }; });
  const F = fluidOf(own), I = iceOf(own, F.M, r.soft), rows = [...rowsOf(heard, r.cool), ...steam], vStar = at ?? r.mass / (NA * r.R1.rho[0]);
  if (F.T0 !== r.T0 || Math.abs(F.M / r.mass - 1.0) > 1e-6 || Math.abs((I.v * r.R1.rho[0]) / r.mass - 1.0) > 1e-6 || (r.R7 && Math.abs(I.tm - r.R7[0]) > 1e-6)) throw new Error('the classical sheet5v.json is not laid from these readings');
  if (r.R7) { const off = apart(F, I, I.tm, near(r, I.tm)); if (!(Math.abs(off) < 1e-3)) throw new Error(`the classical sheet's ice and its liquid lie ${fx(off, 4)} kJ/mol apart at its own front`); }
  const f = functionsOf(rows, r.T0, vStar, null, ridge), { out, gone } = moves(r, F, I, f), normal = draws(SEED), spread = new Map([...out.keys()].map((k) => [k, []])), sets = [], lost = [];
  for (let k = 0; k < DRAWS; k++) {
    // one normal number a heard row: a spectrum counted at three temperatures errs in one way at each
    const drawn = rows.map((q) => { const z = normal() * q.err; return { ...q, a: q.a + z, e: q.e * (1.0 + (z / q.a)), also: q.also.map((p) => ({ ...p, a: p.a + ((z * p.a) / q.a) })) }; });
    try { const g = functionsOf(drawn, r.T0, vStar, f); sets.push(g); for (const [at, x] of moves(r, F, I, g).out) spread.get(at)?.push(x - out.get(at)); } catch (e) { lost.push(e.message); }
  }
  const error = (at) => { const v = spread.get(at); return v.length ? Math.sqrt(v.reduce((s, x) => s + (x * x), 0.0) / v.length) : 0.0; };
  const c = structuredClone(r), moved_ = {};
  for (const [at, x] of out) {
    const was = pick(r, at), e = error(at);
    moved_[at] = { classical: Array.isArray(was) ? was[0] : was, counted: x, by: e, draws: spread.get(at).length };
    lay(c, at, Array.isArray(was) ? [x, Math.hypot(was[1], e)] : x);
    if (at.startsWith('ice_over')) { const k = at.split('.')[1]; c.ice_over[k].err = Math.hypot(r.ice_over[k].err, e); }
  }
  // the places that have no liquid any more are left out, the last first; a front that is not found stands open
  for (const at of [...gone].reverse()) { const [k, i] = at.split('.'); if (i) c[k].splice(Number(i), 1); else c[k] = null; }
  if (c.R7 && c.R7[0] < r.R7[0] && c.region?.Tmin) c.region.Tmin = Math.min(c.region.Tmin, 5 * Math.floor((c.region.Tmin * c.R7[0]) / r.R7[0] / 5));
  // the counted sheet is asked for the classical one's form, so the two differ by the count and not by a form
  if (own.fluid.smooth !== undefined) c.form = { terms: own.fluid.n.length, ridge: own.fluid.ridge, smooth: own.fluid.smooth };
  c.law = `${r.law}, in counts`;
  c.count = { ...about, rows: rows.length, fluid: { terms: TERMS, ...f.fluid }, ice: f.ice, draws: { made: DRAWS, stood: sets.length, seed: SEED, lost: [...new Set(lost)], d: sets.map((g) => g.fluid.d) }, gone, moved: moved_ };
  return c;
}

// ---- readings -----------------------------------------------------------------------------------------------------
const PRESS = resolve(flag('--press', join(HERE, 's5v_runs', 'press'))), ROW = resolve(flag('--row', join(HERE, 's5y_runs', 'row')));
const OUT = resolve(flag('--out', join(PRESS, 'counted'))), COUNTED = resolve(flag('--counted', OUT));
const load = (f, why) => { if (!fs.existsSync(f)) throw new Error(`${f} is not written: ${why}`); return JSON.parse(fs.readFileSync(f, 'utf8')); };
const trial = (scale) => (scale === null || scale === undefined || scale === 1 ? '' : `A TRIAL at scale ${scale}: its numbers are no reading of water`);
function readings() {
  const file = resolve(flag('--readings', join(PRESS, 'readings.json'))), r = load(file, 'press5v.mjs readings writes it'), own = load(join(resolve(flag('--sheet', PRESS)), 'sheet5v.json'), 'sheet5v lays the classical sheet from the readings first');
  const h = heardOf([PRESS, ROW]);
  if (!h.rows.length) throw new Error(`no unit of ${PRESS} or ${ROW} is heard: press5v.mjs and the row program take --count`);
  const c = countedReadings(r, own, h.rows, { module: h.module, scale: h.scale, law: h.law, classical: file.split('/').at(-1) }, flag('--ridge', null) === null ? null : Number(flag('--ridge')), h.rest), q = c.count, to = join(OUT, 'readings_counted.json');
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(to, `${JSON.stringify(c, null, 1)}\n`);
  const off = h.rest ? (h.rest * NA * r.R1.rho[0]) / r.mass - 1.0 : 0.0;
  if (trial(h.scale)) console.log(trial(h.scale));
  if (Math.abs(off) > 0.005) console.log(`the heard ice rests at ${fx(100.0 * off, 1)}% more volume than the readings' own: strains are taken from its own rest`);
  console.log(`${q.rows} heard rows; the fluid's ${q.fluid.g.length} numbers miss them by ${fx(q.fluid.miss, 2)} errors and the rows left out by ${fx(q.fluid.left, 2)}, the ridge ${q.fluid.ridge}; ice's by ${fx(q.ice.miss, 2)} over ${q.ice.warm} warm rows; ${q.draws.stood} of ${q.draws.made} draws stood`);
  const what = { W1: 'a push at a density, MPa', R3: 'the liquid, g/cm³ and kJ/mol', W2: 'steam over a slab, MPa and g/cm³', R1: 'ice at rest, g/cm³', R2: "ice's energy, kJ/mol", W4: "ice's cells, Å", R7: 'the front, K', R7_below: "the front's bound, K", ice_over: "ice's free energy less the liquid's, kJ/mol", B: 'second virial, cm³/mol' };
  let last = null;
  for (const [at, m] of Object.entries(q.moved)) {
    const [k] = at.split('.'), T = pick(r, at.split('.').slice(0, -1).join('.'))?.T; if (k !== last) console.log(`${k}: ${what[k]}`); last = k;
    console.log(`  ${(T ? `${fx(T, 1)} K` : '').padEnd(10)}${at.split('.').at(-1).padEnd(10)}${fx(m.classical, 4).padStart(12)} classical ${fx(m.counted, 4).padStart(12)} counted; the function's own error ${fx(m.by, 4)}${m.draws < DRAWS ? `, by ${m.draws} of the ${DRAWS} draws` : ''}`);
  }
  if (q.gone.length) console.log(`nothing stands there in counts: ${q.gone.join(', ')}. A row is left out, and a front stands open`);
  if (!c.R7) console.log('with no front sheet5v lays no sheet: hear the cold liquid longer');
  console.log(`count5v: ${to}; the sheet: sheet5v ${to}`);
}

// ---- read ---------------------------------------------------------------------------------------------------------
// real water's ice, no number of which is in a rule: IAPWS R10-06 (2009). Three are at the triple point. The heat is
// the mean from 157 to 216 K, the expansion from 99 to 265 K and the stiffness at 235 K, where the sheet's are read
const ICE = { 'triple temperature': 273.16, 'ice at the triple point': 0.91671, 'heat of melting': 6.007, "ice's heat": 1476.1, "ice's expansion": 9.851e-5, "ice's stiffness": 8.99 };
const MW = 18.015268;
function realLine(T) {
  const f = (rho) => water95(rho, T), find = (p, x) => { for (let k = 0; k < 100; k++) { const h = 1e-6 * x, s = (f(x + h).p - f(x - h).p) / (2 * h); x -= Math.max(-0.2 * x, Math.min(0.2 * x, (f(x).p - p) / s)); } return x; };
  let p = T > 600 ? 1.5e7 : 22.064e6 * Math.exp(7.0 * (1.0 - (TC / T)));
  for (let k = 0; k < 60; k++) { const v = find(p, p / (R_WATER * T)), l = find(p, T > 600 ? 700 : 1100), gap = f(l).g - f(v).g; p -= gap / ((1 / l) - (1 / v)); if (Math.abs(gap) < 1e-6) return { p, v, l, L: ((f(v).u + (p / v)) - (f(l).u + (p / l))) * MW * 1e-6 }; }
  return null;
}
function realLiquid(T, p) { let x = 1000; for (let k = 0; k < 100; k++) { const h = 1e-3; x -= (water95(x, T).p - p) / ((water95(x + h, T).p - water95(x - h, T).p) / (2 * h)); } return x; }
export function real(name) {
  const m = /^line at ([\d.]+) K: (\w+)/.exec(name), q = /^liquid at ([\d.]+) K and (1|600) atm: (.*)$/.exec(name);
  if (m) { const T = Number(m[1]); if (T < 273.16 || T > 640) return NaN; const x = realLine(T); return x ? { pressure: x.p / 1e6, vapour: x.v / 1e3, liquid: x.l / 1e3, heat: x.L }[m[2]] : NaN; }
  if (q) {
    const T = Number(q[1]), p = Number(q[2]) * 101325.0, h = 0.01, rho = (t, y = p) => realLiquid(t, y), H = (t) => { const z = rho(t); return water95(z, t).u + (p / z); };
    if (T < 273.15) return NaN;
    return { density: rho(T) / 1e3, 'heat at constant pressure': (H(T + h) - H(T - h)) / (2 * h), expansion: -(rho(T + h) - rho(T - h)) / (2 * h * rho(T)), stiffness: (rho(T) * 2e4) / (rho(T, p + 1e4) - rho(T, p - 1e4)) / 1e9 }[q[3]] ?? NaN;
  }
  if (name === 'critical temperature') return TC;
  if (name === 'critical pressure') return 22.064;
  if (name === 'critical density') return RHOC / 1e3;
  if (name === 'the liquid boils at 1 atm') { let T = 373; for (let k = 0; k < 20; k++) { const x = realLine(T); T -= (x.p - 101325.0) / (((x.L * 1e6) / MW) / (T * ((1 / x.v) - (1 / x.l)))); } return T; }
  if (name === 'heat of boiling at 1 atm') return realLine(373.124).L;
  if (name === 'heat of boiling at the triple point') return realLine(273.16).L;
  if (name === 'triple pressure') return realLine(273.16).p / 1e6;
  if (name === 'liquid at the triple point') return realLine(273.16).l / 1e3;
  if (name === 'vapour at the triple point') return realLine(273.16).v / 1e3;
  return ICE[name] ?? NaN;
}
const five = (x) => (Number.isFinite(x) ? (x !== 0 && Math.abs(x) < 1e-3 ? x.toExponential(3) : String(Number(x.toPrecision(5)))) : 'none');
function read() {
  const a = load(join(resolve(flag('--sheet', PRESS)), 'sheet5v.json'), 'sheet5v lays the classical sheet'), b = load(join(COUNTED, 'sheet5v.json'), 'sheet5v lays the counted sheet from readings_counted.json'), c = load(join(COUNTED, 'readings_counted.json'), 'count5v.mjs readings writes it');
  if (trial(c.count.scale)) console.log(trial(c.count.scale));
  const names = [...Object.keys(a.numbers), ...Object.keys(b.numbers).filter((k) => !(k in a.numbers))], pm = (q) => (q && q.value !== null ? `${five(q.value)} ± ${five(q.error ?? NaN)}` : 'none');
  console.log(`${'the sheet'.padEnd(57)}${'unit'.padEnd(8)}${'classical'.padEnd(26)}${'counted'.padEnd(26)}real water`);
  for (const k of names) console.log(`${k.padEnd(57)}${(a.numbers[k] ?? b.numbers[k]).unit.padEnd(8)}${pm(a.numbers[k]).padEnd(26)}${pm(b.numbers[k]).padEnd(26)}${five(real(k))}`);
  // the first measurements, from the functions
  const G = c.count.fluid, F = fluidOf(b), T = 300.0, rho = b.numbers[`liquid at ${T} K and 1 atm: density`]?.value ?? lineAt(F, T, [...c.R3].sort((x, y) => Math.abs(x.T - T) - Math.abs(y.T - T))[0].rho[0])?.rho;
  const adds = (d) => R * T * TERMS.reduce((s, q, k) => s + (d[k] * term(q, rho / RHO0, c.T0 / T)), 0.0), its = adds(G.d);
  const doubt = Math.sqrt(c.count.draws.d.reduce((s, d) => s + ((adds(d) - its) ** 2), 0.0) / c.count.draws.d.length);
  if (rho) console.log(`FD1: at ${T} K and ${fx(rho, 4)} g/cm³ the count adds ${fx(its)} ± ${fx(doubt)} kJ/mol to the liquid's free energy`);
  const moves_ = (word, name, k, unit, by = () => 1.0) => {
    const [x, y] = [a, b].map((q) => q.numbers[name]);
    if (x?.value && y?.value) console.log(`${word} by ${fx(by(x) * (y.value - x.value), k)} ± ${fx(by(x) * y.error, k)}${unit}`);
  };
  moves_("FD2: the liquid's density at 300 K and one atmosphere moves", 'liquid at 300 K and 1 atm: density', 2, '%', (x) => 100.0 / x.value);
  moves_('FD3: the heat of boiling at 300 K moves', 'line at 300 K: heat', 2, ' kJ/mol');
  moves_('FD4: the front moves', 'triple temperature', 1, ' K');
  moves_("FD5: the liquid's heat at 300 K moves", 'liquid at 300 K and 1 atm: heat at constant pressure', 4, ' kJ/mol/K', () => MW * 1e-6);
}

// ---- the tests ----------------------------------------------------------------------------------------------------
// a water declared here, by no number of any real one: B6's twenty numbers as sheetgate5v.mjs declares them, an ice
// tied to its line, a count d that saturates with the density as a liquid's does, and springs for ice
const T0 = 310.0, MASS = 18.0, KNOWN = { T0, M: MASS, terms: Array.from({ length: 20 }, (_, k) => [(k >> 2) + 1, k & 3, 0]),
  n: [0.830, 0.365, -2.275, -1.474, -0.356, 0.001, 0.746, 1.041, 0.060, -0.171, -0.217, -0.119, 0.074, 0.036, -0.020, -0.035, -0.022, 0.009, 0.008, 0.007] };
// the declared count: 13 numbers on rule 2's functions as its rows' temperatures lay them, and so one over TERMS
const D = basis(T0, 230.0, 500.0).reduce((s, b, m) => s.map((x, k) => x + (3.0 * [0.10, 0.12, 0.05, -0.030, -0.030, -0.015, 0.003, 0.004, 0.002, 0.02, 0.01, -0.01, -0.005][m] * b[k])), TERMS.map(() => 0.0));
// the test's own arithmetic: Δa/RT, and its slopes by central steps on the logarithms, in Richardson's two sizes
const own = (d, rho, T) => d.reduce((s, x, k) => { const [i, j, c] = TERMS[k], de = rho / 0.3; return s + (x * Math.pow(de, i) * Math.pow(T0 / T, j) * (c ? Math.exp(-Math.pow(de, c)) : 1.0)); }, 0.0);
const steep = (f) => { const D1 = (h) => (f(Math.exp(h)) - f(Math.exp(-h))) / (2.0 * h), a = [0.04, 0.02, 0.01].map(D1), b = [(4 * a[1] - a[0]) / 3, (4 * a[2] - a[1]) / 3]; return ((16 * b[1]) - b[0]) / 15; };
// the declared water with a count d on it: the push, MPa, and g, kJ/mol, on the zero of sheet5v.json, ρ in kg/m³
// there
const sums = (d, rho, t) => { const de = rho / 0.3, ta = T0 / t; let a = own(d, rho, t), z = 1.0 + steep((x) => own(d, rho * x, t)); KNOWN.n.forEach((n, k) => { const i = (k >> 2) + 1, x = n * Math.pow(de, i) * Math.pow(ta, k & 3); a += x; z += i * x; }); return { p: (1000.0 * rho * R * t * z) / MASS, g: R * t * (Math.log(1000.0 * rho) - (3.0 * Math.log(t)) + a + z) }; };
const ownP = (d, rho, T) => ((1000.0 * rho * R * T) / MASS) * steep((x) => own(d, rho * x, T)), ownE = (d, rho, T) => -R * T * steep((x) => own(d, rho, T * x));
const PLACES = [[0.03, 500, 400, 290], [0.10, 500, 400, 330], [0.22, 500, 400, 330], [0.38, 500, 400, 330], [0.55, 500, 400, 330], [0.70, 400, 330, 290], [0.80, 400, 330, 290, 250], [0.88, 330, 250]];
const LIQUID = [270, 260, 250, 240, 230], SLABS = [240, 250], SPRING = { hc: 0.0119627, waves: [50, 90, 130, 260, 330, 400], gamma: 1.1 };   // kJ/mol a wave a cm
// springs a molecule: each holds x coth x − 1 of kT past the classical kT, x its half count over kT
function springs(T, v, vStar, waves = SPRING.waves) {
  let a = 0.0, e = 0.0;
  for (const w of waves) { const x = (SPRING.hc * w * ((v / vStar) ** -SPRING.gamma)) / (2.0 * R * T); a += x + Math.log((1.0 - Math.exp(-2.0 * x)) / (2.0 * x)); e += (x / Math.tanh(x)) - 1.0; }
  return { a: R * T * a, e: R * T * e };
}
const ICE0 = { rho: 0.90, K: 13.0, b: 1.5e-4, c: 0.0535, melt: 5.0, Tm: 250.0 }, SOFT = [[60.0, 13.0, 0.0], [240.0, 8.0, 0.0]];
// the declared water's classical readings and its sheet5v.json, with the ice tied at Tm, melting by `melt` kJ/mol
function declared() {
  const { rho, K, b, c, melt, Tm } = ICE0, l = lineAt(KNOWN, Tm, 0.8), v = 1e-3 / rho, mole = 1e6 / MASS, h = (energy(KNOWN, l.rho, Tm) + ((l.p * MASS) / (1000.0 * l.rho))) - melt, w = 1e6 * l.p * (1.0 - (l.p / (2000.0 * K))), vt = v * (1.0 + (b * (Tm - 60.0)));
  const e = (h * mole) - (vt * w), s = (mole * (h - sums(D.map(() => 0.0), l.rho, Tm).g)) / Tm;
  const sheet = { fluid: { n: KNOWN.n, T0, Rg: (R * 1e6) / MASS }, ice: { tm: Tm, e, c: c * mole, s, v, t1: 60.0, b, k: K * 1e9 } };
  const r = { law: 'a declared water', T0, mass: MASS, W1: PLACES.flatMap(([q, ...Ts]) => Ts.map((T) => ({ T, rho: [q, 0.0], p: [push(KNOWN, q, T), 0.0], e: [energy(KNOWN, q, T), 0.0] }))),
    R3: LIQUID.map((T) => { const q = dense(KNOWN, T, 1.0, 0.8); return { T, rho: [q, 0.0], e: [energy(KNOWN, q, T), 0.0] }; }), W2: SLABS.map((T) => { const q = lineAt(KNOWN, T, 0.8); return { T, p: [q.p, 0.0], rhoL: [q.rho, 0.0], join: false }; }),
    R1: { T: 60.0, rho: [rho, 0.0], K: [K, 0.0] }, soft: SOFT, R2: [160, 200].map((T) => ({ T, e: [(e / mole) + (c * (T - Tm)), 0.0] })), W4: { share: 1.9, rows: [100, 160, 220].map((T) => ({ T, rise: [7.9 * (1.0 + ((1.9 * b * (T - 60.0)) / 3.0)), 0.0] })) },
    R7: [Tm, 0.0], flow: {}, region: { Tmin: 200, Tmax: 500, pmax: 60 } };
  return { sheet, r };
}
// the rows that a walk of that water would be heard as: the fluid's from D, ice's from the springs, `part` of a as
// error
function heardRows(d, part, normal = () => 0.0, strain = 0.03) {
  const vStar = MASS / (NA * ICE0.rho), one = (T, a, e, more) => { const z = part * normal() * a; return { t: T, T, a: [a + z, part * a], e: [e + z, part * e], c: [0.0, 0.0], first: [1.1 * (a + z), part * a], ps: 40, ...more }; };
  const fluid = (rho, T) => one(T, R * T * own(d, rho, T), ownE(d, rho, T), { of: 'fluid', rho: [rho, 0.0] });
  const its = (T, v) => springs(T, v, vStar), ice = (T, v, also = []) => { const z = part * normal(), q = one(T, its(T, v).a, its(T, v).e, { of: 'ice', v }); q.a[0] += z * q.a[0]; if (also.length) q.also = also.map((x) => ({ T: x, a: [its(x, v).a * (1.0 + z), 0.0], e: [its(x, v).e, 0.0] })); return q; };
  const vT = (T) => vStar * (1.0 + (ICE0.b * (T - 60.0)));
  return [...PLACES.flatMap(([rho, ...Ts]) => Ts.map((T) => fluid(rho, T))), ...LIQUID.flatMap((T) => [0.0, 0.002].map((x) => fluid(dense(KNOWN, T, 1.0, 0.8) + x, T))),
    ...[-2, -1, 0, 1, 2].map((k) => ice(60.0, vStar * (1.0 + ((k * strain) / 2.0)), [150.0, 270.0])), ...[100, 160, 160, 200, 220].map((T) => ice(T, vT(T)))];
}

// D0's half without a walk: the ear on a column that is no kernel, which tells what it was asked
function stub(seen) {
  let takes = 0, on = false, steps = 0;
  const X = { u_start: (gap, lo, hi) => { seen.starts.push([steps, gap, lo, hi]); takes = 0; on = true; return 7; }, u_take: () => { seen.takes.push(steps); takes++; return on ? 0 : -1; },
    u_count: (T) => { seen.counts.push([steps, T, takes]); return takes >= 512 ? 0 : -1; }, u_read: (k, m) => (m === 4 ? [1.0, 2.0, 3.0, 4.0][k] : 0.3 + k), u_why: () => 7, m_temp: () => 290.0 + (20.0 * ((steps / 2) % 2)) };
  return { X, n: 40, h: 0xcbf29ce484222325n, calls: 0, step: (k) => { steps += k; }, oxygens: () => { const o = new Float64Array(120); for (let q = 0; q < 40; q++) o[(3 * q) + 2] = (q * 7) % 40; return o; } };
}
function D0ear(red) {
  const seen = { starts: [], takes: [], counts: [] }, c = stub(seen), ear = new Ear(c, 0.0025), bad = (s) => red.push(s);
  ear.begin(inBox(-14.0, 21.0), 20.0); for (let k = 0; k < 1100; k++) ear.walk(c.step, 8);
  const row = ear.end({ of: 'fluid', T: 300 }), kT = 0.0083144626 * 300.0;
  if (seen.starts.some(([, gap, lo, hi]) => gap !== 2 || lo < -14.0 + 6.0 || hi > 21.0 - 6.0)) bad(`a molecule under 6 Å from a wall is named: from ${seen.starts[0][2]} to ${seen.starts[0][3]} Å between walls at -14 and 21`);
  if (seen.starts.map((q) => q[0]).join() !== '0,2000,4000,6000,8000') bad(`the molecules are named again at the steps ${seen.starts.map((q) => q[0]).join()}, and every 2,000 is due`);
  if (seen.takes.length !== 4400 || seen.takes.some((s, k) => s !== 2 * (k + 1))) bad('a take does not stand after every second step');
  if (seen.counts.some(([, T, n]) => n !== 1000 || Math.abs(T - 300.0) > 1e-9)) bad(`a count is made at ${seen.counts[0]?.[1]} K of ${seen.counts[0]?.[2]} takes, and the walk's own 300 K and 1,000 are due`);
  if (!row || row.parts.length !== 4 || Math.abs((row.a[0] / kT) - 1.0) > 1e-12 || Math.abs((row.e[0] / kT) - 2.0) > 1e-12) bad(`the row's free energy is ${fx(row?.a[0] / kT)} kT, and the whole without the free turning's part is 1`);
  const z = inColumn(c)();
  if (z[0] !== 7.5 || z[1] !== 31.5) bad(`the column's inner molecules are cut at ${z.join(' and ')}`);
  return `the ear names from ${WALL} Å off the walls every 5 ps, takes every 5 fs and counts at the walk's own temperature`;
}
// D0's walk: a small box, unheard and heard. The unit's files agree in every byte but the calls' and the counts' own
function D0walk(red) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'count5v-'));
  try {
    const places = join(dir, 'places.json'), run = (name, ...more) => {
      const r = spawnSync(process.execPath, [join(HERE, 'press5v.mjs'), 'W1:1.00', '--module', resolve(flag('--module')), '--law', resolve(flag('--law', join(HERE, 'row5y.mjs'))), '--row', ROW, '--places', places, '--out', join(dir, name), ...more], { encoding: 'utf8' });
      if (r.status !== 0) throw new Error(`the walk: ${(r.stderr + r.stdout).split('\n').find((l) => l.includes('Error')) ?? r.status}`);
      return JSON.parse(fs.readFileSync(join(dir, name, 'W1_1.00.json'), 'utf8'));
    };
    fs.writeFileSync(places, JSON.stringify({ t0: 310, places: { '1.00': [1, 21.3, 9.0, [300]] }, slabs: [], wait: [0.5, 0.5, 0.5], read: 6 }));
    const a = run('unheard'), b = run('heard', '--count'), { counted: rows, ...rest_ } = b;
    for (const k of new Set([...Object.keys(a), ...Object.keys(rest_)])) if (!['calls', 'ops_fnv'].includes(k) && JSON.stringify(a[k]) !== JSON.stringify(rest_[k])) red.push(`${k} of the heard walk is not the unheard one's`);
    if (rows?.length !== 1) red.push('the heard unit holds no row');
    return `${a.n} molecules, ${a.steps} steps: the state ${b.state_digest}, the bench ${b.k_digest} and the book of the heard walk are the unheard one's; it is heard as ${fx(rows?.[0]?.a[0])} ± ${fx(rows?.[0]?.a[1])} kJ/mol of ${rows?.[0]?.parts[0].named} molecules, over ${fx(rows?.[0]?.ps, 0)} ps, which is no reading of water`;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const most = (v) => v.reduce((a, x) => (Math.abs(x) <= a ? a : Math.abs(x)), 0.0);
function D1(red) {
  const { sheet, r } = declared(), bad = (s) => red.push(s);
  // what is due, by this test's own slopes: pushes and energies at the boxes; at the liquid's, the classical push
  // again
  const seen = (c) => ({ p: c.W1.map((q, k) => q.p[0] - r.W1[k].p[0] - ownP(D, q.rho[0], q.T)), e: c.W1.map((q, k) => q.e[0] - r.W1[k].e[0] - ownE(D, q.rho[0], q.T)),
    held: c.R3.map((q) => push(KNOWN, q.rho[0], q.T) + ownP(D, q.rho[0], q.T) - 1.0), eR: c.R3.map((q) => q.e[0] - energy(KNOWN, q.rho[0], q.T) - ownE(D, q.rho[0], q.T)),
    line: c.W2.map((q) => { const l = push(KNOWN, q.rhoL[0], q.T) + ownP(D, q.rhoL[0], q.T); return l - q.p[0]; }) });
  const exact = countedReadings(r, sheet, heardRows(D, 0.0)), x = seen(exact), d = most(exact.count.fluid.d.map((v, k) => v - D[k]));
  if (exact.count.gone.length) bad(`from exact rows ${exact.count.gone.join(', ')} has no liquid`);
  if (!(d <= 1e-9)) bad(`from exact rows d is ${d.toExponential(1)} off (bar 1e-9)`);
  if (!(most([...x.p, ...x.held, ...x.line]) <= 1e-6 && most([...x.e, ...x.eR]) <= 1e-9)) bad(`from exact rows a push is ${most([...x.p, ...x.held, ...x.line]).toExponential(1)} MPa off and an energy ${most([...x.e, ...x.eR]).toExponential(1)} kJ/mol (bars 1e-6 and 1e-9)`);
  if (exact.W1.some((q, k) => q.rho[0] !== r.W1[k].rho[0] || q.T !== r.W1[k].T) || exact.R1.K[0] !== r.R1.K[0]) bad('a field that is held is moved');
  // each row over its error: the misses, over the errors squared, stand square to every term
  const w = rowsOf(heardRows(D, 0.003, draws(3))).filter((q) => q.of === 'fluid').map((q, k) => ({ ...q, err: q.err * (1 + (k % 5)) })), f0 = fluidFit(w, T0, 0).d;
  const lays = basis(T0, 230.0, 500.0), row = w.map((q) => { const s = q.err / (R * q.T), t = TERMS.map(([i, j, c]) => (Math.pow(q.rho / 0.3, i) * Math.pow(T0 / q.T, j) * (c ? Math.exp(-Math.pow(q.rho / 0.3, c)) : 1.0)) / s); return { t: onto(lays, t), miss: (q.a / (R * q.T * s)) - t.reduce((z, x, k) => z + (x * f0[k]), 0.0) }; });
  const square = most(lays.map((_, k) => row.reduce((s, q) => s + (q.t[k] * q.miss), 0.0) / Math.sqrt(row.reduce((s, q) => s + (q.t[k] ** 2), 0.0) * row.reduce((s, q) => s + (q.miss ** 2), 0.0))));
  if (!(square <= 1e-9)) bad(`the misses over their errors lean ${square.toExponential(1)} on a function (bar 1e-9)`);
  // a liquid whose molecules are springs of six waves, by this test's own sum: what the function makes of it at four
  // fifths of its coldest row's T, where no row stands
  const its = (rho, T) => { const q = springs(T, 1.0, 1.0, [60, 110, 200, 450, 600, 750]); return { a: (q.a * rho) / 0.9, e: (q.e * rho) / 0.9 }; }, far = 0.8 * 230.0;
  const wet = heardRows(D, 0.0).filter((q) => q.of === 'fluid' && q.rho[0] >= THIN).map((q) => { const { a } = its(q.rho[0], q.T); return { of: 'fluid', T: q.T, rho: q.rho[0], a, err: 0.003 * a }; }), g = fluidFit(wet, T0).d, due = its(0.85, far);
  const cold = [(R * far * own(g, 0.85, far)) / due.a, gains(g, T0, MASS, 0.85, far).e / due.e].map((x) => 100.0 * (x - 1.0));
  if (!(Math.abs(cold[0]) <= 1.0 && Math.abs(cold[1]) <= 3.0)) bad(`at ${far} K a liquid of springs is held within ${fx(cold[0], 1)}% and its energy within ${fx(cold[1], 1)}% (bars 1 and 3)`);
  // with a scatter of 0.3% a row, ten sets; and one wild row in each, whose own error says so
  const rows = [], N = 10;
  for (let k = 0; k < N; k++) {
    const h = heardRows(D, 0.003, draws(100 + k)); h.push({ ...h[21], a: [h[21].a[0] + 3.0, 3.0] });
    const s = seen(countedReadings(r, sheet, h)); rows.push([Math.sqrt(mean([...s.p, ...s.held].map((y) => y * y))), Math.sqrt(mean([...s.e, ...s.eR].map((y) => y * y)))]);
  }
  const p = Math.sqrt(mean(rows.map((q) => q[0] ** 2))), e = Math.sqrt(mean(rows.map((q) => q[1] ** 2)));
  if (!(p <= 2.0 && e <= 0.05)) bad(`from rows with their scatter the pushes are ${fx(p, 2)} MPa off and the energies ${fx(e, 3)} kJ/mol, rms (bars 2 and 0.05)`);
  return `a liquid of springs is held within ${fx(cold[0], 2)}% and its energy within ${fx(cold[1], 2)}% at ${far} K, a fifth under its rows; from exact rows d is given back within ${d.toExponential(1)}, the pushes within ${most([...x.p, ...x.held, ...x.line]).toExponential(1)} MPa and the energies within ${most([...x.e, ...x.eR]).toExponential(1)} kJ/mol; from ${N} sets with 0.3% of scatter and a wild row, within ${fx(p, 2)} MPa and ${fx(e, 3)} kJ/mol rms`;
}
function D2(red) {
  // one spring, whose frequency goes as v^−γ, at sides strained by a ten-thousandth, counted at three temperatures
  const vStar = MASS / (NA * ICE0.rho), wave = [600], Ts = [60, 150, 270], I = { v: vStar * NA, t1: 60.0, b: 0.0, K: ICE0.K }, bad = (s) => red.push(s);
  const rows = [-2, -1, 0, 1, 2].map((k) => { const v = vStar * (1.0 + (k * 5e-5)), q = Ts.map((T) => springs(T, v, vStar, wave)); return { of: 'ice', v, T: 60.0, err: 0.0, a: q[0].a, e: q[0].e, c: 0.0, also: [1, 2].map((i) => ({ T: Ts[i], a: q[i].a, e: q[i].e })) }; });
  rows.push(...[100, 160, 220].map((T) => ({ of: 'ice', v: vStar, T, err: 0.0, ...springs(T, vStar, vStar, wave), c: 0.0, also: [] })));
  const C = iceFit(rows, T0, vStar), off = Ts.map((T) => (iceGains(C, I, T).push / ((SPRING.gamma * springs(T, vStar, vStar, wave).e) / (vStar * NA))) - 1.0);
  if (!(most(off) <= 1e-6)) bad(`p_q is ${most(off).toExponential(1)} of γ·ΔE/v off (bar 1e-6)`);
  // the spring soft with heat, as a crystal's own are, by 15% from 60 to 240 K: its strained sides walked at both
  const soft = (T) => [600.0 - ((T - 60.0) / 2.0)], of = (T, v, w, also = []) => { const [q, ...its] = [T, ...also].map((t) => springs(t, v, vStar, soft(w))); return { of: 'ice', v, T, err: 0.0, ...q, c: 0.0, also: also.map((t, i) => ({ T: t, ...its[i] })) }; };
  const both = [...[60, 240].flatMap((T) => [-2, -1, 0, 1, 2].map((k) => of(T, vStar * (1.0 + (k * 5e-5)), T, [150, 270]))), ...[100, 160, 220].map((T) => of(T, vStar, T))];
  const met_ = (iceGains(iceFit(both, T0, vStar), I, 240.0).push / ((SPRING.gamma * springs(240.0, vStar, vStar, soft(240.0)).e) / (vStar * NA))) - 1.0;
  if (!(Math.abs(met_) <= 0.02)) bad(`where the spring softens with heat p_q at 240 K is ${fx(100 * met_, 1)}% off its own γ·ΔE/v (bar 2%)`);
  // the volume of the declared water at rest, by the push, and the energy as the free energy's own slope
  const { sheet, r } = declared(), c = countedReadings(r, sheet, heardRows(D, 0.0)), J = iceOf(sheet, MASS, r.soft), q = c.count.ice, g = (T) => iceGains(q, J, T).g / T;
  const slope = r.R2.map(({ T }, k) => c.R2[k].e[0] - r.R2[k].e[0] + (T * steep((x) => g(T * x))));
  if (!(most(slope) <= 1e-7)) bad(`ice's energy is ${most(slope).toExponential(1)} kJ/mol off its free energy's slope (bar 1e-7)`);
  const thin = (r.R1.rho[0] / c.R1.rho[0]) - 1.0, said = (SPRING.gamma * springs(60.0, vStar, vStar).e) / (vStar * NA) / ICE0.K;
  if (!(Math.abs((thin / said) - 1.0) <= 0.01)) bad(`ice at rest grows by ${fx(100 * thin, 3)}% of its volume, and γ·ΔE/vK is ${fx(100 * said, 3)}%`);
  const last = r.W4.rows.length - 1, warm = r.W4.rows[last].T, met = 13.0 - ((5.0 * (warm - 60.0)) / 180.0), vw = vStar * (1.0 + (ICE0.b * (warm - 60.0)));
  const up = (3.0 * ((c.W4.rows[last].rise[0] / r.W4.rows[last].rise[0]) - 1.0)) / r.W4.share, its = (SPRING.gamma * springs(warm, vStar, vStar).e) / (vw * NA) / met;   // the function's slope with ln v is the one at rest
  if (!(Math.abs((up / its) - 1.0) <= 0.01)) bad(`at ${warm} K ice grows by ${fx(100 * up, 3)}% of its volume, and γ·ΔE/vK is ${fx(100 * its, 3)}%`);
  return `p_q is γ·ΔE/v within ${most(off).toExponential(1)} at ${Ts.join(', ')} K, and at 240 K within ${fx(100 * Math.abs(met_), 1)}% where the spring softens with heat; the declared ice grows by ${fx(100 * thin, 2)}% of its volume at 60 K and by ${fx(100 * up, 2)}% at ${warm} K, where it is softer, and its energy is its free energy's slope within ${most(slope).toExponential(1)} kJ/mol`;
}
function D3(red) {
  // the count of ice is given so that the two meet at 231.7 K, by this test's own sum: the liquid's place by halving
  const { sheet, r } = declared(), I = iceOf(sheet, MASS, r.soft), T = 231.7, tm = ICE0.Tm;
  const f = (rho, t) => sums(D, rho, t);
  const halve = (h, a, b) => { const up = h(a) > 0; for (let k = 0; k < 200; k++) { const m = 0.5 * (a + b); if ((h(m) > 0) === up) a = m; else b = m; } return 0.5 * (a + b); };
  let p = 0.0, l = 0.0; for (let k = 0; k < 60; k++) { l = halve((x) => f(x, T).p - p, 0.72, 1.1); const g = f(l, T).g, s = halve((x) => f(x, T).g - g, 1e-9, 0.02); p = f(s, T).p; }
  const v = (I.v * (1.0 + (I.b * (T - 60.0)))), ice = I.e + (I.c * (T - tm)) - (T * (I.s + (I.c * Math.log(T / tm)))) + ((v * p) / 1000.0) - ((v * p * p) / (2e6 * I.K));
  const s = [0.05, 0.02, 0.0].map((x) => -x), S = s.reduce((z, x, k) => z + (x * ((T0 / T) ** (k + 1))), 0.0), vStar = MASS / (NA * ICE0.rho), L = Math.log(v / (vStar * NA));
  const met = 13.0 - ((5.0 * (T - 60.0)) / 180.0), due = f(l, T).g - ice + (((R * T * S) ** 2) / (2.0 * met * v)), P = [0.3, 0.2], C = { p: [(due / (R * T) - (S * L) - (P[0] * ((T0 / T) ** 2)) - (P[1] * ((T0 / T) ** 3))) / (T0 / T), ...P], s, vStar, T0 };
  const got = front(KNOWN, counted(KNOWN, D), I, C, tm, r.R3.at(-1).rho[0]), back = front(KNOWN, KNOWN, I, { ...C, p: [0, 0, 0], s: [0, 0, 0] }, tm, 0.8);
  if (!(Math.abs(got - T) <= 1e-6)) red.push(`the counted front stands at ${fx(got, 6)} K, and the functions meet at ${T} K`);
  if (!(Math.abs(back - tm) <= 1e-6) || !(Math.abs(apart(KNOWN, I, tm, 0.8)) < 1e-9)) red.push(`with no count the front stands at ${fx(back, 6)} K, and at ${tm} K classically`);
  return `the counted front is found within ${Math.abs(got - T).toExponential(1)} K of the functions' crossing, ${fx(tm - T, 1)} K under the classical one, and with no count within ${Math.abs(back - tm).toExponential(1)} K of that`;
}
// the heard pairs of dense boxes whose temperatures lie within 3%: the first order's fall between them, and the
// function's
export function pushes(heard, T0_, cool = null) {
  const rows = rowsOf(heard, cool).filter((q) => q.of === 'fluid'), f = fluidFit(rows, T0_, null, 'first'), fn = (q, T = q.T) => R * T * TERMS.reduce((s, x, k) => s + (f.d[k] * term(x, q.rho / RHO0, T0_ / T)), 0.0), out = [];
  const box = rows.filter((q) => q.rho > 0.5 && (q.unit ?? 'W1').startsWith('W1'));
  box.forEach((a, k) => box.slice(k + 1).forEach((b) => {
    if (Math.abs((a.T / b.T) - 1.0) > 0.03 || Math.abs(a.rho - b.rho) < 0.04) return;
    const x = Math.log(b.rho / a.rho), same = fn(b, a.T) - fn(b), read_ = (b.first + same - a.first) / x, its = (fn(b, a.T) - fn(a)) / x, err = Math.hypot(a.first_err, b.first_err) / Math.abs(x);
    out.push({ T: a.T, rho: [a.rho, b.rho], read: read_, function: its, err, whole: null });
  }));
  return out;
}
function D4(red) {
  const real_ = fs.existsSync(join(COUNTED, 'readings_counted.json')) && argv.includes('--counted');
  const c = real_ ? load(join(COUNTED, 'readings_counted.json')) : null, heard = real_ ? heardOf([PRESS, ROW]) : null;
  // rows of a first order that goes as 1.1 of the declared a, with 0.3% of scatter, where no walk is named
  const q = real_ ? pushes(heard.rows, c.T0, c.cool) : pushes(heardRows(D, 0.003, draws(7)), T0), z = q.map((p) => (p.read - p.function) / p.err);
  if (!q.length) red.push('no two dense boxes stand at one temperature');
  if (!(most(z) <= 3.0)) red.push(`between two boxes the first order's slope is ${fx(most(z), 1)} errors off the function's`);
  if (!real_) { const off = q.map((p) => p.function - ((1.1 * R * p.T * (own(D, p.rho[1], p.T) - own(D, p.rho[0], p.T))) / Math.log(p.rho[1] / p.rho[0]))); if (!(most(off) <= 0.1)) red.push(`the function's slope is ${fx(most(off), 3)} kJ/mol off the declared one`); }
  return `${real_ ? `${trial(heard.scale) ? `${trial(heard.scale)}; ` : ''}the heard walk's` : 'rows of the declared water, no walk\'s:'} ${q.length} pairs of boxes: the first order's slope with ln ρ, kJ/mol, read and by the function: ${q.slice(0, 4).map((p) => `${fx(p.read, 2)} ± ${fx(p.err, 2)} and ${fx(p.function, 2)} at ${fx(p.T, 0)} K`).join('; ')}${q.length > 4 ? '; ...' : ''}; ${fx(most(z), 1)} errors apart at the most`;
}
function D5(red) {
  const r = spawnSync(process.execPath, [join(HERE, 'sheetgate5v.mjs'), '--water', COUNTED], { encoding: 'utf8' }), lines = r.stdout.trim().split('\n');
  if (r.status !== 0) red.push(...(lines.filter((l) => l.startsWith('RED ')).length ? lines.filter((l) => l.startsWith('RED ')) : [r.stderr.split('\n').find((l) => l.includes('Error')) ?? 'the gate stopped']));
  return `${trial(load(join(COUNTED, 'readings_counted.json')).count.scale) || 'the counted sheet'}: ${lines.at(-1)}`;
}
function test() {
  const list = [['D0 the ear', D0ear]]; let green = 0;
  if (flag('--module', null)) list.push(['D0 the walk', D0walk]); else console.log('D0 the walk: left out, no --module names a module that holds the count');
  list.push(['D1 a known water', D1], ['D2 a spring', D2], ['D3 the tie', D3], ['D4 the push', D4]);
  if (argv.includes('--counted') && fs.existsSync(join(COUNTED, 'sheet5v.bin'))) list.push(['D5 the sheet', D5]); else console.log('D5 the sheet: left out, no --counted names the folder of a counted sheet');
  for (const [name, f] of list) {
    const red = []; let said = '';
    try { said = f(red); } catch (e) { red.push(e.message); }
    console.log(red.length ? `RED   ${name}: ${red.join('; ')}` : `green ${name}: ${said}`); green += red.length ? 0 : 1;
  }
  console.log(`count5v: ${green} of ${list.length}`);
  return green === list.length;
}
// the planted faults: the name and the brief's words
export const FAULTS = [['slopes_exchanged', 'i and j exchanged in the slopes'], ['rt_for_one', 'RT for one'], ['energy_sign', "the energy's sign"], ['ice_on_fluid', "ice's push added to the fluid"],
  ['tie_classical', 'the tie by the classical heat alone'], ['walls_named', "the walls' molecules named"], ['error_root', "a row weighed by its error's root"], ['turning_left_in', "the free turning's part left in"], ['named_once', 'the molecules named once'],
  ['zero_of_grams', "the liquid's zero in g/cm³ beside an ice tied in kg/m³"], ['half_left_out', "a spring's half count left out"],
  ['cold_stiffness', "ice's stiffness at rest taken at every temperature"], ['cold_sides', "the cold crystal's springs taken for the warm one's"]];
function faults() {
  const run = (...more) => { const r = spawnSync(process.execPath, [me, 'test', ...more], { encoding: 'utf8' }); return { ok: r.status === 0, red: r.stdout.split('\n').filter((l) => l.startsWith('RED ')), whole: /^count5v: \d+ of \d+$/m.test(r.stdout), out: r.stdout + r.stderr }; };
  const none = run(); let caught = 0;
  console.log(`no fault: ${none.ok ? 'green' : `RED\n${none.out}`}`);
  if (!none.ok) return false;
  for (const [name, words] of FAULTS) { const q = run('--fault', name), got = !q.ok && q.whole && q.red.length > 0; caught += got ? 1 : 0; console.log(`${got ? 'CAUGHT' : 'MISSED'} ${name}, ${words}: ${got ? q.red.map((l) => l.slice(6, 170)).join(' | ') : q.out.trim().split('\n').at(-1)}`); }
  console.log(`count5v faults: ${caught} of ${FAULTS.length} caught`);
  return caught === FAULTS.length;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === me) {
  const does = { readings, read, test, faults }[argv[0]];
  if (!does || (FAULT && !FAULTS.some(([k]) => k === FAULT))) { console.log(`usage: node count5v.mjs <readings | read | test | faults> [options]; a fault is one of ${FAULTS.map(([k]) => k).join(' ')}`); process.exit(2); }
  try { if (does() === false) process.exit(1); } catch (e) { console.log(`count5v: ${e.message}`); process.exit(1); }
}
