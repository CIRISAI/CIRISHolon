// k3: two walkers on the cell sublattice (relative coordinate even), kernel_contact_simd.wasm
// relative mode, theta=pi/24, q=-1/3, PAIR_B six pulses a beat. One partner in M^3 cells, M=L/2.
// Initial state: plane wave of relative momentum kappa at total momentum K, band pair (s1,s2).
// Output: out-scattering probability x M^3 and transport-weighted moments, averaged over
// K (uniform twist), kappa (grid) and the four band pairs (= maximally mixed spins).
// usage: node k3_collide.mjs L nK nKappa tmax [seed] [theta]
import {readFileSync} from 'node:fs';
import {beatU,axis,omegaGrad} from './walk_places_amend.mjs';
const ROOT=new URL('../../../../', import.meta.url).pathname;
const {instance:{exports:w}}=await WebAssembly.instantiate(readFileSync(ROOT+'engine/kernel/kernel_contact_simd.wasm'));
const L=+process.argv[2]||12, nK=+process.argv[3]||10, nKap=+process.argv[4]||4, tmax=+process.argv[5]||1;
let seed=+process.argv[6]||12345; const theta=process.argv[7]!==undefined?+process.argv[7]:Math.PI/24, q=-1/3;
const rnd=()=>{seed=(Math.imul(seed,1103515245)+12345)>>>0; return seed/4294967296;};  // LCG, stated
const M=L/2, V=M**3;
const view=()=>new Float64Array(w.memory.buffer,w.pair_ptr(),8*L**3);
const fold=x=>{let y=x%(2*Math.PI); if(y>Math.PI) y-=2*Math.PI; if(y<=-Math.PI) y+=2*Math.PI; return y;};
// band data of one walker at site momentum k: Omega, axis n, velocity (cells/frame) of the n.sigma=+1 state
function band(k){ const g=omegaGrad(k); const a=axis(g.U); return {Om:a.Om,n:a.n,v:g.v.map(x=>x/3),p:k.map(x=>fold(2*x))}; }
function eigvec(n,s){ // eigenvector of n.sigma with eigenvalue s, as [re0,im0,re1,im1]
  const c0=[(1+s*n[2])/2,0, s*n[0]/2, s*n[1]/2], c1=[s*n[0]/2,-s*n[1]/2,(1-s*n[2])/2,0];
  const n0=c0[0]*c0[0]+c0[2]*c0[2]+c0[3]*c0[3], n1=c1[0]*c1[0]+c1[1]*c1[1]+c1[2]*c1[2];
  const c=n0>=n1?c0:c1, d=Math.sqrt(Math.max(n0,n1)); return c.map(x=>x/d);
}
// separable DFT on the even sublattice: A[(rho)*8 + 2*lane (+1)] -> F[j]
const tw=[]; for(let i=0;i<M*M;i++) tw.push([Math.cos(2*Math.PI*i/M),-Math.sin(2*Math.PI*i/M)]);
function dft(A){
  let x=A;
  for(const stride of [1,M,M*M]){
    const y=new Float64Array(x.length);
    for(let i=0;i<V;i++){ const u=Math.floor(i/stride)%M;
      for(let j=0;j<M;j++){ const [c,s]=tw[(u*j)%M*1===0?0:(u*j)%M]; const p0=8*(i+(j-u)*stride), q0=8*i;
        for(let l=0;l<8;l+=2){ y[q0+l]+=c*x[p0+l]-s*x[p0+l+1]; y[q0+l+1]+=c*x[p0+l+1]+s*x[p0+l]; } } }
    x=y;
  }
  const d=1/Math.sqrt(V); for(let i=0;i<x.length;i++) x[i]*=d; return x;
}
function setState(kap,chi){ // psi(2 rho) = exp(i kappa.2rho) chi / sqrt(V)
  const x=view(); x.fill(0); const d=1/Math.sqrt(V);
  for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a=0;a<M;a++){
    const ph=2*(kap[0]*a+kap[1]*b+kap[2]*c), cs=Math.cos(ph)*d, sn=Math.sin(ph)*d, o=8*((2*a)+L*(2*b)+L*L*(2*c));
    for(let l=0;l<4;l++){ x[o+2*l]=cs*chi[2*l]-sn*chi[2*l+1]; x[o+2*l+1]=cs*chi[2*l+1]+sn*chi[2*l]; }
  }
}
function evenPart(){ const x=view(), A=new Float64Array(8*V); let off=0, tot=0;
  for(let i=0;i<x.length;i++) tot+=x[i]*x[i];
  for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a=0;a<M;a++){ const o=8*((2*a)+L*(2*b)+L*L*(2*c)), t=8*(a+M*(b+M*c));
    for(let l=0;l<8;l++){ A[t+l]=x[o+l]; off+=x[o+l]*x[o+l]; } }
  return {A,leak:tot-off,norm:tot}; }
