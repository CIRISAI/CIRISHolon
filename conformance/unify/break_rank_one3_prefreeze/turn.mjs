// scratch arithmetic, off the staked point (L = 15): how a turn of one direction splits the three copies
const orders = [[0,1,2],[1,2,0],[2,0,1]];
const SUBS = orders.flatMap(([a,b,c]) => [[a,1],[b,1],[c,2],[b,1],[a,1]]);
const mul = (p,q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const rot = (a,t) => { const q=[Math.cos(t),0,0,0]; q[a+1] = -Math.sin(t); return q; }; // exp(-i t sigma_a) as a unit quaternion
const beat = (k, eps, axes) => { let acc=[1,0,0,0]; for (const [a,s] of SUBS) { const size = 3*s*(axes.includes(a)?1+eps:1); acc = mul(rot(a, k[a]*size/2), acc); } return acc; };
const omega = (q) => Math.atan2(Math.hypot(q[1],q[2],q[3]), q[0]); // eigenphases are +- omega
const L = 15, m = [1,2,4];
for (const axes of [[0],[0,1,2]]) {
  console.log('turned axes', axes.join(','));
  for (const eps of [0, 1e-4, 2e-4, 4e-4, 1e-3]) {
    const E = [0,1,2].map(r => omega(beat(m.map(x => 2*Math.PI*x/L + 4*Math.PI*r/3), eps, axes)));
    const nrm = [0,1,2].map(r => { const q = beat(m.map(x => 2*Math.PI*x/L + 4*Math.PI*r/3), eps, axes); const s = Math.hypot(q[1],q[2],q[3]); return [q[1]/s,q[2]/s,q[3]/s].map(x=>x.toFixed(6)).join(' '); });
    console.log(eps, E.map(e => e.toFixed(9)).join(' '), ' d10', ((E[1]-E[0])/(eps||1)).toFixed(6), ' d20', ((E[2]-E[0])/(eps||1)).toFixed(6), ' ratio', eps ? ((E[2]-E[0])/(E[1]-E[0])).toFixed(6) : '-', '| axes', nrm.join(' ; '));
  }
}
