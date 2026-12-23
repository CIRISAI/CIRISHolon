// scratch: boot the page's module under Node and print what a reader reads.
import { readFileSync } from 'node:fs';
const D = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/docs';
const cubeMod = await import(D + '/water-cube/cube.mjs');
const { loadKernel } = await import(D + '/holon-draw/kernel.js');
const bytes = readFileSync(D + '/holon-draw/kernel_reader_simd.wasm');
const t0 = performance.now();
const cube = await cubeMod.boot(bytes, loadKernel, WebAssembly.validate(cubeMod.SIMD_PROBE));
console.log('boot ms', (performance.now() - t0).toFixed(1), 'digest', cube.digest.slice(0, 8), 'sides', cube.sides, 'colours', JSON.stringify(cube.colours), 'beat', cube.beat.map((h) => 'xyz'[h.axis] + h.sites).join(' '));
for (const scene of ['stripes', 'packet', 'site']) {
  for (const show of [1, 2]) {
    cube.start(scene, 18, 1);
    for (const hop of [0, 15]) {
      if (hop) cube.step(15);
      for (const B of cubeMod.BUDGETS) for (const ch of [-1, 0, 1, 2]) {
        const t = performance.now();
        const r = cube.read(B, ch, show);
        const ms = performance.now() - t;
        if (ch === -1 || (hop === 0 && B === 2036)) console.log(scene.padEnd(7), 'show', show, 'hop', hop, 'B', String(B).padStart(4), 'choice', String(ch).padStart(2), '->', JSON.stringify({ ...r, scale: +r.scale.toPrecision(4), kept: +r.kept.toPrecision(7), drawnShare: +r.drawnShare.toPrecision(5) }), ms.toFixed(2) + ' ms');
      }
    }
  }
}
cube.start('stripes', 18, 1);
const r0 = cube.reads();
cube.step(45);
const r45 = cube.reads();
console.log('stripes J0', r0.J, 'J45', r45.J, 'lost', r45.lost, 'swings', r45.swings, 'norm', r45.norm, 'digest', cube.fieldDigest());
cube.push(0.4); cube.step(7); cube.step(-52);
console.log('back to', cube.hops, 'worst from start', cube.worstFromStart(), 'kicks', cube.kicks.length);
// side 54
const t = performance.now(); cube.start('packet', 54, 1); console.log('side 54 start ms', (performance.now() - t).toFixed(1));
let t2 = performance.now(); cube.step(15); console.log('15 hops at 54 ms', (performance.now() - t2).toFixed(1));
t2 = performance.now(); const r = cube.read(2036, -1, 1); console.log('read at 54 ms', (performance.now() - t2).toFixed(1), JSON.stringify(r));
console.log('fmt', cubeMod.fmt(1.6147e-34, 3), cubeMod.fmt(-0.368842046094, 6), cubeMod.fmtInt(200262.4), Object.fromEntries(Object.entries(cubeMod.CALC).map(([k, f]) => [k, f()])));
cube.start('stripes', 18, 1);
let tp = performance.now(); const pr = cube.proofRuns(); console.log('proofRuns', JSON.stringify(pr), (performance.now() - tp).toFixed(1), 'ms', 'scene after', cube.scene, cube.hops);
cube.start('site', 18, 1); cube.step(4);
tp = performance.now(); const pr2 = cube.proofRuns(); console.log('proofRuns from site hop 4', JSON.stringify(pr2), (performance.now() - tp).toFixed(1), 'ms', 'scene after', cube.scene, cube.hops, cube.worstFromStart());
cube.start('packet', 54, 1);
tp = performance.now(); const pr3 = cube.proofRuns(); console.log('proofRuns side 54', JSON.stringify(pr3), (performance.now() - tp).toFixed(1), 'ms');