const kron=(u,v)=>{ const o=new Array(8); for(let i=0;i<2;i++) for(let j=0;j<2;j++){ const ar=u[2*i],ai=u[2*i+1],br=v[2*j],bi=v[2*j+1]; o[2*(2*i+j)]=ar*br-ai*bi; o[2*(2*i+j)+1]=ar*bi+ai*br; } return o; };
// apply n.sigma on walker 0 (which=0) or walker 1 (which=1) of a 4-lane complex vector
function ns(n,psi,which){ const o=new Array(8), [nx,ny,nz]=n;
  for(let s=0;s<2;s++) for(let t=0;t<2;t++){ // other index t, acted index s
    const i0=which===0?2*(0*2+t):2*(t*2+0), i1=which===0?2*(1*2+t):2*(t*2+1);
    const ar=psi[i0],ai=psi[i0+1],br=psi[i1],bi=psi[i1+1];
    // row 0: nz*a + (nx - i ny)*b ; row 1: (nx + i ny)*a - nz*b
    const r0r=nz*ar+nx*br+ny*bi, r0i=nz*ai+nx*bi-ny*br, r1r=nx*ar-ny*ai-nz*br, r1i=nx*ai+ny*ar-nz*bi;
    o[i0]=r0r; o[i0+1]=r0i; o[i1]=r1r; o[i1+1]=r1i; }
  return o; }
