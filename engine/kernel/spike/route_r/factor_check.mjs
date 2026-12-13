// Spike check (scratch): the four-band carrier W = E diag(U, U^dag) E factors as
// cos(Phi) - i sin(Phi) (a tx(x)1 + b tz(x)n.s), cos Phi = cos m cos w, a = cos w sin m / sin Phi, b = sin w / sin Phi;
// P_up/low = (1 +- (a tx(x)1 + b tz(x)n.s))/2 resolve (Z - W)^-1; Q = (1 + a tx(x)n.s + b tz(x)1)/2 commutes with W, rank 2,
// and is the thing block at m = 0. Random matrices only: no integrand, no zone integral.
const C=(r,i=0)=>[r,i],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const Z4=()=>Array.from({length:4},()=>Array.from({length:4},()=>C(0)));
const mm=(A,B)=>{const R=Z4();for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=C(0);for(let l=0;l<4;l++)s=add(s,mul(A[i][l],B[l][j]));R[i][j]=s;}return R;};
const lin=(...t)=>{const R=Z4();for(const[c,M]of t)for(let i=0;i<4;i++)for(let j=0;j<4;j++)R[i][j]=add(R[i][j],mul(c,M[i][j]));return R;};
const kron=(t,s)=>{const R=Z4();for(let b=0;b<2;b++)for(let bp=0;bp<2;bp++)for(let i=0;i<2;i++)for(let j=0;j<2;j++)R[2*b+i][2*bp+j]=mul(t[b][bp],s[i][j]);return R;};
const I2=[[C(1),C(0)],[C(0),C(1)]],sx=[[C(0),C(1)],[C(1),C(0)]],sy=[[C(0),C(0,-1)],[C(0,1),C(0)]],sz=[[C(1),C(0)],[C(0),C(-1)]];
const l2=(...t)=>{const R=[[C(0),C(0)],[C(0),C(0)]];for(const[c,M]of t)for(let i=0;i<2;i++)for(let j=0;j<2;j++)R[i][j]=add(R[i][j],mul(c,M[i][j]));return R;};
const dmax=(A,B)=>{let d=0;for(let i=0;i<4;i++)for(let j=0;j<4;j++)d=Math.max(d,Math.hypot(A[i][j][0]-B[i][j][0],A[i][j][1]-B[i][j][1]));return d;};
const tr=A=>A.reduce((s,r,i)=>add(s,r[i]),C(0));
let worst=[0,0,0,0,0,0];
for(let t=0;t<2000;t++){
  const w=Math.random()*Math.PI, m=t%10==0?0:(Math.random()*2-1)*3; let n=[Math.random()-.5,Math.random()-.5,Math.random()-.5];const nn=Math.hypot(...n);n=n.map(x=>x/nn);
  const ns=l2([C(n[0]),sx],[C(n[1]),sy],[C(n[2]),sz]);
  const U=l2([C(Math.cos(w)),I2],[C(0,-Math.sin(w)),ns]), Ud=l2([C(Math.cos(w)),I2],[C(0,Math.sin(w)),ns]);
  const D=Z4();for(let i=0;i<2;i++)for(let j=0;j<2;j++){D[i][j]=U[i][j];D[2+i][2+j]=Ud[i][j];}
  const E=lin([C(Math.cos(m/2)),kron(I2,I2)],[C(0,-Math.sin(m/2)),kron(sx,I2)]);
  const W=mm(mm(E,D),E);
  const cP=Math.cos(m)*Math.cos(w), sP=Math.sqrt(Math.max(0,1-cP*cP)), a=Math.cos(w)*Math.sin(m)/sP, b=Math.sin(w)/sP;
  const K=lin([C(a),kron(sx,I2)],[C(b),kron(sz,ns)]), one=kron(I2,I2);
  const Wf=lin([C(cP),one],[C(0,-sP),K]);
  worst[0]=Math.max(worst[0],dmax(W,Wf));
  const Pu=lin([C(.5),one],[C(.5),K]), Pl=lin([C(.5),one],[C(-.5),K]);
  const z=C(0.7,0.4); // (Z - W) * [Pu/(Z - e^{-iPhi}) + Pl/(Z - e^{iPhi})] = 1
  const inv=c=>{const d=c[0]*c[0]+c[1]*c[1];return[c[0]/d,-c[1]/d];};
  const G=lin([inv(add(z,C(-cP,sP))),Pu],[inv(add(z,C(-cP,-sP))),Pl]);
  worst[1]=Math.max(worst[1],dmax(mm(lin([z,one],[C(-1),W]),G),one));
  const Q=lin([C(.5),one],[C(.5*a),kron(sx,ns)],[C(.5*b),kron(sz,I2)]);
  worst[2]=Math.max(worst[2],dmax(mm(Q,Q),Q)); worst[3]=Math.max(worst[3],dmax(mm(Q,W),mm(W,Q)));
  worst[4]=Math.max(worst[4],Math.abs(tr(Q)[0]-2));
  if(m===0){const T=lin([C(.5),one],[C(.5),kron(sz,I2)]);worst[5]=Math.max(worst[5],dmax(Q,T));}
}
console.log("W = factored form, max |diff|          ",worst[0].toExponential(2));
console.log("(Z - W) times the two-pole form, - 1   ",worst[1].toExponential(2));
console.log("Q^2 - Q                                ",worst[2].toExponential(2));
console.log("[Q, W]                                 ",worst[3].toExponential(2));
console.log("tr Q - 2                               ",worst[4].toExponential(2));
console.log("Q - thing block at m = 0               ",worst[5].toExponential(2));
