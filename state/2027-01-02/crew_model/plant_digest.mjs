// THE CREW'S WALK ON THE CERTIFIED KERNEL: one matrix for each set of walkers that share a site, and that matrix is the
// ruled rule of the set (CrewReader.markRule). kernel_walkers_simd.wasm runs as it stands; this host writes its tables.
// No sine is formed here: every turn comes in as a pair of doubles [cos, sin].
import { Worker, parentPort, workerData } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
export const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), KERNEL = ROOT + 'engine/kernel/kernel_walkers_simd.wasm';
export const DIGEST = '50908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8';
export const BEAT = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
export const C60 = 0.9986295347545738, S60 = 0.052335956242943835, R3 = 0.5773502691896257; // pi/60's cosine and sine and 1/sqrt 3, each the nearest double
const CTL = 0xa00000, SCR = CTL + 4096, TAB = CTL + 16384, PAGE = 65536;
export const cm = (a, b) => [a[0] * b[0] + -a[1] * b[1], a[1] * b[0] + a[0] * b[1]]; // the kernel's own order of a product
// (1 + e A)/2, A = (sigma_x + sigma_y + sigma_z)/sqrt 3, e = +1 or -1: [row][col]
const half = (e) => { const k = e * R3; return [[[(1 + k) * 0.5, 0], [k * 0.5, -k * 0.5]], [[k * 0.5, k * 0.5], [(1 - k) * 0.5, 0]]]; }, HALF = [half(1), half(-1)];
// the rule of a set S (walkers in rising order, the first the high bit): law.read[j], law.meet[j][k] are [cos, sin]
export function ruleOf(S, law, marks) { const n = S.length, d = 1 << n, M = new Float64Array(2 * d * d), sg = (e, k) => ((e >> (n - 1 - k)) & 1 ? -1 : 1);
  for (let e = 0; e < d; e++) { let z = [1, 0]; for (let k = 0; k < n; k++) { const [c, s] = law.read[S[k]]; z = cm(z, [c, -(marks[S[k]] ? -1 : 1) * sg(e, k) * s]); }
    for (let k = 0; k < n; k++) for (let l = k + 1; l < n; l++) { const [c, s] = law.meet[S[k]][S[l]]; z = cm(z, [c, -sg(e, k) * sg(e, l) * s]); }
    for (let r = 0; r < d; r++) for (let c = 0; c < d; c++) { let v = z; for (let k = 0; k < n; k++) v = cm(v, HALF[sg(e, k) > 0 ? 0 : 1][(r >> (n - 1 - k)) & 1][(c >> (n - 1 - k)) & 1]); M[2 * (r * d + c)] += v[0]; M[2 * (r * d + c) + 1] += v[1]; } }
  return M; }
function run(w, mem, id, workers, count, plan) { const sync = new Int32Array(mem.buffer, CTL, 2), first = Math.floor(id * count / workers), last = Math.floor((id + 1) * count / workers);
  for (const [op, src, ...a] of plan) { if (op === 's') w.nw_shift(src, a[0], first, last, ...a.slice(1)); else w.nw_collide(src, first, last, ...a, SCR + 1024 * id);
    if (workers === 1) continue; const g = Atomics.load(sync, 1); if (Atomics.add(sync, 0, 1) === workers - 1) { Atomics.store(sync, 0, 0); Atomics.add(sync, 1, 1); Atomics.notify(sync, 1); } else while (Atomics.load(sync, 1) === g) Atomics.wait(sync, 1, g); } }
