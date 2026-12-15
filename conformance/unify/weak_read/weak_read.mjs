// WEAK-READ host: the forms of FORMS.md, arithmetic on the spine's walk. Run: node weak_read.mjs > weak_read.out
const frame = [
  [[0,1],[1,1],[2,2],[1,1],[0,1]],
  [[1,1],[2,1],[0,2],[2,1],[1,1]],
  [[2,1],[0,1],[1,2],[0,1],[2,1]]];
const beat = [...frame[0], ...frame[1], ...frame[2]];
const tmul = (p, q) => [
  p[0]*q[0] - p[1]*q[1] - p[2]*q[2] - p[3]*q[3],
  p[0]*q[1] + p[1]*q[0] + p[2]*q[3] - p[3]*q[2],
  p[0]*q[2] - p[1]*q[3] + p[2]*q[0] + p[3]*q[1],
  p[0]*q[3] + p[1]*q[2] - p[2]*q[1] + p[3]*q[0]];
const rot = (a, t) => { const r = [Math.cos(t), 0, 0, 0]; r[a + 1] = Math.sin(t); return r; };
// wave h [s1..sn] = sub sn * ... * sub s1 (the newest on the left)
const wave = (h, l) => l.reduce((W, [a, n]) => tmul(rot(a, n * h[a]), W), [1, 0, 0, 0]);
const pow = (q, N) => { let r = [1, 0, 0, 0]; for (let i = 0; i < N; i++) r = tmul(q, r); return r; };
const near = (q, s) => Math.hypot(q[0] - s, q[1], q[2], q[3]) < 1e-12;
const period = q => { for (let N = 1; N <= 96; N++) if (near(pow(q, N), 1)) return N; return 0; };
const pperiod = q => { for (let N = 1; N <= 96; N++) { const p = pow(q, N); if (near(p, 1)) return [N, 1]; if (near(p, -1)) return [N, -1]; } return [0, 0]; };
const conj0 = q => [q[0], q[1], -q[2], -q[3]];
const dist = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
const P = Math.PI;
const pts = [
  ['fastWith', [0, P/8, 0]], ['fastAgainst', [0, -P/8, 0]],
  ['thirdWith', [P/4, P/4, 0]], ['thirdAgainst', [P/4, -P/4, 0]],
  ['rest', [P/2, 0, P/2]]];
for (let c = 0; c < 8; c++) pts.push([`corner${(c>>0)&1}${(c>>1)&1}${(c>>2)&1}`, [0, 1, 2].map(b => ((c >> b) & 1) * P)]);
const f = x => (Math.abs(x) < 1e-15 ? 0 : x).toFixed(12);
for (const [name, k] of pts) {
  const h = k.map(x => x / 2), hf = [h[0], -h[1], -h[2]];
  const Uf = wave(h, frame[0]), Ub = wave(h, beat);
  const out = [name, 'k=' + k.map(f).join(','),
    's_f=' + f(Uf[0]), 'v_f=' + Uf.slice(1).map(f).join(','),
    's_b=' + f(Ub[0]), 'v_b=' + Ub.slice(1).map(f).join(','),
    'per_f=' + period(Uf), 'pper_f=' + pperiod(Uf).join(':'),
    'per_b=' + period(Ub), 'pper_b=' + pperiod(Ub).join(':'),
    've1_f=' + f(Uf[2]), 've1_b=' + f(Ub[2]),
    'half_f=' + dist(wave(hf, frame[0]), conj0(Uf)).toExponential(1),
    'half_b=' + dist(wave(hf, beat), conj0(Ub)).toExponential(1)];
  console.log(out.join(' '));
}
