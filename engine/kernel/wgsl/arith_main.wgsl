// arith_main.wgsl -- G-W-ARITH's entry (SPEC_WGSL.md section 5): one library operation over a batch of cases.
// Appended to f64e.wgsl. A case is three 64-bit operands (a, b, c: six u32, lo word first); a result is 64 bits and
// the trap flag. Operand use per operation: see OPS in gate_arith.mjs (the same numbering).
struct Params { op: u32, n: u32, pad0: u32, pad1: u32 }
@group(0) @binding(0) var<storage, read> cases: array<u32>;
@group(0) @binding(1) var<storage, read_write> res: array<u32>;
@group(0) @binding(2) var<uniform> pa: Params;

fn one(op: u32, a: U2, b: U2, c: U2) -> U2 {
  switch op {
    case 0u: { return f64e_add(a, b); }
    case 1u: { return f64e_sub(a, b); }
    case 2u: { return f64e_mul(a, b); }
    case 3u: { return f64e_div(a, b); }
    case 4u: { return f64e_sqrt(a); }
    case 5u: { return f64e_fma(a, b, c); }
    case 6u: { return f64e_nearest(a); }
    case 7u: { return f64e_floor(a); }
    case 8u: { return f64e_ceil(a); }
    case 9u: { return f64e_trunc(a); }
    case 10u: { return f64e_abs(a); }
    case 11u: { return f64e_neg(a); }
    case 12u: { return f64e_copysign(a, b); }
    case 13u: { return U2(f64e_eq(a, b), 0u); }
    case 14u: { return U2(f64e_ne(a, b), 0u); }
    case 15u: { return U2(f64e_lt(a, b), 0u); }
    case 16u: { return U2(f64e_le(a, b), 0u); }
    case 17u: { return U2(f64e_gt(a, b), 0u); }
    case 18u: { return U2(f64e_ge(a, b), 0u); }
    case 19u: { return f64e_convert_i32_s(a.x); }
    case 20u: { return f64e_convert_i32_u(a.x); }
    case 21u: { return f64e_convert_i64_s(a); }
    case 22u: { return f64e_convert_i64_u(a); }
    case 23u: { return U2(f64e_i32_trunc_f64_s(a), 0u); }
    case 24u: { return U2(f64e_i32_trunc_f64_u(a), 0u); }
    case 25u: { return f64e_i64_trunc_f64_s(a); }
    case 26u: { return f64e_i64_trunc_f64_u(a); }
    case 27u: { return i64e_add(a, b); }
    case 28u: { return i64e_sub(a, b); }
    case 29u: { return i64e_mul(a, b); }
    case 30u: { return i64e_and(a, b); }
    case 31u: { return i64e_or(a, b); }
    case 32u: { return i64e_xor(a, b); }
    case 33u: { return i64e_shl(a, b); }
    case 34u: { return i64e_shr_u(a, b); }
    case 35u: { return i64e_shr_s(a, b); }
    case 36u: { return U2(i64e_eq(a, b), 0u); }
    case 37u: { return U2(i64e_ne(a, b), 0u); }
    case 38u: { return U2(i64e_lt_s(a, b), 0u); }
    case 39u: { return U2(i64e_lt_u(a, b), 0u); }
    case 40u: { return U2(i64e_le_s(a, b), 0u); }
    case 41u: { return U2(i64e_le_u(a, b), 0u); }
    case 42u: { return U2(i64e_gt_s(a, b), 0u); }
    case 43u: { return U2(i64e_gt_u(a, b), 0u); }
    case 44u: { return U2(i64e_ge_s(a, b), 0u); }
    case 45u: { return U2(i64e_ge_u(a, b), 0u); }
    case 46u: { return U2(i64e_eqz(a), 0u); }
    case 47u: { return i64e_extend_i32_s(a.x); }
    case 48u: { return i64e_extend_i32_u(a.x); }
    case 49u: { return U2(i64e_wrap(a), 0u); }
    case 50u: { return U2(i32e_add(a.x, b.x), 0u); }
    case 51u: { return U2(i32e_sub(a.x, b.x), 0u); }
    case 52u: { return U2(i32e_mul(a.x, b.x), 0u); }
    case 53u: { return U2(i32e_and(a.x, b.x), 0u); }
    case 54u: { return U2(i32e_or(a.x, b.x), 0u); }
    case 55u: { return U2(i32e_xor(a.x, b.x), 0u); }
    case 56u: { return U2(i32e_shl(a.x, b.x), 0u); }
    case 57u: { return U2(i32e_shr_u(a.x, b.x), 0u); }
    case 58u: { return U2(i32e_shr_s(a.x, b.x), 0u); }
    case 59u: { return U2(i32e_eq(a.x, b.x), 0u); }
    case 60u: { return U2(i32e_ne(a.x, b.x), 0u); }
    case 61u: { return U2(i32e_lt_s(a.x, b.x), 0u); }
    case 62u: { return U2(i32e_lt_u(a.x, b.x), 0u); }
    case 63u: { return U2(i32e_le_s(a.x, b.x), 0u); }
    case 64u: { return U2(i32e_le_u(a.x, b.x), 0u); }
    case 65u: { return U2(i32e_gt_s(a.x, b.x), 0u); }
    case 66u: { return U2(i32e_gt_u(a.x, b.x), 0u); }
    case 67u: { return U2(i32e_ge_s(a.x, b.x), 0u); }
    case 68u: { return U2(i32e_ge_u(a.x, b.x), 0u); }
    case 69u: { return U2(i32e_eqz(a.x), 0u); }
    case 70u: { return f64e_min(a, b); }
    case 71u: { return f64e_max(a, b); }
    case 72u: { return U2(f64e_demote(a), 0u); }
    default: { return U2(0xdeadu, 0xdeadu); }
  }
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) nw: vec3<u32>) {
  let T = nw.x * 256u;
  for (var i = gid.x; i < pa.n; i += T) {
    let k = i * 6u;
    fl = 0u;
    let r = one(pa.op, U2(cases[k], cases[k + 1u]), U2(cases[k + 2u], cases[k + 3u]), U2(cases[k + 4u], cases[k + 5u]));
    res[i * 3u] = r.x; res[i * 3u + 1u] = r.y; res[i * 3u + 2u] = fl;
  }
}
