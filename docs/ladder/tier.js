// The ladder's kernel scenes on the real kernels: a relay, and nothing else.
//
// Four scenes of the story are drawn from marks kernels write. Slots 0 and 4 are the tier LADDER
// (kernel_ladder.wasm, engine/kernel/SPEC_LADDER.md): scenes 3, 4 and 15. Slot 5 is the tier COPIES
// (kernel_copies.wasm, engine/kernel/SPEC_COPIES.md): the three copies of scene 14, each a thing and
// its mirror, and the read, in one module. Slots 1 to 3 are three instances of the base kernel
// (kernel.wasm, its 3D walk on the cycled beat, tier S1P, engine/kernel/SPEC_S1P.md), for a scene
// that owns them. Slot 6 is the tier LANDSCAPE (kernel_landscape.wasm, engine/kernel/SPEC_LANDSCAPE.md):
// the carrier's gap over a face of the zone, scene 17. Slot 7 is the tier LINE (kernel_line.wasm,
// engine/kernel/SPEC_LINE.md), a fork of COPIES with the read about one line: scene 3. In each tick the ladder's scene in
// view makes its calls on its Rust referees and lists them (hl_tier_calls, ten f64 words a call:
// the slot, the code, the arguments). This file makes the SAME calls on the kernel in each slot,
// then copies each slot's mark bytes and digests back into the ladder (hl_tier_marks_buf,
// hl_tier_attach). The ladder compares them with its referee's and draws the kernel's own bytes
// when they are equal. Nothing here computes: it relays calls one way and bytes the other.
//
// The three base kernels are 32 MB of memory each, the tiers COPIES and LINE 30 MB each and the tier
// LANDSCAPE 5.6 MB: each is instantiated only while the scene in view owns its slots (hl_tier_slots), and let
// go after.
//
//   const relay = await tierRelay(ladderExports, { ladder: "kernel_ladder.wasm", base: "kernel.wasm", copies: "kernel_copies.wasm", landscape: "kernel_landscape.wasm", line: "kernel_line.wasm" }, loadKernel);
//   ladder.hl_advance(dt); relay(); ladder.hl_view(...);
//
// The codes are tier::Call's, in its order (engine/crates/holon-draw-ladder/src/tier.rs).

export const WORDS = 10;
export const SLOTS = 8;
/** Slots 0 and 4 hold the tier LADDER; 1 to 3 the base kernel; 5 the tier COPIES; 6 the tier LANDSCAPE; 7 the tier LINE. */
export const isLadder = (slot) => slot === 0 || slot === 4;
export const COPIES_SLOT = 5;
export const isCopies = (slot) => slot === COPIES_SLOT;
export const LANDSCAPE_SLOT = 6;
export const isLandscape = (slot) => slot === LANDSCAPE_SLOT;
export const LINE_SLOT = 7;
export const isLine = (slot) => slot === LINE_SLOT;
/** Where the tier LADDER says its marks are, and the S1P tier's marks (MARKS3, the count at 160). */
export const LADDER_LAYOUT = Object.freeze({ marksPtrExport: "ld_marks_ptr", countExport: "ld_mark_count" });
export const S1P_LAYOUT = Object.freeze({ marksPtr: 0x1900000, countPtr: 160 });
/** Where the tier COPIES says its marks are. */
export const COPIES_LAYOUT = Object.freeze({ marksPtrExport: "cp_marks_ptr", countExport: "cp_mark_count" });
/** Where the tier LINE says its marks are (COPIES' exports, kept by the fork). */
export const LINE_LAYOUT = Object.freeze({ marksPtrExport: "cp_marks_ptr", countExport: "cp_mark_count" });
/** Where the tier LANDSCAPE says its marks are. */
export const LANDSCAPE_LAYOUT = Object.freeze({ marksPtrExport: "ls_marks_ptr", countExport: "ls_mark_count" });

/** Makes call `c` (code, then arguments) on the tier LADDER's exports `e`. */
function ladderCall(e, c) {
  switch (c[0]) {
    case 1: e.ld_walk_init(c[1], c[2], c[3], c[4], c[5], c[6], c[7]); return true;
    case 2: e.ld_meet_init(c[1], c[2], c[3], c[4], c[5], c[6]); return true;
    case 3: e.ld_meet_set(c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8]); return true;
    case 4: e.ld_set_lanes(c[1]); return true;
    case 5: e.ld_set_cls(c[1]); return true;
    case 6: e.ld_set_a(c[1]); return true;
    case 7: e.ld_frame(c[1]); return true;
    case 8: e.ld_marks(); return true;
    case 9: e.ld_style(c[1], c[2]); return true;
    case 10: e.ld_paint(c[1], c[2] | 0); return true;
    case 11: e.ld_style_reset(); return true;
    case 12: e.ld_set_budget(c[1]); return true;
    default: return false;
  }
}

