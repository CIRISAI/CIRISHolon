// Three checks of the algebra behind a steady coupling's one cone, none of them of the walk.
// 1. A cone's part of the running of 1/alpha, read by a direct integral of the Weyl loop's logarithm, against (c e + b/c)/2.
// 2. The square: (c e + b/c)/2 - 1 = |c V - s cof V|^2 / (6 c |det V|) on random matrices.
// 3. The electron's own line: the two integrals, and the polynomial 1 + 2x + x^2 - 4x^3.
// usage: node cone_share.mjs [plant]   with `plant` the minors are taken with the other sign, and 2 must miss
let sd = 12345; const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
const det = (V) => V[0][0]*(V[1][1]*V[2][2]-V[1][2]*V[2][1]) - V[0][1]*(V[1][0]*V[2][2]-V[1][2]*V[2][0]) + V[0][2]*(V[1][0]*V[2][1]-V[1][1]*V[2][0]);
const cof = (V) => [0,1,2].map(i => [0,1,2].map(j => { const a=(i+1)%3,b=(i+2)%3,p=(j+1)%3,q=(j+2)%3; return V[a][p]*V[b][q]-V[a][q]*V[b][p]; }));
const gram = (V) => [0,1,2].map(i => [0,1,2].map(j => V[i][0]*V[j][0]+V[i][1]*V[j][1]+V[i][2]*V[j][2]));
const eb = (V) => { const G = gram(V), D = Math.abs(det(V)); const e = (G[0][0]+G[1][1]+G[2][2])/(3*D);
  const m = (i,j) => G[i][i]*G[j][j]-G[i][j]*G[i][j]; return [e, (m(0,1)+m(1,2)+m(2,0))/(3*D)]; };
