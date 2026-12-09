// Off-grid: J(Phi) vs chi (chi off {15..90 step 15} except we probe the limits 89.0, 89.9 and 0.5 deg, all off-grid). Phi off any mode value.
const R=(n,e)=>[0,1,2].map(i=>[0,1,2].map(j=>(i===j?e:0)+(1-e)*n[i]*n[j]));
const mv=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const rz=(v,a)=>[Math.cos(a)*v[0]-Math.sin(a)*v[1],Math.sin(a)*v[0]+Math.cos(a)*v[1],v[2]];
function P(chi,Phi,c,T,s){ const n=[Math.sin(chi),0,Math.cos(chi)]; let f=n.slice();
  for(let t=0;t<T;t++){ const d=2/T*(1+t/T), h=s*2/T*(1.5-t/T); const b=d*c, a=d*Phi-b;
    f=rz(f,b); f=mv(R(n,Math.exp(-h)),f); f=rz(f,a);} return f[0]*n[0]+f[1]*n[1]+f[2]*n[2]; }
const Phi=3.71, s=1.3;
for(const deg of [0.5,7,22,37,52,67,82,88,89.9]){ const chi=deg*Math.PI/180;
  const D=T=>T*(P(chi,Phi,Phi,T,s)-P(chi,Phi,0,T,s));
  const d1=D(2048), d2=D(4096); console.log(`chi ${deg}: D(15) T=2048 ${d1.toExponential(4)}, T=4096 ${d2.toExponential(4)}, cos*sin^2 ${(Math.cos(chi)*Math.sin(chi)**2).toFixed(4)}`); }
