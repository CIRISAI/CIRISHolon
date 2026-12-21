// Binding read: three exact walkers started in one cell, relative coordinates + even sector
// (total momentum zero; offsets in cells = 2 kernel sites), odd walker = walker 2 (the anchor),
// alike pair = walkers 0 and 1. Contact ON against OFF on the same box.
// usage: node bind.mjs L beats schedule qmode sectors workers [theta/(pi/24)]
//   schedule: A | B | S ; qmode: u:<q> (one q) or p:<qAlike>:<qUnlike> ; sectors: comma list of q32,q12s,q12a,w32 or all
import {host} from './tri_places_amend.mjs';
const L=Number(process.argv[2]??16), beats=Number(process.argv[3]??6), schedule=process.argv[4]??'B';
const qmode=process.argv[5]??'u:-0.3333333333333333', sectorArg=process.argv[6]??'all', workers=Number(process.argv[7]??2);
const theta=Number(process.argv[8]??1)*Math.PI/24;
const [kind,q1,q2]=qmode.split(':'); const qA=Number(q1), qB=kind==='p'?Number(q2):qA;
const qpair=(i,j)=>((i===2||j===2)?qB:qA);
const N=3, lanes=8;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]], D=[[-s,s],[c,0]]; // up, down along n=(1,1,1)/sqrt3; index = bit value (0 = up along z)
const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
function prod(x0,x1,x2,w=1) { const v=[]; for(let l=0;l<8;l++) { const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]); v.push([w*z[0],w*z[1]]); } return v; }
const add=(...vs)=>vs[0].map((_,l)=>vs.reduce((t,v)=>[t[0]+v[l][0],t[1]+v[l][1]],[0,0]));
const sectors={
  q32:{label:'S=3/2 M_n=3/2 (alike pair symmetric)',v:prod(U,U,U)},
  w32:{label:'S=3/2 M_n=1/2 (alike pair symmetric)',v:add(prod(U,U,D,1/Math.sqrt(3)),prod(U,D,U,1/Math.sqrt(3)),prod(D,U,U,1/Math.sqrt(3)))},
  q12s:{label:'S=1/2 M_n=1/2, alike pair symmetric (triplet)',v:add(prod(U,U,D,Math.sqrt(2/3)),prod(U,D,U,-Math.sqrt(1/6)),prod(D,U,U,-Math.sqrt(1/6)))},
  q12a:{label:'S=1/2 M_n=1/2, alike pair antisymmetric (singlet)',v:add(prod(U,D,U,Math.SQRT1_2),prod(D,U,U,-Math.SQRT1_2))},
};
const names=sectorArg==='all'?Object.keys(sectors):sectorArg.split(',');
const side=L/2, V=side**3;
const wrap=d=>{ d=((d%side)+side)%side; return d>side/2?d-side:d; };
const cx=new Int16Array(V), cy=new Int16Array(V), cz=new Int16Array(V);
for(let i=0;i<V;i++) { cx[i]=wrap(i%side); cy[i]=wrap(Math.floor(i/side)%side); cz[i]=wrap(Math.floor(i/(side*side))); }
const NB=18;
function read(y) {
  let norm=0,p3=0,p02=0,p12=0,p01=0,r02=0,r12=0,r01=0,pc=0,apart=0,ang=0; const hist=new Float64Array(NB);
  for(let b=0;b<V;b++) { const bx=cx[b],by=cy[b],bz=cz[b], b2=bx*bx+by*by+bz*bz;
    for(let a=0;a<V;a++) {
      const base=16*(a+V*b); let p=0; for(let l=0;l<16;l++) { const t=y[base+l]; p+=t*t; }
      if(p<1e-300) continue;
      const ax=cx[a],ay=cy[a],az=cz[a], a2=ax*ax+ay*ay+az*az;
      const dx=wrap(ax-bx),dy=wrap(ay-by),dz=wrap(az-bz);
      norm+=p; if(a===0) p02+=p; if(b===0) p12+=p; if(a===b) p01+=p; if(a===0&&b===0) p3+=p;
      r02+=p*a2; r12+=p*b2; r01+=p*(dx*dx+dy*dy+dz*dz);
      if(Math.abs(ax)<=1&&Math.abs(ay)<=1&&Math.abs(az)<=1&&Math.abs(bx)<=1&&Math.abs(by)<=1&&Math.abs(bz)<=1) pc+=p;
      if(a2>0&&b2>0) { const co=Math.max(-1,Math.min(1,(ax*bx+ay*by+az*bz)/Math.sqrt(a2*b2))), th=Math.acos(co)*180/Math.PI;
        apart+=p; ang+=p*th; hist[Math.min(NB-1,Math.floor(th/(180/NB)))]+=p; }
    } }
  return {norm,p3,p02,p12,p01,r02,r12,r01,pc,apart,ang:ang/apart,hist:Array.from(hist,h=>h/apart)};
}
function exchange(y) { // <psi| swap walkers 0,1 |psi>
  let re=0;
  for(let b=0;b<V;b++) for(let a=0;a<V;a++) { const p=16*(a+V*b), q=16*(b+V*a);
    for(let l=0;l<8;l++) { const m=(l&1)|(((l>>1)&1)<<2)|(((l>>2)&1)<<1); re+=y[p+2*l]*y[q+2*m]+y[p+2*l+1]*y[q+2*m+1]; } }
  return re;
}
async function go(name,on) {
  const w=await host({N,L,workers,theta:on?theta:0,qpair,schedule,evenSector:true,relative:true,memoryMiB:1024});
  const x=w.state; x.fill(0); sectors[name].v.forEach(([re,im],l)=>{ x[2*l]=re; x[2*l+1]=im; });
  const rows=[]; let phase=null;
  if(on) { await w.collide(); const y=w.state; let re=0,im=0; sectors[name].v.forEach(([a,b],l)=>{ re+=a*y[2*l]+b*y[2*l+1]; im+=a*y[2*l+1]-b*y[2*l]; });
    phase=[Math.hypot(re,im),Math.atan2(im,re)]; await w.collide(true); }
  for(let t=0;t<=beats;t++) { rows.push(read(w.state)); if(t<beats) await w.beat(); }
  const ex=exchange(w.state);
  await w.close();
  return {rows,ex,phase};
}
const f=(x,d=4)=>x.toExponential(d);
console.log(`# N=3 relative even sector, L=${L} sites (side ${side} cells, V=${V}), schedule ${schedule}, theta=${(theta/(Math.PI/24)).toFixed(3)}*pi/24, q alike=${qA} unlike=${qB}, beats ${beats}; uniform values: pair 1/V=${f(1/V,3)}, triple 1/V^2=${f(1/V/V,3)}, compact (27/V)^2=${f((27/V)**2,3)}`);
for(const name of names) {
  const t0=Date.now(), off=await go(name,false), on=await go(name,true);
  console.log(`\n## sector ${name}: ${sectors[name].label}; one pulse at triple coincidence: modulus ${on.phase[0].toFixed(12)} phase ${(on.phase[1]/(Math.PI/24)).toFixed(6)}*pi/24; <swap01> end: on ${on.ex.toFixed(12)} off ${off.ex.toFixed(12)}; ${Date.now()-t0} ms`);
  console.log('t | p3 on | p3 off | p02 on | p02 off | p01 on | p01 off | r02^2 on | off | r01^2 on | off | compact on | off | angle on | off | w[100,110) on | off | norm on');
  for(let t=0;t<=beats;t++) { const a=on.rows[t], b=off.rows[t];
    console.log([t,f(a.p3),f(b.p3),f(a.p02),f(b.p02),f(a.p01),f(b.p01),a.r02.toFixed(3),b.r02.toFixed(3),a.r01.toFixed(3),b.r01.toFixed(3),f(a.pc),f(b.pc),
      a.ang.toFixed(2),b.ang.toFixed(2),a.hist[10].toFixed(4),b.hist[10].toFixed(4),a.norm.toFixed(12)].join(' | ')); }
  const last=on.rows[beats], lo=off.rows[beats];
  console.log('angle histogram at the last beat, 10-degree bins from 0 (on):',last.hist.map(h=>h.toFixed(3)).join(' '));
  console.log('angle histogram at the last beat, 10-degree bins from 0 (off):',lo.hist.map(h=>h.toFixed(3)).join(' '));
}
