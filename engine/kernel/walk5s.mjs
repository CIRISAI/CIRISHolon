// Walks of law 7 beside each other, and what they read together (briefs/FINE.md, FS2 to FS4). A walk of 75 ps reads
// the liquid's density within 0.3 to 0.4%, and sixteen of them within 0.1%.
// usage: node walk5s.mjs NAME KELVIN PS HOT [--count n] [--ice] [--side A] [--every ps] [--steps n] [--tau fs]
//          [--wasm FILE] [--out DIR]
//        node walk5s.mjs read [--from ps] [--out DIR]
//   NAME is a group and a number, w300_1; its lines go to DIR/NAME.txt, s5s_runs/walks. A slab of --count molecules,
//   600, stands HOT ps at 500 K and PS at KELVIN in a bath, on law 7's clock; --ice lays the crystal at --side,
//   21.9 A, and warms it over a fifth of HOT. HOT sets the walks of a group apart. --steps is the steps from one
//   whole look to the next, 1; the liquid's logs that stand were walked at 2, the kernel's own pick. --tau is a step
//   in the stead of the clock's own. A line stands every --every ps, 2.5: the density, the energy and its parts, the
//   bath's temperature and the places' own, and for ice the push on its four sides. A liquid's density is that of the
//   middle half of the slab's height, and an ice's is by the rise of its cells.
//   The bath holds the heat half a step off the places. The places are drawn a third of the way from there to the
//   heat at them (briefs/RUNS.md, choice 7), some 5 K under a bath at 300 K on a step of 5 fs. A log with no word of
//   it takes it from the row's own reading, s5s_runs/row/warm.json, and the gap goes with the square of the step.
//   read pools a group's lines past --from ps, 20: its error is the spread of the walks' own means where four walks
//   stand, and else of blocks of 10 ps. An ice is told at the side where nothing pushes on it, by a line through the
//   sides that were walked. The free ends of a slab pull its sides in: a walk twice as tall reads how much.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5s.mjs';
import * as S from './scripts5s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const out = flag('--out', join(here, 's5s_runs', 'walks')), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));

