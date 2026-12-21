// Explorer "shear-exact": transverse current mode on the exact N-walker kernel.
// Host only: every beat is kernel_walkers_simd.wasm through engine/kernel/walkers.mjs.
// Nothing is written in the repository.
//
// State: N labelled spin-1/2 walkers, even parity class (walkers.mjs evenSector), side S=L/2.
// Tilted uniform mixture: rho = (1 + s J_0(q)) / D, J_0(q) = sigma_{0,x} e^{i q x_{0,t}}.
// By translation invariance the trace over walker 0's position is one position (the origin):
//   C_{j0}(q,t) = Tr[J_j(q)^dag(t) J_0(q)] / D
//               = (1/2) E_chi sum_{+-} (+-) < psi_{+-,chi}(t) | sigma_{j,x} e^{-i q x_{j,t}} | psi_{+-,chi}(t) >
//   psi_{+-,chi}(0) = |walker 0 at origin, sigma_x = +-1> (x) |chi>,
//   chi = the other N-1 walkers: an enumerated product basis (exact) or a random-phase state
//   (every basis amplitude of modulus D_p^{-1/2}, phase uniform; E|chi><chi| = 1/D_p).
import {walkers} from '../../../../engine/kernel/walkers.mjs';

export const THETA=Math.PI/24, QW=-1/3;
export function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

export function setInit(w,N,V,sign,chi){
  const u=w.state; u.fill(0);
  const lanes=2**N, half=lanes/2, P=V**(N-1), r=Math.SQRT1_2;
  for(let p=0;p<P;p++){ const base=2*lanes*(V*p);
    for(let sp=0;sp<half;sp++){ const cr=chi[2*(p*half+sp)], ci=chi[2*(p*half+sp)+1];
      if(cr===0&&ci===0) continue;
      u[base+2*sp]=r*cr; u[base+2*sp+1]=r*ci;
      u[base+2*(half+sp)]=sign*r*cr; u[base+2*(half+sp)+1]=sign*r*ci; } }
}
// G_j[site] = sum over the other walkers of psi^dag sigma_{j,x} psi with walker j at site:
// walker j's spin-current density on x links (the one-walker view of the current field).
export function currents(w,N,V,js){
  const u=w.state, lanes=2**N, count=V**N;
  const out=js.map(()=>new Float64Array(V));
  let norm=0;
  for(let jj=0;jj<js.length;jj++){ const j=js[jj], bit=1<<(N-1-j), stride=V**j, G=out[jj];
    for(let i=0;i<count;i++){ const base=2*lanes*i; let g=0;
      for(let s=0;s<lanes;s++){ if(s&bit) continue; const a=base+2*s, b=base+2*(s|bit);
        g+=u[a]*u[b]+u[a+1]*u[b+1];
        if(jj===0) norm+=u[a]*u[a]+u[a+1]*u[a+1]+u[b]*u[b]+u[b+1]*u[b+1]; }
      G[Math.floor(i/stride)%V]+=2*g; } }
  return {G:out,norm};
}
// Mode reads of a current field on the class grid (site = ux + S(uy + S uz), x = 2u half-cells).
export const MODES=['q0','y1','y2','z1','x1','y1sin'];
export function modes(G,S){
  const m=new Float64Array(MODES.length), w=2*Math.PI/S;
  for(let site=0;site<G.length;site++){ const g=G[site]; if(g===0) continue;
    const ux=site%S, uy=Math.floor(site/S)%S, uz=Math.floor(site/(S*S));
    m[0]+=g; m[1]+=g*Math.cos(w*uy); m[2]+=g*Math.cos(2*w*uy); m[3]+=g*Math.cos(w*uz);
    m[4]+=g*Math.cos(w*ux); m[5]+=g*Math.sin(w*uy); }
  return m;
}
export function chiPhase(N,V,rand){
  const P=V**(N-1), half=2**(N-1), n=P*half, a=1/Math.sqrt(n), chi=new Float64Array(2*n);
  for(let i=0;i<n;i++){ const ph=2*Math.PI*rand(); chi[2*i]=a*Math.cos(ph); chi[2*i+1]=a*Math.sin(ph); }
  return chi;
}
export function chiBasis(N,V,idx){
  const n=V**(N-1)*2**(N-1), chi=new Float64Array(2*n); chi[2*idx]=1; return chi;
}

