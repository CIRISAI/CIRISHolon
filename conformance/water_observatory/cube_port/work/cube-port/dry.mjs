// cube-port dry run (scratch). Reads the worktree's committed files; writes nothing there.
// usage: node dry.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
const W = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const PROTO = '/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm';
const { loadKernel } = await import(pathToFileURL(W + '/docs/holon-draw/kernel.js').href);
const sha = (b) => createHash('sha256').update(b).digest('hex');
const LAYOUT = { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' };
const out = (...a) => console.log(...a);

// A. digests
const kEngine = readFileSync(W + '/engine/kernel/kernel_relational_simd.wasm');
const kLadder = readFileSync(W + '/docs/ladder/kernel_relational_simd.wasm');
out('A engine sha', sha(kEngine), kEngine.length, 'bytes');
out('A ladder sha', sha(kLadder), kLadder.length, 'bytes', 'equal', sha(kEngine) === sha(kLadder));
out('A proto  sha', sha(readFileSync(PROTO)), readFileSync(PROTO).length, 'bytes');

// B. loadKernel under Node, with the relational layout
const k = await loadKernel(kEngine, LAYOUT);
const p = await loadKernel(readFileSync(PROTO), LAYOUT);
const e = k.exports, r = p.exports;
out('B exports', Object.keys(e).length, 'proto exports', Object.keys(r).length, 'pages', e.memory.buffer.byteLength / 65536);
out('B rs_marks_ptr', e.rs_marks_ptr().toString(16), 'rs_style_ptr', e.rs_style_ptr().toString(16));

const field = (x) => new Float64Array(x.memory.buffer, x.fd_field_ptr(), 12 * x.fd_volume());
function gaussian(x, L, sigma, spinor, c = [L / 2, L / 2, L / 2]) {
  // spinor = [ure, uim, dre, dim], copy 0; periodic nearest image
  let n = 0; const f = field(x);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let xx = 0; xx < L; xx++) {
    const d = (a, b) => { let t = a - b; if (t > L / 2) t -= L; if (t < -L / 2) t += L; return t; };
    const r2 = d(xx + 0.5, c[0]) ** 2 + d(y + 0.5, c[1]) ** 2 + d(z + 0.5, c[2]) ** 2;
    const a = Math.exp(-r2 / (4 * sigma * sigma)); const i = 12 * (xx + L * (y + L * z));
    f[i] = a * spinor[0]; f[i + 1] = a * spinor[1]; f[i + 6] = a * spinor[2]; f[i + 7] = a * spinor[3];
    n += a * a * (spinor[0] ** 2 + spinor[1] ** 2 + spinor[2] ** 2 + spinor[3] ** 2);
  }
  const s = 1 / Math.sqrt(n); for (let i = 0; i < f.length; i++) f[i] *= s;
}
function style(x) { const d = new DataView(x.memory.buffer); const s = x.rs_style_ptr(); d.setInt32(s + 0, 8, true); d.setInt32(s + 12, 7, true); d.setInt32(s + 16, 5, true); d.setInt32(s + 44, 1, true); }

// C. marks with and without the kinds written
e.fd_init(12, 1, 0, -1 / 3, 0); e.fd_set_cell(6, 6, 6, 0, 0, 1, 0); e.fd_beat(1);
let n = e.fd_scene_marks(2048, 0.055);
out('C before style: marks', n, 'refusal', JSON.stringify(k.refusal()));
style(e); n = e.fd_scene_marks(2048, 0.055);
out('C after  style: marks', n, 'refusal', JSON.stringify(k.refusal()));
{ const m = k.decode(0); out('C first mark', JSON.stringify(m)); const t = k.tile(); out('C tile batches', t.length, 'kind', t[0].kind, 'count', t[0].count, 'bytes', t[0].bytes.byteLength); }
out('C one-site start after 1 beat: norm', e.fd_norm2(), 'sites lit', n);

// D. raster-order cap bias at L = 24
e.fd_init(24, 1, 0, -1 / 3, 0); style(e); e.fd_set_cell(12, 12, 12, 0, 0, 1, 0);
for (let b = 1; b <= 3; b++) {
  e.fd_beat(1); const c = e.fd_scene_marks(2048, 0.055); let zmax = -9, zmin = 9;
  for (let i = 0; i < c; i++) { const z = k.decode(i).pos[2]; zmax = Math.max(zmax, z); zmin = Math.min(zmin, z); }
  let lit = 0; const f = field(e); for (let i = 0; i < f.length; i += 12) { let rho = 0; for (let j = 0; j < 12; j++) rho += f[i + j] ** 2; if (rho > 1e-8) lit++; }
  out('D L=24 beat', b, 'sites over 1e-8:', lit, 'marks', c, 'z from', zmin.toFixed(3), 'to', zmax.toFixed(3));
}

