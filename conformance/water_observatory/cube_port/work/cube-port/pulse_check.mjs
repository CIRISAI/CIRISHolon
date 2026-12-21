// scratch: the kicked shear mode on the free walk against its closed form, at every hop.
// regime: proto.wasm, fd_init(L, 1, 0, -1/3, 0), no twist; uniform state polarised along +b, norm 1;
// pulse exp(i phi sigma_a), phi = s cos(2 pi x_b / L); read J_c(q) = sum_x psi^dag sigma_c psi cos(2 pi x_b / L).
import { readFileSync } from 'node:fs';
const bytes = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm');
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const J1 = (x) => { let s = 0, t = x / 2; for (let k = 0; k < 40; k++) { s += t; t *= -(x * x / 4) / ((k + 1) * (k + 2)); } return s; };
const SP = [[[Math.SQRT1_2, 0], [Math.SQRT1_2, 0]], [[Math.SQRT1_2, 0], [0, Math.SQRT1_2]], [[1, 0], [0, 0]]]; // +x, +y, +z spinors (u, d)
const eps = (a, b, c) => (a === b || b === c || a === c) ? 0 : ((b - a + 3) % 3 === 1 ? 1 : -1);
async function run(L, a, b, s, hops) {
  const { instance } = await WebAssembly.instantiate(bytes, {}); const e = instance.exports;
  e.fd_init(L, 1, 0, -1 / 3, 0); e.rd_phase_reset();
  const V = L ** 3, f = () => new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * V);
  const c = 3 - a - b, [u, d] = SP[b], amp = 1 / Math.sqrt(V);
  const xb = (i) => [i % L, Math.floor(i / L) % L, Math.floor(i / (L * L))][b];
  { const F = f(); F.fill(0); for (let i = 0; i < V; i++) { const phi = s * Math.cos(2 * Math.PI * xb(i) / L), C = Math.cos(phi), S = Math.sin(phi);
      // exp(i phi sigma_a) (u, d)
      let ur, ui, dr, di; const [u0r, u0i] = u, [d0r, d0i] = d;
      if (a === 0) { ur = C * u0r - S * d0i; ui = C * u0i + S * d0r; dr = C * d0r - S * u0i; di = C * d0i + S * u0r; }
      else if (a === 1) { ur = C * u0r + S * d0r; ui = C * u0i + S * d0i; dr = C * d0r - S * u0r; di = C * d0i - S * u0i; }
      else { ur = C * u0r - S * u0i; ui = C * u0i + S * u0r; dr = C * d0r + S * d0i; di = C * d0i - S * d0r; }
      const o = 12 * i; F[o] = amp * ur; F[o + 1] = amp * ui; F[o + 6] = amp * dr; F[o + 7] = amp * di; } }
  const mode = () => { const F = f(); let J = [0, 0, 0]; for (let i = 0; i < V; i++) { const o = 12 * i, w = Math.cos(2 * Math.PI * xb(i) / L);
      for (let k = 0; k < 3; k++) { const ur = F[o + 2 * k], ui = F[o + 2 * k + 1], dr = F[o + 6 + 2 * k], di = F[o + 7 + 2 * k];
        J[0] += w * 2 * (ur * dr + ui * di); J[1] += w * 2 * (ur * di - ui * dr); J[2] += w * (ur * ur + ui * ui - dr * dr - di * di); } } return J; };
  let worst = 0, dsum = 0, first = mode()[c], other = 0;
  for (let h = 0; h <= hops; h++) { const J = mode(), want = -eps(a, b, c) * J1(2 * s * Math.cos(2 * Math.PI * dsum / L));
    worst = Math.max(worst, Math.abs(J[c] - want)); other = Math.max(other, Math.abs(J[a]), Math.abs(J[b]));
    if (h < hops) { e.rd_hop(1); const [ax, w] = HOPS[h % 15]; if (ax === b) dsum += w; } }
  return { first, worst, other, norm: e.fd_norm2() };
}
for (const [L, a, b, s, hops] of [[18, 0, 1, 0.4, 45], [18, 0, 1, 0.2, 45], [24, 0, 1, 0.4, 60], [18, 1, 2, 0.4, 45], [18, 2, 0, 0.4, 45], [18, 1, 0, 0.4, 45], [18, 2, 1, 0.3, 45], [18, 0, 2, 0.3, 45], [6, 0, 1, 0.4, 15]]) {
  const r = await run(L, a, b, s, hops);
  console.log(`L ${L} pulse about ${'xyz'[a]} wave along ${'xyz'[b]} s ${s} hops ${hops}: J_${'xyz'[3 - a - b]}(q) at hop 0 = ${r.first.toFixed(12)}  worst |run - closed form| over every hop = ${r.worst.toExponential(2)}  worst other component = ${r.other.toExponential(2)}  norm ${r.norm}  bar 12 L^3 2^-53 = ${(12 * L ** 3 * 2 ** -53).toExponential(2)}`);
}
