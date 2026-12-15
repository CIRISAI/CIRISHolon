// Homogeneous tagged-spin response for the labelled pair-additive walk.
// Bloch vectors encode rho=(I+r.sigma)/2. Derivatives are actual derivatives,
// not Taylor coefficients. No spin band is identified with a particle pole.
import {walkers,layout} from './walkers.mjs';

// Re <a|sigma|b>, with a compensated trace over positions and spectators.
function traceSpin(a,b,N) {
  const half=2**N;
  let x=0,y=0,z=0,cx=0,cy=0,cz=0;
  for(let base=0;base<a.length;base+=2*half) for(let i=base;i<base+half;i+=2) {
    const j=i+half;
    const dx=a[i]*b[j]+a[i+1]*b[j+1]+a[j]*b[i]+a[j+1]*b[i+1]-cx;
    const dy=a[i]*b[j+1]-a[i+1]*b[j]-a[j]*b[i+1]+a[j+1]*b[i]-cy;
    const dz=a[i]*b[i]+a[i+1]*b[i+1]-a[j]*b[j]-a[j+1]*b[j+1]-cz;
    const nx=x+dx,ny=y+dy,nz=z+dz;
    cx=nx-x-dx; cy=ny-y-dy; cz=nz-z-dz;
    x=nx; y=ny; z=nz;
  }
  return [x,y,z];
}

export function response(w,N,jet) {
  const u=w.state, value=traceSpin(u,u,N);
  if(!jet) return value;
  const v=w.tangent, d=traceSpin(u,v,N), dd=traceSpin(u,w.hessian,N), vv=traceSpin(v,v,N);
  return [...value,...d.map(x=>2*x),...dd.map((x,i)=>2*(x+vv[i]))];
}

// The upper density projector is (I+n.sigma)/2. Follow the branch with
// greatest projector overlap. An exact tie or unresolved gap is not a label.
export function track(r,previous=null,error=0) {
  if(!(error>=0) || !Number.isFinite(error)) throw new RangeError('invalid vector error');
  const gap=Math.hypot(...r);
  if(r.length!==3 || !Number.isFinite(gap) || gap<=error || gap>1+error+1e-11) return null;
  const dot=previous ? r.reduce((s,x,i)=>s+x*previous.direction[i],0) : gap;
  if(Math.abs(dot)<=error) return null;
  const sign=Math.sign(dot);
  return {direction:r.map(x=>sign*x/gap), eigenvalue:(1+sign*gap)/2,
    overlap:(1+Math.abs(dot)/gap)/2};
}

export async function sample({N,L,beats=1,relative=true,evenSector=true,jet=true,firstOnly=false,...opts}) {
  if(!Number.isSafeInteger(beats)||beats<1) throw new RangeError('invalid beat count');
  if(firstOnly && (beats!==1||jet||opts.source)) throw new RangeError('first pulse requires one zero-source sample without jets');
  const cfg={N,L,relative,evenSector,jet,...opts};
  const w=await walkers(cfg);
  try {
    const x=w.state, stride=2**(N+1), amp=Math.sqrt(stride/x.length);
    for(let i=0;i<x.length;i+=stride) x[i]=amp;
    const series=[];
    for(let t=0;t<beats;t++) {
      if(firstOnly) await w.collide(); // homogeneous waves are unchanged by free travel
      else await w.beat();
      series.push(response(w,N,jet));
    }
    return series;
  } finally { await w.close(); }
}

// All-orders first pulse only. Parallel spins are symmetric so the singlet
// term vanishes. Each other label independently occupies the tag's site with
// probability 1/V. Conditional on coincidence, average its ±n spin phases.
export function firstContact(N,L,theta=Math.PI/24,q=-1/3) {
  if(!Number.isSafeInteger(N)||N<1||!Number.isSafeInteger(L)||L<2||!Number.isFinite(theta*q))
    throw new RangeError('invalid first-contact parameters');
  const angle=2*theta*q, v=L**3, nz=1/Math.sqrt(3);
  let a=1+(Math.cos(angle)-1)/v, b=nz*Math.sin(angle)/v;
  let c=1,s=0;
  for(let k=N-1;k;k=Math.floor(k/2)) {
    if(k%2) [c,s]=[a*c-b*s,a*s+b*c];
    [a,b]=[a*a-b*b,2*a*b];
  }
  return [(1-c)/3+nz*s,(1-c)/3-nz*s,(1+2*c)/3];
}

