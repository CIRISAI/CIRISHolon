// A G-TC3 plant whose landing is known before the freeze: the image run with the charge turned.
// By the identity W3(image; -theta, q) = W3(q12a; +theta, q), so the plant lands at W3(q12a; theta, -1/3) - W3(q12a; theta, +1/3).
import {host} from './h.mjs';
const N=3, L=12, th=Math.PI/24;
const c=Math.sqrt((1+1/Math.sqrt(3))/2), s=Math.sqrt((1-1/Math.sqrt(3))/4);
const U=[[c,0],[s,s]], D=[[-s,s],[c,0]]; const mul=([a,b],[e,f])=>[a*e-b*f,a*f+b*e];
const prod=(x0,x1,x2,w)=>Array.from({length:8},(_,l)=>{const z=mul(mul(x0[(l>>2)&1],x1[(l>>1)&1]),x2[l&1]);return [w*z[0],w*z[1]];});
const v=prod(U,D,U,Math.SQRT1_2).map((p,l)=>{const r=prod(D,U,U,-Math.SQRT1_2)[l];return [p[0]+r[0],p[1]+r[1]];});
const out={};
for(const q of [-1/3,1/3]){const h=await host({N,L,relative:true,theta:th,q});const x=h.state;x.fill(0);v.forEach(([a,b],l)=>{x[2*l]=a;x[2*l+1]=b;});h.beat();let w=0;for(let l=0;l<16;l++)w+=h.state[l]**2;out[q]=w;}
console.log(`q12a L=12 beat 1 theta=pi/24: W3 q=-1/3 ${out[-1/3].toPrecision(10)}, q=+1/3 ${out[1/3].toPrecision(10)}; charge-turned plant lands at ${(out[-1/3]-out[1/3]).toExponential(4)}`);
