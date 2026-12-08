// WB-P4 visibility (read_matrix against bloch, bit differences at the script points) and WB-P9 in both directions (kind 0, origin, K and slowest_rate's sign).
import {bloch,axis,readVec} from './bloch_port.mjs'; import {toBig,toNum} from './exact.mjs';
const u=2**-53;
const readMatrix=(n,e)=>[0,1,2].map(i=>[0,1,2].map(j=>(i===j?e:0.0)+(1.0-e)*n[i]*n[j]));
function mu(M,n){const nb=n.map(toBig);let num=0n;for(let i=0;i<3;i++)for(let j=0;j<3;j++)num+=nb[i]*toBig(M[i][j]-(i===j?1:0))*nb[j];let nn=0n;for(const x of nb)nn+=x*x;return toNum(num/nn);}
for(const d of [7,22,37,52,67,83,89.5])for(const hh of [3,5]){const n=axis(d),e=Math.exp(-hh/512);const B=bloch(n,e),R=readMatrix(n,e);
 let nd=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!Object.is(B[i][j],R[i][j]))nd++;
 const plant=f=>(fac)=>{const dd=(f[0]*n[0]+f[1]*n[1])+f[2]*n[2];return [0,1,2].map(q=>n[q]*(dd*fac)+e*(f[q]-n[q]*dd));};
 const M=fac=>{const c=[0,1,2].map(j=>plant([0,1,2].map(i=>i===j?1.0:0.0))(fac));return [0,1,2].map(i=>[0,1,2].map(j=>c[j][i]));};
 const ms=mu(M(1.0-2**-48),n), mg=mu(M(1.0+2**-48),n);
 console.log(`d=${d} h=${hh}/512: read_matrix differs from bloch in ${nd} of 9 entries; P9 shrink mu=${ms.toExponential(3)} (Gamma reads ${(-2*Math.log1p(ms)).toExponential(2)}, K ${(2*Math.abs(ms)/(6*u)).toFixed(2)}x6u); grow mu=${mg.toExponential(3)} (mu>0: slowest_rate returns its bracket end, K ${(2*Math.abs(mg)/(6*u)).toFixed(2)}x6u)`);}
