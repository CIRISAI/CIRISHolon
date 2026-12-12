// scratch, off the staked point: is V-C's beat the same at q = 2 pi j / 3 for all six j (and not only at 4 pi r / 3)?
const orders = [[0,1,2],[1,2,0],[2,0,1]];
const SUBS = orders.flatMap(([a,b,c]) => [[a,1],[b,1],[c,2],[b,1],[a,1]]);
const mul = (p,q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const rot = (a,t) => { const q=[Math.cos(t),0,0,0]; q[a+1] = Math.sin(t); return q; };
const beat = (k, eps) => { let acc=[1,0,0,0]; for (const [a,s] of SUBS) { const size = 3*s*(a===0?1+eps:1); acc = mul(rot(a, k[a]*size/2), acc); } return acc; };
const k0 = [1,2,4].map(x => 2*Math.PI*x/15);
for (const eps of [0, 2e-5]) { console.log('eps', eps); for (let j = 0; j < 6; j++) { const q = beat(k0.map(x => x + 2*Math.PI*j/3), eps); const w = Math.atan2(Math.hypot(q[1],q[2],q[3]), q[0]); console.log(j, q.map(x => x.toFixed(9)).join(' '), 'omega', w.toFixed(9)); } }
