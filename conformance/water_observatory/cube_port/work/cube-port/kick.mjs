// cube-port exploration (scratch): what a transverse link pulse and a 27-to-1 reduce show on the
// free one-body field of the prototype reader (proto.wasm = relational SIMD + rd_hop).
// usage: node kick.mjs
import { readFileSync } from 'node:fs';
const PROTO = '/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm';
const r = (await WebAssembly.instantiate(readFileSync(PROTO), {})).instance.exports;
const out = (...a) => console.log(...a);
const field = () => new Float64Array(r.memory.buffer, r.fd_field_ptr(), 12 * r.fd_volume());
const UP_Z = [1, 0, 0, 0], UP_Y = [Math.SQRT1_2, 0, 0, Math.SQRT1_2], UP_X = [Math.SQRT1_2, 0, Math.SQRT1_2, 0];

function start(L, kind, spinor, sigma) {
  r.fd_init(L, 1, 0, -1 / 3, 0); r.rd_phase_reset(); const f = field(); let n = 0;
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    let a = 1;
    if (kind === 'gauss') { const d = (u) => { let t = u + 0.5 - L / 2; return t; }; a = Math.exp(-(d(x) ** 2 + d(y) ** 2 + d(z) ** 2) / (4 * sigma * sigma)); }
    if (kind === 'site') a = (x === L / 2 && y === L / 2 && z === L / 2) ? 1 : 0;
    const i = 12 * (x + L * (y + L * z));
    f[i] = a * spinor[0]; f[i + 1] = a * spinor[1]; f[i + 6] = a * spinor[2]; f[i + 7] = a * spinor[3];
    n += a * a;
  }
  const s = 1 / Math.sqrt(n); for (let i = 0; i < f.length; i++) f[i] *= s;
}
// the pulse: every site's spinor (each copy) times exp(i phi sigma_a), phi = s cos(2 pi m x_b / L)
function pulse(L, a, b, s, m = 1) {
  const f = field();
  for (let i = 0; i < L ** 3; i++) {
    const xb = [i % L, Math.floor(i / L) % L, Math.floor(i / (L * L))][b];
    const phi = s * Math.cos(2 * Math.PI * m * xb / L), c = Math.cos(phi), sn = Math.sin(phi);
    for (let k = 0; k < 3; k++) {
      const o = 12 * i + 2 * k; const ur = f[o], ui = f[o + 1], dr = f[o + 6], di = f[o + 7];
      if (a === 0) { f[o] = c * ur - sn * di; f[o + 1] = c * ui + sn * dr; f[o + 6] = c * dr - sn * ui; f[o + 7] = c * di + sn * ur; }
      if (a === 1) { f[o] = c * ur + sn * dr; f[o + 1] = c * ui + sn * di; f[o + 6] = c * dr - sn * ur; f[o + 7] = c * di - sn * ui; }
      if (a === 2) { f[o] = c * ur - sn * ui; f[o + 1] = c * ui + sn * ur; f[o + 6] = c * dr + sn * di; f[o + 7] = c * di - sn * dr; }
    }
  }
}
// modes at wave vector 2 pi m / L along b: density and the three spin (velocity) currents, cos part
function modes(L, b, m = 1) {
  const f = field(); const J = [0, 0, 0]; let rho = 0, norm = 0;
  for (let i = 0; i < L ** 3; i++) {
    const xb = [i % L, Math.floor(i / L) % L, Math.floor(i / (L * L))][b]; const w = Math.cos(2 * Math.PI * m * xb / L);
    for (let k = 0; k < 3; k++) {
      const o = 12 * i + 2 * k; const ur = f[o], ui = f[o + 1], dr = f[o + 6], di = f[o + 7];
      const n = ur * ur + ui * ui + dr * dr + di * di; norm += n; rho += n * w;
      J[0] += 2 * (ur * dr + ui * di) * w; J[1] += 2 * (ur * di - ui * dr) * w; J[2] += (ur * ur + ui * ui - dr * dr - di * di) * w;
    }
  }
  return { rho, J, norm };
}
const fx = (v) => (v >= 0 ? '+' : '') + v.toFixed(6);

// H1. uniform state polarised along b = y; pulse about a = x; the transverse current is along z.
for (const L of [18, 24]) {
  start(L, 'uniform', UP_Y); pulse(L, 0, 1, 0.2);
  const rows = [];
  for (let h = 0; h <= 60; h++) { if (h % 5 === 0) { const m = modes(L, 1); rows.push(fx(m.J[2])); } r.rd_hop(1); }
  out('H1 L=' + L + ' uniform, spin +y, pulse about x, s=0.2, wave along y: J_z(q) at frame ends 0..12:', rows.join(' '));
}
// H2. same on a spin +z uniform state: first-order transverse response is absent
{ const L = 24; start(L, 'uniform', UP_Z); pulse(L, 0, 1, 0.2); const m = modes(L, 1); const m2 = modes(L, 1, 2);
  out('H2 L=24 uniform, spin +z, pulse about x: J(q) =', m.J.map(fx).join(' '), ' J(2q) =', m2.J.map(fx).join(' ')); }
