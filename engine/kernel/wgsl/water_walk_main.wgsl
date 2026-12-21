// water_walk_main.wgsl -- WATER-WALK-1's WebGPU layout (conformance/water_observatory/WATER_WALK1_PREREG.md, sections 4
// and 8): tier W0's beat (engine/kernel/src/w0_waterwalk.wat), one invocation a site, binary64 emulated in u32 on
// f64e.wgsl, to which this text is appended. Hand-written. No float type, float literal or float builtin appears; every
// arithmetic operation is an f64e_ call of the certified library (WGSL_RESULTS.md), so the bytes do not depend on the
// device. Gate G3 compares it with the kernel and the referee (engine/crates/holon-kernel-ref/src/water_walk.rs).
//
// The operation list is the kernel's, word for word (w0_waterwalk.wat, "THE CONTRACT"): for one destination site,
// accumulators from +0; the places in the table's order; g = rho, then g + K_i j_i for c_i nonzero (x, y, z); on CARRY
// q = V_0 Pi_0, then q + V_m Pi_m (m = 1 to 5), then g + E q; f = W g; rho + f; j_i + c_i f for c_i nonzero; on CARRY
// Q_m + P_m f for pairs with both components nonzero. Then on CARRY Pi_m = Q_m - rho S_m; under the force j_z - rho g.
//
// Two state buffers (src, dst), the host swapping them each beat; the table buffer holds 16 header words (E, gforce, S
// over the six pairs) and then the place records, 42 words each, the kernel's 168-byte layout. A dispatch covers sites
// site0 to site0 + nsites - 1.
struct Params { nx: u32, ny: u32, nz: u32, np: u32, nv: u32, flags: u32, site0: u32, nsites: u32 }
@group(0) @binding(0) var<storage, read> src: array<u32>;
@group(0) @binding(1) var<storage, read_write> dst: array<u32>;
@group(0) @binding(2) var<storage, read> tab: array<u32>;
@group(0) @binding(3) var<uniform> pm: Params;

const TAB_HEAD: u32 = 16u;     // E (words 0, 1), gforce (2, 3), S over the pairs (4 to 15)
const PLACE_WORDS: u32 = 42u;  // 168 bytes: c 0..2, W 4, K 6/8/10, cf 12/14/16, V 18..28, P 30..40

