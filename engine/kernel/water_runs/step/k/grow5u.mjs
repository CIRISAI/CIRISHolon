// The loop that grows the law of the whole (briefs/WHOLE.md, B13), its demo, and the words that it shares with
// gate5u.mjs, row5u.mjs and step_time5u.mjs.
// usage: node grow5u.mjs [kernel_s5u.wasm] [--fit] [--slab] [--cold] [--wall FILE] [--watch FILE] [--read FILE]
//          [--map file] [--out dir] [--seed n] [--workers n] [--kelvin n] [--count n] [--ps n] [--hot n] [--every n]
//          [--ice] [--thirds n] [--from n] [--each n]
//   the module is the first argument that ends in .wasm; with no part named it reads the fits
//   --fit    what u_fit forms: the head, the errors of the thirds a shell and of the pairs, and the time it takes
//   --slab   the demo: two slabs side by side, one under law 5 and one under law 6: --count molecules, 600, --hot ps
//            at 500 K, 4, then --ps at --kelvin, 200 at 300; every --every ps, 10, the density of the middle half of
//            the slab's height, the energy and its parts, the temperature, and the steam beside the liquid: its
//            molecules and the push they give. --ice lays the ice's column in the melt's place, with no hot start,
//            and its density is by the rise of its cells
//   --cold   the ice at rest: its columns brought to 1 K at five sides, the energy inside and the density at the least
//   --wall   the least places of the law at an approach of 0.7 to 1.7 angstrom, --each of them an approach, 5, by a
//            descent over the other five numbers of a pair
//   --watch  a walk of the liquid at 300 and at 250 K and of the ice at 240 K, u_watch on frames of each, and the
//            --thirds triples, 300, out of --from candidates of those frames, 2,000, that take the most of the
//            doubt off, one after another by u_gain and u_enter. The frames go to <out>/frames.json
//   --read   a round: FILE is a map in map5u.json's form with the round's solves in it. The law that stands is read
//            on every row of FILE that it was not formed on: its miss a shell beside its own error, the mean miss
//            times what a molecule meets, and what the rows move of the watched frames' energy and push once they
//            join. It goes to s5u_runs/round.json, or to --out's folder, and gate5u.mjs reads it as U5
//   --wall and --watch write a places file, {"pairs": [[x 18], ...], "thirds": [[x 27], ...]}, bohr, O, H, H a
//   water, which S4l's run4l.mjs takes by --places. The two keep each other's list in one file.
//   --map    starts from a file of maps in map5u.json's form, in the place of the module's own maps
//   --out    the folder, s5u_runs/out where none is named. A part is written to <dir>/<part>.txt
// A round is: --watch and --wall, the solves, map5u.mjs's join, --read, map5u.mjs --lay and the build.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G5 from './grow5y.mjs';
import * as G from './grow5z.mjs';
import * as J from './grow5j.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5u.mjs';
import { olderMaps } from './scripts5j.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const { MELT, ICE_SIDE, rise, frameOf, unitsOf, shapeOf } = J, { column } = G;

// ---- an instance --------------------------------------------------------------------------------------------------
// a call is taken, or the program stops with the codes of the tiers that refuse
export function taken(m, ok, what) {
  const codes = ['u_reason', 'z_why', 'y_why', 'x_why', 'k_why', 'o_why'].map((f) => `${f} ${m.X[f]?.() ?? 'none'}`);
  L.need(ok, `${what} refused, ${codes.join(', ')}`);
}
// the fits that law k reads of the maps that stand: u_fit reads the bank that y_fit and z_fit have filled
export function fitted(m, k = 6) {
  for (const [f, w] of [['y_fit', 'pairs'], ['z_fit', 'thirds']]) {
    const n = S.older(m, w);
    taken(m, m.X[f](n, S.mapHash(m, w, n)) === 0, `${f}(${n})`);
  }
  if (k === 6) taken(m, m.X.u_fit() === 0, 'u_fit()');
  return m;
}
export function lay(m, k, off = 0) {
  m.X.m_boot();
  taken(m, m.X.u_law(k, off, C.hashAt(m, S.REC(k), S.REC_BYTES)) === 0, `u_law(${k}, ${off})`);
  return m;
}
// a new instance with law k laid: laws 0 to 4 on the third water's maps, laws 5 and 6 on the maps given or the
// module's own
let older = null;
export function start(mod, k = 6, off = 0, map = null) {
  const m = S.fresh(mod), its = k < 5 ? (older ??= olderMaps()) : map;
  m.X.m_boot(); m.X.k_reset();
  C.fitted(m);
  if (its) S.layMaps(m, its);
  return lay(fitted(m, k), k, off);
}
export const opened = (mod, map = null) => start(mod, 6, 0, map);
// the clocks of the walks here: a near look each 5 fs and a whole one each 10. Law 5 steps by its own step. A melt
// hits harder: in ice laid as a crystal and heated at 500 K a step of 5 fs sends two waters through their wall. Half
// the clock sends none
export const CLOCK = { tau: 0.005, m: 2, j: 1 }, HOT = { tau: 0.0025, m: 2, j: 1 }, TAU = 0.05;
export function clocked(m, { tau, m: n, j } = CLOCK) {
  taken(m, m.X.o_beat(tau, n, j) === 0, `o_beat(${tau}, ${n}, ${j})`);
  return m;
}
// ps in a bath at kelvin by whole beats of the clock, which stands from there on
export function bathed(m, kelvin, ps, clock = kelvin > 350.0 ? HOT : CLOCK) {
  const { tau, m: n } = clock;
  if (m.X.l_now() === 6) clocked(m, clock);
  m.X.m_set_bath(1, kelvin, TAU); m.X.k_hold(1);
  taken(m, m.X.k_steps(n * Math.max(1, Math.round(ps / (n * tau)))) === 0, 'k_steps');
  return m;
}
// a pass at the places that stand, with no step
export function passAt(m) {
  const { dt } = L.bankRecord(m.d, m.X.l_now());
  taken(m, m.X.o_beat(dt, 1, 1) === 0, 'o_beat');
  return m;
}
// the clouds' own energy, kJ/mol a molecule, that a pass's energy leaves out: the waves hold it under law 6
export const own = (m) => (m.X.l_now() === 6 ? 0.0 : J.own(m));

