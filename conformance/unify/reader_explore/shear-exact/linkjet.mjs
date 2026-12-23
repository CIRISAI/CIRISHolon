// The record's own instrument (engine/kernel/channels.mjs `current`): the unitary link kick
// A_x = s cos(2 pi y / L) held on all labels, on the record's aligned uniform state (every label in k = 0, spin up z),
// full coordinates, s-jets carried by the kernel. Contact on against contact off, beat by beat.
import {current} from '../../../../engine/kernel/channels.mjs';
const [,,Ns,Ls,beats]=process.argv;
for(const N of Ns.split(',').map(Number)) for(const L of Ls.split(',').map(Number)) {
  const on=await current({N,L,axis:0,transverse:1,beats:+beats}), off=await current({N,L,axis:0,transverse:1,beats:+beats,theta:0});
  for(let t=0;t<+beats;t++) console.log(`N=${N} L=${L} beat ${t+1}: tangentNorm2 on ${on[t].tangentNorm2.toFixed(8)} off ${off[t].tangentNorm2.toFixed(8)} on-off ${(on[t].tangentNorm2-off[t].tangentNorm2).toExponential(3)} | first on [${on[t].first.map(x=>x.toExponential(2))}] | Re second on ${on[t].second[0].toFixed(8)} | normHessian on ${on[t].normHessian.toExponential(1)} | survival on ${on[t].survival.toFixed(8)} off ${off[t].survival.toFixed(8)}`);
}
