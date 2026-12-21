// Hop-level read inside the first beat: three-coincidence and pair-coincidence weights after each of the 15 sub-steps,
// contact ON against OFF. usage: node hop.mjs L schedule sector
import {host} from './tri_places_amend.mjs';
const L=Number(process.argv[2]??16), schedule=process.argv[3]??'B', sector=process.argv[4]??'q32';
const side=L/2, V=side**3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4), U=[[c,0],[s,s]], D=[[-s,s],[c,0]];
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,x2,w=1)=>Array.from({length:8},(_,l)=>{ const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]); return [w*z[0],w*z[1]]; });
const add=(...vs)=>vs[0].map((_,l)=>vs.reduce((t,v)=>[t[0]+v[l][0],t[1]+v[l][1]],[0,0]));
const sectors={q32:prod(U,U,U),q12s:add(prod(U,U,D,Math.sqrt(2/3)),prod(U,D,U,-Math.sqrt(1/6)),prod(D,U,U,-Math.sqrt(1/6))),q12a:add(prod(U,D,U,Math.SQRT1_2),prod(D,U,U,-Math.SQRT1_2))};
async function go(on) {
  const w=await host({N:3,L,workers:1,theta:on?Math.PI/24:0,schedule,evenSector:true,relative:true,memoryMiB:1024});
  const x=w.state; x.fill(0); sectors[sector].forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  const rows=[];
  await w.beat(false,null,(step,y,a,weight,hit)=>{ let p3=0,p02=0,p01=0;
    for(let l=0;l<16;l++) p3+=y[l]*y[l];
    for(let b=0;b<V;b++) { const base=16*(V*b); for(let l=0;l<16;l++) p02+=y[base+l]**2; const d=16*(b+V*b); for(let l=0;l<16;l++) p01+=y[d+l]**2; }
    rows.push({step,a,weight,hit,p3,p02,p01}); });
  await w.close(); return rows;
}
const off=await go(false), on=await go(true), f=x=>x.toExponential(4);
console.log(`# hop-level, first beat, N=3 relative even sector L=${L}, schedule ${schedule}, sector ${sector}, theta=pi/24, q=-1/3`);
console.log('sub-step | axis | size | pulse after it | p3 on | p3 off | pair 0-2 on | off | pair 0-1 on | off');
for(let h=0;h<15;h++) console.log([h+1,'xyz'[on[h].a],on[h].weight,on[h].hit?'yes':'no',f(on[h].p3),f(off[h].p3),f(on[h].p02),f(off[h].p02),f(on[h].p01),f(off[h].p01)].join(' | '));
