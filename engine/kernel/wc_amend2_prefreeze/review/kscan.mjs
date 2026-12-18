// K = 2|n^T D n|/(n.n) exact (BigInt rationals) at the origin's beat map, kind 0 (read_vec columns) and kind 1 (bloch columns),
// at off-grid axes (not 15..90 step 15) and widths (h*512 not 1,2,4). Also the kind-1 analogue of A2-P1 (kept eigenvalue -2^-48) and its sign-flipped twin.
import {bloch,axis,readVec} from './bloch_port.mjs'; import {toBig,toNum} from './exact.mjs';
const u=2**-53; const gridA=[15,30,45,60,75,90];
function Kof(M,n){const nb=n.map(toBig);let num=0n;for(let i=0;i<3;i++)for(let j=0;j<3;j++)num+=nb[i]*toBig(M[i][j]-(i===j?1:0))*nb[j];let nn=0n;for(const x of nb)nn+=x*x;return 2*toNum(num/nn);} // signed: 2 mu
let w0=0,w1=0,pos0=0,pos1=0,cnt=0,minPlant=1e9,maxPlant1=0;
const axes=[];for(let k=0;k<200;k++){const d=0.37+k*0.4471;if(!gridA.includes(d)&&d<90)axes.push(d);} axes.push(7,22,37,52,67,83,89.5);
for(const d of axes)for(const hh of [1.5,3,3.7,5,5.9]){const n=axis(d),h=hh/512,e=Math.exp(-h);
 const cols0=[0,1,2].map(j=>readVec([0,1,2].map(i=>i===j?1.0:0.0),n,e)); const M0=[0,1,2].map(i=>[0,1,2].map(j=>cols0[j][i]));
 const M1=bloch(n,e);
 // plant A2-P1 in kind 0: kept term n_q (d (1 - 2^-48))
 const pl=[0,1,2].map(j=>{const f=[0,1,2].map(i=>i===j?1.0:0.0);const dd=(f[0]*n[0]+f[1]*n[1])+f[2]*n[2];return [0,1,2].map(q=>n[q]*(dd*(1.0-2**-48))+e*(f[q]-n[q]*dd));});
 const MP=[0,1,2].map(i=>[0,1,2].map(j=>pl[j][i]));
 const k0=Kof(M0,n),k1=Kof(M1,n),kp=Kof(MP,n); cnt++;
 w0=Math.max(w0,Math.abs(k0));w1=Math.max(w1,Math.abs(k1)); if(k0>0)pos0++; if(k1>0)pos1++; minPlant=Math.min(minPlant,Math.abs(kp)/(6*u));}
console.log({points:cnt, kind0_worst_K_over_6u:w0/(6*u), kind1_worst_K_over_129u:w1/(129*u), kind1_worst_K_u:w1/u, kind0_mu_positive:pos0, kind1_mu_positive:pos1, A2P1_min_multiple_of_6u:minPlant,
 note:'a kind-1 kept-eigenvalue shift of 2^-48 gives K about 7.1e-15 = '+(2*2**-48/(129*u)).toFixed(3)+' of 129u'});
