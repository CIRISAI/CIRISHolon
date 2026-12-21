// scratch: the cube design's reads, rerun on the stand-in reader tier through the contract's ABI.
import { readFileSync } from 'node:fs';
const KPATH = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/docs/holon-draw/kernel_reader_simd.wasm';
const bytes = readFileSync(KPATH);
const mod = new WebAssembly.Module(bytes);
const inst = () => new WebAssembly.Instance(mod, {}).exports;
const J1 = (x) => { let s = 0, t = x / 2; for (let k = 0; k < 40; k++) { s += t; t *= -(x * x / 4) / ((k + 1) * (k + 2)); } return s; };
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];

function hdr(e) { return new DataView(e.memory.buffer, e.rd_header_ptr(), 256); }
function start(e, scene, L, b) {
  const tiers = L % 27 === 0 ? 4 : (L % 9 === 0 ? 3 : (L % 3 === 0 ? 2 : 1));
  const r = e.rd_init(L, tiers, 0, 1, 0, -1 / 3, 0);
  if (r !== 0) throw new Error('rd_init ' + r);
  const V = L ** 3, A = new Float64Array(V); let n = 0;
  const sig = L / 6;
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const d = (u) => u + 0.5 - L / 2; let a = 1;
    if (scene === 'packet') a = Math.exp(-(d(x) ** 2 + d(y) ** 2 + d(z) ** 2) / (4 * sig * sig));
    if (scene === 'site') a = (x === L / 2 && y === L / 2 && z === L / 2) ? 1 : 0;
    A[x + L * (y + L * z)] = a; n += a * a;
  }
  const g = Math.SQRT1_2 / Math.sqrt(n);
  const sp = [[[g, 0], [g, 0]], [[g, 0], [0, g]], [[g * Math.SQRT2, 0], [0, 0]]][b];
  const f = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * V);
  for (let i = 0; i < V; i++) if (A[i] !== 0) { const o = 12 * i; f[o] = sp[0][0] * A[i]; f[o + 1] = sp[0][1] * A[i]; f[o + 6] = sp[1][0] * A[i]; f[o + 7] = sp[1][1] * A[i]; }
  if (scene === 'stripes') { const a = (b + 2) % 3, m = [0, 0, 0]; m[b] = 1; const k = e.rd_kick(0, a, m[0], m[1], m[2], 0.4, 0); if (k) throw new Error('kick ' + k); }
  return tiers;
}
function mode(e, b, c) { const m = [0, 0, 0]; m[b] = 1; const r = e.rd_mode(0, m[0], m[1], m[2], c); if (r) throw new Error('mode ' + r); const h = hdr(e); return [h.getFloat64(32, true), h.getFloat64(40, true), h.getFloat64(48, true), h.getFloat64(56, true)]; }
function norm(e) { e.rd_mode(0, 0, 0, 0, 0); return hdr(e).getFloat64(32, true); }

