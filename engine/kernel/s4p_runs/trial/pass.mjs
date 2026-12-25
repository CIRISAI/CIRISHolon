// trial harness: random integrals, a dense check at small size, the time at the pair of waters' size
import fs from 'fs';
const mod=new WebAssembly.Module(fs.readFileSync(new URL(process.argv[3]||'./pass.wasm',import.meta.url)));
let seed=12345n; const rnd=()=>{seed=(seed*6364136223846793005n+1442695040888963407n)&((1n<<64n)-1n); return Number(seed>>11n)/2**53-0.5;};
const tri=(p,q)=>p>q?p*(p+1)/2+q:q*(q+1)/2+p;
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c;};
function problem(n,k){
  const np=n*(n+1)/2,h=new Float64Array(np),g=new Float64Array(np*np);
  for(let a=0;a<np;a++){h[a]=rnd();for(let b=0;b<=a;b++){const v=rnd()*0.3;g[a*np+b]=v;g[b*np+a]=v;}}
  const mask=[];for(let m=0;m<1<<n;m++)if(pop(m)===k)mask.push(m);
  const at=new Map(mask.map((m,i)=>[m,i]));
  return {n,k,np,h,g,mask,at,N:mask.length};
}
const sgn=(m,p,q)=>{const lo=Math.min(p,q),hi=Math.max(p,q);return pop(m&(((1<<hi)-1)&~((1<<(lo+1))-1)))&1?-1:1;};
function lists(P){
  const {n,k,np,h,g,mask,at,N}=P,v=n-k,ns=k*v,G=(p,q,r,s)=>g[tri(p,q)*np+tri(r,s)];
  let n1=1+ns+(k*(k-1)/2)*(v*(v-1)/2); n1=Math.ceil(n1/4)*4;
  const L=new Uint16Array(N*n1),V=new Float64Array(N*n1),E=new Uint16Array(N*ns*2),plus=new Uint16Array(N);
  for(let K=0;K<N;K++){const m=mask[K],occ=[],emp=[];for(let p=0;p<n;p++)(m>>p&1?occ:emp).push(p);
    let c=K*n1,d=0;for(const p of occ){d+=h[tri(p,p)];}for(let i=0;i<k;i++)for(let j=0;j<i;j++)d+=G(occ[i],occ[i],occ[j],occ[j])-G(occ[i],occ[j],occ[i],occ[j]);
    L[c]=K;V[c++]=d;const pl=[],mi=[];
    for(const q of occ)for(const p of emp){const s=sgn(m,p,q),J=at.get(m^(1<<p)^(1<<q));(s>0?pl:mi).push([J,tri(p,q)]);
      let x=h[tri(p,q)];for(const r of occ)if(r!==q)x+=G(p,q,r,r)-G(p,r,r,q);L[c]=J;V[c++]=s*x;}
    for(let i=0;i<k;i++)for(let j=0;j<i;j++)for(let a=0;a<v;a++)for(let b=0;b<a;b++){const q=occ[i],s=occ[j],p=emp[a],r=emp[b];
      const m1=m^(1<<q)^(1<<p),s1=sgn(m,p,q),s2=sgn(m1,r,s),J=at.get(m1^(1<<s)^(1<<r));L[c]=J;V[c++]=s1*s2*(G(p,q,r,s)-G(p,s,r,q));}
    plus[K]=pl.length;let e=K*ns*2;for(const [J,pq] of [...pl,...mi]){E[e++]=J;E[e++]=pq;}}
  return {ns,v,n1,L,V,E,plus};
}
function load(P,I){
  const {ns,v,n1,L,V,E,plus}=I,{n,np,N}=P; const inst=new WebAssembly.Instance(mod,{}),x=inst.exports,mem=x.memory;mem.grow(200);
  const st=Math.ceil(N/2)*16, sb=Math.ceil((1+ns)/42)*336; let a=1<<16; const take=(b)=>{const r=a;a=(a+b+4095)&~63;return r;};
  const aL=take(L.byteLength),aV=take(V.byteLength),aE=take(E.byteLength),aP=take(N*2),aM=take(N*2),aI=take(np*np*8),aW=take(np*sb),aA=take(sb),aG=take((N+1)*sb),aX=take((N+1)*st),aC=take((N+1)*st),aS=take((N+1)*st);
  if(a>mem.buffer.byteLength)mem.grow(Math.ceil((a+1048576-mem.buffer.byteLength)/65536));
  const b=mem.buffer;new Uint16Array(b,aL,L.length).set(L);new Float64Array(b,aV,V.length).set(V);new Uint16Array(b,aE,E.length).set(E);
  new Uint16Array(b,aP,N).set(plus);new Uint16Array(b,aM,N).set(P.mask);new Float64Array(b,aI,np*np).set(P.g);
  const eb=(Math.ceil(ns/3)*3+3)*8,aE2=take(N*eb);{const d=new DataView(b);for(let J=0;J<N;J++){const e=[];for(let i=0;i<ns;i++)e.push([E[(J*ns+i)*2],E[(J*ns+i)*2+1],i<plus[J]?1:-1]);
  e.sort((x,y)=>x[0]-y[0]);while(e.length<eb/8)e.push([8191,0,0]);e.forEach(([i,pq,s],m)=>{const o=aE2+J*eb+m*8;d.setUint16(o,i*8,true);d.setUint16(o+2,pq*sb,true);d.setInt32(o+4,s,true);});}}
  if(x.more)x.more(aE2,eb);x.dims(N,st,n1,ns,v,np,n,sb);x.bases(aL,aV,aE,aP,aM,aI,aW,aA,aG,aX);
  return {x,b,aC,aS,st:st/8,N,sb,bytes:a};
}
function fillC(T){const C=new Float64Array(T.b,T.aC,(T.N+1)*T.st);for(let i=0;i<T.N;i++)for(let j=0;j<=i;j++){const v=rnd();C[i*T.st+j]=v;C[j*T.st+i]=v;}return C;}
// dense check through the generators E_pq of both spins
{ const P=problem(5,3),I=lists(P),T=load(P,I),C=fillC(T),{n,np,h,g,mask,at,N}=P;
  const E=(p,q,X)=>{const Y=new Float64Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=X[i*N+j];if(!x)continue;
    const go=(m,f)=>{if(!(m>>q&1))return;if(p===q){f(m,1);return;}if(m>>p&1)return;f(m^(1<<p)^(1<<q),sgn(m,p,q));};
    go(mask[i],(m,s)=>{Y[at.get(m)*N+j]+=s*x;});go(mask[j],(m,s)=>{Y[i*N+at.get(m)]+=s*x;});}return Y;};
  const X=new Float64Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<N;j++)X[i*N+j]=C[i*T.st+j];
  const R=new Float64Array(N*N),add=(Y,f)=>{for(let i=0;i<N*N;i++)R[i]+=f*Y[i];};
  for(let p=0;p<n;p++)for(let q=0;q<n;q++)add(E(p,q,X),h[tri(p,q)]);
  for(let r=0;r<n;r++)for(let s=0;s<n;s++){const Y=E(r,s,X);for(let p=0;p<n;p++)for(let q=0;q<n;q++){add(E(p,q,Y),0.5*g[tri(p,q)*np+tri(r,s)]);}}
  for(let p=0;p<n;p++)for(let s=0;s<n;s++){let f=0;for(let q=0;q<n;q++)f+=g[tri(p,q)*np+tri(q,s)];add(E(p,s,X),-0.5*f);}
  T.x.sigma1(T.aC);T.x.sigma2(T.aC,T.aS);T.x.join(T.aS);const S=new Float64Array(T.b,T.aS,N*T.st);let w=0,big=0;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){w=Math.max(w,Math.abs(S[i*T.st+j]-R[i*N+j]));big=Math.max(big,Math.abs(R[i*N+j]));}
  console.log('dense check, 5 orbitals, 3 a spin: worst miss',w,'largest entry',big);}
const P=problem(14,10),I=lists(P),T=load(P,I);fillC(T);
console.log('strings',P.N,'entries a row',I.n1,'singles',I.ns,'slot bytes',T.sb,'memory MB',(T.bytes/2**20).toFixed(1));
const t=[[],[],[]];for(let r=0;r<Number(process.argv[2]||7);r++){let a=performance.now();T.x.sigma1(T.aC);let b=performance.now();T.x.sigma2(T.aC,T.aS);let c=performance.now();T.x.join(T.aS);let d=performance.now();t[0].push(b-a);t[1].push(c-b);t[2].push(d-c);}
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];console.log('one-spin ms',med(t[0]).toFixed(1),'two-spin ms',med(t[1]).toFixed(1),'join ms',med(t[2]).toFixed(1),'least pass',Math.min(...t[0].map((x,i)=>x+t[1][i]+t[2][i])).toFixed(1));
