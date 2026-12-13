// scratch, off any staked point: at the modes with k_1 = 0, with the six copies counted from the middle (j = -2 .. 3),
// are the copies' levels under a turn along direction 1 the same on j and -j? And what does the six-level form give?
const orders = [[0,1,2],[1,2,0],[2,0,1]];
const SUBS = orders.flatMap(([a,b,c]) => [[a,1],[b,1],[c,2],[b,1],[a,1]]);
const mul = (p,q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const rot = (a,t) => { const q=[Math.cos(t),0,0,0]; q[a+1] = Math.sin(t); return q; };
const beat = (k, eps, axes) => { let acc=[1,0,0,0]; for (const [a,s] of SUBS) { const size = 3*s*(axes.includes(a)?1+eps:1); acc = mul(rot(a, k[a]*size/2), acc); } return acc; };
const phase = (q) => Math.atan2(Math.hypot(q[1],q[2],q[3]), q[0]);
const L = Number(process.argv[2]), eps = Number(process.argv[3]), axes = (process.argv[4] || '0').split(',').map(Number);
const JT = [-2,-1,0,1,2,3];
let n = 0, even = 0, worst = 0, cone = 0, flat = 0; const shown = [];
for (let n2 = 0; n2 < L; n2++) for (let n3 = 0; n3 < L; n3++) {
  const k = [0, 2*Math.PI*n2/L, 2*Math.PI*n3/L];
  const q0 = beat(k, 0, axes); if (Math.hypot(q0[1],q0[2],q0[3]) < 1e-9) { cone++; continue; }
  const E = JT.map((j) => phase(beat(k.map((x) => x + 2*Math.PI*j/3), eps, axes)));
  const d = E.map((e) => e - E[2]);
  const asym = Math.max(Math.abs(d[1]-d[3]), Math.abs(d[0]-d[4]));
  const size = Math.max(...d.map(Math.abs));
  n++; if (size < 1e-13) flat++; else if (asym <= 1e-12) even++; worst = Math.max(worst, asym);
  if (shown.length < 6 && size > 1e-13) shown.push(`  n2 ${n2} n3 ${n3}: E_j - E_0, j = -2..3: ${d.map((x) => x.toExponential(3)).join(' ')}`);
}
console.log(`L ${L} eps ${eps} turned ${axes}: modes with k_1 = 0 off the cone ${n} (on the cone ${cone}); unsplit ${flat}; split and the same on j and -j within 1e-12: ${even}; largest difference ${worst.toExponential(2)}`);
console.log(shown.join('\n'));
