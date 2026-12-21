// Time-resolved transverse velocity-current correlator on the exact labelled tensor (walkers.mjs),
// read host-side:  C(t) = <psi0| U^-t J U^t J |psi0>,  J = sum_j sigma_axis^(j) cos(2 pi x_b^(j) / L),
// psi0 = every label in the uniform mode, spins up along z (the state of every committed read).
// Re C = symmetrised correlator, Im C = (1/2i)<[J(t),J(0)]> (the response part). Beat-stroboscopic.
const K=new URL('../../../../engine/kernel/', import.meta.url).pathname;
const {walkers}=await import(K+'walkers.mjs');
const out=o=>console.log(JSON.stringify(o));
function applyJ(src,dst,N,L,axis,b) {
  const V=L**3, lanes=2**N, tuples=V**N, wave=Array.from({length:L},(_,i)=>Math.cos(2*Math.PI*i/L));
  dst.fill(0);
  for(let i=0;i<tuples;i++) {
    let x=i;
    for(let j=0;j<N;j++) {
      const c=wave[Math.floor((x%V)/L**b)%L]; x=Math.floor(x/V);
      const bit=1<<(N-1-j);
      for(let l=0;l<lanes;l++) {
        const o=2*(lanes*i+l), down=(l&bit)!==0;
        if(axis===2) { const s=down?-c:c; dst[o]+=s*src[o]; dst[o+1]+=s*src[o+1]; continue; }
        const p=2*(lanes*i+(l^bit)), re=src[p], im=src[p+1];
        if(axis===0) { dst[o]+=c*re; dst[o+1]+=c*im; }
        else if(down) { dst[o]-=c*im; dst[o+1]+=c*re; }   // (sigma_y psi)(down) = +i psi(up)
        else { dst[o]+=c*im; dst[o+1]-=c*re; }            // (sigma_y psi)(up) = -i psi(down)
      }
    }
  }
}
async function corr({N,L,axis,transverse,beats,theta=Math.PI/24}) {
  const A=await walkers({N,L,theta}), B=await walkers({N,L,theta});
  try {
    const stride=2**(N+1), a0=A.state, amp=Math.sqrt(stride/a0.length);
    for(let i=0;i<a0.length;i+=stride) a0[i]=amp;
    applyJ(A.state,B.state,N,L,axis,transverse);
    const tmp=new Float64Array(a0.length), q=2*Math.PI/L, rows=[];
    for(let t=0;t<=beats;t++) {
      const a=A.state,b=B.state;
      applyJ(b,tmp,N,L,axis,transverse);
      let re=0,im=0,ov=0,ovi=0,nb=0;
      for(let i=0;i<a.length;i+=2) { re+=a[i]*tmp[i]+a[i+1]*tmp[i+1]; im+=a[i]*tmp[i+1]-a[i+1]*tmp[i]; nb+=b[i]*b[i]+b[i+1]*b[i+1]; }
      for(let i=0;i<a.length;i+=stride) { ov+=a[i]; ovi+=a[i+1]; }
      const free=N/2*Math.cos(6*q*t);
      rows.push({t,re,im,free,survival:(ov*ov+ovi*ovi)*amp*amp,normB:nb});
      if(t<beats) { await A.beat(); await B.beat(); }
    }
    return rows;
  } finally { await A.close(); await B.close(); }
}
const jobs={
  a:[[2,4,24],[3,4,10]],
  b:[[2,6,16],[2,8,8]],
  c:[[2,2,16],[3,2,16],[4,2,16],[5,2,12],[2,3,16],[3,3,16]],
  f:[[2,4,4]],
  d:[[2,6,8],[2,4,8]],
  e:[[2,10,6],[2,12,6]],
}[process.argv[2]??'a'];
const theta=process.argv[2]==='f'?0:Math.PI/24;
const pairList=process.argv[3]==='all'?[[0,1],[1,2],[2,0]]:[[0,1]];
for(const [N,L,beats] of jobs) for(const [axis,transverse] of pairList) {
  const s=performance.now(), rows=await corr({N,L,axis,transverse,beats,theta});
  for(const r of rows) {
    const ratio=Math.abs(r.free)>1e-9?r.re/r.free:null;
    out({N,L,axis,transverse,theta,partnerDensity:(N-1)/L**3,...r,ratio,
      lossPerBeat:ratio&&r.t?-Math.log(Math.abs(ratio))/r.t:null,
      lossPerBeatPerPartnerDensity:ratio&&r.t&&N>1?-Math.log(Math.abs(ratio))/r.t*L**3/(N-1):null});
  }
  out({N,L,axis,transverse,ms:Math.round(performance.now()-s)});
}
