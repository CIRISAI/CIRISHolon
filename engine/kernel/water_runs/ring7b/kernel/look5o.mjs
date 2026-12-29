// The third look is the clock: the demo of briefs/LOOKS.md (B9), and the words that it shares with gate5o.mjs and
// step_time5o.mjs.
// usage: node look5o.mjs [kernel_s5o.wasm] [--law k] [--kelvin n] [--count n] [--ps n] [--bath] [--walks n]
//          [--forks n] [--heat]
//   the module is the first argument that ends in .wasm
//   --law    the law laid, 0 to 4; 4 where none is named
//   --kelvin the temperature that the scene is brought to; 300 where none is named
//   --count  the molecules, 120 to 1,200 by 120; 600 where none is named
//   --ps     the time walked at the pick; 4 ps where none is named
// It warms a slab: 4 ps in a bath at 500 K and 5 ps at the temperature named, then half a picosecond free. It takes
// 1,600 looks at 1.25 fs and prints the third look of each part of the force at each step, beside a sixth and a
// sixteenth of kT/sqrt(n), and the clocks that o_pick sets. It walks at the pick and prints the noise and the
// slope of o_level. It times a picosecond at the law's own step and at the pick, in turns on the same scene, by the
// seconds of processor this process has used. looks5o.json keeps a line a law: the regime, the looks and the pick of
// that law's last run. No kernel reads it.
//   --bath   FO4 in its place: the liquid's energy at the clocks that looks5o.json holds, less that at clocks of one.
//            Two walks leave one start, 4 ps at 500 K, in a bath of 0.2 ps: 10 ps unread, and 40 ps read at each
//            common look. A walk is a process, the two side by side. --walks n takes n such pairs, 1 where none is
//            named, each start a picosecond of the bath past the one before
//   --forks  FO4 by forks of one walk in that bath: 10 ps at clocks of one, then n times both clocks from the same
//            state, half a picosecond unread and 2 ps read, the walk going on from the end of the clocks of one
//   --heat   the temperatures of the molecules' own motion and of their turning in that bath, at the law's own step
//            and at twice it: between two looks, at them, and a third of the way from the first to the second. It
//            reads --ps at each
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5z.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5o.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
export const LOOKS_FILE = join(here, 'looks5o.json');
export const PARTS = ['near', 'far', 'third'];
export const LOOK = 0.00125;                 // the step at which the looks are taken, ps
export const KB = L.fromBits('0x3f81072c479b44f6');   // the kernel's own k_B, kJ/mol a kelvin

// ---- a scene ------------------------------------------------------------------------------------------------------
// the ice of a slab at the side and the rise of its melt, angstrom, as grow5z.mjs lays it
const MELT = [29.5, 10.22], TAU = 0.05;
// a call of this tier is taken, or the program stops with its code
export function need(m, ok, what) { L.need(ok, `${what} refused, o_why ${m.X.o_why()}`); }
export const stepOf = (m) => L.bankRecord(m.d, m.X.l_now()).dt;
// n molecules of law k on a new instance, at rest in the ice of the slab
export const scene = (mod, k, count) => G.column(G.start(mod, k), count / 120, ...MELT);
// ps in a bath at kelvin, by the law's own step
export function bathed(m, kelvin, ps) {
  m.X.m_set_bath(1, kelvin, TAU);
  m.X.m_advance(Math.round(ps / stepOf(m)));
}
export const free = (m) => m.X.m_set_bath(0, 300.0, TAU);
// A change of clock gives a velocity half a push and takes half of another, and a push has a part along the bonds,
// which the next step's SHAKE takes out. So a reading of the velocities about a look starts one step, or one beat,
// after o_beat.
// the looks: a common look every LOOK ps, and count of them closed in the table
export function looked(m, count) {
  need(m, m.X.o_beat(LOOK, 1, 1) >= 0 && S.word(m, 'm') === 1, 'o_beat');
  m.X.o_beats(1);
  for (let q = 0; q <= count; q++) {
    if (q) m.X.o_beats(1);
    m.X.o_look();
  }
  L.need(S.word(m, 'looks') === count, `${S.word(m, 'looks')} looks are closed of ${count}, o_why ${m.X.o_why()}`);
}
// what the last pick set: the beat, ps, its steps, the third water's looks and the three words of the bars
export function picked(m) {
  const [n, tau] = [S.word(m, 'm'), S.word(m, 'tau')];
  return { tau, m: n, j: S.word(m, 'j'), beat: n * tau, e: S.word(m, 'e'), parts: S.word(m, 'parts'),
    beats: S.word(m, 'beats') };
}
// o_level a molecule after each of n beats past the first, kJ/mol
export function levels(m, n) {
  const e = new Float64Array(n), count = m.X.m_n();
  m.X.o_beats(1);
  for (let q = 0; q < n; q++) { m.X.o_beats(1); e[q] = m.X.o_level() / count; }
  return e;
}

