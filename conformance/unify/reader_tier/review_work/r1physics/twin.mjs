// q32 (all three spins up along n), N = 3, relative, even class, L = 16, PAIR_B, 1 beat.
// Runs only points with theta*q = -pi/72 (the seen point and its rescalings) and theta = 0.
import {host} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/conformance/unify/reader_explore/triple-cell/tri.mjs';
const L = 16, N = 3;
const c = Math.sqrt((1+1/Math.sqrt(3))/2), s = Math.sqrt((1-1/Math.sqrt(3))/4);
const U = [[c,0],[s,s]];
const mul = ([a,b],[e,f]) => [a*e-b*f, a*f+b*e];
const v = []; for (let l = 0; l < 8; l++) v.push(mul(mul(U[(l>>2)&1], U[(l>>1)&1]), U[l&1]));
async function W3(theta, q) {
  const w = await host({N, L, workers:2, theta, qpair:()=>q, schedule:'B', evenSector:true, relative:true, memoryMiB:1024});
  const x = w.state; x.fill(0); v.forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  await w.beat();
  const y = w.state; let p3 = 0, norm = 0; for (let l = 0; l < 16; l++) p3 += y[l]*y[l];
  for (let i = 0; i < y.length; i++) norm += y[i]*y[i];
  await w.close(); return {p3, norm};
}
const th = Math.PI/24;
const pts = [[th, -1/3], [2*th, -1/6], [th/2, -2/3], [0, -1/3]];
const res = [];
for (const [t, q] of pts) { const r = await W3(t, q); res.push(r); console.log(`theta=${(t/th).toFixed(3)}*pi/24 q=${q.toFixed(6)} theta*q=${(t*q/(Math.PI/72)).toFixed(3)}*pi/72  W3=${r.p3.toPrecision(15)}  norm-1=${(r.norm-1).toExponential(2)}`); }
console.log('largest difference among the three theta*q = -pi/72 points:', Math.max(Math.abs(res[0].p3-res[1].p3), Math.abs(res[0].p3-res[2].p3)).toExponential(3));
