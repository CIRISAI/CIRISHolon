// The hosts of the fine law (briefs/FINE.md, B13): an instance under law 7, its clock, its readings of few waters,
// its demo, and the words that this file shares with gate5s.mjs, row5s.mjs and step_time5s.mjs.
// usage: node grow5s.mjs [kernel_s5s.wasm] [--slab] [--cold] [--wall FILE] [--law k] [--kelvin n] [--count n]
//          [--ps n] [--hot n] [--every n] [--ice] [--frames FILE] [--each n] [--seed n] [--out dir]
//   the module is the first argument that ends in .wasm; with no part named it says the law and its clock
//   --slab   the demo: two slabs side by side, one under law 6 and one under law 7: --count molecules, 600, --hot ps
//            at 500 K, 4, the clock that o_pick picks on the melt, then --ps at --kelvin, 200 at 300. A line every
//            --every ps, 10: the density of the middle half of the slab's height, the energy and its parts, the
//            temperature. --law names one of the two alone; --ice lays the ice's column in the melt's place, with no
//            hot start; --frames keeps each line's last frame of law 7, for a draw of twins
//   --cold   the ice at rest under law 7: its columns brought to 1 K at five sides, the energy inside and the density
//            at the least
//   --wall   the least places of law 7 at an approach of 0.7 to 1.7 angstrom, --each of them an approach, 5, by a
//            descent over the other five numbers of a pair. The places go to FILE
// What is printed is written to <out>/<part>.txt too, s5s_runs/out where no folder is named. A picosecond of 600
// molecules is some 7 s of a processor under law 7: --slab --ps 2 --every 1 is a small run.
import { fork } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G5 from './grow5y.mjs';
import * as G from './grow5z.mjs';
import * as L from './law5l.mjs';
import * as K from './look5o.mjs';
import * as S from './scripts5s.mjs';
import * as U from './grow5u.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const { MELT, ICE_SIDE, rise, frameOf, unitsOf, shapeOf, column, middle, cellOf, crystal, sets, middleOf,
  approachOf, APPROACHES, HOT, TAU } = U;

// ---- an instance --------------------------------------------------------------------------------------------------
// a call is taken, or the program stops with the codes of the tiers that refuse
export function taken(m, ok, what) {
  const codes = ['s_reason', 'u_reason', 'z_why', 'l_why', 'k_why', 'o_why'].map((f) => `${f} ${m.X[f]?.()
    ?? 'none'}`);
  L.need(ok, `${what} refused, ${codes.join(', ')}`);
}
// law 7 laid of the numbers that stand, or an earlier law of its own fits
export function lay(m, k = 7, off = 0) {
  m.law = k;
  if (k < 7) return U.lay(m, k, off);
  m.X.m_boot();
  taken(m, m.X.s_law(7, off, m.X.s_hash()) === 0, `s_law(7, ${off})`);
  return m;
}
export function start(mod, k = 7, off = 0) {
  if (k < 7) return Object.assign(U.start(mod, k, off), { law: k });
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  return lay(m, 7, off);
}
export const opened = (mod) => start(mod, 7);
export function clocked(m, { tau, m: n, j }) {
  taken(m, m.X.o_beat(tau, n, j) === 0, `o_beat(${tau}, ${n}, ${j})`);
  return m;
}
// ps in a bath at kelvin by whole beats of a clock. Half the melt's clock stands where none has been picked, and on
// the way at 500 K
export function bathed(m, kelvin, ps, clock = (kelvin > 350.0 ? HOT : m.clock ?? HOT)) {
  const { tau, m: n } = clock;
  clocked(m, clock);
  m.X.m_set_bath(1, kelvin, TAU); m.X.k_hold(1);
  taken(m, m.X.k_steps(n * Math.max(1, Math.round(ps / (n * tau)))) === 0, 'k_steps');
  return m;
}
// Law 7's clock takes the step that o_pick sets and looks whole at each. The pick reads noise alone, and its beat of
// two steps of 5 fs stands under every bar of it. There the far look's kick feeds the fastest turnings, and a free
// walk gains 5 to 9 J/mol a molecule a ps, where whole looks gain 0.4 (S5S_RESULTS.md)
export const everyLook = ({ tau, e }) => ({ tau, m: 1, j: 1, beat: tau, e });
// The clock of the law on the liquid that stands: a quarter of a picosecond free, 400 looks 1.25 fs apart, and the
// pick, under law 7 with every look whole. It stays with the instance, and bathed walks by it
export function picked(m) {
  const { X } = m;
  clocked(m, HOT); K.free(m);
  X.o_beats(Math.round(0.25 / (HOT.m * HOT.tau)));
  K.looked(m, 400);
  K.need(m, X.o_pick() >= 0, 'o_pick');
  m.clock = m.law === 7 ? everyLook(K.picked(m)) : K.picked(m);
  return clocked(m, m.clock);
}
export const passAt = (m) => U.passAt(m);
// the clouds' own energy: the waves hold it under laws 6 and 7
export const own = () => 0.0;