// ---- readings -----------------------------------------------------------------------------------------------------
export const mean = (v) => v.reduce((a, x) => a + x, 0.0) / v.length;
const rms = (v) => Math.sqrt(mean(v.map((x) => x * x)));
// readings a step h apart, ps: the slope of their line, a ps, and their noise, the rms of what stands off a running
// mean of a tenth of a picosecond
export function readings(e, h) {
  const v = Array.from(e), t = v.map((_, i) => i * h), at = mean(t), all = mean(v);
  const slope = mean(t.map((x, i) => (x - at) * (v[i] - all))) / mean(t.map((x) => (x - at) ** 2));
  const half = Math.max(1, Math.round(0.05 / h)), off = [];
  for (let i = half; i < v.length - half; i++) off.push(v[i] - mean(v.slice(i - half, i + half + 1)));
  return { slope, noise: rms(off) };
}

// ---- the demo -----------------------------------------------------------------------------------------------------
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
// the seconds of processor of a picosecond at each clock of a list, in turns of 80 fs on one scene
function timed(m, clocks) {
  const spent = clocks.map(() => 0.0), TURN = 0.08, TURNS = 6;
  for (let t = 0; t < TURNS; t++) clocks.forEach(({ tau, m: n, j }, i) => {
    need(m, m.X.o_beat(tau, n, j) >= 0 && S.word(m, 'm') === n, 'o_beat');
    const t0 = cpu();
    m.X.o_beats(Math.round(TURN / (n * tau)));
    spent[i] += cpu() - t0;
  });
  return spent.map((s) => s / (TURN * TURNS));
}
const LAWS = ['TIP3P', 'the pair\'s own numbers', 'the crossing added', 'the grown contact', 'the third water added'];
const joules = (x, w = 9) => (1000.0 * x).toFixed(2).padStart(w), fs = (ps) => 1000.0 * ps;
const share = (x) => Number((1000.0 * x).toPrecision(4));
export const clockText = ({ m, j, beat }) => `${fs(beat).toFixed(1)} fs in ${m} step${m > 1 ? 's' : ''}, the third `
  + `water looked at ${j} time${j > 1 ? 's' : ''}`;
const HOT = 500.0, MELTED = 4.0, WARMED = 5.0, FREE = 0.5, LOOKED = 1600;

