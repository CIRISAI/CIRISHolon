const L = 18.630983, k1 = 2*Math.PI/L, K1 = k1*k1, K2 = 4*K1, KB = 0.0083144626, mt = 15.9994+1.008+1.008, s2 = KB*300*100/mt, dt = 0.01, NL = 250;
const trap = g => { let s = 0.5*g(0) + 0.5*g(NL*dt); for (let l = 1; l < NL; l++) s += g(l*dt); return s*dt; };
const nE = (nu, KK) => 1/(KK*trap(t => Math.exp(-nu*KK*t))), nG = KK => 1/(KK*trap(t => Math.exp(-KK*s2*t*t/2)));
const lg = Math.log10, l2 = Math.log2, p = x => x.toFixed(9);
const gas = lg(nG(K1)), mlo = lg(nE(14,K1)), mhi = lg(nE(58,K1)), wlo = lg(nE(0.89e-3/997*1e8,K1)), whi = lg(nE(100.3,K1));
console.log('RENT cells', p(gas), p(mlo), p(mhi), p(wlo), p(whi)); console.log('RENT edges', p((gas+mlo)/2), p((mhi+wlo)/2));
let vmin=9,vmax=-9; for (let nu=14; nu<=100.3000001; nu+=0.001){const q=l2(nE(nu,K1)/nE(nu,K2)); vmin=Math.min(vmin,q); vmax=Math.max(vmax,q);}
let kmin=l2(nG(K1)/nG(K2)),kmax=kmin; for (let nu=14; nu<=100.3000001; nu+=0.001){const q=l2(nE(nu,K1)/nE(nu/2,K2)); kmin=Math.min(kmin,q); kmax=Math.max(kmax,q);}
const lr=Math.log(0.40/0.27), e128=(1.8+1.4+1.5+1.7+1.8+1.9)/6, e432=(5.0+4.4+5.8)/3;
const st = [[e432,e128],[4.4,e128]].map(([h,l])=>{const pp=-Math.log(h/l)/lr, n1=h*10*(k1/0.27)**pp, n2=h*10*(2*k1/0.27)**pp; return l2(nE(n1,K1)/nE(n2,K2));});
const slo=Math.min(...st), shi=Math.max(...st);
console.log('SLOPE cells VISC', p(vmin), p(vmax), 'KIN', p(kmin), p(kmax), 'gas', p(l2(nG(K1)/nG(K2))), 'STEEP', p(slo), p(shi));
console.log('SLOPE edges', p((-kmin+vmin)/2), p((vmax+kmin)/2), p((kmax+2)/2), p((2+slo)/2));
console.log('dists', p(vmin-(-kmin+vmin)/2), p((vmax+kmin)/2-vmax), p((kmax+2)/2-kmax), p(slo-(2+slo)/2), p((gas+mlo)/2-gas), p((mhi+wlo)/2-mhi));
