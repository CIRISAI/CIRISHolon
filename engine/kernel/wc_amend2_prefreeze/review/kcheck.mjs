import {bloch,axis} from './bloch_port.mjs'; import {toBig,toNum,SCALE} from './exact.mjs';
const u=2**-53;
function K(D,n){ // 2|n^T D n|/(n.n), exact rationals
 const nb=n.map(toBig); let num=0n; for(let i=0;i<3;i++)for(let j=0;j<3;j++) num+=nb[i]*toBig(D[i][j])*nb[j]; // scale^3
 let nn=0n; for(const x of nb) nn+=x*x; // scale^2
 return 2*Math.abs(toNum(num/ (nn===0n?1n:1n) ))/ (toNum(nn)) /1; }
for(const [d,h] of [[60,2/512],[7,3/512],[22,5/512],[89.5,5/512]]){const n=axis(d);const e=Math.exp(-h);const B=bloch(n,e);
 const D=B.map((r,i)=>r.map((x,j)=>x-(i===j?1:0)));
 const nb=n.map(toBig); let num=0n; for(let i=0;i<3;i++)for(let j=0;j<3;j++) num+=nb[i]*toBig(D[i][j])*nb[j];
 let nn=0n; for(const x of nb) nn+=x*x;
 // num has scale^3, nn scale^2 -> ratio scale^1
 const q=toNum(num/ nn); // value*SCALE/... careful
 console.log(d,h, 'K=',2*Math.abs(q), 'mu~', q);}
