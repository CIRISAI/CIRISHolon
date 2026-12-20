// s0mem_main.wgsl -- G-W-MEM's entry (SPEC_WGSL amendment 2): one call of S0's memory functions on each instance window.
// Hand-written; appended to f64e.wgsl and the leaves translate_wgsl.mjs writes with --mem 262144 (which declare `mem`
// at binding 0 and `mb`). Invocation k < n owns window k (words k * W/4 to (k + 1) * W/4) and writes only res[4k .. 4k + 3]:
// the call's result (lo, hi; an i32 result in lo) and the trap flag.
struct Call { fn_id: u32, n: u32, a0: u32, a1: u32, a2: u32, p0: u32, p1: u32, p2: u32 }
@group(0) @binding(1) var<storage, read_write> res: array<u32>;
@group(0) @binding(2) var<uniform> cl: Call;
const W_WORDS: u32 = 65536u;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let k = gid.x;
  if (k >= cl.n) { return; }
  mb = k * W_WORDS;
  fl = 0u;
  var r = vec2<u32>(0u, 0u);
  switch cl.fn_id {
    case 1u: { export_g_step_fine(); }
    case 2u: { export_g_coarsen(); }
    case 3u: { export_g_refine(); }
    case 4u: { r.x = export_g_allocate(); }
    case 5u: { r = export_g_norm_fine(); }
    case 6u: { r = export_g_m2_fine(); }
    case 7u: { r.x = export_g_reach_fine(); }
    case 8u: { r = export_digest(); }
    case 9u: { export_set_view(vec2<u32>(cl.a0, cl.a1), cl.a2); }
    case 10u: { export_set_budget(cl.a0, cl.a1); }
    case 11u: { r = export_t(); }
    case 12u: { r = export_norm(); }
    case 13u: { r = export_second_moment(); }
    case 14u: { r.x = export_reach(); }
    default: { fl = 2u; }
  }
  res[4u * k] = r.x; res[4u * k + 1u] = r.y; res[4u * k + 2u] = fl; res[4u * k + 3u] = 0u;
}
