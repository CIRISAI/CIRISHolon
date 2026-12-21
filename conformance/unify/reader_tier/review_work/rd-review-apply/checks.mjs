// quick confirmation checks on the pre-review prototype kernel
import { readFileSync } from 'node:fs';
import * as R from '/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(process.argv[2] ?? `${W}/kernel_reader_simd.wasm.pre_review`), {})).instance.exports;
const TH = Math.PI / 24, Q = -1 / 3, MIX = 0.25, U = 2 ** -53;
const f64 = (p, n) => new Float64Array(e.memory.buffer, p, n);
const hdr = () => new DataView(e.memory.buffer, 0x300000, 256);
const vol = (j) => hdr().getUint32(64 + 48 * j + 40, true);
function randomState(L, seed) { const g = R.rng(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = g() - 0.5; return R.normalize(f); }
// F1: the table after rd_read
e.rd_init(12, 1, 0, 1, 0, Q, 0); f64(e.rd_field_ptr(0), 12 * 1728).set(randomState(12, 130));
e.rd_read(0, 0.3, -1.1, 0.7, 0.37);
const r = Math.sqrt((0.3 * 0.3 + 1.1 * 1.1) + 0.7 * 0.7);
console.log('F1 RDTAB 0..47 after rd_read:', Array.from(f64(0x301000, 6)).join(' '), '| cos sin', Math.cos(0.37), Math.sin(0.37), '| axis', 0.3 / r, -1.1 / r, 0.7 / r);
// N2: a short axis
e.rd_init(12, 1, 0, 1, 0, Q, 0); f64(e.rd_field_ptr(0), 12 * 1728).set(randomState(12, 130));
console.log('N2 rd_read(0, 1e-160, 0, 0, 0.3) returns', e.rd_read(0, 1e-160, 0, 0, 0.3), 'ax', f64(0x301000 + 16, 1)[0]);
// F4: D = fl(W - sq a) on bits, and fl(sq a + D) == W, on three stacks
let ok = 0, eq = 0, n = 0;
const stacks = [[18, 3, 0, 1, [0, 0, 0], [], 900], [18, 3, 5, 1, [0.3, -0.7, 1.1], [[1, 2, 0], [2, 0, 1]], 4000], [54, 4, 0, 1, [0.05, 0.02, -0.03], [[1, 0, 2], [0, 1, 1], [2, 2, 0]], 4003]];
for (const [L, T, m, s, tw, org, seed] of stacks) {
  e.rd_init(L, T, m, s, TH, Q, MIX); e.fd_set_twist(tw[0], tw[1], tw[2]); org.forEach((o, i) => e.rd_set_origin(i + 1, o[0], o[1], o[2]));
  f64(e.rd_field_ptr(0), 12 * L ** 3).set(randomState(L, seed)); e.rd_view();
  for (let j = 1; j < T; j++) { const v = f64(e.rd_view_ptr(j), 24 * vol(j)); for (let I = 0; I < vol(j); I++) for (let c = 0; c < 6; c++) { const ar = v[24 * I + 2 * c], ai = v[24 * I + 2 * c + 1], Wc = v[24 * I + 12 + c], D = v[24 * I + 18 + c], sq = ar * ar + ai * ai; n++; if (D === Wc - sq) ok++; if (sq + D === Wc) eq++; } }
}
console.log(`F4 components ${n}: D = fl(W - sq a) on ${ok}; fl(sq a + D) = W on ${eq}, differs on ${n - eq}`);
// G-RD13(c): cis(pi/2) on the kernel, and |n|^2 - 1 for (1,1,1)
e.rd_init(12, 1, 0, 1, 0, Q, 0); e.rd_read(0, 1, 1, 1, Math.PI / 2); const t = f64(0x301000, 6);
console.log('cis(pi/2) =', t[0], t[1], '| 4|co|/u =', 4 * Math.abs(t[0]) / U, '| a =', t[2], '| 3a^2 - 1 in u (exact via BigInt rational):');
{ // exact 3a^2 - 1 with a a double: a = m * 2^ex
  const a = t[2]; const buf = new DataView(new ArrayBuffer(8)); buf.setFloat64(0, a); const bits = buf.getBigUint64(0); const ex = Number((bits >> 52n) & 0x7ffn) - 1075; const mant = (bits & ((1n << 52n) - 1n)) | (1n << 52n);
  // 3 a^2 - 1 = (3 mant^2 2^(2ex) - 1); in units of u = 2^-53: (3 mant^2 2^(2ex+53) - 2^53)
  const sh = 2 * ex + 53; const num = sh >= 0 ? 3n * mant * mant * (1n << BigInt(sh)) - (1n << 53n) : null;
  if (num === null) { const den = 1n << BigInt(-sh); const val = 3n * mant * mant - (1n << 53n) * den; console.log('  eps_n =', Number(val) / Number(den), 'u'); } else console.log('  eps_n =', Number(num), 'u');
}
// cis(0.37) and cis(-0.37)
e.rd_read(0, 1, 1, 1, 0.37); const p = Array.from(f64(0x301000, 2)); e.rd_read(0, 1, 1, 1, -0.37); const q = Array.from(f64(0x301000, 2));
console.log('cis(0.37)', p, 'cis(-0.37)', q, 'conj exact:', p[0] === q[0] && p[1] === -q[1]);
// the table's argument error at side 12: |cis(t*step) - cos(2 pi t/12)| in u
e.rd_init(12, 1, 0, 1, 0, Q, 0); e.rd_mode(0, 1, 0, 0, 0); const tab = f64(0x301000, 24); let worst = 0; const ex = [[1, 0], [Math.sqrt(3) / 2, 0.5], [0.5, Math.sqrt(3) / 2], [0, 1], [-0.5, Math.sqrt(3) / 2], [-Math.sqrt(3) / 2, 0.5], [-1, 0], [-Math.sqrt(3) / 2, -0.5], [-0.5, -Math.sqrt(3) / 2], [0, -1], [0.5, -Math.sqrt(3) / 2], [Math.sqrt(3) / 2, -0.5]];
for (let k = 0; k < 12; k++) worst = Math.max(worst, Math.abs(tab[2 * k] - ex[k][0]) / U, Math.abs(tab[2 * k + 1] - ex[k][1]) / U);
console.log('wave(12, 0) against the exact cosines and sines, largest in u (the reference values carry their own half-ulp):', worst.toFixed(2));
