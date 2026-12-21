// The water cube's gate: the page runs the pinned reader kernel and draws only the kernel's marks.
//
// Node only, no browser. It imports the page's own host module (./cube.mjs) and the mark loader the
// page uses (../holon-draw/kernel.js), runs them on the served copy of the kernel
// (../holon-draw/kernel_reader_simd.wasm), and reads the page (./index.html) as text. Fourteen checks,
// each printed as `W-nn: GREEN <number>` or `W-nn: RED <number>`, then its planted fault, run in the
// same process: `W-nn plant: CONVICTED` when the fault turns the check RED, `ESCAPED` when it does not.
// Exit 0 only when every check is GREEN and every plant is convicted; else 1.
//
// No pinned decimals from a scratch run: each read is compared with a reference written here, by a
// second author (a plain hop, a plain reduce, the Bessel series, a sort), to a bar derived from a count
// of roundings, u = 2^-53. The bars:
//   4 n u, n = 45 hops out and back (W-08): a hop on axis x or y rounds twice per component, the walk
//     keeps the 2-norm of an error, the state has norm 1 (SPEC_READER.md section 8, the count).
//   12 L^3 u (W-10, W-11, W-12): a sum of 12 L^3 terms of total size at most 1.
//
//   W-01 the pin: the served copy's size and sha256 equal KERNEL; the written-out SHA-256 agrees with
//        node:crypto; the engine's copy is the same bytes where it exists. Plant: one byte flipped.
//   W-02 the ABI: no imports, a memory, every adapter name with its parameter count, the beat as the
//        kernel states it, side 54 taken. Plant: one export dropped; boot must name it.
//   W-03 the page's wiring: every id it asks for exists; it imports only the module, the drawer and
//        the loader; it names no export and no retired file, and formats no number. Plant: rs_put52(.
//   W-04 the records, over every scene, tier choice, budget and kind of weight. Plant: a kind byte 0.
//   W-05 the colours the page shows are the record's bytes. Plant: the comparison in B, G, R order.
//   W-06 fifteen hops are one beat: the page's steps against fd_beat. Plant: fourteen hops.
//   W-07 a hop is the plain hop, bit for bit, at side 6. Plant: hop 2 of the reference moves 1 site.
//   W-08 the run reverses: 45 hops out and 45 back. Plant: back one hop short.
//   W-09 a read moves nothing: 30 hops with every kind of read between, against none. Plant: a hop more.
//   W-10 the push swings and comes back whole, on its closed form, on three axes. Plant: a period of
//        ten frames.
//   W-11 what the reader keeps equals the plain reduce. Plant: the reduce scaled by 1/27.
//   W-12 the reader's tier is the finest that fits its budget; the drawn share is the heaviest blocks'.
//        Plant: the module's allocator starting at tier 1.
//   W-13 every number on the page resolves: each record's string is in its file, each calc recomputes,
//        each campaign is in CAMPAIGNS.md, no digit stands unmarked. Plant: a row citing 1.002e-3.
//   W-14 the words: no hedge, no sentence over fifteen words where a reader starts, lang, viewport, no
//        session path. Plant: "might" in the lede.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const t0 = performance.now();
const html = readFileSync(join(here, 'index.html'), 'utf8');
const cubeSrc = readFileSync(join(here, 'cube.mjs'), 'utf8');
const gateSrc = readFileSync(fileURLToPath(import.meta.url), 'utf8');
const C = await import(pathToFileURL(join(here, 'cube.mjs')).href);
const { loadKernel } = await import(pathToFileURL(join(here, '..', 'holon-draw', 'kernel.js')).href);
const servedPath = join(here, '..', 'holon-draw', C.KERNEL.file);
const enginePath = join(root, 'engine', 'kernel', C.KERNEL.file);
const bytes = new Uint8Array(readFileSync(servedPath));
const u = 2 ** -53;
const simd = WebAssembly.validate(C.SIMD_PROBE);

let reds = 0, escaped = 0;
const say = (id, ok, num) => { if (!ok) reds++; console.log(`${id}: ${ok ? 'GREEN' : 'RED'} ${num}`); };
const plant = (id, convicted, num) => { if (!convicted) escaped++; console.log(`${id} plant: ${convicted ? 'CONVICTED' : 'ESCAPED'} ${num}`); };
const e2 = (x) => x.toExponential(2);
const run = async (id, fn) => { try { return await fn(); } catch (err) { say(id, false, 'threw: ' + (err && err.message)); return null; } };

const cube = await C.boot(bytes, loadKernel, simd);
const { x } = cube;
const hdr = () => new DataView(cube.k.memory.buffer, x.headerPtr(), 256);
const res = (i) => hdr().getFloat64(32 + 8 * i, true);