// H3. pulse and its inverse; echo through the walk
{ const L = 24; start(L, 'gauss', UP_Y, 2.5); const v0 = Float64Array.from(field());
  pulse(L, 0, 1, 0.2); r.rd_hop(45); r.rd_hop_inv(45); pulse(L, 0, 1, -0.2);
  const v = field(); let w = 0; for (let i = 0; i < v.length; i++) w = Math.max(w, Math.abs(v[i] - v0[i]));
  out('H3 L=24 packet: pulse, 45 hops out, 45 back, pulse undone: worst component error', w.toExponential(2)); }
// H4. amplitude of the swing against s (linear?) and its period, uniform +y state
for (const s of [0.05, 0.1, 0.2, 0.4]) { const L = 24; start(L, 'uniform', UP_Y); pulse(L, 0, 1, s); const a0 = modes(L, 1).J[2]; let min = a0, at = 0;
  for (let h = 1; h <= 60; h++) { r.rd_hop(1); const j = modes(L, 1).J[2]; if (h % 5 === 0 && j < min) { min = j; at = h / 5; } }
  out('H4 s=' + s, 'J_z(q) at frame 0', fx(a0), 'sin(2s)/2 =', fx(Math.sin(2 * s) / 2), '2*J1(2s)/2 n/a; least value', fx(min), 'at frame', at); }

// I. 27-to-1 reduce, host side (the tier will do this in the kernel): retained, fine and discarded norm
function reduce(L, f) {
  const M = L / 3; const outF = new Float64Array(12 * M ** 3); let W = 0, A = 0; const K = 0.19245008972987526;
  for (let Z = 0; Z < M; Z++) for (let Y = 0; Y < M; Y++) for (let X = 0; X < M; X++) {
    const o = 12 * (X + M * (Y + M * Z));
    for (let dz = 0; dz < 3; dz++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
      const i = 12 * ((3 * X + dx) + L * ((3 * Y + dy) + L * (3 * Z + dz)));
      for (let j = 0; j < 12; j++) { outF[o + j] += f[i + j]; W += f[i + j] ** 2; }
    }
    for (let j = 0; j < 12; j++) { outF[o + j] *= K; A += outF[o + j] ** 2; }
  }
  return { f: outF, W, A, M };
}
for (const [L, kind, sig] of [[18, 'site', 0], [18, 'gauss', 1.5], [18, 'gauss', 3], [18, 'uniform', 0]]) {
  start(L, kind, UP_Z, sig); const rows = [];
  for (let beat = 0; beat <= 3; beat++) {
    const a = reduce(L, field()); const b = reduce(a.M, a.f);
    rows.push(`beat ${beat}: keep1 ${(a.A / a.W).toFixed(6)} keep2 ${(b.A / a.W).toFixed(6)}`);
    r.rd_hop(15);
  }
  out('I L=18', kind, sig || '', '|', rows.join(' | '));
}
// I2. within one beat, hop by hop: the share a 27-to-1 reader keeps of a packet
{ const L = 18; start(L, 'gauss', UP_Z, 3); const rows = [];
  for (let h = 0; h <= 15; h++) { const a = reduce(L, field()); rows.push((a.A / a.W).toFixed(4)); r.rd_hop(1); }
  out('I2 L=18 gauss 3, keep1 at hops 0..15:', rows.join(' ')); }
// J. how many sites carry the picture: lit sites over 1e-8 and the share of norm in the 2048 heaviest
for (const [L, kind, sig] of [[18, 'gauss', 3], [24, 'gauss', 2.5], [24, 'site', 0]]) {
  start(L, kind, UP_Z, sig); const rows = [];
  for (let beat = 0; beat <= 3; beat++) {
    const f = field(); const w = new Float64Array(L ** 3); let lit = 0;
    for (let i = 0; i < L ** 3; i++) { let s = 0; for (let j = 0; j < 12; j++) s += f[12 * i + j] ** 2; w[i] = s; if (s > 1e-8) lit++; }
    const sorted = Array.from(w).sort((a, b) => b - a); let top = 0; for (let i = 0; i < Math.min(2048, sorted.length); i++) top += sorted[i];
    let raster = 0, c = 0; for (let i = 0; i < L ** 3 && c < 2048; i++) if (w[i] > 1e-8) { raster += w[i]; c++; }
    rows.push(`beat ${beat}: lit ${lit}, heaviest 2048 hold ${top.toFixed(4)}, first 2048 in raster order hold ${raster.toFixed(4)}`);
    r.rd_hop(15);
  }
  out('J L=' + L, kind, sig || '', '|', rows.join(' | '));
}
