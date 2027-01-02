// The crew's walk, written from the Lean statements alone (CrewSectors.theWalk / CrewReader.markWalk): any number of
// walkers on the full box Z_L^3, the readers in marks, any field on the links. Nothing of the kernel or of its host.
// State: re, im over index  c + 2^N (s_0 + V (s_1 + V (s_2 + ...))),  s = x + L (y + L z), walker 0's spin the high bit of c.
export const BEAT = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const R3 = 1 / Math.sqrt(3);
// links(a, s): the angle on the link from site s to s + e_a (a number), or null. q[j] is walker j's charge on the links.
export function model({ N, L, marks = null, theta = 0, g = () => 0, q = null, links = null, three = null, line = 1 }) {
  const V = L ** 3, D = 1 << N, P = V ** N, n = P * D, m = marks ?? Array(N).fill(0), ch = q ?? Array(N).fill(1);
  const st = Array.from({ length: N }, (_, j) => V ** j), sb = Array.from({ length: N }, (_, j) => 1 << (N - 1 - j));
  const xyz = (s) => [s % L, Math.floor(s / L) % L, Math.floor(s / (L * L))], sid = (x) => x[0] + L * (x[1] + L * x[2]);
  const shift = (s, a, d) => { const x = xyz(s); x[a] = (((x[a] + d) % L) + L) % L; return sid(x); };
  let re = new Float64Array(n), im = new Float64Array(n);
  const site = (p, j) => Math.floor(p / st[j]) % V;
  // the turn a walker of charge c takes on its way from s along +a over w cells (its own links, one after another)
  const way = (a, s, w, c) => { if (!links) return 0; let t = 0; for (let k = 0; k < w; k++) t += links(a, shift(s, a, k)); return c * t; };
  function hop(j, a, w) { // (1 + sigma_a)/2 comes from x - w, (1 - sigma_a)/2 from x + w
    const r = new Float64Array(n), i = new Float64Array(n), B = sb[j];
    for (let p = 0; p < P; p++) {
      const s = site(p, j), from = shift(s, a, -w), to = shift(s, a, w), pf = p + (from - s) * st[j], pt = p + (to - s) * st[j];
      const u = way(a, from, w, ch[j]), v = -way(a, s, w, ch[j]); // forward along the links from..s, back along s..to
      const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
      for (let c = 0; c < D; c++) { if (c & B) continue; const c1 = c | B;
        const f0r = re[pf * D + c], f0i = im[pf * D + c], f1r = re[pf * D + c1], f1i = im[pf * D + c1];
        const b0r = re[pt * D + c], b0i = im[pt * D + c], b1r = re[pt * D + c1], b1i = im[pt * D + c1];
        // sigma_a on (0, 1): x: (1, 0); y: (-i 1, i 0); z: (0, -1)
        let g0r, g0i, g1r, g1i, h0r, h0i, h1r, h1i;
        if (a === 0) { g0r = f1r; g0i = f1i; g1r = f0r; g1i = f0i; h0r = b1r; h0i = b1i; h1r = b0r; h1i = b0i; }
        else if (a === 1) { g0r = f1i; g0i = -f1r; g1r = -f0i; g1i = f0r; h0r = b1i; h0i = -b1r; h1r = -b0i; h1i = b0r; }
        else { g0r = f0r; g0i = f0i; g1r = -f1r; g1i = -f1i; h0r = b0r; h0i = b0i; h1r = -b1r; h1i = -b1i; }
        const p0r = (f0r + g0r) / 2, p0i = (f0i + g0i) / 2, p1r = (f1r + g1r) / 2, p1i = (f1i + g1i) / 2;
        const q0r = (b0r - h0r) / 2, q0i = (b0i - h0i) / 2, q1r = (b1r - h1r) / 2, q1i = (b1i - h1i) / 2;
        r[p * D + c] = cu * p0r - su * p0i + cv * q0r - sv * q0i; i[p * D + c] = cu * p0i + su * p0r + cv * q0i + sv * q0r;
        r[p * D + c1] = cu * p1r - su * p1i + cv * q1r - sv * q1i; i[p * D + c1] = cu * p1i + su * p1r + cv * q1i + sv * q1r;
      } }
    re = r; im = i; }
  // A = line (sigma_x + sigma_y + sigma_z)/sqrt 3 on walker j's spin, out of place for one place p
  const ar = new Float64Array(D), ai = new Float64Array(D), br = new Float64Array(D), bi = new Float64Array(D);
  function A(j, xr, xi, yr, yi) { const B = sb[j], k = line * R3; for (let c = 0; c < D; c++) { if (c & B) continue; const d = c | B;
    yr[c] = k * (xr[c] + xr[d] + xi[d]); yi[c] = k * (xi[c] + xi[d] - xr[d]); yr[d] = k * (xr[c] - xi[c] - xr[d]); yi[d] = k * (xi[c] + xr[c] - xi[d]); } }
  function turnOn(p, js, t) { if (t === 0) return; const c = Math.cos(t), s = Math.sin(t); // cos t - i sin t A_j1 A_j2 ... at place p
    for (let k = 0; k < D; k++) { ar[k] = re[p * D + k]; ai[k] = im[p * D + k]; }
    for (const j of js) { A(j, ar, ai, br, bi); ar.set(br); ai.set(bi); }
    for (let k = 0; k < D; k++) { const r = re[p * D + k], i = im[p * D + k]; re[p * D + k] = c * r + s * ai[k]; im[p * D + k] = c * i - s * ar[k]; } }
  function meet(h) { for (let p = 0; p < P; p++) { const s = Array.from({ length: N }, (_, j) => site(p, j));
    if (three && N === 3 && s[0] === s[1] && s[1] === s[2]) { turnOn(p, [0, 1, 2], three); continue; }
    for (let j = 0; j < N; j++) for (let k = j + 1; k < N; k++) if (s[j] === s[k]) turnOn(p, [j, k], g(j, k, h)); } }
  function reads(h) { const t = typeof theta === 'function' ? theta : () => theta; for (let p = 0; p < P; p++) for (let j = 0; j < N; j++) turnOn(p, [j], (m[j] ? -1 : 1) * t(j, h)); }
  return { N, L, V, D, P, n, get re() { return re; }, get im() { return im; }, set(r, i) { re = Float64Array.from(r); im = Float64Array.from(i); },
    hop, meet, reads, site, shift,
    beat(order = null) { BEAT.forEach(([a, w], h) => { for (let j = 0; j < N; j++) hop(j, a, w); if (order === 'reads first') { reads(h); meet(h); } else { meet(h); reads(h); } }); },
    norm() { let s = 0; for (let k = 0; k < n; k++) s += re[k] * re[k] + im[k] * im[k]; return s; } };
}
export function lcg(x0) { let x = BigInt(x0); return () => { x = (1103515245n * x + 12345n) % 2147483648n; return Number(x) / 2147483648 - 0.5; }; }
export function randomState(n, seed) { const r = lcg(seed), a = new Float64Array(n), b = new Float64Array(n); let s = 0; for (let k = 0; k < n; k++) { a[k] = r(); b[k] = r(); s += a[k] * a[k] + b[k] * b[k]; } s = 1 / Math.sqrt(s); for (let k = 0; k < n; k++) { a[k] *= s; b[k] *= s; } return [a, b]; }