function demo(wasm, { law, kelvin, count, ps }) {
  const say = (s) => console.log(s), m = scene(new WebAssembly.Module(readFileSync(wasm)), law, count), { X } = m;
  const n = X.m_n(), dt = stepOf(m);
  bathed(m, HOT, MELTED); bathed(m, kelvin, WARMED); free(m); X.m_advance(Math.round(FREE / dt));
  say(`${n} molecules under law ${law}, ${LAWS[law]}: ${MELTED} ps at ${HOT} K, ${WARMED} ps at ${kelvin} K, `
    + `${FREE} ps free`);
  looked(m, LOOKED);
  const temp = mean(Array.from({ length: LOOKED }, (_, q) => X.o_power(4, q))), e = (KB * temp) / Math.sqrt(n);
  const steps = [1, 2, 3, 4, 5, 6, 7, 8], third = PARTS.map((_, p) => steps.map((k) => X.o_third(p, k)));
  say(`${LOOKED} looks ${fs(LOOK)} fs apart at ${temp.toFixed(1)} K; the third look of each part, J/mol a molecule, `
    + 'at a step of');
  say(`       fs ${PARTS.map((p) => p.padStart(9)).join('')}`);
  steps.forEach((k, i) => say(`     ${(2.0 * k * fs(LOOK)).toFixed(1).padStart(4)} `
    + `${third.map((t) => joules(t[i])).join('')}`));
  say(`  kT/sqrt(n) is ${joules(e, 0)}; the bar of the parts in squares, a sixth of it, ${joules(e / 6.0, 0)}; that `
    + `of the parts that beat, a sixteenth, ${joules(e / 16.0, 0)}`);
  need(m, X.o_pick() >= 0 && S.word(m, 'm') > 0 && S.word(m, 'tau') !== LOOK, 'o_pick');
  const p = picked(m);
  say(`the pick: ${clockText(p)}; the parts' looks in squares ${joules(p.parts, 0)}, those of the parts that beat `
    + `${joules(p.beats, 0)}`);
  const at = readings(levels(m, Math.round(ps / p.beat)), p.beat);
  say(`${ps} ps at the pick: the energy's noise ${joules(at.noise, 0)} J/mol a molecule, ${(at.noise / p.parts)
    .toFixed(2)} of the third looks in squares; its slope ${joules(at.slope, 0)} J/mol a molecule a ps; `
    + `${X.m_temp().toFixed(0)} K at its end`);
  const own = { tau: dt, m: 1, j: 1 }, [before, after] = timed(m, [own, p]);
  say(`a picosecond takes ${before.toFixed(2)} s of processor at the law's own ${fs(dt).toFixed(1)} fs and `
    + `${after.toFixed(2)} s at the pick, ${(after / before).toFixed(2)} of it`);
  keep({ law, molecules: n, kelvin: Number(temp.toFixed(1)), side: X.m_side(), looks: LOOKED, look_fs: fs(LOOK),
    third_look_fs: steps.map((k) => 2.0 * k * fs(LOOK)),
    ...Object.fromEntries(PARTS.map((w, i) => [w, third[i].map(share)])), e: share(e),
    pick: { tau: L.bits(p.tau), beat_fs: Number(fs(p.beat).toPrecision(6)), m: p.m, j: p.j, parts: share(p.parts),
      beats: share(p.beats) } });
  say('looks5o.json holds this line');
}

// ---- the liquid's energy at two clocks ----------------------------------------------------------------------------
const HELD = 0.2, SETTLED = 10.0, READ = 40.0, BLOCK = 5.0;
// one walk: the potential and the temperature about the common looks, a mean a block
function held(wasm, { law, kelvin, count }, [step, n, j, start]) {
  const m = scene(new WebAssembly.Module(readFileSync(wasm)), law, count), { X } = m;
  const tau = step || stepOf(m), beat = n * tau;   // 0 names the law's own step
  bathed(m, HOT, MELTED);
  X.m_set_bath(1, kelvin, HELD);
  X.m_advance(Math.round(start / stepOf(m)));
  need(m, X.o_beat(tau, n, j) >= 0 && S.word(m, 'm') === n, 'o_beat');
  X.o_beats(Math.round(SETTLED / beat));
  const each = Math.round(BLOCK / beat), at = X.m_n();
  return Array.from({ length: Math.round(READ / BLOCK) }, () => {
    let pot = 0.0, kin = 0.0;
    for (let q = 0; q < each; q++) {
      X.o_beats(1);
      const p = S.word(m, 'pot');
      pot += p; kin += X.o_level() - p;
    }
    return [pot / each / at, kin / each / (3.0 * at * KB)];
  });
}
async function bath(wasm, run) {
  const line = kept().find((l) => l.law === run.law);
  L.need(line, `looks5o.json holds no line of law ${run.law}`);
  const { tau, m, j } = clockOf(line), walk = (job) => new Promise((done, bad) => {
    const words = ['--law', run.law, '--kelvin', run.kelvin, '--count', run.count, '--one-bath', job.join(':')];
    execFile(process.execPath, [me, wasm, ...words.map(String)], { encoding: 'utf8' }, (x, out) => (
      x ? bad(new Error(out || x.message)) : done(JSON.parse(out))));
  });
  console.log(`${run.count} molecules under law ${run.law} at ${run.kelvin} K in a bath of ${HELD} ps, ${SETTLED} ps `
    + `and then ${READ} ps read: the energy at ${clockText({ m, j, beat: m * tau })}, and at the law's own step`);
  const off = [], error = (v) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)) / (v.length - 1));
  for (let w = 0; w < run.walks; w++) {
    const [a, b] = await Promise.all([[tau, m, j, w], [0, 1, 1, w]].map(walk));
    const say = (v) => `${mean(v.map((x) => x[0])).toFixed(3)} +- ${error(v.map((x) => x[0])).toFixed(3)} kJ/mol a `
      + `molecule at ${mean(v.map((x) => x[1])).toFixed(1)} K`;
    off.push(mean(a.map((x) => x[0])) - mean(b.map((x) => x[0])));
    console.log(`  start ${w + 1}: ${say(a)}, and ${say(b)}; ${off.at(-1).toFixed(3)} apart`);
    [a, b].forEach((v) => console.log(`    blocks of ${BLOCK} ps: ${v.map((x) => x[0].toFixed(2)).join(' ')}`));
  }
  console.log(`  the pick's less the other's: ${mean(off).toFixed(3)} kJ/mol a molecule`
    + `${off.length > 1 ? ` +- ${error(off).toFixed(3)}, the error from the starts` : ''}; the bar is 0.25`);
}

