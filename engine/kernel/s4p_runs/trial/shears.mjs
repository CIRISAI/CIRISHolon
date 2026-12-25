// check: the change of orbitals C = C'T (T upper triangular, identity on the first molecule's block) acts on strings
// as shears; against the minors det T[Q,P], and its transpose
let seed=99n; const rnd=()=>{seed=(seed*6364136223846793005n+1442695040888963407n)&((1n<<64n)-1n); return Number(seed>>11n)/2**53-0.5;};
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c;};
const det=(A,k)=>{A=A.map(r=>[...r]);let d=1;for(let c=0;c<k;c++){let p=c;for(let r=c+1;r<k;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(A[p][c]===0)return 0;if(p!==c){[A[p],A[c]]=[A[c],A[p]];d=-d;}d*=A[c][c];for(let r=c+1;r<k;r++){const f=A[r][c]/A[c][c];for(let j=c;j<k;j++)A[r][j]-=f*A[c][j];}}return d;};
for(const [na,nb,k] of [[2,2,2],[3,3,4],[4,3,5],[7,7,10]]){
  const n=na+nb, M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
  for(let i=0;i<na;i++)for(let j=na;j<n;j++){const v=rnd()*0.25;M[i][j]=v;M[j][i]=v;}
  // M = L Lt; T = Lt
  const L=Array.from({length:n},()=>new Array(n).fill(0));
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=M[i][j];for(let q=0;q<j;q++)s-=L[i][q]*L[j][q];L[i][j]=i===j?Math.sqrt(s):s/L[j][j];}
  const T=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>L[j][i]));
  const mask=[];for(let m=0;m<1<<n;m++)if(pop(m)===k)mask.push(m); const at=new Map(mask.map((m,i)=>[m,i])),N=mask.length;
  let shears=0,rows=0;
  const fwd=v=>{v=Float64Array.from(v);for(let q=0;q<n;q++){for(let p=0;p<q;p++){const t=T[p][q];if(t===0)continue;shears++;
      const between=((1<<q)-1)&~((1<<(p+1))-1);for(let i=0;i<N;i++){const m=mask[i];if(!(m>>q&1)||(m>>p&1))continue;rows++;v[at.get(m^(1<<q)^(1<<p))]+=(pop(m&between)&1?-t:t)*v[i];}}
      for(let i=0;i<N;i++)if(mask[i]>>q&1)v[i]*=T[q][q];}return v;};
  const back=v=>{v=Float64Array.from(v);for(let q=n-1;q>=0;q--){for(let i=0;i<N;i++)if(mask[i]>>q&1)v[i]*=T[q][q];
      for(let p=0;p<q;p++){const t=T[p][q];if(t===0)continue;const between=((1<<q)-1)&~((1<<(p+1))-1);for(let i=0;i<N;i++){const m=mask[i];if(!(m>>q&1)||(m>>p&1))continue;v[i]+=(pop(m&between)&1?-t:t)*v[at.get(m^(1<<q)^(1<<p))];}}}return v;};
  const occ=m=>{const o=[];for(let p=0;p<n;p++)if(m>>p&1)o.push(p);return o;};
  const x=new Float64Array(N).map(()=>rnd()),y=new Float64Array(N).map(()=>rnd());
  const f=fwd(x); const one=rows; let worst=0,W=0;
  for(let Q=0;Q<Math.min(N,60);Q++){const qi=Math.floor(Q*N/Math.min(N,60)),r=occ(mask[qi]);let s=0;for(let P=0;P<N;P++){const c=occ(mask[P]);s+=det(r.map(i=>c.map(j=>T[i][j])),k)*x[P];}worst=Math.max(worst,Math.abs(s-f[qi]));W=Math.max(W,Math.abs(s));}
  const b=back(y);let l=0,r=0;for(let i=0;i<N;i++){l+=y[i]*f[i];r+=b[i]*x[i];}
  console.log(`${na}+${nb} orbitals, ${k} a spin, ${N} strings: shears ${shears}, rows moved ${one}; worst miss of the minors ${worst.toExponential(2)} of ${W.toFixed(2)}; transpose ${Math.abs(l-r).toExponential(2)}`);
}
