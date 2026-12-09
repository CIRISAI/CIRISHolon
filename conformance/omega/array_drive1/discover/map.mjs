// The chip's map from P0's correlation matrix (floored by its surrogates). Discovery read under amendment 2; decides nothing.
import fs from 'fs';
const j=JSON.parse(fs.readFileSync(process.env.HOME+'/.local/share/holon/array_drive1/p0_commit/p0_correlation.json'));
const n=76;const R=(a,b)=>((j.rho_odd[a][b]-j.surrogate_mean_odd[a][b])+(j.rho_even[a][b]-(j.surrogate_mean_odd[a][b])))/2;
const med=v=>{const o=[...v].sort((a,b)=>a-b);return o[o.length>>1]};
// 1. by separation in SM number
console.log('median correlation by separation |i - j| (sensors 4..75):');
let line='';for(const d of [1,2,3,4,6,8,12,14,16,20,28,38,42,56,70]){const v=[];for(let a=4;a<n;a++){const b=a+d;if(b<n)v.push(R(a,b));}line+=` ${d}:${med(v).toFixed(3)}`;}console.log(line);
// 2. partner (2k, 2k+1) against the neighbour across a pair boundary (2k+1, 2k+2)
const pv=[],xv=[];for(let k=2;k<38;k++){pv.push(R(2*k,2*k+1));if(2*k+2<n)xv.push(R(2*k+1,2*k+2));}
console.log(`pair partners (2k, 2k+1): median ${med(pv).toFixed(3)}, min ${Math.min(...pv).toFixed(3)}; across a pair boundary (2k+1, 2k+2): median ${med(xv).toFixed(3)}, max ${Math.max(...xv).toFixed(3)}`);
// 3. each pair's mean correlation with every other pair: order the pairs by their first principal direction and by nearest neighbour
const P=38;const C=Array.from({length:P},()=>new Float64Array(P));for(let a=0;a<P;a++)for(let b=0;b<P;b++){if(a===b){C[a][b]=1;continue}C[a][b]=(R(2*a,2*b)+R(2*a,2*b+1)+R(2*a+1,2*b)+R(2*a+1,2*b+1))/4;}
console.log('each pair (by its first SM): its mean correlation with all other pairs, and its three most correlated pairs');
const rows=[];for(let a=2;a<P;a++){const others=[];for(let b=2;b<P;b++)if(b!==a)others.push([b,C[a][b]]);const m=others.reduce((s,e)=>s+e[1],0)/others.length;others.sort((x,y)=>y[1]-x[1]);rows.push([2*a,m,others.slice(0,3).map(e=>`${2*e[0]}(${e[1].toFixed(2)})`).join(' ')]);}
for(const r of rows)console.log(`  SM ${String(r[0]).padStart(2)}-${String(r[0]+1).padEnd(2)}  mean ${r[1].toFixed(3)}  nearest: ${r[2]}`);
