// Locate every well of the beat in the zone k in [0, 2 pi)^3 by descent from a dense set of starts (2x2 algebra, not the kernel).
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const qmul = (p, q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const beatQ = (k) => { let u = [1, 0, 0, 0]; for (const [a, n] of HOPS) { const t = [Math.cos(n * k[a] / 2), 0, 0, 0]; t[a + 1] = Math.sin(n * k[a] / 2); u = qmul(t, u); } return u; };
const F = (k) => { const u = beatQ(k); return u[1] ** 2 + u[2] ** 2 + u[3] ** 2; };
const found = [];
const N = 20;
for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) for (let c = 0; c < N; c++) {
  let k = [a, b, c].map((t) => 2 * Math.PI * (t + 0.37) / N), f = F(k), step = 0.2;
  for (let it = 0; it < 400 && f > 1e-28; it++) {            // crude pattern search, enough to land on isolated zeros
    let moved = false;
    for (let d = 0; d < 3; d++) for (const s of [step, -step]) { const k2 = k.slice(); k2[d] += s; const f2 = F(k2); if (f2 < f) { k = k2; f = f2; moved = true; } }
    if (!moved) step /= 2; if (step < 1e-15) break;
  }
  if (f < 1e-20) { const kk = k.map((v) => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).map((v) => (2 * Math.PI - v < 1e-7 ? 0 : v));
    if (!found.some((g) => g.k.every((v, i) => Math.abs(v - kk[i]) < 1e-6))) found.push({ k: kk, s: beatQ(kk)[0] > 0 ? '+' : '-' }); }
}
found.sort((x, y) => x.k[0] - y.k[0] || x.k[1] - y.k[1] || x.k[2] - y.k[2]);
console.log('wells found', found.length, ' +1:', found.filter((g) => g.s === '+').length, ' -1:', found.filter((g) => g.s === '-').length);
for (const g of found) console.log(g.s, g.k.map((v) => (v / Math.PI).toFixed(6) + 'pi').join(' '), ' cos:', g.k.map((v) => Math.cos(v).toFixed(6)).join(' '));