// ---- the law on a few waters --------------------------------------------------------------------------------------
export const { lawOf, partsOf } = S;
// a reading of each row of a list of places, bohr, laid in the forming's room as many at a time as it holds
function roomed(m, list, read) {
  const at = m.X.s_room(), room = 2048;
  return list.map(({ c }, i) => {
    if (i % room === 0) list.slice(i, i + room).forEach((p, j) => {
      m.u8.fill(0, at + (256 * j), at + (256 * (j + 1)));
      p.c.forEach((x, k) => m.d.setFloat64(at + (256 * j) + (8 * k), x, true));
    });
    return c ? read(i % room) : NaN;
  });
}
// law 7's energies of lone pairs, hartree, and what it holds of triples past their pairs that a triple's line is read
// against (B7), the near third and the bending's: the module's own readings of a row, of { c } each
export const pairsBy = (m, list) => roomed(m, list, (i) => m.X.s_two(i));
export const thirdsBy = (m, list) => roomed(m, list, (i) => m.X.s_three(i));

// ---- readings -----------------------------------------------------------------------------------------------------
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
const HEAVY = 18.015 * 1.66053907;   // g/cm3, a molecule an angstrom^3
function readLaw({ m, wasm }, say) {
  const { head, c6, rows, digest } = lawOf(m);
  say(`${basename(wasm)}, law 7 of ${rows} rows, digest 0x${digest.toString(16).padStart(16, '0')}: `
    + `${head.q.toFixed(6)} e a hydrogen, the seat ${head.seat.toFixed(4)} bohr up, C6 `
    + `${head.c6.toFixed(2)} and ${c6.toFixed(2)} less the bending's, `
    + `C9 ${head.c9.toFixed(0)} damped at ${head.damp} a bohr`);
  column(m, 5, ...MELT);
  bathed(m, 500.0, 1.0); bathed(m, 300.0, 1.0);
  say(`  on 600 molecules at 300 K its clock is ${K.clockText(picked(m).clock)}`);
}

