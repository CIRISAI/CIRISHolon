// NU-LOOP (campaign 118): host arithmetic. The beat as fifteen quaternion turns (sub-step (axis, size) turns by k_axis size / 2,
// applied in time order, later on the left, as lane R's $r_beat), the 36 nodes of NODES.md, and sign det (d v_i / d k_j) by
// central differences (h = 1e-6). usage: node nodes.mjs
// quaternion (w,x,y,z) for U = w - i (x sx + y sy + z sz); rot about axis a by theta: (cos t, sin t e_a)
const mul=(p,q)=>[p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const rot=(a,t)=>{const r=[Math.cos(t),0,0,0]; r[1+a]=Math.sin(t); return r;};
const frame=(r)=>[[r,1],[(r+1)%3,1],[(r+2)%3,2],[(r+1)%3,1],[r,1]];
const BEAT=[...frame(0),...frame(1),...frame(2)];
const FRAME=frame(0);
function U(list,k){let a=[1,0,0,0]; for(const [ax,sz] of list){a=mul(rot(ax,k[ax]*sz/2),a);} return a;}
// sign convention check: U = w - i v.sigma with quaternion product = SU(2) product? (w,x,y,z) <-> w - i(x sx + y sy + z sz): product rule matches quaternion with i-> -i sx ... assume consistent (kernel's sx_mul)
function jac(list,k){const h=1e-6,J=[];for(let j=0;j<3;j++){const kp=[...k],km=[...k];kp[j]+=h;km[j]-=h;const a=U(list,kp),b=U(list,km);J.push([1,2,3].map(i=>(a[i]-b[i])/(2*h)));} return J;} // J[j][i] = dv_i/dk_j
const det=(J)=>J[0][0]*(J[1][1]*J[2][2]-J[1][2]*J[2][1])-J[0][1]*(J[1][0]*J[2][2]-J[1][2]*J[2][0])+J[0][2]*(J[1][0]*J[2][1]-J[1][1]*J[2][0]);
const P=Math.PI, th=Math.asin((Math.sqrt(5)-1)/2);
const nodes=[];
nodes.push(['origin',[0,0,0]]);
for(let a=0;a<3;a++)for(const n of [1,2,4,5]){const k=[0,0,0];k[a]=n*P/3;nodes.push([`axis n=${n} a=${a}`,k]);}
for(let m=1;m<8;m++){const k=[0,1,2].map(i=>(m>>i)&1?P:0);nodes.push([`corner ${k.map(x=>x?'pi':'0').join(',')}`,k]);}
for(let m=0;m<8;m++){const k=[0,1,2].map(i=>(m>>i)&1?-P/2:P/2);nodes.push([`halfpi ${k.map(x=>x>0?'+':'-').join('')}`,k]);}
for(let m=0;m<8;m++){const e=[0,1,2].map(i=>(m>>i)&1?-1:1); if(e[0]*e[1]*e[2]!==-1)continue; nodes.push([`theta ${e.join(',')}`,e.map(x=>x*th)]); nodes.push([`pi-theta ${e.join(',')}`,e.map(x=>x*(P-th))]);}
let sum=0, out=[];
for(const [nm,k] of nodes){const u=U(BEAT,k); const vn=Math.hypot(u[1],u[2],u[3]); const d=det(jac(BEAT,k)); const s=Math.sign(d); sum+=s; out.push(`${nm.padEnd(22)} U0=${u[0].toFixed(3)} |v|=${vn.toExponential(1)} det=${d.toExponential(3)} sign=${s}`);}
console.log(out.join('\n')); console.log('count',nodes.length,'sum of signs',sum);
// sum weighted by U0 sign too
let s2=0; for(const [nm,k] of nodes){const u=U(BEAT,k); s2+=Math.sign(det(jac(BEAT,k)))*Math.sign(u[0]);} console.log('sum of sign(det)*sign(U)',s2);
