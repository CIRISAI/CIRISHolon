// Does the walk close under the tier map? One fine beat (3 frames, axes turned) at momentum kappa per site,
// against one coarse frame (sites 3x as wide) at momentum 3 kappa. 2x2 algebra per plane wave; no encounter.
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
function mm(A,B){ const R=[[0,0],[0,0],[0,0],[0,0]]; for(let i=0;i<2;i++)for(let j=0;j<2;j++){let s=[0,0];for(let k=0;k<2;k++)s=add(s,mul(A[i*2+k],B[k*2+j]));R[i*2+j]=s;} return R; }
const I2=[[1,0],[0,0],[0,0],[1,0]], sx=[[0,0],[1,0],[1,0],[0,0]], sy=[[0,0],[0,-1],[0,1],[0,0]], sz=[[1,0],[0,0],[0,0],[-1,0]], sig=[sx,sy,sz];
const hop=(k,a,w)=>{ const c=Math.cos(w*k[a]), s=Math.sin(w*k[a]); return I2.map((z,i)=>[c*z[0]+s*sig[a][i][1], c*z[1]-s*sig[a][i][0]]); }; // exp(-i w k_a sigma_a), k per site
const HOPS=[[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
function prod(k,hops){ let U=I2; for(const [a,w] of hops) U=mm(hop(k,a,w),U); return U; }
const frob=(A,B)=>Math.sqrt(A.reduce((s,z,i)=>s+(z[0]-B[i][0])**2+(z[1]-B[i][1])**2,0));
const dirs={ '(1,0,0)':[1,0,0], '(1,1,0)/r2':[Math.SQRT1_2,Math.SQRT1_2,0], '(1,1,1)/r3':[1,1,1].map(x=>x/Math.sqrt(3)), '(2,1,-1)/r6':[2,1,-1].map(x=>x/Math.sqrt(6)), '(0.36,0.48,0.8)':[0.36,0.48,0.8] };
console.log('defect = || beat(kappa) - frame0(3 kappa) ||_F  (fine beat against coarse frame), and against coarse frames 1, 2');
for(const [name,n] of Object.entries(dirs)) {
  const rows=[];
  for(const r of [0.4,0.2,0.1,0.05,0.025,0.0125]) {
    const k=n.map(x=>r*x), K=k.map(x=>3*x);
    const Ub=prod(k,HOPS);
    const d0=frob(Ub,prod(K,HOPS.slice(0,5))), d1=frob(Ub,prod(K,HOPS.slice(5,10))), d2=frob(Ub,prod(K,HOPS.slice(10,15)));
    // also three beats against one coarse beat
    let U3=mm(Ub,mm(Ub,Ub)); const Dbb=frob(U3,prod(K,HOPS));
    rows.push({r, d_frame0:d0.toExponential(3), 'd0/r^3':(d0/r**3).toFixed(4), d_frame1:d1.toExponential(3), d_frame2:d2.toExponential(3), '3beats_vs_coarse_beat':Dbb.toExponential(3), 'D/r^3':(Dbb/r**3).toFixed(4)});
  }
  console.log(name); console.table(rows);
}