// ---- the slab -----------------------------------------------------------------------------------------------------
const PARTS4 = ['near', 'bend', 'far', 'charges'];
// one slab: a process that sends a line for each part of the walk
function slab(mod, { k, count, kelvin, ps, hot, every, ice }, tell) {
  const m = start(mod, k), { X } = m, [side, up] = ice ? [ICE_SIDE, rise(ICE_SIDE)] : MELT, READ = 0.05;
  const nz = Math.round(count / 120), dense = ice ? (f) => crystal(f, nz) : middle;
  column(m, nz, side, up);
  if (ice) bathed(m, kelvin, 1.0, HOT); else { bathed(m, 500.0, hot); bathed(m, Math.min(kelvin, 350.0), 1.0, HOT); }
  picked(m);
  tell({ k, clock: K.clockText(m.clock) });
  const n = X.m_n(), { E } = unitsOf(m), beat = m.clock.beat, step = Math.max(beat, READ);
  for (let q = 0; q < Math.round(ps / every); q++) {
    const at = [], t0 = cpu();
    for (let i = 0; i < Math.round(every / step); i++) {
      bathed(m, kelvin, step, m.clock);
      at.push([dense(frameOf(m)), X.m_e_pot() / n, X.m_temp(), ...PARTS4.map((w) => (S.word(m, w) * E) / n)]);
    }
    const [rho, e, temp, ...parts] = at[0].map((_, c) => mean(at.map((x) => x[c]))), f = frameOf(m);
    tell({ k, ps: (q + 1) * every, seconds: (cpu() - t0) / every, rho, e, temp, parts, least: G.nearest(f),
      frame: k === 7 ? { kelvin, side: f.side, r: Array.from(f.r) } : null });
  }
}
async function readSlab(run, say) {
  const { count = 600, kelvin = 300.0, ps = 200.0, hot = 4.0, every = 10.0, ice, law } = run;
  const laws = law ? [law] : [6, 7], rows = Object.fromEntries(laws.map((k) => [k, []])), frames = [];
  L.need(count % 120 === 0 && count >= 120 && count <= 1200, '--count takes 120 to 1,200 by 120');
  L.need(ps >= every, `--ps ${ps} is under --every ${every}`);
  say(`${laws.length > 1 ? 'two slabs side by side' : 'a slab'}${ice ? ' of ice' : ''}: ${count} molecules, `
    + `${ice ? '' : `${hot} ps at 500 K, then `}${ps} ps at ${kelvin} K in a bath of ${TAU} ps; every ${every} ps `
    + 'the means over them, a line a law');
  say(`  law     ps  ${ice ? 'by the cells' : 'middle half '} energy       T  s a ps  near third, bending, far third, `
    + 'charges');
  say('                  g/cm3  kJ/mol       K          kJ/mol a molecule');
  await Promise.all(laws.map((k) => new Promise((done, fail) => {
    const child = fork(me, [run.wasm, '--one-slab', [k, count, kelvin, ps, hot, every, ice ? 1 : 0].join()]);
    child.on('message', (r) => {
      if (r.clock) { say(`    ${k}  o_pick sets ${r.clock}`); return; }
      if (r.frame) frames.push(r.frame);
      rows[k].push(r);
      const row = [[r.ps, every % 1 ? 2 : 0, 5], [r.rho, 3, 11], [r.e, 2, 6], [r.temp, 1, 6], [r.seconds, 2, 6]]
        .map(([x, d, w]) => x.toFixed(d).padStart(w)).join('  ');
      say(`    ${k}  ${row}  ${r.parts.map((x) => x.toFixed(2)).join(', ')}`);
    });
    child.on('exit', (code) => (code ? fail(new Error(`the slab of law ${k} ended with ${code}`)) : done()));
  })));
  for (const k of laws) {
    // the last two thirds are read, in six groups of lines at the most, and the groups' spread is the error
    const v = rows[k].slice(Math.floor(rows[k].length / 3)), wide = Math.max(1, Math.floor(v.length / 6));
    const read = (w) => {
      const g = [];
      for (let i = 0; i + wide <= v.length; i += wide) g.push(mean(v.slice(i, i + wide).map((r) => r[w])));
      const at = mean(v.map((r) => r[w])), off = sum(g.map((x) => (x - mean(g)) ** 2));
      return [at, g.length > 1 ? Math.sqrt(off / (g.length - 1) / g.length) : NaN];
    };
    const [rho, e] = ['rho', 'e'].map(read);
    say(`  law ${k}: ${rho[0].toFixed(3)} ± ${rho[1].toFixed(3)} g/cm3, ${e[0].toFixed(2)} ± ${e[1].toFixed(2)} `
      + `kJ/mol a molecule, over the last ${v.length} of ${rows[k].length} lines`);
  }
  if (run.frames) {
    writeFileSync(run.frames, `${JSON.stringify(frames)}\n`);
    say(`  ${frames.length} frames of law 7 are in ${basename(run.frames)}`);
  }
}

// ---- the ice at rest ----------------------------------------------------------------------------------------------
// A column of ice of nz cells at a side, RESTED ps in a bath at STILL K from the crystal as laid: its energy, and the
// height of a cell, from the oxygens' mean heights in the first and the last cell that no end touches. A column at
// the least of these sides loses 1e-4 kJ/mol a molecule beside four copies of itself in a box of twice the side
const STILL = 1.0, RESTED = 6.0, COLD = [21.3, 21.6, 21.9, 22.2, 22.5];
function atRest(mod, nz, side) {
  const m = column(opened(mod), nz, side, rise(side)), n = m.X.m_n();
  bathed(m, STILL, RESTED, HOT);
  return { n, e: m.X.m_e_pot(), tall: cellOf(frameOf(m), nz) };
}
function readCold({ mod }, say) {
  say(`the ice under law 7: columns of 2 and of 5 cells at ${COLD.length} sides, ${RESTED} ps in a bath at ${STILL} `
    + 'K; the energy inside is the difference of the two over their 360 molecules, and no free end is in it');
  const rows = COLD.map((side) => {
    const [two, five] = [2, 5].map((nz) => atRest(mod, nz, side)), { tall } = five;
    const r = { side, e: (five.e - two.e) / (five.n - two.n), rho: (120 * HEAVY) / (side * side * tall) };
    say(`  side ${side.toFixed(1)}: ${r.e.toFixed(2)} kJ/mol a molecule, a cell ${tall.toFixed(3)} angstrom tall, `
      + `${r.rho.toFixed(3)} g/cm3`);
    return r;
  });
  // the least of the parabola through the lowest side and the two beside it
  const at = rows.reduce((b, r, i) => (r.e < rows[b].e ? i : b), 0), mid = Math.min(Math.max(at, 1), rows.length - 2);
  const [a, b, c] = rows.slice(mid - 1, mid + 2), bend = (a.e + c.e) - (2.0 * b.e), x = (0.5 * (a.e - c.e)) / bend;
  const on = (w) => b[w] + (0.5 * x * (c[w] - a[w])), least = b.e - ((0.125 * ((a.e - c.e) ** 2)) / bend);
  say(at === mid ? `  the least is ${least.toFixed(2)} kJ/mol a molecule at the side ${on('side').toFixed(2)} `
    + `angstrom, ${on('rho').toFixed(3)} g/cm3`
    : `  the least stands at the end of the sides read, ${rows[at].side.toFixed(1)}: ${rows[at].e.toFixed(2)} kJ/mol `
      + `a molecule, ${rows[at].rho.toFixed(3)} g/cm3`);
}

