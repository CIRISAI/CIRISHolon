// CORNERS state c = 0 (every g = 0, every turn exact) in kind 1, held script (a = 0.01, 4,000 beats on, 100 off), h = 0.02, off-grid axes:
// |rho - 1| and RENT against WCG5's frozen bars (1e-14, 1e-15), informational: WCG5 is a kind-0 gate.
import {bloch,axis,readBloch,readVec} from './bloch_port.mjs';
let w1=0,wr=0,cnt=0,over=0;
const axes=[7,22,37,52,67,83,89.5]; for(let k=0;k<100;k++){const d=0.61+k*0.8911; if(![15,30,45,60,75,90].includes(d))axes.push(d);}
for(const d of axes){const n=axis(d),e=Math.exp(-0.02),B=bloch(n,e);let f=[n[0],0.0,n[2]];let m=0,mr=0;
 for(let t=1;t<=4100;t++){const a=t<=4000?0.01:0.0;f=readBloch(B,f);const bef=(f[0]*n[0]+f[1]*n[1])+f[2]*n[2];f=[f[0]+a*(n[0]-f[0]),f[1]+a*(0.0-f[1]),f[2]+a*(n[2]-f[2])];
  const aft=(f[0]*n[0]+f[1]*n[1])+f[2]*n[2];m=Math.max(m,Math.abs(aft-1));mr=Math.max(mr,Math.abs(aft-bef));}
 cnt++; if(m>=1e-14||mr>=1e-15)over++; w1=Math.max(w1,m);wr=Math.max(wr,mr);}
console.log({axes:cnt, worst_abs_rho_minus_1:w1, worst_rent:wr, over_WCG5_bars:over});