// ---- the law on a few waters --------------------------------------------------------------------------------------
// what the host reads of a law that stands: the head, the form, the small cloud, and what is left of the far pull
export function lawOf(m) {
  const head = S.headOf(m), { q, bend, arm, cos, seat, c6 } = head, mean3 = (bend[0] + bend[1] + bend[2]) / 3.0;
  const mu = 2.0 * q * ((arm * cos) - seat);
  return { head, C: S.squaresOf(m), rs: head.rs, damp: head.damp, c6: c6 - (2.0 * mean3 * mu * mu),
    c9: 0.75 * mean3 * (c6 - (2.0 * mean3 * mu * mu)),
    wall: [0, 1, 2].map((k) => [m.X.x_const(2 * k), m.X.x_const((2 * k) + 1)]) };
}
const apart = (c, a, b) => Math.hypot(...[0, 1, 2].map((x) => c[(3 * a) + x] - c[(3 * b) + x]));
// a lone pair but for its contacts' function, hartree: the walls, the pull, the charges and the two waters' answer.
// c is eighteen coordinates in bohr
export function bare(law) {
  return (c) => {
    const a = S.answerOf({ ...law, c9: 0.0 }, c);
    let e = ((a.charges + a.bend) + a.near) - (law.c6 / (apart(c, 0, 3) ** 6));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const [size, rate] = law.wall[(i > 0) + (j > 0)];
      e += size * Math.exp(-rate * apart(c, i, 3 + j));
    }
    return e;
  };
}
// a reading of each row of a list, laid past the fit's rows as many at a time as the map has room for
export function beside(m, which, list, read) {
  const n = S.rowsLaid(m, which), room = S.room(which) - n;
  L.need(room > 0, `the map holds ${n} ${which} and has no room`);
  return list.map((_, i) => {
    if (i % room === 0) list.slice(i, i + room).forEach((p, j) => S.layRow(m, which, n + j, p));
    return read(n + (i % room));
  });
}
// the law's energies of lone pairs, hartree, and what it holds of triples past their pairs that second order is read
// against (B9), the near third and the bending's: the module's own readings of a row
export const pairsBy = (m, list) => beside(m, 'pairs', list, (i) => m.X.u_pair(i));
export const thirdsBy = (m, list) => beside(m, 'thirds', list, (i) => m.X.u_third(i));
// what three waters hold past their pairs, hartree, by the part: the near third, the bending's, the far pull's
export function partsOf(law, c) {
  const w = [0, 1, 2].map((i) => c.slice(9 * i, 9 * (i + 1))), all = S.answerOf(law, c);
  const two = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => S.answerOf(law, [...w[a], ...w[b]]));
  return Object.fromEntries(['near', 'bend', 'far'].map((k) => [k, two.reduce((s, t) => s - t[k], all[k])]));
}
// ---- readings -----------------------------------------------------------------------------------------------------
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const rms = (v) => Math.sqrt(mean(v.map((x) => x * x))), sci = (x, d = 1) => x.toExponential(d);
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
// the shells of a triple's middle side (B9), angstrom, and of a pair's oxygens
export const SHELLS = [0.0, 2.9, 3.2, 3.6, 4.0, 4.6, 5.6], PAIRS = [0.0, 2.75, 3.1, 3.6, 4.5, 6.0, 7.4];
const shellOf = (bounds, r) => bounds.findIndex((a, i) => r >= a && r < bounds[i + 1]);
export const middleOf = (c, A) => [[0, 3], [0, 6], [3, 6]].map(([a, b]) => apart(c, a, b) * A)
  .sort((a, b) => a - b)[1];

