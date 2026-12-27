// one slab of law 7's water, walked by the kernel's own module: node walk.mjs MODULE.wasm NAME KELVIN PS HOT [--count 600] [--ice] [--every 2.5] [--frames n]
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import * as G from './k/grow5s.mjs'; import * as S from './k/scripts5s.mjs';
const here = new URL('./', import.meta.url).pathname, [, , wasm, name, kelvin, ps, hot] = process.argv;
const opt = (f, o) => (process.argv.includes(f) ? process.argv[process.argv.indexOf(f) + 1] : o), ice = process.argv.includes('--ice');
const every = Number(opt('--every', 2.5)), count = Number(opt('--count', 600)), keep = Number(opt('--frames', 0));
mkdirSync(`${here}out`, { recursive: true }); const out = `${here}out/${name}.txt`; if (existsSync(out) && readFileSync(out, 'utf8').includes('ended')) process.exit(0);
const T = Number(kelvin), cpu = () => { const q = process.cpuUsage(); return ((q.user + q.system) / 1e6).toFixed(0); }, mean = (v) => v.reduce((a, x) => a + x, 0) / v.length;
const m = G.start(new WebAssembly.Module(readFileSync(wasm)), 7), { X } = m, [side, up] = ice ? [21.9, G.rise(21.9)] : G.MELT;
// the hot start's length sets each walk apart from the others
G.column(m, Math.round(count / 120), side, up); if (ice) G.bathed(m, T, 0.2 * Number(hot), G.HOT); else { G.bathed(m, 500.0, Number(hot)); G.bathed(m, Math.min(T, 350.0), 1.0, G.HOT); }
G.picked(m);
const beat = m.clock.tau * m.clock.m, step = Math.max(beat, 0.05), n = X.m_n(), { E } = G.unitsOf(m), law = S.lawOf(m), frames = [];
writeFileSync(out, `${n} waters, law 7 of ${wasm.split('/').pop()}, C6 ${law.head.c6.toFixed(2)}, C9 ${law.head.c9.toFixed(1)}, ${kelvin} K, side ${side}, ${(1000 * m.clock.tau).toFixed(1)} fs x ${m.clock.m}, j ${m.clock.j}\n`);
for (let q = 0; q < Math.round(Number(ps) / every); q++) {
  const at = [];
  for (let i = 0; i < Math.round(every / step); i++) { G.bathed(m, T, step, m.clock); at.push([G.middle(G.frameOf(m)), X.m_e_pot() / n, X.m_temp(), ...['near', 'bend', 'far', 'charges'].map((w) => (S.word(m, w) * E) / n)]); }
  const v = at[0].map((_, c) => mean(at.map((x) => x[c]))); if (keep) { const f = G.frameOf(m); frames.push({ n, side: f.side, r: Array.from(f.r, (x) => Number(x.toFixed(5))) }); }
  appendFileSync(out, `${((q + 1) * every).toFixed(1).padStart(6)} ps  ${v[0].toFixed(4)} g/cm3  ${v[1].toFixed(3)} kJ/mol  ${v[2].toFixed(1)} K  parts ${v.slice(3).map((x) => x.toFixed(3)).join(' ')}  ${cpu()} s\n`);
}
if (keep) writeFileSync(`${here}out/fr_${name}.json`, JSON.stringify(frames.slice(-keep))); appendFileSync(out, 'ended\n');
