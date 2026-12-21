// JS reference of the fd_* operator, compared with the committed kernel.
import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const MASK = [0x4a52, 0x318c, 0x7fff];
// state: Float64Array(12*V): site i, comp = spin*3+copy, re/im
function shift(psi, L, axis, w, tw, inv) {
  const V = L**3, out = new Float64Array(12*V), stride = [1, L, L*L][axis];
  const c = Math.cos(tw[axis]), s = Math.sin(tw[axis]);
  for (let i = 0; i < V; i++) {
    const coord = Math.floor(i / stride) % L;
    const lo = coord < w, hi = coord + w >= L;
    const il = i - stride*w + (lo ? stride*L : 0), ih = i + stride*w - (hi ? stride*L : 0);
    // forward: plus from r-w (low wrap: e^{-i phi}), minus from r+w (high wrap: e^{+i phi})
    const ip = inv ? ih : il, im = inv ? il : ih;
    const wp = inv ? hi : lo, wm = inv ? lo : hi;
    const fp = inv ? [c, s] : [c, -s], fm = inv ? [c, -s] : [c, s];
    for (let cp = 0; cp < 3; cp++) {
      const u1 = [psi[12*ip+2*cp], psi[12*ip+2*cp+1]], d1 = [psi[12*ip+6+2*cp], psi[12*ip+6+2*cp+1]];
      const u2 = [psi[12*im+2*cp], psi[12*im+2*cp+1]], d2 = [psi[12*im+6+2*cp], psi[12*im+6+2*cp+1]];
      let plus, minus;
      if (axis === 2) { plus = u1; minus = d2; }
      else if (axis === 0) { plus = [(u1[0]+d1[0])/2, (u1[1]+d1[1])/2]; minus = [(u2[0]-d2[0])/2, (u2[1]-d2[1])/2]; }
      else { // plus=(u - i d)/2 ; minus=(u + i d)/2 ; -i d = (d_im, -d_re)
        plus = [(u1[0]+d1[1])/2, (u1[1]-d1[0])/2]; minus = [(u2[0]-d2[1])/2, (u2[1]+d2[0])/2]; }
      if (wp) plus = [plus[0]*fp[0]-plus[1]*fp[1], plus[0]*fp[1]+plus[1]*fp[0]];
      if (wm) minus = [minus[0]*fm[0]-minus[1]*fm[1], minus[0]*fm[1]+minus[1]*fm[0]];
      let u, d;
      if (axis === 2) { u = plus; d = minus; }
      else { u = [plus[0]+minus[0], plus[1]+minus[1]]; d = [plus[0]-minus[0], plus[1]-minus[1]]; if (axis === 1) d = [-d[1], d[0]]; }
      out[12*i+2*cp] = u[0]; out[12*i+2*cp+1] = u[1]; out[12*i+6+2*cp] = d[0]; out[12*i+6+2*cp+1] = d[1];
    }
  }
  return out;
}
function layer(psi, V, alpha, cross) { // a' = c a - s b ; b' = s a + c b on (up,c),(down,c or c+1)
  const c = Math.cos(alpha), s = Math.sin(alpha);
  for (let i = 0; i < V; i++) for (let k = 0; k < 3; k++) {
    const a = 12*i + 2*k, b = 12*i + 6 + 2*(cross ? (k+1)%3 : k);
    for (let r = 0; r < 2; r++) { const x = psi[a+r], y = psi[b+r]; psi[a+r] = c*x - s*y; psi[b+r] = s*x + c*y; }
  }
}
function beat(psi, L, sched, theta, q, mix, tw) {
  for (let h = 0; h < 15; h++) {
    psi = shift(psi, L, HOPS[h][0], HOPS[h][1], tw, 0);
    if ((MASK[sched] >> h) & 1) { layer(psi, L**3, theta*q, 0); layer(psi, L**3, theta*mix, 1); }
  }
  return psi;
}
function beatInv(psi, L, sched, theta, q, mix, tw) {
  for (let h = 14; h >= 0; h--) {
    if ((MASK[sched] >> h) & 1) { layer(psi, L**3, -theta*mix, 1); layer(psi, L**3, -theta*q, 0); }
    psi = shift(psi, L, HOPS[h][0], HOPS[h][1], tw, 1);
  }
  return psi;
}
let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff - 0.5; };
const view = L => new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*L**3);
let worstAll = 0;
for (const [L, sched, theta, q, mix, tw] of [
  [6, 1, Math.PI/24, -1/3, 0.25, [0,0,0]], [6, 0, Math.PI/24, -1/3, 0.25, [0.3,-0.7,1.1]], [6, 2, Math.PI/24, -1/3, 0.28, [0.015,0.015,0.015]],
  [4, 1, 0.37, 2/3, -0.9, [1.9,0.4,-2.2]], [2, 2, 1.1, 1, 0.5, [0.2,0.1,0.7]], [8, 1, Math.PI/24, -1/3, 0.28, [0.015,0.015,0.015]], [12, 0, Math.PI/24, 1, 0.5, [0,0,0]]]) {
  const V = L**3;
  if (e.fd_init(L, sched, theta, q, mix) !== 0) throw new Error('init');
  if (e.fd_set_twist(...tw) !== 0) throw new Error('twist');
  const p0 = e.fd_field_ptr();
  let ref = new Float64Array(12*V);
  for (let i = 0; i < 12*V; i++) ref[i] = rnd();
  let n = 0; for (const x of ref) n += x*x; n = Math.sqrt(n); for (let i = 0; i < ref.length; i++) ref[i] /= n;
  view(L).set(ref);
  const init = ref.slice();
  e.fd_beat(1);
  const p1 = e.fd_field_ptr();
  ref = beat(ref, L, sched, theta, q, mix, tw);
  let d1 = 0; const k1 = view(L); for (let i = 0; i < ref.length; i++) d1 = Math.max(d1, Math.abs(k1[i]-ref[i]));
  // plant: 1-based mask indexing (rs_* convention) must NOT match
  let alt = init.slice();
  for (let h = 0; h < 15; h++) { alt = shift(alt, L, HOPS[h][0], HOPS[h][1], tw, 0); if ((MASK[sched] >> (h+1)) & 1) { layer(alt, V, theta*q, 0); layer(alt, V, theta*mix, 1); } }
  let dAlt = 0; for (let i = 0; i < ref.length; i++) dAlt = Math.max(dAlt, Math.abs(k1[i]-alt[i]));
  e.fd_beat(2); ref = beat(beat(ref, L, sched, theta, q, mix, tw), L, sched, theta, q, mix, tw);
  let d3 = 0; const k3 = view(L); for (let i = 0; i < ref.length; i++) d3 = Math.max(d3, Math.abs(k3[i]-ref[i]));
  e.fd_beat_inv(1); ref = beatInv(ref, L, sched, theta, q, mix, tw);
  let d2 = 0; const k2 = view(L); for (let i = 0; i < ref.length; i++) d2 = Math.max(d2, Math.abs(k2[i]-ref[i]));
  e.fd_beat_inv(2);
  let dr = 0; const k0 = view(L); for (let i = 0; i < ref.length; i++) dr = Math.max(dr, Math.abs(k0[i]-init[i]));
  worstAll = Math.max(worstAll, d1, d2, d3);
  console.log(`L=${L} sched=${sched} theta=${theta.toFixed(4)} q=${q.toFixed(3)} mix=${mix} tw=${tw}: |kernel-ref| beat1=${d1.toExponential(2)} beat3=${d3.toExponential(2)} afterInv=${d2.toExponential(2)} roundtrip(3 fwd,3 back)=${dr.toExponential(2)} | 1-based-mask plant diff=${dAlt.toExponential(2)} | ptr ${p0.toString(16)}->${p1.toString(16)} norm2-1=${(e.fd_norm2()-1).toExponential(2)}`);
}
console.log('worst kernel-vs-reference', worstAll.toExponential(3));
