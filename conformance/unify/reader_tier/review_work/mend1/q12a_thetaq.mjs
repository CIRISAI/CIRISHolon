// Is W3 in the J = 1/2 sector a function of theta*q alone at beat 1?  Positive angles only,
// sector q12a (M = +1/2 along n), L = 16, relative coordinates, even class, PAIR_B, committed host.
// Points: theta*q = -pi/72 three ways (the seen product), q = 0, q = 2/3 (seen). No negative angle,
// no M = -1/2 sector, no theta*q = +pi/72.
import {walkers} from '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/walkers.mjs';
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]], D=[[-s,s],[c,0]];
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
function prod(x0,x1,x2,w=1){ const v=[]; for(let l=0;l<8;l++){ const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]); v.push([w*z[0],w*z[1]]); } return v; }
const add=(...vs)=>vs[0].map((_,l)=>vs.reduce((t,v)=>[t[0]+v[l][0],t[1]+v[l][1]],[0,0]));
const sectors={
  q32:prod(U,U,U),
  q12a:add(prod(U,D,U,Math.SQRT1_2),prod(D,U,U,-Math.SQRT1_2)),
  q12s:add(prod(U,U,D,Math.sqrt(2/3)),prod(U,D,U,-Math.sqrt(1/6)),prod(D,U,U,-Math.sqrt(1/6))),
};
const L=16;
async function w3(sector,theta,q){
  if(!(theta>=0)) throw new Error('no negative angle');
  const w=await walkers({N:3,L,workers:1,theta,q,evenSector:true,relative:true});
  const x=w.state; x.fill(0); sectors[sector].forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  await w.beat();
  const y=w.state; let p=0; for(let l=0;l<16;l++) p+=y[l]*y[l];
  await w.close(); return p;
}
const T=Math.PI/24, rows=[
  ['q12a',0,-1/3],['q12a',T,-1/3],['q12a',2*T,-1/6],['q12a',T/2,-2/3],['q12a',T,0],['q12a',T,2/3],
  ['q12s',T,-1/3],['q12s',2*T,-1/6],
  ['q32',T,-1/3],['q32',2*T,-1/6]];
const t0=Date.now();
for(const [sec,th,q] of rows){ const v=await w3(sec,th,q); console.log(sec.padEnd(5),'theta/(pi/24) =',(th/T).toFixed(3),' q =',q.toFixed(6),' theta*q/(pi/72) =',(th*q/(Math.PI/72)).toFixed(3),' W3 =',v.toPrecision(15)); }
console.log('seconds',(Date.now()-t0)/1000);
