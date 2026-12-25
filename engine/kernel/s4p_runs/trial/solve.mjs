// the whole solve of a pair on trial: solve.mjs <start file by start.rs> <stop: 2^-k>; the pass is pass.wat
import fs from 'node:fs';
import {lists,load,tri,pop} from './lib_pass.mjs';
const f=process.argv[2],STOP=2**-Number(process.argv[3]||22),raw=fs.readFileSync(f),D=new Float64Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
let o=0;const take=n=>D.subarray(o,o+=n);const [na,nb,ka,kb,EA,EB,Enuc]=take(8),n=na+nb,k=ka+kb;
const T=take(n*n),H=take(n*n),G=take(n**4),np=n*(n+1)/2;const T0=performance.now();
const h=new Float64Array(np),g=new Float64Array(np*np);for(let p=0;p<n;p++)for(let q=0;q<=p;q++){h[tri(p,q)]=H[p*n+q];for(let r=0;r<n;r++)for(let s=0;s<=r;s++)g[tri(p,q)*np+tri(r,s)]=G[(p*n+q)*n*n+r*n+s];}
const choose=(n,k)=>{const m=[];for(let x=0;x<1<<n;x++)if(pop(x)===k)m.push(x);return m;};
const mask=choose(n,k),at=new Map(mask.map((m,i)=>[m,i])),N=mask.length;
const SA=choose(na,ka).length,SB=choose(nb,kb).length,mA=[...take(SA)],vA=take(SA*SA),mB=[...take(SB)],vB=take(SB*SB);
const L=load({n,k,np,h,g,mask,at,N},lists({n,k,np,h,g,mask,at,N})),stw=L.st;
const C=new Float64Array(L.b,L.aC,(N+1)*stw),S=new Float64Array(L.b,L.aS,(N+1)*stw);let passes=0,tH=0;
const apply=v=>{const t=performance.now();for(let i=0;i<N;i++)C.set(v.subarray(i*N,i*N+N),i*stw);L.x.sigma1(L.aC);L.x.sigma2(L.aC,L.aS);L.x.join(L.aS);const r=new Float64Array(N*N);for(let i=0;i<N;i++)r.set(S.subarray(i*stw,i*stw+N),i*N);passes++;tH+=performance.now()-t;return r;};
// the shears on the rows
const sh=[];for(let q=0;q<n;q++){for(let p=0;p<q;p++){const t=T[p*n+q];if(t===0)continue;const bt=((1<<q)-1)&~((1<<(p+1))-1),l=[];for(let i=0;i<N;i++){const m=mask[i];if(!(m>>q&1)||(m>>p&1))continue;l.push([i,at.get(m^(1<<q)^(1<<p)),pop(m&bt)&1?-t:t]);}sh.push({l});}
  const l=[];for(let i=0;i<N;i++)if(mask[i]>>q&1)l.push(i);sh.push({d:T[q*n+q],l});}
