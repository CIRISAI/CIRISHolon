// TRIPLE-CELL-1, a gate on the staked start and its free read: the plant's landing, off every staked point.
// Through walkers.mjs as committed: N = 3, relative coordinates, even class, L = 16, 1 beat.
// Runs: q32 off and q32 on at (pi/24, -1/3) (seen: G-TC4's replay, to validate this script), and the planted
// start, all three spins down along z, contact off. No run in d32, none at a negative angle.
import {walkers} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/walkers.mjs';
const N=3, L=16, side=L/2, V=side**3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]]; // up along n; index = bit value (0 = up along z)
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,x2)=>Array.from({length:8},(_,l)=>mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]));
const Zd=[[0,0],[1,0]]; // down along z
const starts={q32:prod(U,U,U), zdown:prod(Zd,Zd,Zd)};
function read(y){ let w3=0,pair=0,norm=0;
  for(let b=0;b<V;b++) for(let a=0;a<V;a++){ const base=16*(a+V*b); let p=0; for(let l=0;l<16;l++){ const t=y[base+l]; p+=t*t; }
    norm+=p; if(a===b) pair+=p; if(a===0&&b===0) w3+=p; }
  return {w3,pair,norm}; }
// <sigma.n> on each walker of the start (tuple 0)
function sn(v){ const out=[]; const s3=1/Math.sqrt(3);
  for(let j=0;j<3;j++){ const bit=1<<(N-1-j); let x=0,y=0,z=0;
    for(let l=0;l<8;l++){ if(l&bit) continue; const [ar,ai]=v[l],[br,bi]=v[l|bit]; x+=2*(ar*br+ai*bi); y+=2*(ar*bi-ai*br); z+=ar*ar+ai*ai-br*br-bi*bi; }
    out.push(s3*(x+y+z)); } return out; }
async function go(name,theta){ const t0=Date.now();
  const w=await walkers({N,L,evenSector:true,relative:true,theta,q:-1/3});
  const x=w.state; x.fill(0); starts[name].forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  await w.beat(); const r=read(w.state); await w.close();
  console.log(`${name.padEnd(6)} theta=${(theta/(Math.PI/24)).toFixed(0)}pi/24  W3 ${r.w3.toPrecision(15)}  alike pair ${r.pair.toPrecision(15)}  norm-1 ${(r.norm-1).toExponential(2)}  ${Date.now()-t0} ms`);
  return r; }
console.log('start <sigma.n> per walker: q32',sn(starts.q32).map(v=>v.toFixed(12)).join(' '),' z-down',sn(starts.zdown).map(v=>v.toFixed(12)).join(' '));
const qoff=await go('q32',0), qon=await go('q32',Math.PI/24), zoff=await go('zdown',0);
console.log('plant landing on the free-read clause |W3(z-down, off) - W3(q32, off)| =',Math.abs(zoff.w3-qoff.w3).toExponential(5));
console.log('alike pair: |pair(z-down, off) - pair(q32, off)| =',Math.abs(zoff.pair-qoff.pair).toExponential(5));
console.log('start clause landing per walker: |<sigma.n> + 1| =',(1-1/Math.sqrt(3)).toFixed(6));
