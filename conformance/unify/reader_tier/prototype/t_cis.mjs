// t_cis.mjs: a JS twin of the family's $cis and $prepare_rotation, written from the contract's words,
// against the tables the reader tier writes. Prints differing bytes; 0 means the trig can be twinned.
import { readFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const e = (await WebAssembly.instantiate(readFileSync(`${W}/kernel_reader_simd.wasm`), {})).instance.exports;

const nearest = (x) => { const t = Math.trunc(x); if (Math.abs(x - t) === 0.5) return 2 * Math.round(x / 2); return Math.round(x); };
function cis(x) {
  const n = nearest(x * 0.63661977236758134308);
  const r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11;
  const q = (n | 0) & 3;
  const u = r * r;
  let c = 1, s = 1;
  for (let k = 12; k >= 1; k--) { const d = 2 * k; c = 1 - (u * c) / (d * (d - 1)); s = 1 - (u * s) / (d * (d + 1)); }
  let v = [c, r * s];
  if (q & 1) v = [v[1] * -1, v[0] * 1];
  if (q & 2) v = [-v[0], -v[1]];
  return v;
}
function rot(alpha) { let [c, s] = cis(alpha), sign = 1; if (c < 0) { c = -c; s = -s; sign = -1; } return [s / (1 + c), s, sign, 0]; }

const bits = (a) => new Uint8Array(new Float64Array(a).buffer);
const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
const mem = (p, n) => new Uint8Array(e.memory.buffer, p, n);
let seed = 12345; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// (1) cis through rd_read's table: RDTAB+0 keeps [cos, sin] of the angle
e.rd_init(2, 1, 0, 1, 0, 0, 0);
let d1 = 0, n1 = 0, worstLib = 0;
const angles = [0, -0, 1e-300, 1e-9, Math.PI / 24, -Math.PI / 72, Math.PI / 4, Math.PI / 2, Math.PI, 1.5, 2.5, 4, 5.5, 7, 100, 12345.678, 1048576, -1048576, 0.7853981633974483, 0.7853981633974484, 2.356194490192345];
for (let i = 0; i < 20000; i++) { const k = i % 4; angles.push(k === 0 ? (rnd() - 0.5) * 2e-3 : k === 1 ? (rnd() - 0.5) * 8 : k === 2 ? (rnd() - 0.5) * 2000 : (rnd() - 0.5) * 2097152); }
for (const a of angles) { if (e.rd_read(0, 1, 0, 0, a) !== 0) throw new Error('rd_read refused ' + a); const got = mem(0x301000, 16), want = bits(cis(a)); d1 += diff(got, want); n1++; const g = new Float64Array(e.memory.buffer.slice(0x301000, 0x301010)); worstLib = Math.max(worstLib, Math.abs(g[0] - Math.cos(a)), Math.abs(g[1] - Math.sin(a))); }
console.log(`cis twin against rd_read's table: ${n1} angles, differing bytes ${d1}; largest |kernel - host Math| ${worstLib.toExponential(3)}`);

// (2) the twist table through fd_set_twist
let d2 = 0, n2 = 0;
for (let i = 0; i < 2000; i++) { const p = [(rnd() - 0.5) * 20, (rnd() - 0.5) * 2000, (rnd() - 0.5) * 2e-2]; e.fd_set_twist(p[0], p[1], p[2]); d2 += diff(mem(0x2e8000, 48), bits([...cis(p[0]), ...cis(p[1]), ...cis(p[2])])); n2++; }
console.log(`twist table twin: ${n2} triples, differing bytes ${d2}`);

// (3) the rotation tables through rd_init
let d3 = 0, n3 = 0;
for (let i = 0; i < 2000; i++) { const th = (rnd() - 0.5) * (i % 2 ? 8 : 0.5), q = (rnd() - 0.5) * 4, mix = (rnd() - 0.5) * 4; if (e.rd_init(2, 1, 0, 1, th, q, mix)) throw new Error('rd_init'); d3 += diff(mem(0x2e8040, 64), bits([...rot(th * q), ...rot(th * mix)])); n3++; }
console.log(`rotation table twin: ${n3} cases, differing bytes ${d3}`);

// (4) the wave table of rd_mode and the kick table of rd_kick
const TAU = 6.283185307179586;
let d4 = 0, d5 = 0, n4 = 0;
for (const l of [2, 6, 12, 18, 54]) { const tiers = 1; if (e.rd_init(l, tiers, 0, 1, 0, 0, 0)) throw new Error('rd_init ' + l); const step = TAU / l;
  e.rd_mode(0, 1, 0, 0, 0); const w = []; for (let t = 0; t < l; t++) w.push(...cis(t * step + 0)); d4 += diff(mem(0x301000, 16 * l), bits(w));
  for (let i = 0; i < 40; i++) { const s = (rnd() - 0.5) * (i % 2 ? 3 : 0.2), chi = (rnd() - 0.5) * 7; e.rd_kick(0, 2, 1, 0, 0, s, chi); const k = []; for (let t = 0; t < l; t++) k.push(...cis(s * cis(t * step + chi)[0])); d5 += diff(mem(0x301000, 16 * l), bits(k)); n4++; } }
console.log(`wave table twin (5 sides): differing bytes ${d4}; kick table twin (${n4} cases): differing bytes ${d5}`);
const tb = new DataView(new ArrayBuffer(8)); tb.setFloat64(0, TAU); console.log(`TAU bits ${tb.getBigUint64(0).toString(16)} (0x1.921fb54442d18p+2 is 401921fb54442d18)`);
