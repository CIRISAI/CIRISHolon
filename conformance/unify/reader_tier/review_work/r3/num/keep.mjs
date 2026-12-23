// R3 check: one pulse exp[-i th (Ps + q A(x)A)] on a coincident pair, partner spin mixed.
// Exact 4x4 by eigen-decomposition (H has eigenvalues known), compared with the hand formula.
const C=(re,im=0)=>({re,im}); const add=(a,b)=>C(a.re+b.re,a.im+b.im), mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
const conj=a=>C(a.re,-a.im), sc=(a,s)=>C(a.re*s,a.im*s);
const M=n=>Array.from({length:n},()=>Array.from({length:n},()=>C(0)));
const mm=(A,B)=>{const n=A.length,R=M(n);for(let i=0;i<n;i++)for(let j=0;j<n;j++){let s=C(0);for(let k=0;k<n;k++)s=add(s,mul(A[i][k],B[k][j]));R[i][j]=s;}return R;};
const dag=A=>A.map((r,i)=>r.map((_,j)=>conj(A[j][i])));
const madd=(A,B,s=1)=>A.map((r,i)=>r.map((x,j)=>add(x,sc(B[i][j],s))));
const kron=(A,B)=>{const n=A.length,m=B.length,R=M(n*m);for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<m;k++)for(let l=0;l<m;l++)R[i*m+k][j*m+l]=mul(A[i][j],B[k][l]);return R;};
const tr=A=>A.reduce((s,r,i)=>add(s,r[i]),C(0));
const X=[[C(0),C(1)],[C(1),C(0)]],Y=[[C(0),C(0,-1)],[C(0,1),C(0)]],Z=[[C(1),C(0)],[C(0),C(-1)]],E2=[[C(1),C(0)],[C(0),C(1)]];
const pauli=u=>madd(madd(X.map(r=>r.map(x=>sc(x,u[0]))),Y,u[1]),Z,u[2]);
const s3=1/Math.sqrt(3), A=pauli([s3,s3,s3]), E4=kron(E2,E2);
let dot=M(4); for(const P of [X,Y,Z]) dot=madd(dot,kron(P,P));
const Ps=madd(E4,dot,-1).map(r=>r.map(x=>sc(x,0.25)));
function expmi(H,t){ // Taylor with scaling and squaring, 2^20
  const n=H.length,s=4,tt=t/(2**s); let U=M(n); for(let i=0;i<n;i++)U[i][i]=C(1);
  let term=U.map(r=>r.slice()); const G=H.map(r=>r.map(x=>mul(x,C(0,-tt))));
  for(let k=1;k<40;k++){term=mm(term,G).map(r=>r.map(x=>sc(x,1/k)));U=madd(U,term);}
  for(let i=0;i<s;i++)U=mm(U,U); return U;}
function keepNum(th,q,u,pulses=1){const H=madd(Ps,kron(A,A),q),U=expmi(H,th*pulses),Ud=dag(U);
  const s0=kron(pauli(u),E2),rho=madd(E4,s0).map(r=>r.map(x=>sc(x,0.25)));
  return tr(mm(mm(mm(U,rho),Ud),s0)).re;}
const th=Math.PI/24;
const kn=t=>Math.cos(t/2)**2, kp=(t,q)=>Math.cos(t/2)**2*Math.cos(2*t*q)+0.5*Math.sin(t)*Math.sin(2*t*q);
const kx=(t,q)=>kn(t)/3+(2/3)*kp(t,q);
const n=[s3,s3,s3];
const g={};
for(const [lab,q] of [['-1/3',-1/3],['0',0],['+1/3',1/3],['+2/3',2/3]]){
  const kxN=keepNum(th,q,[1,0,0]), kxH=kx(th,q), knN=keepNum(th,q,n);
  g[lab]=6*(1-kxH);
  console.log(`q=${lab.padStart(5)} keep_x num ${kxN.toFixed(13)} hand ${kxH.toFixed(13)} diff ${(kxN-kxH).toExponential(2)} | keep_n num ${knN.toFixed(13)} cos^2 ${kn(th).toFixed(13)} | g_count ${g[lab].toFixed(7)}`);
}
for(const lab of ['0','+1/3','+2/3']) console.log(`ratio g(${lab})/g(-1/3) = ${(g[lab]/g['-1/3']).toFixed(6)} sqrt = ${Math.sqrt(g[lab]/g['-1/3']).toFixed(6)}`);
console.log('sqrt(4)=2 edge C2 upper', Math.sqrt(1*4));
const lx=1-kx(th,-1/3), ln=1-kn(th), lp=1-kp(th,-1/3);
console.log('AXIS cells: kept',(ln/lx).toFixed(6),'across',(lp/lx).toFixed(6),'edges',Math.sqrt(ln/lx).toFixed(6),Math.sqrt(lp/lx).toFixed(6));
console.log('held pair six pulses: loss_n num',(1-keepNum(th,-1/3,n,6)).toFixed(10),'sin^2(pi/8)',(Math.sin(Math.PI/8)**2).toFixed(10),'loss_x num',(1-keepNum(th,-1/3,[1,0,0],6)).toFixed(10),'hand-formula at 6th',(1-kx(6*th,-1/3)).toFixed(10));
console.log('plant ratio num',((1-keepNum(th,-1/3,n,6))/(1-keepNum(th,-1/3,[1,0,0],6))).toFixed(6));
// RATE numbers
console.log('0.056295*14/8 =',(0.056295*14/8).toFixed(7),' sqrt(.063574*.098516)=',Math.sqrt(0.063574*0.098516).toFixed(6),' sqrt(.098516*.34053)=',Math.sqrt(0.098516*0.34053).toFixed(6));
console.log('g from R=8.796154e-4 V=64:', (8.796154e-4*64).toFixed(7));
console.log('G-TR8 bar 4e-13*686 =',(4e-13*686).toExponential(4),' on g at V=343:',(2.75e-10*343).toExponential(3));
console.log('G-TC6 bar 4e-13*sqrt8 =',(4e-13*Math.sqrt(8)).toExponential(4), 'on m with denom 2.771e-4:', (2*1.2e-12/2.771e-4).toExponential(3));
