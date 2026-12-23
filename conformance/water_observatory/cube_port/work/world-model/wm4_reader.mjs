// Station IV prototype. The reader as two branch fields psi_plus, psi_minus (two instances of the proto kernel, free walk).
// The read exp(-i eps theta A), A = (sx+sy+sz)/sqrt 3, is applied by this script at every site after (or before) each hop:
// the kernel tier is to do this itself; here it is host arithmetic for a prototype of the scene's numbers only.
import { load, view } from './wmlib.mjs';
const s3 = 1 / Math.sqrt(3);
function readAll(e, eps, theta) {       // psi <- (cos t - i eps sin t A) psi at every site and copy; spin components (up, down)
  const f = view(e), n = f.length / 12, c = Math.cos(theta), s = eps * Math.sin(theta) * s3;
  for (let i = 0; i < n; i++) for (let cp = 0; cp < 3; cp++) {
    const u = 12 * i + 2 * cp, d = u + 6;
    const ur = f[u], ui = f[u + 1], dr = f[d], di = f[d + 1];
    // A = s3 [[1, 1-i],[1+i, -1]];  -i s A psi
    const aur = ur + dr + di, aui = ui + di - dr;          // (A psi)_up * sqrt3 = u + (1-i) d
    const adr = ur - ui - dr, adi = ui + ur - di;          // (A psi)_dn * sqrt3 = (1+i) u - d
    f[u] = c * ur + s * aui; f[u + 1] = c * ui - s * aur;
    f[d] = c * dr + s * adi; f[d + 1] = c * di - s * adr;
  }
}
const overlap = (a, b) => { const x = view(a), y = view(b); let re = 0, im = 0; for (let i = 0; i < x.length; i += 2) { re += x[i] * y[i] + x[i + 1] * y[i + 1]; im += x[i] * y[i + 1] - x[i + 1] * y[i]; } return [re, im]; };
async function run({ L, seed, keep, order, theta, every, label }) {
  const P = await load(), M = await load();
  for (const e of [P, M]) { e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset(); seed(e, L); }
  let joint = [1, 0]; const out = [];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  for (let h = 1; h <= 15; h++) {
    const due = every === 1 || h % every === 0;                       // read after every step, or once a frame (after its fifth step)
    if (order === 'read-then-travel' && (every === 1 || (h - 1) % every === 0)) { readAll(P, +1, theta); readAll(M, -1, theta); }
    P.rd_hop(1); M.rd_hop(1);
    if (order === 'travel-then-read' && due) { readAll(P, +1, theta); readAll(M, -1, theta); }
    let rec = overlap(P, M);
    if (keep !== 'kept' && h % keep === 0) {                           // let the reader go: only exact here where the two branches are one ray
      joint = mul(joint, rec); view(M).set(view(P)); rec = [1, 0];
    }
    if (h % 5 === 0) out.push(mul(joint, rec).map((v) => v.toFixed(6)).join(' '));
  }
  console.log(label.padEnd(74), '| record after 5, 10, 15 steps (re im):', out.join(' | '));
  return { P, M };
}
const uniform = (e, L) => { const a = 1 / Math.sqrt(L ** 3); for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) e.fd_set_cell(x, y, z, 0, 0, a, 0); };
const oneSite = (e, L) => e.fd_set_cell(L / 2, L / 2, L / 2, 0, 0, 1, 0);
console.log('uniform pattern (the travel does not turn it), L = 6 half-cell sites, spin up, copy 0:');
await run({ L: 6, seed: uniform, keep: 'kept', order: 'travel-then-read', theta: Math.PI / 60, every: 1, label: ' kept across the beat, pi/60 after every step' });
await run({ L: 6, seed: uniform, keep: 'kept', order: 'travel-then-read', theta: Math.PI / 12, every: 5, label: ' kept across the beat, pi/12 once a frame' });
await run({ L: 6, seed: uniform, keep: 5, order: 'travel-then-read', theta: Math.PI / 12, every: 5, label: ' fresh each frame, pi/12 once a frame' });
await run({ L: 6, seed: uniform, keep: 1, order: 'travel-then-read', theta: Math.PI / 60, every: 1, label: ' fresh each step, pi/60 after every step' });
await run({ L: 6, seed: uniform, keep: 'kept', order: 'read-then-travel', theta: Math.PI / 60, every: 1, label: ' kept, pi/60, read then travel' });
console.log('one site lit at a corner, L = 24 half-cell sites, spin up, copy 0:');
const { P, M } = await run({ L: 24, seed: oneSite, keep: 'kept', order: 'travel-then-read', theta: Math.PI / 60, every: 1, label: ' kept across the beat, pi/60 after every step, travel then read' });
{ // second moments of the retained view (|psi+|^2 + |psi-|^2)/2 in cells^2 (a cell is two sites)
  const L = 24, c0 = 12, m = [0, 0, 0]; let n = 0;
  for (const e of [P, M]) { const f = view(e);
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { let r = 0; const o = 12 * (x + L * (y + L * z)); for (let k = 0; k < 12; k++) r += f[o + k] ** 2; r /= 2; n += r; m[0] += r * (x - c0) ** 2 / 4; m[1] += r * (y - c0) ** 2 / 4; m[2] += r * (z - c0) ** 2 / 4; } }
  console.log(' retained view after one beat: <x^2> <y^2> <z^2> (cells^2) =', m.map((v) => v.toFixed(6)).join(' '), ' norm', n.toFixed(12)); }
await run({ L: 24, seed: oneSite, keep: 'kept', order: 'read-then-travel', theta: Math.PI / 60, every: 1, label: ' kept across the beat, pi/60, read then travel' });
await run({ L: 24, seed: oneSite, keep: 'kept', order: 'travel-then-read', theta: Math.PI / 12, every: 5, label: ' kept across the beat, pi/12 once a frame, travel then read' });
