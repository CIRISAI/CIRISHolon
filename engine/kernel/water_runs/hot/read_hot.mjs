// The final law's hot slabs read: the reader of read5h.mjs (line hot, machine 4) on the units W2 of press5v.mjs.
//
//   node read_hot.mjs          each slab of final/ beside the sheet's own two, the universal law on them; reading.json
//   node read_hot.mjs test     the reader on slabs laid by hand; the universal law's reader on read5h.mjs's own bar
//
// A unit W2 keeps 40 bins of the column's height a block of 2 ps, 3 angstrom each for these slabs, where read5h.mjs
// has 1 angstrom. So no block is moved by whole bins: each block's bins are moved by the slab's own middle in that
// block, and a part's bins, those of every block of it, are met together by read5h.mjs's two tanh skins. A bin of
// width b widens a skin of width w to sqrt(w^2 + b^2/pi^2), and the skin's width is told with that taken out.
// The rules, written before a slab of final/ was read:
//   parts of 50 ps; the sheet's slabs, read for 120 ps, have five parts of 24 ps
//   bins within 8 angstrom of a wall are left out
//   where the two halves of a read stand over 2 joint errors apart in a density, for any of the four hot slabs, the
//   first 60 ps of the read are left out for all four
//   a part whose fit is no slab (read5h.mjs) is counted and enters no mean
//   (written after the first four were read) a part whose skin is narrower than a bin holds two bodies of liquid and
//   not one: a slab with such a part is told by its blocks and joins no law. The law on all four is told beside it
//   (written while the second walks ran, before any was read) the rule on two bodies is asked of every part of every
//   walk, first and second; the point is formed of all the parts that pass, of both walks together; the first 60 ps
//   are left out of the second walks as of the first
//   the push is the walls' gauge; the temperature is the bath's, which the places of this walk hold
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BETA, WALL, NA, over, profile, shape, critical, waterRows, told } from './read5h.mjs';
import { gauges } from '../../scripts5v.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), HOT = [590, 610, 625, 635], SHEET = [530, 570], EARLY = 60;
const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none'), pm = (q, k) => `${fx(q.mean, k)} ± ${fx(q.err, k)}`;
const isSlab = (f) => f.rhoV > 0.0 && f.rhoL < 1.5 && f.w < 0.5 * f.thick;

