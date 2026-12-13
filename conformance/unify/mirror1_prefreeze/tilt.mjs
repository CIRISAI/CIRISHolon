// scratch, off any staked point: at a mirror mode, how far apart are the spin axes of copies j and -j?
const orders = [[0,1,2],[1,2,0],[2,0,1]];
const SUBS = orders.flatMap(([a,b,c]) => [[a,1],[b,1],[c,2],[b,1],[a,1]]);
const mul = (p,q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const rot = (a,t) => { const q=[Math.cos(t),0,0,0]; q[a+1] = Math.sin(t); return q; };
const beat = (k, eps) => { let acc=[1,0,0,0]; for (const [a,s] of SUBS) { const size = 3*s*(a===0?1+eps:1); acc = mul(rot(a, k[a]*size/2), acc); } return acc; };
const L = 15;
for (const [n2,n3] of [[0,1],[0,2],[0,7],[5,1],[3,0]]) for (const eps of [1/256,1/128,1/64]) {
  const k = [0, 2*Math.PI*n2/L, 2*Math.PI*n3/L];
  const ax = (j) => { const q = beat(k.map((x) => x + 2*Math.PI*j/3), eps); const n = Math.hypot(q[1],q[2],q[3]); return [q[1]/n,q[2]/n,q[3]/n, Math.atan2(n,q[0])]; };
  const a0 = ax(0); const out = [];
  for (const j of [1,2,3]) { const p = ax(j), m = ax(-j); const ang = Math.acos(Math.min(1, p[0]*m[0]+p[1]*m[1]+p[2]*m[2])); out.push(`j ${j}: axes of j and -j ${ang.toExponential(2)} rad apart, level ${ (p[3]-a0[3]).toExponential(2)}`); }
  console.log(`n2 ${n2} n3 ${n3} eps ${eps.toFixed(5)}: axis at j = 0 (${a0.slice(0,3).map((x)=>x.toFixed(3)).join(', ')}); ${out.join('; ')}`);
}
