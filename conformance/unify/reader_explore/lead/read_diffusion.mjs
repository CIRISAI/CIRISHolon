// Exact diffusion of one walker under the paper's read (Def 1.8-1.11), reader traced at the beat's end (kept)
// or after every step (fresh). Mode channel: rho_q(k) -> sum_r K_r(k+q/2) rho_q(k) K_r(k-q/2)^dagger.
// k in radians per cell; a step of n half-cells along a turns the spin by n k_a / 2 about a.
const C=(re,im=0)=>[re,im];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]], conj=a=>[a[0],-a[1]];
function mm(A,B,n){ const R=Array.from({length:n*n},()=>[0,0]); for(let i=0;i<n;i++)for(let j=0;j<n;j++){let s=[0,0];for(let k=0;k<n;k++)s=add(s,mul(A[i*n+k],B[k*n+j]));R[i*n+j]=s;} return R; }
const dag=(A,n)=>{const R=Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++)R[i*n+j]=conj(A[j*n+i]);return R;};
const I2=[C(1),C(0),C(0),C(1)];
const sx=[C(0),C(1),C(1),C(0)], sy=[C(0),C(0,-1),C(0,1),C(0)], sz=[C(1),C(0),C(0),C(-1)];
const sig=[sx,sy,sz];
const lin=(a,A,b,B)=>A.map((z,i)=>add(mul(a,z),mul(b,B[i])));
const r3=1/Math.sqrt(3);
const Aax=sx.map((z,i)=>[r3*(z[0]+sy[i][0]+sz[i][0]),r3*(z[1]+sy[i][1]+sz[i][1])]);
const kron=(A,B)=>{const R=Array(16);for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)for(let l=0;l<2;l++)R[(2*i+k)*4+(2*j+l)]=mul(A[i*2+j],B[k*2+l]);return R;};
const I4=kron(I2,I2);
// beat hops (axis, size)
const HOPS=[[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
function hop(k,a,n){ const ang=n*k[a]/2; return lin(C(Math.cos(ang)),I2,C(0,-Math.sin(ang)),sig[a]); }   // exp(-i ang sigma_a)
function readOp(theta){ return lin(C(Math.cos(theta)),I4,C(0,-Math.sin(theta)),kron(Aax,sx)); }            // exp(-i theta A x sigma_x)
// Kraus sets per beat. mode: 'kept' (trace at beat end), 'fresh' (trace after every step), 'frame' (pi/12 once a frame, kept across the beat)
function kraus(k,theta,mode){
  if(mode==='fresh'){ // list of per-step Kraus pairs
    const steps=[]; const R=readOp(theta);
    for(const [a,n] of HOPS){ const W=mm(R,kron(hop(k,a,n),I2),4); const K0=[W[0*4+0],W[0*4+2],W[2*4+0],W[2*4+2]], K1=[W[1*4+0],W[1*4+2],W[3*4+0],W[3*4+2]]; steps.push([K0,K1]); }
    return {steps};
  }
  let W=I4; const R=readOp(theta);
  HOPS.forEach(([a,n],s)=>{ W=mm(kron(hop(k,a,n),I2),W,4); if(mode==='kept'||(mode==='frame'&&s%5===4)) W=mm(R,W,4); });
  const K0=[W[0*4+0],W[0*4+2],W[2*4+0],W[2*4+2]], K1=[W[1*4+0],W[1*4+2],W[3*4+0],W[3*4+2]];
  return {steps:[[K0,K1]]};
}
function applyBeat(rho,Kp,Km){ // rho 2x2; sequential steps
  let r=rho;
  for(let s=0;s<Kp.steps.length;s++){
    let out=[[0,0],[0,0],[0,0],[0,0]];
    for(let j=0;j<2;j++){ const t=mm(mm(Kp.steps[s][j],r,2),dag(Km.steps[s][j],2),2); out=out.map((z,i)=>add(z,t[i])); }
    r=out;
  }
  return r;
}
function msd({theta,mode,T,G=14,h=2e-3,axis=0,spin='mixed'}){
  // n_q(t) for q = 0, +h e_axis (even in q by symmetry of the k average with -k? use both signs)
  const rows=[]; let acc0=new Float64Array(T+1), accp=new Float64Array(T+1), accm=new Float64Array(T+1);
  let count=0;
  for(let i=0;i<G;i++)for(let j=0;j<G;j++)for(let l=0;l<G;l++){
    // k per cell over the frame's zone: k_a in (-2pi, 2pi] covers the half-cell lattice; midpoint grid
    const k=[(i+0.5)/G*4*Math.PI-2*Math.PI,(j+0.5)/G*4*Math.PI-2*Math.PI,(l+0.5)/G*4*Math.PI-2*Math.PI];
    for(const [sgn,acc] of [[0,acc0],[1,accp],[-1,accm]]){
      const kp=k.slice(), km=k.slice(); kp[axis]+=sgn*h/2; km[axis]-=sgn*h/2;
      const Kp=kraus(kp,theta,mode), Km=kraus(km,theta,mode);
      let rho=[C(0.5),C(0),C(0),C(0.5)];
      acc[0]+=1;
      for(let t=1;t<=T;t++){ rho=applyBeat(rho,Kp,Km); acc[t]+=rho[0][0]+rho[3][0]; }
    }
    count++;
  }
  const out=[];
  for(let t=1;t<=T;t++){ const n0=acc0[t]/count, np=accp[t]/count, nm=accm[t]/count; out.push({t, norm:n0, msd: -(np+nm-2*n0)/(h*h)/n0}); }
  return out;
}
const cases=[
  {name:'engine reader: kept across the beat, pi/60 after every step',theta:Math.PI/60,mode:'kept'},
  {name:'fresh reader after every step, pi/60',theta:Math.PI/60,mode:'fresh'},
  {name:'kept across the beat, pi/12 once a frame',theta:Math.PI/12,mode:'frame'},
  {name:'fresh after every step, pi/4 (a whole bit every step)',theta:Math.PI/4,mode:'fresh'},
  {name:'no read (free walk)',theta:0,mode:'kept'},
];
const T=Number(process.argv[2]??40), G=Number(process.argv[3]??10);
for(const c of cases){
  const r=msd({...c,T,G});
  const pick=[1,2,3,5,10,20,30,40].filter(t=>t<=T).map(t=>r[t-1]);
  console.log(c.name);
  for(const x of pick) console.log(`  beat ${x.t}: norm ${x.norm.toFixed(12)}  <x^2> ${x.msd.toFixed(4)} cells^2  <x^2>/(2 * 3t frames) ${(x.msd/(6*x.t)).toFixed(5)}  slope/(6) ${(x.t>1?((x.msd-r[x.t-2].msd)/6).toFixed(5):'')}`);
}
