import {readFileSync} from 'node:fs';
import {beatU,axis,omegaGrad,mul} from './walk.mjs';
const ROOT=new URL('../../../../', import.meta.url).pathname;
const {instance:{exports:w}}=await WebAssembly.instantiate(readFileSync(ROOT+'engine/kernel/kernel_contact_simd.wasm'));
// 1. eigenvector check
function eigvec(n,s){ const c0=[(1+s*n[2])/2,0, s*n[0]/2, s*n[1]/2], c1=[s*n[0]/2,-s*n[1]/2,(1-s*n[2])/2,0];
  const n0=c0[0]*c0[0]+c0[2]*c0[2]+c0[3]*c0[3], n1=c1[0]*c1[0]+c1[1]*c1[1]+c1[2]*c1[2];
  const c=n0>=n1?c0:c1, d=Math.sqrt(Math.max(n0,n1)); return c.map(x=>x/d); }
const k=[0.37,1.21,0.55]; const U=beatU(k); const {Om,n}=axis(U);
console.log('Om',Om,'n',n,'|n|',Math.hypot(...n));
for(const s of [1,-1]){ const u=eigvec(n,s);
  const o=[U[0]*u[0]-U[1]*u[1]+U[2]*u[2]-U[3]*u[3], U[0]*u[1]+U[1]*u[0]+U[2]*u[3]+U[3]*u[2], U[4]*u[0]-U[5]*u[1]+U[6]*u[2]-U[7]*u[3], U[4]*u[1]+U[5]*u[0]+U[6]*u[3]+U[7]*u[2]];
  const c=Math.cos(-s*Om), sn=Math.sin(-s*Om);
  console.log('s',s,'U u - e^{-isOm} u:',o[0]-(c*u[0]-sn*u[1]),o[1]-(c*u[1]+sn*u[0]),o[2]-(c*u[2]-sn*u[3]),o[3]-(c*u[3]+sn*u[2])); }
// 2. kernel free beat on a relative plane wave, lane basis states, against kron(U(k1),U(k2)) for sign choices
const L=12, K=[1.1,2.3,0.7], kap=[2*Math.PI*1/L,2*Math.PI*2/L,2*Math.PI*1/L];
const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*L**3);
const cols=[];
for(let lane=0;lane<4;lane++){
  w.pair_init(L,1,0,-1/3); K.forEach((v,a)=>w.pair_momentum(a,v));
  const x=view(); x.fill(0);
  for(let c=0;c<L;c++) for(let b=0;b<L;b++) for(let a=0;a<L;a++){ const ph=kap[0]*a+kap[1]*b+kap[2]*c, o=8*(a+L*b+L*L*c); x[o+2*lane]=Math.cos(ph); x[o+2*lane+1]=Math.sin(ph); }
  w.pair_beat(0); const y=view(); const a=3,b=5,c=7, ph=kap[0]*a+kap[1]*b+kap[2]*c, o=8*(a+L*b+L*L*c), cs=Math.cos(ph), sn=Math.sin(ph);
  const col=[]; for(let l=0;l<4;l++) col.push([y[o+2*l]*cs+y[o+2*l+1]*sn, y[o+2*l+1]*cs-y[o+2*l]*sn]); cols.push(col);
}
for(const [sa,sb,name] of [[1,-1,'k1=K/2+kap,k2=K/2-kap'],[-1,1,'k1=K/2-kap,k2=K/2+kap'],[1,1,'both +'],[-1,-1,'both -']]) for(const order of ['w0 high','w0 low']){
  const U1=beatU(K.map((v,a)=>v/2+sa*kap[a])), U2=beatU(K.map((v,a)=>v/2+sb*kap[a]));
  let worst=0;
  for(let i=0;i<4;i++) for(let j=0;j<4;j++){
    const [i0,i1]=order==='w0 high'?[i>>1,i&1]:[i&1,i>>1], [j0,j1]=order==='w0 high'?[j>>1,j&1]:[j&1,j>>1];
    const ar=U1[2*(2*i0+j0)],ai=U1[2*(2*i0+j0)+1],br=U2[2*(2*i1+j1)],bi=U2[2*(2*i1+j1)+1];
    worst=Math.max(worst,Math.hypot(cols[j][i][0]-(ar*br-ai*bi),cols[j][i][1]-(ar*bi+ai*br)));
  }
  console.log(name,order,'worst',worst);
}
