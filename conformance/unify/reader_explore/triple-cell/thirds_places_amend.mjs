// DISC-04 on a run: three walkers in plane waves of momenta k, sigma k, sigma^2 k (the closed triple),
// full coordinates, exact walkers kernel. The turn of one sub-step of one walker is read from the state as
// 1 - Re<before|after> over that walker's single shift (gturn = 1 - cos(size*k_axis) on a wave).
// usage: node thirds.mjs L t1 t2 t3 [contact 0|1] [linkAxis linkAngle]
import {host} from './tri_places_amend.mjs';
const L=Number(process.argv[2]??3), t=[3,4,5].map(i=>Number(process.argv[i]??[1,0,0][i-3]));
const contact=Number(process.argv[6]??0), linkAxis=Number(process.argv[7]??-1), linkAngle=Number(process.argv[8]??0);
const N=3, V=L**3, lanes=8, kq=t.map(x=>2*Math.PI*x/L);
const sigma=k=>[k[1],k[2],k[0]];           // the next colour: axes turned one place
const ks=[kq,sigma(kq),sigma(sigma(kq))];  // walker j carries sigma^j k
const links=linkAxis>=0?[0,1,2].map(()=>[0,1,2].map(a=>a===linkAxis?linkAngle:0)):null;
const w=await host({N,L,theta:contact?Math.PI/24:0,schedule:'B',links,memoryMiB:1024});
// spins: three different product spinors, to show the score does not depend on the spin
const spin=[[[0.6,0],[0.8,0]],[[Math.SQRT1_2,0],[0,Math.SQRT1_2]],[[0.28,0],[0,-0.96]]];
const x=w.state; const ph=new Float64Array(2*V*3);
for(let j=0;j<3;j++) for(let sIdx=0;sIdx<V;sIdx++) { const X=sIdx%L,Y=Math.floor(sIdx/L)%L,Z=Math.floor(sIdx/(L*L));
  const a=ks[j][0]*X+ks[j][1]*Y+ks[j][2]*Z; ph[2*(j*V+sIdx)]=Math.cos(a); ph[2*(j*V+sIdx)+1]=Math.sin(a); }
const nrm=V**-1.5; const mul=(a,b,c,d)=>[a*c-b*d,a*d+b*c];
for(let s2=0;s2<V;s2++) for(let s1=0;s1<V;s1++) for(let s0=0;s0<V;s0++) {
  let [re,im]=mul(ph[2*s0],ph[2*s0+1],ph[2*(V+s1)],ph[2*(V+s1)+1]); [re,im]=mul(re,im,ph[2*(2*V+s2)],ph[2*(2*V+s2)+1]);
  const base=2*lanes*(s0+V*(s1+V*s2));
  for(let l=0;l<8;l++) { const a=spin[0][(l>>2)&1], b=spin[1][(l>>1)&1], c=spin[2][l&1];
    let [sr,si]=mul(a[0],a[1],b[0],b[1]); [sr,si]=mul(sr,si,c[0],c[1]); const [zr,zi]=mul(re,im,sr,si);
    x[base+2*l]=nrm*zr; x[base+2*l+1]=nrm*zi; }
}
const score=Array.from({length:15},()=>[0,0,0]), axisOf=[], sizeOf=[];
await w.beat(false,(step,j,before,after,a,weight)=>{
  let re=0; for(let i=0;i<before.length;i++) re+=before[i]*after[i];
  score[step][j]=1-re; axisOf[step]=a; sizeOf[step]=weight;
});
let norm=0; const y=w.state; for(let i=0;i<y.length;i++) norm+=y[i]*y[i];
await w.close();
// against the formula 1 - cos(size*(k_axis + link))
let worst=0, worstMinus=0;
for(let h=0;h<15;h++) for(let j=0;j<3;j++) { const a=axisOf[h], A=links?links[j][a]:0;
  worst=Math.max(worst,Math.abs(score[h][j]-(1-Math.cos(sizeOf[h]*(ks[j][a]+A)))));
  worstMinus=Math.max(worstMinus,Math.abs(score[h][j]-(1-Math.cos(sizeOf[h]*(ks[j][a]-A))))); }
