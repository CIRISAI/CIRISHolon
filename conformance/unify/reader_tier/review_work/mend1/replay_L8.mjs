// Seen replay point only: N = 2, L = 8, T = 1, theta = pi/24, q = -1/3, tagged spin along x.
// Forward beat() at theta, state copied to a second instance at theta = 0, beat(true) there.
// Prints E_self (walker 0), E_1 (walker 1, freely reversed), E_pair in one pass, and the
// mean correlations <J_0(k) sigma_{1,b}> over the 4 V starts.
import {walkers} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/walkers.mjs';
import {setInit,currents,modes,chiBasis,MODES} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/conformance/unify/reader_explore/shear-exact/shear.mjs';
const N=2, L=8, S=L/2, V=S**3, theta=Math.PI/24, q=-1/3;
const on=await walkers({N,L,evenSector:true,theta,q,workers:1});
const off=await walkers({N,L,evenSector:true,theta:0,q,workers:1});
const nS=V*2, E0=new Float64Array(6), E1=new Float64Array(6), Ep=new Float64Array(6);
const Mb={x:new Float64Array(6),y:new Float64Array(6),z:new Float64Array(6)};
// two-walker Pauli correlation per site of walker 0: <sigma_{0,x} sigma_{1,b}>
function corr(u,b){
  const G=new Float64Array(V), lanes=4;
  for(let i=0;i<V*V;i++){ const base=2*lanes*i; const site=i%V;
    // lane = 2*s0 + s1 ; amplitude psi[lane] = (u[base+2*lane], u[base+2*lane+1])
    const re=l=>u[base+2*l], im=l=>u[base+2*l+1];
    let g=0;
    for(let s0=0;s0<2;s0++) for(let s1=0;s1<2;s1++){
      const l=2*s0+s1;
      // sigma_x on walker 0 flips s0; sigma_b on walker 1
      let t0=1-s0, t1, cr, ci; // coefficient of <l| (X (x) P_b) |m> with m = (t0,t1)
      if(b==='x'){ t1=1-s1; cr=1; ci=0; }
      else if(b==='z'){ t1=s1; cr=(s1===0?1:-1); ci=0; }
      else { t1=1-s1; cr=0; ci=(s1===0?-1:1); } // sigma_y: <0|Y|1> = -i, <1|Y|0> = +i
      const m=2*t0+t1;
      // psi_l^* c psi_m
      const ar=re(l), ai=-im(l), br=re(m), bi=im(m);
      const pr=ar*br-ai*bi, pi=ar*bi+ai*br;
      g+=cr*pr-ci*pi;
    }
    G[site]+=g; }
  return G;
}
function pairOnePass(u){ // sigma_{0,x} + sigma_{1,x}, each with its own walker's mode, in one pass
  const m=new Float64Array(6), w=2*Math.PI/S, lanes=4;
  for(let i=0;i<V*V;i++){ const base=2*lanes*i; const p0=i%V, p1=Math.floor(i/V);
    const re=l=>u[base+2*l], im=l=>u[base+2*l+1];
    let gx0=0, gx1=0;
    for(let s0=0;s0<2;s0++) for(let s1=0;s1<2;s1++){ const l=2*s0+s1;
      const a=2*(1-s0)+s1, b=2*s0+(1-s1);
      gx0+=re(l)*re(a)+im(l)*im(a); gx1+=re(l)*re(b)+im(l)*im(b); }
    for(const [g,site] of [[gx0,p0],[gx1,p1]]){
      const ux=site%S, uy=Math.floor(site/S)%S, uz=Math.floor(site/(S*S));
      m[0]+=g; m[1]+=g*Math.cos(w*uy); m[2]+=g*Math.cos(2*w*uy); m[3]+=g*Math.cos(w*uz); m[4]+=g*Math.cos(w*ux); m[5]+=g*Math.sin(w*uy); } }
  return m;
}
const t0=Date.now();
for(let k=0;k<nS;k++){
  const chi=chiBasis(N,V,k);
  for(const sign of [1,-1]){
    setInit(on,N,V,sign,chi);
    await on.beat();
    off.state.set(on.state);
    await off.beat(true);
    const {G}=currents(off,N,V,[0,1]);
    const m0=modes(G[0],S), m1=modes(G[1],S), mp=pairOnePass(off.state);
    for(let a=0;a<6;a++){ E0[a]+=0.5*sign*m0[a]/nS; E1[a]+=0.5*sign*m1[a]/nS; Ep[a]+=0.5*sign*mp[a]/nS; }
    for(const b of ['x','y','z']){ const mm=modes(corr(off.state,b),S); for(let a=0;a<6;a++) Mb[b][a]+=mm[a]/(2*nS); }
  }
}
await on.close(); await off.close();
const f=x=>x.toPrecision(15);
console.log('modes',MODES.join(' '));
console.log('R = 1 - E_self:',Array.from(E0,x=>f(1-x)).join(' '));
console.log('E_1:',Array.from(E1,f).join(' '));
console.log('1 - E_pair:',Array.from(Ep,x=>f(1-x)).join(' '));
console.log('E_self + E_1 - E_pair:',Array.from(E0,(x,a)=>(x+E1[a]-Ep[a]).toExponential(2)).join(' '));
for(const b of ['x','y','z']) console.log('M_'+b+':',Array.from(Mb[b],f).join(' '));
console.log('g(q0) =',f((1-E0[0])*V),' seconds',(Date.now()-t0)/1000);
