// Heavy water's table of differences from the walks and the virial (briefs/HEAVY.md, part 4):
// `node heavy_read.mjs [--walks DIR] [--to FILE]`. It reads what heavy.mjs walk and heavy_virial.mjs wrote and
// forms each difference, heavy less light, on the same seeds, with travel, the turnings and the arms' words apart.
// It holds no measured property of heavy water. The light water's own numbers are COUNTED_RESULTS.md's:
// it boils at 365.8 K with a heat of 38.70 kJ/mol there, and its ice melts at 253 K with a heat of 5.58 kJ/mol.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const flag = (name, or) => (args.includes(name) ? args[args.indexOf(name) + 1] : or);
const DIR = resolve(flag('--walks', join(here, 'water_runs', 'heavy', 'walks')));
const R = 0.0083144626, PAST = 20.0, FACTOR = 0.95, STANDS = 0.88, TAU = 0.005;
const BOILS = 365.8, HEAT_B = 38.70, MELTS = 253.0, HEAT_M = 5.58, THINS = 2.00;
const mean = (v) => v.reduce((a, x) => a + x, 0) / v.length;
const err = (v) => (v.length < 2 ? NaN : Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length
  * (v.length - 1))));
const pm = (v, d = 3) => `${mean(v).toFixed(d)} ± ${err(v).toFixed(d)}`;
const free = (h) => (h < 1e-9 ? 0.0 : h + Math.log(-Math.expm1(-2 * h) / (2 * h)));
// the count of the mean shares again at a temperature, with the step's frequencies put right, kJ/mol by motion
const again = (w, T) => w.shares.map((s) => R * T * s.reduce((a, x, j) => a + (x * free((w.words.action
  * (2 / TAU) * Math.sin((Math.PI * j) / 2048)) / (2 * R * T))), 0));