// m other labels initially in the tag's parity class. Other classes never
// meet the tag and cancel under partial trace. On a homogeneous product
// state m ~ Binomial(N-1,1/8). f[m] is the response with m+1 occupants.
export function linked(samples,N,beats,tolerance,p=1/8) {
  if(!Number.isFinite(p)||p<0||p>1) throw new RangeError('invalid thinning probability');
  if(!Number.isSafeInteger(N)||N<1||!samples.length||samples.length>Math.min(N,6) ||
      !Number.isSafeInteger(beats)||beats<1||!(tolerance>=0)||!Number.isFinite(tolerance))
    throw new RangeError('invalid linked expansion');
  const width=samples[0].length;
  if(![3,9].includes(width)||samples.some(v=>v.length!==width||!v.every(Number.isFinite)))
    throw new RangeError('inconsistent responses');
  const m=N-1;
  let weight=1, mass=0, pmf=(1-p)**m, diff=samples;
  const sum=Array(width).fill(0), partial=Array(width).fill(0), orders=[];
  for(let k=0;k<samples.length;k++) {
    const increment=diff[0].map(x=>weight*x);
    mass+=pmf;
    const tail=k===m?0:Math.max(0,1-mass);
    for(let i=0;i<width;i++) {
      sum[i]+=increment[i]; partial[i]+=pmf*samples[k][i];
    }
    // Bound the unsampled conditional responses by unitarity and the
    // product rule. Include the extrapolation already present in sum.
    const bound=sum.map((v,i)=>Math.abs(v-partial[i])+tail*(12*beats)**Math.floor(i/3));
    const ok=bound.every(e=>e<=tolerance);
    orders.push({order:k+1,connected:diff[0],increment,tail,bound,ok,
      estimate:ok?sum.slice():null});
    diff=diff.slice(1).map((row,j)=>row.map((x,i)=>x-diff[j][i]));
    weight*=p*(m-k)/(k+1);
    pmf=p===1?Number(k+1===m):pmf*p/(1-p)*(m-k)/(k+1);
  }
  return orders;
}

// Cache the small conditional sectors once per box/probe and reuse for
// each target population. Explicit memory preflight precedes every run.
export async function cluster({L,populations,order=3,beats=1,tolerance=1e-6,workers=1,memoryMiB=1024,
    axis=0,source=0,theta=Math.PI/24,q=-1/3,jet=true,causal=true}) {
  if(!Array.isArray(populations)||!populations.length||populations.some(n=>!Number.isSafeInteger(n)||n<1)
    || !Number.isInteger(order)||order<1||order>6) throw new RangeError('invalid populations or order');
  const limit=Math.min(order,Math.max(...populations));
  if(!Number.isInteger(L)||L<2||L%2||L>65535||!Number.isSafeInteger(beats)||beats<1)
    throw new RangeError('invalid even box or beat count');
  // At the first pulse the state is still spatially constant. Each axis
  // has at most 6t-1 remaining units (PAIR_B starts after X1 Y1 Z2).
  const kernelL=causal?Math.min(L,12*beats):L;
  const p=(kernelL/L)**3/8;
  const {pages}=layout(limit,kernelL,true,{relative:true,jet,memoryMiB});
  const samples=[];
  for(let N=1;N<=limit;N++) samples.push(await sample({N,L:kernelL,beats,workers,axis,source,theta,q,jet,memoryMiB}));
  const runs=populations.map(N=>{
    let previous=null;
    const series=Array.from({length:beats},(_,t)=>{
      const orders=linked(samples.slice(0,N).map(row=>row[t]),N,t+1,tolerance,p);
      const last=orders.at(-1);
      const projector=last.ok?track(last.estimate.slice(0,3),previous,Math.hypot(...last.bound.slice(0,3))+1e-11):null;
      previous=projector;
      return {beat:t+1,orders,projector};
    });
    return {N,series};
  });
  return {L,kernelL,p,axis,source,jet,theta,q,tolerance,peakKernelMiB:pages/16,runs};
}