/** Makes call `c` on a base kernel's exports `e` (its 3D walk). */
function baseCall(e, c) {
  switch (c[0]) {
    case 8: e.w3_frame(0); return true;
    case 13: e.w3_init(); return true;
    case 14: e.w3_cycle(c[1]); return true;
    case 15: e.w3_frame(c[1]); return true;
    case 16: e.w3_set_budget(c[1], c[2]); return true;
    default: return false;
  }
}

/** Makes call `c` on the tier COPIES' exports `e`. */
function copiesCall(e, c) {
  switch (c[0]) {
    case 8: e.cp_marks(); return true;
    case 9: e.cp_style(c[1], c[2]); return true;
    case 10: e.cp_paint(c[1], c[2] | 0); return true;
    case 11: e.cp_style_reset(); return true;
    case 12: e.cp_set_budget(c[1]); return true;
    case 17: e.cp_init(c[1]); return true;
    case 18: e.cp_set_read(c[1], c[2]); return true;
    case 19: e.cp_frame(c[1]); return true;
    case 20: e.cp_back(c[1]); return true;
    default: return false;
  }
}

/** Makes call `c` on the tier LANDSCAPE's exports `e`. */
function landscapeCall(e, c) {
  switch (c[0]) {
    case 8: e.ls_marks(); return true;
    case 9: e.ls_style(c[1], c[2]); return true;
    case 10: e.ls_paint(c[1], c[2] | 0); return true;
    case 11: e.ls_style_reset(); return true;
    case 21: e.ls_table(); return true;
    case 22: e.ls_set_lambda(c[1]); return true;
    case 23: e.ls_frame(); return true;
    default: return false;
  }
}

/** Makes call `c` on the tier LINE's exports `e`: COPIES' calls, then cp_init(4), ln_now, ln_clear. */
function lineCall(e, c) {
  switch (c[0]) {
    case 24: e.cp_init(4); return true;
    case 25: e.ln_now(c[1], c[2], c[3]); return true;
    case 26: e.ln_clear(c[1]); return true;
    default: return copiesCall(e, c);
  }
}

/** Makes call `c` on the kernel in `slot`. Returns false for a code that kernel does not take. */
export function makeCall(slot, e, c) {
  return isLadder(slot) ? ladderCall(e, c) : isCopies(slot) ? copiesCall(e, c) : isLandscape(slot) ? landscapeCall(e, c) : isLine(slot) ? lineCall(e, c) : baseCall(e, c);
}

async function bytesOf(source) {
  if (typeof source === "string" || source instanceof URL) {
    const r = await fetch(source);
    if (!r.ok) throw new Error("fetch " + source + " answered " + r.status);
    return new Uint8Array(await r.arrayBuffer());
  }
  return source;
}

/**
 * Loads the tier LADDER, fetches the base kernel's bytes, and returns the relay to call between
 * hl_advance and hl_view, or null if the tier is not there (the ladder then draws its referees'
 * bytes and says so).
 * @param {WebAssembly.Exports} w the ladder's exports
 * @param {{ladder: any, base: any, copies: any, landscape: any, line: any}} sources kernel_ladder.wasm,
 *   kernel.wasm, kernel_copies.wasm, kernel_landscape.wasm and kernel_line.wasm (URLs or bytes)
 * @param {Function} loadKernel kernel.js's loader
 */