// a walk's means past 20 ps
function read(name, iso) {
  const f = join(DIR, `${name}_${iso}.json`), txt = join(DIR, `${name}_${iso}.txt`);
  if (!existsSync(f) || !readFileSync(txt, 'utf8').trimEnd().endsWith('ended')) return null;
  const w = JSON.parse(readFileSync(f, 'utf8')), parts = w.parts.filter((_, k) => 5.0 * k >= PAST);
  const rows = w.rows.filter((r) => r[0] > PAST), other = w.other.filter((_, k) => 0.5 * k >= PAST);
  const col = (k) => mean(rows.map((r) => r[k])), a = (key, k) => mean(parts.map((p) => p[key][k]));
  const off = a('a', 4) - (a('a', 0) + a('a', 1) + a('a', 2) + a('a', 3));   // the free turning's part, taken off
  return { w, rho: col(1), e: col(2), own: col(4), push: w.ice ? col(5) : null, t: mean(parts.map((p) => p.t)),
    read: [a('a', 0), a('a', 1) + a('a', 2) + a('a', 3), off],
    right: [a('right', 0), a('right', 1) + a('right', 2) + a('right', 3), off],
    first: [a('first', 0), a('first', 1) + a('first', 2) + a('first', 3)],
    other: mean(other.map((x) => x[0])), otherPush: mean(other.map((x) => x[1])) };
}
// a set of walks at one bath: the differences on each seed
function set(stem, seeds) {
  const pairs = seeds.map((s) => [read(`${stem}_${s}`, 'h'), read(`${stem}_${s}`, 'd')]).filter(([h, d]) => h && d);
  if (!pairs.length) return null;
  const each = (f) => pairs.map(([h, d]) => f(h, d));
  const out = { seeds: pairs.length, pairs,
    travel: each((h, d) => d.right[0] - h.right[0]), turns: each((h, d) => d.right[1] - h.right[1]),
    off: each((h, d) => d.right[2] - h.right[2]),
    asRead: each((h, d) => (d.read[0] + d.read[1] + d.read[2]) - (h.read[0] + h.read[1] + h.read[2])),
    light: each((h) => h.right[0] + h.right[1] + h.right[2]),
    heavy: each((h, d) => d.right[0] + d.right[1] + d.right[2]),
    lightRead: each((h) => h.read[0] + h.read[1] + h.read[2]),
    heavyRead: each((h, d) => d.read[0] + d.read[1] + d.read[2]),
    armsUp: each((h) => h.other), armsDown: each((h, d) => -d.other),
    arms: each((h, d) => 0.5 * (h.other - d.other)),
    rho: each((h, d) => 100.0 * ((d.rho / h.rho) - 1.0)), rhoH: each((h) => h.rho), rhoD: each((h, d) => d.rho),
    pushUp: each((h) => h.otherPush), pushDown: each((h, d) => -d.otherPush),
    energy: each((h, d) => d.e - h.e) };
  out.count = out.travel.map((x, i) => x + out.turns[i] + out.off[i]);
  out.all = out.count.map((x, i) => x + out.arms[i]);
  return out;
}
const lines = [], say = (l) => { lines.push(l); console.log(l); };
const L300 = set('l300', [1, 2, 3, 4]), L350 = set('l350', [1, 2, 3]), L260 = set('l260', [1, 2, 3]);
const ICE = set('i240', [1, 2]);
const table = {};
const show = (name, s, T) => {
  if (!s) return say(`${name}: no pair of walks has ended`);
  say(`${name}, ${s.seeds} seeds, past ${PAST} ps, kJ/mol a molecule:`);
  say(`  the count beside the lone molecule, frequencies put right: light ${pm(s.light)}, heavy ${pm(s.heavy)}`);
  const arms = mean(s.arms), ratio = (x) => Math.exp((x + arms) / (R * T)).toFixed(3);
  const read = mean(s.asRead), right = mean(s.count);
  say(`  the same as read at 5 fs: light ${pm(s.lightRead)}, heavy ${pm(s.heavyRead)}; with the step's ${FACTOR}: `
    + `light ${(mean(s.lightRead) * FACTOR).toFixed(3)}, heavy ${(mean(s.heavyRead) * FACTOR).toFixed(3)}`);
  say(`  heavy less light, frequencies put right: travel ${pm(s.travel)}, the turnings ${pm(s.turns)}, the free `
    + `turning's part taken off ${pm(s.off)}; the count ${pm(s.count)}`);
  say(`  heavy less light, the count as read ${pm(s.asRead)}; with the step's ${FACTOR} `
    + `${(read * FACTOR).toFixed(3)}; `
    + `with ${STANDS} of it, the step's and the far end's, ${(read * STANDS).toFixed(3)}`);
  say(`  the arms' words: ${pm(s.arms)} (from the light walk ${pm(s.armsUp)}, from the heavy walk `
    + `${pm(s.armsDown)})`);
  say(`  together and the steams' pressures, heavy over light: as read ${(read + arms).toFixed(3)} and `
    + `${ratio(read)}; `
    + `with ${FACTOR} ${((read * FACTOR) + arms).toFixed(3)} and ${ratio(read * FACTOR)}; frequencies put right `
    + `${pm(s.all)} and ${ratio(right)} ± ${(Math.exp(mean(s.all) / (R * T)) * (err(s.all) / (R * T))).toFixed(3)}; `
    + `with ${STANDS} ${((read * STANDS) + arms).toFixed(3)} and ${ratio(read * STANDS)}`);
  say(`  the density: light ${pm(s.rhoH, 4)}, heavy ${pm(s.rhoD, 4)} in the light water's g/cm3 (18.015 u a `
    + 'molecule); '
    + `heavy less light ${pm(s.rho, 2)}% in molecules a volume; the heavy law's push on the slab's `
    + `sides less the light law's ${pm(s.pushUp, 0)} MPa at the light walk's places and ${pm(s.pushDown, 0)} MPa `
    + 'at the heavy walk\'s');
  table[name] = Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'pairs').map(([k, v]) => [k,
    Array.isArray(v) ? { mean: mean(v), err: err(v), each: v } : v]));
};
show('the liquid at 300 K', L300, 300); show('the liquid at 350 K', L350, 350);
show('the liquid at 260 K', L260, 260);
show('ice at 240 K', ICE, 240);

