// Slowest |f|^2 rate of the beat map Rz(r h) R_n(e^-h), in units of h, against min(2 sin^2 chi, 2 - sin^2 chi).
// Off-grid chi and h only (the grid is 15, 30, 45, 60, 75, 90 degrees; h in {0.005, 0.01, 0.02, 0.04, 0.08} and 2/512).
const R=(n,e)=>[0,1,2].map(i=>[0,1,2].map(j=>(i===j?e:0)+(1-e)*n[i]*n[j]));
const mm=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
const Rz=t=>[[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
const mv=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
let worst={};
for (const chi of [0.27,0.51,0.80,1.02,1.30,1.55]) for (const h of [0.0037,0.0113]) for (const r of [5.25,10.5,40.3]) {
  const n=[Math.sin(chi),0,Math.cos(chi)], M=mm(Rz(r*h),R(n,Math.exp(-h)));
  let v=[0.3,0.5,0.8]; const N=Math.round(30/h); for(let i=0;i<N;i++) v=mv(M,v); const a1=Math.hypot(...v);
  for(let i=0;i<N;i++) v=mv(M,v); const a2=Math.hypot(...v);
  // the xy pair rotates; average over a period is handled by using |v| over long N
  const rate=-2*Math.log(a2/a1)/N/h, s=Math.sin(chi)**2, pred=Math.min(2*s,2-s);
  const rel=rate/pred-1; const key=`r=${r}`; worst[key]=Math.max(worst[key]||0,Math.abs(rel));
  console.log(`chi ${chi} h ${h} r ${r}: ${rate.toFixed(4)} pred ${pred.toFixed(4)} rel ${rel.toExponential(2)}`);
}
console.log('worst relative departure by turn-to-width ratio r:', JSON.stringify(worst));
