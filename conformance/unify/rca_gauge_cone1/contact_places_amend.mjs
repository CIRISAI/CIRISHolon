// Independent source-scatter and dense spin referee for the contact tier.
// SPEC_READER Amendment 1 (baa0639e): pin of the amended contact kernel, and the referee contacts after frame hops 1 and 2 (after 2 and 3 sub-steps, Lean's face middles).
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {factor} from './resolvent.mjs';
import {checkLocal} from '../../../engine/kernel/collective_spin.mjs';
const bytes = readFileSync(new URL('../../../engine/kernel/kernel_contact_simd.wasm', import.meta.url));
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  '26966504a62faf486788de648bb19aa145920b11e4be2e14b46d5f2742fe77df');
const {instance: {exports: w}} = await WebAssembly.instantiate(bytes);
const theta = Math.PI/24, q = -1/3;
const view = () => new Float64Array(w.memory.buffer, w.pair_ptr(), 8*w.pair_count());
const norm = x => x.reduce((s,v) => s + v*v, 0);
function seed(n) {
  const x = Float64Array.from({length:n}, (_,i) => Math.sin(i*i*0.71+0.1));
  const d = Math.sqrt(norm(x));
  return x.map(v => v/d);
}
function diff(x,y) {
  assert.equal(x.length,y.length);
  let d = 0;
  for(let i=0;i<x.length;i+=2) d = Math.max(d,Math.hypot(x[i]-y[i],x[i+1]-y[i+1]));
  return d;
}
function check(name,d,plant=false) {
  console.log(name,d);
  assert(Number.isFinite(d) && (plant ? d>1e-13 : d<1e-13),name);
}
function beat(inv=0) {
  assert.equal(w.pair_beat(inv),0);
  return view().slice();
}
function init(L,rel,t=theta,charge=q) {
  assert.equal(w.pair_init(L,rel,t,charge),0);
  assert.equal(w.pair_count(),L**(rel ? 3 : 6));
}
const add = ([a,b],[c,d]) => [a+c,b+d];
const mul = ([a,b],[c,d]) => [a*c-b*d,a*d+b*c];
const cis = t => [Math.cos(t),Math.sin(t)];
const lane = (x,i) => [x[2*i],x[2*i+1]];
const move = (x,a,s,L) => {
  const stride = L**a, u = Math.floor(x/stride)%L;
  return x+stride*((u+s+L)%L-u);
};
const sigma = [[[0,0],[1,0],[1,0],[0,0]],[[0,0],[0,-1],[0,1],[0,0]],[[1,0],[0,0],[0,0],[-1,0]]];
const A = sigma[0].map((_,i) => mul([1/Math.sqrt(3),0],sigma.map(s=>s[i]).reduce(add)));
// Taylor expansion of the full generator, independent of the WAT factorization.
function collide(v,t,charge) {
  const singlet = [0,Math.SQRT1_2,-Math.SQRT1_2,0];
  const H = v.map((_,i)=>v.map((_,j)=>add([singlet[i]*singlet[j],0],
    mul([charge,0],mul(A[2*(i>>1)+(j>>1)],A[2*(i&1)+(j&1)])))));
  let sum = v;
  for(let n=1;n<=14;n++) {
    v = H.map(row=>mul([0,-t/n],row.map((h,i)=>mul(h,v[i])).reduce(add)));
    sum = sum.map((s,i)=>add(s,v[i]));
  }
  return sum;
}
function referee(L,input,t,charge,link) {
  const V=L**3;
  let x=input;
  for(let f=0;f<3;f++) for(let h=0;h<5;h++) {
    const a=(f+Math.min(h,4-h))%3, weight=h===2?2:1;
    for(let j=0;j<2;j++) {
      const out=new Float64Array(x.length), bit=2>>j;
      for(let i=0;i<V*V;i++) for(const sign of [-1,1]) {
        const site=Math.floor(i/V**j)%V;
        let dest=site, phase=0;
        for(let step=0;step<weight;step++) {
          const next=move(dest,a,sign,L);
          phase+=sign*link(j,sign>0?dest:next,a);
          dest=next;
        }
        for(let b=0;b<4;b++) for(let c=0;c<4;c++) if(!((b^c)&(3^bit))) {
          const S=sigma[a][2*Number(!!(b&bit))+Number(!!(c&bit))];
          const P=add([b===c?0.5:0,0],mul([sign/2,0],S));
          const z=mul(cis(phase),mul(P,lane(x,4*i+c)));
          const k=8*(i+(dest-site)*V**j)+2*b;
          out[k]+=z[0]; out[k+1]+=z[1];
        }
      }
      x=out;
    }
    if(h===1||h===2) for(let i=0;i<V*V;i+=V+1) {
      x.set(collide([0,1,2,3].map(b=>lane(x,4*i+b)),t,charge).flat(),8*i);
    }
  }
  for(let i=0;i<V*V;i++) for(let b=0;b<4;b++) {
    x.set(mul(cis(link(0,i%V,3)+link(1,Math.floor(i/V),3)),lane(x,4*i+b)),8*i+2*b);
  }
  return x;
}
function full(L,x,link,t=theta,charge=q) {
  init(L,0,t,charge); view().set(x);
  for(let j=0;j<2;j++) for(let i=0;i<L**3;i++) for(let a=0;a<4;a++)
    assert.equal(w.pair_link(j,i,a,link(j,i,a)),0);
  return beat();
}
assert.notEqual(w.pair_beat(0),0);
assert.notEqual(w.pair_init(7,0,theta,q),0);
assert.notEqual(w.pair_init(25,1,theta,q),0);
assert.notEqual(w.pair_init(6,1,NaN,q),0);
const links=(j,i,a)=>0.17*Math.sin(1+7*j+2*i+3*a);
const zero=()=>0;
const input=seed(8*3**6);
for(const [t,charge] of [[0,q],[theta,0],[theta,q],[theta,2/3]]) {
  const y=full(3,input,links,t,charge);
  check(`scatter theta=${t} Q=${charge}`,diff(y,referee(3,input,t,charge,links)));
  check('inverse',diff(beat(1),input));
}
const actual=full(3,input,links);
check('omit contact',diff(actual,full(3,input,links,0)),true);
check('omit links',diff(actual,full(3,input,zero)),true);
const gauge=(j,i,time)=>0.3*Math.cos(i+2*j+time);
function transform(x,time) {
  const y=x.slice();
  for(let i=0;i<27**2;i++) for(let b=0;b<4;b++) {
    y.set(mul(cis(gauge(0,i%27,time)+gauge(1,Math.floor(i/27),time)),lane(x,4*i+b)),8*i+2*b);
  }
  return y;
}
const changed=(j,i,a)=>links(j,i,a)-gauge(j,i,0)+(a===3?gauge(j,i,1):gauge(j,move(i,a,1,3),0));
check('gauge covariance',diff(full(3,transform(input,0),changed),transform(actual,1)));