// the parts of a difference along a line through two baths, at a temperature
const KEYS = ['travel', 'turns', 'off', 'arms'], NAMES = { travel: 'travel', turns: 'the turnings',
  off: 'the free turning\'s part', arms: 'the arms\' words' };
const lineAt = (a, Ta, b, Tb, T) => Object.fromEntries(KEYS.map((k) => {
  const [ma, mb] = [mean(a[k]), mean(b[k])], u = (T - Ta) / (Tb - Ta);
  return [k, [ma + (u * (mb - ma)), Math.hypot((1 - u) * err(a[k]), u * err(b[k]))]];
}));
const whole = (p, keys = KEYS) => [keys.reduce((s, k) => s + p[k][0], 0), Math.hypot(...keys.map((k) => p[k][1]))];
if (L300 && L350) {
  const p = lineAt(L300, 300, L350, 350, BOILS), [all, e] = whole(p), k = -BOILS / HEAT_B;
  say(`boiling at one atmosphere: the light water boils at ${BOILS} K with ${HEAT_B} kJ/mol; along the line through `
    + `300 K and 350 K the difference there is ${all.toFixed(3)} ± ${e.toFixed(3)} kJ/mol, so the heavy water boils `
    + `${(k * all).toFixed(2)} ± ${Math.abs(k * e).toFixed(2)} K from the light: `
    + `${KEYS.map((key) => `${NAMES[key]} ${(k * p[key][0]).toFixed(2)}`).join(', ')}`);
  table.boiling = { at: BOILS, heat: HEAT_B, difference: all, err: e, shift: k * all, shiftErr: Math.abs(k * e),
    parts: Object.fromEntries(KEYS.map((key) => [key, k * p[key][0]])) };
}
if (L300 && L260 && ICE) {
  // the liquid along the line through 260 K and 300 K; ice's count again at 253 K on its spectrum of 240 K, its
  // arms' words as at 240 K. The free turning's part is the same in both and leaves the difference.
  const liq = lineAt(L260, 260, L300, 300, MELTS);
  const iceAt = ICE.pairs.map(([h, d]) => { const [x, y] = [again(h.w, MELTS), again(d.w, MELTS)];
    return [y[0] - x[0], (y[1] + y[2] + y[3]) - (x[1] + x[2] + x[3])]; });
  const ice = { travel: [mean(iceAt.map((x) => x[0])), err(iceAt.map((x) => x[0]))],
    turns: [mean(iceAt.map((x) => x[1])), err(iceAt.map((x) => x[1]))], arms: [mean(ICE.arms), err(ICE.arms)] };
  const three = ['travel', 'turns', 'arms'], k = MELTS / HEAT_M;
  const d = Object.fromEntries(three.map((key) => [key, [liq[key][0] - ice[key][0], Math.hypot(liq[key][1],
    ice[key][1])]]));
  const [all, e] = whole(d, three);
  say(`melting: the light ice melts at ${MELTS} K with ${HEAT_M} kJ/mol; there the liquid's difference less ice's is `
    + `${all.toFixed(3)} ± ${e.toFixed(3)} kJ/mol, so the heavy ice melts ${(k * all).toFixed(1)} ± `
    + `${(k * e).toFixed(1)} K from the light: ${three.map((key) => `${NAMES[key]} ${(k * d[key][0]).toFixed(1)} ± `
      + `${(k * d[key][1]).toFixed(1)}`).join(', ')}`);
  say(`  ice at ${MELTS} K, heavy less light, kJ/mol: ${three.map((key) => `${NAMES[key]} `
    + `${ice[key][0].toFixed(3)} ± `
    + `${ice[key][1].toFixed(3)}`).join(', ')}; the liquid there: ${three.map((key) => `${NAMES[key]} `
    + `${liq[key][0].toFixed(3)} ± ${liq[key][1].toFixed(3)}`).join(', ')}`);
  table.melting = { at: MELTS, heat: HEAT_M, difference: all, err: e, shift: k * all, shiftErr: k * e,
    liquid: liq, ice,
    parts: Object.fromEntries(three.map((key) => [key, [k * d[key][0], k * d[key][1]]])) };
}
if (L300) {
  // the count's own push on the density is not walked for the heavy water: the light water's count takes 2.00% off,
  // and the scale below is that share times the heavy count's first order over the light one's
  const first = L300.pairs.map(([h, d]) => (d.first[0] + d.first[1]) / (h.first[0] + h.first[1]));
  say(`the density at 300 K: the arms' words move it ${pm(L300.rho, 2)}% in molecules a volume; the heavy count's `
    + `first order is ${pm(first)} of the `
    + `light one's, and the light count takes ${THINS}% off the density, so by that scale the heavy count takes `
    + `${(THINS * mean(first)).toFixed(2)}% off and gives back ${(THINS * (1 - mean(first))).toFixed(2)}%`);
  table.density = { arms: [mean(L300.rho), err(L300.rho)], firstRatio: [mean(first), err(first)],
    countByScale: THINS * (1 - mean(first)) };
}
// the arms' words are read over the whole slab, its two faces with it. Slabs of 3, 5 and 10 cells of 120 waters
// give the words against one over the cells, and the line's end at no faces is the liquid's own.
const THIN = set('l300s', [1]), THICK = set('l300b', [1]);
if (L300 && THIN && THICK) {
  const pts = [[1 / 3, mean(THIN.arms)], [1 / 5, mean(L300.arms)], [1 / 10, mean(THICK.arms)]];
  const [mx, my] = [mean(pts.map((p) => p[0])), mean(pts.map((p) => p[1]))];
  const slope = pts.reduce((a, [x, y]) => a + ((x - mx) * (y - my)), 0)
    / pts.reduce((a, [x]) => a + ((x - mx) ** 2), 0);
  const end = my - (slope * mx), off = Math.max(...pts.map(([x, y]) => Math.abs(y - (end + (slope * x)))));
  const all = mean(L300.count) + end;
  say(`the arms' words by the slab's depth at 300 K, kJ/mol: ${pts.map(([x, y]) => `${Math.round(1 / x)} cells `
    + `${y.toFixed(3)}`).join(', ')}; the line's end at no faces ${end.toFixed(3)}, the three within `
    + `${off.toFixed(3)} of the line; with it the liquid's difference is ${all.toFixed(3)} kJ/mol and the steams' `
    + `pressures stand at ${Math.exp(all / (R * 300)).toFixed(3)}`);
  table.depth = { points: pts, end, off, together: all, ratio: Math.exp(all / (R * 300)) };
}
// ---- ice at 0 K: the lattice at rest and half a quantum in each rigid mode ----------------------------------------
// Columns of 5 cells at 30 K at six sides, the rise free. The lattice at rest is the walk's energy less 3 kT of its
// places. The half quanta are the count's shares of the middle three fifths, each frequency put right. Columns of
// 3 and 10 cells at 22.3 A give the energy's line to no faces, and every side takes that step. A parabola in the
// volume through the sides gives where the sum is least.
const NA = 0.602214076, CM = 83.593472;
const cold = (name, iso) => {
  const f = join(DIR, `${name}_${iso}.json`), txt = join(DIR, `${name}_${iso}.txt`);
  if (!existsSync(f) || !readFileSync(txt, 'utf8').trimEnd().endsWith('ended')) return null;
  const w = JSON.parse(readFileSync(f, 'utf8')), rows = w.rows.filter((r) => r[0] > 10.0);
  const col = (k) => mean(rows.map((r) => r[k])), act = w.words.action;
  const half = w.shares.map((sh) => sh.reduce((a, x, j) => a + (x * 0.5 * act * (2 / TAU)
    * Math.sin((Math.PI * j) / 2048)), 0));
  return { v: 18.015 / (NA * col(1)), rest: col(2) - (3 * R * col(4)), travel: half[0],
    turns: half[1] + half[2] + half[3] };
};
// the least of a parabola through points [x, y]: where, how deep, and its bend
const least = (pts) => {
  const n = pts.length, x0 = mean(pts.map((p) => p[0])), S = (k) => pts.reduce((a, p) => a + ((p[0] - x0) ** k), 0);
  const T = (k) => pts.reduce((a, p) => a + (p[1] * ((p[0] - x0) ** k)), 0);
  // the normal equations of y = a + b x + c x^2
  const A = [[n, S(1), S(2)], [S(1), S(2), S(3)], [S(2), S(3), S(4)]], y = [T(0), T(1), T(2)];
  const det = (m) => (m[0][0] * ((m[1][1] * m[2][2]) - (m[1][2] * m[2][1]))) - (m[0][1] * ((m[1][0] * m[2][2])
    - (m[1][2] * m[2][0]))) + (m[0][2] * ((m[1][0] * m[2][1]) - (m[1][1] * m[2][0])));
  const put = (k) => A.map((r, i) => r.map((v, j) => (j === k ? y[i] : v))), d = det(A);
  const [a, b, c] = [0, 1, 2].map((k) => det(put(k)) / d), at = -b / (2 * c);
  const off = Math.sqrt(pts.reduce((s2, p) => s2 + ((p[1] - (a + (b * (p[0] - x0)) + (c * ((p[0] - x0) ** 2)))) ** 2),
    0) / n);
  return { v: x0 + at, e: a - ((b * b) / (4 * c)), bend: c, off };
};
const SIDES = [217, 219, 221, 223, 225, 227], zero = {};
for (const iso of ['h', 'd']) {
  const at = SIDES.map((s2) => cold(`z${s2}_1`, iso)).filter(Boolean);
  const [thin, mid, thick] = ['z223s_1', 'z223_1', 'z223b_1'].map((nm) => cold(nm, iso));
  if (at.length < 4 || !thin || !mid || !thick) continue;
  // the energy against one over the cells, 3, 5 and 10: the line's end less the 5 cells' own
  const pts = [[1 / 3, thin.rest], [1 / 5, mid.rest], [1 / 10, thick.rest]], mx = mean(pts.map((p) => p[0]));
  const my = mean(pts.map((p) => p[1]));
  const slope = pts.reduce((a, [x, y]) => a + ((x - mx) * (y - my)), 0)
    / pts.reduce((a, [x]) => a + ((x - mx) ** 2), 0);
  const faces = (my - (slope * mx)) - mid.rest;
  const rest = least(at.map((p) => [p.v, p.rest + faces]));
  const all = least(at.map((p) => [p.v, p.rest + faces + p.travel + p.turns]));
  const near = at.reduce((a, p) => (Math.abs(p.v - all.v) < Math.abs(a.v - all.v) ? p : a));
  zero[iso] = { rest, all, faces, travel: near.travel, turns: near.turns, sides: at,
    depth: pts.map(([x, y]) => [Math.round(1 / x), y]) };
  say(`${iso === 'h' ? 'light' : 'heavy'} ice at 0 K: the lattice at rest ${rest.e.toFixed(2)} kJ/mol at `
    + `${rest.v.toFixed(2)} A3 a molecule; with half a quantum in each rigid mode ${all.e.toFixed(2)} kJ/mol at `
    + `${all.v.toFixed(2)} A3; the half quanta near there: travel ${near.travel.toFixed(2)}, the turnings `
    + `${near.turns.toFixed(2)} kJ/mol; the faces' step ${faces.toFixed(2)} kJ/mol (3, 5, 10 cells: `
    + `${pts.map((p) => p[1].toFixed(2)).join(', ')}); the parabolas within ${rest.off.toFixed(3)} and `
    + `${all.off.toFixed(3)} kJ/mol of the ${at.length} sides`);
}
if (zero.h && zero.d) {
  const { h, d } = zero;
  say(`ice at 0 K, heavy less light: the energy ${(d.all.e - h.all.e).toFixed(2)} kJ/mol a molecule (the lattice at `
    + `rest ${(d.rest.e - h.rest.e).toFixed(2)}, travel ${(d.travel - h.travel).toFixed(2)}, the turnings `
    + `${(d.turns - h.turns).toFixed(2)}); the volume ${(d.all.v - h.all.v).toFixed(2)} A3 a molecule, `
    + `${(100 * ((d.all.v / h.all.v) - 1)).toFixed(2)}% (the lattice at rest `
    + `${(d.rest.v - h.rest.v).toFixed(2)} A3)`);
  table.zero = zero;
}

