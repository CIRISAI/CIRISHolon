// How far the first-order node rate (|f|^2 slow rate = (2 - sin^2 chi) h) sits from the exact eigen-rate
// when the turn per beat is phi = r h, r >= 5.25 (NODES-READ-1's smallest G gives r = 1.5 G = 5.25). Off-grid chi only.
const R=(n,e)=>[0,1,2].map(i=>[0,1,2].map(j=>(i===j?e:0)+(1-e)*n[i]*n[j]));
const mm=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
const Rz=t=>[[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
const mv=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
for (const chi of [0.37, 0.91, 1.43]) for (const h of [0.0031, 0.0113]) for (const r of [5.25, 9.1, 40.3]) {
  const n=[Math.sin(chi),0,Math.cos(chi)], M=mm(Rz(r*h),R(n,Math.exp(-h)));
  let Mk=[[1,0,0],[0,1,0],[0,0,1]]; const N=Math.round(8/h); for(let i=0;i<N;i++) Mk=mm(M,Mk);
  // slow xy rate: norm growth of the xy part from an xy start, late-time
  let v=[1,0,0]; for(let i=0;i<N;i++) v=mv(M,v); const a1=Math.hypot(v[0],v[1]); for(let i=0;i<N;i++) v=mv(M,v); const a2=Math.hypot(v[0],v[1]);
  const rate=-Math.log(a2/a1)/N*2/h; console.log(`chi ${chi} h ${h} r ${r}: |f|^2 xy rate/h ${rate.toFixed(4)} pred ${(2-Math.sin(chi)**2).toFixed(4)} rel ${((rate/(2-Math.sin(chi)**2))-1).toExponential(2)}`);
}
