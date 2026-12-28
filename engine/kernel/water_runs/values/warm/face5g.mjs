// The liquid's face: a copy of walk5g.mjs's walk that forms the push on the slab's sides for the liquid too, at every
// look of 0.05 ps, and tells the pull of a face beside it (notes/VALUES.md, warm, part 2). No file of the tier is
// changed: this host imports the tier's modules.
// usage: node face5g.mjs NAME KELVIN PS HOT [walk5g.mjs's flags, edition 3b] [--strain e] [--also a,b]
//   (from engine/kernel)
//   The push P on the sides, MPa, is pushOf's, from twins strained by --strain, 0.002, either way. The slab's own
//   thickness t is its molecules times a molecule's volume at the slab's inner density, over its area. The pull of a
//   face is -P t / 2, and 1 MPa angstrom is 0.1 mN/m. A line tells the means of the three over its looks.
//   --also a,b forms the pull at other strains too, at every fifth look, and a line tells the pulls at --strain
//   and at each of them over those looks: what the twins' strain does to the reading.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../../../grow5s.mjs';
import * as U from '../../../grow5u.mjs';
import * as S from '../../../scripts5g.mjs';
import { readMaps } from '../../../scripts5u.mjs';

const mine = dirname(fileURLToPath(import.meta.url)), here = resolve(mine, '../../..'), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const out = flag('--out', join(mine, 'walks')), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const STRAIN = Number(flag('--strain', 0.002)), ALSO = flag('--also', '').split(',').filter(Boolean).map(Number);
const R = 0.0083144626, MPA = 1660.53906717, HEAVY = 18.015 * 1.66053907, ACCEL = 100.0;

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
  const seed = Number(flag('--seed', 1000 + Number(/_(\d+)$/.exec(name)?.[1] ?? 0)));
  const bath = flag('--bath', mode === 'spread' ? '10,40' : '0,0').split(',').map(Number);
  S.need(bath.length === 2 && bath.every((x) => x >= 0 && x <= 1000), `--bath ${bath}`);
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
  const pushOf = (rho, strain = STRAIN) => {
    const e = [-strain, strain].map((s) => {
      if (!twins.has(s)) twins.set(s, G.column(make(), cells, side * (1 + s), up));
      const t = twins.get(s), sides = mode === 'spread' ? [1, -1] : [0];
      return mean(sides.map((sg) => {
        S.need(X.g_side(sg, 1 + s) === n, 'g_side', m);
        t.u8.set(m.u8.subarray(base + S.SIDE, base + S.SIDE + (72 * n)), S.R5);
        return G.passAt(t).X.m_e_pot() / n;
      }));
    });
    return (((2 * R * kelvin) - ((e[1] - e[0]) / (2 * strain))) / (2 * (HEAVY / rho))) * MPA;
  };
  const law = map ? `law 6 of ${basename(mapFile)}` : 'law 7';
  writeFileSync(file, `${n} waters, ${law} on ${basename(wasm)}, ${mode}, ${kelvin} K, side ${side}, `
    + `${(1000 * tau).toFixed(1)} fs, ${kind === 1 ? 'coins' : 'three values'}, seed ${seed}, widths `
    + `${widths === 'own' ? `own over ${keep} steps` : widths.join(' ')}, four baths held over ${hold} ps, the `
    + `baths' noise ${bath[0]} and ${bath[1]} a ps, the gap every ${gap} steps`
    + `${ice ? ', the density by its cells' : ''}\n`);
  for (let q = 1; q <= Math.round(ps / every); q++) {
    const at = [], push = [], others = [], from = S.marks(m);
    const [looks, sum] = [X.g_read(S.READ.looks), X.g_read(S.READ.gap)];
    for (let i = 1; i <= Math.round(every / step); i++) {
      S.need(X.k_steps(chunk) === 0, 'k_steps', m);
      const f = G.frameOf(m), rho = ice ? G.crystal(f, cells) : G.middle(f);
      at.push([rho, X.m_e_pot() / n, X.m_temp(), drawn()]);
      if (!ice || i % 5 === 0) {
        const p = pushOf(rho), thick = (n * (HEAVY / rho)) / (side * side);
        push.push([p, thick, -0.05 * p * thick]);
        if (i % 5 === 0) others.push([p, ...ALSO.map((s) => pushOf(rho, s))].map((x) => -0.05 * x * thick));
      }
    }
    const [rho, e, t, own] = at[0].map((_, c) => mean(at.map((x) => x[c]))), heats = S.heats(m, from);
    const seen = X.g_read(S.READ.looks) - looks, apart = seen ? (X.g_read(S.READ.gap) - sum) / (seen * n) : NaN;
    const { wide, adds } = springsOf(m, kelvin), told = (c) => mean(push.map((x) => x[c]));
    appendFileSync(file, `${(q * every).toFixed(1).padStart(6)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  `
      + `${t.toFixed(1)} K  places at ${own.toFixed(1)} K  heats ${heats.map((x) => x.toFixed(1)).join(' ')} K  `
      + `gap ${apart.toFixed(4)} kJ/mol  widths ${wide.map((x) => x.toFixed(4)).join(' ')}  springs `
      + `${adds.toFixed(4)} kJ/mol  push ${told(0).toFixed(2)} MPa  thick ${told(1).toFixed(3)} A  pull `
      + `${told(2).toFixed(2)} mN/m  ${ALSO.length ? `at strains ${[STRAIN, ...ALSO].join(' ')} pulls `
        + `${[STRAIN, ...ALSO].map((_, c) => mean(others.map((x) => x[c])).toFixed(2)).join(' ')} mN/m  ` : ''}`
      + `${cpu().toFixed(0)} s\n`);
  }
  appendFileSync(file, 'ended\n');
}

if (argv.length >= 4) walk(argv[0], ...argv.slice(1, 4).map(Number));
else { console.log('usage: node face5g.mjs NAME KELVIN PS HOT'); process.exit(1); }
