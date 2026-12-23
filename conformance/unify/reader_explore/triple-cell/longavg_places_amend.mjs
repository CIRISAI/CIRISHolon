// Finite-size scaling of the time-averaged coincidence weights: a bound state holds a weight that does not fall with
// the box; scattering states hold the uniform value 1/V (pair) and 1/V^2 (triple).
// usage: node longavg.mjs L t1 t2 schedule sector [q] [thetaMult]
import {host} from './tri_places_amend.mjs';
const L=Number(process.argv[2]??12), t1=Number(process.argv[3]??20), t2=Number(process.argv[4]??60), schedule=process.argv[5]??'B';
const sector=process.argv[6]??'q32', q=Number(process.argv[7]??-1/3), theta=Number(process.argv[8]??1)*Math.PI/24;
const side=L/2, V=side**3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4), U=[[c,0],[s,s]], D=[[-s,s],[c,0]];
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,x2,w=1)=>Array.from({length:8},(_,l)=>{ const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]); return [w*z[0],w*z[1]]; });
const add=(...vs)=>vs[0].map((_,l)=>vs.reduce((t,v)=>[t[0]+v[l][0],t[1]+v[l][1]],[0,0]));
const sectors={q32:prod(U,U,U),q12s:add(prod(U,U,D,Math.sqrt(2/3)),prod(U,D,U,-Math.sqrt(1/6)),prod(D,U,U,-Math.sqrt(1/6))),q12a:add(prod(U,D,U,Math.SQRT1_2),prod(D,U,U,-Math.SQRT1_2))};
async function go(on) {
  const w=await host({N:3,L,workers:2,theta:on?theta:0,qpair:()=>q,schedule,evenSector:true,relative:true,memoryMiB:1024});
  const x=w.state; x.fill(0); sectors[sector].forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  let a3=0,a02=0,a01=0,n=0,max3=0;
  for(let t=1;t<=t2;t++) { await w.beat(); if(t<t1) continue; const y=w.state; let p3=0,p02=0,p01=0;
    for(let l=0;l<16;l++) p3+=y[l]*y[l];
    for(let b=0;b<V;b++) { const base=16*(V*b); for(let l=0;l<16;l++) p02+=y[base+l]**2; const d=16*(b+V*b); for(let l=0;l<16;l++) p01+=y[d+l]**2; }
    a3+=p3; a02+=p02; a01+=p01; n++; max3=Math.max(max3,p3); }
  await w.close(); return {p3:a3/n,p02:a02/n,p01:a01/n,max3};
}
const off=await go(false), on=await go(true), f=x=>x.toExponential(4);
console.log(`L=${L} (side ${side}, V=${V}) schedule ${schedule} sector ${sector} q=${q} theta=${(theta/(Math.PI/24)).toFixed(2)}*pi/24, mean over beats ${t1}..${t2}: uniform pair ${f(1/V)} triple ${f(1/V/V)}`);
console.log(`  triple  on ${f(on.p3)} off ${f(off.p3)} | on*V^2 ${(on.p3*V*V).toFixed(3)} off*V^2 ${(off.p3*V*V).toFixed(3)} | max on ${f(on.max3)} max off ${f(off.max3)}`);
console.log(`  pair 0-2 on ${f(on.p02)} off ${f(off.p02)} | on*V ${(on.p02*V).toFixed(3)} off*V ${(off.p02*V).toFixed(3)}; pair 0-1 on ${f(on.p01)} off ${f(off.p01)} | on*V ${(on.p01*V).toFixed(3)} off*V ${(off.p01*V).toFixed(3)}`);