// ---- the wall -----------------------------------------------------------------------------------------------------
// The least places of law 7 at an approach that is held, as grow5u.mjs has them of law 6: `from` drawn ones, and a
// descent from the 20 lowest by ever smaller turns, ten tries a step. Each is { d, R, law, c }: angstrom, kJ/mol and
// bohr
export function wallAt(m, d, { draw = G5.draws(26), each = 5, from = 1500 } = {}) {
  const { E, L: A } = unitsOf(m), s = shapeOf(S.recordOf(m).head), over = (v, k) => v.map((x) => x / k);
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
  const read = (v) => pairsBy(m, v.map(place)).map((e) => e * E);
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
function readWall({ m, seed, each = 5, wall }, say) {
  const draw = G5.draws(seed), out = [];
  say(`law 7's least pairs at a held approach, seed ${seed}: the least distance of two nuclei of the two waters, an `
    + 'oxygen pair\'s less 0.7 angstrom');
  for (const d of APPROACHES) {
    const got = wallAt(m, d, { draw, each });
    out.push(...got);
    const told = got.map((p) => `${p.law.toFixed(1)} kJ/mol, the oxygens ${p.R.toFixed(2)} apart`);
    say(`  ${d.toFixed(2)}: ${told.join('; ')}`);
  }
  writeFileSync(wall, `${JSON.stringify({ pairs: out.map((p) => p.c), thirds: [] })}\n`);
  say(`  ${out.length} pairs are in ${basename(wall)}`);
}

// ---- the program --------------------------------------------------------------------------------------------------
async function main(args) {
  const VALUED = ['--out', '--seed', '--kelvin', '--count', '--ps', '--hot', '--every', '--each', '--wall', '--law',
    '--frames', '--one-slab'], after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or);
  const wasm = resolve(args.find((a, i) => a.endsWith('.wasm') && !VALUED.includes(args[i - 1]))
    ?? join(here, 'kernel_s5s.wasm'));
  L.need(existsSync(wasm), `${wasm} is absent: build_s5s.sh builds it`);
  const mod = new WebAssembly.Module(readFileSync(wasm));
  if (args.includes('--one-slab')) {
    const [k, count, kelvin, ps, hot, every, ice] = after('--one-slab').split(',').map(Number);
    slab(mod, { k, count, kelvin, ps, hot, every, ice }, (r) => process.send(r));
    process.disconnect();
    return;
  }
  const PARTS = { say: readLaw, slab: readSlab, cold: readCold, wall: readWall };
  const named = Object.keys(PARTS).filter((p) => args.includes(`--${p}`)), parts = named.length ? named : ['say'];
  const run = { wasm, mod, ice: args.includes('--ice'), seed: Number(after('--seed', 31)),
    dir: resolve(after('--out', join(here, 's5s_runs', 'out'))), frames: after('--frames')
      && resolve(after('--frames')) };
  for (const f of ['kelvin', 'count', 'ps', 'hot', 'every', 'each', 'law']) {
    if (args.includes(`--${f}`)) run[f] = Number(after(`--${f}`));
  }
  if (parts.includes('wall')) {
    L.need(after('--wall') && !after('--wall').startsWith('--'), '--wall takes a file');
    run.wall = resolve(after('--wall'));
  }
  if (parts.some((p) => p === 'say' || p === 'wall')) run.m = opened(mod);
  mkdirSync(run.dir, { recursive: true });
  for (const p of parts) {
    const out = [];
    await PARTS[p](run, (s) => { out.push(s); console.log(s); });
    writeFileSync(join(run.dir, `${p}.txt`), `${out.join('\n')}\n`);
  }
}
if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`grow5s: ${e.message ?? e}`); process.exit(1); });
}