// On an even torus both walkers move by the same parity on every hop.
// Odd relative parity therefore excludes all encounters. For a product
// at coincidence a nonzero 2x2 spin minor witnesses non-factorization.
const product=new Float64Array(8*4**6);
product[2]=1;
const together=full(4,product,zero);
const free=full(4,product,zero,0);
function minor(x) {
  let largest=0;
  for(let i=0;i<x.length/2;i+=4) {
    const [r,s]=mul(lane(x,i),lane(x,i+3));
    const [u,v]=mul(lane(x,i+1),lane(x,i+2));
    largest=Math.max(largest,Math.hypot(r-u,s-v));
  }
  return largest;
}
check('free product minor',minor(free));
check('contact product minor',minor(together),true);
product[2]=0; product[10]=1;
check('noncoincident parity',diff(full(4,product,zero),full(4,product,zero,0)));
assert.notEqual(w.pair_ports(0),0); // no four-lane reduction for arbitrary local sources

// K/2 is periodic here. Lift the relative field with exp(i K.(x+y)/2).
function lift(x,L,k) {
  const V=L**3, y=new Float64Array(8*V*V);
  for(let i=0;i<V;i++) for(let j=0;j<V;j++) {
    let r=0, phase=0;
    for(let a=0;a<3;a++) {
      const u=Math.floor(i/L**a)%L, v=Math.floor(j/L**a)%L;
      r+=((u-v+L)%L)*L**a; phase+=k[a]*(u+v)/2;
    }
    const z=mul(cis(phase),[1/Math.sqrt(V),0]);
    for(let b=0;b<4;b++) y.set(mul(z,lane(x,4*r+b)),8*(i+V*j)+2*b);
  }
  return y;
}
function reduced(L,x,k) {
  init(L,1); view().set(x);
  k.forEach((v,a)=>assert.equal(w.pair_momentum(a,v),0));
  return beat();
}
for(const L of [6,12,18,24]) {
  const k=[4*Math.PI/L,0,-4*Math.PI/L], x=seed(8*L**3), y=reduced(L,x,k);
  check(`relative inverse L=${L}`,diff(beat(1),x));
  const drift=Math.abs(norm(y)-norm(x));
  console.log(`norm drift L=${L}`,drift); assert(drift<1e-11);
  // Compare the ordinary interacting beat U with F + JB. B records six
  // changes on the live trajectory. J injects them into an empty free walk.
  view().set(x);
  assert.equal(w.pair_ports(0),0);
  check('record preserves dynamics',diff(view(),y));
  const ports=new Float64Array(w.memory.buffer,w.pair_ports_ptr(),48);
  for(let p=0;p<6;p++) assert(norm(ports.subarray(8*p,8*p+8))>0);
  function inject() {
    view().fill(0);
    assert.equal(w.pair_ports(1),0);
    return view().slice();
  }
  const correction=inject();
  ports.fill(0,40); // plant: lose the sixth pulse
  const missing=inject();
  init(L,1,0); view().set(x);
  k.forEach((v,a)=>assert.equal(w.pair_momentum(a,v),0));
  const freeBeat=beat();
  const residual=y.map((v,i)=>v-freeBeat[i]);
  check(`24-port reconstruction L=${L}`,diff(residual,correction));
  check('missing last port',diff(residual,missing),true);
  // Form a known RHS with the ordinary interacting beat, not the port path.
  // |z|>1 stays off both spectra. Reuse the same factorization for two RHSs.
  const z=[1.2,0.3], solve=factor(w,L,k,theta,q,z);
  for(const solution of [x,y]) {
    view().set(solution);
    const u=beat();
    const rhs=solution.map((v,i)=>z[0]*v+(i%2?1:-1)*z[1]*solution[i^1]-u[i]);
    check(`resolvent L=${L}`,diff(solve(rhs),solution));
  }
  if(L===6) {
    const z=full(L,lift(x,L,k),zero);
    check('full vs relative',diff(z,lift(y,L,k)));
    check('swap momentum',diff(z,lift(reduced(L,x,k.map(v=>-v)),L,k)),true);
  }
}
checkLocal(w);
console.log('contact checks passed');
if(process.argv.includes('--bench')) {
  for(const [L,rel,batch] of [[6,0,1],[6,1,100],[12,1,10],[18,1,5],[24,1,2]]) {
    init(L,rel); view()[0]=1;
    const sample=()=>{
      const t=performance.now();
      for(let i=0;i<batch;i++) { w.pair_beat(0); w.pair_beat(1); }
      return (performance.now()-t)/(2*batch);
    };
    sample(); sample();
    const median=Array.from({length:9},sample).sort((a,b)=>a-b)[4];
    console.log(`L=${L} relative=${rel} median_ms_per_beat=${median.toFixed(5)}`);
  }
}