// ---- the fit ------------------------------------------------------------------------------------------------------
function readFit({ m, map }, say) {
  const { E, L: A } = unitsOf(m), h = S.headOf(m), t0 = cpu();
  fitted(m);
  const ms = 1000 * (cpu() - t0), law = lawOf(m);
  say(`the head: ${h.q.toFixed(6)} e a hydrogen, the arm ${h.arm.toFixed(4)} bohr, `
    + `${((Math.atan2(h.sin, h.cos) * 360.0) / Math.PI).toFixed(2)} degrees, the seat ${h.seat.toFixed(4)} bohr up, `
    + `the bending ${h.bend.map((x) => x.toFixed(3)).join(', ')} cubic bohr, C6 ${h.c6.toFixed(2)}, of it `
    + `${law.c6.toFixed(2)} no bending of the charges', C9 ${law.c9.toFixed(0)}, the small cloud ${h.rs} bohr, the `
    + `damping ${h.damp || 'none'}`);
  say(`u_fit takes ${ms.toFixed(0)} ms of processor over ${map.pairs.length} pairs and ${map.thirds.length} triples`);
  const off2 = pairsBy(m, map.pairs).map((e, i) => (e - S.wholeOf('pairs', map.pairs[i])) * E);
  const by2 = map.pairs.map((p) => shellOf(PAIRS, apart(p.c, 0, 3) * A));
  say('  the pairs, by the oxygens\' distance: how many, the law\'s miss at them, kJ/mol rms, the bound ones');
  PAIRS.slice(1).forEach((hi, s) => {
    const on = [...by2.keys()].filter((i) => by2[i] === s), low = on.filter((i) => map.pairs[i].solved < 0.0);
    if (low.length) {
      say(`    to ${hi.toFixed(2)}: ${String(on.length).padStart(4)}, ${rms(low.map((i) => off2[i])).toFixed(3)}`);
    }
  });
  const rows = missOf(m, map.thirds, E, A);
  say('  the triples, by the middle side: how many, their thirds, the law\'s miss, kJ/mol rms');
  SHELLS.slice(1).forEach((hi, s) => {
    const on = rows.filter((p) => p.shell === s);
    if (on.length) {
      say(`    to ${hi.toFixed(2)}: ${String(on.length).padStart(4)}, ${rms(on.map((p) => p.size)).toFixed(3)}, `
        + rms(on.map((p) => p.off)).toFixed(3));
    }
  });
}
// the law's thirds less the solved ones, kJ/mol, each with its shell
const missOf = (m, list, E, A) => thirdsBy(m, list).map((e, i) => {
  const whole = S.wholeOf('thirds', list[i]);
  return { off: (e - whole) * E, size: whole * E, shell: shellOf(SHELLS, middleOf(list[i].c, A)) };
});

