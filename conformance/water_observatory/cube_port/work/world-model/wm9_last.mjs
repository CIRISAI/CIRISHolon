// Last design checks for the world-model page. Scratch only. Reads the lead's proto.wasm; writes no file.
import { load, view, rng } from './wmlib.mjs';
const s3 = 1 / Math.sqrt(3), PI = Math.PI;
function readAll(f, eps, theta, axis = [s3, s3, s3]) {
  const n = f.length / 12, c = Math.cos(theta), s = eps * Math.sin(theta), [nx, ny, nz] = axis;
  for (let i = 0; i < n; i++) for (let cp = 0; cp < 3; cp++) {
    const u = 12 * i + 2 * cp, d = u + 6, ur = f[u], ui = f[u + 1], dr = f[d], di = f[d + 1];
    const aur = nz * ur + nx * dr + ny * di, aui = nz * ui + nx * di - ny * dr;
    const adr = nx * ur - ny * ui - nz * dr, adi = nx * ui + ny * ur - nz * di;
    f[u] = c * ur + s * aui; f[u + 1] = c * ui - s * aur; f[d] = c * dr + s * adi; f[d + 1] = c * di - s * adr;
  }
}
const inner = (x, y) => { let re = 0, im = 0; for (let i = 0; i < x.length; i += 2) { re += x[i] * y[i] + x[i + 1] * y[i + 1]; im += x[i] * y[i + 1] - x[i + 1] * y[i]; } return [re, im]; };
const n2 = (x) => inner(x, x)[0];

// ---- A. The reader let go, done right: joint = product of the readers' real records; exact only where the two branches are one ray.
async function fresh({ L, spin, keep, theta, every, label }) {
  const P = await load(), M = await load();
  for (const e of [P, M]) { e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset(); const a = 1 / Math.sqrt(L ** 3);
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { e.fd_set_cell(x, y, z, 0, 0, a * spin[0], a * spin[1]); e.fd_set_cell(x, y, z, 1, 0, a * spin[2], a * spin[3]); } }
  let joint = 1; const out = []; let worstRay = 0, refused = null;
  for (let h = 1; h <= 15; h++) {
    P.rd_hop(1); M.rd_hop(1);
    if (every === 1 || h % every === 0) { readAll(view(P), +1, theta); readAll(view(M), -1, theta); }
    let [re, im] = inner(view(P), view(M));
    if (keep !== 15 && h % keep === 0) {
      const ray = n2(view(P)) * n2(view(M)) - (re * re + im * im);       // 0 exactly when the two branches are one ray
      worstRay = Math.max(worstRay, Math.abs(ray));
      if (Math.abs(ray) > 1e-12) { refused = { h, ray }; break; }
      joint *= re; view(M).set(view(P)); re = 1;
    }
    if (h % 5 === 0) out.push((joint * re).toFixed(6));
  }
  console.log(label.padEnd(60), refused ? `REFUSED at step ${refused.h}: ray defect ${refused.ray.toFixed(6)}` : `joint record after 5, 10, 15 steps: ${out.join(' ')}   worst ray defect ${worstRay.toExponential(1)}`);
}
const nA = Math.hypot(1 + s3, s3, s3), alongA = [(1 + s3) / nA, 0, s3 / nA, s3 / nA];   // eigenvector of A = (sx+sy+sz)/sqrt3, value +1
console.log('A. uniform pattern on L = 6 half-cell sites, free travel, the read on colour\'s axis:');
await fresh({ L: 6, spin: alongA, keep: 15, theta: PI / 60, every: 1, label: ' spin along the axis, kept across the beat, pi/60 a step' });
await fresh({ L: 6, spin: alongA, keep: 5, theta: PI / 12, every: 5, label: ' spin along the axis, fresh each frame, pi/12 a frame' });
await fresh({ L: 6, spin: alongA, keep: 5, theta: PI / 60, every: 1, label: ' spin along the axis, fresh each frame, pi/60 a step' });
await fresh({ L: 6, spin: alongA, keep: 1, theta: PI / 60, every: 1, label: ' spin along the axis, fresh each step, pi/60 a step' });
await fresh({ L: 6, spin: [1, 0, 0, 0], keep: 5, theta: PI / 12, every: 5, label: ' spin up, fresh each frame, pi/12 a frame' });
console.log('   paper, Theorem 2.6: cos^3(pi/6) =', (Math.cos(PI / 6) ** 3).toFixed(6), ' cos^15(pi/30) =', (Math.cos(PI / 30) ** 15).toFixed(6));