// a block's middle, angstrom from the lower wall: of the bins over the half between the fullest 20 angstrom and the
// emptiest 20, by what they hold over the emptiest
export function middle(n, width, keep) {
  const k = Math.max(3, Math.round(20.0 / width)), s = n.filter((_, i) => keep[i]).sort((x, y) => x - y);
  const lo = mean(s.slice(0, k)), half = 0.5 * (lo + mean(s.slice(-k)));
  let a = 0.0, m = 0.0; n.forEach((x, i) => { if (keep[i] && x > half) { a += x - lo; m += (x - lo) * (i + 0.5) * width; } });
  return m / a;
}
export function part(P, { height, side, mass, steps }) {
  const bins = P[0].n.length, width = height / bins, keep = P[0].n.map((_, i) => (i + 0.5) * width > WALL && (i + 0.5) * width < height - WALL), at = [];
  for (const b of P) { const c = middle(b.n, width, keep) - (0.5 * height); b.n.forEach((x, i) => { if (keep[i]) at.push([((i + 0.5) * width) - c, (x * mass) / (steps * side * side * width * NA)]); }); }
  at.sort((x, y) => x[0] - y[0]);
  // read5h's fit starts from the fullest and the emptiest point: single blocks' points are noisy, so the start is
  // the fit of the same points by means of a block's count of them
  const g = P.length, z = [], r = [];
  for (let k = 0; k + g <= at.length; k += g) { const q = at.slice(k, k + g); z.push(mean(q.map((x) => x[0]))); r.push(mean(q.map((x) => x[1]))); }
  const f = profile(z, r);
  return { ...f, w: Math.sqrt(Math.max(0.0, (f.w ** 2) - ((width / Math.PI) ** 2))) };
}
export function slab(j, early = 0, ps = 50) {
  const [r] = j.rows, tps = j.block_steps * j.dt, B = r.blocks.slice(Math.round(early / tps)), PART = Math.round(ps / tps), fits = [], push = [];
  for (let k = 0; k + PART <= B.length; k += PART) {
    const P = B.slice(k, k + PART); fits.push(part(P, { ...j, steps: j.block_steps }));
    push.push(gauges([0, 1, 2, 3, 4].map((i) => P.reduce((s, b) => s + b.s[i], 0.0)), PART * j.block_steps, j.side, j.height));
  }
  const good = fits.filter(isSlab), h = Math.floor(good.length / 2), col = (k, v = good) => over(v.map((f) => f[k]));
  const halves = Object.fromEntries(['rhoL', 'rhoV'].map((k) => { const a = col(k, good.slice(0, h)), b = col(k, good.slice(h)); return [k, { a, b, apart: Math.abs(a.mean - b.mean) / Math.hypot(a.err, b.err) }]; }));
  const all = gauges([0, 1, 2, 3, 4].map((i) => B.reduce((s, b) => s + b.s[i], 0.0)), B.length * j.block_steps, j.side, j.height);
  return { unit: j.unit, T: r.T, t: mean(B.map((b) => b.t)), ps: B.length * tps, early, parts: fits.length, none: fits.length - good.length, two: good.filter((f) => f.w < j.height / r.blocks[0].n.length).length,
    rhoL: col('rhoL'), rhoV: col('rhoV'), w: col('w'), thick: col('thick'), halves, walls: { ...over(push.map((g) => g.walls)), mean: all.walls },
    molecules: { ...over(push.map((g) => g.molecules)), mean: all.molecules }, each: fits.map((f) => [f.rhoL, f.rhoV, f.w, f.thick]),
    pass: fits.map((f, i) => ({ ...f, walls: push[i].walls, molecules: push[i].molecules })).filter((f) => isSlab(f) && f.w >= j.height / r.blocks[0].n.length) };
}
// the walks of one temperature as one row: every part that passes, a mean and its error of each number
export function joined(walks) {
  const p = walks.flatMap((s) => s.pass), col = (k) => over(p.map((f) => f[k])), n = walks.reduce((a, s) => a + s.parts, 0);
  return { unit: walks[0].unit, T: walks[0].T, t: mean(walks.map((s) => s.t)), ps: walks.reduce((a, s) => a + s.ps, 0), parts: n, passed: p.length, by: walks.map((s) => s.pass.length),
    ...Object.fromEntries(['rhoL', 'rhoV', 'w', 'thick', 'walls', 'molecules'].map((k) => [k, col(k)])) };
}
const rowsOf = (S) => S.map((s) => ({ T: s.T, rhoL: [1000 * s.rhoL.mean, 1000 * s.rhoL.err], rhoV: [1000 * s.rhoV.mean, 1000 * s.rhoV.err], p: [s.walls.mean, s.walls.err] }));

