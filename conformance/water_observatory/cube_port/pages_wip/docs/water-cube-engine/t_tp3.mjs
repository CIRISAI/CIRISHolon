// Scratch: the drawn fields of the triple-point scene after the seed: what the lowest voxel layers hold.
// FACES=all (or top, floor, wall, none) runs this on the cube's faces; without it the heat is the bath's, the rule this file's logs were read on.
import { Cube } from './cube_ctl.mjs'; import { makeFields, fill, NF } from './cube_fields.mjs';
const n = 15, C = new Cube(n, { faces: process.env.FACES || 'bath' }), F = C.F; C.set({ tempK: 273.16, pressAtm: 0.006 }); C.advance(70); C.seed(0.5, 0.5); C.advance(60);
const S = { nx: n, ny: n, nz: n, V: F.V, g: F.g, dz: C.dz, M: F.M, T: F.T, FL: F.FL, FI: F.FI, FV: F.FV, PHI: F.PHI, XV: F.XV, XI: F.XI, ST: F.ST, SET: F.SET };
const B = makeFields(n, n, n); fill(S, B);
for (const z of [0, 1, 2, 3, 10, 28, 30, 32, 34, 36, 40]) { const mm = (f, ch) => { let lo = 1e9, hi = -1e9; for (let y = 0; y < NF; y++) for (let x = 0; x < NF; x++) { const v = f[((z * NF + y) * NF + x) * 4 + ch]; if (v < lo) lo = v; if (v > hi) hi = v; } return `${lo.toFixed(3)}..${hi.toFixed(3)}`; };
  console.log(`z ${String(z).padStart(2)}  liquid ${mm(B.phase, 0)}  ice ${mm(B.phase, 1)}  mix ${mm(B.phase, 2)}  T ${mm(B.phase, 3)}  haze ${mm(B.air, 0)}  drops ${mm(B.air, 1)}  crystals ${mm(B.air, 2)}  bubbles ${mm(B.air, 3)}`); }
