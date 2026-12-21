// TRIPLE-CELL-1 (draft 3) replay points on the amended family (SPEC_READER amendment 1, item 3.3).
// New file, made for the amendment; it changes no banked file. Every staked-read rule of the stake is kept:
// no run in d32 with the walk (the two staked runs are the campaign's, after its freeze), no run at a negative angle
// (section 9), no point of the reserve. Rows at 17 significant digits.
//   walkers.mjs (amended: pin 40908bcd..., rs_hit(1, step + 1)) makes every replay value;
//   tri_places_amend.mjs makes the hop-by-hop path of G-TC1 and every plant (hitFn replaces the schedule).
// usage: node stakes_tc_places_amend.mjs
import {walkers} from '../../../../engine/kernel/walkers.mjs';
import {host} from './tri_places_amend.mjs';

const TH=Math.PI/24, Q=-1/3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]], D=[[-s,s],[c,0]];                  // up, down along n; index = bit value (0 = up along z)
const Zd=[[0,0],[1,0]];                                    // down along z
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,x2,w=1)=>Array.from({length:8},(_,l)=>{ const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]); return [w*z[0],w*z[1]]; });
const add=(...vs)=>vs[0].map((_,l)=>vs.reduce((t,v)=>[t[0]+v[l][0],t[1]+v[l][1]],[0,0]));
const SECT={q32:prod(U,U,U),d32:prod(D,D,D),zdown:prod(Zd,Zd,Zd),q12a:add(prod(U,D,U,Math.SQRT1_2),prod(D,U,U,-Math.SQRT1_2))};
const g=x=>x.toPrecision(17), e=x=>x.toExponential(3);
const OLD_B=(h,inv,w)=>w.rs_hit(1,h), OLD_A=(h,inv,w)=>w.rs_hit(0,h);          // the places before the amendment
const EARLY_B=(h,inv,w)=>w.rs_hit(1,h+2);                                        // the amended schedule one sub-step early

function load(w,v) { const x=w.state; x.fill(0); v.forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; }); }
function reads(y,V) { let w3=0,p01=0,norm=0;
  for(let l=0;l<16;l++) w3+=y[l]*y[l];
  for(let b=0;b<V;b++) { const d=16*(b+V*b); for(let l=0;l<16;l++) p01+=y[d+l]**2; }
  for(let i=0;i<y.length;i++) norm+=y[i]*y[i];
  return {w3,p01,norm}; }
async function wk(L,v,{theta=TH,q=Q,beats=1}={}) {
  const w=await walkers({N:3,L,theta,q,evenSector:true,relative:true}); load(w,v);
  for(let b=0;b<beats;b++) await w.beat(); const r=reads(w.state,(L/2)**3); await w.close(); return r; }
async function tri(L,v,{theta=TH,q=Q,schedule='B',hitFn=null,beats=1}={}) {
  const w=await host({N:3,L,theta,qpair:()=>q,schedule,hitFn,kernelTables:true,evenSector:true,relative:true}); load(w,v);
  for(let b=0;b<beats;b++) await w.beat(); const r=reads(w.state,(L/2)**3); await w.close(); return r; }
function rnd(seed) { let t=seed>>>0; return ()=>{ t=(Math.imul(t,1664525)+1013904223)>>>0; return t/4294967296-0.5; }; }

console.log('# TRIPLE-CELL-1 replay points on the amended family: kernel_walkers_simd.wasm 40908bcd, walkers.mjs d3b29aa5,');
console.log('# PAIR_B after sub-steps 2, 3, 7, 8, 12, 13 of the beat (Lean pairB); N = 3, even class, relative coordinates, theta = pi/24, q = -1/3 unless a row says otherwise');

