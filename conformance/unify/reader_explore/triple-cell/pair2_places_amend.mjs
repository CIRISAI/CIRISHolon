// Two exact walkers from one site, relative coordinate + even sector (total momentum zero), contact ON against OFF.
// usage: node pair2.mjs L beats schedule q [theta/(pi/24)]
import {host} from './tri_places_amend.mjs';
const L=Number(process.argv[2]??96), beats=Number(process.argv[3]??8), schedule=process.argv[4]??'B', q=Number(process.argv[5]??-1/3);
const theta=Number(process.argv[6]??1)*Math.PI/24;
const side=L/2, V=side**3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]], D=[[-s,s],[c,0]];
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,w=1)=>[0,1,2,3].map(l=>{ const z=mul(x0[(l>>1)&1],x1[l&1]); return [w*z[0],w*z[1]]; });
const add=(u,v)=>u.map((z,l)=>[z[0]+v[l][0],z[1]+v[l][1]]);
const sectors={singlet:add(prod(U,D,Math.SQRT1_2),prod(D,U,-Math.SQRT1_2)),tripletM1:prod(U,U),tripletM0:add(prod(U,D,Math.SQRT1_2),prod(D,U,Math.SQRT1_2))};
const wrap=d=>d>side/2?d-side:d;
async function go(name,on) {
  const w=await host({N:2,L,theta:on?theta:0,qpair:()=>q,schedule,evenSector:true,relative:true,memoryMiB:1024});
  const x=w.state; x.fill(0); sectors[name].forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  const rows=[];
  for(let t=0;t<=beats;t++) { const y=w.state; let p0=0,r2=0,pc=0,norm=0;
    for(let l=0;l<8;l++) p0+=y[l]*y[l];
    for(let i=0;i<V;i++) { let p=0; for(let l=0;l<8;l++) p+=y[8*i+l]**2; if(p===0) continue;
      const X=wrap(i%side),Y=wrap(Math.floor(i/side)%side),Z=wrap(Math.floor(i/(side*side)));
      norm+=p; r2+=p*(X*X+Y*Y+Z*Z); if(Math.abs(X)<=1&&Math.abs(Y)<=1&&Math.abs(Z)<=1) pc+=p; }
    rows.push({p0,r2,pc,norm}); if(t<beats) await w.beat(); }
  await w.close(); return rows;
}
console.log(`# N=2 relative even sector, L=${L} sites (side ${side} cells), schedule ${schedule}, theta=${(theta/(Math.PI/24)).toFixed(3)}*pi/24, q=${q}; wrap-free at the coincidence point while 12*beats < ${L}`);
for(const name of Object.keys(sectors)) {
  const off=await go(name,false), on=await go(name,true);
  console.log(`## ${name}`); console.log('t | p(coincide) on | off | on/off | <r^2> on | off | within one cell each way on | off | norm on');
  for(let t=0;t<=beats;t++) console.log([t,on[t].p0.toExponential(4),off[t].p0.toExponential(4),(on[t].p0/off[t].p0).toFixed(4),on[t].r2.toFixed(3),off[t].r2.toFixed(3),
    on[t].pc.toExponential(4),off[t].pc.toExponential(4),on[t].norm.toFixed(12)].join(' | '));
}
