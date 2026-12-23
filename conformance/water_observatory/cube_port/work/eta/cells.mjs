// Arithmetic for the S5A-SHEAR-1 draft: cells, edges, and the bar. Synthetic only; no carrier run.
const kB = 1.380649e-23, amu = 1.66053906660e-27;
const L = 18.630983;                 // S5a side, Å (SPEC_S5 scene header)
const k1 = 2*Math.PI/L, k2 = 2*k1;
const mt = (15.9994 + 1.008) + 1.008; // amu (SPEC_S5 §3)
const T = 300;                       // K (the bath row)
const vth = Math.sqrt(kB*T/(mt*amu)) * 1e10/1e12; // Å/ps
const nuFree = k => vth/(k*Math.sqrt(Math.PI/2)); // Å²/ps, integral form, Gaussian
console.log({k1, k2, k1sq: k1*k1, k2sq: k2*k2, mt, vth_A_ps: vth, kv1: k1*vth, kv2: k2*vth});
console.log('FREE nu(k1), nu(2k1), Å²/ps:', nuFree(k1), nuFree(k2), ' eta at rho=1000 Pa s:', nuFree(k1)*1e-8*1000);
// conversions: 1 Å²/ps = 1e-20 m² / 1e-12 s = 1e-8 m²/s
const nu = eta => eta/1000/1e-8; // Pa s at rho = 1000 -> Å²/ps
// record points (Pa s): VIEW-SEARCH-1 128 waters at k = 0.40 (six reads), 432 at 0.27 (three reads); RESPONSE-1 R3 4.4e-4 at 0.27; TSCAN 3.9, 3.5e-4 at 0.40
const vs128 = [1.8,1.4,1.5,1.7,1.8,1.9].map(x=>x*1e-4), vs432 = [5.0,4.4,5.8].map(x=>x*1e-4);
const mean = a=>a.reduce((s,x)=>s+x,0)/a.length;
const e128 = mean(vs128), e432 = mean(vs432), r3 = 4.4e-4, ts = mean([3.9e-4,3.5e-4]);
const ka = 0.27, kb = 0.40;
function carry(ea, eb){ const p = Math.log(eb/ea)/Math.log(kb/ka); return {p, eta: ea*Math.exp(p*Math.log(k1/ka)), r: Math.pow(2, -p)}; }
const A = carry(e432, e128), B = carry(r3, e128), C = carry(e432, ts), D = carry(r3, ts);
const gflat = 3.18; // /ps, RESPONSE-1 pooled
console.log('means e128, e432, ts:', e128, e432, ts);
for (const [n,c] of Object.entries({A,B,C,D})) console.log(n, 'p', c.p.toFixed(4), 'eta(k1)', c.eta.toExponential(4), 'nu', nu(c.eta).toFixed(3), 'slope r', c.r.toFixed(4));
console.log('flat Gamma 3.18: nu', (gflat/(k1*k1)).toFixed(3), 'eta', (gflat/(k1*k1)*1e-8*1000).toExponential(4));
const nuW = 1.002e-3/998.2/1e-8; console.log('water nu (1.002e-3 Pa s, 998.2 kg/m3):', nuW);
const tip = [0.31e-3, 0.32e-3, 0.321e-3].map(e=>e/1000/1e-8); console.log('TIP3P nu at rho 1000:', tip);
// ETA cells in log10
const lg = Math.log10;
const free = lg(nuFree(k1)), dlo = lg(nu(B.eta)), dhi = lg(nu(D.eta)), wat = lg(nuW);
console.log('log10 cells: free', free, 'derived', dlo, dhi, 'water', wat);
const e1 = (free+dlo)/2, e2 = (dhi+wat)/2;
console.log('ETA edges log10', e1, e2, ' in nu:', 10**e1, 10**e2, ' dist', dlo-e1, wat-e2);