// ---- references (second author) ------------------------------------------------------------------
const HOPS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
/** One conditional shift of the free walk: twelve f64 a site, component 2 (3 spin + copy). */
const hopRef = (src, axis, w, L) => {
  const V = L ** 3, dst = new Float64Array(src.length), str = [1, L, L * L][axis];
  for (let i = 0; i < V; i++) {
    const co = Math.floor(i / str) % L, from = i + ((co - w + L) % L - co) * str, to = i + ((co + w) % L - co) * str;
    for (let c = 0; c < 3; c++) {
      const U = (s) => [src[12 * s + 2 * c], src[12 * s + 2 * c + 1], src[12 * s + 6 + 2 * c], src[12 * s + 6 + 2 * c + 1]];
      const a = U(from), b = U(to);
      let pu, pd, mu, md;
      if (axis === 2) { pu = [a[0], a[1]]; pd = [0, 0]; mu = [0, 0]; md = [b[2], b[3]]; }
      else if (axis === 0) { const h = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2]; pu = h; pd = h; const g = [(b[0] - b[2]) / 2, (b[1] - b[3]) / 2]; mu = g; md = [-g[0], -g[1]]; }
      else { const h = [(a[0] + a[3]) / 2, (a[1] - a[2]) / 2]; pu = h; pd = [-h[1], h[0]]; const g = [(b[0] - b[3]) / 2, (b[1] + b[2]) / 2]; mu = g; md = [g[1], -g[0]]; }
      dst[12 * i + 2 * c] = pu[0] + mu[0]; dst[12 * i + 2 * c + 1] = pu[1] + mu[1];
      dst[12 * i + 6 + 2 * c] = pd[0] + md[0]; dst[12 * i + 6 + 2 * c + 1] = pd[1] + md[1];
    }
  }
  return dst;
};
/** One level of the 27-to-1 reduce: amplitudes summed and scaled, fine weights summed. */
const reduceRef = (f, W, M, R = 0.19245008972987526) => {
  const N = M / 3, g = new Float64Array(12 * N ** 3), w = new Float64Array(N ** 3);
  for (let Z = 0; Z < N; Z++) for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) {
    const o = X + N * (Y + N * Z);
    for (let dz = 0; dz < 3; dz++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
      const i = (3 * X + dx) + M * ((3 * Y + dy) + M * (3 * Z + dz));
      for (let c = 0; c < 12; c++) g[12 * o + c] += f[12 * i + c];
      w[o] += W[i];
    }
    for (let c = 0; c < 12; c++) g[12 * o + c] *= R;
  }
  return { f: g, W: w, M: N };
};
const siteW = (f) => { const V = f.length / 12, W = new Float64Array(V); for (let i = 0; i < V; i++) { let s = 0; for (let c = 0; c < 12; c++) s += f[12 * i + c] * f[12 * i + c]; W[i] = s; } return W; };
const keptRef = (f, L, j, R) => {
  let v = { f, W: siteW(f), M: L };
  for (let t = 0; t < j; t++) v = reduceRef(v.f, v.W, v.M, R);
  let kept = 0, all = 0;
  for (let i = 0; i < v.W.length; i++) { let s = 0; for (let c = 0; c < 12; c++) s += v.f[12 * i + c] * v.f[12 * i + c]; kept += s; all += v.W[i]; }
  return kept / all;
};
const J1 = (z) => { let s = 0, t = z / 2; for (let k = 0; k < 40; k++) { s += t; t *= -(z * z / 4) / ((k + 1) * (k + 2)); } return s; };
const sameBytes = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
const fieldBytes = () => new Uint8Array(cube.field().buffer, cube.field().byteOffset, 96 * cube.L ** 3).slice();

// ---- W-01 the pin ---------------------------------------------------------------------------------
await run('W-01', async () => {
  const check = async (b) => {
    const sha = createHash('sha256').update(b).digest('hex');
    let refusal = null;
    try { await C.boot(b, loadKernel, simd); } catch (err) { refusal = err.refusal || String(err); }
    const ok = b.byteLength === C.KERNEL.size && sha === C.KERNEL.sha256 && C.sha256js(b) === sha && refusal === null;
    return { ok, sha, refusal };
  };
  const r = await check(bytes);
  let engine = 'engine copy absent';
  let engineOk = true;
  if (existsSync(enginePath)) { const eb = readFileSync(enginePath); engineOk = sameBytes(eb, bytes) === 0 && eb.length === bytes.length; engine = engineOk ? 'engine copy the same bytes' : 'engine copy DIFFERS'; }
  say('W-01', r.ok && engineOk, `sha256 ${r.sha.slice(0, 8)}…${r.sha.slice(-4)}, ${C.fmtInt(bytes.byteLength)} bytes, written-out SHA-256 agrees; ${engine}`);
  const flipped = bytes.slice(); flipped[9000] ^= 1;
  const p = await check(flipped);
  plant('W-01', !p.ok && p.refusal === 'digest', `byte 9,000 flipped: boot refused with '${p.refusal}'`);
});

