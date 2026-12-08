// Campaign 138: the antilepton's frame from the lepton's, by CPT applied frame-locally to a dilated read.
// System S (dim 2) with a bath B (dim 3); travel F = exp(-i H_F t) on S; read U = exp(-i H_R s) on S x B.
// Time-reversal-type antiunitary Theta = complex conjugation K in a basis where every generator is real symmetric.
// Claim: Theta W^{-1} Theta^{-1} = (F x 1) U for W = U (F x 1); reduced maps: lepton R.F, antilepton F.R, same R.
const C=(re,im=0)=>({re,im});const add=(a,b)=>C(a.re+b.re,a.im+b.im),mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re),conj=a=>C(a.re,-a.im);
const zeros=n=>Array.from({length:n},()=>Array.from({length:n},()=>C(0)));
const mm=(A,B)=>{const n=A.length,R=zeros(n);for(let i=0;i<n;i++)for(let k=0;k<n;k++){const a=A[i][k];if(!a.re&&!a.im)continue;for(let j=0;j<n;j++)R[i][j]=add(R[i][j],mul(a,B[k][j]));}return R};
const dag=A=>A[0].map((_,j)=>A.map(r=>conj(r[j]))),cj=A=>A.map(r=>r.map(conj)),tr=A=>A[0].map((_,j)=>A.map(r=>r[j]));
const dist=(A,B)=>{let m=0;for(let i=0;i<A.length;i++)for(let j=0;j<A.length;j++)m=Math.max(m,Math.hypot(A[i][j].re-B[i][j].re,A[i][j].im-B[i][j].im));return m};
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648-0.5};
function jacobi(Ain){const n=Ain.length,A=Ain.map(r=>[...r]),V=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
  for(let sw=0;sw<100;sw++){let off=0;for(let p=0;p<n;p++)for(let q=p+1;q<n;q++)off+=A[p][q]**2;if(off<1e-30)break;
    for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){if(Math.abs(A[p][q])<1e-300)continue;const th=(A[q][q]-A[p][p])/(2*A[p][q]);const t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1));const c=1/Math.sqrt(t*t+1),s=t*c;
      for(let k=0;k<n;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b;}for(let k=0;k<n;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b;}
      for(let k=0;k<n;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b;}}}return {w:A.map((r,i)=>r[i]),V}}
// exp(-i H t) for H = Hr + i Hi (Hr symmetric, Hi antisymmetric): via a real 2n x 2n eigenproblem of [[Hr,-Hi],[Hi,Hr]]
function expmi(Hr,Hi,t){const n=Hr.length,M=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>{const a=i<n,b=j<n,ii=i%n,jj=j%n;return a&&b?Hr[ii][jj]:!a&&!b?Hr[ii][jj]:a&&!b?-Hi[ii][jj]:Hi[ii][jj]}));
  const {w,V}=jacobi(M);const E=Array.from({length:2*n},()=>Array(2*n).fill(0)),Ei=Array.from({length:2*n},()=>Array(2*n).fill(0));
  for(let i=0;i<2*n;i++)for(let j=0;j<2*n;j++){let re=0,im=0;for(let k=0;k<2*n;k++){re+=V[i][k]*Math.cos(w[k]*t)*V[j][k];im-=V[i][k]*Math.sin(w[k]*t)*V[j][k];}E[i][j]=re;Ei[i][j]=im;}
  // the real form of exp(-iMt) acting on (x, y) with z = x + i y: take the block that maps x+iy correctly
  const R=zeros(n);for(let i=0;i<n;i++)for(let j=0;j<n;j++){R[i][j]=C(E[i][j]-Ei[i+n][j]*0 - 0, 0);} // placeholder replaced below
  // direct complex form: exp(-iHt) = P exp(-i D t) P^dagger with the complex eigenvectors of H from the real doubled problem
  const Z=zeros(n);const used=[];for(let k=0;k<2*n;k++){const v=Array.from({length:n},(_,i)=>C(V[i][k],V[i+n][k]));
    // project out earlier vectors with the same eigenvalue (each eigenvalue of H appears twice in the doubled problem)
    let ok=true;for(const [u,lam] of used){if(Math.abs(lam-w[k])<1e-8){let d=C(0);for(let i=0;i<n;i++)d=add(d,mul(conj(u[i]),v[i]));if(Math.hypot(d.re,d.im)>0.5){ok=false;break}}}
    if(!ok)continue;let nr=0;for(const x of v)nr+=x.re*x.re+x.im*x.im;nr=Math.sqrt(nr);for(let i=0;i<n;i++)v[i]=C(v[i].re/nr,v[i].im/nr);used.push([v,w[k]]);if(used.length===n)break;}
  for(const [v,lam] of used){const ph=C(Math.cos(lam*t),-Math.sin(lam*t));for(let i=0;i<n;i++)for(let j=0;j<n;j++)Z[i][j]=add(Z[i][j],mul(mul(v[i],ph),conj(v[j])));}return Z}
const sym=n=>{const A=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=i;j<n;j++){A[i][j]=A[j][i]=rnd();}return A},anti=(n,s)=>{const A=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const v=s*rnd();A[i][j]=v;A[j][i]=-v;}return A};
const kron=(A,B)=>{const a=A.length,b=B.length,R=zeros(a*b);for(let i=0;i<a;i++)for(let j=0;j<a;j++)for(let k=0;k<b;k++)for(let l=0;l<b;l++)R[i*b+k][j*b+l]=mul(A[i][j],B[k][l]);return R};
const eye=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>C(i===j?1:0)));
const ds=2,db=3;
function ptraceB(X){const R=zeros(ds);for(let i=0;i<ds;i++)for(let j=0;j<ds;j++)for(let k=0;k<db;k++)R[i][j]=add(R[i][j],X[i*db+k][j*db+k]);return R}
function run(label,breakT){
  const F=expmi(sym(ds),anti(ds,0),0.7);const HRr=sym(ds*db),HRi=anti(ds*db,breakT);const U=expmi(HRr,HRi,1.3);
  const Fx=kron(F,eye(db));const W=mm(U,Fx);
  const conjInv=cj(dag(W)); // Theta W^{-1} Theta^{-1} with Theta = K and W unitary
  const FU=mm(Fx,U);
  const sigma=zeros(db);[0.6,0.3,0.1].forEach((p,i)=>sigma[i][i]=C(p));
  const rho=(()=>{const a=C(0.7),b=C(0.12,-0.2),d=C(0.3);return [[a,b],[conj(b),d]]})();
  const Rm=r=>ptraceB(mm(mm(U,kron(r,sigma)),dag(U))),Fm=r=>mm(mm(F,r),dag(F));
  const L=Rm(Fm(rho)),Lbar_formula=Fm(Rm(rho));
  const Wb=conjInv;const Lbar_frame=ptraceB(mm(mm(Wb,kron(rho,sigma)),dag(Wb)));
  console.log(`${label}: |Theta W^-1 Theta^-1 - (F x 1)U| = ${dist(conjInv,FU).toExponential(2)}; antilepton frame's reduced map against F.R: ${dist(Lbar_frame,Lbar_formula).toExponential(2)}; lepton R.F against antilepton F.R: ${dist(L,Lbar_formula).toExponential(2)}; unitarity |W W^+ - 1| ${dist(mm(W,dag(W)),eye(ds*db)).toExponential(1)}`);}
run('CPT-invariant generators (real symmetric)',0);
run('plant: read generator with a T-odd part (imaginary antisymmetric, size 0.3)',0.3);
