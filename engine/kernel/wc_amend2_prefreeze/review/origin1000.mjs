// WA4 (iii)'s second clause (origin FLAV after 1,000 beats within 1e-14 of n) read in kind 1: state 0, every turn (1,+0), a = 0.
import {bloch,axis,readVec,readBloch} from './bloch_port.mjs';
const u=2**-53; const grid=[15,30,45,60,75,90];
let worst1=0,worst0=0,fails=0,cnt=0,wd=null;
const axes=[7,22,37,52,67,83,89.5]; for(let k=0;k<300;k++){const d=0.5+k*0.2963; if(!grid.includes(d))axes.push(d);}
for(const d of axes)for(const h of [3/512,5/512,1.5/512,3.3/512,6/512]){const n=axis(d),e=Math.exp(-h),B=bloch(n,e);
 let f0=[n[0],0.0,n[2]],f1=[n[0],0.0,n[2]];
 for(let t=0;t<1000;t++){f0=readVec(f0,n,e);f1=readBloch(B,f1);}
 const m1=Math.max(...[0,1,2].map(q=>Math.abs(f1[q]-n[q]))), m0=Math.max(...[0,1,2].map(q=>Math.abs(f0[q]-n[q])));
 cnt++; if(m1>1e-14){fails++; if(!wd||m1>wd[2])wd=[d,h*512,m1];} worst1=Math.max(worst1,m1); worst0=Math.max(worst0,m0);}
console.log({points:cnt, kind0_worst:worst0, kind1_worst:worst1, kind1_over_1e14:fails, worst_at:wd});