// ---- the faces' part of the arms' words in boiling and in melting ------------------------------------------------
// The liquid's words at no faces over the 5 cells' are one scale, read at 300 K. Ice's are another, read on the cold
// columns of 3, 5 and 10 cells at 22.3 A. Each scale is put on its words at every temperature.
{
  const cool = ['z223s_1', 'z223_1', 'z223b_1'].map((nm) => { const [h, d] = [read(nm, 'h'), read(nm, 'd')];
    return h && d ? 0.5 * (h.other - d.other) : null; });
  if (table.depth && table.boiling && table.melting && cool.every((x) => x !== null)) {
    const xs = [1 / 3, 1 / 5, 1 / 10], mx = mean(xs), my = mean(cool);
    const slope = xs.reduce((a, x, i) => a + ((x - mx) * (cool[i] - my)), 0)
      / xs.reduce((a, x) => a + ((x - mx) ** 2), 0);
    const wet = table.depth.end / mean(L300.arms), dry = (my - (slope * mx)) / cool[1];
    const boil = table.boiling.shift + ((wet - 1) * table.boiling.parts.arms);
    const m = table.melting, melt = m.shift + ((((wet - 1) * m.liquid.arms[0]) - ((dry - 1) * m.ice.arms[0]))
      * (MELTS / HEAT_M));
    say(`the faces in the arms' words: the liquid's words at no faces are ${wet.toFixed(3)} of the 5 cells', and `
      + `cold ice's ${dry.toFixed(3)} (3, 5, 10 cells: ${cool.map((x) => x.toFixed(3)).join(', ')} kJ/mol); with `
      + 'those '
      + `scales boiling moves ${boil.toFixed(2)} K and melting ${melt.toFixed(1)} K`);
    table.faces = { wet, dry, boiling: boil, melting: melt };
  }
}