// Correlation run. Returns per beat, per walker class (self, cross), per mode: mean and standard error.
export async function corr({N,L,T,mode='phase',samples=4,seed=1,theta=THETA,workers=1,log=null,full=false}){
  // full=true: all L^3 half-cell sites (every parity class); modes then use x = u.
  const S=full?L:L/2, V=S**3, rand=rng(seed);
  const w=await walkers({N,L,evenSector:!full,theta,q:QW,workers,memoryMiB:3000});
  const js=N>1?[0,1]:[0];
  const nS=mode==='enum'?(N>1?V**(N-1)*2**(N-1):1):samples;
  const sum=js.map(()=>Array.from({length:T+1},()=>new Float64Array(MODES.length)));
  const sq=js.map(()=>Array.from({length:T+1},()=>new Float64Array(MODES.length)));
  let normErr=0; const t0=Date.now();
  try {
    for(let k=0;k<nS;k++){
      const chi=N===1?new Float64Array([1,0]):(mode==='enum'?chiBasis(N,V,k):chiPhase(N,V,rand));
      const val=js.map(()=>Array.from({length:T+1},()=>new Float64Array(MODES.length)));
      for(const sign of [1,-1]){
        setInit(w,N,V,sign,chi);
        for(let t=0;t<=T;t++){
          if(t>0) await w.beat();
          const {G,norm}=currents(w,N,V,js); normErr=Math.max(normErr,Math.abs(norm-1));
          for(let jj=0;jj<js.length;jj++){ const m=modes(G[jj],S);
            for(let a=0;a<m.length;a++) val[jj][t][a]+=0.5*sign*m[a]; }
        }
      }
      for(let jj=0;jj<js.length;jj++) for(let t=0;t<=T;t++) for(let a=0;a<MODES.length;a++){
        sum[jj][t][a]+=val[jj][t][a]; sq[jj][t][a]+=val[jj][t][a]**2; }
      if(log) log(`sample ${k+1}/${nS} ${((Date.now()-t0)/1000).toFixed(1)}s`);
    }
  } finally { await w.close(); }
  const mean=sum.map(x=>x.map(v=>Array.from(v,y=>y/nS)));
  const se=sq.map((x,jj)=>x.map((v,t)=>Array.from(v,(y,a)=>nS>1?Math.sqrt(Math.max(0,y/nS-mean[jj][t][a]**2)/(nS-1)):0)));
  return {N,L,S,V,T,mode,full,nS,seed,theta,normErr,seconds:(Date.now()-t0)/1000,self:mean[0],selfSE:se[0],cross:mean[1]??null,crossSE:se[1]??null};
}

// Echo run. Forward T beats with the contact on, then
//  (a) the joint inverse (the kernel's own adjoint): the fine state must return;
//  (b) the one-walker inverse (the free adjoint, contact off): what a view that holds one walker can undo.
export async function echo({N,L,Ts,mode='phase',samples=2,seed=1,theta=THETA,workers=1,log=null}){
  const S=L/2, V=S**3, rand=rng(seed);
  const on=await walkers({N,L,evenSector:true,theta,q:QW,workers,memoryMiB:3000});
  const off=await walkers({N,L,evenSector:true,theta:0,q:QW,workers,memoryMiB:3000});
  const nS=mode==='enum'?V**(N-1)*2**(N-1):samples, Tmax=Math.max(...Ts);
  const E=Ts.map(()=>new Float64Array(MODES.length)), E2=Ts.map(()=>new Float64Array(MODES.length));
  let stateErr=0, modeBack=0, fwd=new Float64Array(MODES.length); const t0=Date.now();
  try {
    for(let k=0;k<nS;k++){
      const chi=mode==='enum'?chiBasis(N,V,k):chiPhase(N,V,rand);
      const val=Ts.map(()=>new Float64Array(MODES.length));
      for(const sign of [1,-1]){
        setInit(on,N,V,sign,chi);
        const init=on.state.slice();
        for(let t=1;t<=Tmax;t++){
          await on.beat();
          const it=Ts.indexOf(t); if(it<0) continue;
          off.state.set(on.state);
          for(let b=0;b<t;b++) await off.beat(true);
          const m=modes(currents(off,N,V,[0]).G[0],S);
          for(let a=0;a<m.length;a++) val[it][a]+=0.5*sign*m[a];
        }
        { const m=modes(currents(on,N,V,[0]).G[0],S); for(let a=0;a<m.length;a++) fwd[a]+=0.5*sign*m[a]/nS; }
        for(let b=0;b<Tmax;b++) await on.beat(true);
        const u=on.state; let e=0; for(let i=0;i<u.length;i++){ const d=Math.abs(u[i]-init[i]); if(d>e) e=d; }
        stateErr=Math.max(stateErr,e);
        const m=modes(currents(on,N,V,[0]).G[0],S); modeBack+=0.5*sign*m[0]/nS;
      }
      for(let it=0;it<Ts.length;it++) for(let a=0;a<MODES.length;a++){ E[it][a]+=val[it][a]; E2[it][a]+=val[it][a]**2; }
      if(log) log(`sample ${k+1}/${nS} ${((Date.now()-t0)/1000).toFixed(1)}s`);
    }
  } finally { await on.close(); await off.close(); }
  const mean=E.map(v=>Array.from(v,y=>y/nS));
  const se=E2.map((v,it)=>Array.from(v,(y,a)=>nS>1?Math.sqrt(Math.max(0,y/nS-mean[it][a]**2)/(nS-1)):0));
  return {N,L,S,V,Ts,mode,nS,seed,theta,jointInverseMaxAbsError:stateErr,jointInverseMode:modeBack,
    forwardSelfAtTmax:Array.from(fwd),oneWalkerInverse:mean,oneWalkerInverseSE:se,seconds:(Date.now()-t0)/1000};
}

if(process.argv[1]===new URL(import.meta.url).pathname){
  const [,,cmd,...a]=process.argv; const log=s=>process.stderr.write(s+'\n');
  if(cmd==='corr'){
    const [N,L,T,mode,samples,seed,workers,theta,full]=a;
    const r=await corr({N:+N,L:+L,T:+T,mode,samples:+samples,seed:+seed,workers:+(workers??1),theta:theta===undefined?THETA:+theta,log,full:full==='full'});
    console.log(JSON.stringify(r));
  } else if(cmd==='echo'){
    const [N,L,Ts,mode,samples,seed,workers]=a;
    const r=await echo({N:+N,L:+L,Ts:Ts.split(',').map(Number),mode,samples:+samples,seed:+seed,workers:+(workers??1),log});
    console.log(JSON.stringify(r));
  } else { console.error('usage: shear.mjs corr N L T enum|phase samples seed [workers] [theta] | echo N L T1,T2 enum|phase samples seed [workers]'); process.exit(2); }
}