// ---- B. The eight wells off the grid: closed form test and the kernel's echo with a boundary twist.
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const qmul = (p, q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const beatQ = (k) => { let u = [1, 0, 0, 0]; for (const [a, n] of HOPS) { const t = [Math.cos(n * k[a] / 2), 0, 0, 0]; t[a + 1] = Math.sin(n * k[a] / 2); u = qmul(t, u); } return u; };
const k0 = Math.acos(Math.sqrt((Math.sqrt(5) - 1) / 2));
console.log('B. candidate closed form: cos^2 k = (sqrt 5 - 1)/2, k =', (k0 / PI).toFixed(12) + ' pi', ' cos k =', Math.cos(k0).toFixed(12));
const eight = [[k0, k0, -k0], [k0, -k0, k0], [-k0, k0, k0], [-k0, -k0, -k0], [PI - k0, PI - k0, PI + k0], [PI - k0, PI + k0, PI - k0], [PI + k0, PI - k0, PI - k0], [PI + k0, PI + k0, PI + k0]];
let worstV = 0; for (const k of eight) { const u = beatQ(k); worstV = Math.max(worstV, Math.hypot(u[1], u[2], u[3]), Math.abs(u[0] + 1)); }
console.log('   2x2 algebra at the eight: worst |vector part| or |scalar + 1| =', worstV.toExponential(2));
{ const e = await load(), L = 24, rnd = rng(11); let worst = 0, signs = '';
  for (const k of eight) {
    const kap = k.map((v) => v / 2), nn = kap.map((v) => Math.round(v * L / (2 * PI) - 0.5)), tw = kap.map((v, i) => v * L - 2 * PI * nn[i]);
    e.fd_init(L, 1, 0, -1 / 3, 0.25); e.fd_set_twist(tw[0], tw[1], tw[2]); e.rd_phase_reset();
    const f = view(e), chi = [rnd(), rnd(), rnd(), rnd()];
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const ph = kap[0] * x + kap[1] * y + kap[2] * z, cs = Math.cos(ph), sn = Math.sin(ph), o = 12 * (x + L * (y + L * z));
      for (let s = 0; s < 2; s++) { f[o + 6 * s] = chi[2 * s] * cs - chi[2 * s + 1] * sn; f[o + 6 * s + 1] = chi[2 * s] * sn + chi[2 * s + 1] * cs; } }
    const start = Float64Array.from(f); e.rd_hop(15); const [re, im] = inner(start, view(e)), w = n2(start);
    worst = Math.max(worst, Math.abs(Math.abs(re / w) - 1), Math.abs(im / w)); signs += re > 0 ? '+' : '-';
    if (k === eight[0]) console.log('   first of the eight: twist (rad) =', tw.map((v) => v.toFixed(6)).join(' '), ' mode n =', nn.join(','), ' echo =', (re / w).toFixed(12), (im / w).toExponential(2));
  }
  console.log('   kernel, L = 24, one beat, twisted box, the eight wells off the grid: signs', signs, ' worst | |echo| - 1 | or imaginary part', worst.toExponential(2)); }

