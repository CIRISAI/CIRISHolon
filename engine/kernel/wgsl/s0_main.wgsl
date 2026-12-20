// s0_main.wgsl -- S0 on WebGPU (SPEC_WGSL amendment 3): one call of S0's exports on each instance window.
// Hand-written; appended to f64e.wgsl and the leaves translate_wgsl.mjs writes from kernel.wasm with --mem 262144 and
// roots export:init,export:frame,export:digest,export:set_view (they declare `mem` at binding 0 and `mb`).
// Invocation g < n owns window k = k0 + g (words k * W/4 to (k + 1) * W/4) and writes only res[4k .. 4k + 3]: the call's
// result (lo, hi; an i32 result in lo) and the trap flag.
struct Call { fn_id: u32, n: u32, k0: u32, a0: u32, a1: u32, a2: u32, p0: u32, p1: u32 }
@group(0) @binding(1) var<storage, read_write> res: array<u32>;
@group(0) @binding(2) var<uniform> cl: Call;
const W_WORDS: u32 = 65536u;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= cl.n) { return; }
  let k = cl.k0 + gid.x;
  mb = k * W_WORDS;
  fl = 0u;
  var r = vec2<u32>(0u, 0u);
  switch cl.fn_id {
    case 1u: { export_init(vec2<u32>(cl.a0, cl.a1)); }
    case 2u: { r.x = export_frame(cl.a0); }
    case 3u: { r = export_digest(); }
    case 4u: { export_set_view(vec2<u32>(cl.a0, cl.a1), cl.a2); }
    default: { fl = 2u; }
  }
  res[4u * k] = r.x; res[4u * k + 1u] = r.y; res[4u * k + 2u] = fl; res[4u * k + 3u] = 0u;
}
