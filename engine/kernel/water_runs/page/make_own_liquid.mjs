// The saved liquid that the zoom's own water begins from: docs/water-cube/own-liquid.bin, 360 waters walked by the
// kernel under the law of docs/water-cube/own-law.bin.
//   node make_own_liquid.mjs            writes the file
// The places begin from the page's older saved liquid (water300.bin), laid between the module's two walls. They walk
// HOT ps at 420 K and COOL ps at 300 K, at the own water's weight at 300 K and one atmosphere (waters.js). So nothing
// of the older liquid's own arrangement is left. The file holds 32-bit floats: the count, the side, the height between
// the walls, a zero, and each molecule's nine coordinates, O, H, H, from the lower wall, each molecule whole.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const site = new URL('../../../../docs/water-cube/', import.meta.url), at = (f) => fileURLToPath(new URL(f, site));
const A5 = await import(new URL('cube-atoms.js', site)), O = await import(new URL('cube-own.js', site)), W = (await import(new URL('waters.js', site))).default.own;
const HOT = 4, COOL = 8, rho = W.rho300[0], K = new O.OwnKernel(new WebAssembly.Module(readFileSync(at(O.OWN_KERNEL.file))), readFileSync(at(O.LAW.file)));

const old = A5.liquid(readFileSync(at('water300.bin')), rho), [a, b, c] = old.box, { side, tall } = O.plan({ phase: 'water', T: 300, rho });
const F = new Float32Array(4 + 9 * 360); F.set([360, side, tall]);
old.mols.forEach((m, i) => { const o = m.x[0], to = [o[0] * side / a, o[1] * side / b, (((o[2] % c) + c) % c) * tall / c]; m.x.forEach((p, k) => p.forEach((v, e) => { F[4 + 9 * i + 3 * k + e] = v - o[e] + to[e]; })); });
const A = new O.OwnAtoms(K, { phase: 'water', T: 300, rho, seed: 7 }, F.buffer), steps = (ps) => Math.round(ps / A.dt);
A.T = 420; A.heat(420); A.step(steps(HOT)); A.T = 300; A.step(steps(COOL)); A.places();
F.set([360, A.side, A.hi - A.lo]);
for (let i = 0; i < 360; i++) for (let e = 0; e < 3; e++) { const s = e < 2 ? -A.side * Math.floor(A.com[3 * i + e] / A.side) : -A.lo; for (let k = 0; k < 3; k++) F[4 + 9 * i + 3 * k + e] = A.x[9 * i + 3 * k + e] + s; }
writeFileSync(at(O.OWN_LIQUID), Buffer.from(F.buffer));
console.log(`${O.OWN_LIQUID}: ${F.byteLength} bytes, 360 waters under the law ${K.digest}, ${HOT} ps at 420 K and ${COOL} ps at 300 K; ${(A.hi - A.lo).toFixed(2)} angstrom between the walls, a side of ${A.side.toFixed(2)}`);
