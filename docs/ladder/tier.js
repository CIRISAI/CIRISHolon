// The ladder's kernel scenes on the real kernel: a relay, and nothing else.
//
// Four scenes of the story (what a read does, what mass is, three copies, one read shared) are
// drawn from marks the kernel's tier LADDER writes (engine/kernel/SPEC_LADDER.md). In each tick
// the ladder's scene in view makes its calls on the tier's Rust referee and lists them
// (hl_tier_calls, nine f64 words a call: the code, then the arguments). This file makes the SAME
// calls on kernel_ladder.wasm, then copies the kernel's mark bytes and its ld_digest back into
// the ladder (hl_tier_marks_buf, hl_tier_attach). The ladder compares that digest with its
// referee's and draws the kernel's own bytes when they are equal. Nothing here computes: it
// relays calls one way and bytes the other.
//
//   const relay = await tierRelay(ladderExports, "kernel_ladder.wasm", loadKernel);
//   ladder.hl_advance(dt); relay(); ladder.hl_view(...);
//
// The codes are tier::Call's, in its order (engine/crates/holon-draw-ladder/src/tier.rs).

export const WORDS = 9;

/** Makes call `c` (nine numbers) on the kernel's exports `e`. Returns false for a code it does not know. */
export function makeCall(e, c) {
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

/**
 * Loads the kernel and returns the relay to call between hl_advance and hl_view, or null if the
 * kernel is not there (the ladder then draws its referee's bytes and says so).
 * @param {WebAssembly.Exports} w the ladder's exports
 * @param {string|URL|ArrayBuffer|ArrayBufferView} source kernel_ladder.wasm
 * @param {Function} loadKernel kernel.js's loader
 */
export async function tierRelay(w, source, loadKernel) {
  let k;
  try {
    k = await loadKernel(source, { marksPtrExport: "ld_marks_ptr", countExport: "ld_mark_count" });
  } catch (e) {
    return null;
  }
  const e = k.exports;
  w.hl_tier_reset(); // every kernel scene starts afresh, so the kernel and the referee start together
  const relay = () => {
    const n = w.hl_tier_calls();
    if (n > 0) {
      // the calls, copied out before the ladder's memory can move
      const calls = new Float64Array(w.memory.buffer, w.hl_tier_calls_ptr(), n * WORDS).slice();
      for (let i = 0; i < n; i++) makeCall(e, calls.subarray(i * WORDS, i * WORDS + WORDS));
    }
    const { bytes } = k.marks();
    const at = w.hl_tier_marks_buf(bytes.length);
    new Uint8Array(w.memory.buffer, at, bytes.length).set(bytes);
    w.hl_tier_attach(bytes.length, e.ld_digest());
    return n;
  };
  relay.kernel = k;
  return relay;
}
