// TAGGED-RETURN-1 (draft 3) G-TR4's replay point on the amended family (SPEC_READER amendment 1, item 3.3).
// New file, made for the amendment; it changes no banked file. N = 2, even class, full coordinates, L = 8, T = 1,
// q = -1/3, theta = pi/24, walker 0 tagged along x. Out: one beat with the contact on; back: the state copied to a
// theta = 0 instance and taken back by the free inverse beat; read: walker 0's (and walker 1's) current modes.
//   R = 1 - E_self, E_self = (1/(2 V)) sum over chi of (1/2)[<J_0(k)>_(+,chi) - <J_0(k)>_(-,chi)], chi every
//   product basis state of walker 1 (2 V of them). Rows at 17 significant digits.
// Paths: walkers.mjs as amended (the replay); tri_places_amend.mjs (plants and controls, hitFn replaces the schedule).
// usage: node stakes_tr_places_amend.mjs
import {walkers} from '../../../../engine/kernel/walkers.mjs';
import {host} from './tri_places_amend.mjs';
import {setInit, currents, modes, chiBasis, MODES} from '../shear-exact/shear.mjs';

const N=2, L=8, S=L/2, V=S**3, TH=Math.PI/24, Q=-1/3;
const g=x=>x.toPrecision(17);
async function echo(label,mk) {
  const on=await mk(TH), off=await mk(0);
  const nS=V*2; const E0=new Float64Array(MODES.length), E1=new Float64Array(MODES.length);
  let err=0;
  for(let k=0;k<nS;k++) { const chi=chiBasis(N,V,k);
    for(const sign of [1,-1]) {
      setInit(on,N,V,sign,chi); const init=on.state.slice();
      await on.beat(); off.state.set(on.state); await off.beat(true);
      const {G}=currents(off,N,V,[0,1]); const m0=modes(G[0],S), m1=modes(G[1],S);
      for(let a=0;a<MODES.length;a++) { E0[a]+=0.5*sign*m0[a]/nS; E1[a]+=0.5*sign*m1[a]/nS; }
      await on.beat(true); const u=on.state; for(let i=0;i<u.length;i++) err=Math.max(err,Math.abs(u[i]-init[i]));
    } }
  await on.close(); await off.close();
  console.log(`## ${label}`);
  console.log(`R(q0..x1) = ${['q0','y1','y2','z1','x1'].map((n,a)=>`${n} ${g(1-E0[a])}`).join(', ')}; y1 sine part E ${g(E0[5])}`);
  console.log(`g = R(q0) V_class / T = ${g((1-E0[0])*V)}; E_1(q0) ${g(E1[0])}, E_1(y1) ${g(E1[1])}; 1 - (E_self + E_1): q0 ${g(1-E0[0]-E1[0])}, y1 ${g(1-E0[1]-E1[1])}; joint out-and-back largest amplitude error ${err.toExponential(3)}`);
  return 1-E0[0];
}
console.log(`# TAGGED-RETURN-1 G-TR4's point, N = 2, L = 8 (V_class = ${V}), T = 1, q = -1/3, theta = pi/24, tagged spin and read along x, every chi (${2*V} partner states); kernel_walkers_simd.wasm 40908bcd, walkers.mjs d3b29aa5`);
const wk=th=>walkers({N,L,theta:th,q:Q,evenSector:true});
const tr=hitFn=>th=>host({N,L,theta:th,qpair:()=>Q,evenSector:true,hitFn});
const r=await echo('walkers.mjs, amended PAIR_B (after sub-steps 2, 3, 7, 8, 12, 13): the replay',wk);
const rb=await echo('hop-by-hop host, amended PAIR_B',tr((h,inv,w)=>w.rs_hit(1,h+1)));
const ra=await echo('plant: hop-by-hop host, amended PAIR_A (after sub-steps 1, 4, 6, 9, 11, 14)',tr((h,inv,w)=>w.rs_hit(0,h+1)));
const ob=await echo('control: hop-by-hop host, the old PAIR_B places (after sub-steps 3, 4, 8, 9, 13, 14)',tr((h,inv,w)=>w.rs_hit(1,h)));
const oa=await echo('control: hop-by-hop host, the old PAIR_A places (after sub-steps 2, 5, 7, 10, 12, 15)',tr((h,inv,w)=>w.rs_hit(0,h)));
console.log(`\nreplay R(q0) ${g(r)} against the stake's 8.79615370829812e-4: difference ${g(r-8.79615370829812e-4)}`);
console.log(`hop-by-hop host against walkers.mjs, amended PAIR_B: ${g(rb-r)}`);
console.log(`plant landing, amended PAIR_A against the replay: ${g(ra-r)}`);
console.log(`controls on the rebuilt binary: old PAIR_B ${g(ob)} (stake 8.79615370829812e-4, difference ${g(ob-8.79615370829812e-4)}); old PAIR_A ${g(oa)} (stake 9.3646003e-4)`);
