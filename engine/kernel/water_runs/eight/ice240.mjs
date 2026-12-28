// Ice at 240 K where nothing pushes on it, walked by one law and read by two (briefs/EIGHT.md, F4).
// usage: node ice240.mjs NAME SIDE PS HOT --by WASM --beside WASM --out DIR
// The walk is walk5s.mjs's own for an ice, call for call: 600 molecules, five cells, free ends, a bath at 240 K,
// every look whole. The step is 5 fs for every walk, so that two laws walk on one clock, and a line stands every
// 2.5 ps in walk5s.mjs's form: `node walk5s.mjs read --out DIR` reads a folder of one law. A line ends with the
// other law on the same places: its energy less the walking law's, kJ/mol a molecule, and its push on the four sides
// less the walking law's, MPa. That difference has the noise of one walk's places and not of two walks. HOT sets the
// walks of a side apart: the crystal warms over a fifth of it, so one HOT is one seed for both laws.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, join, resolve } from 'node:path';
import * as G from '../../grow5s.mjs';
import * as S from '../../scripts5s.mjs';

const argv = process.argv.slice(2), flag = (f, or) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : or);
const [name, side, ps, hot] = [argv[0], ...argv.slice(1, 4).map(Number)], out = resolve(flag('--out'));
const R = 0.0083144626, MPA = 1660.53906717, HEAVY = 18.015 * 1.66053907, SPREAD = 0.002, KELVIN = 240.0;
const CELLS = 5, EVERY = 2.5, STEP = 0.05, mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const file = join(out, `${name}.txt`), up = G.rise(side);
if (existsSync(file) && readFileSync(file, 'utf8').includes('ended')) process.exit(0);
mkdirSync(out, { recursive: true });
const bytes = ['--by', '--beside'].map((f) => readFileSync(resolve(flag(f)))), mods = bytes.map((b) => (
  new WebAssembly.Module(b)));
const sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 12);
// a law's columns at the walk's side and at the side's two spreads
const seen = mods.map((mod) => [0, -SPREAD, SPREAD].map((s) => G.column(G.start(mod, 7), CELLS, side * (1 + s), up)));
const m = G.column(G.start(mods[0], 7), CELLS, side, up), { X } = m, n = X.m_n();
G.bathed(m, KELVIN, 0.2 * hot, G.HOT);
G.picked(m).clock.m = 1; m.clock.tau = 0.005;
// a law's energy a molecule at the walk's places, and the slope of it by the spread of the two sides over twice v
function readBy(law, rho) {
  const r = new Float64Array(m.u8.slice(S.R5, S.R5 + (72 * n)).buffer);
  const e = [0, -SPREAD, SPREAD].map((s, k) => {
    if (law === 0 && k === 0) return X.m_e_pot() / n;
    const t = seen[law][k];
    const at = r.map((x, i) => (i % 3 === 2 ? x : x + (s * r[(9 * Math.floor(i / 9)) + (i % 3)])));
    t.u8.set(new Uint8Array(at.buffer), S.R5);
    return G.passAt(t).X.m_e_pot() / n;
  });
  return [e[0], ((((2 * R * KELVIN) - ((e[2] - e[1]) / (2 * SPREAD))) / (2 * (HEAVY / rho))) * MPA)];
}
const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
const { head } = S.lawOf(m);
writeFileSync(file, `${n} waters, law 7 of ${basename(resolve(flag('--by')))} ${sha(bytes[0])}, `
  + `C6 ${head.c6.toFixed(2)}, C9 ${head.c9.toFixed(1)}, ${KELVIN} K, side ${side}, `
  + `${(1000 * m.clock.tau).toFixed(1)} fs x 1, j ${m.clock.j}, the density by its cells, `
  + `hot ${hot}, beside ${sha(bytes[1])}\n`);
for (let q = 1; q <= Math.round(ps / EVERY); q++) {
  const at = [], push = [];
  for (let i = 1; i <= Math.round(EVERY / STEP); i++) {
    G.bathed(m, KELVIN, STEP, m.clock);
    const rho = G.crystal(G.frameOf(m), CELLS);
    at.push([rho, X.m_e_pot() / n, X.m_temp(), drawn()]);
    if (i % 10 === 0) {
      const [a, b] = [readBy(0, rho), readBy(1, rho)];
      push.push([a[1], b[0] - a[0], b[1] - a[1]]);
    }
  }
  const [rho, e, t, own] = at[0].map((_, c) => mean(at.map((x) => x[c])));
  const [p, de, dp] = push[0].map((_, c) => mean(push.map((x) => x[c])));
  appendFileSync(file, `${(q * EVERY).toFixed(1).padStart(6)} ps  ${rho.toFixed(4)} g/cm3  ${e.toFixed(3)} kJ/mol  `
    + `${t.toFixed(1)} K  places at ${own.toFixed(1)} K  push ${p.toFixed(0)} MPa  beside ${de.toFixed(4)} kJ/mol, `
    + `${dp.toFixed(2)} on the sides  ${cpu().toFixed(0)} s\n`);
}
appendFileSync(file, 'ended\n');
