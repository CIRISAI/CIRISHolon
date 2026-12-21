// One contact pulse on a coincident pair (kernel collide(), N=2, even class L=4), partner spin fully mixed:
// what one pulse does to walker 0's x spin-current, self and transferred. Exact enumeration of the 2 partner spins.
import {walkers} from '../../../../engine/kernel/walkers.mjs';
const N=2, L=4, V=8, lanes=4;
const w=await walkers({N,L,evenSector:true});
function sx(u,j){ const bit=1<<(N-1-j); let g=0; for(let s=0;s<lanes;s++){ if(s&bit) continue; g+=u[2*s]*u[2*(s|bit)]+u[2*s+1]*u[2*(s|bit)+1]; } return 2*g; }
const losses={};
for(const pulses of [1,2,6]) { let self=0, cross=0;
  for(const s1 of [0,1]) for(const sign of [1,-1]) { const u=w.state; u.fill(0);
    u[2*(0*2+s1)]=Math.SQRT1_2; u[2*(1*2+s1)]=sign*Math.SQRT1_2;   // both walkers at the origin (tuple 0)
    for(let p=0;p<pulses;p++) await w.collide();
    const v=w.state; self+=0.25*sign*sx(v,0); cross+=0.25*sign*sx(v,1); }
  console.log(`${pulses} pulse(s) at coincidence: self retention ${self.toFixed(10)} (loss ${(1-self).toExponential(4)}), transferred to partner ${cross.toExponential(4)}, total loss ${(1-self-cross).toExponential(4)}`); losses[pulses]=1-self; }
console.log(`self loss of 2 pulses / 1 pulse = ${(losses[2]/losses[1]).toFixed(3)}; of 6 pulses / 1 pulse = ${(losses[6]/losses[1]).toFixed(3)}`);
const th=Math.PI/24, q=-1/3, c2=Math.cos(th/2)**2;
// sigma_x = n_x A + perpendicular part (weights 1/3, 2/3), A = (X+Y+Z)/sqrt3. Heisenberg picture, partner spin mixed:
// parallel part keeps cos^2(theta/2); perpendicular part keeps cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q).
const keep=c2/3+(2/3)*(c2*Math.cos(2*th*q)+0.5*Math.sin(th)*Math.sin(2*th*q));
console.log('hand formula for the one-pulse self retention =',keep.toFixed(10));
console.log('6 x one-pulse self loss (six independent pulses a beat, coincidence probability 1/V_class each) =',(6*(1-keep)).toFixed(6),'half-cell^3 per beat');
await w.close();
