// Landing values of plants P8 and P10, off every staked point (K = 17, p = 0.4, kappa = 0.05 for P10; K = 17, kappa = 0.7 for P8).
// A Node port of walk.rs (source, tick_data, edges_geo), two_sector.rs (edges_tau, sector_walk's readop) and frame_sixteen.rs (trace).
const Z0=1e-2, Z1=60, NZ=8000;
const geom=(a,b,n)=>{const la=Math.log(a),lb=Math.log(b);const v=[...Array(n)].map((_,i)=>Math.exp(la+(lb-la)*i/(n-1)));v[0]=a;v[n-1]=b;return v;};
function bks(n,z){ // e^z K_n(z) = int_0^inf exp(-z(cosh t - 1)) cosh(n t) dt
  let s=0; const dt=0.01; for(let t=0;t<40;t+=dt){ const f=x=>Math.exp(-z*(Math.cosh(x)-1))*Math.cosh(n*x); const v=(f(t)+f(t+dt))/2*dt; s+=v; if(v<1e-18*s) break;} return s; }
const interp=(x,xp,fp)=>{const n=xp.length; if(x<=xp[0])return fp[0]; if(x>=xp[n-1])return fp[n-1]; let lo=0,hi=n-1; while(hi-lo>1){const m=(lo+hi)>>1; if(xp[m]<=x)lo=m; else hi=m;} const t=(x-xp[lo])/(xp[lo+1]-xp[lo]); return fp[lo]+t*(fp[lo+1]-fp[lo]);};
function source(k){ const z=geom(Z0,Z1,NZ); const k1=z.map(v=>bks(1,v)), k2=z.map(v=>bks(2,v));
  const w=z.map((v,i)=>0.25*k*v**3*k1[i]*Math.exp(-v)); const x=Array(NZ).fill(0);
  for(let i=0;i<NZ-1;i++){const zm=Math.sqrt(z[i+1]*z[i]),h=z[i+1]-z[i],k1m=bks(1,zm),k2m=bks(2,zm),dm=k*zm*k1m/k2m,fm=0.5*zm*zm*k1m*Math.exp(-zm),e=Math.exp(-dm*h); x[i+1]=x[i]*e+fm*(1-e)/dm;}
  const g=z.map((v,i)=>k*v*k1[i]/k2[i]*x[i]); const wc=Array(NZ).fill(0); for(let i=1;i<NZ;i++) wc[i]=wc[i-1]+0.5*(w[i]+w[i-1])*(z[i]-z[i-1]);
  return {z,g,w,wc}; }
function ticks(s,edges){ const om=[],sv=[],h=[]; for(let t=0;t<edges.length-1;t++){const a=edges[t],b=edges[t+1]; const zz=[a,...s.z.filter(v=>v>a&&v<b),b];
  const gg=zz.map(v=>interp(v,s.z,s.g)), ww=zz.map(v=>interp(v,s.z,s.wc)); const last=ww[ww.length-1]; const f=zz.map((v,i)=>gg[i]*Math.exp(-(last-ww[i])));
  let tr=0; for(let i=0;i<zz.length-1;i++) tr+=0.5*(f[i]+f[i+1])*(zz[i+1]-zz[i]); om.push(last-ww[0]); sv.push(tr); h.push(b-a);} return {om,sv,h}; }
function decays(s,edges){ const t=ticks({z:s.z,g:s.g,w:s.w,wc:Array(NZ).fill(0)},edges); return t.sv.reduce((a,b)=>a+b,0); }
const edgesTau=(n,zmin,zmax)=>{const e=[zmin]; for(let k=1;;k++){const v=Math.sqrt(zmin*zmin+2*k/n); if(v>=zmax*(1-1e-12))break; e.push(v);} e.push(zmax); return e;};
const edgesGeo=n=>{const e=[Z0]; for(let k=Math.ceil(n*Math.log(Z0));k<=Math.floor(n*Math.log(Z1));k++){const v=Math.exp(k/n); if(v>Z0*(1+1e-12)&&v<Z1*(1-1e-12)) e.push(v);} e.push(Z1); return e;};
const eq=0.5;
// P10: frame_sixteen's trace with the read width multiplied by (1 + ramp j/3) at moment j
function trace(t,j,b,p,kap,ramp){ const s2=2*Math.sqrt(p*(1-p)),c2=2*p-1,v3=[s2,-s2,c2],m=t.h.length; const width=k=>k<m?t.h.slice(k,Math.min(k+3,m)).reduce((a,c)=>a+c,0):0;
  const y=[eq,eq,0]; const rd=hh=>{const c=0.5*s2*(y[0]-y[1])+c2*y[2], f=(Math.exp(-kap*(1+ramp*j/3)*hh)-1)*c; for(let i=0;i<3;i++) y[i]+=f*v3[i];};
  for(let k=0;k<m;){const q=Math.min(3,m-k), w=width(k+3*b), at=Math.min(j,q); for(let i=0;i<q;i++){ if(i===at) rd(w); y[0]=eq+(y[0]-eq)*Math.exp(-t.om[k+i])+t.sv[k+i]; y[2]*=Math.exp(-0.5*t.om[k+i]); } if(at===q) rd(w); k+=q;}
  return y[0]+y[1]-2*eq; }
const K=17, s=source(K);
for(const ramp of [0,0.2]){ const p=0.4,kap=0.05; const rungs=[32,64,128].map(n=>{const e=edgesTau(3*n,Z0,Z1); return [n,ticks(s,e),decays(s,e)];});
  const A=(j,b)=>{const f=rungs.map(([n,t,d])=>0.5*n*(trace(t,j,b,p,kap,ramp)-trace(t,3,0,p,kap,ramp))/d); return 2*f[2]-f[1];};
  const X=A(0,0); const rows=[]; let worst=0; for(const b of [0,1]) for(const j of [3,2,1,0]){ const off=b+(3-j)/3; if(off===0) continue; const r=A(j,b)/X; worst=Math.max(worst,Math.abs(r/off-1)); rows.push(`${off.toFixed(3)}:${r.toFixed(5)}`);}
  console.log(`P10 ramp ${ramp}: unit X ${X.toExponential(4)}; excess/unit by offset ${rows.join(' ')}; worst relative departure ${(100*worst).toFixed(3)} %`); }
// P8: at p = 1 the read damps the population difference (plant) instead of the coherence
for(const plant of [false,true]){ const kap=0.7, e=edgesGeo(64), t=ticks(s,e), d=decays(s,e);
  const run=re=>{const y=[eq,eq,0]; for(let k=0;k<t.h.length;k++){ const rd=()=>{ const ee=Math.exp(-kap*t.h[k]); if(plant){const c=(y[0]-y[1])/2, f=(ee-1)*c; y[0]+=f; y[1]-=f;} else { y[2]*=ee; } };
     const ev=()=>{y[0]=eq+(y[0]-eq)*Math.exp(-t.om[k])+t.sv[k]; y[2]*=Math.exp(-0.5*t.om[k]);}; if(re){rd();ev();} else {ev();rd();} } return y[0]+y[1]-2*eq;};
  console.log(`P8 ${plant?'plant':'clean'}: net per decay (ER - RE) at p = 1 ${((run(false)-run(true))/d).toExponential(4)}`); }