const dot=(a,b)=>{ let r=0; for(let i=0;i<8;i++) r+=a[i]*b[i]; return r; };   // Re<a|b>
// accumulators
const acc={n:0,out:0,out2:0,v:0,J:0,U:0,eta:0,fU:0,dE:new Float64Array(8),flip:0, norm:0, leak:0, v1v1:0, eta_normal:0};
const multi=new Float64Array(tmax+1), multi2=new Float64Array(tmax+1);
let freeErr=0;
const t0=Date.now();
for(let iK=0;iK<nK;iK++){
  const K=[2*Math.PI*rnd(),2*Math.PI*rnd(),2*Math.PI*rnd()];
  if(w.pair_init(L,1,theta,q)!==0) throw new Error('init');
  K.forEach((v,a)=>{ if(w.pair_momentum(a,v)!==0) throw new Error('mom'); });
  // band tables for every relative momentum j at this K
  const B1=new Array(V), B2=new Array(V);
  for(let j=0;j<V;j++){ const jj=[j%M,Math.floor(j/M)%M,Math.floor(j/(M*M))], kap=jj.map(v=>2*Math.PI*v/L);
    B1[j]=band(K.map((v,a)=>v/2+kap[a])); B2[j]=band(K.map((v,a)=>v/2-kap[a])); }
  for(let ik=0;ik<nKap;ik++){
    const j0=Math.floor(rnd()*V), jj=[j0%M,Math.floor(j0/M)%M,Math.floor(j0/(M*M))], kap=jj.map(v=>2*Math.PI*v/L);
    const b1=B1[j0], b2=B2[j0];
    for(const s1 of [1,-1]) for(const s2 of [1,-1]){
      const chi=kron(eigvec(b1.n,s1),eigvec(b2.n,s2));
      setState(kap,chi);
      w.pair_beat(0);
      const {A,leak,norm}=evenPart(); acc.leak=Math.max(acc.leak,leak); acc.norm=Math.max(acc.norm,Math.abs(norm-1));
      const F=dft(A);
      const v1=b1.v.map(x=>s1*x), v2=b2.v.map(x=>s2*x), E0=s1*b1.Om+s2*b2.Om;
      const phi0=[]; for(let a=0;a<3;a++) for(let b=0;b<3;b++) if(a!==b) phi0.push(b1.p[a]*v1[b]+b2.p[a]*v2[b]);
      let stay=0, g_v=0,g_J=0,g_U=0,g_eta=0,fU=0,flip=0,g_etaN=0;
      for(let j=0;j<V;j++){
        const psi=F.subarray(8*j,8*j+8); const nn=dot(psi,psi);
        if(j===j0){ stay=nn; continue; }
        const c1=B1[j], c2=B2[j];
        const a=dot(psi,ns(c1.n,psi,0)), b=dot(psi,ns(c2.n,psi,1)), c=dot(psi,ns(c1.n,ns(c2.n,psi,1),0));
        for(const t1 of [1,-1]) for(const t2 of [1,-1]){
          const P=(nn+t1*a+t2*b+t1*t2*c)/4; if(!(P>0)) continue;
          const u1=c1.v.map(x=>t1*x), u2=c2.v.map(x=>t2*x);
          let dv=0,dJ=0,dU=0,um=0;
          for(let ax=0;ax<3;ax++){ dv+=(u1[ax]-v1[ax])**2; dJ+=(u1[ax]+u2[ax]-v1[ax]-v2[ax])**2;
            const dP=c1.p[ax]+c2.p[ax]-b1.p[ax]-b2.p[ax]; const m=Math.round(dP/(2*Math.PI)); dU+=(2*Math.PI*m)**2; if(m!==0) um=1; }
          let de=0,ii=0; for(let ax=0;ax<3;ax++) for(let bx=0;bx<3;bx++) if(ax!==bx){ const ph=c1.p[ax]*u1[bx]+c2.p[ax]*u2[bx]; de+=(ph-phi0[ii++])**2; }
          g_v+=P*dv; g_J+=P*dJ; g_U+=P*dU/3; g_eta+=P*de/6; fU+=P*um; if(!um) g_etaN+=P*de/6;
          const dE=Math.abs(fold(t1*c1.Om+t2*c2.Om-E0)); acc.dE[Math.min(7,Math.floor(dE/Math.PI*8))]+=P*V;
          if(t1!==s1||t2!==s2) flip+=P;
        }
      }
      const out=1-stay;
      acc.n++; acc.out+=out*V; acc.out2+=(out*V)**2; acc.v+=g_v*V; acc.J+=g_J*V; acc.U+=g_U*V; acc.eta+=g_eta*V; acc.fU+=fU*V; acc.flip+=flip*V; acc.eta_normal+=g_etaN*V;
      multi[1]+=out*V; multi2[1]+=(out*V)**2;
      // more beats: total out-probability only
      for(let t=2;t<=tmax;t++){ w.pair_beat(0); const x=view(); let p=0;
        // overlap with the plane wave kappa on the even class, any spin
        const s=[0,0,0,0,0,0,0,0];
        for(let c=0;c<M;c++) for(let b=0;b<M;b++) for(let a2=0;a2<M;a2++){ const ph=2*(kap[0]*a2+kap[1]*b+kap[2]*c), cs=Math.cos(ph), sn=Math.sin(ph), o=8*((2*a2)+L*(2*b)+L*L*(2*c));
          for(let l=0;l<4;l++){ s[2*l]+=cs*x[o+2*l]+sn*x[o+2*l+1]; s[2*l+1]+=cs*x[o+2*l+1]-sn*x[o+2*l]; } }
        for(let l=0;l<8;l++) p+=s[l]*s[l]/V;
        multi[t]+=(1-p)*V; multi2[t]+=((1-p)*V)**2; }
    }
  }
}
// free control: theta=0 must leave the plane wave in place
{ const K=[1.1,2.3,0.7]; w.pair_init(L,1,0,q); K.forEach((v,a)=>w.pair_momentum(a,v));
  const jj=[1%M,2%M,1%M], kap=jj.map(v=>2*Math.PI*v/L), j0=jj[0]+M*(jj[1]+M*jj[2]);
  const b1=band(K.map((v,a)=>v/2+kap[a])), b2=band(K.map((v,a)=>v/2-kap[a]));
  const chi=kron(eigvec(b1.n,1),eigvec(b2.n,-1)); setState(kap,chi); w.pair_beat(0);
  const F=dft(evenPart().A); const psi=F.subarray(8*j0,8*j0+8);
  // expected: exp(-i(Om1 - Om2)) chi
  const ph=-(b1.Om-b2.Om), c=Math.cos(ph), s=Math.sin(ph);
  for(let l=0;l<4;l++) freeErr=Math.max(freeErr,Math.hypot(psi[2*l]-(c*chi[2*l]-s*chi[2*l+1]),psi[2*l+1]-(c*chi[2*l+1]+s*chi[2*l])));
}
const n=acc.n, mean=x=>x/n, se=(s,s2)=>Math.sqrt(Math.max(0,(s2/n-(s/n)**2)/n));
// zone constants from k2 (N=96): <v^2>=0.197995 (cells/frame)^2, <px^2>=pi^2/3, <px^2 vy^2>=0.141192
const V2=0.197995, PX2=Math.PI**2/3, PXVY=0.141192;
const out={L,M,cells:V,states:n,theta,seed0:+process.argv[6]||12345,ms:Date.now()-t0,
  free_control_error:freeErr, max_norm_error:acc.norm, max_odd_class_leak:acc.leak,
  g_out_cells3_per_beat:mean(acc.out), g_out_se:se(acc.out,acc.out2),
  frac_umklapp:acc.fU/acc.out, frac_band_change:acc.flip/acc.out,
  gamma_out_per_frame:mean(acc.out)/3,
  gamma_v_per_frame:mean(acc.v)/(2*V2)/3, gamma_J_per_frame:mean(acc.J)/(4*V2)/3,
  gamma_P_umklapp_per_frame:mean(acc.U)/(4*PX2)/3, gamma_eta_per_frame:mean(acc.eta)/(4*PXVY)/3,
  gamma_eta_normal_only_per_frame:mean(acc.eta_normal)/(4*PXVY)/3,
  dE_hist_of_out_weight:Array.from(acc.dE,x=>+(x/acc.out).toFixed(4)),
  multi_beat_out_x_cells:Array.from(multi,(x,t)=>t?+(x/n).toFixed(6):0).slice(1),
  multi_beat_se:Array.from(multi,(x,t)=>t?+se(x,multi2[t]).toFixed(6):0).slice(1)};
console.log(JSON.stringify(out));