// ---- the lone pair's depth ----------------------------------------------------------------------------------------
const pairOf = (nm) => { const f = join(here, 'water_runs', 'heavy', 'pair', `${nm}.json`);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };
const pair = {};
for (const w of ['light', 'heavy']) {
  const [a, b] = [pairOf(`${w}_a`), pairOf(`${w}_b`)];
  if (!a || !b || !('depth' in a) || !('depth' in b)) continue;
  // the step's part falls with the step: the line through the two steps to none
  const none = (2 * b.depth) - a.depth, err = Math.hypot(2 * b.err, a.err);
  pair[w] = { well: a.well.well * CM, bond: a.well.bond, springs: (a.well.well - a.well.half) * CM,
    a: [a.depth, a.err],
    b: [b.depth, b.err], none: [none, err] };
  say(`the lone ${w} pair: the well ${pair[w].well.toFixed(1)} cm-1 at ${a.well.bond.toFixed(3)} A; less its `
    + 'springs\' '
    + `half quanta ${pair[w].springs.toFixed(1)}; the depth with all its motion ${a.depth.toFixed(1)} ± `
    + `${a.err.toFixed(1)} at ${a.run.step} ps a step and ${b.depth.toFixed(1)} ± `
    + `${b.err.toFixed(1)} at ${b.run.step}; `
    + `at no step ${none.toFixed(1)} ± ${err.toFixed(1)} cm-1`);
}
if (pair.light && pair.heavy) {
  const d = pair.heavy.none[0] - pair.light.none[0], e = Math.hypot(pair.heavy.none[1], pair.light.none[1]);
  say(`the lone pair, heavy less light: ${d.toFixed(1)} ± ${e.toFixed(1)} cm-1 (the wells `
    + `${(pair.heavy.well - pair.light.well).toFixed(1)}, the arms' words alone)`);
  table.pair = { ...pair, difference: [d, e] };
}

