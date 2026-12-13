// The ladder's kernel scenes on the real kernels: a relay, and nothing else.
//
// Four scenes of the story are drawn from marks kernels write. Slot 0 is the tier LADDER
// (kernel_ladder.wasm, engine/kernel/SPEC_LADDER.md): scenes 3, 4, 14 and 15. Slots 1 to 3 are
// three instances of the base kernel (kernel.wasm, its 3D walk on the cycled beat, tier S1P,
// engine/kernel/SPEC_S1P.md): the three copies of scene 14. In each tick the ladder's scene in
// view makes its calls on its Rust referees and lists them (hl_tier_calls, ten f64 words a call:
// the slot, the code, the arguments). This file makes the SAME calls on the kernel in each slot,
// then copies each slot's mark bytes and digests back into the ladder (hl_tier_marks_buf,
// hl_tier_attach). The ladder compares them with its referee's and draws the kernel's own bytes
// when they are equal. Nothing here computes: it relays calls one way and bytes the other.
//
// The three base kernels are 32 MB of memory each: they are instantiated only while the scene in
// view owns slots 1 to 3 (hl_tier_slots), and let go after.
//
//   const relay = await tierRelay(ladderExports, { ladder: "kernel_ladder.wasm", base: "kernel.wasm" }, loadKernel);
//   ladder.hl_advance(dt); relay(); ladder.hl_view(...);
//
// The codes are tier::Call's, in its order (engine/crates/holon-draw-ladder/src/tier.rs).

export const WORDS = 10;
export const SLOTS = 5;
/** Slots 0 and 4 hold the tier LADDER; 1 to 3 the base kernel. */
export const isLadder = (slot) => slot === 0 || slot === 4;
/** Where the tier LADDER says its marks are, and the S1P tier's marks (MARKS3, the count at 160). */
export const LADDER_LAYOUT = Object.freeze({ marksPtrExport: "ld_marks_ptr", countExport: "ld_mark_count" });
export const S1P_LAYOUT = Object.freeze({ marksPtr: 0x1900000, countPtr: 160 });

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

/** Makes call `c` on the kernel in `slot`. Returns false for a code that kernel does not take. */
export function makeCall(slot, e, c) {
  return isLadder(slot) ? ladderCall(e, c) : baseCall(e, c);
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
 * @param {{ladder: any, base: any}} sources kernel_ladder.wasm and kernel.wasm (URLs or bytes)
 * @param {Function} loadKernel kernel.js's loader
 */
export async function tierRelay(w, sources, loadKernel) {
  const slots = [null, null, null, null, null];
  let baseBytes = null, loading = null;
  try {
    const ladderBytes = await bytesOf(sources.ladder);
    slots[0] = await loadKernel(ladderBytes, LADDER_LAYOUT);
    slots[4] = await loadKernel(ladderBytes, LADDER_LAYOUT); // scene 4's second track
  } catch (e) {
    return null;
  }
  try { baseBytes = await bytesOf(sources.base); } catch (e) { baseBytes = null; }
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
    const n = w.hl_tier_calls();
    const touched = [false, false, false, false, false];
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
      else w.hl_tier_attach(slot, bytes.length, e.w3_marks_digest(), e.w3_cells_digest());
    }
    return n;
  };
  relay.slots = slots;
  relay.ready = () => loading || Promise.resolve();
  return relay;
}