// ---- one walk -----------------------------------------------------------------------------------------------------
// The push on the four sides, MPa: two thirds of the kinetic energy of the molecules' travel, less the slope of the
// energy by a spread of the two sides with the heights held and each water carried whole, over twice the volume
const R = 0.0083144626, MPA = 1660.53906717, HEAVY = 18.015 * 1.66053907, SPREAD = 0.002, wider = new Map();
function pushOf(m, mod, cells, side, up, kelvin, rho) {
  const n = m.X.m_n(), r = new Float64Array(m.u8.slice(S.R5, S.R5 + (72 * n)).buffer);
  const e = [-SPREAD, SPREAD].map((s) => {
    if (!wider.has(s)) wider.set(s, G.column(G.start(mod, 7), cells, side * (1 + s), up));
    const t = wider.get(s);
    const at = r.map((x, i) => (i % 3 === 2 ? x : x + (s * r[(9 * Math.floor(i / 9)) + (i % 3)])));
    t.u8.set(new Uint8Array(at.buffer), S.R5);
    return G.passAt(t).X.m_e_pot() / n;
  });
  return (((2 * R * kelvin) - ((e[1] - e[0]) / (2 * SPREAD))) / (2 * (HEAVY / rho))) * MPA;
}
function walk(name, kelvin, ps, hot) {
  const file = join(out, `${name}.txt`), ice = argv.includes('--ice'), every = Number(flag('--every', 2.5));
  if (existsSync(file) && readFileSync(file, 'utf8').includes('ended')) return;
  mkdirSync(out, { recursive: true });
  const wasm = flag('--wasm', join(here, 'kernel_s5s.wasm'));
  const mod = new WebAssembly.Module(readFileSync(wasm)), m = G.start(mod, 7);
  const cells = Math.round(Number(flag('--count', 600)) / 120), width = Number(flag('--side', 21.9));
  const { X } = m, [side, up] = ice ? [width, G.rise(width)] : G.MELT;
  G.column(m, cells, side, up);
  if (ice) G.bathed(m, kelvin, 0.2 * hot, G.HOT);
  else { G.bathed(m, 500.0, hot); G.bathed(m, Math.min(kelvin, 350.0), 1.0, G.HOT); }
  G.picked(m).clock.m = Number(flag('--steps', 1));
  if (argv.includes('--tau')) m.clock.tau = Number(flag('--tau')) / 1000;
  const { tau, m: steps, j } = m.clock, step = Math.max(tau * steps, 0.05), n = X.m_n(), { E } = G.unitsOf(m);
  const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
  const { head } = S.lawOf(m), cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
  writeFileSync(file, `${n} waters, law 7 of ${basename(wasm)}, C6 ${head.c6.toFixed(2)}, C9 ${head.c9.toFixed(1)}, `
    + `${kelvin} K, side ${side}, ${(1000 * tau).toFixed(1)} fs x ${steps}, j ${j}`
    + `${ice ? ', the density by its cells' : ''}\n`);
  for (let q = 1; q <= Math.round(ps / every); q++) {
    const at = [], push = [];
    for (let i = 1; i <= Math.round(every / step); i++) {
      G.bathed(m, kelvin, step, m.clock);
      const f = G.frameOf(m), rho = ice ? G.crystal(f, cells) : G.middle(f);
      at.push([rho, X.m_e_pot() / n, X.m_temp(), drawn(),
        ...['near', 'bend', 'far', 'charges'].map((w) => (S.word(m, w) * E) / n)]);
      if (ice && i % 5 === 0) push.push(pushOf(m, mod, cells, side, up, kelvin, rho));
    }
    const [rho, e, t, own, ...parts] = at[0].map((_, c) => mean(at.map((x) => x[c])));
    appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  `
      + `${t.toFixed(1)} K  places at ${own.toFixed(1)} K  parts ${parts.map((x) => x.toFixed(3)).join(' ')}  `
      + `${push.length ? `push ${mean(push).toFixed(0)} MPa  ` : ''}${cpu().toFixed(0)} s\n`);
  }
  appendFileSync(file, 'ended\n');
}

// ---- what a group of walks reads ----------------------------------------------------------------------------------
function read(from) {
  const groups = new Map();
  const LINE = new RegExp('^\\s*(\\d+\\.\\d) ps {2}(\\S+) g/cm3 {2}(\\S+) kJ/mol {2}(\\S+) K'
    + '(?: {2}places at (\\S+) K)?(?:.*push (-?\\d+) MPa)?');
  const WARM = join(here, 's5s_runs', 'row', 'warm.json');
  const read = existsSync(WARM) ? JSON.parse(readFileSync(WARM, 'utf8')) : null;
  const warm = read && read.places.map((p) => [p.t, p.c]);
  // the row's reading of the places' temperature over the bath's, by the line between its two nearest places, at its
  // own step; the gap goes with the square of the step
  const share = (t, fs) => {
    const k = Math.min(Math.max(1, warm.findIndex(([at]) => t <= at)), warm.length - 1);
    const [a, b] = [warm[k - 1], warm[k]];
    const c = a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
    return 1.0 - ((1.0 - c) * ((fs / (1000.0 * read.clock.tau)) ** 2));
  };
  for (const f of readdirSync(out).filter((x) => /_\d+\.txt$/.test(x)).sort()) {
    const text = readFileSync(join(out, f), 'utf8'), name = f.replace(/_\d+\.txt$/, '');
    if (!text.includes('ended')) { console.log(`${f} has not ended and is left out`); continue; }
    const lines = text.split('\n').map((l) => LINE.exec(l)).filter(Boolean).map((l) => l.slice(1).map(Number));
    const past = lines.filter(([ps]) => ps > from), per = Math.max(1, Math.round(10 / (lines[1][0] - lines[0][0])));
    const blocks = Array.from({ length: Math.floor(past.length / per) },
      (_, i) => past.slice(per * i, per * (i + 1)));
    const [, n, kelvin, side, fs] = /^(\d+) waters.*, ([\d.]+) K, side ([\d.]+), ([\d.]+) fs/.exec(text);
    const g = groups.get(name) ?? { n: Number(n), kelvin, side: Number(side), fs: Number(fs), walks: [], blocks: [] };
    g.walks.push(past); g.blocks.push(...blocks); g.ps = lines.at(-1)[0]; groups.set(name, g);
  }
  const say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`, ices = new Map();
  for (const [name, g] of groups) {
    const by = g.walks.length >= 4 ? g.walks : g.blocks, of = (c) => {
      const v = by.map((w) => mean(w.map((l) => l[c])));
      return [mean(v), sem(v)];
    }, [rho, e] = [of(1), of(2)], push = Number.isFinite(g.walks[0][0][5]) ? of(5) : null;
    const own = Number.isFinite(g.walks[0][0][4]) ? of(4)[0] : warm && (g.kelvin * share(Number(g.kelvin), g.fs));
    console.log(`${name}: ${g.n} molecules at ${g.kelvin} K${own ? `, the places at ${own.toFixed(1)} K` : ''}, `
      + `${g.walks.length} walks of ${g.ps} ps past ${from}: `
      + `${say(rho, 4)} g/cm3, ${say(e, 3)} kJ/mol a molecule, by `
      + `${by === g.walks ? 'the walks' : 'blocks of 10 ps'}`
      + `${push ? `; side ${g.side}, the push on it ${say(push, 0)} MPa` : ''}`);
    if (push) ices.set(g.kelvin, [...(ices.get(g.kelvin) ?? []), { ...g, own, rho, e, push }]);
  }
  for (const [kelvin, all] of ices) {
    const n = Math.min(...all.map((g) => g.n)), at = all.filter((g) => g.n === n);
    const tall = all.find((g) => g.n === 2 * n);
    if (at.length < 2) continue;
    // the free ends hold as many molecules in each slab, so twice the tall one's push less the short one's has none
    const short = tall && at.find((g) => g.side === tall.side);
    const ends = short ? [2 * (short.push[0] - tall.push[0]), 2 * Math.hypot(short.push[1], tall.push[1])] : null;
    const s0 = mean(at.map((g) => g.side)), of = (c) => mean(at.map((g) => g[c][0]));
    const err = (c) => Math.hypot(...at.map((g) => g[c][1])) / at.length;
    const by = (c) => at.reduce((s, g) => s + ((g.side - s0) * g[c][0]), 0)
      / at.reduce((s, g) => s + ((g.side - s0) ** 2), 0);
    for (const [own, what] of [[[0, 0], 'with its free ends'], ...(ends ? [[ends, 'inside']] : [])]) {
      const side = [s0 - ((of('push') - own[0]) / by('push')),
        Math.hypot(err('push'), own[1]) / Math.abs(by('push'))];
      const told = (c) => [of(c) + ((side[0] - s0) * by(c)), Math.hypot(err(c), side[1] * by(c))];
      console.log(`the ice at ${kelvin} K ${what}: nothing pushes on its sides at ${say(side, 2)} angstrom, `
        + `${say(told('rho'), 4)} g/cm3, ${say(told('e'), 3)} kJ/mol a molecule`
        + `${own[0] ? `; its free ends push by ${say(own, 0)} MPa` : ''}`);
    }
  }
}
if (argv[0] === 'read') read(Number(flag('--from', 20)));
else if (argv.length >= 4) walk(argv[0], ...argv.slice(1, 4).map(Number));
else { console.log('usage: node walk5s.mjs NAME KELVIN PS HOT | read'); process.exit(1); }