// ---- the slab -----------------------------------------------------------------------------------------------------
const HEAVY = 18.015 * 1.66053907, MPA = 1660.53906717, KB = 0.00831446261815324;
// g/cm3 a molecule an angstrom^3; MPa a kJ/mol an angstrom^3; kJ/mol a kelvin
// The density of a slab's middle half, g/cm3: the oxygens whose heights stand in the middle half of the slab's. The
// slab's height is that from the twentieth part of the oxygens to the last twentieth, over nine tenths, so that a
// molecule of steam does not lengthen it.
export function middle({ r, side }) {
  const n = r.length / 9, z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort();
  const at = (t) => z[Math.round(t * (n - 1))], tall = (at(0.95) - at(0.05)) / 0.9, mid = 0.5 * (at(0.95) + at(0.05));
  return (z.filter((x) => Math.abs(x - mid) < 0.25 * tall).length * HEAVY) / (0.5 * tall * side * side);
}
// A crystal's density, g/cm3, by the rise of a cell: from the oxygens' mean height in the first cell of 120 that no
// end touches to that in the last. A window on heights cuts between a crystal's planes and reads it 1 to 3% too dense
export function cellOf({ r }, nz) {
  const cell = (j) => mean(Array.from({ length: 120 }, (_, i) => r[(9 * ((120 * j) + i)) + 2]));
  return (cell(nz - 2) - cell(1)) / Math.max(1, nz - 3);
}
export const crystal = (f, nz) => (120 * HEAVY) / (f.side * f.side * cellOf(f, nz));
// The molecules by the sets that oxygens under 3.5 angstrom join, the largest first: the liquid, and the steam
export function sets({ r, side }) {
  const n = r.length / 9, of = new Int32Array(n).fill(-1), out = [], near = Array.from({ length: n }, () => []);
  const image = (d) => d - (side * Math.round(d / side));
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
    const z = r[(9 * i) + 2] - r[(9 * j) + 2];
    if (Math.abs(z) >= 3.5) continue;
    if (Math.hypot(image(r[9 * i] - r[9 * j]), image(r[(9 * i) + 1] - r[(9 * j) + 1]), z) < 3.5) {
      near[i].push(j); near[j].push(i);
    }
  }
  for (let i = 0; i < n; i++) if (of[i] < 0) {
    const set = [i];
    of[i] = out.length;
    for (const a of set) for (const j of near[a]) if (of[j] < 0) { of[j] = of[i]; set.push(j); }
    out.push(set);
  }
  return out.sort((a, b) => b.length - a.length);
}
const HEAD = 10.0;   // the empty height that G.column leaves at each end, angstrom
// one slab: a process that sends a line for each part of the walk
function slab(mod, map, { k, count, kelvin, ps, hot, every, ice }, tell) {
  const m = start(mod, k, 0, map), { X } = m, nz = Math.round(count / 120), [side, up] = ice
    ? [ICE_SIDE, rise(ICE_SIDE)] : MELT, clock = k === 6 ? CLOCK : { tau: L.bankRecord(m.d, k).dt, m: 1, j: 1 };
  G.column(m, nz, side, up);
  if (k === 6) clocked(m);
  const n = X.m_n(), held = own(m), tall = (nz * up) + (2.0 * HEAD), READ = 0.05;
  if (!ice) bathed(m, 500.0, hot, clock);
  for (let q = 0; q < Math.round(ps / every); q++) {
    const at = [], t0 = cpu();
    for (let i = 0; i < Math.round(every / READ); i++) {
      bathed(m, kelvin, READ, clock);
      const f = frameOf(m), parts = k === 6 ? ['near', 'bend', 'far', 'charges'].map((w) => S.word(m, w)) : [];
      const [big, ...free] = i % 4 ? [null] : sets(f), z = big?.map((a) => f.r[(9 * a) + 2]).sort((a, b) => a - b);
      const room = big ? side * side * (tall - (z.at(-1) - z[0])) : 0.0;
      at.push({ rho: ice ? crystal(f, nz) : middle(f), e: (X.m_e_pot() / n) + held, temp: X.m_temp(), parts,
        steam: big && [free.reduce((s, x) => s + x.length, 0), (free.length / room) * KB * kelvin * MPA] });
    }
    const steam = at.map((x) => x.steam).filter(Boolean);
    tell({ k, ps: (q + 1) * every, n, seconds: (cpu() - t0) / every, least: G.nearest(frameOf(m)),
      ...Object.fromEntries(['rho', 'e', 'temp'].map((w) => [w, mean(at.map((x) => x[w]))])),
      parts: at[0].parts.map((_, c) => (mean(at.map((x) => x.parts[c])) * unitsOf(m).E) / n),
      steam: [0, 1].map((c) => mean(steam.map((x) => x[c]))) });
  }
}
async function readSlab(run, say) {
  const { count = 600, kelvin = 300.0, ps = 200.0, hot = 4.0, every = 10.0, ice } = run, rows = { 5: [], 6: [] };
  L.need(count % 120 === 0 && count >= 120 && count <= 1200, '--count takes 120 to 1,200 by 120');
  say(`two ${ice ? 'columns of ice' : 'slabs'} side by side: ${count} molecules, `
    + `${ice ? '' : `${hot} ps at 500 K, then `}${ps} ps at ${kelvin} K in a bath of `
    + `${TAU} ps; every ${every} ps the means over them, a line a law`);
  say(`  law     ps  ${ice ? 'by the cells' : 'middle half '} energy       T  steam: molecules, MPa  s a ps  near `
    + 'third, bending, far third, '
    + 'charges');
  say('                  g/cm3  kJ/mol       K                                kJ/mol a molecule');
  const one = (k) => new Promise((done, fail) => {
    const words = [k, count, kelvin, ps, hot, every, ice ? 1 : 0].join();
    const child = fork(me, [run.wasm, ...run.maps, '--one-slab', words]);
    child.on('message', (r) => {
      rows[k].push(r);
      const row = [[r.ps, 0, 5], [r.rho, 3, 11], [r.e, 2, 6], [r.temp, 1, 6], [r.steam[0], 1, 10], [r.steam[1], 2, 8],
        [r.seconds, 2, 6]].map(([x, d, w]) => x.toFixed(d).padStart(w)).join('  ');
      say(`    ${r.k}  ${row}  ${r.parts.map((x) => x.toFixed(2)).join(', ')}`);
    });
    child.on('exit', (code) => (code ? fail(new Error(`the slab of law ${k} ended with ${code}`)) : done()));
  });
  await Promise.all([5, 6].map(one));
  for (const k of [5, 6]) {
    // the last two thirds are read, and their spread is the error
    const v = rows[k].slice(Math.floor(rows[k].length / 3)), of = (w) => v.map((r) => r[w]);
    const error = (x) => (x.length > 1 ? Math.sqrt(sum(x.map((y) => (y - mean(x)) ** 2)) / (x.length - 1) / x.length)
      : NaN);
    say(`  law ${k}: ${mean(of('rho')).toFixed(3)} ± ${error(of('rho')).toFixed(3)} g/cm3, `
      + `${mean(of('e')).toFixed(2)} ± ${error(of('e')).toFixed(2)} kJ/mol a molecule, over the last `
      + `${v.length} of ${rows[k].length} parts`);
  }
}