function forks(wasm, { law, kelvin, count, forks: n }) {
  const m = scene(new WebAssembly.Module(readFileSync(wasm)), law, count), { X } = m, off = [];
  const line = kept().find((l) => l.law === law);
  L.need(line, `looks5o.json holds no line of law ${law}`);
  const pick = clockOf(line), own = { tau: stepOf(m), m: 1, j: 1 };
  bathed(m, HOT, MELTED);
  X.m_set_bath(1, kelvin, HELD);
  X.m_advance(Math.round(SETTLED / own.tau));
  const arm = ({ tau, m: a, j }) => {
    const beat = a * tau, each = Math.round(2.0 / beat);
    let pot = 0.0;
    need(m, X.o_beat(tau, a, j) >= 0 && S.word(m, 'm') === a, 'o_beat');
    X.o_beats(Math.round(0.5 / beat));
    for (let q = 0; q < each; q++) { X.o_beats(1); pot += S.word(m, 'pot'); }
    return pot / each / X.m_n();
  };
  for (let q = 0; q < n; q++) {
    // the step is a global of the module and no word of its memory, so it is the law's own at every copy
    const was = m.u8.slice(), at = arm(own), end = m.u8.slice();
    m.u8.set(was);
    off.push(arm(pick) - at);
    need(m, X.o_beat(own.tau, 1, 1) >= 0, 'o_beat');
    m.u8.set(end);
  }
  const by = mean(off), error = Math.sqrt(mean(off.map((x) => (x - by) ** 2)) / (n - 1));
  console.log(`${count} molecules under law ${law} at ${kelvin} K in a bath of ${HELD} ps: over ${n} forks of a `
    + `walk, 2 ps an arm, the energy at ${clockText({ ...pick, beat: pick.m * pick.tau })} less that at the law's `
    + `own step: ${by.toFixed(3)} +- ${error.toFixed(3)} kJ/mol a molecule; the bar is 0.25`);
  console.log(`  the forks: ${off.map((x) => x.toFixed(2)).join(' ')}`);
}