// 1. the header after rd_init, and a beat against fd_beat
{
  const e = inst(); const t = start(e, 'packet', 18, 1); const h = hdr(e);
  console.log('magic', h.getInt32(0, true).toString(16), 'tiers', h.getInt32(4, true), 'tier records:', [0, 1, 2].map((j) => [0, 4, 8, 12, 16, 20, 24, 40].map((o) => h.getInt32(64 + 48 * j + o, true)).join(',')).join(' | '));
  // fd_ field with the same start
  e.fd_init(18, 1, 0, -1 / 3, 0);
  const V = 18 ** 3, fd = new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * V), rd = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * V);
  fd.set(rd);
  const phases = []; for (let i = 0; i < 15; i++) phases.push(e.rd_hop(1));
  e.fd_beat(1);
  const a = new Uint8Array(e.memory.buffer, e.fd_field_ptr(), 96 * V), b = new Uint8Array(e.memory.buffer, e.rd_field_ptr(0), 96 * V);
  let diff = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
  console.log('rd_hop returns', phases.join(' '), '| header+68 =', hdr(e).getInt32(68, true), 'beats', hdr(e).getInt32(8, true), '| bytes differing from fd_beat(1):', diff, 'norm', norm(e));
}
// 2. the kicked mode against its closed form, every hop, three cyclic axis choices
for (const b of [1, 2, 0]) {
  const e = inst(); start(e, 'stripes', 18, b); const a = (b + 2) % 3, c = (b + 1) % 3;
  let d = 0, worst = 0, other = 0; const J0 = mode(e, b, c)[2]; const at = {};
  for (let h = 0; h <= 45; h++) {
    const r = mode(e, b, c), want = -J1(0.8 * Math.cos(2 * Math.PI * d / 18));
    worst = Math.max(worst, Math.abs(r[2] - want)); other = Math.max(other, Math.abs(r[3]));
    if ([1, 15, 30, 45].includes(h)) at[h] = r[2];
    const ra = mode(e, b, a)[2], rb = mode(e, b, b)[2]; other = Math.max(other, Math.abs(ra), Math.abs(rb));
    if (h < 45) { e.rd_hop(1); const [ax, w] = HOPS[h % 15]; if (ax === b) d += w; }
  }
  console.log(`b ${'xyz'[b]} a ${'xyz'[a]} c ${'xyz'[c]}: J0 ${J0.toPrecision(12)} worst |run - closed| ${worst.toExponential(2)} other ${other.toExponential(2)} at 1,15,30,45:`, [1, 15, 30, 45].map((h) => at[h].toPrecision(12)).join(' '), 'norm', norm(e));
}
// 3. lit, kept and the dropped pattern, three scenes, hops 0..45
for (const scene of ['stripes', 'packet', 'site']) {
  const e = inst(); start(e, scene, 18, 1); let done = 0;
  for (const hop of [0, 3, 5, 10, 15, 30, 45]) {
    e.rd_hop(hop - done); done = hop;
    e.rd_view();
    const row = [];
    for (const j of [0, 1, 2]) {
      const w1 = j === 0 ? 0 : 1;
      e.rd_marks(0, j, w1, 1); const lit1 = hdr(e).getInt32(16, true);
      let lit2 = '-'; if (j > 0) { e.rd_marks(0, j, 2, 1); lit2 = hdr(e).getInt32(16, true); }
      let kept = 1; if (j > 0) { e.rd_defect(j); const h = hdr(e); kept = h.getFloat64(40, true) / h.getFloat64(48, true); }
      row.push(`t${j} lit ${lit1}/${lit2} kept ${kept.toFixed(6)}`);
    }
    console.log(scene.padEnd(8), 'hop', String(hop).padStart(2), row.join(' | '));
  }
}
// 4. what the kernel writes for the stripes at tier 1, what = 1 and 2: weights by y-block over a swing
{
  const e = inst(); start(e, 'stripes', 18, 1); let done = 0;
  for (const hop of [0, 2, 5, 8, 11, 15, 20, 25, 30, 45]) {
    e.rd_hop(hop - done); done = hop; e.rd_view();
    const out = [];
    for (const what of [1, 2]) {
      const n = e.rd_marks(2048, 1, what, 1); const p = e.rs_marks_ptr(); const dv = new DataView(e.memory.buffer, p, 52 * n);
      const byY = new Array(6).fill(0), cnt = new Array(6).fill(0); let rmax = 0, rmin = 1e9;
      for (let i = 0; i < n; i++) { const tag = dv.getUint32(52 * i + 44, true) - 1, Y = Math.floor(tag / 6) % 6, r = dv.getFloat32(52 * i + 12, true); byY[Y] += r * r; cnt[Y]++; rmax = Math.max(rmax, r); rmin = Math.min(rmin, r); }
      out.push(`what ${what}: n ${n} r ${rmin.toExponential(2)}..${rmax.toExponential(2)} weight by Y-block ` + byY.map((s, Y) => (cnt[Y] ? s / cnt[Y] : 0).toExponential(2)).join(' '));
    }
    console.log('hop', String(hop).padStart(2), out.join(' || '));
  }
}
// 5. colours and flags as written
{
  const e = inst(); start(e, 'site', 18, 1);
  for (const [j, what] of [[0, 0], [1, 1], [1, 2]]) { e.rd_view(); const n = e.rd_marks(16, j, what, 1); const u8 = new Uint8Array(e.memory.buffer, e.rs_marks_ptr(), 52 * n);
    console.log(`j ${j} what ${what}: n ${n} first rgba`, [...u8.slice(40, 44)].map((x) => x.toString(16).padStart(2, '0')).join(' '), 'kind', u8[48], 'detail', u8[49], 'flags', u8[50], 'variant', u8[51], 'count', e.rs_mark_count()); }
}