// ---- the ice at rest ----------------------------------------------------------------------------------------------
// A column of ice of nz cells at a side, RESTED ps in a bath at STILL K from the crystal as laid: its energy, and the
// height of a cell, from the oxygens' mean heights in the first and the last cell that no end touches
const STILL = 1.0, RESTED = 6.0, COLD = [21.7, 22.0, 22.3, 22.6, 22.9];
function atRest(mod, map, nz, side) {
  const m = G.column(start(mod, 6, 0, map), nz, side, rise(side)), { X } = m, n = X.m_n();
  bathed(m, STILL, 1.0, HOT); bathed(m, STILL, RESTED - 1.0);
  return { n, e: X.m_e_pot(), tall: cellOf(frameOf(m), nz) };
}
function readCold(run, say) {
  say(`the ice under law 6: columns of 2 and of 5 cells at ${COLD.length} sides, ${RESTED} ps in a bath at ${STILL} `
    + 'K; the energy inside is the difference of the two over their 360 molecules, and no free end is in it');
  const rows = COLD.map((side) => {
    const [two, five] = [2, 5].map((nz) => atRest(run.mod, run.map, nz, side)), { tall } = five;
    const r = { side, e: (five.e - two.e) / (five.n - two.n), rho: (120 * HEAVY) / (side * side * tall) };
    say(`  side ${side.toFixed(1)}: ${r.e.toFixed(2)} kJ/mol a molecule, a cell ${tall.toFixed(3)} angstrom tall, `
      + `${r.rho.toFixed(3)} g/cm3`);
    return r;
  });
  // the least of the parabola through the lowest side and the two beside it
  const at = rows.reduce((b, r, i) => (r.e < rows[b].e ? i : b), 0), mid = Math.min(Math.max(at, 1), rows.length - 2);
  const [a, b, c] = rows.slice(mid - 1, mid + 2), bend = (a.e + c.e) - (2.0 * b.e), x = (0.5 * (a.e - c.e)) / bend;
  const on = (w) => b[w] + (0.5 * x * (c[w] - a[w])), least = b.e - ((0.125 * ((a.e - c.e) ** 2)) / bend);
  say(`  the least is ${least.toFixed(2)} kJ/mol a molecule at the side ${on('side').toFixed(2)} angstrom, `
    + `${on('rho').toFixed(3)} g/cm3${at === mid ? '' : '; it stands at the end of the sides read'}`);
}

// ---- the wall -----------------------------------------------------------------------------------------------------
// The approach of a pair, angstrom: the least distance of two nuclei of the two waters, an oxygen pair's less 0.7.
export const APPROACHES = [0.7, 0.9, 1.1, 1.25, 1.4, 1.55, 1.7];
export function approachOf(c, A) {
  let d = Infinity;
  for (let i = 0; i < 3; i++) for (let j = 3; j < 6; j++) {
    d = Math.min(d, (apart(c, i, j) * A) - (i || j > 3 ? 0.0 : 0.7));
  }
  return d;
}
// The least places of the law at an approach that is held: 1,500 drawn ones, and a descent from the 20 lowest by ever
// smaller turns, ten tries a step. Each is { d, R, law, c }: angstrom, kJ/mol, bohr
export function wallAt(m, d, { draw = G5.draws(26), each = 5, from = 1500 } = {}) {
  const { E, L: A } = unitsOf(m), s = shapeOf(S.headOf(m)), over = (v, k) => v.map((x) => x / k);
  // a pair by a direction and a turn, its second water let in along the direction until the approach is d
  const place = ([to, turn]) => {
    const at = (R) => G5.pairOf(s, turn, to.map((x) => (x * R) / A));
    let lo = 9.0;
    while (lo > 0.5 && approachOf(at(lo - 0.1), A) > d) lo -= 0.1;
    let hi = lo;
    lo -= 0.1;
    for (let k = 0; k < 24; k++) { const x = 0.5 * (lo + hi); if (approachOf(at(x), A) > d) hi = x; else lo = x; }
    return { R: hi, c: at(hi) };
  };
  const read = (v) => pairsBy(m, v.map((p) => ({ k: 0, c: place(p).c }))).map((e) => e * E);
  const nudged = (p, w) => p.map((v) => {
    const t = v.map((x) => x + (w * ((2.0 * draw.u()) - 1.0)));
    return over(t, Math.hypot(...t));
  });
  const first = Array.from({ length: from }, () => [draw.unit(3), draw.unit(4)]), e = read(first);
  let best = e.map((x, i) => [x, first[i]]).sort((a, b) => a[0] - b[0]).slice(0, 20);
  for (let w = 0.3; w > 0.01; w *= 0.75) {
    const tries = best.flatMap(([, p]) => Array.from({ length: 10 }, () => nudged(p, w))), y = read(tries);
    best = best.map((was, i) => {
      const k = [...Array(10).keys()].reduce((a, b) => (y[(10 * i) + b] < y[(10 * i) + a] ? b : a));
      return y[(10 * i) + k] < was[0] ? [y[(10 * i) + k], tries[(10 * i) + k]] : was;
    });
  }
  const out = [];
  for (const [law, p] of best.sort((a, b) => a[0] - b[0])) {
    const { R, c } = place(p);
    if (out.every((x) => Math.abs(x.R - R) > 0.05 || Math.abs(x.law - law) > 5.0)) out.push({ d, R, law, c });
    if (out.length >= each) break;
  }
  return out;
}
// a places file, with one of its two lists replaced
function keep(file, which, list) {
  const was = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { pairs: [], thirds: [] };
  writeFileSync(file, `${JSON.stringify({ ...was, [which]: list })}\n`);
}
function readWall(run, say) {
  const draw = G5.draws(run.seed), out = [];
  say(`the law's least pairs at a held approach, seed ${run.seed}: the least distance of two nuclei of the two `
    + 'waters, an oxygen pair\'s less 0.7 angstrom');
  for (const d of APPROACHES) {
    const got = wallAt(run.m, d, { draw, each: run.each ?? 5 });
    out.push(...got);
    const told = got.map((p) => `${p.law.toFixed(1)} kJ/mol, the oxygens ${p.R.toFixed(2)} apart`);
    say(`  ${d.toFixed(2)}: ${told.join('; ')}`);
  }
  keep(run.wall, 'pairs', out.map((p) => p.c));
  say(`  ${out.length} pairs are in ${basename(run.wall)}`);
}

