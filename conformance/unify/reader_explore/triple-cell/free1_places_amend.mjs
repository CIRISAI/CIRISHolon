// Free reference in a box the walk has not filled: ONE walker (N=1, even sector, full coordinates) from one site,
// spin up along n (the q32 sector's spinor) or along z. For three free walkers in the product state UUU the
// coincidence weights are sums over sites of P(x)^2 (a pair) and P(x)^3 (the triple).
// usage: node free1.mjs L beats
import {host} from './tri_places_amend.mjs';
const L=Number(process.argv[2]??240), beats=Number(process.argv[3]??16);
const side=L/2, V=side**3;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const wrap=d=>d>side/2?d-side:d;
console.log(`# N=1 even sector, L=${L} sites (side ${side} cells); wrap-free while 6*beats < ${L/2} sites; spin up along n`);
console.log('t | pair = sum P^2 | triple localized = sum P^3 | triple at total momentum zero | pair at total momentum zero | <r^2> one walker (cells^2) | pair sep <r01^2> | P(origin) | norm');
const w=await host({N:1,L,theta:0,evenSector:true,memoryMiB:1024});
const x=w.state; x.fill(0); x[0]=c; x[2]=s; x[3]=s;
for(let t=0;t<=beats;t++) {
  const y=w.state; let p2=0,p3=0,r2=0,norm=0,mx=0,my=0,mz=0; const A=new Float64Array(8), B=new Float64Array(6);
  for(let i=0;i<V;i++) { const p=y[4*i]**2+y[4*i+1]**2+y[4*i+2]**2+y[4*i+3]**2; if(p===0) continue;
    const X=wrap(i%side),Y=wrap(Math.floor(i/side)%side),Z=wrap(Math.floor(i/(side*side)));
    norm+=p; p2+=p*p; p3+=p*p*p; r2+=p*(X*X+Y*Y+Z*Z); mx+=p*X; my+=p*Y; mz+=p*Z;
    const ar=y[4*i],ai=y[4*i+1],br=y[4*i+2],bi=y[4*i+3];
    const aar=ar*ar-ai*ai,aai=2*ar*ai, abr=ar*br-ai*bi,abi=ar*bi+ai*br, bbr=br*br-bi*bi,bbi=2*br*bi;
    B[0]+=aar;B[1]+=aai;B[2]+=abr;B[3]+=abi;B[4]+=bbr;B[5]+=bbi;
    A[0]+=aar*ar-aai*ai;A[1]+=aar*ai+aai*ar; A[2]+=aar*br-aai*bi;A[3]+=aar*bi+aai*br;
    A[4]+=bbr*ar-bbi*ai;A[5]+=bbr*ai+bbi*ar; A[6]+=bbr*br-bbi*bi;A[7]+=bbr*bi+bbi*br; }
  const T0=A[0]**2+A[1]**2+3*(A[2]**2+A[3]**2)+3*(A[4]**2+A[5]**2)+A[6]**2+A[7]**2, P0=B[0]**2+B[1]**2+2*(B[2]**2+B[3]**2)+B[4]**2+B[5]**2;
  const var1=r2-(mx*mx+my*my+mz*mz);
  const y0=y[0]**2+y[1]**2+y[2]**2+y[3]**2;
  console.log([t,p2.toExponential(4),p3.toExponential(4),T0.toExponential(4),P0.toExponential(4),r2.toFixed(4),(2*var1).toFixed(4),y0.toExponential(3),norm.toFixed(12)].join(' | '));
  if(t<beats) await w.beat();
}
await w.close();