// ---- C. Proposition 1.4 on the kernel: two unit steps along a direction are the double step, compared byte for byte.
async function hopAt(index, field, L, tw) { const e = await load(); e.fd_init(L, 1, 0, -1 / 3, 0.25); e.fd_set_twist(...tw); e.rd_phase_reset(); if (index) e.rd_hop(index); view(e).set(field); e.rd_hop(1); return Float64Array.from(view(e)); }
{ const L = 12, tw = [0.3, -0.7, 1.1], rnd = rng(3), phi = Float64Array.from({ length: 12 * L ** 3 }, () => rnd());
  const bytes = (a, b) => { const x = new Uint8Array(a.buffer), y = new Uint8Array(b.buffer); let d = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) d++; return d; };
  const maxabs = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
  for (const [name, unit, dbl] of [['x', 0, 7], ['y', 1, 12], ['z', 6, 2]]) {
    const two = await hopAt(unit, await hopAt(unit, phi, L, tw), L, tw), one = await hopAt(dbl, phi, L, tw);
    console.log(`C. axis ${name}: unit step (beat place ${unit}) twice against the double step (beat place ${dbl}): differing bytes ${bytes(two, one)}, largest difference ${maxabs(two, one).toExponential(2)}`);
  } }

// ---- D. The walk's mirror on a twisted box: the conjugation sends the twist to its negative.
{ const L = 6, th = PI / 12, tw = [0.3, -0.7, 1.1], rnd = rng(77), n = 12 * L ** 3;
  const Yc = (src) => { const out = new Float64Array(src.length); for (let i = 0; i < src.length / 12; i++) for (let cp = 0; cp < 3; cp++) { const u = 12 * i + 2 * cp, d = u + 6; out[u] = src[d]; out[u + 1] = -src[d + 1]; out[d] = -src[u]; out[d + 1] = src[u + 1]; } return out; };
  const diff = (a, b) => { let s = 0, q = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - b[i]) ** 2; q += b[i] ** 2; } return Math.sqrt(s / q); };
  const inst = async (phase, t) => { const e = await load(); e.fd_init(L, 1, 0, -1 / 3, 0.25); e.fd_set_twist(...t); e.rd_phase_reset(); if (phase) e.rd_hop(phase); return e; };
  const p0 = Float64Array.from({ length: n }, () => rnd()), m0 = Float64Array.from({ length: n }, () => rnd());
  const Pa = await inst(0, tw), Ma = await inst(0, tw); view(Pa).set(p0); view(Ma).set(m0);
  readAll(view(Pa), +1, th); readAll(view(Ma), -1, th); Pa.rd_hop(5); Ma.rd_hop(5);
  for (const [name, t2] of [['twist negated', tw.map((v) => -v)], ['twist left as it was (plant)', tw]]) {
    const Pb = await inst(5, t2), Mb = await inst(5, t2); view(Pb).set(Yc(m0).map((v) => -v)); view(Mb).set(Yc(p0).map((v) => -v));
    readAll(view(Pb), +1, -th); readAll(view(Mb), -1, -th); Pb.rd_hop_inv(5); Mb.rd_hop_inv(5);
    console.log(`D. mirror on a twisted box (${tw.join(', ')}), ${name}: |Theta (RT)^-1 Theta^-1 psi - T R psi| = ${Math.max(diff(Yc(view(Mb)), view(Pa)), diff(Yc(view(Pb)), view(Ma))).toExponential(2)}`);
  } }

// ---- E. The tier rail: a tier-j cell is 3^j cells, a tier-j frame is 3^j frames.
{ const lP = 1.616255e-35, c = 299792458, cellLP = 4 * Math.sqrt(Math.log(2)) / 3, cell = cellLP * lP, frame = cell / c;
  console.log('E. cell =', cellLP.toFixed(6), 'Planck lengths =', cell.toExponential(4), 'm; frame =', frame.toExponential(4), 's (Planck length 1.616255e-35 m and c = 299792458 m/s are not printed in the paper)');
  for (const j of [0, 1, 2, 3, 4, 8, 16, 32, 64, 96, 126, 127, 128]) console.log(`   tier ${String(j).padStart(3)}: ${(3 ** j).toExponential(3)} cells  ${(cell * 3 ** j).toExponential(3)} m  ${(frame * 3 ** j).toExponential(3)} s  beat ${(3 * frame * 3 ** j).toExponential(3)} s`);
  const N = 9.243e60; console.log('   log3 N =', (Math.log(N) / Math.log(3)).toFixed(3), ' with N = 9.243e60 cells (OBJECT.md:73); 3^127 =', (3 ** 127).toExponential(3), ' 3^128 =', (3 ** 128).toExponential(3)); }