// ---- the watch ----------------------------------------------------------------------------------------------------
// the walks whose frames are watched: a name, the kelvin, the ps before the frames, and whether it is the ice's
const WALKS = [['the liquid at 300 K', 300.0, 6.0, false], ['the liquid at 250 K', 250.0, 8.0, false],
  ['the ice at 240 K', 240.0, 4.0, true]], FRAMES = 4, BETWEEN = 1.0;
function readWatch(run, say) {
  const { m, seed } = run, { X } = m, { L: A } = unitsOf(m), s = shapeOf(S.headOf(m)), draw = G5.draws(seed);
  const count = run.count ?? 600, frames = [], n = S.rowsLaid(m, 'thirds');
  say(`the watch, seed ${seed}: ${count} molecules a walk, ${FRAMES} frames ${BETWEEN} ps apart`);
  for (const [name, kelvin, wait, ice] of WALKS) {
    clocked(G.column(m, count / 120, ...(ice ? [ICE_SIDE, rise(ICE_SIDE)] : MELT)));
    if (!ice) bathed(m, 500.0, 3.0);
    bathed(m, kelvin, wait);
    const read = [];
    for (let q = 0; q < FRAMES; q++) {
      if (q) bathed(m, kelvin, BETWEEN);
      const f = frameOf(m);
      read.push([X.m_e_pot() / X.m_n(), middle(f)]);
      taken(m, X.u_watch() >= 0, 'u_watch()');
      frames.push({ ice, kelvin, side: f.side, r: Array.from(f.r) });
    }
    say(`  ${name}: ${mean(read.map((x) => x[0])).toFixed(2)} kJ/mol a molecule, `
      + `${mean(read.map((x) => x[1])).toFixed(3)} g/cm3; the doubt so far ${X.u_doubt(0).toFixed(3)} kJ/mol and `
      + `${X.u_doubt(1).toFixed(1)} MPa`);
  }
  writeFileSync(join(run.dir, 'frames.json'), `${JSON.stringify(frames)}\n`);
  // the candidates, a shell in turn, stand past the map's rows
  const most = Math.min(run.from ?? 2000, S.room('thirds') - n), want = Math.min(run.thirds ?? 300, most), list = [];
  for (let q = 0; q < most; q++) {
    const i = q % (SHELLS.length - 1), { c } = G.tripleOf(frames[q % frames.length], Math.max(0.1, SHELLS[i]),
      SHELLS[i + 1], draw, s, A);
    list.push({ at: n + q, c, k: 0 });
    S.layRow(m, 'thirds', n + q, { k: 0, c });
  }
  const from = [X.u_doubt(0), X.u_doubt(1)], picks = [];
  // What a third takes off falls as others are entered. So the largest reading is read again, and it is taken where
  // it still stands over the next one's
  const line = list.map((p) => ({ ...p, gain: X.u_gain(p.at) })).sort((a, b) => b.gain - a.gain);
  while (picks.length < want && line.length) {
    const p = line.shift();
    p.gain = X.u_gain(p.at);
    if (line.length && p.gain < line[0].gain) {
      let lo = 0, hi = line.length;
      while (lo < hi) { const x = (lo + hi) >> 1; if (line[x].gain > p.gain) lo = x + 1; else hi = x; }
      line.splice(lo, 0, p);
      continue;
    }
    taken(m, X.u_enter(p.at) === 0, `u_enter(${p.at})`);
    picks.push(p.c);
  }
  const shells = SHELLS.slice(1).map((_, i) => picks.filter((c) => shellOf(SHELLS, middleOf(c, A)) === i).length);
  say(`  ${picks.length} of ${most} candidates take the doubt from ${from[0].toFixed(3)} kJ/mol and `
    + `${from[1].toFixed(1)} MPa to ${X.u_doubt(0).toFixed(3)} and ${X.u_doubt(1).toFixed(1)}; by shell `
    + `${shells.join(', ')}`);
  keep(run.watch, 'thirds', picks);
  say(`  they are in ${basename(run.watch)}`);
}