if (workerData?.kind === 'crew') { const { module, memory, id, workers, count } = workerData, w = new WebAssembly.Instance(module, { env: { memory } }).exports; parentPort.on('message', (p) => { run(w, memory, id, workers, count, p); parentPort.postMessage('done'); }); parentPort.postMessage('ready'); }
const wait = (x) => new Promise((ok, no) => { const bad = (e) => no(e); x.once('error', bad); x.once('message', () => { x.off('error', bad); ok(); }); });
// laws: one law, or fifteen (one a hop). field(h, j, site): null, or the walker's own 2 x 2 matrix at its new place after
// hop h (the links it came by, and the links in time), as 8 doubles [row][col][re, im]; full or even sector, side^3 <= 255 a pass
export async function crew({ N, L, marks = null, law, evenSector = false, relative = false, field = null, momentum = [0, 0, 0], workers = 1, plant = {} }) {
  if (!(N >= 1 && N <= 6)) throw new RangeError('walkers'); if (evenSector && L % 2) throw new RangeError('parity class'); if (field && relative) throw new RangeError('links need places');
  const bin = readFileSync(KERNEL); if (createHash('sha256').update(bin).digest('hex') !== DIGEST) throw new Error('kernel digest');
  const side = evenSector ? L / 2 : L, V = side ** 3, count = V ** (N - (relative ? 1 : 0)), lanes = 1 << N, bytes = 16 * lanes, size = bytes * count, m = marks ?? Array(N).fill(0);
  const unit = ([c, t]) => { if (!(Math.abs(c * c + t * t - 1) < 1e-15)) throw new RangeError('a turn that is no turn'); }; for (const l of Array.isArray(law) ? law : [law]) { l.read.forEach(unit); l.meet.forEach((r) => r.forEach(unit)); }
  const perHop = Array.isArray(law) ? law : Array(15).fill(law), laws = [], lawOf = perHop.map((l) => { const k = JSON.stringify(l); let i = laws.findIndex((x) => x.k === k); if (i < 0) { i = laws.length; laws.push({ k, l }); } return i; });
  const sets = []; for (let k = 1; k < lanes; k++) sets.push([k, Array.from({ length: N }, (_, b) => b).filter((b) => k & (1 << b))]);
  const passes = Math.ceil(N / 4), fp = field ? Math.ceil(V / 255) : 0, rec = (d) => 16 + 32 * d * lanes;
  const tabs = 2 * laws.length * (1024 + sets.reduce((s, [, b]) => s + rec(1 << b.length), 0)) + (field ? 2 * 15 * N * (fp * 1024 + V * rec(2)) : 0);
  const groups = Math.ceil((TAB + tabs) / 64) * 64, start = Math.ceil((groups + 4 * count * (passes + N * fp)) / 64) * 64, pages = Math.max(160, Math.ceil((start + 2 * size) / PAGE)); if (pages > 65536) throw new RangeError('past 4 GB');
  const memory = new WebAssembly.Memory({ initial: pages, maximum: pages, shared: true }), module = new WebAssembly.Module(bin), w = new WebAssembly.Instance(module, { env: { memory } }).exports;
  const words = new Uint32Array(memory.buffer), f = new Float64Array(memory.buffer); let p = TAB;
  const index = () => { const at = p; p += 1024; return at; };
  const put = (at, bits, M, inv) => { const d = 1 << bits.length, dep = Array.from({ length: d }, (_, x) => bits.reduce((y, b, i) => y | (((x >> i) & 1) << b), 0)), full = dep[d - 1]; words[at / 4] = p; words[p / 4] = 32 * d; p += 16;
    for (let lane = 0; lane < lanes; lane++) { const i = dep.indexOf(lane & full); for (let j = 0; j < d; j++, p += 32) { words[p / 4] = 16 * ((lane & ~full) | dep[j]); const k = 2 * (inv ? j * d + i : i * d + j); f[p / 8 + 2] = M[k]; f[p / 8 + 3] = inv ? -M[k + 1] : M[k + 1]; } } };
  const tab = laws.map(({ l }) => { const at = [index(), index()]; for (const [k, bits] of sets) { const S = bits.map((b) => N - 1 - b).reverse(); const M = plant.rule ? plant.rule(S, l, m) : ruleOf(S, l, m); for (const inv of [0, 1]) put(at[inv] + 4 * k, bits, M, inv); } return at; });
  // the links: one index a hop, a walker, a pass of 255 sites and a direction
  const ftab = field ? BEAT.map((_, h) => Array.from({ length: N }, (_, j) => Array.from({ length: fp }, (_, b) => { const at = [index(), index()]; for (let s = 255 * b; s < Math.min(V, 255 * b + 255); s++) { const M = Float64Array.from(field(h, j, s).flat(2)); for (const inv of [0, 1]) put(at[inv] + 4 * (1 + s - 255 * b), [N - 1 - j], M, inv); } return at; }))) : null;
  if (p > groups) throw new RangeError('tables');
  const pos = new Uint32Array(N);
  for (let i = 0; i < count; i++) { let x = i, seen = 0; const B = []; for (let j = 0; j < N; j++) { pos[j] = relative && j === N - 1 ? 0 : x % V; x = Math.floor(x / V); }
    for (let j = 0; j < N; j++) { if (seen & (1 << j)) continue; let k = 0; for (let t = j; t < N; t++) if (pos[j] === pos[t]) { k |= 1 << (N - 1 - t); seen |= 1 << t; } B.push(k); }
    for (let q = 0; q < passes; q++) words[groups / 4 + q * count + i] = B.slice(4 * q, 4 * q + 4).reduce((a, k) => a * 256 + k, 0);
    if (field) for (let j = 0; j < N; j++) for (let b = 0; b < fp; b++) { const s = pos[j] - 255 * b; words[groups / 4 + (passes + j * fp + b) * count + i] = s >= 0 && s < 255 ? s + 1 : 0; } }
  const pool = []; for (let id = 0; workers > 1 && id < workers; id++) pool.push(new Worker(fileURLToPath(import.meta.url), { workerData: { kind: 'crew', module, memory, id, workers, count } })); await Promise.all(pool.map(wait));
  const exec = async (plan) => { if (workers === 1) run(w, memory, 0, 1, count, plan); else await Promise.all(pool.map((x) => { const d = wait(x); x.postMessage(plan); return d; })); };
  let src = start, dst = start + size;
  function steps(h, inv, par) { const fr = Math.floor(h / 5), r = h % 5, a = (fr + Math.min(r, 4 - r)) % 3, wt = r === 2 ? 2 : 1, lo = evenSector ? (wt === 2 ? 1 : par[a]) : wt, hi = evenSector ? (wt === 2 ? 1 : 1 - par[a]) : wt; par[a] ^= wt % 2;
    const meet = () => Array.from({ length: passes }, (_, q) => ['c', src, bytes, groups + 4 * count * q, tab[lawOf[h]][inv ? 1 : 0]]);
    const link = (j) => (field ? Array.from({ length: fp }, (_, b) => ['c', src, bytes, groups + 4 * count * (passes + j * fp + b), ftab[h][j][b][inv ? 1 : 0]]) : []), plan = [];
    if (inv) plan.push(...meet());
    for (let t = 0; t < N; t++) { const j = inv ? N - 1 - t : t, anchor = relative && j === N - 1; if (inv) plan.push(...link(j)); plan.push(['s', src, dst, (anchor ? 1 : V ** j) * side ** a, side, a, lo, hi, inv ? 1 : 0, bytes, 16 << (N - 1 - j), anchor ? N : 0, anchor ? -momentum[a] * wt : 0]); [src, dst] = [dst, src]; if (!inv) plan.push(...link(j)); }
    if (!inv) plan.push(...meet()); return plan; }
  return { N, L, side, V, count, lanes, size, bytes, memory, w, tables: [TAB, p], start, laws: laws.length,
    get state() { return new Float64Array(memory.buffer, src, size / 8); },
    async beat({ inv = false, onHop = null } = {}) { const par = [0, 0, 0]; if (!onHop) { const plan = []; for (let s = 0; s < 15; s++) plan.push(...steps(inv ? 14 - s : s, inv, par)); await exec(plan); return; }
      for (let s = 0; s < 15; s++) { const h = inv ? 14 - s : s; await exec(steps(h, inv, par)); onHop(h, this.state); } },
    step(h, inv, par) { return steps(h, inv, par); }, exec, close: () => Promise.all(pool.map((x) => x.terminate())) }; }
// the ruled law: every walker reads by pi/60, two walkers by pi/60 times the product of their charges
export const ruled = (q, t = Math.PI / 60) => ({ read: q.map(() => [C60, S60]), meet: q.map((a) => q.map((b) => (a * b === 1 ? [C60, S60] : a * b === -1 ? [C60, -S60] : [Math.cos(t * a * b), Math.sin(t * a * b)]))) });
