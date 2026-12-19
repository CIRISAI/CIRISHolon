let a=0,b=0,N=200000;
for (let k=0;k<N;k++){
  const u=Math.random(), yj=Math.random()*2-1, yj1=Math.random()*2-1, m0=Math.random()-0.5, m1=Math.random()-0.5;
  const u2=u*u,u3=u2*u;
  const T1=(2.0*u3 - 3.0*u2 + 1.0)*yj, T2=(u3 - 2.0*u2 + u)*m0, T3=(-2.0*u3 + 3.0*u2)*yj1, T4=(u3-u2)*m1;
  const r=((T1+T2)+T3)+T4;
  const p1=((2.0*u3 - (3.0*u2 - 1.0))*yj + T2 + T3) + T4;   // coefficient reassociated
  const p2=T1+(T2+(T3+T4));                                   // sum reassociated
  if (r!==p1) a++; if (r!==p2) b++;
}
console.log({coef_reassoc_share:a/N, sum_reassoc_share:b/N});
// a*b overflow in the bisection midpoint
console.log('sqrt(1e200*1e250)=', Math.sqrt(1e200*1e250), ' sqrt(1e-200*1e-250)=', Math.sqrt(1e-200*1e-250));
// (scale*d)/eta overflow and inf*0
const K=(1*1e300)/1e-10; console.log('K=',K,' K*0=',K*0);
// LNK monotonicity when hi/lo near 1, ng=1024 (platform ln/exp)
const lo=1e-5, hi=lo*(1+4e-15), n=1024, la=Math.log(lo), lb=Math.log(hi);
let v=[]; for(let i=0;i<n;i++) v.push(Math.exp(la+(lb-la)*i/(n-1))); v[0]=lo; v[n-1]=hi;
const L=v.map(Math.log); let dup=0, dec=0; for(let i=1;i<n;i++){ if(L[i]===L[i-1]) dup++; if(L[i]<L[i-1]) dec++; }
console.log({dup,dec});