// ---- W-02 the ABI -------------------------------------------------------------------------------
await run('W-02', async () => {
  const mod = new WebAssembly.Module(bytes);
  const imports = WebAssembly.Module.imports(mod).length, exports = WebAssembly.Module.exports(mod);
  const missing = C.missingExport(cube.k.exports);
  const beatOk = cube.beat.every((h, p) => h.axis === HOPS[p][0] && h.sites === HOPS[p][1]);
  const ok = imports === 0 && exports.some((e) => e.kind === 'memory') && missing === null && beatOk && cube.sides.includes(54);
  say('W-02', ok, `${imports} imports, ${exports.length} exports, ${Object.keys(C.ABI).length} adapter names present with their parameter counts; the beat from rd_hopcode is the reference's; sides ${cube.sides.join(', ')}`);
  const drop = C.ABI.mode[0];
  const lacking = (src, opts) => loadKernel(src, opts).then((k) => { const ex = { ...k.exports }; delete ex[drop]; return { ...k, exports: ex }; });
  let named = null;
  try { await C.boot(bytes, lacking, simd); } catch (err) { named = err.refusal === 'export' ? err.detail : null; }
  const m2 = C.missingExport((() => { const ex = { ...cube.k.exports }; delete ex[drop]; return ex; })());
  plant('W-02', m2 === drop && named === drop, `${drop} dropped: the check names ${m2}, boot refused naming ${named}`);
});

