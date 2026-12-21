// TAGGED-RETURN gate analogues at the seen, non-staked point N=2, L=8, q=-1/3, T=1 (G-TR4's replay point).
import {host} from './h.mjs';
const SE='/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/conformance/unify/reader_explore/shear-exact/shear.mjs';
const {setInit,currents,modes,chiBasis,MODES}=await import(SE);
const N=2, L=+(process.argv[2]??8), th=process.argv[3]?eval(process.argv[3]):Math.PI/24, q=-1/3;
const S=L/2, V=S**3, nchi=2*V;
const on=await host({N,L,theta:th,q}), off=await host({N,L,theta:0}), onA=await host({N,L,theta:th,q});
const K=6;
const acc=()=>new Float64Array(K);
const E={both:acc(),w0:acc(),plant3:acc(),pairA:acc(),off0:acc(),offPlant:acc()};
const G1={fwd:acc(),both:acc()};
let e1=0,e1p=0,n1=0,d3=0,d3p=0;
const t0=Date.now();
const offPl=await host({N,L,theta:Math.PI/2400,q});
for(let k=0;k<nchi;k++){const chi=chiBasis(N,V,k);
  for(const sign of [1,-1]){
    setInit(on,N,V,sign,chi); const init=on.state.slice();
    on.beat(); const fwd=on.state.slice();
    // both reversed, contact off
    off.state.set(fwd); off.beat({inv:true});
    const rb=currents(off,N,V,[0,1]); const mb=modes(rb.G[0],S), mb1=modes(rb.G[1],S);
    // walker 0 alone reversed, contact off
    off.state.set(fwd); off.beat({inv:true,only:new Set([0])});
    const rw=currents(off,N,V,[0,1]); const mw=modes(rw.G[0],S), mw1=modes(rw.G[1],S);
    // G-TR3 plant: walker 1 reversed in place of walker 0
    off.state.set(fwd); off.beat({inv:true,only:new Set([1])});
    const mp=modes(currents(off,N,V,[0]).G[0],S);
    for(let a=0;a<K;a++){E.both[a]+=0.5*sign*mb[a];E.w0[a]+=0.5*sign*mw[a];E.plant3[a]+=0.5*sign*mp[a];
      G1.fwd[a]+=0.5*sign*mw1[a];G1.both[a]+=0.5*sign*mb1[a];
      d3=Math.max(d3,Math.abs(mb[a]-mw[a])); d3p=Math.max(d3p,Math.abs(mb[a]-mp[a]));}
    // G-TR1: joint inverse with the contact on; plant: pulse of hop 13 left out of the inverse
    on.state.set(fwd); on.beat({inv:true});
    {const u=on.state;let e=0,nn=0;for(let i=0;i<u.length;i++){e=Math.max(e,Math.abs(u[i]-init[i]));nn+=u[i]*u[i];}e1=Math.max(e1,e);n1=Math.max(n1,Math.abs(nn-1));}
    on.state.set(fwd); on.beat({inv:true,skipPulse:13});
    {const u=on.state;let e=0;for(let i=0;i<u.length;i++)e=Math.max(e,Math.abs(u[i]-init[i]));e1p=Math.max(e1p,e);}
    // G-TR4 plant: PAIR_A in place of PAIR_B (forward), free inverse of both
    setInit(onA,N,V,sign,chi); onA.beat({pair:0}); off.state.set(onA.state); off.beat({inv:true});
    {const m=modes(currents(off,N,V,[0]).G[0],S);for(let a=0;a<K;a++)E.pairA[a]+=0.5*sign*m[a];}
    // G-TR2: theta = 0 out and back; plant: off built with theta = pi/2400
    setInit(off,N,V,sign,chi); off.beat(); off.beat({inv:true});
    {const m=modes(currents(off,N,V,[0]).G[0],S);for(let a=0;a<K;a++)E.off0[a]+=0.5*sign*m[a];}
    setInit(offPl,N,V,sign,chi); offPl.beat(); off.state.set(offPl.state); off.beat({inv:true});
    {const m=modes(currents(off,N,V,[0]).G[0],S);for(let a=0;a<K;a++)E.offPlant[a]+=0.5*sign*m[a];}
  }}
const f=x=>Array.from(x,v=>v/nchi);
const R=o=>f(o).map(v=>1-v);
console.log(`L=${L} theta=${th} V=${V} chi=${nchi} seconds=${((Date.now()-t0)/1000).toFixed(1)}`);
console.log('modes', MODES.join(' '));
console.log('R both reversed (G-TR4 read):', R(E.both).map(v=>v.toPrecision(15)).join(' '));
console.log('R walker 0 alone          :', R(E.w0).map(v=>v.toPrecision(15)).join(' '));
console.log('G-TR3 largest per-chi read diff', d3.toExponential(3), '; plant (walker 1 reversed)', d3p.toExponential(3));
console.log('G-TR1 largest amplitude error', e1.toExponential(3), 'norm error', n1.toExponential(3), '; plant (hop 13 pulse left out)', e1p.toExponential(3));
console.log('G-TR4 plant PAIR_A R:', R(E.pairA).map(v=>v.toPrecision(10)).join(' '));
console.log('G-TR2 theta=0 R:', R(E.off0).map(v=>v.toExponential(3)).join(' '), '; plant pi/2400 R:', R(E.offPlant).map(v=>v.toExponential(4)).join(' '));
console.log('G-TR7 walker 1 gain, walker 1 not reversed :', f(G1.fwd).map(v=>v.toExponential(6)).join(' '));
console.log('G-TR7 walker 1 gain, walker 1 freely reversed:', f(G1.both).map(v=>v.toExponential(6)).join(' '));
const r0=R(E.both)[0];
console.log('remainder R-gain (unreversed):', (r0-f(G1.fwd)[0]).toExponential(6), '(reversed):', (r0-f(G1.both)[0]).toExponential(6));
console.log('g(q0)=R V/T =', (r0*V).toPrecision(10));
