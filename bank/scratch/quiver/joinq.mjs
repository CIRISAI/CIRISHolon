// two walks' kept draws of one side in one file, in the form of s4s_runs/frames_*.json: node joinq.mjs OUT A.json B.json ...
import { readFileSync, writeFileSync } from 'node:fs';
const [to, ...from] = process.argv.slice(2), F = from.map((f) => JSON.parse(readFileSync(f)));
const { side, n, ice, kelvin } = F[0]; if (F.some((f) => f.side !== side || f.n !== n || f.ice !== ice || f.kelvin !== kelvin)) throw new Error('not alike');
const frames = F.flatMap((f, walk) => f.frames.map((x) => ({ walk, ps: x.ps, sg: x.sg, rho: x.rho, r: Array.from(x.r, (v) => Number(v.toFixed(6))) })));
writeFileSync(to, JSON.stringify({ kelvin, side, n, ice: Boolean(ice), walk: 'kernel_s5g.wasm, law 7, both sides of every draw', frames }));
console.log(to, frames.length, 'frames', frames.slice(0, 4).map((f) => `${f.ps} ${f.sg}`).join('; '));
