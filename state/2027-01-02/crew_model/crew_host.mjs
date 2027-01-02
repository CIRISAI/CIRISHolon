// The ruled rule on the certified many-walker kernel, kernel_walkers_simd.wasm as it stands (sha256 40908bcd...), by the
// tables its host loads. No byte of the kernel is changed. Precedent for own tables on this kernel:
// conformance/unify/reader_explore/triple-cell/tri_places_amend.mjs.
//   a hop: nw_shift once a walker, then nw_collide once: a group's meeting for each set of walkers on one site, then the
//   crew's reads as one matrix, which is the same at every place.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
export const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const DIGEST = '40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8';
const scratch = 0xa00000 + 4096, page = 65536, TAB = 0xa00000 + 16384;
const R3 = 1 / Math.sqrt(3);
// half(C, e) = (1 + sg(e) C)/2 on the line C = line (sigma_x + sigma_y + sigma_z)/sqrt 3; entries [row][col] = [re, im]
function half(e, line) { const k = (e ? -1 : 1) * line * R3; return [[[(1 + k) / 2, 0], [k / 2, -k / 2]], [[k / 2, k / 2], [(1 - k) / 2, 0]]]; }
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
// the matrix of a set of walkers (list js, all spins 2^|js|, first walker the high bit): sum over the line's values e of
// turn(angle(e)) times the product of the walkers' projectors: CrewMeet.crewMeetOn / CrewReader.markRule as they are written
export function tableOf(n, angle, line = 1) { const d = 1 << n, M = new Float64Array(2 * d * d), H = [half(0, line), half(1, line)];
  for (let e = 0; e < d; e++) { const eps = Array.from({ length: n }, (_, k) => (e >> (n - 1 - k)) & 1), t = angle(eps), z = [Math.cos(t), -Math.sin(t)];
    for (let r = 0; r < d; r++) for (let c = 0; c < d; c++) { let v = z; for (let k = 0; k < n; k++) v = cm(v, H[eps[k]][(r >> (n - 1 - k)) & 1][(c >> (n - 1 - k)) & 1]); M[2 * (r * d + c)] += v[0]; M[2 * (r * d + c) + 1] += v[1]; } }
  return M; }
