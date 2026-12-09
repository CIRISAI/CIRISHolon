// Off-grid chi near (not on) the grid; scan Phi for sign changes of D(15). T=1024, s=1.
const R=(n,e)=>[0,1,2].map(i=>[0,1,2].map(j=>(i===j?e:0)+(1-e)*n[i]*n[j]));
const mv=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const rz=(v,a)=>[Math.cos(a)*v[0]-Math.sin(a)*v[1],Math.sin(a)*v[0]+Math.cos(a)*v[1],v[2]];
function P(chi,Phi,c,T,s){ const n=[Math.sin(chi),0,Math.cos(chi)]; let f=n.slice();
  for(let t=0;t<T;t++){ const d=2/T*(1+t/T), h=s*2/T*(1.5-t/T); const b=d*c, a=d*Phi-b;
    f=rz(f,b); f=mv(R(n,Math.exp(-h)),f); f=rz(f,a);} return f[0]*n[0]+f[1]*n[1]+f[2]*n[2]; }
for(const s of [0.6,1.7]) for(const deg of [14,31,46,59,76,89]){ const chi=deg*Math.PI/180; let prev=null, zs=[], mn=1e9;
  for(let Phi=0.05;Phi<=30;Phi+=0.05){ const D=1024*(P(chi,Phi,Phi,1024,s)-P(chi,Phi,0,1024,s)); mn=Math.min(mn,Math.abs(D));
    if(prev!==null && Math.sign(D)!==Math.sign(prev)) zs.push(Phi.toFixed(2)); prev=D; }
  console.log(`s ${s} chi ${deg}: sign changes at Phi ~ [${zs.join(',')}], min|D| ${mn.toExponential(2)}`); }
