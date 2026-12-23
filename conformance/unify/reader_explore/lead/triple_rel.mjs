// Three exact walkers, relative coordinates (total momentum zero), committed walkers kernel.
import {walkers} from '../../../../engine/kernel/walkers.mjs';
const N=3, L=Number(process.argv[2]??6), beats=Number(process.argv[3]??8), mem=Number(process.argv[4]??1024);
const V=L**3, lanes=2**N;
const coords=s=>[s%L, Math.floor(s/L)%L, Math.floor(s/(L*L))];
const wrap=d=>{ d=((d%L)+L)%L; return d>L/2?d-L:d; };
async function run(theta, q, spins, label) {
  const w=await walkers({N,L,theta,q,relative:true,memoryMiB:mem,workers:4});
  try {
    const x=w.state; x.fill(0);
    for(let lane=0;lane<lanes;lane++) {
      let amp=1;
      for(let j=0;j<N;j++) amp*=spins[j][(lane>>(N-1-j))&1];
      x[2*lane]=amp; // tuple 0: all relative offsets zero
    }
    const out=[];
    for(let t=0;t<=beats;t++) {
      const y=w.state;
      let norm=0,p3=0,pa=0,pb=0,pab=0,ra=0,rb=0,rab=0,cosNum=0,cosW=0;
      for(let i=0;i<V*V;i++) {
        let p=0; const base=2*lanes*i;
        for(let l=0;l<2*lanes;l++) p+=y[base+l]*y[base+l];
        if(p<1e-300) continue;
        const a=i%V, b=Math.floor(i/V);       // a = x0-x2, b = x1-x2
        const A=coords(a).map(wrap), B=coords(b).map(wrap);
        const a2=A[0]**2+A[1]**2+A[2]**2, b2=B[0]**2+B[1]**2+B[2]**2;
        const d=[wrap(A[0]-B[0]),wrap(A[1]-B[1]),wrap(A[2]-B[2])], d2=d[0]**2+d[1]**2+d[2]**2;
        norm+=p; if(a===0&&b===0) p3+=p; if(a===0) pa+=p; if(b===0) pb+=p; if(a===b) pab+=p;
        ra+=p*a2; rb+=p*b2; rab+=p*d2;
        if(a2>0&&b2>0) { cosNum+=p*(A[0]*B[0]+A[1]*B[1]+A[2]*B[2])/Math.sqrt(a2*b2); cosW+=p; }
      }
      out.push({t,norm:norm.toFixed(10),p3:p3.toExponential(3),p02:pa.toExponential(3),p12:pb.toExponential(3),p01:pab.toExponential(3),
        r02:ra.toFixed(3),r12:rb.toFixed(3),r01:rab.toFixed(3),cos_0_2_1:(cosNum/cosW).toFixed(5),wApart:cosW.toFixed(4)});
      if(t<beats) await w.beat();
    }
    console.log(label,'L',L,'theta',theta.toFixed(5),'q',q);
    console.table(out);
  } finally { await w.close(); }
}
const up=[1,0], dn=[0,1];
const t0=Date.now();
await run(0,-1/3,[up,up,dn],'free  u u d');
await run(Math.PI/24,-1/3,[up,up,dn],'contact u u d');
console.log('ms',Date.now()-t0);
