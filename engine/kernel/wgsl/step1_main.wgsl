// step1_main.wgsl -- S1X step 1 on WebGPU (SPEC_WGSL.md section 4): the record loop and the entry point.
// Hand-written, the analogue of s1x/step1.cu: only the loop over records and the dispatch. The leaves are
// translate_wgsl.mjs's (export_l1_sin, export_l1_cos, export_g_atan, export_g_sqrt, export_g_div), on f64e.wgsl.
// Invocation i handles records start + i, start + i + T, ... below end (T invocations in the dispatch) and writes
// only out[r] and flag[r] of the records r it handles. A record whose flag is set traps; its value is written as 0.
struct Params { fn_id: u32, start: u32, end: u32, pad: u32 }
@group(0) @binding(0) var<storage, read> inp: array<vec4<u32>>;          // record r: x (lo, hi), y (lo, hi)
@group(0) @binding(1) var<storage, read_write> outv: array<vec2<u32>>;
@group(0) @binding(2) var<storage, read_write> flags: array<u32>;
@group(0) @binding(3) var<uniform> pm: Params;
//PD2-BINDING

override WG: u32 = 256u;

@compute @workgroup_size(WG)
fn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) nw: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let T = nw.x * WG;
  for (var r = pm.start + gid.x; r < pm.end; r += T) {
    let rec = inp[r];
    fl = 0u;
    var v = vec2<u32>(0u, 0u);
    switch pm.fn_id {
      case 1u: { v = export_l1_sin(rec.xy); }
      case 2u: { v = export_l1_cos(rec.xy); }
      case 3u: { v = export_g_atan(rec.xy); }
      case 4u: { v = export_g_sqrt(rec.xy); }
      case 5u: { v = export_g_div(rec.xy, rec.zw); }
      default: { fl = 2u; }
    }
    if (fl != 0u) { v = vec2<u32>(0u, 0u); }
    //PD1
    //STORE
    outv[r] = v; flags[r] = fl;
  }
}
