// KBENCH-1 scene 1, the kernel: kernel.wasm, D1 + A1 (SPEC_D1 section 8, SPEC_A1 section 7). Per rendered frame d1_frame(dt),
// d1_draw_build(1.0), then acuity_apply() (the HOST calls it after the tier's build; D1_WAT_NOTES). The camera block is the Rust
// scene's own, written by the shipped wasm's hl_acucam (cull = 0) and handed in by the probe (kbench.mjs passes it in `cam=`); it is
// written ONCE at setup, as the camera is fixed. `cull=1` in the page's query flips the block's cull word (the second series).
// The host then reads the acuity output (ACUTAB rows, ACUBUF records: what the page would draw after acuity) with typed-array views
// on wasm memory (no copy) and hands it to the SAME draw.js. The tile settings (params) are the kernel's own, read from its header
// at $D1HEAD + 0x100 + 0x100 i + 0x30. This file is the engine-specific glue counted in M1.

// order-free hash of 52-byte records (the same function as engine_rust.js: the sum of 32-bit FNV-1a per record)
function recordSetHash(bytes) {
  let s = 0;
  for (let o = 0; o + 52 <= bytes.length; o += 52) { let h = 0x811c9dc5; for (let j = 0; j < 52; j++) h = Math.imul(h ^ bytes[o + j], 0x01000193); s = (s + (h >>> 0)) >>> 0; }
  return s;
}
// FNV-1a 64 over bytes, as (hi, lo) 32-bit halves (Frame::digest's fold; the prime is 2^40 + 0x1B3)
function fnv(st, a) {
  let hi = st[0], lo = st[1];
  for (let i = 0; i < a.length; i++) {
    lo = (lo ^ a[i]) >>> 0;
    const p = lo * 0x1b3, nlo = p % 4294967296, carry = (p - nlo) / 4294967296;
    hi = (Math.imul(hi, 0x1b3) + (lo << 8) + carry) >>> 0; lo = nlo;
  }
  st[0] = hi; st[1] = lo;
}

// per-kind multiset signature of 52-byte records: count, the sum of a 32-bit FNV-1a and the sum of a second 32-bit hash (different seed and prime), each mod 2^32
function addSet(map, kind, bytes) {
  const e = map[kind] || (map[kind] = [0, 0, 0]);
  for (let o = 0; o + 52 <= bytes.length; o += 52) { let h = 0x811c9dc5, g = 0x9747b28c; for (let j = 0; j < 52; j++) { h = Math.imul(h ^ bytes[o + j], 0x01000193); g = Math.imul(g ^ bytes[o + j], 0x5bd1e995) ^ (g >>> 15); } e[0]++; e[1] = (e[1] + (h >>> 0)) >>> 0; e[2] = (e[2] + (g >>> 0)) >>> 0; }
}
const setString = (map) => Object.keys(map).sort((a, b) => a - b).map((k) => `${k}:${map[k].join(":")}`).join(";");