let worst = 0, least = 1e9;
for (let t = 0; t < 20000; t++) {
  const V = [0,1,2].map(() => [0,1,2].map(() => 4*rnd()-2)); if (Math.abs(det(V)) < 1e-2) continue;
  const c = 0.1 + 3*rnd(); const [e,b] = eb(V); const C = cof(V), s = Math.sign(det(V)) * (process.argv[2] ? -1 : 1);
  let q = 0; for (let i=0;i<3;i++) for (let j=0;j<3;j++) q += (c*V[i][j]-s*C[i][j])**2;
  const L = (c*e+b/c)/2 - 1, R = q/(6*c*Math.abs(det(V))); worst = Math.max(worst, Math.abs(L-R)/(1+Math.abs(L))); least = Math.min(least, L);
}
console.log(`2. the square on 20,000 random matrices: worst relative gap ${worst.toExponential(2)}; least excess seen ${least.toExponential(3)}`);
// 1: static charge response and static magnetic response of one Weyl cone H = (V k).sigma, per d ln k.
// electric: Pi_00(q)/q^2 -> sum over the pair |<+|->|^2 2/(E+E'); magnetic from the transverse current J_a = V^T sigma.
function shell(V, c) { // the coefficients of ln k in Z_E^(j) and Z_B^(j,a), by expansion in q on a sphere; finite differences in q
  const N = 24, M = 48; const gl = gauss(N); let E = [0,0,0], B = [];
  const h = 1e-2; const H = (k) => [0,1,2].map(i => V[i][0]*k[0]+V[i][1]*k[1]+V[i][2]*k[2]);
  const pi00 = (k,j,q) => { const a=[...k], b=[...k]; a[j]-=q/2; b[j]+=q/2; const u=H(a), v=H(b), eu=Math.hypot(...u), ev=Math.hypot(...v); return (1-(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(eu*ev))/2*2/(eu+ev); };
  const cur = (k,j,a,q) => { const x=[...k], y=[...k]; x[j]-=q/2; y[j]+=q/2; const u=H(x), v=H(y), eu=Math.hypot(...u), ev=Math.hypot(...v), w=[V[0][a],V[1][a],V[2][a]];
    const uu=u.map(z=>z/eu), vv=v.map(z=>z/ev), dt=(p,r)=>p[0]*r[0]+p[1]*r[1]+p[2]*r[2]; // |<+v| w.s |-u>|^2
    return ((dt(w,w)*(1+dt(uu,vv)) - 2*dt(w,uu)*dt(w,vv))/2)*2/(eu+ev); };
  for (let j=0;j<3;j++) { let s=0; for (let i=0;i<N;i++) for (let m=0;m<M;m++) { const z=gl.x[i], ph=2*Math.PI*(m+.5)/M, r=Math.sqrt(1-z*z), k=[r*Math.cos(ph),r*Math.sin(ph),z]; s += gl.w[i]*2*Math.PI/M*pi00(k,j,h)/(h*h); } E[j]=s/(2*Math.PI)**3; }
  for (let j=0;j<3;j++) for (let a=0;a<3;a++) if (a!==j) { // the coefficient of q^2 on a shell dk/k: three radii take out the boundary term
    let s=0; for (let i=0;i<N;i++) for (let m=0;m<M;m++) { const z=gl.x[i], ph=2*Math.PI*(m+.5)/M, r=Math.sqrt(1-z*z), k=[r*Math.cos(ph),r*Math.sin(ph),z];
      const f = (q) => cur(k,j,a,q); s += gl.w[i]*2*Math.PI/M*(f(0)-f(h))/(h*h); } B.push([j,a,s/(2*Math.PI)**3]); }
  return { E, B };
}
function gauss(n){const x=[],w=[];for(let i=0;i<n;i++){let z=Math.cos(Math.PI*(i+.75)/(n+.5)),p1,pp;for(let t=0;t<100;t++){let p0=1;p1=z;for(let k=2;k<=n;k++){const p2=((2*k-1)*z*p1-(k-1)*p0)/k;p0=p1;p1=p2;}pp=n*(z*p1-p0)/(z*z-1);const d=p1/pp;z-=d;if(Math.abs(d)<1e-15)break;}x.push(z);w.push(2/((1-z*z)*pp*pp));}return{x,w};}
const show = (name, V) => { const r = shell(V,1), G = gram([0,1,2].map(i=>[V[0][i],V[1][i],V[2][i]])), D=Math.abs(det(V)), k=1/(12*Math.PI**2);
  const e = r.E.map((x,j)=>x/(k*G[j][j]/D)), b = r.B.map(([j,a,x])=>x/(k*(G[j][j]*G[a][a]-G[j][a]**2)/D));
  console.log(`1. ${name}: electric over the record's form ${e.map(x=>x.toFixed(4)).join(' ')}; magnetic ${b.map(x=>x.toFixed(4)).join(' ')}`); };
show('V = 1', [[1,0,0],[0,1,0],[0,0,1]]); show('V = 0.4', [[.4,0,0],[0,.4,0],[0,0,.4]]); show('V = diag(1, 1/2, 1/3)', [[1,0,0],[0,.5,0],[0,0,1/3]]);
show('V sheared', [[.9,.3,0],[-.2,.7,.1],[.1,0,.5]]);
// 3
const I = (f) => { let s=0; const n=200000; for (let i=0;i<n;i++){ const th=-Math.PI/2+Math.PI*(i+.5)/n, t=Math.tan(th); s+=f(t)*(1+t*t); } return s*Math.PI/n; };
for (const x of [0.2, 0.7, 1, 1.5]) { const J1=I(t=>t*t/((t*t+x*x)*(1+t*t)**2)), J2=I(t=>1/((t*t+x*x)*(1+t*t)**2));
  const a=2*(1-3*x*x)*J1, b=2/3*(1+x*x)*J2, want=Math.PI/(1+x)**2*2/(3*x)*(1+2*x+x*x-4*x**3);
  console.log(`3. x = ${x}: J1 ${(J1/(Math.PI/2/(1+x)**2)).toFixed(10)} J2 ${(J2/(Math.PI*(x+2)/(2*x*(1+x)**2))).toFixed(10)}; the speed's line ${(a+b).toFixed(10)} against ${want.toFixed(10)}; (1-x)(1+3x+4x^2) ${((1-x)*(1+3*x+4*x*x)).toFixed(6)}`); }