// ---- G-TC1: hop-by-hop path against walkers.mjs beat(), L = 12, 1 beat, seeded random state ----
{
  const L=12, r=rnd(7);
  const a=await walkers({N:3,L,evenSector:true,relative:true}); const n=a.state.length;
  const init=new Float64Array(n); let nn=0; for(let i=0;i<n;i++) { init[i]=r(); nn+=init[i]**2; }
  for(let i=0;i<n;i++) init[i]/=Math.sqrt(nn);
  let zeros=0; for(let i=0;i<n;i++) if(init[i]===0) zeros++;
  a.state.set(init); await a.beat(); const ref=a.state.slice(); await a.close();
  const refB=new Uint8Array(ref.buffer);
  async function path(hitFn,label,kernelTables=true) {
    const w=await host({N:3,L,hitFn,kernelTables,evenSector:true,relative:true}); w.state.set(init);
    await w.beat(false,()=>{}); const y=w.state.slice(); await w.close();
    const yb=new Uint8Array(y.buffer); let bytes=0, big=0, norm=0;
    for(let i=0;i<yb.length;i++) if(yb[i]!==refB[i]) bytes++;
    for(let i=0;i<y.length;i++) { big=Math.max(big,Math.abs(y[i]-ref[i])); norm+=y[i]*y[i]; }
    console.log(`G-TC1 ${label}: ${bytes} of ${yb.length} bytes differ; largest component difference ${e(big)}; norm ${g(norm)}`);
  }
  console.log(`G-TC1 start: seeded random state (LCG seed 7, as gate.mjs), ${n} doubles, ${zeros} zero; walkers.mjs beat() norm after ${g(ref.reduce((t,x)=>t+x*x,0))}`);
  await path(null,'hop-by-hop path (walkers.mjs tables), amended PAIR_B');
  await path(null,'hop-by-hop path with the explorer host Taylor tables, amended PAIR_B (not the stake path)',false);
  await path((h,inv,w)=>w.rs_hit(1,h+1),'old plant "the pulse taken before the hop it follows" (old bit h taken before hop h = bit h + 1 after hop h), which is the amended schedule');
  await path(OLD_B,'candidate plant: the pulse one sub-step late (the old places, bit h after hop h)');
  await path(EARLY_B,'candidate plant: the pulse one sub-step early (bit h + 2 after hop h)');
}

// ---- G-TC2: q12a, L = 12, 2 beats out and 2 back ----
{
  const L=12;
  const w=await walkers({N:3,L,evenSector:true,relative:true}); load(w,SECT.q12a); const init=w.state.slice();
  await w.beat(); await w.beat(); await w.beat(true); await w.beat(true);
  let big=0; const y=w.state; for(let i=0;i<y.length;i++) big=Math.max(big,Math.abs(y[i]-init[i])); await w.close();
  console.log(`G-TC2 walkers.mjs q12a L=12 2 beats out, 2 back: largest component error ${e(big)} (bar 1e-13)`);
  async function plant(skipStep,both,label) {
    let skip=true;
    const h=await host({N:3,L,evenSector:true,relative:true,kernelTables:true,hitFn:(st,inv,k)=>(inv&&skip&&st===skipStep)?0:k.rs_hit(1,st+1)});
    load(h,SECT.q12a); const i0=h.state.slice();
    await h.beat(); await h.beat(); await h.beat(true); skip=both; await h.beat(true);
    let b=0; const z=h.state; for(let i=0;i<z.length;i++) b=Math.max(b,Math.abs(z[i]-i0[i])); await h.close();
    console.log(`G-TC2 plant ${label}: largest component error ${e(b)}`);
  }
  await plant(13,true,'as written, hop 13\'s pulse left out of both inverse beats (no amended PAIR_B pulse follows hop 13: bit 14 is 0)');
  await plant(12,true,'the amended last pulse (after 13 sub-steps, hop 12) left out of both inverse beats');
  await plant(12,false,'the amended last pulse (after 13 sub-steps, hop 12) left out of one inverse beat');
}

// ---- G-TC3: the positive-angle runs only (the image run at -theta is made after the freeze, section 9) ----
{
  const a=await wk(12,SECT.q12a), b=await wk(12,SECT.q12a,{q:1/3}), off=await wk(12,SECT.q12a,{theta:0});
  console.log(`G-TC3 q12a L=12 beat 1 (theta, -1/3): W3 ${g(a.w3)} alike ${g(a.p01)}; off: W3 ${g(off.w3)} alike ${g(off.p01)}`);
  console.log(`G-TC3 plant q12a L=12 beat 1 (theta, +1/3): W3 ${g(b.w3)} alike ${g(b.p01)}; landing |W3 difference| ${g(Math.abs(a.w3-b.w3))}, alike ${g(Math.abs(a.p01-b.p01))}`);
  console.log('G-TC3 image run at -theta (total spin -1/2 along n): not made; the stake makes no run at a negative angle before its freeze (section 9)');
}

