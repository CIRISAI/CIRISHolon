// A copy of walk5g.mjs that counts the waters that float loose of the slab and can lay them back before the walk:
//   --clean lays each loose water back on the nearer face after the melt; every line ends with `loose k`.
// Walks of the spread walk beside the classical one, and what they read together (briefs/SPREAD.md, T4, T5 and
// part 6). The slab, its hot start and its lines are walk5s.mjs's.
// usage: node walk5g.mjs NAME KELVIN PS HOT [--mode spread|classical] [--kind 1|2] [--widths own|a,b,c,d]
//          [--keep n] [--hold ps] [--bath g0,g1] [--gap n] [--count n] [--ice] [--side A] [--map FILE] [--every ps]
//          [--tau fs] [--seed n] [--wasm FILE] [--out DIR]
//        node walk5g.mjs read [--from ps] [--out DIR]
//   NAME is a group and a number, s300_1; its lines go to DIR/NAME.txt, s5g_runs/walks. A slab of --count molecules,
//   600, stands HOT ps at 500 K and 1 ps at KELVIN as the classical walk has it; --ice lays the crystal at --side,
//   21.9 A, and warms it over a fifth of HOT. Then the spread begins and the walk goes PS at KELVIN, every look
//   whole, the step --tau, 5 fs. HOT and --seed set the walks of a group apart.
//   --mode spread walks under the two sides' mean. --mode classical walks as it stood and reads the two sides at the
//   gap's steps. Both stand in the four baths, each steered over --hold ps, 1.
//   --bath gives the rates of the baths' noise, a ps: travel's, then the three turnings' (BATHS2.md, B8''). A kind
//   whose rate is over 0 has a bath that draws its own noise in the place of its factor. Where the flag is not
//   given the spread walk has 10,40 and the classical walk 0,0, the factors alone.
//   --widths own keeps each molecule's own four widths, from its own springs over --keep steps, 200; four numbers
//   give one width a kind, their squares in angstrom^2 and rad^2. --kind is the draw: 1 coins, 2 three values.
//   --gap is the steps from one reading of V_s - V to the next, 20.
//   --map lays law 6 of a map's file in the place of law 7: map5g.json is a published water, the control.
//   A line stands every --every ps, 2.5: the density, the potential a molecule (the two sides' mean under the spread
//   walk), the temperature and the places' own, the four kinds' mean heats, the mean of V_s - V a molecule, the mean
//   widths, what the springs' own counts add to the free energy, and for ice the push on its four sides. A liquid's
//   density is that of the middle half of the slab's height, and an ice's is by the rise of its cells.
//   read pools a group's lines past --from ps, 10: its error is the spread of the walks' own means where four walks
//   stand, and else of blocks of 10 ps. An ice is told at the side where nothing pushes on it, by a line through the
//   sides that were walked. A spread group and the classical group of its name read the free energy that the spread
//   adds: half the sum of the two walks' V_s - V, and the springs' own counts on the spread walk.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { looseOf, laidBack } from './loose5f.mjs';
import * as G from './grow5s.mjs';
import * as U from './grow5u.mjs';
import * as S from './scripts5g.mjs';
import { readMaps } from './scripts5u.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const out = flag('--out', join(here, 's5g_runs', 'walks')), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const R = 0.0083144626, MPA = 1660.53906717, HEAVY = 18.015 * 1.66053907, STRAIN = 0.002, ACCEL = 100.0;

// ---- the springs' own counts --------------------------------------------------------------------------------------
// A spring whose quantum is 2 f kT holds kT ln(sinh f / f) over the classical one. The spread potential carries
// kT (f coth f - 1) / 2 of it, so the springs add the difference. f is read from a width's square w2 on a mass or a
// moment: (f coth f - 1) / f^2 is 4 m kT w2 / (ACCEL hbar^2), a third at the free width
export function countOf(w2, mass, kelvin, hbar) {
  const kt = R * kelvin, want = (4.0 * mass * kt * w2) / (ACCEL * hbar * hbar);
  if (!(w2 > 0.0)) return 0.0;
  if (want >= 1.0 / 3.0) return 0.0;
  const held = (f) => ((f / Math.tanh(f)) - 1.0) / (f * f);
  let [lo, hi] = [1e-6, 1e3];
  for (let i = 0; i < 200; i++) { const f = Math.sqrt(lo * hi); if (held(f) > want) lo = f; else hi = f; }
  const f = Math.sqrt(lo * hi);
  return kt * (Math.log(Math.sinh(f) / f) - (0.5 * ((f / Math.tanh(f)) - 1.0)));
}
// the molecules' mean of it, kJ/mol a molecule, and the mean width a kind: travel counts three ways
function springsOf(m, kelvin) {
  const { X } = m, n = X.m_n(), hbar = X.g_read(S.READ.action);
  const mass = [X.g_read(S.READ.mass), ...S.READ.moments.map((k) => X.g_read(k))], wide = [0, 0, 0, 0];
  let sum = 0.0;
  for (let q = 0; q < n; q++) {
    for (let k = 0; k < 4; k++) {
      const w = X.g_width(q, k);
      wide[k] += w / n;
      sum += (k === 0 ? 3.0 : 1.0) * countOf(w * w, mass[k], kelvin, hbar);
    }
  }
  return { wide, adds: sum / n };
}

