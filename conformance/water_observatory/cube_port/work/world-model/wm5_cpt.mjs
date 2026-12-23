// Station V prototype: the walk's CPT map on two branch fields (psi_plus, psi_minus) of the proto kernel.
// Theta: (psi_plus, psi_minus) -> (Y conj psi_minus, Y conj psi_plus), Y (u, d) = (d, -u) on the spin, at every site and copy.
// Claim to check (Theorem 2.9 as WalkCPT.lean states it): Theta (R T)^-1 Theta^-1 = T R, T one frame of travel, R the dilated read.
import { load, view, rng } from './wmlib.mjs';
const s3 = 1 / Math.sqrt(3);
function readAll(f, eps, theta, axis = [s3, s3, s3]) {
  const n = f.length / 12, c = Math.cos(theta), s = eps * Math.sin(theta), [nx, ny, nz] = axis;
  for (let i = 0; i < n; i++) for (let cp = 0; cp < 3; cp++) {
    const u = 12 * i + 2 * cp, d = u + 6, ur = f[u], ui = f[u + 1], dr = f[d], di = f[d + 1];
    // A psi, A = nx sx + ny sy + nz sz:  up' = nz u + (nx - i ny) d ; dn' = (nx + i ny) u - nz d
    const aur = nz * ur + nx * dr + ny * di, aui = nz * ui + nx * di - ny * dr;
    const adr = nx * ur - ny * ui - nz * dr, adi = nx * ui + ny * ur - nz * di;
    f[u] = c * ur + s * aui; f[u + 1] = c * ui - s * aur; f[d] = c * dr + s * adi; f[d + 1] = c * di - s * adr;
  }
}
function Yconj(src) { const out = new Float64Array(src.length); const n = src.length / 12;
  for (let i = 0; i < n; i++) for (let cp = 0; cp < 3; cp++) { const u = 12 * i + 2 * cp, d = u + 6;
    out[u] = src[d]; out[u + 1] = -src[d + 1]; out[d] = -src[u]; out[d + 1] = src[u + 1]; } return out; }
const theta = (P, M) => [Yconj(M), Yconj(P)];
const diff = (a, b) => { let s = 0, n = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - b[i]) ** 2; n += b[i] ** 2; } return Math.sqrt(s / n); };
async function inst(L, phase) { const e = await load(); e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset(); if (phase) e.rd_hop(phase); return e; }
for (const [L, th, axisName, axis] of [[6, Math.PI / 12, 'colour (1,1,1)/sqrt3', [s3, s3, s3]], [12, Math.PI / 12, 'colour', [s3, s3, s3]], [6, 0.37, 'x', [1, 0, 0]], [6, 0.37, 'y', [0, 1, 0]], [6, Math.PI / 12, '(0.36,0.48,0.8)', [0.36, 0.48, 0.8]]]) {
  const rnd = rng(99 + L), n = 12 * L ** 3;
  const p0 = Float64Array.from({ length: n }, () => rnd()), m0 = Float64Array.from({ length: n }, () => rnd());
  // A: read first, then the frame's travel
  const Pa = await inst(L, 0), Ma = await inst(L, 0); view(Pa).set(p0); view(Ma).set(m0);
  readAll(view(Pa), +1, th, axis); readAll(view(Ma), -1, th, axis); Pa.rd_hop(5); Ma.rd_hop(5);
  // B: Theta (R T)^-1 Theta^-1; Theta^-1 = -Theta
  const [q0, r0] = theta(p0, m0).map((f) => f.map((v) => -v));
  const Pb = await inst(L, 5), Mb = await inst(L, 5); view(Pb).set(q0); view(Mb).set(r0);
  readAll(view(Pb), +1, -th, axis); readAll(view(Mb), -1, -th, axis); Pb.rd_hop_inv(5); Mb.rd_hop_inv(5);
  const [pb, mb] = theta(view(Pb), view(Mb));
  // C: the plain frame (travel then read), for scale: how far "read first" is from "travel first"
  const Pc = await inst(L, 0), Mc = await inst(L, 0); view(Pc).set(p0); view(Mc).set(m0);
  Pc.rd_hop(5); Mc.rd_hop(5); readAll(view(Pc), +1, th, axis); readAll(view(Mc), -1, th, axis);
  // D: Theta without the swap of the two branches (the spin-only map): must fail on colour's axis
  const Pd = await inst(L, 5), Md = await inst(L, 5); view(Pd).set(Yconj(p0).map((v) => -v)); view(Md).set(Yconj(m0).map((v) => -v));
  readAll(view(Pd), +1, -th, axis); readAll(view(Md), -1, -th, axis); Pd.rd_hop_inv(5); Md.rd_hop_inv(5);
  console.log(`L=${L} theta=${th.toFixed(4)} axis ${axisName}: |Theta (RT)^-1 Theta^-1 psi - T R psi| = ${Math.max(diff(pb, view(Pa)), diff(mb, view(Ma))).toExponential(2)}` +
    `   travel-first against read-first: ${Math.max(diff(view(Pc), view(Pa)), diff(view(Mc), view(Ma))).toExponential(3)}` +
    `   spin-only map (no branch swap): ${Math.max(diff(Yconj(view(Pd)), view(Pa)), diff(Yconj(view(Md)), view(Ma))).toExponential(3)}`);
}