export async function tierRelay(w, sources, loadKernel) {
  const slots = [null, null, null, null, null, null, null, null];
  let baseBytes = null, loading = null, copiesBytes = null, copiesLoading = null, landBytes = null, landLoading = null, lineBytes = null, lineLoading = null;
  try {
    const ladderBytes = await bytesOf(sources.ladder);
    slots[0] = await loadKernel(ladderBytes, LADDER_LAYOUT);
    slots[4] = await loadKernel(ladderBytes, LADDER_LAYOUT); // scene 4's second track
  } catch (e) {
    return null;
  }
  try { baseBytes = await bytesOf(sources.base); } catch (e) { baseBytes = null; }
  try { copiesBytes = sources.copies ? await bytesOf(sources.copies) : null; } catch (e) { copiesBytes = null; }
  try { landBytes = sources.landscape ? await bytesOf(sources.landscape) : null; } catch (e) { landBytes = null; }
  try { lineBytes = sources.line ? await bytesOf(sources.line) : null; } catch (e) { lineBytes = null; }
  w.hl_tier_reset(); // every kernel scene starts afresh, so the kernels and the referees start together
  const relay = () => {
    // the base kernels live while the scene in view owns their slots
    const owned = w.hl_tier_slots();
    const wantBase = (owned & 0b1110) !== 0;
    if (wantBase && !slots[1] && !loading && baseBytes) {
      loading = Promise.all([1, 2, 3].map(() => loadKernel(baseBytes, S1P_LAYOUT))).then((ks) => {
        ks.forEach((k, i) => { slots[i + 1] = k; });
        loading = null;
        w.hl_tier_reset(); // the scene starts its runs afresh on the new kernels
      }, () => { loading = null; baseBytes = null; });
    } else if (!wantBase && slots[1] && !loading) {
      slots[1] = slots[2] = slots[3] = null; // let the 96 MB go
    }
    // the tier COPIES lives while the scene in view owns slot 5
    const wantCopies = (owned & (1 << COPIES_SLOT)) !== 0;
    if (wantCopies && !slots[COPIES_SLOT] && !copiesLoading && copiesBytes && copiesBytes.length) {
      copiesLoading = loadKernel(copiesBytes, COPIES_LAYOUT).then((k) => {
        slots[COPIES_SLOT] = k;
        copiesLoading = null;
        w.hl_tier_reset(); // the scene starts its run afresh on the new kernel
      }, () => { copiesLoading = null; copiesBytes = null; });
    } else if (!wantCopies && slots[COPIES_SLOT] && !copiesLoading) {
      slots[COPIES_SLOT] = null; // let the 30 MB go
    }
    // the tier LANDSCAPE lives while the scene in view owns slot 6
    const wantLand = (owned & (1 << LANDSCAPE_SLOT)) !== 0;
    if (wantLand && !slots[LANDSCAPE_SLOT] && !landLoading && landBytes && landBytes.length) {
      landLoading = loadKernel(landBytes, LANDSCAPE_LAYOUT).then((k) => {
        slots[LANDSCAPE_SLOT] = k;
        landLoading = null;
        w.hl_tier_reset(); // the scene starts its run afresh on the new kernel
      }, () => { landLoading = null; landBytes = null; });
    } else if (!wantLand && slots[LANDSCAPE_SLOT] && !landLoading) {
      slots[LANDSCAPE_SLOT] = null; // let the 5.6 MB go
    }
    // the tier LINE lives while the scene in view owns slot 7
    const wantLine = (owned & (1 << LINE_SLOT)) !== 0;
    if (wantLine && !slots[LINE_SLOT] && !lineLoading && lineBytes && lineBytes.length) {
      lineLoading = loadKernel(lineBytes, LINE_LAYOUT).then((k) => {
        slots[LINE_SLOT] = k;
        lineLoading = null;
        w.hl_tier_reset(); // the scene starts its run afresh on the new kernel
      }, () => { lineLoading = null; lineBytes = null; });
    } else if (!wantLine && slots[LINE_SLOT] && !lineLoading) {
      slots[LINE_SLOT] = null; // let the 30 MB go
    }
    const n = w.hl_tier_calls();
    const touched = [false, false, false, false, false, false, false, false];
    if (n > 0) {
      // the calls, copied out before the ladder's memory can move
      const calls = new Float64Array(w.memory.buffer, w.hl_tier_calls_ptr(), n * WORDS).slice();
      for (let i = 0; i < n; i++) {
        const c = calls.subarray(i * WORDS, i * WORDS + WORDS), slot = c[0];
        const k = slots[slot];
        if (!k) continue;
        makeCall(slot, k.exports, c.subarray(1));
        touched[slot] = true;
      }
    }
    for (let slot = 0; slot < SLOTS; slot++) {
      if (!touched[slot]) continue;
      const k = slots[slot], e = k.exports;
      const { bytes } = k.marks();
      const at = w.hl_tier_marks_buf(bytes.length);
      new Uint8Array(w.memory.buffer, at, bytes.length).set(bytes);
      if (isLadder(slot)) w.hl_tier_attach(slot, bytes.length, e.ld_digest(), 0n);
      else if (isCopies(slot) || isLine(slot)) w.hl_tier_attach(slot, bytes.length, e.cp_digest(), e.cp_cells_digest(0, 0));
      else if (isLandscape(slot)) w.hl_tier_attach(slot, bytes.length, e.ls_digest(), 0n);
      else w.hl_tier_attach(slot, bytes.length, e.w3_marks_digest(), e.w3_cells_digest());
    }
    return n;
  };
  relay.slots = slots;
  relay.ready = () => Promise.all([loading || Promise.resolve(), copiesLoading || Promise.resolve(), landLoading || Promise.resolve(), lineLoading || Promise.resolve()]);
  return relay;
}
