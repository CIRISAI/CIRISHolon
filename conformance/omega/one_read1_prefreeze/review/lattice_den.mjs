// Off-grid chi and width scale s: lattice denominator sum_k D_k(15) over the 4,096 half-offset modes, and how many modes have |D_k(15)| below 1% of the mean |D|.
// T = 512 single run (no Richardson; this is a sign/scale probe, not a staked read).
const SUBS=[[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const T=512;
function D(chi,Phi,s){ const n=[Math.sin(chi),0,Math.cos(chi)];
  const run=c=>{ let f=n.slice(); for(let t=0;t<T;t++){ const d=2/T*(1+t/T), h=s*2/T*(1.5-t/T), e=Math.exp(-h);
      let b=d*c,a=d*Phi-b; let x=Math.cos(b)*f[0]-Math.sin(b)*f[1], y=Math.sin(b)*f[0]+Math.cos(b)*f[1], z=f[2];
      const dn=x*n[0]+y*n[1]+z*n[2]; x=e*x+(1-e)*dn*n[0]; y=e*y+(1-e)*dn*n[1]; z=e*z+(1-e)*dn*n[2];
      f=[Math.cos(a)*x-Math.sin(a)*y, Math.sin(a)*x+Math.cos(a)*y, z]; } return f[0]*n[0]+f[1]*n[1]+f[2]*n[2]; };
  return T*(run(Phi)-run(0)); }
const phis=[]; for(let i=0;i<4096;i++){ const m=[Math.floor(i/256),Math.floor(i/16)%16,i%16].map(x=>2*Math.PI*(x+0.5)/16);
  phis.push(SUBS.reduce((s,[a,c])=>s+1-Math.cos(c*m[a]),0)); }
const uniq=[...new Set(phis.map(p=>p.toFixed(12)))].map(Number);
const cnt={}; phis.forEach(p=>{const k=p.toFixed(12); cnt[k]=(cnt[k]||0)+1;});
for(const s of [0.6,1.7]) for(const deg of (process.argv[2]||"14,37,52,67,82").split(",").map(Number)){ const chi=deg*Math.PI/180; let sum=0, sabs=0; const ds=[];
  for(const p of uniq){ const d=D(chi,p,s); ds.push([d,cnt[p.toFixed(12)]]); sum+=d*cnt[p.toFixed(12)]; sabs+=Math.abs(d)*cnt[p.toFixed(12)]; }
  const small=ds.filter(([d])=>Math.abs(d)<0.01*sabs/4096).reduce((a,[,c])=>a+c,0);
  console.log(`s ${s} chi ${deg}: sum D ${sum.toExponential(3)}, sum|D| ${sabs.toExponential(3)}, ratio ${(sum/sabs).toFixed(3)}, modes with |D|<1% of mean: ${small}`); }
console.log('distinct Phi', uniq.length);
