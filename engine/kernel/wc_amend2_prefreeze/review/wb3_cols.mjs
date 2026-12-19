// WB3 columns: one stationary beat on e_j, kind 1 against kind 0, at random momenta, off-grid axes and widths (h*512 not in {1,2,4}; axes not in {15..90 step 15}).
import {bloch,axis,readVec,readBloch} from './bloch_port.mjs'; import {gvec,trig,beat} from './wb3.mjs';
const u=2**-53,E=32*u; let s=12345; const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
const gridA=[15,30,45,60,75,90], gridH=[1,2,4];
let worst=0,pts=0,over=0,worstOne=0;
for(let P=0;P<400;P++){let d; do{d=0.5+89*rnd();}while(gridA.includes(d)); let hh; do{hh=1+5*rnd();}while(gridH.includes(hh)); const h=hh/512,delta=1.5*h;
 const n=axis(d),e=Math.exp(-h),B=bloch(n,e);
 // single application on random unit vectors (E check)
 for(let q=0;q<50;q++){let v=[rnd()-0.5,rnd()-0.5,rnd()-0.5];const nv=Math.hypot(...v);v=v.map(x=>x/nv);
  const a=readVec(v,n,e),b=readBloch(B,v); worstOne=Math.max(worstOne,...[0,1,2].map(i=>Math.abs(a[i]-b[i])));}
 for(let K=0;K<20;K++){const k=[0,1,2].map(()=>(2*rnd()-1)*Math.PI);const tr=trig(gvec(k),[0],delta);
  for(let j=0;j<3;j++){const ej=[0,1,2].map(i=>i===j?1.0:0.0);const a=beat(ej,tr,n,0,e,B,0.0),b=beat(ej,tr,n,1,e,B,0.0);
   const m=Math.max(...[0,1,2].map(i=>Math.abs(a[i]-b[i]))); worst=Math.max(worst,m); pts++; if(m>Math.sqrt(3)*E)over++;}}}
console.log({column_beats:pts, worst_entry_diff_u:worst/u, bar_u:Math.sqrt(3)*32, over, one_application_worst_u:worstOne/u});