// ---- a round's solves ---------------------------------------------------------------------------------------------
// what a molecule meets: the pairs and the triples of each shell, a molecule, over some frames
function met(frames) {
  const pairs = PAIRS.slice(1).map(() => 0.0), thirds = SHELLS.slice(1).map(() => 0.0), under = SHELLS.at(-1);
  let count = 0;
  for (const { r, side } of frames) {
    const n = r.length / 9, near = Array.from({ length: n }, () => []);
    const image = (d) => d - (side * Math.round(d / side));
    count += n;
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      const v = [image(r[9 * j] - r[9 * i]), image(r[(9 * j) + 1] - r[(9 * i) + 1]), r[(9 * j) + 2] - r[(9 * i) + 2]];
      const R = Math.hypot(...v);
      if (R < PAIRS.at(-1)) pairs[shellOf(PAIRS, R)]++;
      if (R < under) { near[i].push({ v, R }); near[j].push({ v: v.map((x) => -x), R }); }
    }
    // a triple is met once, at the water between its two shorter sides
    for (const l of near) for (let a = 0; a < l.length; a++) for (let b = 0; b < a; b++) {
      const c = Math.hypot(...[0, 1, 2].map((x) => l[a].v[x] - l[b].v[x])), R = Math.max(l[a].R, l[b].R);
      if (c > R) thirds[shellOf(SHELLS, R)]++;
    }
  }
  return { pairs: pairs.map((x) => x / count), thirds: thirds.map((x) => x / count) };
}
// The near third of a frame a molecule, kJ/mol, and its push, MPa: the frame laid in a column of its own count and
// side, and spread by 0.4% each way, each water whole.
function nearOf(m, { r, side, ice }) {
  const n = r.length / 9, { E } = unitsOf(m);
  G.column(m, n / 120, side, ice ? rise(side) : MELT[1]);
  const at = (s) => {
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) for (let a = 0; a < 3; a++) {
      const by = c === 2 ? s * r[(9 * i) + 2] : 0.0;
      m.d.setFloat64(S.R5 + (72 * i) + (24 * a) + (8 * c), r[(9 * i) + (3 * a) + c] + by, true);
    }
    return (S.word(passAt(m), 'near') * E) / n;
  };
  const [lo, hi] = [at(-0.004), at(0.004)], rho = middle({ r, side }) / HEAVY;
  return [at(0.0), -((hi - lo) / 0.008) * rho * MPA];
}
function readRound(run, say) {
  const { m, map, mod } = run, { E, L: A } = unitsOf(m), next = S.readMaps(run.read), key = (p) => p.c.join();
  const has = Object.fromEntries(['pairs', 'thirds'].map((w) => [w, new Set(map[w].map(key))]));
  const [two, three] = ['pairs', 'thirds'].map((w) => next[w].filter((p) => !has[w].has(key(p))));
  L.need(three.length, `${run.read} holds no triple that the law was not formed on`);
  const file = join(run.dir, 'frames.json');
  L.need(existsSync(file), `${file} is absent: --watch keeps the frames`);
  const frames = JSON.parse(readFileSync(file, 'utf8'));
  const meets = met(frames.filter((f) => !f.ice && f.kelvin === 300.0));
  // the law's own error of a shell: the root mean square of its rows, each left out, as the fit keeps it
  const errors = SHELLS.slice(1).map((_, s) => m.X.u_const(41 + s) * E), shells = [];
  const off3 = missOf(m, three, E, A);
  say(`a round: ${three.length} triples and ${two.length} pairs solved after the law was formed on `
    + `${map.thirds.length} and ${map.pairs.length}`);
  say('  the thirds, by the middle side: how many, the miss, the shell\'s own error, the mean miss, kJ/mol; what a '
    + 'molecule meets');
  SHELLS.slice(1).forEach((hi, s) => {
    const off = off3.filter((p) => p.shell === s).map((p) => p.off);
    if (!off.length) return;
    const line = { to: hi, count: off.length, miss: rms(off), error: errors[s], mean: mean(off),
      meets: meets.thirds[s] };
    shells.push(line);
    say(`    to ${hi.toFixed(2)}: ${String(off.length).padStart(4)}, ${line.miss.toFixed(3)}, `
      + `${line.error.toFixed(3)}, ${line.mean.toFixed(3)}; ${line.meets.toFixed(2)}`);
  });
  const energy = sum(shells.map((s) => s.mean * s.meets));
  const off2 = two.length ? pairsBy(m, two).map((e, i) => (e - S.wholeOf('pairs', two[i])) * E) : [];
  PAIRS.slice(1).forEach((hi, s) => {
    const on = off2.filter((_, i) => shellOf(PAIRS, apart(two[i].c, 0, 3) * A) === s);
    if (on.length) {
      const [size, bias] = [rms(on), mean(on)].map((x) => x.toFixed(3));
      say(`  pairs to ${hi.toFixed(2)}: ${on.length}, within ${size}, ${bias} in the mean; `
        + `a molecule meets ${meets.pairs[s].toFixed(2)}`);
    }
  });
  // the triples join, and the same frames are read under the law that has them
  const joined = opened(mod, { ...map, thirds: next.thirds, head: map.head }), wet = frames.filter((f) => !f.ice);
  const moved = wet.map((f) => {
    const [a, b] = [m, joined].map((x) => nearOf(x, f));
    return [a[0] - b[0], a[1] - b[1]];
  });
  const [byRows, push] = [0, 1].map((c) => mean(moved.map((x) => x[c])));
  say(`  the mean miss times what a molecule meets is ${energy.toFixed(3)} kJ/mol; once the triples join, the near `
    + `third of the ${wet.length} liquid frames moves by ${(-byRows).toFixed(3)} kJ/mol a molecule and its push by `
    + `${(-push).toFixed(1)} MPa`);
  const round = { module: basename(run.wasm), formed: [map.pairs.length, map.thirds.length], thirds: three.length,
    pairs: two.length, shells, energy, moved: byRows, push };
  writeFileSync(join(run.kept, 'round.json'), `${JSON.stringify(round)}\n`);
  say(`  U5's lines are in ${basename(run.kept)}/round.json`);
}

