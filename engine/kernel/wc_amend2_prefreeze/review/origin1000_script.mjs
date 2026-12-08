import {bloch,axis,readVec,readBloch} from './bloch_port.mjs';
for(const d of [7,22,37,52,67,83,89.5])for(const h of [3/512,5/512]){const n=axis(d),e=Math.exp(-h),B=bloch(n,e);
 let f=[n[0],0.0,n[2]]; for(let t=0;t<1000;t++)f=readBloch(B,f);
 console.log(`d=${d} h=${h*512}/512  max|f-n| after 1000 kind-1 beats = ${Math.max(...[0,1,2].map(q=>Math.abs(f[q]-n[q]))).toExponential(3)}  (bar 1e-14)`);}
