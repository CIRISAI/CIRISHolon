// is a narrow box's energy the tiled box's? 240 waters of a frame at side 24, and the same four times at side 48
import { readFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/whole/engine/kernel/`, G = await import(`${K}grow5u.mjs`), S = await import(`${K}scripts5u.mjs`), Z = await import(`${K}grow5z.mjs`);
const mod = new WebAssembly.Module(readFileSync(`${K}kernel_s5u.wasm`)), F = JSON.parse(readFileSync(`${S0}tmp/boxes/b33.0.json`));
const m = G.start(mod, 6, 0, S.readMaps(process.argv[2])), E = G.unitsOf(m).E, W = ['near', 'bend', 'far', 'charges'];
for (const at of [20, 60, 99]) { const { r, n, side } = F[at], order = [...Array(n).keys()].sort((a, b) => r[(9 * a) + 2] - r[(9 * b) + 2]).slice(100, 340), one = order.flatMap((i) => r.slice(9 * i, (9 * i) + 9)), four = [];
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let i = 0; i < one.length; i += 3) four.push(one[i] + x * side, one[i + 1] + y * side, one[i + 2]);
  const read = (q, s, k) => { S.setWord(m, 'kmax', k); const c = q.length / 9; Z.column(m, c / 120, s, 7.0); S.setWord(m, 'kmax', k); new Float64Array(m.X.memory.buffer, S.R5, 9 * c).set(q); G.passAt(m); return [m.X.m_e_pot() / c, ...W.map((w) => S.word(m, w) * E / c)]; };
  for (const k of [0.36, 0.55]) { const a = read(one, side, k), b = read(four, 2 * side, k); console.log(`frame ${at} kmax ${k}: side 24 ${a.map((x) => x.toFixed(4)).join(' ')} | side 48 ${b.map((x) => x.toFixed(4)).join(' ')} | apart ${a.map((x, i) => (x - b[i]).toFixed(4)).join(' ')}`); } }
