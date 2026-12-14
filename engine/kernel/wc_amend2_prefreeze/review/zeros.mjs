import {bloch,axis} from './bloch_port.mjs';
const isNeg0=x=>x===0&&1/x<0;
const angles=[7,22,37,52,67,83,89.5];
for(const h of [3/512,5/512,0.02,0,1e-300]){ for(const d of angles){const n=axis(d);const e=Math.exp(-h);const B=bloch(n,e);
 const neg=[];let mx=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(isNeg0(B[i][j]))neg.push(`${i}${j}`);mx=Math.max(mx,Math.abs(B[i][j]));}
 console.log(`h=${h.toExponential(3)} d=${d} e=${e} neg0=[${neg}] max|B|=${mx} gt1=${mx>1} B11-e=${(B[1][1]-e)/2**-53}u B=${JSON.stringify(B.map(r=>r.map(x=>isNeg0(x)?'-0':x)))}`);}}