// ---- the electrons' lag behind the nuclei -------------------------------------------------------------------------
// On trial on the leading machine, for light water: -0.063 kJ/mol a bonded pair at 2.83 A, -0.086 at 2.58 A, some
// -0.12 kJ/mol a molecule of the liquid. It falls as one over the mass: the heavy water holds half, and heavy less
// light is half of the light water's, turned. Ice holds two bonded pairs a molecule at its own distance.
const lagAt = (r) => -0.063 + (((r - 2.83) / (2.58 - 2.83)) * (-0.086 + 0.063)), LAG_LIQUID = -0.12;
const bondOf = (v) => Math.cbrt((3 * Math.sqrt(3) * v) / 8);   // ice's oxygens apart, by its volume a molecule
{
  const liq = -0.5 * LAG_LIQUID, iceV = zero.h ? zero.h.all.v : 32.0, ice = -0.5 * 2 * lagAt(bondOf(iceV));
  say(`the electrons' lag, heavy less light, kJ/mol a molecule: the liquid ${liq.toFixed(3)}; ice `
    + `${ice.toFixed(3)}, two bonded pairs at ${bondOf(iceV).toFixed(3)} A`);
  table.lag = { liquid: liq, ice };
  if (L300) {
    const dd = mean(L300.all);
    say(`  the liquid beside steam at 300 K: ${dd.toFixed(3)} without it and ${(dd + liq).toFixed(3)} with it; the `
      + `steams' pressures ${Math.exp(dd / (R * 300)).toFixed(3)} and `
      + `${Math.exp((dd + liq) / (R * 300)).toFixed(3)}`);
  }
  if (table.depth) say(`  the same on the line to no faces: ${table.depth.together.toFixed(3)} and `
    + `${(table.depth.together + liq).toFixed(3)}; the pressures ${table.depth.ratio.toFixed(3)} and `
    + `${Math.exp((table.depth.together + liq) / (R * 300)).toFixed(3)}`);
  if (table.faces) say(`  at no faces: boiling ${(table.faces.boiling - ((liq * BOILS) / HEAT_B)).toFixed(2)} K and `
    + 'melting '
    + `${(table.faces.melting + (((liq - ice) * MELTS) / HEAT_M)).toFixed(1)} K with it`);
  if (table.boiling) say(`  boiling: ${table.boiling.shift.toFixed(2)} K without it and `
    + `${(table.boiling.shift - ((liq * BOILS) / HEAT_B)).toFixed(2)} K with it`);
  if (table.melting) say(`  melting: ${table.melting.shift.toFixed(1)} K without it and `
    + `${(table.melting.shift + (((liq - ice) * MELTS) / HEAT_M)).toFixed(1)} K with it`);
  if (zero.h && zero.d) say(`  ice at 0 K: light ${zero.h.all.e.toFixed(2)} and `
    + `${(zero.h.all.e - (2 * ice)).toFixed(2)}, `
    + `heavy ${zero.d.all.e.toFixed(2)} and ${(zero.d.all.e - ice).toFixed(2)} kJ/mol`);
  for (const w of ['light', 'heavy']) {
    if (!pair[w]) continue;
    const lag = lagAt(pair[w].bond) * (w === 'heavy' ? 0.5 : 1) * CM;
    say(`  the lone ${w} pair: ${pair[w].none[0].toFixed(1)} cm-1 without it and `
      + `${(pair[w].none[0] - lag).toFixed(1)} `
      + `with it, ${(-lag).toFixed(1)} cm-1 at the well's ${pair[w].bond.toFixed(3)} A`);
  }
}
const vf = join(here, 'water_runs', 'heavy', 'virial.json');
if (existsSync(vf)) table.virial = JSON.parse(readFileSync(vf, 'utf8'));
if (flag('--to')) writeFileSync(resolve(flag('--to')), `${JSON.stringify(table, null, 1)}\n`);