// ---- W-03 the page's wiring -----------------------------------------------------------------------
const wiring = (page, mod) => {
  const faults = [];
  const ids = [...new Set([...page.matchAll(/(?:getElementById|\$)\(\s*['"]([\w-]+)['"]\s*\)/g)].map((m) => m[1]))];
  for (const id of ids) if (!new RegExp(`\\bid="${id}"`).test(page)) faults.push('no element #' + id);
  const imports = [...page.matchAll(/\bimport\s+[^;]*?\bfrom\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const allowed = ['./cube.mjs', '../holon-draw/draw.js', '../holon-draw/kernel.js'];
  if (imports.length !== 3 || !allowed.every((a) => imports.includes(a))) faults.push('imports ' + imports.join(' '));
  if (/\bimport\s*\(/.test(page)) faults.push('a dynamic import');
  for (const s of ['holon_render.wasm', 'fluid3d', 'holon_km_', 'holon_mw_']) for (const [n, t] of [['index.html', page], ['cube.mjs', mod]]) if (t.includes(s)) faults.push(n + ' names ' + s);
  if (/\b(?:rs|rd|fd)_[a-z0-9_]+\s*\(/.test(page) || /\b(?:rs|rd|fd)_[a-z0-9_]+/.test(page)) faults.push('index.html names a kernel export');
  if (/rs_marks_begin/.test(mod)) faults.push('cube.mjs begins the kernel\'s buffer');
  if (/\b(?:toFixed|toPrecision|toExponential)\b/.test(page)) faults.push('index.html formats a number');
  return { ok: faults.length === 0, faults, ids: ids.length, imports: imports.length };
};
await run('W-03', async () => {
  const r = wiring(html, cubeSrc);
  say('W-03', r.ok, r.ok ? `${r.ids} ids found, ${r.imports} imports (the module, the drawer, the loader), no export named, no number formatted in the page` : r.faults.join('; '));
  const p = wiring(html + '\n<script>rs_put52(</script>', cubeSrc);
  plant('W-03', !p.ok, `page text with rs_put52( appended: ${p.faults.join('; ')}`);
});

// ---- W-04 the records -----------------------------------------------------------------------------
const recordFaults = (r) => {
  const f = [], L = cube.L, k = cube.k, { bytes: b, count } = k.marks(), dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const refusal = k.refusal();
  if (refusal !== null || r.refusal !== null) f.push('refusal ' + JSON.stringify(refusal));
  const cap = r.lit <= r.budget ? r.budget + C.BOX_LINES : r.budget;
  if (count !== r.count || r.count !== r.balls + r.lines || count > C.MAX_MARKS) f.push('count ' + count);
  if (r.balls !== Math.min(r.lit, cap)) f.push(`balls ${r.balls} of lit ${r.lit} at cap ${cap}`);
  if (r.lines !== (r.lit <= r.budget ? C.BOX_LINES : 0)) f.push('lines ' + r.lines);
  const edge = 3 ** r.tier / L, rmax = Math.fround(C.FILL * edge) * (1 + 2 ** -23), vol = (L / 3 ** r.tier) ** 3;
  let prev = Infinity;
  for (let i = 0; i < r.balls; i++) {
    const o = 52 * i, rad = dv.getFloat32(o + 12, true), tag = dv.getUint32(o + 44, true);
    if (b[o + 48] !== 7 || b[o + 43] !== 255 || b[o + 49] !== r.tier || b[o + 50] !== (r.balls > 512 ? 2 : 0) || b[o + 51] !== 0) { f.push('ball ' + i + ' bytes'); break; }
    if (!(rad > 0 && rad <= prev && rad <= rmax)) { f.push(`ball ${i} radius ${rad}`); break; }
    if (dv.getFloat32(o + 16, true) !== Math.fround(edge)) { f.push('ball ' + i + ' edge'); break; }
    if ([0, 4, 8].some((q) => !(Math.abs(dv.getFloat32(o + q, true)) < 0.5))) { f.push('ball ' + i + ' outside the box'); break; }
    if (!(tag >= 1 && tag <= vol)) { f.push('ball ' + i + ' tag ' + tag); break; }
    prev = rad;
  }
  const want = new Set();
  for (const p of [-0.5, 0.5]) for (const q of [-0.5, 0.5]) { want.add(`-0.5,${p},${q}|0.5,${p},${q}`); want.add(`${p},-0.5,${q}|${p},0.5,${q}`); want.add(`${p},${q},-0.5|${p},${q},0.5`); }
  for (let i = r.balls; i < count; i++) {
    const o = 52 * i, g = (q) => dv.getFloat32(o + q, true);
    const key = `${g(0)},${g(4)},${g(8)}|${g(24)},${g(28)},${g(32)}`;
    if (b[o + 48] !== 2 || dv.getUint32(o + 44, true) !== 0 || g(12) !== Math.fround(C.BOX_WIDTH) || !want.delete(key)) { f.push('line ' + i); break; }
  }
  if (r.lines === C.BOX_LINES && want.size !== 0) f.push('box edges missing ' + want.size);
  return f;
};
await run('W-04', async () => {
  let reads = 0, faults = [], largest = 0;
  for (const scene of C.SCENES) for (const hop of [0, 7]) {
    cube.start(scene, 18, 1);
    cube.step(hop);
    for (const show of [1, 2]) for (const choice of [-1, 0, 1, 2]) for (const budget of C.BUDGETS) {
      const r = cube.read(budget, choice, show);
      reads++; largest = Math.max(largest, r.count);
      const f = recordFaults(r);
      if (f.length) faults.push(`${scene} hop ${hop} show ${show} choice ${choice} budget ${budget}: ${f[0]}`);
    }
  }
  say('W-04', faults.length === 0, faults.length ? faults.slice(0, 3).join('; ') : `${reads} reads, refusal null on each; balls kind 7 heaviest first, inside the box, radius at most ${C.FILL} of the block; the box's 12 lines whenever the lit blocks fit; at most ${C.fmtInt(largest)} records`);
  cube.start('stripes', 18, 1);
  const r = cube.read(2036, -1, 2);
  new Uint8Array(cube.k.memory.buffer, x.marksPtr(), 52)[48] = 0;
  const pf = recordFaults(r);
  plant('W-04', pf.length > 0, `kind byte 0 written into record 0: ${pf[0]}`);
});

// ---- W-05 the colours ------------------------------------------------------------------------------
const colourCheck = (order) => {
  const f = [], rec = (i) => cube.k.decode(i).rgba, same = (a, b) => order(a).every((v, i) => v === b[i]);
  for (let c = 0; c < 3; c++) {
    cube.start('site', 18, 1);
    const fld = cube.field(), mid = 12 * (9 + 18 * (9 + 18 * 9));
    const v = fld.slice(mid, mid + 12); fld.fill(0, mid, mid + 12); fld[mid + 2 * c] = Math.hypot(v[0], v[1], v[6], v[7]);
    cube.read(2036, 0, 1);
    if (!same(cube.colours.copy[c], rec(0)) || rec(0)[3] !== 255) f.push(`copy ${c}: shown ${cube.colours.copy[c]}, record ${rec(0)}`);
  }
  cube.start('site', 18, 1);
  let r = cube.read(2036, 1, 2);
  if (!same(cube.colours.dropped, rec(0)) || rec(0)[3] !== 255) f.push(`dropped: shown ${cube.colours.dropped}, record ${rec(0)}`);
  if (!same(C.BOX_RGB, rec(r.balls)) || rec(r.balls)[3] !== 255) f.push(`box: shown ${C.BOX_RGB}, record ${rec(r.balls)}`);
  for (const [n, t] of [['index.html', html], ['cube.mjs', cubeSrc]]) {
    for (const hex of ['38bdf8', 'f59e0b', '34d399', 'f43f5e', 'f8bd38', '0b9ef5', '99d334', '5e3ff4']) if (t.toLowerCase().includes(hex)) f.push(n + ' holds ' + hex);
    if (/\+\s*44\b/.test(t)) f.push(n + ' reads + 44');
  }
  return f;
};
await run('W-05', async () => {
  const f = colourCheck((a) => [...a]);
  say('W-05', f.length === 0, f.length ? f.join('; ') : `the three copy colours, the dropped colour and the box's colour the page shows are bytes 40..42 of the kernel's records (${cube.colours.copy.map((c) => c.join(' ')).join(' / ')} / ${cube.colours.dropped.join(' ')} / ${C.BOX_RGB.join(' ')}); no colour literal; no read at + 44`);
  const p = colourCheck((a) => [a[2], a[1], a[0]]);
  plant('W-05', p.length > 0, `compared in B, G, R order: ${p[0]}`);
});

// ---- W-06 fifteen hops are one beat ---------------------------------------------------------------------
await run('W-06', async () => {
  const beatCheck = (hops) => {
    cube.start('packet', 18, 1);
    const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
    if (e.fd_init(18, 1, 0, -1 / 3, 0) !== 0) throw new Error('fd_init');
    new Uint8Array(e.memory.buffer, e.fd_field_ptr(), 96 * 18 ** 3).set(fieldBytes());
    for (let i = 0; i < hops; i++) cube.step(1);
    e.fd_beat(1);
    return sameBytes(fieldBytes(), new Uint8Array(e.memory.buffer, e.fd_field_ptr(), 96 * 18 ** 3));
  };
  const d = beatCheck(15);
  say('W-06', d === 0, `packet, side 18: fifteen of the page's steps against fd_beat(1) on a second instance, ${d} differing bytes of ${C.fmtInt(96 * 18 ** 3)}`);
  const p = beatCheck(14);
  plant('W-06', p !== 0, `fourteen steps: ${C.fmtInt(p)} differing bytes`);
});

// ---- W-07 a hop is the plain hop --------------------------------------------------------------------
await run('W-07', async () => {
  const hopCheck = (table) => {
    const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports, L = 6, V = L ** 3;
    if (e.rd_init(L, 1, 0, 1, 0, -1 / 3, 0) !== 0) throw new Error('rd_init');
    let seed = 7, ref = new Float64Array(12 * V);
    for (let i = 0; i < ref.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; ref[i] = seed / 2 ** 32 - 0.5; }
    new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * V).set(ref);
    let worst = 0, differing = 0;
    for (let h = 0; h < 15; h++) {
      e.rd_hop(1);
      ref = hopRef(ref, table[h][0], table[h][1], L);
      const k = new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * V);
      for (let i = 0; i < ref.length; i++) { const d = Math.abs(k[i] - ref[i]); if (d > 0) differing++; if (d > worst) worst = d; }
    }
    return { worst, differing };
  };
  const r = hopCheck(HOPS);
  say('W-07', r.differing === 0, `side 6, random state of seed 7, every one of 15 hops: worst difference ${e2(r.worst)}, ${r.differing} differing numbers`);
  const bad = HOPS.map((h, p) => (p === 2 ? [h[0], 1] : h));
  const p = hopCheck(bad);
  plant('W-07', p.differing > 0, `hop 2 of the reference moving 1 site: worst ${e2(p.worst)}`);
});

// ---- W-08 the run reverses -----------------------------------------------------------------------------
await run('W-08', async () => {
  const bar = 4 * 45 * u;
  const back = (n) => { cube.start('stripes', 18, 1); cube.step(45); cube.step(-n); return cube.worstFromStart(); };
  const w = back(45);
  say('W-08', w <= bar, `stripes, 45 steps out and 45 back: worst component difference ${e2(w)}, bar 4 n u = ${e2(bar)}`);
  const p = back(44);
  plant('W-08', !(p <= bar), `back one step short: ${e2(p)}`);
});

// ---- W-09 a read moves nothing --------------------------------------------------------------------------
await run('W-09', async () => {
  const walk = (hops, reads) => {
    cube.start('stripes', 18, 1);
    const budgets = [0, 1, 27, 65, 512, 1024, 2036];
    for (let h = 0; h < hops; h++) {
      cube.step(1);
      if (reads) { cube.read(budgets[h % budgets.length], [-1, 0, 1, 2][h % 4], 1 + (h % 2)); cube.reads(); cube.fieldDigest(); }
    }
    return { b: fieldBytes(), d: cube.fieldDigest() };
  };
  const a = walk(30, true), b = walk(30, false), n = sameBytes(a.b, b.b);
  say('W-09', n === 0, `30 steps with a read after each (budgets 0 to 2,036, every tier choice, both kinds of weight) against 30 with none: ${n} differing bytes, field digest ${a.d}`);
  const c = walk(31, false), m = sameBytes(a.b, c.b);
  plant('W-09', m !== 0, `one step more in the plain run: ${C.fmtInt(m)} differing bytes`);
});

// ---- W-10 the push swings and comes back whole ------------------------------------------------------------
await run('W-10', async () => {
  const L = 18, bar = 12 * L ** 3 * u;
  const swingCheck = (periodSites) => {
    let worst = 0, other = 0, back = 0;
    const at = {};
    for (const b of [1, 2, 0]) {
      cube.start('stripes', L, b);
      const { a } = cube.axes(b), m = [0, 0, 0];
      m[b] = 1;
      let d = 0;
      const J0 = cube.swing();
      for (let h = 0; h <= 45; h++) {
        const J = cube.swing();
        worst = Math.max(worst, Math.abs(J - (-J1(2 * C.PUSH * Math.cos(2 * Math.PI * d / periodSites)))));
        for (const s of [a, b]) { x.mode(0, m[0], m[1], m[2], s); other = Math.max(other, Math.abs(res(2))); }
        if ([1, 15, 30, 45].includes(h)) (at[h] ||= []).push(J);
        if (h === 45) back = Math.max(back, Math.abs(J - J0));
        if (h < 45) { cube.step(1); if (HOPS[h % 15][0] === b) d += HOPS[h % 15][1]; }
      }
    }
    const agree = [15, 30, 45].every((h) => Math.max(...at[h]) - Math.min(...at[h]) <= bar);
    const differ = Math.max(...at[1]) - Math.min(...at[1]) > bar;
    return { ok: worst <= bar && other <= bar && back <= bar && agree && differ, worst, other, back, agree, differ, J0: at[1] };
  };
  const r = swingCheck(L);
  say('W-10', r.ok, `stripes, push ${C.PUSH}, axes y, z, x: the swing against -J1(0.8 cos(2 pi d / 18)) at every step 0 to 45, worst ${e2(r.worst)}; the other two spin parts ${e2(r.other)}; back at step 45 to ${e2(r.back)}; the three agree at steps 15, 30, 45 and differ at step 1; bar 12 L^3 u = ${e2(bar)}`);
  const p = swingCheck(20);
  plant('W-10', !p.ok, `the closed form with a period of ten frames: worst ${e2(p.worst)}`);
});

// ---- W-11 what the reader keeps --------------------------------------------------------------------------
await run('W-11', async () => {
  const L = 18, bar = 12 * L ** 3 * u;
  const keptCheck = (R) => {
    let worst = 0, over = 0, n = 0;
    const stripes1 = [];
    for (const scene of C.SCENES) {
      cube.start(scene, L, 1);
      let done = 0;
      for (const hop of [0, 5, 15, 30, 45]) {
        cube.step(hop - done); done = hop;
        const f = Float64Array.from(cube.field());
        for (const j of [1, 2]) {
          const kept = cube.read(2036, j, 1).kept, ref = keptRef(f, L, j, R);
          worst = Math.max(worst, Math.abs(kept - ref)); over = Math.max(over, kept - 1); n++;
          if (scene === 'stripes' && j === 1 && hop % 15 === 0) stripes1.push(kept);
          if (scene === 'site' && hop === 0) worst = Math.max(worst, Math.abs(kept - (j === 1 ? 1 / 27 : 1 / 729)));
        }
      }
    }
    const flat = Math.max(...stripes1) - Math.min(...stripes1);
    return { ok: worst <= bar && over <= bar && flat <= bar, worst, n, flat, s: stripes1[0] };
  };
  const r = keptCheck(0.19245008972987526);
  say('W-11', r.ok, `${r.n} reads of what the reader keeps (rd_defect) at tiers 1 and 2, three scenes, steps 0 to 45, against the plain reduce: worst ${e2(r.worst)}; the stripes at tier 1 keep ${C.fmt(r.s, 6)} at steps 0, 15, 30, 45 (spread ${e2(r.flat)}); one site keeps 1/27 and 1/729; bar ${e2(bar)}`);
  const p = keptCheck(1 / 27);
  plant('W-11', !p.ok, `the reduce scaled by 1/27: worst ${e2(p.worst)}`);
});

// ---- W-12 the reader's tier --------------------------------------------------------------------------------
await run('W-12', async () => {
  const L = 18, bar = 12 * L ** 3 * u;
  const allocCheck = (c) => {
    const tier = (scene, hop, budget) => { c.start(scene, L, 1); c.step(hop); return c.read(budget, -1, 1).tier; };
    const t = [tier('stripes', 0, 2036), tier('site', 0, 216), tier('site', 15, 216), tier('packet', 0, 8)];
    let worst = 0;
    for (const scene of ['stripes', 'packet']) {
      c.start(scene, L, 1);
      const W = siteW(Float64Array.from(c.field())), all = W.reduce((s, w) => s + w, 0);
      const top = [...W].sort((p, q) => q - p).slice(0, 2036).reduce((s, w) => s + w, 0);
      worst = Math.max(worst, Math.abs(c.read(2036, 0, 1).drawnShare - top / all));
    }
    return { ok: t.join() === '1,0,1,2' && worst <= bar, t, worst };
  };
  const r = allocCheck(cube);
  say('W-12', r.ok, `stripes at 2,036 balls: tier ${r.t[0]}; one site at 216: tier ${r.t[1]} at step 0, tier ${r.t[2]} at step 15; a packet at 8: tier ${r.t[3]}; the drawn share at every site is the heaviest 2,036 sites' to ${e2(r.worst)}`);
  const from = 'for (j = (show === 2 ? 1 : 0); j < tiers; j++)';
  if (cubeSrc.split(from).length !== 2) throw new Error('the allocator line is not in cube.mjs once');
  const P = await import('data:text/javascript,' + encodeURIComponent(cubeSrc.replace(from, 'for (j = (show === 2 ? 1 : 1); j < tiers; j++)')));
  const p = allocCheck(await P.boot(bytes, loadKernel, simd));
  plant('W-12', !p.ok, `the allocator starting at tier 1: tiers ${p.t.join(', ')}`);
});

// ---- W-13 every number on the page resolves ------------------------------------------------------------------
const element = (page, at) => {
  const open = page.slice(at).match(/^<([a-zA-Z][\w-]*)\b[^>]*>/);
  if (!open) return null;
  const tag = open[1], re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = at;
  let depth = 0, m, inner = -1;
  while ((m = re.exec(page))) {
    if (m[1] === '') { depth++; if (inner < 0) inner = re.lastIndex; } else if (--depth === 0) return { tag, open: open[0], start: at, end: re.lastIndex, inner: page.slice(inner, m.index) };
  }
  return null;
};
const byId = (page, id) => { const at = page.search(new RegExp(`<[a-zA-Z][\\w-]*\\b[^>]*\\bid="${id}"`)); return at < 0 ? null : element(page, at); };
const text = (h) => h.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const numbers = (s) => [...s.replace(/−/g, '-').matchAll(/(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:e([+-]?\d+))?(?:\s*×\s*10([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/g)]
  .map((m) => Number(m[1].replace(/,/g, '') + (m[2] || '')) * 10 ** Number(m[3] || 0) * (m[4] ? 10 ** Number([...m[4]].map((c) => (c === '⁻' ? '-' : SUPD.indexOf(c))).join('')) : 1));
const resolve = (page) => {
  const f = [];
  let nSrc = 0, nCalc = 0;
  for (const m of page.matchAll(/<[a-zA-Z][\w-]*\b[^>]*\bdata-src="([^"]+)"[^>]*>/g)) {
    const el = element(page, m.index), find = (m[0].match(/\bdata-find="([^"]*)"/) || [])[1];
    const unq = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const file = join(root, m[1]);
    nSrc++;
    if (find === undefined) { f.push('no data-find on ' + m[1]); continue; }
    if (!existsSync(file)) { f.push('no file ' + m[1]); continue; }
    const body = readFileSync(file, 'utf8'), want = unq(find);
    if (!body.split('\n').some((ln) => ln.includes(want))) { f.push(`${m[1]} has no line with "${want}"`); continue; }
    const shown = numbers(text(el.inner)), held = numbers(want);
    for (const v of shown) if (!held.some((h) => Math.abs(h - v) <= 1e-12 * Math.abs(v))) f.push(`"${text(el.inner)}" shows ${v}, not in "${want}"`);
  }
  for (const m of page.matchAll(/<[a-zA-Z][\w-]*\b[^>]*\bdata-calc="([^"]+)"[^>]*>/g)) {
    const el = element(page, m.index), fn = C.CALC[m[1]];
    nCalc++;
    if (!fn) f.push('no calc ' + m[1]); else if (text(el.inner) !== fn()) f.push(`calc ${m[1]} shows "${text(el.inner)}", recomputed "${fn()}"`);
  }
  const campaigns = readFileSync(join(root, 'CAMPAIGNS.md'), 'utf8');
  const named = [...new Set([...text(page).matchAll(/\bcampaign (\d+)/g)].map((m) => m[1]))];
  for (const n of named) if (!campaigns.includes(`- **${n}.`)) f.push('campaign ' + n + ' is not in CAMPAIGNS.md');
  let tokens = 0;
  for (const id of ['lede', 'legend', 'forced', 'water', 'owed', 'source']) {
    const el = byId(page, id);
    if (!el) { f.push('no #' + id); continue; }
    let inner = el.inner, hit;
    while ((hit = inner.search(/<[a-zA-Z][\w-]*\b[^>]*\bdata-(?:src|calc|live)="/)) >= 0) { const e = element(inner, hit); inner = inner.slice(0, e.start) + ' ' + inner.slice(e.end); }
    const bare = text(inner).replace(/\bcampaign \d+/g, ' ');
    for (const t of bare.split(' ')) if (/[0-9]/.test(t)) { tokens++; f.push(`#${id}: "${t}" stands unmarked`); }
  }
  return { ok: f.length === 0, f, nSrc, nCalc, named, tokens };
};
await run('W-13', async () => {
  const r = resolve(html);
  say('W-13', r.ok, r.ok ? `${r.nSrc} record numbers found in their files, ${r.nCalc} calcs recomputed, campaigns ${r.named.join(', ')} in CAMPAIGNS.md, no digit unmarked` : r.f.slice(0, 4).join('; '));
  const planted = html.replace('<table id="water-rows">', '<table id="water-rows"><tr><td><span data-src="conformance/mesh/FLUID0_PREREG.md" data-find="1.002e-3">1.002e-3</span></td></tr>');
  const p = resolve(planted);
  plant('W-13', planted !== html && !p.ok, `a row citing 1.002e-3 at conformance/mesh/FLUID0_PREREG.md: ${p.f[0]}`);
});

// ---- W-14 the words ------------------------------------------------------------------------------------------
const words = (page) => {
  const f = [];
  const hedge = /\b(may|might|could|perhaps|possibly|suggests|appears|toy|indicative|conditional|input|setting|counterterm|fitted)\b|\bnot yet\b|\bstill to be\b|\bput in\b/gi;
  for (const m of page.matchAll(hedge)) f.push(`"${m[0]}" at line ${page.slice(0, m.index).split('\n').length}`);
  const blocks = [];
  for (const id of ['lede', 'legend']) { const el = byId(page, id); if (el) blocks.push(el.inner); else f.push('no #' + id); }
  for (const id of ['caption', 'reader-note']) { const el = byId(page, id); if (!el) { f.push('no #' + id); continue; } for (const m of el.inner.matchAll(/<p\b/g)) blocks.push(element(el.inner, m.index).inner); }
  let sentences = 0, longest = 0;
  for (const b of blocks) for (const s of text(b).split(/(?<=[.!?])\s+/)) {
    const n = s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    if (!n) continue;
    sentences++; longest = Math.max(longest, n);
    if (n > 15) f.push(`${n} words: "${s}"`);
  }
  if (!/<html\b[^>]*\blang="en"/.test(page)) f.push('no lang="en"');
  if (!/<meta\s+name="viewport"\s+content="width=device-width, initial-scale=1"/.test(page)) f.push('no viewport meta');
  const scratch = ['/t' + 'mp/', 'scratch' + 'pad', 'claude-' + '0'];
  for (const [n, t] of [['index.html', page], ['cube.mjs', cubeSrc], ['smoke.mjs', gateSrc]]) for (const s of scratch) if (t.includes(s)) f.push(n + ' holds a session path');
  return { ok: f.length === 0, f, sentences, longest };
};
await run('W-14', async () => {
  const r = words(html);
  say('W-14', r.ok, r.ok ? `no hedge word; ${r.sentences} sentences where a reader starts, the longest ${r.longest} words; lang en; a viewport meta; no session path` : r.f.slice(0, 4).join('; '));
  const el = byId(html, 'lede'), planted = html.slice(0, el.end - '</section>'.length) + '<p>It might.</p>' + html.slice(el.end - '</section>'.length);
  const p = words(planted);
  plant('W-14', !p.ok, `the lede with "might" added: ${p.f[0]}`);
});

const ok = reds === 0 && escaped === 0;
console.log(`water cube: ${14 - reds} of 14 GREEN, ${14 - escaped} of 14 plants convicted, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(ok ? 0 : 1);