export async function create({ P, W, H, gl, drawer, cam }) {
  const bytes = await (await fetch("./kernel.wasm")).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const k = instance.exports;
  const mem = k.memory;
  const initialBytes = mem.buffer.byteLength;
  k.d1_new();
  const buf = mem.buffer; // min = max: it never changes (checked at the end by memBytes)
  const drawPtr = k.draw_ptr(), tab = k.draw_tab(), head = k.d1_head_ptr();
  const acuPtr = k.acu_ptr(), acuTab = k.acu_tab(), acuCert = k.acu_cert();
  const cull = P.cull ? 1 : 0;
  const hasCam = !!(cam && cam.acam);
  if (hasCam) { // the camera block, once: every byte but `enable` first, `enable` last (SPEC_A1 section 1)
    const b = new Uint8Array(buf, k.acu_cam(), 0x180), src = Uint8Array.from(cam.acam);
    b.set(src.subarray(4), 4); new DataView(buf).setInt32(k.acu_cam() + 0xC8, cull, true); b.set(src.subarray(0, 4));
  }
  const recs = new Uint8Array(buf, acuPtr, 0x340000), preRecs = new Uint8Array(buf, drawPtr, 0x340000);
  const tabU32 = new Uint32Array(buf, acuTab, 256 * 6), tabU8 = new Uint8Array(buf, acuTab, 256 * 24);
  const preTabU32 = new Uint32Array(buf, tab, 64 * 6), preTabU8 = new Uint8Array(buf, tab, 64 * 24);
  const cert = new DataView(buf, acuCert, 0x50);
  const settings = [0, 1].map((i) => new Float32Array(buf, head + 0x100 + 0x100 * i + 0x30, 32));
  const vp = new Float32Array(cam ? cam.vp : 16);
  const offsets = [[0, 0, 0], [0, 0, 0]];
  const resident = P.kmode !== "bytes";
  let h = -1, rows = 0, count = 0, lastApply = 0;
  const batches = [], pool = [];
  const TILE0 = 0x52000100;

  return {
    name: "kernel",
    home: cam ? cam.home : null,
    // M3, first half: d1_frame(dt) = Grid::advance (SPEC_D1 section 3.2). Returns 1 on a frame that takes an engine step.
    advance(dt) { return k.d1_frame(dt); },
    // M3, second half: d1_draw_build(weight) = Grid::tiles_in + the draw buffer (sections 5, 5.6), then acuity_apply() (SPEC_A1: the
    // level of every mark, the certificate, and with cull = 1 the cull). No store of the camera block here: it was written at setup.
    build() {
      k.d1_draw_build(1.0); lastApply = hasCam ? k.acuity_apply() : -1;
      if (lastApply >= 0 && P.plant === "dropmark") { const r = k.acu_rows() - 1; tabU32[r * 6 + 3]--; } // the plant: one record fewer reaches the page
      if (lastApply >= 0 && P.plant === "colour") { recs[tabU32[2] * 52 + 40] ^= 0x55; }                // the plant: one colour byte (rgba[0]) of the first record changed
      return lastApply;
    },
    // untimed: the per-kind multiset signature of what the kernel hands the page after acuity (KG1 part 2)
    kindSets() { const map = {}; const rr = lastApply >= 0 ? k.acu_rows() : 0; for (let r = 0; r < rr; r++) addSet(map, tabU8[r * 24 + 18], recs.subarray(tabU32[r * 6 + 2] * 52, (tabU32[r * 6 + 2] + tabU32[r * 6 + 3]) * 52)); return setString(map); },
    // M4: the host's reads of the acuity row table, the buffer update (resident) or the per-batch subarrays (bytes mode),
    // the depth clear and drawer.draw. No copy of records on the JS side. Without a camera block (no probe) the draw buffer is used.
    submit() {
      const post = lastApply >= 0, R = post ? tabU32 : preTabU32, R8 = post ? tabU8 : preTabU8, RR = post ? recs : preRecs;
      count = post ? k.acu_count() : k.draw_count(); rows = post ? k.acu_rows() : k.draw_rows();
      let view = null;
      if (resident) {
        view = RR.subarray(0, count * 52);
        if (h < 0) h = drawer.resident(view); else drawer.update(h, view);
      }
      batches.length = 0;
      for (let r = 0; r < rows; r++) {
        const b = pool[r] || (pool[r] = { screen: false });
        const o = r * 6, ti = (R[o] - TILE0) & 1, first = R[o + 2], n = R[o + 3];
        b.kind = R8[r * 24 + 18]; b.count = n; b.coarse = R8[r * 24 + 20] !== 0; b.level = post ? R8[r * 24 + 21] : 0;
        b.offset = offsets[ti]; b.params = settings[ti];
        if (resident) { b.handle = h; b.first = first; } else { b.bytes = RR.subarray(first * 52, (first + n) * 52); }
        batches.push(b);
      }
      gl.clear(gl.DEPTH_BUFFER_BIT);
      drawer.draw(batches, vp, { viewport: [0, 0, W, H] });
    },
    // what the page would draw after acuity, folded as Frame::digest folds a frame: per output row the tile, kind, count and the row's bytes
    digest() {
      if (lastApply < 0) return BigInt.asUintN(64, k.draw_digest());
      const st = [0xcbf29ce4, 0x84222325], hd = new Uint8Array(13), dv = new DataView(hd.buffer);
      for (let r = 0; r < k.acu_rows(); r++) {
        hd.set(tabU8.subarray(r * 24, r * 24 + 8), 0); hd[8] = tabU8[r * 24 + 18]; dv.setUint32(9, tabU32[r * 6 + 3], true);
        fnv(st, hd); fnv(st, recs.subarray(tabU32[r * 6 + 2] * 52, (tabU32[r * 6 + 2] + tabU32[r * 6 + 3]) * 52));
      }
      return (BigInt(st[0]) << 32n) | BigInt(st[1]);
    },
    // the draw buffer's own digest (before acuity), the kernel==Rust half that KG1 had before A1 joined
    digestPre() { return BigInt.asUintN(64, k.draw_digest()); },
    memBytes() { return mem.buffer.byteLength; },
    info() {
      const lv = [0, 1, 2, 3].map((i) => cert.getUint32(0x38 + 4 * i, true));
      return { initialBytes, resident, cull, hasCam, lastApply, rows, count, drawCount: k.draw_count(), dropped: k.draw_dropped(), skipped: k.draw_skipped(), zeroed: k.draw_zeroed(), t: Number(k.d1_t()), run: Number(k.d1_run()), nsites: k.d1_nsites(), cull_d1: k.d1_cull(), exports_acuity: typeof k.acuity_apply === "function",
        cert: { status: cert.getUint32(0x18, true), err_max: cert.getFloat64(0, true), excess: cert.getFloat64(8, true), input: cert.getUint32(0x1C, true), emitted: cert.getUint32(0x20, true), culled_off: cert.getUint32(0x24, true), culled_behind: cert.getUint32(0x28, true), outside_kept: cert.getUint32(0x2C, true), behind_kept: cert.getUint32(0x30, true), over_eps: cert.getUint32(0x34, true), level: lv, rows_out: cert.getUint32(0x48, true) } };
    },
    // after the first frame: set the per-tile offsets from the Rust camera (row i of the first build is the Rust batch i: DB1) and say
    // whether the two engines' batches agree (kinds, counts, params) at that frame; then the A1 report: the camera block's tiles against
    // the kernel's rows, and the post-acuity rows against the Rust batches (level split, record sets)
    bindCamera() {
      const out = { have: !!cam };
      if (!cam) return out;
      const bs = cam.batches;
      out.rows = k.draw_rows(); out.rustBatches = bs.length;
      let kindsCountsMatch = out.rows === bs.length, paramsMatch = true, tilesOrdered = true;
      const seen = [false, false];
      for (let r = 0; r < Math.min(out.rows, bs.length); r++) {
        const ti = (preTabU32[r * 6] - TILE0) & 1, kd = preTabU8[r * 24 + 18], n = preTabU32[r * 6 + 3];
        if (kd !== bs[r].kind || n !== bs[r].count) kindsCountsMatch = false;
        if (!seen[ti]) { offsets[ti] = bs[r].offset.slice(); seen[ti] = true; }
        else if (bs[r].offset.some((v, a) => v !== offsets[ti][a])) tilesOrdered = false;
        const ps = settings[ti];
        for (let j = 0; j < 32; j++) if (Math.fround(bs[r].params[j]) !== ps[j] && !(Number.isNaN(ps[j]) && Number.isNaN(bs[r].params[j]))) { paramsMatch = false; break; }
        if (bs[r].screen || bs[r].coarse) out.rustScreenOrCoarse = true;
      }
      out.kindsCountsMatch = kindsCountsMatch; out.paramsMatch = paramsMatch; out.offsetsConsistentPerTile = tilesOrdered; out.offsets = offsets.map((o) => o.slice());
      if (hasCam) {
        const dv = new DataView(buf, k.acu_cam(), 0x180), ntile = dv.getInt32(4, true), ids = [];
        for (let i = 0; i < ntile && i < 4; i++) ids.push({ id: dv.getBigUint64(0x100 + 32 * i, true).toString(16), o: [0, 1, 2].map((a) => dv.getFloat64(0x108 + 32 * i + 8 * a, true)) });
        const rowIds = new Set(); for (let r = 0; r < k.draw_rows(); r++) rowIds.add(preTabU32[r * 6 + 1].toString(16).padStart(8, "0") + preTabU32[r * 6].toString(16).padStart(8, "0"));
        const tabIds = new Set(ids.map((x) => x.id));
        const a = { ntile, tileIdsAllInTable: [...rowIds].every((x) => tabIds.has(x.replace(/^0+/, "") || "0")), tileTable: ids, cull, eps_px: dv.getFloat64(0xB8, true), margin_px: dv.getFloat64(0xD0, true), wnear: dv.getFloat64(0xC0, true), applyReturned: lastApply };
        // the post-acuity rows
        a.rowsOut = k.acu_rows(); a.rustBatches = bs.length;
        a.outRows = []; const perKind = {};
        for (let r = 0; r < k.acu_rows(); r++) { const kd = tabU8[r * 24 + 18], lv = tabU8[r * 24 + 21], n = tabU32[r * 6 + 3], f0 = tabU32[r * 6 + 2]; a.outRows.push({ kind: kd, level: lv, count: n, coarse: tabU8[r * 24 + 20] }); const e = (perKind[kd] ||= { rust: { count: 0, hash: 0 }, kernel: { count: 0, hash: 0 }, levels: [0, 0, 0, 0] }); e.kernel.count += n; e.levels[lv] += n; e.kernel.hash = (e.kernel.hash + recordSetHash(recs.subarray(f0 * 52, (f0 + n) * 52))) >>> 0; }
        for (const b of bs) { if (b.screen) continue; const e = (perKind[b.kind] ||= { rust: { count: 0, hash: 0 }, kernel: { count: 0, hash: 0 }, levels: [0, 0, 0, 0] }); e.rust.count += b.count; e.rust.hash = (e.rust.hash + (b.hash ?? 0)) >>> 0; }
        for (const e of Object.values(perKind)) e.sameRecordSet = e.rust.count === e.kernel.count && e.rust.hash === e.kernel.hash;
        a.perKind = perKind; a.cert = this.info().cert;
        a.preDigestFnvSelfCheck = (() => { const st = [0xcbf29ce4, 0x84222325], hd = new Uint8Array(13), dv2 = new DataView(hd.buffer); for (let r = 0; r < k.draw_rows(); r++) { hd.set(preTabU8.subarray(r * 24, r * 24 + 8), 0); hd[8] = preTabU8[r * 24 + 18]; dv2.setUint32(9, preTabU32[r * 6 + 3], true); fnv(st, hd); fnv(st, preRecs.subarray(preTabU32[r * 6 + 2] * 52, (preTabU32[r * 6 + 2] + preTabU32[r * 6 + 3]) * 52)); } return ((BigInt(st[0]) << 32n) | BigInt(st[1])) === BigInt.asUintN(64, k.draw_digest()); })();
        out.acuity = a;
      }
      return out;
    },
  };
}
