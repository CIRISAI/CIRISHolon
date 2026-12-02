// The exact arm (SPEC section 8): one step of the Hadamard walk on i32 amplitudes.
// Cell = vec4<i32>(r_re, r_im, l_re, l_im). One dispatch per frame; src and dst ping-pong.
// A cell's new value: r from the READ of cell i-1, l from the READ of cell i+1, zero at the edges.

@group(0) @binding(0) var<storage, read> src : array<vec4<i32>, 121>;
@group(0) @binding(1) var<storage, read_write> dst : array<vec4<i32>, 121>;

// read: r' = r + l, l' = r - l (componentwise on re and im)
fn read_cell(c : vec4<i32>) -> vec4<i32> {
  return vec4<i32>(c.x + c.z, c.y + c.w, c.x - c.z, c.y - c.w);
}

@compute @workgroup_size(128)
fn main(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  if (i >= 121u) {
    return;
  }
  var r = vec2<i32>(0, 0);
  var l = vec2<i32>(0, 0);
  if (i > 0u) {
    r = read_cell(src[i - 1u]).xy;
  }
  if (i + 1u < 121u) {
    l = read_cell(src[i + 1u]).zw;
  }
  dst[i] = vec4<i32>(r.x, r.y, l.x, l.y);
}
