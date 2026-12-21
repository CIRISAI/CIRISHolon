// field_reader.mjs -- second instrument, in position space: the field walk with a kept two-state reader record.
// Definition 1.3 on a periodic box of L half-cells a side (L = 28: nothing wraps within two beats), spin in C^2,
// U_a = (1 + sigma_a)/2 rides forward, D_a = (1 - sigma_a)/2 rides back. The read exp(-i theta A (x) sigma_x) is
// diagonal on the reader's sigma_x = eps = +1, -1: the state "field x reader" is two fields psi_+ and psi_-, and the
// read is the turn exp(-i eps theta A) of the spin at every site. Reader started in |0> = (|+> + |->)/sqrt 2:
//   retained view (reader traced)  rho = (|psi_+><psi_+| + |psi_-><psi_-|) / 2 ;
//   the reader's record            <sigma_z> = Re <psi_+|psi_->,  <sigma_y> = Im <psi_+|psi_->  (overlap of the two fields).
import { HOPS, R3 } from './rw_lib.mjs';
const L = 28, V = L * L * L, mid = 14;
const idx = (x, y, z) => 4 * (x + L * (y + L * z));
function hop(f, a, n) {
  const g = new Float64Array(f.length), h = Math.SQRT1_2;
  const sh = [0, 0, 0];
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const i = idx(x, y, z); const ur = f[i], ui = f[i + 1], dr = f[i + 2], di = f[i + 3];
    // components along sigma_a = +1 (cp) and -1 (cm)
    let pr, pi, mr, mi;
    if (a === 2) { pr = ur; pi = ui; mr = dr; mi = di; }
    else if (a === 0) { pr = h * (ur + dr); pi = h * (ui + di); mr = h * (ur - dr); mi = h * (ui - di); }
    else { pr = h * (ur + di); pi = h * (ui - dr); mr = h * (ur - di); mi = h * (ui + dr); } // c+- = (u -+ i d)/sqrt2
    sh[0] = x; sh[1] = y; sh[2] = z;
    const c = [x, y, z]; c[a] = (c[a] + n) % L; const ip = idx(c[0], c[1], c[2]);
    const e = [x, y, z]; e[a] = (e[a] - n + L) % L; const im = idx(e[0], e[1], e[2]);
    if (a === 2) { g[ip] += pr; g[ip + 1] += pi; g[im + 2] += mr; g[im + 3] += mi; }
    else if (a === 0) { g[ip] += h * pr; g[ip + 1] += h * pi; g[ip + 2] += h * pr; g[ip + 3] += h * pi; g[im] += h * mr; g[im + 1] += h * mi; g[im + 2] -= h * mr; g[im + 3] -= h * mi; }
    else { // |+y> = (1, i)/sqrt2, |-y> = (1, -i)/sqrt2
      g[ip] += h * pr; g[ip + 1] += h * pi; g[ip + 2] += -h * pi; g[ip + 3] += h * pr;
      g[im] += h * mr; g[im + 1] += h * mi; g[im + 2] += h * mi; g[im + 3] += -h * mr;
    }
  }
  return g;
}
function turn(f, ang) { // exp(-i ang A) at every site, A = (sx + sy + sz)/sqrt 3
  const c = Math.cos(ang), s = Math.sin(ang) * R3;
  for (let i = 0; i < f.length; i += 4) {
    const ur = f[i], ui = f[i + 1], dr = f[i + 2], di = f[i + 3];
    // A u-row: u + (1 - i) d ; A d-row: (1 + i) u - d   (times 1/sqrt3) ; then -i s (..)
    const aur = ur + dr + di, aui = ui + di - dr, adr = ur - ui - dr, adi = ui + ur - di;
    f[i] = c * ur + s * aui; f[i + 1] = c * ui - s * aur; f[i + 2] = c * dr + s * adi; f[i + 3] = c * di - s * adr;
  }
  return f;
}
function beat(f, eps, theta) { for (const [a, n] of HOPS) { f = hop(f, a, n); turn(f, eps * theta); } return f; }
function mom(f) { const m = [0, 0, 0, 0]; for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = idx(x, y, z); const w = f[i] * f[i] + f[i + 1] * f[i + 1] + f[i + 2] * f[i + 2] + f[i + 3] * f[i + 3]; m[0] += w; m[1] += w * ((x - mid) / 2) ** 2; m[2] += w * ((y - mid) / 2) ** 2; m[3] += w * ((z - mid) / 2) ** 2; } return m; }
const ovl = (f, g) => { let r = 0, i2 = 0; for (let i = 0; i < f.length; i += 2) { r += f[i] * g[i] + f[i + 1] * g[i + 1]; i2 += f[i] * g[i + 1] - f[i + 1] * g[i]; } return [r, i2]; };
const theta = Math.PI / 60;
const t0 = Date.now();
const acc1 = [0, 0, 0, 0], acc2 = [0, 0, 0, 0]; const rec = [];
for (const spin of [0, 1]) {
  const f0 = new Float64Array(4 * V); f0[idx(mid, mid, mid) + 2 * spin] = 1;
  const b1 = [1, -1].map((e) => beat(f0, e, theta));
  for (const f of b1) { const m = mom(f); for (let i = 0; i < 4; i++) acc1[i] += m[i] / 4; }
  rec.push(ovl(b1[0], b1[1]));
  for (const f of b1) for (const e of [1, -1]) { const m = mom(beat(f, e, theta)); for (let i = 0; i < 4; i++) acc2[i] += m[i] / 8; }
}
console.log(`field x reader on a ${L}^3 half-cell box, engine's reader (kept across the beat, pi/60 after every step), one walker from one corner site, spin mixed  [${((Date.now() - t0) / 1000).toFixed(1)} s]`);
console.log(`beat 1: norm ${acc1[0].toFixed(12)}  <x^2> <y^2> <z^2> = ${acc1.slice(1).map((v) => v.toFixed(6)).join(' ')}   (2 fields per start spin)`);
console.log(`beat 2: norm ${acc2[0].toFixed(12)}  <x^2> <y^2> <z^2> = ${acc2.slice(1).map((v) => v.toFixed(6)).join(' ')}   (4 fields per start spin: a new reader for the second beat)`);
console.log(`the reader's record after beat 1, overlap <psi_+|psi_-> of the two fields: spin up ${rec[0].map((v) => v.toFixed(6)).join(' + i ')}; spin down ${rec[1].map((v) => v.toFixed(6)).join(' + i ')}`);
console.log(`memory: one field ${(4 * V * 8 / 1024).toFixed(0)} kB (2 complex per site); kept across one beat 2 fields; exact after t beats with a new reader each beat 2^t fields`);
