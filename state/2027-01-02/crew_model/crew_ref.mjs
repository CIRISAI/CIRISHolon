// A reference of the two operations of the certified kernel that the crew's walk uses, nw_shift and nw_collide, in plain
// doubles, every product and sum in the order of src_contact_simd/walkers.wat and contact.wat. It reads the same tables.
// Nothing of the WebAssembly is called. A Rust referee is this, line for line.
import { BEAT } from './crew.mjs';
// cmul(a, b): a * b.re + times_i(a) * b.im, times_i(a) = (a.im * -1, a.re * 1)
const re = (ar, ai, br, bi) => ar * br + (ai * -1) * bi, im = (ar, ai, br, bi) => ai * br + (ar * 1) * bi;
export function shift(S, D, { count, lanes, stride, side, axis, lo, hi, inv, bit, rel, V }) { const fm = inv ? [1, -0] : [1, -0]; // phase = (1, 0), conj(phase) = (1, 0 * -1)
  for (let i = 0; i < count; i++) { let p = i, m = i; const coord = Math.floor(i / stride) % side;
    if (rel) { let s = stride; for (let r = 1; r < rel; r++) { const c = Math.floor(i / s) % side; p += s * (lo - (c + lo >= side ? side : 0)); m -= s * (hi - (c < hi ? side : 0)); s *= V; } }
    else { p = i - stride * lo + (coord < lo ? stride * side : 0); m = i + stride * hi - (coord + hi >= side ? stride * side : 0); }
    if (inv) [p, m] = [m, p];
    for (let k = 0; k < lanes; k++) { if (k & bit) continue; const P = 2 * (p * lanes + k), M = 2 * (m * lanes + k), O = 2 * (i * lanes + k), d = 2 * bit;
      let ur = S[P], ui = S[P + 1], vr = S[M + d], vi = S[M + d + 1];
      if (axis === 2) { D[O] = re(ur, ui, 1, 0); D[O + 1] = im(ur, ui, 1, 0); D[O + d] = re(vr, vi, fm[0], fm[1]); D[O + d + 1] = im(vr, vi, fm[0], fm[1]); continue; }
      let br = S[P + d], bi = S[P + d + 1]; const cr = S[M], ci = S[M + 1];
      if (axis === 1) { [br, bi] = [-(bi * -1), -(br * 1)]; [vr, vi] = [-(vi * -1), -(vr * 1)]; }
      const xr = (ur + br) * 0.5, xi = (ui + bi) * 0.5, yr = (cr - vr) * 0.5, yi = (ci - vi) * 0.5;
      ur = re(xr, xi, 1, 0); ui = im(xr, xi, 1, 0); vr = re(yr, yi, fm[0], fm[1]); vi = im(yr, yi, fm[0], fm[1]);
      D[O] = ur + vr; D[O + 1] = ui + vi; br = ur - vr; bi = ui - vi; if (axis === 1) [br, bi] = [bi * -1, br * 1]; D[O + d] = br; D[O + d + 1] = bi; } } }
export function collide(S, { count, lanes, groups, table, words, f }) { const T = new Float64Array(2 * lanes);
  for (let i = 0; i < count; i++) { let set = words[groups / 4 + i]; const base = 2 * i * lanes;
    while (set) { let p = words[table / 4 + (set & 255)]; const row = words[p / 4]; p += 16;
      for (let k = 0; k < lanes; k++) { let sr = 0, si = 0; for (const end = p + row; p < end; p += 32) { const o = base + words[p / 4] / 8, ar = S[o], ai = S[o + 1], br = f[p / 8 + 2], bi = f[p / 8 + 3]; sr = sr + re(ar, ai, br, bi); si = si + im(ar, ai, br, bi); } T[2 * k] = sr; T[2 * k + 1] = si; }
      for (let k = 0; k < 2 * lanes; k++) S[base + k] = T[k]; set >>>= 8; } } }
// every operation of a plan, one at a time, the kernel and the reference side by side: doubles that differ in any bit
export async function compare(K, inv = false) { const words = new Uint32Array(K.memory.buffer), f = new Float64Array(K.memory.buffer), n = K.size / 8, view = (at) => new Float64Array(K.memory.buffer, at, n), bits = (a) => new BigUint64Array(a.buffer, a.byteOffset, a.length);
  let ops = 0, bad = 0; const par = [0, 0, 0]; for (let s = 0; s < 15; s++) for (const op of K.step(inv ? 14 - s : s, inv, par)) { const [kind, src, ...a] = op; let mine;
    if (kind === 's') { const [dst, stride, side, axis, lo, hi, iv, bytes, spin, rel] = a; mine = new Float64Array(n); shift(view(src), mine, { count: K.count, lanes: K.lanes, stride, side, axis, lo, hi, inv: iv, bit: spin / 16, rel, V: K.V }); await K.exec([op]); const u = bits(view(dst)), v = bits(mine); for (let k = 0; k < n; k++) if (u[k] !== v[k]) bad++; }
    else { const [, groups, table] = a; mine = view(src).slice(); collide(mine, { count: K.count, lanes: K.lanes, groups, table, words, f }); await K.exec([op]); const u = bits(view(src)), v = bits(mine); for (let k = 0; k < n; k++) if (u[k] !== v[k]) bad++; } ops++; }
  return { ops, bad, doubles: ops * n }; }
