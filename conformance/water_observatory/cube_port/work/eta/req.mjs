// R_eq = sum over frames and 4 modes of j_a^2 / sum of E_a, E_a = mt^2 s_d^2 (sum phi^2 - (sum phi)^2/N), w = u - U
const N = 144, L = 18.630983, k = 2*Math.PI/L, s2 = 13.845592, A = 1.0;
const rnd = Math.random;
const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*rnd()); };
for (const plant of [0, 1]) {
  let num = 0, den = 0;
  for (let f = 0; f < 40000; f++) {
    const X = [], Y = [], ux = [], uy = [];
    for (let m = 0; m < N; m++) { X.push(rnd()*L); Y.push(rnd()*L); ux.push(Math.sqrt(s2)*gauss()); uy.push(Math.sqrt(s2)*gauss()); }
    if (plant) for (let m = 0; m < N; m++) uy[m] += A*Math.cos(k*X[m]);
    const Ux = ux.reduce((a,b)=>a+b)/N, Uy = uy.reduce((a,b)=>a+b)/N;
    const wx = ux.map(v=>v-Ux), wy = uy.map(v=>v-Uy);
    const sx = wx.reduce((a,b)=>a+b*b,0)/(N-1), sy = wy.reduce((a,b)=>a+b*b,0)/(N-1);
    const modes = [[wy, X, Math.cos, sy], [wy, X, Math.sin, sy], [wx, Y, Math.cos, sx], [wx, Y, Math.sin, sx]];
    for (const [w, P, fn, s] of modes) {
      let j = 0, p2 = 0, p1 = 0;
      for (let m = 0; m < N; m++) { const ph = fn(k*P[m]); j += w[m]*ph; p2 += ph*ph; p1 += ph; }
      num += j*j; den += s*(p2 - p1*p1/N);
    }
  }
  console.log(plant ? 'plant' : 'clean', (num/den).toFixed(4));
}
console.log('paper, one mode of four:', (1 + (A*A*(N*N/4 - N/2 + N/8))/((s2 + A*A/2)*(N/2)) ).toFixed(4));
