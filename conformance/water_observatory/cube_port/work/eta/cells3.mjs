// Exact reader values of nu~ = C(0)/(k^2 * dt * trapezoid sum to L lags), dt = 0.01 ps, L = 250 (t_c = 2.5 ps)
const L = 18.630983, k1 = 2*Math.PI/L, k2 = 2*k1, K1 = k1*k1, K2 = k2*k2;
const KB = 0.0083144626, ACC = 100.0, mt = 15.9994 + 1.008 + 1.008, T = 300.0, dt = 0.01, NL = 250;
const s2 = KB*T*ACC/mt; // <u_x^2>, A^2/ps^2
const trap = g => { let s = 0.5*g(0) + 0.5*g(NL*dt); for (let l = 1; l < NL; l++) s += g(l*dt); return s*dt; };
const nuExp = (nu, KK) => 1/(KK*trap(t => Math.exp(-nu*KK*t)));
const nuGas = KK => 1/(KK*trap(t => Math.exp(-KK*s2*t*t/2)));
const lg = Math.log10, l2 = Math.log2, f = (x, d=6) => x.toFixed(d);
console.log('k1', k1.toFixed(9), 'k2', k2.toFixed(9), 'K1', K1.toFixed(7), 'K2', K2.toFixed(7), 's2', s2.toFixed(6), 'vth', Math.sqrt(s2).toFixed(6));
const gas1 = nuGas(K1), gas2 = nuGas(K2);
console.log('FREE k1', f(gas1), 'log10', f(lg(gas1)), ' k2', f(gas2), ' r', f(gas1/gas2), 'log2', f(l2(gas1/gas2)));
console.log('FREE untruncated k1', f(Math.sqrt(s2)/(k1*Math.sqrt(Math.PI/2))));
// MODEL band from the record's Gamma_s / k^2
const nuLo = 14.0, nuHi = 58.0; console.log("Gs/k2 band", (2.24/0.16).toFixed(4), (4.16/0.0729).toFixed(4));
console.log('MODEL nu', f(nuLo), f(nuHi));
const mLo = nuExp(nuLo, K1), mHi = nuExp(nuHi, K1);
console.log('MODEL reader', f(mLo), f(mHi), 'log10', f(lg(mLo)), f(lg(mHi)));
// WATER band 25 C (0.89 mPa s / 997 kg/m3) to 20 C (1.003e-6 m^2/s)
const w25 = 0.89e-3/997.0*1e8, w20 = 100.3;
const wLo = nuExp(w25, K1), wHi = nuExp(w20, K1);
console.log('WATER nu', f(w25), f(w20), 'reader', f(wLo), f(wHi), 'log10', f(lg(wLo)), f(lg(wHi)));
const e1 = (lg(gas1)+lg(mLo))/2, e2 = (lg(mHi)+lg(wLo))/2;
console.log('ETA edges', f(e1,7), f(e2,7), 'nu', f(10**e1,4), f(10**e2,4), 'dist', f(e1-lg(gas1)), f(lg(mLo)-e1), f(e2-lg(mHi)), f(lg(wLo)-e2));
// SLOPE cells
let vmin = 9, vmax = -9, vmn, vmx;
for (let nu = 14; nu <= 100.3001; nu += 0.01) { const q = l2(nuExp(nu, K1)/nuExp(nu, K2)); if (q < vmin) { vmin = q; vmn = nu; } if (q > vmax) { vmax = q; vmx = nu; } }
console.log('VISCOUS', f(vmin), 'at', f(vmn,2), f(vmax), 'at', f(vmx,2), ' at 14:', f(l2(nuExp(14,K1)/nuExp(14,K2))), ' at 100.3:', f(l2(nuExp(100.3,K1)/nuExp(100.3,K2))));
let kmin = l2(gas1/gas2), kmax = kmin, kmn = 'gas', kmx = 'gas';
for (let nu = 14; nu <= 100.3001; nu += 0.01) { const q = l2(nuExp(nu, K1)/nuExp(nu/2, K2)); if (q < kmin) { kmin = q; kmn = nu; } if (q > kmax) { kmax = q; kmx = nu; } }
console.log('KINETIC', f(kmin), 'at', kmn, f(kmax), 'at', kmx, ' at 14:', f(l2(nuExp(14,K1)/nuExp(7,K2))));
console.log('FLAT check (Gamma 3.18):', f(l2(nuExp(3.18/K1,K1)/nuExp(3.18/K2,K2)),9));
// the record's carries 0.27 -> 0.40
const e128 = (1.8+1.4+1.5+1.7+1.8+1.9)/6, e432 = (5.0+4.4+5.8)/3, r3 = 4.4, ts = (3.9+3.5)/2;
const lr = Math.log(0.40/0.27), Lmax = (0.40/0.27)**2;
const pair = {A: [e432, e128], B: [r3, e128], C: [e432, ts], D: [r3, ts]};
const steep = [];
for (const [n, [hi, lo]] of Object.entries(pair)) {
  const ratio = hi/lo, p = -Math.log(ratio)/lr; // nu ~ k^p
  const nu27 = hi*10; // eta x 1e-4 Pa s at rho 1e3 -> nu A^2/ps: 1e-4/1e3 = 1e-7 m^2/s = 10 A^2/ps
  const nuk1 = nu27*(k1/0.27)**p, nuk2 = nu27*(k2/0.27)**p;
  const rr = nuExp(nuk1, K1)/nuExp(nuk2, K2);
  let s = `${n}: ratio ${f(ratio,4)} p ${f(p,4)} nu(k1) ${f(nuk1,3)} nu(2k1) ${f(nuk2,3)} r_true ${f(nuk1/nuk2,4)} r_read ${f(rr,5)} log2 ${f(l2(rr))} read nu(k1) ${f(nuExp(nuk1,K1),3)}`;
  if (ratio < Lmax) { // Lorentzian nu(k) = nu0/(1 + a k^2) through the pair
    const a = (ratio - 1)/(0.16 - ratio*0.0729), nu0 = nu27*(1 + a*0.0729);
    const n1 = nu0/(1 + a*K1), n2 = nu0/(1 + a*K2), rl = nuExp(n1,K1)/nuExp(n2,K2);
    s += ` | Lorentz a ${f(a,3)} nu(k1) ${f(n1,3)} r_true ${f(n1/n2,4)} r_read ${f(rl,4)} log2 ${f(l2(rl))} read nu(k1) ${f(nuExp(n1,K1),3)}`;
  } else s += ` | no Lorentzian (ratio over ${f(Lmax,4)})`;
  console.log(s);
  if (n === 'A' || n === 'B') steep.push(l2(rr));
}
const sLo = Math.min(...steep), sHi = Math.max(...steep);
console.log('STEEP', f(sLo), f(sHi), 'SWAPPED', f(-sHi), f(-kmin));
const E = [(-kmin + vmin)/2, (vmax + kmin)/2, (kmax + 2)/2, (2 + sLo)/2];
console.log('SLOPE edges', E.map(x => f(x,7)).join(' '), 'dist', f(vmin - E[0]), f(E[1]-vmax), f(E[2]-kmax), f(sLo-E[3]));
console.log('flat Gamma 3.18 nu(k1)', f(3.18/K1,3), 'read', f(nuExp(3.18/K1,K1),3));
console.log('TIP3P lit 0.321 mPa s at rho 1e3 -> nu', f(0.321e-3/1e3*1e8,2), 'read', f(nuExp(32.1,K1),3), 'log10', f(lg(nuExp(32.1,K1))));
// G-W7 expectations
for (const nu of [14, 30, 58]) console.log('G-W7 nu', nu, 'k1', nuExp(nu,K1).toPrecision(12), 'k2 (viscous)', nuExp(nu,K2).toPrecision(12));
// G-W6 eps
const n = 4*800*626, u = 2**-53; console.log('n', n, 'nu', (n*u).toExponential(4), 'eps', (2*n*u*(1 + 2.5*K2*100.3)).toExponential(4));
console.log('steps', 2500 + 799*2900, 'frames', 800*626, 'bytes', 800*626*144*6*8);