const rowsF=v=>{for(const s of sh)if(s.d!==undefined){if(s.d!==1)for(const i of s.l)for(let c=i*N;c<i*N+N;c++)v[c]*=s.d;}else for(const [i,j,t] of s.l)for(let c=0,a=i*N,b=j*N;c<N;c++)v[b+c]+=t*v[a+c];return v;};
const rowsB=v=>{for(let z=sh.length-1;z>=0;z--){const s=sh[z];if(s.d!==undefined){if(s.d!==1)for(const i of s.l)for(let c=i*N;c<i*N+N;c++)v[c]*=s.d;}else for(const [i,j,t] of s.l)for(let c=0,a=i*N,b=j*N;c<N;c++)v[a+c]+=t*v[b+c];}return v;};
const tr=v=>{const r=new Float64Array(N*N);const B=32;for(let i=0;i<N;i+=B)for(let j=0;j<N;j+=B)for(let a=i;a<Math.min(N,i+B);a++)for(let b=j;b<Math.min(N,j+B);b++)r[b*N+a]=v[a*N+b];return r;};
const mir=v=>{const B=32;for(let i=0;i<N;i+=B)for(let j=0;j<=i;j+=B)for(let a=i;a<Math.min(N,i+B);a++)for(let b=j;b<Math.min(a,j+B);b++)v[b*N+a]=v[a*N+b];return v;};
const lam=v=>mir(rowsF(tr(rowsF(Float64Array.from(v))))),lamT=v=>mir(rowsB(tr(rowsB(Float64Array.from(v)))));
const mem=[];for(const a of mA)for(const b of mB)mem.push(at.get(a|(b<<na)));const isM=new Uint8Array(N);mem.forEach(i=>isM[i]=1);
const proj=v=>{for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!(isM[i]&&isM[j]))v[i*N+j]=0;return v;};
let V0=new Float64Array(N*N);for(let a=0;a<SA;a++)for(let b=0;b<SB;b++)for(let a2=0;a2<SA;a2++)for(let b2=0;b2<SB;b2++)V0[mem[a*SB+b]*N+mem[a2*SB+b2]]=vA[a*SA+a2]*vB[b*SB+b2];
let asym=0;for(let i=0;i<N;i++)for(let j=0;j<i;j++)asym=Math.max(asym,Math.abs(V0[i*N+j]-V0[j*N+i]));
mir(V0);
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s;};
// the diagonal
const dg=new Float64Array(N*N);{const J=new Float64Array(n);const one=mask.map(m=>{const oc=[];for(let p=0;p<n;p++)if(m>>p&1)oc.push(p);let d=0;for(const p of oc)d+=h[tri(p,p)];for(const p of oc)for(const q of oc)if(q<p)d+=g[tri(p,p)*np+tri(q,q)]-g[tri(p,q)*np+tri(p,q)];return [d,oc];});
  for(let i=0;i<N;i++){for(let q=0;q<n;q++){let s=0;for(const p of one[i][1])s+=g[tri(p,p)*np+tri(q,q)];J[q]=s;}for(let j=0;j<N;j++){let s=one[i][0]+one[j][0];for(const q of one[j][1])s+=J[q];dg[i*N+j]=s;}}mir(dg);}
console.log(`set up ${(performance.now()-T0).toFixed(0)} ms, ${N} strings, asymmetry of the product ${asym.toExponential(1)}`);
// lowest state of a small generalized problem, by Jacobi after a Cholesky step
const small=(A,B)=>{const m=A.length,Lc=B.map(r=>r.map(()=>0));for(let i=0;i<m;i++)for(let j=0;j<=i;j++){let s=B[i][j];for(let q=0;q<j;q++)s-=Lc[i][q]*Lc[j][q];Lc[i][j]=i===j?Math.sqrt(s):s/Lc[j][j];}
  const inv=B.map(r=>r.map(()=>0));for(let c=0;c<m;c++)for(let i=c;i<m;i++){let s=i===c?1:0;for(let q=c;q<i;q++)s-=Lc[i][q]*inv[q][c];inv[i][c]=s/Lc[i][i];}
  let M=inv.map((_,i)=>inv.map((_,j)=>{let s=0;for(let a=0;a<m;a++)for(let b=0;b<m;b++)s+=inv[i][a]*A[a][b]*inv[j][b];return s;})),U=M.map((r,i)=>r.map((_,j)=>+(i===j)));
  for(let sw=0;sw<30;sw++)for(let p=0;p<m;p++)for(let q=p+1;q<m;q++){if(Math.abs(M[p][q])<1e-300)continue;const th=(M[q][q]-M[p][p])/(2*M[p][q]),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;for(let r=0;r<m;r++){const x=M[r][p],y=M[r][q];M[r][p]=c*x-s*y;M[r][q]=s*x+c*y;}for(let r=0;r<m;r++){const x=M[p][r],y=M[q][r];M[p][r]=c*x-s*y;M[q][r]=s*x+c*y;}for(let r=0;r<m;r++){const x=U[r][p],y=U[r][q];U[r][p]=c*x-s*y;U[r][q]=s*x+c*y;}}
  let k0=0;for(let i=1;i<m;i++)if(M[i][i]<M[k0][k0])k0=i;return [M[k0][k0],inv[0].map((_,j)=>{let s=0;for(let i=0;i<m;i++)s+=inv[i][j]*U[i][k0];return s;})];};
