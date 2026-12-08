// Bit-faithful port of one_read::bloch (one_read.rs at 8f96b5c4): f64 + - * / sqrt only, no FMA in JS.
export const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
export const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]];
const zeros=n=>({n,a:Array.from({length:n*n},()=>[0.0,0.0])});
const ident=n=>{const m=zeros(n);for(let i=0;i<n;i++)m.a[i*n+i]=[1.0,0.0];return m;};
function mul(A,O){const n=A.n,r=zeros(n);for(let i=0;i<n;i++)for(let k=0;k<n;k++){const x=A.a[i*n+k];if(x[0]==0&&x[1]==0)continue;for(let j=0;j<n;j++)r.a[i*n+j]=cadd(r.a[i*n+j],cmul(x,O.a[k*n+j]));}return r;}
function dag(A){const n=A.n,r=zeros(n);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=A.a[i*n+j];r.a[j*n+i]=[v[0],-v[1]];}return r;}
const add=(A,B)=>({n:A.n,a:A.a.map((x,i)=>cadd(x,B.a[i]))});
const scale=(A,s)=>({n:A.n,a:A.a.map(x=>cmul(x,s))});
const trace=A=>{let acc=[0.0,0.0];for(let i=0;i<A.n;i++)acc=cadd(acc,A.a[i*A.n+i]);return acc;};
export const pauli=n=>({n:2,a:[[n[2],0.0],[n[0],-n[1]],[n[0],n[1]],[-n[2],0.0]]});
export function kraus(A,e){const a2=mul(A,A);const c0=1.0-Math.sqrt((1.0+e)/2.0);const k0=add(ident(A.n),scale(a2,[-c0,0.0]));const k1=scale(A,[Math.sqrt((1.0-e)/2.0),0.0]);return [k0,k1];}
function apply(k,rho){return add(mul(mul(k[0],rho),dag(k[0])),mul(mul(k[1],rho),dag(k[1])));}
export function bloch(n,e){const k=kraus(pauli(n),e);const U=[[1,0,0],[0,1,0],[0,0,1]].map(r=>r.map(Number));const b=[[0,0,0],[0,0,0],[0,0,0]];
 for(let j=0;j<3;j++){const out=apply(k,pauli([U[j][0]*1.0,U[j][1]*1.0,U[j][2]*1.0]));for(let i=0;i<3;i++)b[i][j]=0.5*trace(mul(pauli([U[i][0]*1.0,U[i][1]*1.0,U[i][2]*1.0]),out))[0];}return b;}
export function readVec(f,n,e){const d=(f[0]*n[0]+f[1]*n[1])+f[2]*n[2];return [0,1,2].map(q=>n[q]*d+e*(f[q]-n[q]*d));}
export function readBloch(B,f){return [0,1,2].map(i=>(B[i][0]*f[0]+B[i][1]*f[1])+B[i][2]*f[2]);}
export const axis=d=>{const chi=d*Math.PI/180.0;return [Math.sin(chi),0.0,Math.cos(chi)];};
