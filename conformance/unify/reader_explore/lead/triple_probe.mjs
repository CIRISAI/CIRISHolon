// Probe: three exact labelled walkers on the committed walkers kernel (read-only use of the repo host).
// Start all three at one site, evolve beats, read coincidence probabilities and separations host-side.
import {walkers} from '../../../../engine/kernel/walkers.mjs';

const N=3, L=Number(process.argv[2]??4), beats=Number(process.argv[3]??6);
const V=L**3, lanes=2**N;
function site(x,y,z){ return ((x%L+L)%L)+L*(((y%L+L)%L)+L*((z%L+L)%L)); }
function coords(s){ return [s%L, Math.floor(s/L)%L, Math.floor(s/(L*L))]; }
const d1=(a,b)=>{ let d=Math.abs(a-b); return Math.min(d,L-d); };
function dist2(s,t){ const a=coords(s), b=coords(t); return d1(a[0],b[0])**2+d1(a[1],b[1])**2+d1(a[2],b[2])**2; }

async function run(theta, spins, label) {
  const w=await walkers({N,L,theta,q:-1/3});
  try {
    const x=w.state; x.fill(0);
    // product spin state: spins[j] = [up,down] real amplitudes for walker j; walker 0 = high bit
    const s0=site(0,0,0), tuple=s0+V*s0+V*V*s0;
    for(let lane=0;lane<lanes;lane++) {
      let amp=1;
      for(let j=0;j<N;j++) amp*=spins[j][(lane>>(N-1-j))&1];
      x[2*(lanes*tuple+lane)]=amp;
    }
    const rows=[];
    for(let t=0;t<=beats;t++) {
      const y=w.state;
      let norm=0, p3=0, p01=0, p02=0, p12=0, r01=0,r02=0,r12=0;
      for(let i=0;i<V*V*V;i++) {
        let p=0; const base=2*lanes*i;
        for(let l=0;l<2*lanes;l++) p+=y[base+l]*y[base+l];
        if(p===0) continue;
        const a=i%V, b=Math.floor(i/V)%V, c=Math.floor(i/(V*V));
        norm+=p;
        if(a===b&&b===c) p3+=p;
        if(a===b) p01+=p; if(a===c) p02+=p; if(b===c) p12+=p;
        r01+=p*dist2(a,b); r02+=p*dist2(a,c); r12+=p*dist2(b,c);
      }
      rows.push({t,norm:norm.toFixed(12),p3:p3.toExponential(4),p01:p01.toExponential(4),p02:p02.toExponential(4),p12:p12.toExponential(4),r01:r01.toFixed(4),r02:r02.toFixed(4),r12:r12.toFixed(4)});
      if(t<beats) await w.beat();
    }
    console.log(label, 'theta=',theta.toFixed(5));
    console.table(rows);
  } finally { await w.close(); }
}
const up=[1,0], dn=[0,1], px=[Math.SQRT1_2,Math.SQRT1_2];
const t0=Date.now();
await run(0,[up,up,dn],'free uud');
await run(Math.PI/24,[up,up,dn],'contact uud');
await run(Math.PI/24,[up,dn,px],'contact u d +x');
console.log('ms',Date.now()-t0);
