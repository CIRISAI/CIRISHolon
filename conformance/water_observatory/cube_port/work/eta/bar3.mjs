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
// S5A-SHEAR-1 draft 1: the integral to t_c = 2.5 ps (250 lags of 10 fs) at BOTH wave numbers.
const k1 = 2*Math.PI/18.630983, k2 = 2*k1, vth = Math.sqrt(0.0083144626*300*100/18.0154), dt = 0.010, N = 626, Lc = 250;
const exp = g => t => Math.exp(-g*t), gau = kv => t => Math.exp(-0.5*(kv*t)**2);
const S = 40, n = 4, draws = 60;
const g1 = nu => nu*k1*k1;
const cases = [
  ['k1 FREE gauss', gau(k1*vth), k1],
  ['k1 edge1 nu 11.216', exp(g1(11.216)), k1],
  ['k1 MODEL lo nu 14', exp(g1(14)), k1],
  ['k1 nu 30', exp(g1(30)), k1],
  ['k1 MODEL hi nu 58', exp(g1(58)), k1],
  ['k1 edge2 nu 76.30', exp(g1(76.30)), k1],
  ['k1 WATER nu 100.38', exp(g1(100.3807)), k1],
  ['2k1 FREE gauss', gau(k2*vth), k2],
  ['2k1 VISC nu 14 (G 6.37)', exp(4*g1(14)), k2],
  ['2k1 VISC nu 58', exp(4*g1(58)), k2],
  ['2k1 KIN nu 7 (G 3.18)', exp(2*g1(14)), k2],
  ['2k1 KIN nu 29', exp(2*g1(58)), k2],
  ['2k1 FLAT G 1.59', exp(g1(14)), k2],
  ['2k1 FLAT G 6.60', exp(g1(58)), k2],
  ['2k1 STEEP G 1.77', exp(1.770), k2],
];
const t0 = Date.now();
for (const [name, acf, k] of cases){ const r = run({acf, k, dt, N, Lc, S, n, draws});
  const sdS = s => r.sd_ln*Math.sqrt(S/s);
  console.log(name.padEnd(26), 'mean nu', r.mean_nu.toFixed(4), ' sd_ln S=40:', r.sd_ln.toFixed(4), ' S=800:', sdS(800).toFixed(4), ' S=20:', sdS(20).toFixed(4)); }
console.log('seconds', (Date.now()-t0)/1000);