// three vectors: the state, its residual over the diagonal, the last step
const lowest=(x,Hop,Mop,diag,name,stop)=>{const t=performance.now(),p0=passes;let Hx=Hop(x),Mx=Mop?Mop(x):x,p=null,Hp,Mp,E,hist=[];
  let nn=1/Math.sqrt(dot(x,Mx));for(const v of new Set([x,Hx,Mx]))for(let i=0;i<v.length;i++)v[i]*=nn;
  for(let it=0;;it++){E=dot(x,Hx);const r=new Float64Array(x.length);for(let i=0;i<x.length;i++)r[i]=Hx[i]-E*Mx[i];const rn=Math.sqrt(dot(r,r));hist.push(rn.toExponential(1));if(rn<stop||it>60)return {x,E,rn,passes:passes-p0,ms:performance.now()-t,hist};
    const w=r;for(let i=0;i<w.length;i++){let d=diag[i]-E;if(Math.abs(d)<0.01)d=d<0?-0.01:0.01;w[i]/=d;}
    if(Mop===null){} const xw=dot(w,Mx);for(let i=0;i<w.length;i++)w[i]-=xw*x[i];const wn=1/Math.sqrt(dot(w,w));for(let i=0;i<w.length;i++)w[i]*=wn;
    const Hw=Hop(w),Mw=Mop?Mop(w):w,vs=p?[[x,Hx,Mx],[w,Hw,Mw],[p,Hp,Mp]]:[[x,Hx,Mx],[w,Hw,Mw]];
    const A=vs.map(a=>vs.map(b=>dot(a[0],b[1]))),B=vs.map(a=>vs.map(b=>dot(a[0],b[2])));const [,c]=small(A,B);
    const np2=new Float64Array(x.length),nHp=new Float64Array(x.length),nMp=Mop?new Float64Array(x.length):np2;
    for(let i=0;i<x.length;i++){np2[i]=c[1]*w[i]+(p?c[2]*p[i]:0);nHp[i]=c[1]*Hw[i]+(p?c[2]*Hp[i]:0);if(Mop)nMp[i]=c[1]*Mw[i]+(p?c[2]*Mp[i]:0);}
    for(let i=0;i<x.length;i++){x[i]=c[0]*x[i]+np2[i];Hx[i]=c[0]*Hx[i]+nHp[i];if(Mop)Mx[i]=c[0]*Mx[i]+nMp[i];}
    let q=1/Math.sqrt(dot(x,Mx));for(const v of new Set([x,Hx,Mx]))for(let i=0;i<v.length;i++)v[i]*=q;q=1/Math.sqrt(dot(np2,np2));for(const v of new Set([np2,nHp,nMp]))for(let i=0;i<v.length;i++)v[i]*=q;
    p=np2;Hp=nHp;Mp=nMp;}};
const rep=(n,r)=>console.log(`${n}: E ${(r.E+Enuc).toFixed(12)} residual ${r.rn.toExponential(2)} passes ${r.passes} in ${(r.ms/1e3).toFixed(1)} s; ${r.hist.join(' ')}`);
const W0=lam(V0),HW=apply(W0),EHL=dot(W0,HW)/dot(W0,W0)+Enuc;console.log('E_HL',EHL.toFixed(12),'norm',Math.sqrt(dot(W0,W0)));
const no=lowest(V0,v=>proj(lamT(apply(lam(v)))),v=>proj(lamT(lam(v))),dg,'no crossing',STOP);rep('E_no',no);
const ex=lowest(lam(no.x),apply,null,dg,'exact',STOP);rep('E',ex);
console.log(`a pass ${(tH/passes).toFixed(0)} ms, ${passes} passes, whole ${((performance.now()-T0)/1e3).toFixed(1)} s`);
