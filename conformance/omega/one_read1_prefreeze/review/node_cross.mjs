// Off-grid chi (incl. near the crossing 54.74 deg and near but not at 60) and off-grid h; slowest |f|^2 rate of Rz(r h) R_n(e^-h), exact via eigenvalues (power over long N).
const R=(n,e)=>[0,1,2].map(i=>[0,1,2].map(j=>(i===j?e:0)+(1-e)*n[i]*n[j]));
const mm=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
const Rz=t=>[[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
const mv=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
for(const r of [5.25,7.1]) for(const deg of (process.argv[2]||"50,54.7,61").split(",").map(Number)) { const chi=deg*Math.PI/180, h=0.0047;
  const n=[Math.sin(chi),0,Math.cos(chi)], M=mm(Rz(r*h),R(n,Math.exp(-h)));
  let v=[0.3,0.5,0.8]; const N=Math.round(60/h); for(let i=0;i<N;i++) v=mv(M,v); const a1=Math.hypot(...v);
  for(let i=0;i<N;i++) v=mv(M,v); const a2=Math.hypot(...v);
  const rate=-2*Math.log(a2/a1)/N/h, s=Math.sin(chi)**2, pred=Math.min(2*s,2-s);
  console.log(`r ${r} chi ${deg}: rate ${rate.toFixed(4)} pred ${pred.toFixed(4)} rel ${(rate/pred-1).toExponential(2)}`); }
console.log('crossing at', (Math.asin(Math.sqrt(2/3))*180/Math.PI).toFixed(3),'deg');
