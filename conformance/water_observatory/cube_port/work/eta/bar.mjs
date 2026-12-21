// Monte Carlo of the integral-form estimator on synthetic Gaussian stationary series (no carrier run).
// A segment: N frames at dt; Ĉ(l) = mean over origins of x_t x_{t+l}; pooled over segments and modes;
// nu = Ĉ(0) / (k^2 * trapezoid sum of Ĉ(l) dt for l = 0..Lc).
function fft(re, im, inv) { const n = re.length; for (let i=1,j=0;i<n;i++){ let b=n>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];} }
  for (let len=2; len<=n; len<<=1){ const a=2*Math.PI/len*(inv?1:-1), wr=Math.cos(a), wi=Math.sin(a);
    for (let i=0;i<n;i+=len){ let cr=1, ci=0; for (let j=0;j<len/2;j++){ const ur=re[i+j], ui=im[i+j]; const vr=re[i+j+len/2]*cr-im[i+j+len/2]*ci, vi=re[i+j+len/2]*ci+im[i+j+len/2]*cr;
      re[i+j]=ur+vr; im[i+j]=ui+vi; re[i+j+len/2]=ur-vr; im[i+j+len/2]=ui-vi; const t=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=t; } } }
  if (inv) for (let i=0;i<n;i++){ re[i]/=n; im[i]/=n; } }
let seed = 12345; function rnd(){ seed = (seed*1103515245+12345) & 0x7fffffff; return (seed+0.5)/2147483648; }
function gauss(){ return Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd()); }
const M = 2048;
function spectrum(acf, dt){ const re=new Float64Array(M), im=new Float64Array(M); for(let i=0;i<M;i++){ const l=Math.min(i,M-i); re[i]=acf(l*dt); } fft(re,im,false); return re.map(v=>Math.max(v,0)); }
function series2(lam){ const re=new Float64Array(M), im=new Float64Array(M); for(let i=0;i<M;i++){ const s=Math.sqrt(lam[i]/M); re[i]=s*gauss(); im[i]=s*gauss(); } fft(re,im,false); return [re, im]; }
function acsum(x, N, Lc){ // raw sums for lags 0..Lc over the first N samples
  const re=new Float64Array(M), im=new Float64Array(M); for(let i=0;i<N;i++) re[i]=x[i]; fft(re,im,false);
  for(let i=0;i<M;i++){ re[i]=re[i]*re[i]+im[i]*im[i]; im[i]=0; } fft(re,im,true); const out=new Float64Array(Lc+1); for(let l=0;l<=Lc;l++) out[l]=re[l]; return out; }
function run({acf, k, dt, N, Lc, S, n, draws}){
  const lam = spectrum(acf, dt); const vals=[];
  for (let d=0; d<draws; d++){
    const C = new Float64Array(Lc+1);
    for (let s=0; s<S*n; s+=2){ const [a,b]=series2(lam); for (const x of [a,b]){ const r=acsum(x,N,Lc); for(let l=0;l<=Lc;l++) C[l]+=r[l]/(N-l); } }
    let I=0; for(let l=0;l<=Lc;l++) I += (l===0||l===Lc?0.5:1)*C[l]*dt;
    vals.push(C[0]/(k*k*I));
  }
  const lv = vals.map(Math.log), m = lv.reduce((a,b)=>a+b,0)/draws, sd = Math.sqrt(lv.reduce((a,b)=>a+(b-m)**2,0)/(draws-1));
  return {mean_nu: Math.exp(m), sd_ln: sd};
}
const k1 = 0.337243896748743, k2 = 2*k1, vth = 3.720966544935729, dt = 0.010, N = 626;
const exp = g => t => Math.exp(-g*t), gau = kv => t => Math.exp(-0.5*(kv*t)**2);
const S = 40, n = 4, draws = 60;
const cases = [
  ['k1 FREE gauss', gau(k1*vth), k1, 250],
  ['k1 nu15 edge exp', exp(15.0*k1*k1), k1, 250],
  ['k1 DERIVED lo exp', exp(25.548*k1*k1), k1, 250],
  ['k1 DERIVED hi exp', exp(42.411*k1*k1), k1, 250],
  ['k1 nu63 edge exp', exp(63.28*k1*k1), k1, 250],
  ['k1 WATER exp', exp(100.38*k1*k1), k1, 250],
  ['2k1 FREE gauss', gau(k2*vth), k2, 125],
  ['2k1 nu=27/4 exp', exp(27/4*k2*k2), k2, 125],
  ['2k1 nu=27/2 exp', exp(27/2*k2*k2), k2, 125],
  ['2k1 nu=27 exp', exp(27*k2*k2), k2, 125],
  ['2k1 nu=42/1.4 exp', exp(42/1.36*k2*k2), k2, 125],
];
for (const [name, acf, k, Lc] of cases){ const r = run({acf, k, dt, N, Lc, S, n, draws});
  const sdS = s => r.sd_ln*Math.sqrt(S/s);
  console.log(name.padEnd(20), 'mean nu', r.mean_nu.toFixed(3), ' sd_ln at S=40:', r.sd_ln.toFixed(4), ' at S=480:', sdS(480).toFixed(4), ' at S=800:', sdS(800).toFixed(4)); }