const sg = (b) => (b ? -1 : 1);
export function host({ N, L, marks = null, theta = 0, g = () => 0, evenSector = false, relative = false, three = null, line = 1, hops = null, kernel = ROOT + 'engine/kernel/kernel_walkers_simd.wasm', slots = null }) {
  const bin = readFileSync(kernel); if (createHash('sha256').update(bin).digest('hex') !== DIGEST) throw new Error('kernel digest');
  const side = evenSector ? L / 2 : L, V = side ** 3, count = V ** (N - (relative ? 1 : 0)), lanes = 1 << N, bytes = 16 * lanes, size = bytes * count;
  const m = marks ?? Array(N).fill(0);
  // distinct hop laws: hops(h) gives { theta(j), g(j,k), three } for hop h; default the ruled rule, all fifteen alike
  const th = typeof theta === 'function' ? theta : () => theta, laws = [], lawOf = [];
  for (let h = 0; h < 15; h++) { const key = JSON.stringify([Array.from({ length: N }, (_, j) => th(j, h)), Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, k) => (j < k ? g(j, k, h) : 0)))]); let i = laws.findIndex((l) => l.key === key); if (i < 0) { i = laws.length; laws.push({ key, h }); } lawOf.push(i); }
  const masks = []; for (let k = 1; k < lanes; k++) { let c = 0; for (let b = k; b; b &= b - 1) c++; if (c > 1) masks.push([k, c]); }
  const tabBytes = 2 * laws.length * (1024 + masks.reduce((s, [, c]) => s + 16 + 32 * (1 << c) * lanes, 0) + 16 + 32 * lanes * lanes);
  const groups = Math.ceil((TAB + tabBytes) / 65536) * 65536, start = Math.ceil((groups + 4 * count) / 64) * 64, pages = Math.ceil((start + 2 * size) / page);
  const memory = new WebAssembly.Memory({ initial: pages, maximum: pages, shared: true });
  const w = new WebAssembly.Instance(new WebAssembly.Module(bin), { env: { memory } }).exports;
  const words = new Uint32Array(memory.buffer), f = new Float64Array(memory.buffer);
  let p = TAB + 2 * laws.length * 1024; const READ = 64, head = (i, inv) => TAB + 1024 * (2 * i + inv);
  const put = (at, bits, M, inv) => { const d = 1 << bits.length, dep = Array.from({ length: d }, (_, x) => bits.reduce((y, b, i) => y | (((x >> i) & 1) << b), 0)), full = dep[d - 1];
    words[at / 4] = p; words[p / 4] = 32 * d; p += 16;
    for (let lane = 0; lane < lanes; lane++) { const i = dep.indexOf(lane & full); for (let j = 0; j < d; j++, p += 32) { words[p / 4] = 16 * ((lane & ~full) | dep[j]); const k = 2 * (inv ? j * d + i : i * d + j); f[p / 8 + 2] = M[k]; f[p / 8 + 3] = inv ? -M[k + 1] : M[k + 1]; } } };
  laws.forEach(({ h }, i) => { for (const [mask] of masks) { const bits = []; for (let b = 0; b < N; b++) if (mask & (1 << b)) bits.push(b); const js = bits.map((b) => N - 1 - b).reverse(); // high bit first
      const M = tableOf(js.length, (e) => { if (three && js.length === 3 && N === 3) return three * sg(e[0]) * sg(e[1]) * sg(e[2]); let t = 0; for (let x = 0; x < js.length; x++) for (let y = x + 1; y < js.length; y++) t += g(js[x], js[y], h) * sg(e[x]) * sg(e[y]); return t; }, line);
      for (const inv of [0, 1]) put(head(i, inv) + 4 * mask, bits, M, inv); }
    const all = Array.from({ length: N }, (_, b) => b), R = tableOf(N, (e) => e.reduce((t, x, j) => t + sg(m[j]) * th(j, h) * sg(x), 0), line);
    for (const inv of [0, 1]) put(head(i, inv) + 4 * READ, all, R, inv); });
  if (p > groups) throw new RangeError('tables');
  const pos = new Uint32Array(N);
  for (let i = 0; i < count; i++) { let x = i, packed = READ, seen = 0; for (let j = 0; j < N; j++) { pos[j] = relative && j === N - 1 ? 0 : x % V; x = Math.floor(x / V); }
    for (let j = 0; j < N; j++) { if (seen & (1 << j)) continue; let k = 0; for (let t = j; t < N; t++) if (pos[j] === pos[t]) { k |= 1 << (N - 1 - t); seen |= 1 << t; } if (k & (k - 1)) packed = packed * 256 + k; }
    words[groups / 4 + i] = packed; }
  let src = start, dst = start + size;
  const collide = (h, inv) => w.nw_collide(src, 0, count, bytes, groups, head(lawOf[h], inv ? 1 : 0), scratch);
  const api = { N, L, side, V, count, lanes, size, laws: laws.length, exports: w, tableBytes: p - TAB,
    get state() { return new Float64Array(memory.buffer, src, size / 8); },
    beat(inv = false, onHop = null) { const par = [0, 0, 0]; for (let s = 0; s < 15; s++) { const h = inv ? 14 - s : s, fr = Math.floor(h / 5), r = h % 5, a = (fr + Math.min(r, 4 - r)) % 3, wt = r === 2 ? 2 : 1;
      const lo = evenSector ? (wt === 2 ? 1 : par[a]) : wt, hi = evenSector ? (wt === 2 ? 1 : 1 - par[a]) : wt; par[a] ^= wt % 2;
      if (inv) collide(h, true);
      for (let t = 0; t < N; t++) { const j = inv ? N - 1 - t : t, anchor = relative && j === N - 1; w.nw_shift(src, dst, 0, count, (anchor ? 1 : V ** j) * side ** a, side, a, lo, hi, inv ? 1 : 0, bytes, 16 << (N - 1 - j), anchor ? N : 0, 0); [src, dst] = [dst, src]; }
      if (!inv) collide(h, false); if (onHop) onHop(h); } } };
  return api; }
