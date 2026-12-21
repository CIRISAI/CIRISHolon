// TRIPLE-CELL gate analogues at seen, non-staked points: sectors q32 and q12a only, positive angles only.
import {host} from './h.mjs';
const K='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/';
const {walkers}=await import(K+'engine/kernel/walkers.mjs');
const N=3, th=Math.PI/24, q=-1/3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]], D=[[-s,s],[c,0]];
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,x2,w=1)=>Array.from({length:8},(_,l)=>{const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]);return [w*z[0],w*z[1]];});
const add=(...vs)=>vs[0].map((_,l)=>vs.reduce((t,v)=>[t[0]+v[l][0],t[1]+v[l][1]],[0,0]));
const SEC={q32:prod(U,U,U),q12a:add(prod(U,D,U,Math.SQRT1_2),prod(D,U,U,-Math.SQRT1_2))};
const set=(w,name)=>{const x=w.state;x.fill(0);SEC[name].forEach(([re,im],l)=>{x[2*l]=re;x[2*l+1]=im;});};
const W3=y=>{let p=0;for(let l=0;l<16;l++)p+=y[l]*y[l];return p;};
function P01(y,V){let p=0;for(let a=0;a<V;a++){const base=16*(a+V*a);for(let l=0;l<16;l++)p+=y[base+l]**2;}return p;}
function swap(y,V){let re=0;for(let b=0;b<V;b++)for(let a=0;a<V;a++){const p=16*(a+V*b),qq=16*(b+V*a);
  for(let l=0;l<8;l++){const m=(l&1)|(((l>>1)&1)<<2)|(((l>>2)&1)<<1);re+=y[p+2*l]*y[qq+2*m]+y[p+2*l+1]*y[qq+2*m+1];}}return re;}
const job=process.argv[2];
if(job==='replay'){ // G-TC4 at L=16 q32 on/off, committed host; PAIR_A plant on the scratch host; G-TC5 swap; CELL plant
  const L=16,V=(L/2)**3; const t0=Date.now();
  const on=await walkers({N,L,evenSector:true,relative:true,theta:th,q}); set(on,'q32'); await on.beat();
  const won=W3(on.state), sw=swap(on.state,V), p01=P01(on.state,V); let nn=0; for(const v of on.state) nn+=v*v; await on.close();
  const off=await walkers({N,L,evenSector:true,relative:true,theta:0}); set(off,'q32'); await off.beat(); const woff=W3(off.state); await off.close();
  const hA=await host({N,L,relative:true,theta:th,q}); set(hA,'q32'); hA.beat({pair:0}); const wA=W3(hA.state);
  const hW=await host({N,L,relative:true,theta:th,q}); set(hW,'q32'); hW.beat({wrongWeight:{walker:1,step:0}}); const swW=swap(hW.state,V);
  const hS=await host({N,L,relative:true,theta:th,q}); set(hS,'q12a'); hS.beat(); const swS=swap(hS.state,V);
  const hC=await host({N,L,relative:true,theta:th,q}); set(hC,'q32'); for(let k=0;k<6;k++) hC.collide(); const wC=W3(hC.state);
  console.log(`G-TC4 q32 L=16 beat 1: W3 on ${won.toPrecision(15)} off ${woff.toPrecision(15)} (printed 2.6313e-3, 2.3542e-3); norm err ${Math.abs(nn-1).toExponential(2)}; alike-pair coincidence on ${p01.toPrecision(8)}`);
  console.log(`G-TC4 plant PAIR_A: W3 on ${wA.toPrecision(15)} (printed 2.2619e-3); G-TC6 plant row difference ${(won-wA).toExponential(4)}`);
  console.log(`G-TC5 swap01 q32 on ${sw.toPrecision(15)}; plant as staked (q12a start) ${swS.toPrecision(15)}; dynamics plant (walker 1 hop 0 weight off by one) ${swW.toPrecision(15)}`);
  console.log(`CELL plant (no hops, six pulses) q32: W3 ${wC.toPrecision(15)}; seconds ${((Date.now()-t0)/1000).toFixed(1)}`);
}
if(job==='return'){ // G-TC2 at L=12 q12a: 2 beats out and 2 back; plant hop-13 pulse left out of the inverse
  const L=12; const h=await host({N,L,relative:true,theta:th,q}); set(h,'q12a'); const init=h.state.slice();
  h.beat(); h.beat(); const mid=h.state.slice(); h.beat({inv:true}); h.beat({inv:true});
  let e=0; for(let i=0;i<init.length;i++) e=Math.max(e,Math.abs(h.state[i]-init[i]));
  h.state.set(mid); h.beat({inv:true,skipPulse:13}); h.beat({inv:true,skipPulse:13});
  let ep=0; for(let i=0;i<init.length;i++) ep=Math.max(ep,Math.abs(h.state[i]-init[i]));
  h.state.set(mid); h.beat({inv:true,skipPulse:13}); h.beat({inv:true});
  let ep1=0; for(let i=0;i<init.length;i++) ep1=Math.max(ep1,Math.abs(h.state[i]-init[i]));
  console.log(`G-TC2 q12a L=12, 2 out 2 back: largest component error ${e.toExponential(3)}; plant (hop 13 pulse left out of both inverse beats) ${ep.toExponential(3)}, (of one) ${ep1.toExponential(3)}`);
}
if(job==='shift'){ // q12a at L=12 and L=16 at k*theta, k = 1, 2, 3 (positive angles), contact on minus off
  for(const L of [12,16]){ const V=(L/2)**3;
    const off=await host({N,L,relative:true,theta:0}); set(off,'q12a'); off.beat(); const w0=W3(off.state), p0=P01(off.state,V);
    const out=[];
    for(const k of [1,2,3]){ const h=await host({N,L,relative:true,theta:k*th,q}); set(h,'q12a'); h.beat(); out.push([k,W3(h.state)-w0,P01(h.state,V)-p0]); }
    console.log(`q12a L=${L}: W3 off ${w0.toPrecision(10)}; shifts on-off at k theta: `+out.map(([k,d,dp])=>`k=${k}: W3 ${d.toExponential(5)}, alike pair ${dp.toExponential(4)}`).join('; '));
    const [d1,d2,d3]=out.map(x=>x[1]);
    const a2=(4*d1-d2)/2, b2=(d2-2*d1)/2;           // two-term fit d = a k + b k^2 through k = 1, 2
    // three-term fit d = a k + b k^2 + c k^3 through k = 1,2,3
    const c3=(d3-3*d2+3*d1)/6, b3=(d2-2*d1-6*c3)/2, a3=d1-b3-c3;
    console.log(`   odd part at theta: two-term ${a2.toExponential(4)}, three-term ${(a3+c3).toExponential(4)}; even part: two-term ${b2.toExponential(4)}, three-term ${b3.toExponential(4)}; G-TC3 plant lands at 2 x odd = ${(2*a2).toExponential(3)} / ${(2*(a3+c3)).toExponential(3)} (draft: 8.540e-6)`);
  }
}