const placesOf = (m) => new Float64Array(m.u8.buffer, S.R5, 9 * m.X.m_n());
const loose = (m, side) => looseOf(placesOf(m), m.X.m_n(), side).loose.length;

// ---- one walk -----------------------------------------------------------------------------------------------------
function walk(name, kelvin, ps, hot) {
  const file = join(out, `${name}.txt`), ice = argv.includes('--ice'), every = Number(flag('--every', 2.5));
  if (existsSync(file) && readFileSync(file, 'utf8').includes('ended')) return;
  mkdirSync(out, { recursive: true });
  const wasm = flag('--wasm', join(here, 'kernel_s5g.wasm')), mapFile = flag('--map', null);
  const mod = new WebAssembly.Module(readFileSync(wasm)), map = mapFile ? readMaps(resolve(mapFile)) : null;
  const make = () => (map ? U.start(mod, 6, 0, map) : G.start(mod, 7)), m = make(), { X } = m;
  const cells = Math.round(Number(flag('--count', 600)) / 120), width = Number(flag('--side', 21.9));
  const [side, up] = ice ? [width, G.rise(width)] : G.MELT, tau = Number(flag('--tau', 5)) / 1000;
  const mode = flag('--mode', 'spread'), kind = Number(flag('--kind', 1)), given = flag('--widths', 'own');
  const widths = given === 'own' ? 'own' : given.split(',').map(Number), keep = Number(flag('--keep', 200));
  const hold = Number(flag('--hold', 1)), gap = Number(flag('--gap', 20));
  const bath = flag('--bath', mode === 'spread' ? '10,40' : '0,0').split(',').map(Number);
  S.need(bath.length === 2 && bath.every((x) => x >= 0 && x <= 1000), `--bath ${bath}`);
  const seed = Number(flag('--seed', 1000 + Number(/_(\d+)$/.exec(name)?.[1] ?? 0)));
  S.need(['spread', 'classical'].includes(mode), `--mode ${mode}`);
  G.column(m, cells, side, up);
  const bathed = (t, time, { tau: step, m: beat, j }) => {
    S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m);
    X.m_set_bath(1, t, G.TAU); X.k_hold(1);
    S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m);
  };
  // the start as the classical walk has it
  if (ice) bathed(kelvin, 0.2 * hot, G.HOT);
  else { bathed(500.0, hot, G.HOT); bathed(Math.min(kelvin, 350.0), 1.0, G.HOT); }
  const back = [];
  if (!ice) back.push(loose(m, side));
  if (!ice && argv.includes('--clean')) for (let k = 0; k < 8 && back.at(-1); k++) {
    laidBack(placesOf(m), m.X.m_n(), side); bathed(Math.min(kelvin, 350.0), 0.5, G.HOT); back.push(loose(m, side));
  }
  S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
  X.m_set_bath(1, kelvin, G.TAU); X.k_hold(1);
  S.spread(m, { kind, seed, widths, kelvin, keep, hold, every: gap, mode: mode === 'spread' ? 1 : 2, bath });
  const n = X.m_n(), chunk = Math.max(1, Math.round(0.05 / tau)), step = chunk * tau, base = X.g_base();
  const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
  const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
  // The push on the four sides, MPa: two thirds of the kinetic energy of the molecules' travel, less the slope of the
  // potential by a stretch of the two sides with the heights held, over twice the volume. Each water is carried
  // whole by its middle's centre, and under the spread walk the potential is the mean of its two sides
  const twins = new Map();
  const pushOf = (rho) => {
    const e = [-STRAIN, STRAIN].map((s) => {
      if (!twins.has(s)) twins.set(s, G.column(make(), cells, side * (1 + s), up));
      const t = twins.get(s), sides = mode === 'spread' ? [1, -1] : [0];
      return mean(sides.map((sg) => {
        S.need(X.g_side(sg, 1 + s) === n, 'g_side', m);
        t.u8.set(m.u8.subarray(base + S.SIDE, base + S.SIDE + (72 * n)), S.R5);
        return G.passAt(t).X.m_e_pot() / n;
      }));
    });
    return (((2 * R * kelvin) - ((e[1] - e[0]) / (2 * STRAIN))) / (2 * (HEAVY / rho))) * MPA;
  };
  const law = map ? `law 6 of ${basename(mapFile)}` : 'law 7';
  writeFileSync(file, `${n} waters, ${law} on ${basename(wasm)}, ${mode}, ${kelvin} K, side ${side}, `
    + `${(1000 * tau).toFixed(1)} fs, ${kind === 1 ? 'coins' : 'three values'}, seed ${seed}, widths `
    + `${widths === 'own' ? `own over ${keep} steps` : widths.join(' ')}, four baths held over ${hold} ps, the `
    + `baths' noise ${bath[0]} and ${bath[1]} a ps, the gap every ${gap} steps`
    + `${ice ? ', the density by its cells' : ''}, ${hot} ps at 500 K, loose at the start ${back.join(' ')}\n`);
  for (let q = 1; q <= Math.round(ps / every); q++) {
    const at = [], push = [], from = S.marks(m), [looks, sum] = [X.g_read(S.READ.looks), X.g_read(S.READ.gap)];
    for (let i = 1; i <= Math.round(every / step); i++) {
      S.need(X.k_steps(chunk) === 0, 'k_steps', m);
      const f = G.frameOf(m), rho = ice ? G.crystal(f, cells) : G.middle(f);
      at.push([rho, X.m_e_pot() / n, X.m_temp(), drawn()]);
      if (ice && i % 5 === 0) push.push(pushOf(rho));
    }
    const [rho, e, t, own] = at[0].map((_, c) => mean(at.map((x) => x[c]))), heats = S.heats(m, from);
    const seen = X.g_read(S.READ.looks) - looks, apart = seen ? (X.g_read(S.READ.gap) - sum) / (seen * n) : NaN;
    const { wide, adds } = springsOf(m, kelvin);
    appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  `
      + `${t.toFixed(1)} K  places at ${own.toFixed(1)} K  heats ${heats.map((x) => x.toFixed(1)).join(' ')} K  `
      + `gap ${apart.toFixed(4)} kJ/mol  widths ${wide.map((x) => x.toFixed(4)).join(' ')}  springs `
      + `${adds.toFixed(4)} kJ/mol  ${push.length ? `push ${mean(push).toFixed(0)} MPa  ` : ''}`
      + `${cpu().toFixed(0)} s  loose ${ice ? 0 : loose(m, side)}\n`);
  }
  appendFileSync(file, 'ended\n');
}

// ---- what a group of walks reads ----------------------------------------------------------------------------------
const LINE = new RegExp('^\\s*(\\d+\\.\\d) ps {2}(\\S+) g/cm3 {2}(\\S+) kJ/mol {2}(\\S+) K {2}places at (\\S+) K {2}'
  + 'heats (\\S+) (\\S+) (\\S+) (\\S+) K {2}gap (\\S+) kJ/mol {2}widths (\\S+) (\\S+) (\\S+) (\\S+) {2}'
  + 'springs (\\S+) kJ/mol(?: {2}push (-?\\d+) MPa)?');
const HEAD = /^(\d+) waters, (.*?) on \S+, (spread|classical), ([\d.]+) K, side ([\d.]+), ([\d.]+) fs/;
// the groups of a folder past `from` ps: { n, law, mode, kelvin, side, walks, blocks, ps } by name. A line is its
// time, density, potential, temperature, the places' own, four heats, the gap, four widths, the springs and the push
export function groupsOf(dir, from) {
  const groups = new Map();
  for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => /_\d+\.txt$/.test(x)).sort() : []) {
    const text = readFileSync(join(dir, f), 'utf8'), name = f.replace(/_\d+\.txt$/, '');
    const lines = text.split('\n').map((l) => LINE.exec(l)).filter(Boolean).map((l) => l.slice(1).map(Number));
    const past = lines.filter(([ps]) => ps > from);
    // a walk that has not ended, or that holds no line past `from`, is told by its file's name and no group
    if (!text.includes('ended') || past.length < 2) { groups.set(`${f} `, null); continue; }
    const per = Math.max(1, Math.round(10 / (lines[1][0] - lines[0][0])));
    const blocks = Array.from({ length: Math.floor(past.length / per) },
      (_, i) => past.slice(per * i, per * (i + 1)));
    const [, n, law, mode, kelvin, side] = HEAD.exec(text);
    const g = groups.get(name) ?? { n: Number(n), law, mode, kelvin: Number(kelvin), side: Number(side), walks: [],
      blocks: [] };
    g.walks.push(past); g.blocks.push(...blocks); g.ps = lines.at(-1)[0]; groups.set(name, g);
  }
  return groups;
}
// a column's mean and its error over a group: by the walks' own means where four walks stand, else by blocks
export function told(g, c) {
  const by = g.walks.length >= 4 ? g.walks : g.blocks, v = by.map((w) => mean(w.map((l) => l[c])));
  return [mean(v), v.length > 1 ? sem(v) : NaN];
}
// the ice of a kelvin at the side where nothing pushes on it, by a line through the sides walked: { side, rho, e }
export function atRest(all) {
  const s0 = mean(all.map((g) => g.side)), of = (c) => mean(all.map((g) => told(g, c)[0]));
  const err = (c) => Math.hypot(...all.map((g) => told(g, c)[1])) / all.length;
  const by = (c) => all.reduce((s, g) => s + ((g.side - s0) * told(g, c)[0]), 0)
    / all.reduce((s, g) => s + ((g.side - s0) ** 2), 0);
  const side = [s0 - (of(15) / by(15)), err(15) / Math.abs(by(15))];
  const at = (c) => [of(c) + ((side[0] - s0) * by(c)), Math.hypot(err(c), side[1] * by(c))];
  return { side, rho: at(1), e: at(2) };
}
function read(from) {
  const groups = groupsOf(out, from), say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`, ices = new Map();
  for (const [name, g] of groups) {
    if (!g) { console.log(`${name}has not ended or holds no line past ${from} ps, and is left out`); continue; }
    const heats = [5, 6, 7, 8].map((c) => told(g, c)[0].toFixed(2)).join(' ');
    const push = Number.isFinite(g.walks[0][0][15]) ? told(g, 15) : null;
    console.log(`${name}: ${g.n} molecules of ${g.law}, ${g.mode}, ${g.kelvin} K, ${g.walks.length} walks of ${g.ps} `
      + `ps past ${from}: ${say(told(g, 1), 4)} g/cm3, ${say(told(g, 2), 3)} kJ/mol a molecule, the four heats `
      + `${heats} K, V_s - V ${say(told(g, 9), 4)} kJ/mol, widths `
      + `${[10, 11, 12, 13].map((c) => told(g, c)[0].toFixed(4)).join(' ')}, by `
      + `${g.walks.length >= 4 ? 'the walks' : 'blocks of 10 ps'}`
      + `${push ? `; side ${g.side}, the push on it ${say(push, 0)} MPa` : ''}`);
    if (push) {
      const key = `${g.law}, ${g.mode}, ${g.kelvin} K`;
      ices.set(key, [...(ices.get(key) ?? []), g]);
    }
  }
  for (const [key, all] of ices) {
    if (all.length < 2) continue;
    const r = atRest(all);
    console.log(`the ice of ${key}: nothing pushes on its sides at ${say(r.side, 3)} angstrom, ${say(r.rho, 4)} `
      + `g/cm3, ${say(r.e, 3)} kJ/mol a molecule`);
  }
  // the free energy that the spread adds: a spread group x and the classical group of its name with c for its s
  for (const [name, g] of groups) {
    const other = g && g.mode === 'spread' ? groups.get(name.replace(/^s/, 'c')) : null;
    if (!other || other.mode !== 'classical') continue;
    const [a, b, k] = [told(g, 9), told(other, 9), told(g, 14)];
    const f = [(0.5 * (a[0] + b[0])) + k[0], Math.hypot(0.5 * a[1], 0.5 * b[1], k[1])];
    console.log(`${name} beside ${name.replace(/^s/, 'c')}: the spread adds ${say(f, 3)} kJ/mol a molecule to the `
      + `free energy: V_s - V ${say(b, 3)} on the classical walk and ${say(a, 3)} on the spread walk, the springs' `
      + `own counts ${say(k, 3)}; the density ${(100 * ((told(g, 1)[0] / told(other, 1)[0]) - 1)).toFixed(2)}% `
      + 'from the classical walk\'s');
  }
}
const me = fileURLToPath(import.meta.url);
if (process.argv[1] === me) {
  if (argv[0] === 'read') read(Number(flag('--from', 10)));
  else if (argv.length >= 4) walk(argv[0], ...argv.slice(1, 4).map(Number));
  else { console.log('usage: node walk5g.mjs NAME KELVIN PS HOT | read'); process.exit(1); }
}