// ---- the program --------------------------------------------------------------------------------------------------
async function main(args) {
  const VALUED = ['--map', '--out', '--seed', '--workers', '--kelvin', '--count', '--ps', '--hot', '--every',
    '--thirds', '--from', '--each', '--wall', '--watch', '--read', '--one-slab'];
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or);
  const number = (f, or) => (args.includes(f) ? Number(after(f)) : or);
  const wasm = resolve(args.find((a, i) => a.endsWith('.wasm') && !VALUED.includes(args[i - 1]))
    ?? join(here, 'kernel_s5u.wasm'));
  L.need(existsSync(wasm), `${wasm} is absent: build_s5u.sh builds it`);
  const mod = new WebAssembly.Module(readFileSync(wasm));
  const file = args.includes('--map') ? resolve(after('--map')) : null;
  const map = file ? S.readMaps(file) : null;
  if (args.includes('--one-slab')) {
    const [k, count, kelvin, ps, hot, every, ice] = after('--one-slab').split(',').map(Number);
    slab(mod, map, { k, count, kelvin, ps, hot, every, ice }, (r) => process.send(r));
    process.disconnect();
    return;
  }
  const PARTS = { fit: readFit, slab: readSlab, cold: readCold, wall: readWall, watch: readWatch, read: readRound };
  const named = Object.keys(PARTS).filter((p) => args.includes(`--${p}`)), parts = named.length ? named : ['fit'];
  const run = { wasm, mod, maps: file ? ['--map', file] : [], ice: args.includes('--ice'), seed: number('--seed', 26),
    workers: number('--workers', Math.min(2, availableParallelism())),
    dir: resolve(after('--out', join(here, 's5u_runs', 'out'))),
    kept: resolve(after('--out', join(here, 's5u_runs'))) };
  for (const f of ['kelvin', 'count', 'ps', 'hot', 'every', 'thirds', 'from', 'each']) run[f] = number(`--${f}`);
  for (const p of ['wall', 'watch', 'read']) {
    if (!parts.includes(p)) continue;
    L.need(after(`--${p}`) && !after(`--${p}`).startsWith('--'), `--${p} takes a file`);
    run[p] = resolve(after(`--${p}`));
  }
  if (parts.some((p) => p !== 'slab')) {
    run.m = opened(mod, map);
    run.map = map ?? S.mapsOf(run.m);
  }
  mkdirSync(run.dir, { recursive: true });
  for (const p of parts) {
    const out = [];
    await PARTS[p](run, (s) => { out.push(s); console.log(s); });
    writeFileSync(join(run.dir, `${p}.txt`), `${out.join('\n')}\n`);
  }
}
if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`grow5u: ${e.message ?? e}`); process.exit(1); });
}