fn tf(w: u32) -> U2 { return U2(tab[w], tab[w + 1u]); }
fn sv(site: u32, k: u32) -> U2 { let w = 2u * (site * pm.nv + k); return U2(src[w], src[w + 1u]); }
fn put(site: u32, k: u32, v: U2) { let w = 2u * (site * pm.nv + k); dst[w] = v.x; dst[w + 1u] = v.y; }
// v brought onto 0 .. n - 1, periodic (WGSL's % keeps the sign of the dividend)
fn wrapi(v: i32, n: i32) -> i32 { return ((v % n) + n) % n; }

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= pm.nsites) { return; }
  let s = pm.site0 + gid.x;
  let nx = i32(pm.nx); let ny = i32(pm.ny); let nz = i32(pm.nz);
  let x = i32(s % pm.nx);
  let y = i32((s / pm.nx) % pm.ny);
  let z = i32(s / (pm.nx * pm.ny));
  let walls = (pm.flags & 1u) != 0u;
  let carry = (pm.flags & 8u) != 0u;
  let e = tf(0u);
  var ar = U2(0u, 0u); var ax = U2(0u, 0u); var ay = U2(0u, 0u); var az = U2(0u, 0u);
  var q0 = U2(0u, 0u); var q1 = U2(0u, 0u); var q2 = U2(0u, 0u); var q3 = U2(0u, 0u); var q4 = U2(0u, 0u); var q5 = U2(0u, 0u);
  for (var i = 0u; i < pm.np; i++) {
    let b = TAB_HEAD + i * PLACE_WORDS;
    let cx = bitcast<i32>(tab[b]); let cy = bitcast<i32>(tab[b + 1u]); let cz = bitcast<i32>(tab[b + 2u]);
    // 1. the source: x - c on the periodic box, or across a wall the mirror site with j_z negated
    let sx = wrapi(x - cx, nx);
    let sy = wrapi(y - cy, ny);
    var sz = z - cz;
    var flip = false;
    if (walls) {
      if (sz < 0) { sz = -1 - sz; flip = true; } else if (sz >= nz) { sz = 2 * nz - 1 - sz; flip = true; }
    } else {
      sz = wrapi(sz, nz);
    }
    let so = u32(sx + nx * (sy + ny * sz));
    let rho = sv(so, 0u); let jx = sv(so, 1u); let jy = sv(so, 2u);
    var jz = sv(so, 3u);
    if (flip) { jz = f64e_neg(jz); }
    // 2. THE READ: g = rho + K_i j_i over the nonzero components
    var g = rho;
    if (cx != 0) { g = f64e_add(g, f64e_mul(tf(b + 6u), jx)); }
    if (cy != 0) { g = f64e_add(g, f64e_mul(tf(b + 8u), jy)); }
    if (cz != 0) { g = f64e_add(g, f64e_mul(tf(b + 10u), jz)); }
    // 3. CARRY's stress carry
    if (carry) {
      var q = f64e_mul(tf(b + 18u), sv(so, 4u));
      q = f64e_add(q, f64e_mul(tf(b + 20u), sv(so, 5u)));
      q = f64e_add(q, f64e_mul(tf(b + 22u), sv(so, 6u)));
      q = f64e_add(q, f64e_mul(tf(b + 24u), sv(so, 7u)));
      q = f64e_add(q, f64e_mul(tf(b + 26u), sv(so, 8u)));
      q = f64e_add(q, f64e_mul(tf(b + 28u), sv(so, 9u)));
      g = f64e_add(g, f64e_mul(e, q));
    }
    // 4. the occupation
    let f = f64e_mul(tf(b + 4u), g);
    // 5. THE TRAVEL
    ar = f64e_add(ar, f);
    if (cx != 0) { ax = f64e_add(ax, f64e_mul(tf(b + 12u), f)); }
    if (cy != 0) { ay = f64e_add(ay, f64e_mul(tf(b + 14u), f)); }
    if (cz != 0) { az = f64e_add(az, f64e_mul(tf(b + 16u), f)); }
    if (carry) {
      if (cx != 0) { q0 = f64e_add(q0, f64e_mul(tf(b + 30u), f)); }
      if (cx != 0 && cy != 0) { q1 = f64e_add(q1, f64e_mul(tf(b + 32u), f)); }
      if (cx != 0 && cz != 0) { q2 = f64e_add(q2, f64e_mul(tf(b + 34u), f)); }
      if (cy != 0) { q3 = f64e_add(q3, f64e_mul(tf(b + 36u), f)); }
      if (cy != 0 && cz != 0) { q4 = f64e_add(q4, f64e_mul(tf(b + 38u), f)); }
      if (cz != 0) { q5 = f64e_add(q5, f64e_mul(tf(b + 40u), f)); }
    }
  }
  // 6. the force (line E), after the travel
  if ((pm.flags & 2u) != 0u) { az = f64e_sub(az, f64e_mul(ar, tf(2u))); }
  put(s, 0u, ar); put(s, 1u, ax); put(s, 2u, ay); put(s, 3u, az);
  if (carry) {
    put(s, 4u, f64e_sub(q0, f64e_mul(ar, tf(4u))));
    put(s, 5u, f64e_sub(q1, f64e_mul(ar, tf(6u))));
    put(s, 6u, f64e_sub(q2, f64e_mul(ar, tf(8u))));
    put(s, 7u, f64e_sub(q3, f64e_mul(ar, tf(10u))));
    put(s, 8u, f64e_sub(q4, f64e_mul(ar, tf(12u))));
    put(s, 9u, f64e_sub(q5, f64e_mul(ar, tf(14u))));
  }
}