const Y=(r,sh=0)=>kq.reduce((s,k)=>s+1-Math.cos(r*(k+sh)),0);
const Y1=Y(1), Y2=Y(2), Phi=4*Y1+Y2;
const frame=m=>{ let s=0; for(let h=5*m;h<5*m+5;h++) for(let j=0;j<3;j++) s+=score[h][j]; return s; };
const lone=j=>{ const c=[0,1,2].map(m=>{ let s=0; for(let h=5*m;h<5*m+5;h++) s+=score[h][j]; return s; }); const tot=c[0]+c[1]+c[2]; return c.map(v=>v/tot); };
const fr=[0,1,2].map(frame), tot=fr[0]+fr[1]+fr[2];
console.log(`# L=${L} full coordinates, N=3, k=2pi*(${t})/${L} per site, contact ${contact?'ON (pi/24, q=-1/3, PAIR_B)':'OFF'}, link ${links?`axis ${linkAxis} angle ${linkAngle} per site on all three`:'none'}; norm2 after the beat ${norm.toFixed(14)}`);
console.log(`max |run score - (1-cos(size*(k+A)))| = ${worst.toExponential(2)}; with the other sign of A: ${worstMinus.toExponential(2)}`);
console.log(`Y1=${Y1.toFixed(12)} Y2=${Y2.toFixed(12)} Phi=4Y1+Y2=${Phi.toFixed(12)}; run frame totals of the triple: ${fr.map(v=>v.toFixed(12)).join(' ')}`);
console.log(`triple's frame shares (run): ${fr.map(v=>(v/tot).toFixed(12)).join(' ')}; minus 1/3: ${fr.map(v=>(v/tot-1/3).toExponential(3)).join(' ')}`);
for(let j=0;j<3;j++) console.log(`  lone walker ${j} (k=${ks[j].map(v=>(v*L/2/Math.PI).toFixed(0))}) frame shares: ${lone(j).map(v=>v.toFixed(6)).join(' ')}`);
// the record's weighting: multiply one axis's scores by 1+eps (ThirdsWeight.gW), applied to the run's scores
for(const b of [0,1,2]) for(const eps of [-0.5,0.1,1,3]) {
  const fw=[0,1,2].map(m=>{ let s=0; for(let h=5*m;h<5*m+5;h++) for(let j=0;j<3;j++) s+=(axisOf[h]===b?1+eps:1)*score[h][j]; return s; });
  const tw=fw[0]+fw[1]+fw[2], sh=fw.map(v=>v/tw-1/3), z=eps*(2*Y1-Y2)/(3*Phi*(3+eps));
  if(!links&&!contact) console.log(`  weight axis ${b} by 1+eps, eps=${eps}: shifts ${sh.map(v=>v.toFixed(12)).join(' ')}; record z=${z.toFixed(12)}; doubled frame is ${(b+1)%3}`);
}
if(links) { const b=linkAxis, sh=fr.map(v=>v/tot-1/3), YA1=Y(1,-linkAngle), YA2=Y(2,-linkAngle), PhiA=4*YA1+YA2;
  const z=(2*YA1-YA2-(2*Y1-Y2))/(3*(2*Phi+PhiA));
  console.log(`  link along axis ${b}, A=${linkAngle}: shifts of the triple's shares ${sh.map(v=>v.toFixed(12)).join(' ')}; formula z_link=${z.toFixed(12)} (frame ${(b+1)%3} takes -2z)`); }
// per-WALKER shares of the triple's whole turn over the beat (not per frame): unweighted, and with axis 2 weighted by 1+eps
{ const per=eps=>{ const c=[0,1,2].map(j=>{ let s=0; for(let h=0;h<15;h++) s+=(axisOf[h]===2?1+eps:1)*score[h][j]; return s; }); const T=c[0]+c[1]+c[2]; return c.map(v=>v/T-1/3); };
  console.log(`  per-walker shares of the beat minus 1/3: unweighted ${per(0).map(v=>v.toExponential(3)).join(' ')}; axis 2 weighted eps=1: ${per(1).map(v=>v.toFixed(9)).join(' ')}`); }
