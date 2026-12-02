// The exact arm of tier 1 (SPEC_S1 section 4): one sub-step of the three-axis walk on i32 amplitudes.
// 32^3 sites, four i32 per site (u_re, u_im, d_re, d_im), site index x + 32 (y + 32 z).
// One dispatch per sub-step; src and dst ping-pong. p.axis 0, 1, 2 = SPEC axes 1, 2, 3; p.n = 1 or 2.
// The 0.5 factors are dropped, so the stored integer is the amplitude times 2^(4t).

struct Params { axis : i32, n : i32 };
@group(0) @binding(0) var<storage, read> src : array<i32>;
@group(0) @binding(1) var<storage, read_write> dst : array<i32>;
@group(0) @binding(2) var<uniform> p : Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid : vec3<u32>) {
  if (gid.x >= 32768u) { return; }
  let i = i32(gid.x);
  var sh = 0;
  if (p.axis == 1) { sh = 5; }
  if (p.axis == 2) { sh = 10; }
  let st = 1 << u32(sh);
  let c = (i >> u32(sh)) & 31;
  let base = i - c * st;
  let mi = (base + (((c + 32 - p.n) & 31) * st)) * 4;
  let pi = (base + (((c + p.n) & 31) * st)) * 4;
  let o = i * 4;
  let mur = src[mi]; let mui = src[mi + 1]; let mdr = src[mi + 2]; let mdi = src[mi + 3];
  let pur = src[pi]; let pui = src[pi + 1]; let pdr = src[pi + 2]; let pdi = src[pi + 3];
  if (p.axis == 0) {
    let t1r = mur + mdr; let t1i = mui + mdi;
    let t2r = pur - pdr; let t2i = pui - pdi;
    dst[o] = t1r + t2r; dst[o + 1] = t1i + t2i;
    dst[o + 2] = t1r - t2r; dst[o + 3] = t1i - t2i;
  } else if (p.axis == 1) {
    let ar = mur + mdi; let ai = mui - mdr;
    let br = pur - pdi; let bi = pui + pdr;
    dst[o] = ar + br; dst[o + 1] = ai + bi;
    dst[o + 2] = bi - ai; dst[o + 3] = ar - br;
  } else {
    dst[o] = mur; dst[o + 1] = mui;
    dst[o + 2] = pdr; dst[o + 3] = pdi;
  }
}
