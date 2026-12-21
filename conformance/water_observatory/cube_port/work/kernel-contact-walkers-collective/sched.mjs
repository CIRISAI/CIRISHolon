// Which sub-steps does pair_beat pulse after? Independent JS referee with a selectable pulse set.
import {readFileSync} from 'node:fs';
const K=process.argv[2];
const {instance:{exports:w}}=await WebAssembly.instantiate(readFileSync(K+'/kernel_contact_simd.wasm'));
const theta=Math.PI/24,q=-1/3;
const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*w.pair_count());
const add=([a,b],[c,d])=>[a+c,b+d], mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
const lane=(x,i)=>[x[2*i],x[2*i+1]];
const move=(x,a,s,L)=>{const stride=L**a,u=Math.floor(x/stride)%L;return x+stride*((u+s+L)%L-u);};
const sigma=[[[0,0],[1,0],[1,0],[0,0]],[[0,0],[0,-1],[0,1],[0,0]],[[1,0],[0,0],[0,0],[-1,0]]];
const A=sigma[0].map((_,i)=>mul([1/Math.sqrt(3),0],sigma.map(s=>s[i]).reduce(add)));
function collide(v,t,charge){
  const singlet=[0,Math.SQRT1_2,-Math.SQRT1_2,0];
  const H=v.map((_,i)=>v.map((_,j)=>add([singlet[i]*singlet[j],0],mul([charge,0],mul(A[2*(i>>1)+(j>>1)],A[2*(i&1)+(j&1)])))));
  let sum=v;
  for(let n=1;n<=18;n++){ v=H.map(row=>mul([0,-t/n],row.map((h,i)=>mul(h,v[i])).reduce(add))); sum=sum.map((s,i)=>add(s,v[i])); }
  return sum;
}
function referee(L,input,pulses){
  const V=L**3; let x=input;
  for(let f=0;f<3;f++) for(let h=0;h<5;h++){
    const a=(f+Math.min(h,4-h))%3, weight=h===2?2:1;
    for(let j=0;j<2;j++){
      const out=new Float64Array(x.length), bit=2>>j;
      for(let i=0;i<V*V;i++) for(const sign of [-1,1]){
        const site=Math.floor(i/V**j)%V; let dest=site;
        for(let step=0;step<weight;step++) dest=move(dest,a,sign,L);
        for(let b=0;b<4;b++) for(let c=0;c<4;c++) if(!((b^c)&(3^bit))){
          const S=sigma[a][2*Number(!!(b&bit))+Number(!!(c&bit))];
          const P=add([b===c?0.5:0,0],mul([sign/2,0],S));
          const z=mul(P,lane(x,4*i+c));
          const k=8*(i+(dest-site)*V**j)+2*b;
          out[k]+=z[0]; out[k+1]+=z[1];
        }
      }
      x=out;
    }
    if(pulses.includes(h)) for(let i=0;i<V*V;i+=V+1) x.set(collide([0,1,2,3].map(b=>lane(x,4*i+b)),theta,q).flat(),8*i);
  }
  return x;
}
const L=3, n=8*L**6;
const input=Float64Array.from({length:n},(_,i)=>Math.sin(i*i*0.71+0.1)); const d=Math.hypot(...input); for(let i=0;i<n;i++) input[i]/=d;
w.pair_init(L,0,theta,q); view().set(input); w.pair_beat(0); const y=view().slice();
const diff=(x,y)=>{let m=0;for(let i=0;i<x.length;i+=2)m=Math.max(m,Math.hypot(x[i]-y[i],x[i+1]-y[i+1]));return m;};
for(const pulses of [[2,3],[1,2],[0,3],[1,4]]) console.log('pulse after 0-based hop indices',JSON.stringify(pulses),'(= after completed sub-steps',JSON.stringify(pulses.map(h=>h+1))+')','max |kernel-referee| =',diff(y,referee(L,input,pulses)));
