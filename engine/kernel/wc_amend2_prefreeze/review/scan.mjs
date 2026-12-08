import {bloch,axis} from './bloch_port.mjs';
const isNeg0=x=>x===0&&1/x<0; const grid=new Set([15,30,45,60,75,90]);
let cnt=0,gt1=0,neg=0,asym=0,worstOver=0, ex=[];
const es=new Set();
for(const T of [256]){const tf=T; for(let t=0;t<=T;t++){const xt=t/tf; const ht=(2.0/tf)*(1.5-xt); es.add(t>=T?1.0:Math.exp(-ht));}}
for(const h of [3/512,5/512,0.02,1e-6,1e-10,1e-15]) es.add(Math.exp(-h));
for(let k=1;k<=400;k++){const d=0.2237*k; if(d>=90||grid.has(d))continue; const n=axis(d);
 for(const e of es){const B=bloch(n,e);cnt++;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=B[i][j]; if(Math.abs(x)>1){gt1++; if(ex.length<5)ex.push([d,e,i,j,x]);} if(isNeg0(x))neg++; if(!Object.is(B[i][j],B[j][i]))asym++;}}}
console.log({cnt,gt1,neg,asym,ex});