function test() {
  let bad = 0; const bar = (ok, s) => { if (!ok) bad++; console.log(`${ok ? 'met   ' : 'MISSED'} ${s}`); };
  // a slab laid by hand that wanders: bins of 3 angstrom hold the shape's own mean over them
  const height = 119.528, bins = 40, side = 22.2523, mass = 18.015, steps = 400, width = height / bins, w = 6.0;
  const lay = (shift, seed) => { let u = seed; const rnd = () => { u = (u * 48271) % 2147483647; return u / 2147483647; }, noise = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
    return Array.from({ length: 25 }, (_, b) => { const s = shift * Math.sin(b * 0.9); return { n: Array.from({ length: bins }, (_, i) => { let a = 0.0; for (let k = 0; k < 20; k++) a += shape(((i + ((k + 0.5) / 20)) * width) - s, [0.62, 0.09, 33.0, 86.0, w]) / 20; return ((a * (1 + (seed ? 0.05 * noise() : 0))) * steps * side * side * width * NA) / mass; }) }; }); };
  for (const [name, shift, seed] of [['still', 0, 0], ['wandering 6 Å', 6, 0], ['wandering 6 Å, each bin with 5% noise', 6, 7]]) {
    const f = part(lay(shift, seed), { height, side, mass, steps });
    bar(Math.abs(f.rhoL - 0.62) < 0.004 && Math.abs(f.rhoV - 0.09) < 0.004 && Math.abs(f.w - w) < 0.25, `a slab laid by hand, ${name}: ${fx(f.rhoL, 4)} for 0.6200, ${fx(f.rhoV, 4)} for 0.0900 g/cm³, its skin ${fx(f.w, 2)} for 6.00 Å (bars 0.004 g/cm³, 0.25 Å)`);
  }
  // a law laid by hand: its point comes back
  const law = HOT.map((T) => { const g = 1200 * ((1 - (T / 650)) ** BETA), d = 330 + (0.5 * (650 - T)); return { T, rhoL: [d + (g / 2), 1], rhoV: [d - (g / 2), 1], p: [Math.exp(3.0 - (4000 * ((1 / T) - (1 / 650)))), 0.1] }; }), c = critical(law);
  bar(Math.abs(c.Tc - 650) < 1e-6 && Math.abs(c.rhoc - 330) < 1e-6 && Math.abs(c.pc - Math.exp(3)) < 1e-6, `a law laid by hand: ${fx(c.Tc, 6)} for 650 K, ${fx(c.rhoc, 6)} for 330 kg/m³, ${fx(c.pc, 6)} for ${fx(Math.exp(3), 6)} MPa`);
  // read5h.mjs's own bar, H2: the reader alone, no number of the law's
  const q = critical(waterRows(HOT));
  bar(Math.abs(q.Tc - 647.096) < 3.0, `read5h.mjs's own bar, the reader on the four densities it holds: ${fx(Math.abs(q.Tc - 647.096), 2)} K from the point they are of (bar 3 K)`);
  console.log(bad ? `${bad} missed` : 'all met'); process.exit(bad ? 1 : 0);
}
function main() {
  const get = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), hot = HOT.map((T) => join(HERE, 'final', `W2_${T}.json`)).filter((f) => fs.existsSync(f)).map(get);
  const sheet = SHEET.map((T) => get(join(HERE, 'sheet', `W2_${T}.json`)));
  for (const j of [...hot, ...sheet]) if (j.law.hash !== '0xaa5b41eeeec36cc5' || j.scale !== 1 || j.kept.settle !== 60) throw new Error(`${j.unit} is of another law, scale or settling`);
  const whole = hot.map((j) => slab(j)), apart = whole.some((s) => s.halves.rhoL.apart > 2.0 || s.halves.rhoV.apart > 2.0);
  const H = apart ? hot.map((j) => slab(j, EARLY)) : whole, S = sheet.map((j) => slab(j, 0, 24));
  whole.forEach((s) => console.log(`${s.unit}: the halves of the whole read stand ${fx(s.halves.rhoL.apart, 1)} joint errors apart in the liquid, ${fx(s.halves.rhoV.apart, 1)} in the steam`));
  console.log(`the first ${EARLY} ps are ${apart ? '' : 'not '}left out for the hot slabs`);
  const tell = (s) => console.log(`${s.unit} ${fx(s.T, 0)} K (the looks' ${fx(s.t, 1)}), ${fx(s.ps, 0)} ps in ${s.parts} parts, ${s.none} no slab: liquid ${pm(s.rhoL, 4)}, steam ${pm(s.rhoV, 4)} g/cm³; the walls ${pm(s.walls, 2)}, the molecules ${pm(s.molecules, 2)} MPa; skin ${pm(s.w, 2)}, slab ${pm(s.thick, 1)} Å`);
  [...S, ...H].forEach(tell);
  const out = { apart, whole, hot: H, sheet: S };
  const one = (v) => v.filter((s) => s.two === 0), law = (key, say, v) => { if (v.length > 2) { out[key] = critical(rowsOf(v)); console.log(`${say} (${v.map((s) => s.T).join(', ')} K): ${told(out[key])}`); } };
  H.filter((s) => s.two).forEach((s) => console.log(`${s.unit}: ${s.two} of ${s.parts} parts hold two bodies of liquid: it joins no law`));
  law('hot_one', 'the hot slabs of one body', one(H)); law('all_one', "with the sheet's two", [...S, ...one(H)]);
  law('hot_one_whole', 'the hot slabs of one body, no part of the read left out', one(whole)); law('all_one_whole', "with the sheet's two, the same", [...S, ...one(whole)]);
  law('four', 'by the rules as first written, all four', H); law('six', "the same with the sheet's two", [...S, ...H]);
  const second = HOT.map((T) => join(HERE, 'final_b', `W2_${T}.0.json`)).filter((f) => fs.existsSync(f)).map(get);
  if (second.length === HOT.length) {
    for (const j of second) if (j.law.hash !== '0xaa5b41eeeec36cc5' || j.scale !== 1 || j.kept.settle !== 60) throw new Error(`${j.unit} is of another law, scale or settling`);
    out.second_whole = second.map((j) => slab(j)); out.second = second.map((j) => slab(j, EARLY));
    console.log('the second walks'); out.second.forEach(tell);
    out.second_whole.forEach((s) => console.log(`${s.unit}: the halves of the whole read stand ${fx(s.halves.rhoL.apart, 1)} joint errors apart in the liquid, ${fx(s.halves.rhoV.apart, 1)} in the steam`));
    out.second.filter((s) => s.two).forEach((s) => console.log(`${s.unit}: ${s.two} of ${s.parts} parts hold two bodies of liquid`));
    console.log('both walks, every part that passes');
    out.both = HOT.map((T) => joined([...hot.map((j) => slab(j, EARLY)), ...out.second].filter((s) => s.T === T)));
    out.both.forEach((s) => console.log(`${s.T} K, ${s.passed} of ${s.parts} parts (${s.by.join(' and ')}): liquid ${pm(s.rhoL, 4)}, steam ${pm(s.rhoV, 4)} g/cm³; the walls ${pm(s.walls, 2)}, the molecules ${pm(s.molecules, 2)} MPa; skin ${pm(s.w, 2)} Å`));
    law('both_hot', 'both walks, the hot slabs', out.both); law('both_all', "both walks, with the sheet's two: THE POINT", [...S, ...out.both]);
    // written after the second walks were read: three rows that show how the point moves, and no rule
    out.second_pass = out.second.map((s) => joined([s])); console.log('the second walks alone, the parts that pass');
    out.second_pass.forEach((s) => console.log(`${s.T} K, ${s.passed} of ${s.parts} parts: liquid ${pm(s.rhoL, 4)}, steam ${pm(s.rhoV, 4)} g/cm³; the walls ${pm(s.walls, 2)}, the molecules ${pm(s.molecules, 2)} MPa; skin ${pm(s.w, 2)} Å`));
    law('second_hot', 'the second walks alone', out.second_pass); law('second_all', "the second walks alone, with the sheet's two", [...S, ...out.second_pass]);
    const kept = HOT.map((T) => joined([...whole, ...out.second_whole].filter((s) => s.T === T)));
    law('both_all_whole', "both walks, with the sheet's two, the first 60 ps kept", [...S, ...kept]);
    const less = HOT.map((T) => joined([...hot.map((j) => slab(j, EARLY)), ...out.second].filter((s) => s.T === T).map((s) => (s.unit === 'W2:625.0' ? { ...s, pass: s.pass.slice(0, -1) } : s))));
    law('both_all_less', "both walks, with the sheet's two, the last 50 ps of the second walk of 625 K left out", [...S, ...less]);
    const six = [...S, ...out.both]; six.forEach((x) => law(`without_${x.T}`, `THE POINT without ${x.T} K`, six.filter((s) => s !== x)));
  }
  fs.writeFileSync(join(HERE, 'reading.json'), `${JSON.stringify(out, null, 1)}\n`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (process.argv[2] === 'test') test(); else main(); }
