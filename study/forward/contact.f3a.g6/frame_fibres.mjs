// F3a draft check (floating point, unreviewed): the walk's frame U(t) = q0(t1) q1(t2) q2(2 t3) q1(t2) q0(t1),
// q_a(j) = cos(pi j/32) + sin(pi j/32) e_a, on the 32^3 modes. Prints the fibre sizes and every constant kick s
// (with s in the identity's fibre) and whole setting m mod 32 with U(k + s) = U(m k) at all 32768 modes k.
const qm = (p, q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2],
  p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const wt = (a, j) => { const th = Math.PI*j/32, v = [Math.cos(th), 0, 0, 0]; v[1+a] = Math.sin(th); return v; };
const frame = (t1, t2, t3) => [wt(1,t2), wt(2,2*t3), wt(1,t2), wt(0,t1)].reduce(qm, wt(0,t1));
const idx = (a, b, c) => ((a%32+32)%32)*1024 + ((b%32+32)%32)*32 + ((c%32+32)%32);
const F = []; for (let i = 0; i < 32768; i++) F.push(frame(i>>10, (i>>5)&31, i&31));
const key = f => f.map(x => (Math.round(x*1e9)/1e9 + 0).toFixed(9)).join(',');
const fib = new Map(); F.forEach((f, i) => { const k = key(f); fib.set(k, (fib.get(k) || []).concat([i])); });
const sizes = {}; for (const v of fib.values()) sizes[v.length] = (sizes[v.length] || 0) + 1;
console.log('modes', F.length, 'distinct frames', fib.size, 'fibre sizes', JSON.stringify(sizes));
const eq = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i]))) < 1e-9;
const sols = []; let tried = 0;
for (const s of fib.get(key(F[0]))) {
  const s1 = s>>10, s2 = (s>>5)&31, s3 = s&31;
  for (let m = 0; m < 32768; m++) {
    tried++; const m1 = m>>10, m2 = (m>>5)&31, m3 = m&31; let ok = true;
    for (let k = 0; k < 32768 && ok; k++) { const k1 = k>>10, k2 = (k>>5)&31, k3 = k&31;
      ok = eq(F[idx(k1+s1, k2+s2, k3+s3)], F[idx(m1*k1, m2*k2, m3*k3)]); }
    if (ok) sols.push([[s1,s2,s3],[m1,m2,m3]]);
  }
}
console.log('(s, m) pairs tried', tried, 'solutions', JSON.stringify(sols));