// ---- G-TC4: q32, L = 16, beat 1, on and off; plant PAIR_A ----
{
  const on=await wk(16,SECT.q32), off=await wk(16,SECT.q32,{theta:0});
  console.log(`G-TC4 walkers.mjs q32 L=16 beat 1 on: W3 ${g(on.w3)} alike ${g(on.p01)} norm ${g(on.norm)}`);
  console.log(`G-TC4 walkers.mjs q32 L=16 beat 1 off: W3 ${g(off.w3)} alike ${g(off.p01)} norm ${g(off.norm)}`);
  console.log(`G-TC4 F(-1) = W3 on - W3 off = ${g(on.w3-off.w3)} (G-TC6's denominator D)`);
  const pa=await tri(16,SECT.q32,{schedule:'A'}), pb=await tri(16,SECT.q32,{schedule:'B'});
  console.log(`G-TC4 hop-by-hop host, amended PAIR_B: W3 ${g(pb.w3)} (|minus walkers.mjs| ${e(Math.abs(pb.w3-on.w3))}) alike ${g(pb.p01)}`);
  console.log(`G-TC4 plant, amended PAIR_A (after sub-steps 1, 4, 6, 9, 11, 14): W3 ${g(pa.w3)} alike ${g(pa.p01)}; landing ${g(Math.abs(pa.w3-on.w3))} from the replay`);
  const ob=await tri(16,SECT.q32,{hitFn:OLD_B}), oa=await tri(16,SECT.q32,{hitFn:OLD_A});
  console.log(`G-TC4 control, the old places on the rebuilt binary: PAIR_B W3 ${g(ob.w3)} alike ${g(ob.p01)}; PAIR_A W3 ${g(oa.w3)}`);
}

// ---- G-TC8: (a) the d32 start against its definition (no walk); the plant's start; (b) not made ----
{
  const sn=(v,j)=>{ // <sigma . n> on walker j from the 8 amplitudes, n = (1,1,1)/sqrt3; bit of walker j = 2 - j
    const bit=1<<(2-j); let x=0,y=0,z=0;
    for(let l=0;l<8;l++) { const [ar,ai]=v[l]; const p=ar*ar+ai*ai; z+=(l&bit)?-p:p;
      if(!(l&bit)) { const [br,bi]=v[l|bit]; x+=2*(ar*br+ai*bi); y+=2*(ar*bi-ai*br); } }
    return (x+y+z)/Math.sqrt(3); };
  for(const k of ['d32','zdown']) { const v=SECT[k], nrm=v.reduce((t,[a,b])=>t+a*a+b*b,0);
    console.log(`G-TC8 (a) start ${k}: <sigma.n> walkers 0, 1, 2 = ${[0,1,2].map(j=>g(sn(v,j))).join(', ')}; norm ${g(nrm)}`); }
  const zoff=await wk(16,SECT.zdown,{theta:0}), qoff=await wk(16,SECT.q32,{theta:0});
  console.log(`G-TC8 plant (z-down start, contact off, L=16, beat 1): W3 ${g(zoff.w3)} alike ${g(zoff.p01)}; against q32 off W3 ${g(qoff.w3)} alike ${g(qoff.p01)}: ${g(zoff.w3-qoff.w3)} and ${g(zoff.p01-qoff.p01)}`);
  console.log('G-TC8 (b) d32 with the contact off at L=16, beat 1: not made; it is one of the two staked runs (section 9)');
}

// ---- the q32 curve F(t) = W3(q32, on) - W3(q32, off), L = 16, beat 1, theta q = t pi/72, at the record's seen points ----
{
  const off=(await wk(16,SECT.q32,{theta:0})).w3, F={};
  for(const [t,th,q] of [[-24,24*TH,Q],[-6,6*TH,Q],[-1,TH,Q],[0,TH,0],[2,TH,2/3]]) { const r=await wk(16,SECT.q32,{theta:th,q}); F[t]=r.w3-off;
    console.log(`F(${t}) [theta = ${th/TH} pi/24, q = ${q.toFixed(6)}]: W3 on ${g(r.w3)}, F ${g(F[t])}`); }
  const lag=(pts,x)=>pts.reduce((s,[xi,yi],i)=>s+yi*pts.reduce((p,[xj],j)=>j===i?p:p*(x-xj)/(xi-xj),1),0);
  const P=ts=>ts.map(t=>[t,F[t]]);
  for(const [lab,ts] of [['chord through 0, 2',[0,2]],['quadratic through -1, 0, 2',[-1,0,2]],['cubic through -6, -1, 0, 2',[-6,-1,0,2]],['quartic through -24, -6, -1, 0, 2',[-24,-6,-1,0,2]]]) {
    const f1=lag(P(ts),1); console.log(`interpolant (arithmetic on the rows above) ${lab}: F(+1) ${e(f1)}, m = F(+1)/F(-1) ${(f1/F[-1]).toFixed(3)}, W3 = W3off + F(+1) ${e(off+f1)}`); }
}