// E. hop stepping on the prototype: equality with fd_beat and timings
for (const L of [18, 24]) {
  for (const x of [e, r]) { x.fd_init(L, 1, 0, -1 / 3, 0); gaussian(x, L, 2.0, [1, 0, 0, 0]); }
  r.rd_phase_reset();
  e.fd_beat(1); for (let h = 0; h < 15; h++) r.rd_hop(1);
  const a = new Uint8Array(e.memory.buffer, e.fd_field_ptr(), 96 * L ** 3), b = new Uint8Array(r.memory.buffer, r.fd_field_ptr(), 96 * L ** 3);
  let diff = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
  let t0 = performance.now(); for (let i = 0; i < 150; i++) r.rd_hop(1); const hop = (performance.now() - t0) / 150;
  t0 = performance.now(); for (let i = 0; i < 20; i++) e.fd_beat(1); const beat = (performance.now() - t0) / 20;
  style(r); t0 = performance.now(); let c = 0; for (let i = 0; i < 200; i++) c = r.fd_scene_marks(2048, 0.055); const marks = (performance.now() - t0) / 200;
  t0 = performance.now(); for (let i = 0; i < 200; i++) r.fd_norm2(); const norm = (performance.now() - t0) / 200;
  out('E L=' + L, 'differing bytes after 15 hops vs fd_beat(1):', diff, '| ms/hop', hop.toFixed(3), 'ms/beat', beat.toFixed(2), 'ms/marks', marks.toFixed(3), 'ms/norm', norm.toFixed(3), 'marks', c);
}

// F. reverse returns the start
for (const L of [18, 24]) {
  r.fd_init(L, 1, 0, -1 / 3, 0); r.rd_phase_reset(); gaussian(r, L, 2.0, [1, 0, 0, 0]);
  const v0 = Float64Array.from(field(r));
  r.rd_hop(37); const mid = r.rd_phase(); r.rd_hop_inv(37);
  const v = field(r); let m = 0; for (let i = 0; i < v.length; i++) m = Math.max(m, Math.abs(v[i] - v0[i]));
  out('F L=' + L, '37 hops out (phase ' + mid + ') and 37 back: worst component error', m.toExponential(2), 'phase', r.rd_phase(), 'norm', r.fd_norm2());
}

// G. a plain reference of the free hop with the standard Pauli matrices, against the kernel
{
  const L = 6, V = L ** 3; r.fd_init(L, 1, 0, -1 / 3, 0); r.rd_phase_reset();
  let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 - 0.5; };
  const f = field(r); for (let i = 0; i < f.length; i++) f[i] = rnd();
  let ref = Float64Array.from(f);
  const HOPS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
  const hopRef = (src, axis, w) => {
    const dst = new Float64Array(src.length); const str = [1, L, L * L][axis];
    for (let i = 0; i < V; i++) {
      const co = Math.floor(i / str) % L; const from = i + ((co - w + L) % L - co) * str, to = i + ((co + w) % L - co) * str;
      for (let c = 0; c < 3; c++) {
        const U = (s) => [src[12 * s + 2 * c], src[12 * s + 2 * c + 1], src[12 * s + 6 + 2 * c], src[12 * s + 6 + 2 * c + 1]];
        const a = U(from), b = U(to); let pu, pd, mu, md; // plus part of a, minus part of b: [re, im] pairs for u and d
        if (axis === 2) { pu = [a[0], a[1]]; pd = [0, 0]; mu = [0, 0]; md = [b[2], b[3]]; }
        else if (axis === 0) { const h = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2]; pu = h; pd = h; const g = [(b[0] - b[2]) / 2, (b[1] - b[3]) / 2]; mu = g; md = [-g[0], -g[1]]; }
        else { // Y: plus = (u - i d)/2 on (1, i); minus = (u + i d)/2 on (1, -i)
          const h = [(a[0] + a[3]) / 2, (a[1] - a[2]) / 2]; pu = h; pd = [-h[1], h[0]];
          const g = [(b[0] - b[3]) / 2, (b[1] + b[2]) / 2]; mu = g; md = [g[1], -g[0]];
        }
        dst[12 * i + 2 * c] = pu[0] + mu[0]; dst[12 * i + 2 * c + 1] = pu[1] + mu[1];
        dst[12 * i + 6 + 2 * c] = pd[0] + md[0]; dst[12 * i + 6 + 2 * c + 1] = pd[1] + md[1];
      }
    }
    return dst;
  };
  let worst = 0;
  for (let h = 0; h < 15; h++) {
    r.rd_hop(1); ref = hopRef(ref, HOPS[h][0], HOPS[h][1]);
    const v = field(r); for (let i = 0; i < v.length; i++) worst = Math.max(worst, Math.abs(v[i] - ref[i]));
  }
  out('G free walk, L=6, random state, 15 hops: kernel against a plain reference, worst component error', worst.toExponential(2));
}