// ---- where a step puts the heat -----------------------------------------------------------------------------------
// The kinetic energy between two looks is over that at a look by `(h/2)²·F²/2m`. The walk's own temperature stands
// a third of the way from the first to the second, to the second order of the step `h` and for any smooth force.
export const settled = (between, at) => between - ((between - at) / 3.0);
// the temperatures of the molecules' own motion and of their turning, K, from the velocities of the sites
function motions(m, v) {
  const n = m.X.m_n(), of = [0, 1, 2].map((s) => m.d.getFloat64(L.MOLTYPE5 + 32 + (8 * s), true));
  const whole = of[0] + of[1] + of[2], unit = 0.01 / (3.0 * n * KB);   // u Å²/ps² is a hundredth of a kJ/mol
  let all = 0.0, own = 0.0;
  for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) {
    const x = of.map((_, s) => v[(9 * k) + (3 * s) + c]);
    own += (((of[0] * x[0]) + (of[1] * x[1]) + (of[2] * x[2])) ** 2) / whole;
    all += (of[0] * x[0] * x[0]) + (of[1] * x[1] * x[1]) + (of[2] * x[2] * x[2]);
  }
  return [own * unit, (all - own) * unit];
}
// one bath, a clock at a time: the two motions between the looks and at them, a third of the way, and their errors
function heat(wasm, { law, kelvin, count, ps }) {
  const m = scene(new WebAssembly.Module(readFileSync(wasm)), law, count), { X } = m, sites = 9 * X.m_n();
  const speeds = () => new Float64Array(m.u8.slice(S.V5, S.V5 + (8 * sites)).buffer), BLOCKS = 8;
  bathed(m, HOT, MELTED); bathed(m, kelvin, WARMED); X.m_set_bath(1, kelvin, HELD);
  console.log(`${X.m_n()} molecules under law ${law} at ${kelvin} K in a bath of ${HELD} ps, ${ps} ps read at each `
    + 'clock: temperatures, K\n     fs  between the looks    at the looks       a third of the way\n'
    + '           own  turning     own  turning     own            turning');
  for (const tau of [stepOf(m), 2.0 * stepOf(m)]) {
    need(m, X.o_beat(tau, 1, 1) >= 0 && S.word(m, 'm') === 1, 'o_beat');
    X.o_beats(Math.round(3.0 / tau));
    const each = Math.round(0.01 / tau), turns = Math.round(ps / 0.01), rows = [];
    for (let q = 0; q < turns; q++) {
      X.o_beats(each);
      const a = speeds(); X.o_beats(1); const b = speeds();
      const [ka, kb, at] = [a, b, a.map((x, i) => 0.5 * (x + b[i]))].map((v) => motions(m, v));
      const between = ka.map((x, i) => 0.5 * (x + kb[i]));
      rows.push([...between, ...at, ...between.map((x, i) => settled(x, at[i]))]);
    }
    const by = [0, 1, 2, 3, 4, 5].map((i) => mean(rows.map((r) => r[i])));
    const error = (i) => {
      const v = Array.from({ length: BLOCKS }, (_, k) => mean(rows.filter((__, q) => Math.floor((q * BLOCKS) / turns)
        === k).map((r) => r[i])));
      return Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)) / (BLOCKS - 1));
    };
    const say = (x) => x.toFixed(1).padStart(8);
    console.log(`  ${fs(tau).toFixed(1).padStart(5)}${by.slice(0, 4).map(say).join('')}`
      + `${[4, 5].map((i) => `${say(by[i])} +- ${error(i).toFixed(1)}`).join('')}`);
  }
}

// ---- the file -----------------------------------------------------------------------------------------------------
export const kept = () => (existsSync(LOOKS_FILE) ? JSON.parse(readFileSync(LOOKS_FILE, 'utf8')).laws : []);
// the clock of a line, as step_time5o.mjs and o_beat take it
export const clockOf = ({ law, pick }) => ({ law, tau: L.fromBits(pick.tau), m: pick.m, j: pick.j });
function keep(line) {
  const what = 'what look5o.mjs reads on kernel_s5o.wasm, a line a law: the regime, the third looks of the near '
    + 'pairs, the far pairs and the third water at each step, J/mol a molecule, kT/sqrt(n) as e, and the clocks that '
    + 'o_pick sets, tau the bits of the step in ps';
  const laws = [...kept().filter((l) => l.law !== line.law), line].sort((a, b) => a.law - b.law);
  writeFileSync(LOOKS_FILE, `{"what":${JSON.stringify(what)},\n"laws":[\n`
    + `${laws.map((l) => JSON.stringify(l)).join(',\n')}\n]}\n`);
}

if (process.argv[1] === me) {
  const args = process.argv.slice(2), at = (f, or) => (args.includes(f) ? Number(args[args.indexOf(f) + 1]) : or);
  const wasm = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5o.wasm'));
  const run = { law: at('--law', 4), kelvin: at('--kelvin', 300), count: at('--count', 600),
    walks: at('--walks', 1), ps: at('--ps', 4.0),
    forks: at('--forks', 0) };
  try {
    L.need(run.count % 120 === 0 && run.count >= 120 && run.count <= 1200, '--count takes 120 to 1,200 by 120');
    L.need([0, 1, 2, 3, 4].includes(run.law) && run.kelvin > 0, '--law takes 0 to 4, --kelvin a temperature');
    if (args.includes('--one-bath')) {
      console.log(JSON.stringify(held(wasm, run, args[args.indexOf('--one-bath') + 1].split(':').map(Number))));
    } else if (run.forks > 1) forks(wasm, run);
    else if (args.includes('--bath')) await bath(wasm, run);
    else if (args.includes('--heat')) heat(wasm, run);
    else demo(wasm, run);
  } catch (e) { console.log(`look5o: ${e.message ?? e}`); process.exit(1); }
}
