// f64e.wgsl -- IEEE-754 binary64 and WebAssembly's i64, emulated in u32 arithmetic (SPEC_WGSL.md section 1).
// Hand-written. A binary64 is vec2<u32>(lo, hi), its bit pattern's words; an i64 likewise, two's complement.
// Every operation is WebAssembly's operation of the same name: round to nearest, ties to even, subnormals kept,
// a NaN from arithmetic is exactly 0x7FF8000000000000. No native float type appears anywhere.
// Rounding goes through f64e_round_pack, Berkeley SoftFloat's softfloat_roundPackToF64 for round-near-even:
// a significand `sig` with its leading bit at bit 62 (or below, for results that are tiny) and the value
// sig * 2^(exp - 1084). Wider exact results go through f64e_round_wide (a 128-bit significand and the exponent of
// its last bit).
// PLANT selects one planted fault (G-W-ARITH's plants); the certified library has PLANT = 0u.

const PLANT: u32 = 0u;
const P_TIE: u32 = 1u;     // ties rounded away from zero in round_pack
const P_FTZ: u32 = 2u;     // results below the normal range flushed to zero
const P_STICKY: u32 = 3u;  // round_wide's normalising shift drops the sticky bit (amendment 1)
const P_DIV: u32 = 4u;     // div's remainder test (the sticky bit) dropped
const P_SQRT: u32 = 5u;    // sqrt's remainder test (the sticky bit) dropped
const P_ZERO: u32 = 6u;    // x + (-x) gives -0
const P_NEAR: u32 = 7u;    // nearest rounds half away from zero
const P_FMA: u32 = 8u;     // fma rounds the product before adding
const P_TRUNC: u32 = 9u;   // i32.trunc_f64_s accepts -2^31 - 1
const P_I64: u32 = 10u;    // i64.mul drops the cross partial products
const P_SHIFT: u32 = 11u;  // 64-bit shifts lose the count-zero branch
const P_CMP: u32 = 12u;    // lt orders -0 before +0
const P_DEMOTE: u32 = 13u; // demote rounds ties away from zero (amendment 3)
const P_MINZ: u32 = 14u;   // min and max ignore the sign of a zero (amendment 3)

// The invocation's trap flag (WebAssembly's traps). Set by the truncations; the translated code returns on it.
var<private> fl: u32;

alias U2 = vec2<u32>;
alias U4 = vec4<u32>;

const F64_NAN: U2 = U2(0u, 0x7ff80000u);

// ---------------------------------------------------------------- 64-bit words
fn u2_add(a: U2, b: U2) -> U2 { let lo = a.x + b.x; return U2(lo, a.y + b.y + select(0u, 1u, lo < a.x)); }
fn u2_sub(a: U2, b: U2) -> U2 { return U2(a.x - b.x, a.y - b.y - select(0u, 1u, a.x < b.x)); }
fn u2_lt(a: U2, b: U2) -> bool { return a.y < b.y || (a.y == b.y && a.x < b.x); }
fn u2_eq(a: U2, b: U2) -> bool { return a.x == b.x && a.y == b.y; }
fn u2_zero(a: U2) -> bool { return (a.x | a.y) == 0u; }
// shifts by s in [0, 63]; a word is never shifted by 32 or more (WGSL takes such counts mod 32)
fn u2_shl(a: U2, s: u32) -> U2 {
  if (s == 0u && PLANT != P_SHIFT) { return a; }
  if (s < 32u) { return U2(a.x << s, (a.y << s) | (a.x >> (32u - s))); }
  return U2(0u, a.x << (s - 32u));
}
fn u2_shr(a: U2, s: u32) -> U2 {
  if (s == 0u && PLANT != P_SHIFT) { return a; }
  if (s < 32u) { return U2((a.x >> s) | (a.y << (32u - s)), a.y >> s); }
  return U2(a.y >> (s - 32u), 0u);
}
fn clz64(a: U2) -> u32 { if (a.y != 0u) { return countLeadingZeros(a.y); } return 32u + countLeadingZeros(a.x); }
// a shifted right by s (any s), with every bit shifted out ORed into bit 0
fn u2_shr_jam(a: U2, s: u32) -> U2 {
  if (s == 0u) { return a; }
  if (s >= 64u) { return U2(select(0u, 1u, !u2_zero(a)), 0u); }
  var r = u2_shr(a, s);
  if (!u2_eq(u2_shl(r, s), a)) { r.x = r.x | 1u; }
  return r;
}
// the exact 64-bit product of two u32, from 16-bit halves
fn mul32(a: u32, b: u32) -> U2 {
  let a0 = a & 0xffffu; let a1 = a >> 16u; let b0 = b & 0xffffu; let b1 = b >> 16u;
  let p00 = a0 * b0; let p01 = a0 * b1; let p10 = a1 * b0; let p11 = a1 * b1;
  let t = (p00 >> 16u) + (p01 & 0xffffu) + (p10 & 0xffffu);
  return U2((p00 & 0xffffu) | (t << 16u), p11 + (p01 >> 16u) + (p10 >> 16u) + (t >> 16u));
}

// ---------------------------------------------------------------- 128-bit words (x lowest)
fn u4_get(a: U4, i: i32) -> u32 { if (i < 0 || i > 3) { return 0u; } return a[i]; }
fn u4_zero(a: U4) -> bool { return (a.x | a.y | a.z | a.w) == 0u; }
fn u4_eq(a: U4, b: U4) -> bool { return all(a == b); }
fn u4_lt(a: U4, b: U4) -> bool {
  if (a.w != b.w) { return a.w < b.w; }
  if (a.z != b.z) { return a.z < b.z; }
  if (a.y != b.y) { return a.y < b.y; }
  return a.x < b.x;
}
fn u4_add(a: U4, b: U4) -> U4 {
  var r: U4; var c = 0u;
  for (var i = 0; i < 4; i++) { let s = a[i] + b[i]; let c1 = select(0u, 1u, s < a[i]); let s2 = s + c; let c2 = select(0u, 1u, s2 < s); r[i] = s2; c = c1 + c2; }
  return r;
}
fn u4_sub(a: U4, b: U4) -> U4 {
  var r: U4; var bw = 0u;
  for (var i = 0; i < 4; i++) { let d = a[i] - b[i]; let b1 = select(0u, 1u, a[i] < b[i]); let d2 = d - bw; let b2 = select(0u, 1u, d < bw); r[i] = d2; bw = b1 + b2; }
  return r;
}
fn u4_shl(a: U4, s: u32) -> U4 {
  if (s >= 128u) { return U4(0u); }
  let w = i32(s >> 5u); let b = s & 31u;
  var r: U4;
  for (var i = 0; i < 4; i++) {
    let hi = u4_get(a, i - w); let lo = u4_get(a, i - w - 1);
    r[i] = select((hi << b) | (lo >> (32u - b)), hi, b == 0u);
  }
  return r;
}
fn u4_shr_plain(a: U4, s: u32) -> U4 {
  if (s >= 128u) { return U4(0u); }
  let w = i32(s >> 5u); let b = s & 31u;
  var r: U4;
  for (var i = 0; i < 4; i++) {
    let lo = u4_get(a, i + w); let hi = u4_get(a, i + w + 1);
    r[i] = select((lo >> b) | (hi << (32u - b)), lo, b == 0u);
  }
  return r;
}
fn u4_shr_jam(a: U4, s: u32) -> U4 {
  if (s == 0u) { return a; }
  if (s >= 128u) { return U4(select(0u, 1u, !u4_zero(a)), 0u, 0u, 0u); }
  var r = u4_shr_plain(a, s);
  if (!u4_eq(u4_shl(r, s), a)) { r.x = r.x | 1u; }
  return r;
}
fn clz128(a: U4) -> u32 {
  if (a.w != 0u) { return countLeadingZeros(a.w); }
  if (a.z != 0u) { return 32u + countLeadingZeros(a.z); }
  if (a.y != 0u) { return 64u + countLeadingZeros(a.y); }
  return 96u + countLeadingZeros(a.x);
}
fn adc(a: u32, b: u32, c: u32) -> U2 { let s = a + b; let s2 = s + c; return U2(s2, select(0u, 1u, s < a) + select(0u, 1u, s2 < s)); }
// the exact 128-bit product of two 64-bit words
fn mul64(a: U2, b: U2) -> U4 {
  let p00 = mul32(a.x, b.x); let p01 = mul32(a.x, b.y); let p10 = mul32(a.y, b.x); let p11 = mul32(a.y, b.y);
  let m1 = adc(p00.y, p01.x, 0u); let m2 = adc(m1.x, p10.x, 0u);
  let c1 = m1.y + m2.y;
  let h1 = adc(p01.y, p10.y, c1); let h2 = adc(h1.x, p11.x, 0u);
  let c2 = h1.y + h2.y;
  return U4(p00.x, m2.x, h2.x, p11.y + c2);
}

// ---------------------------------------------------------------- classification
fn f64e_is_nan(x: U2) -> bool { return (x.y & 0x7ff00000u) == 0x7ff00000u && ((x.y & 0xfffffu) | x.x) != 0u; }
fn f64e_is_inf(x: U2) -> bool { return (x.y & 0x7fffffffu) == 0x7ff00000u && x.x == 0u; }
fn f64e_is_zero(x: U2) -> bool { return ((x.y & 0x7fffffffu) | x.x) == 0u; }
fn f64e_inf(s: u32) -> U2 { return U2(0u, (s << 31u) | 0x7ff00000u); }
fn f64e_zero(s: u32) -> U2 { return U2(0u, s << 31u); }

struct Unp { m: U2, e: i32 }
// a finite nonzero x as m * 2^e with m's leading bit at bit 52
fn f64e_unpack(x: U2) -> Unp {
  let E = (x.y >> 20u) & 0x7ffu;
  var m = U2(x.x, x.y & 0xfffffu);
  if (E == 0u) { let sh = clz64(m) - 11u; return Unp(u2_shl(m, sh), -1074 - i32(sh)); }
  m.y = m.y | 0x100000u;
  return Unp(m, i32(E) - 1075);
}

// ---------------------------------------------------------------- rounding
fn f64e_round_pack(sign: u32, exp_in: i32, sig_in: U2) -> U2 {
  var e = exp_in; var sig = sig_in;
  var rb = sig.x & 0x3ffu;
  if (e < 0) {
    if (PLANT == P_FTZ) { return f64e_zero(sign); }
    sig = u2_shr_jam(sig, u32(-e));
    e = 0;
    rb = sig.x & 0x3ffu;
  } else if (e > 0x7fd || (e == 0x7fd && !u2_lt(u2_add(sig, U2(0x200u, 0u)), U2(0u, 0x80000000u)))) {
    return f64e_inf(sign);
  }
  sig = u2_shr(u2_add(sig, U2(0x200u, 0u)), 10u);
  if (rb == 0x200u && PLANT != P_TIE) { sig.x = sig.x & 0xfffffffeu; }
  if (u2_zero(sig)) { e = 0; }
  // (sign << 63) + (e << 52) + sig: an addition, so a carry out of the significand moves the exponent
  return U2(sig.x, (sign << 31u) + (u32(e) << 20u) + sig.y);
}
// round S * 2^e (S nonzero, exact or with its sticky bit in bit 0) to binary64
fn f64e_round_wide(sign: u32, S: U4, e: i32) -> U2 {
  let L = 127 - i32(clz128(S));
  var w: U4;
  if (L > 62) {
    if (PLANT == P_STICKY) { w = u4_shr_plain(S, u32(L - 62)); } else { w = u4_shr_jam(S, u32(L - 62)); }
  } else { w = u4_shl(S, u32(62 - L)); }
  return f64e_round_pack(sign, e + L - 62 + 1084, U2(w.x, w.y));
}

// ---------------------------------------------------------------- add, sub, mul, div, sqrt, fma
// X and Y have their leading bits at bit 125; X * 2^ex and Y * 2^ey, signs sx and sy, both nonzero
fn f64e_add_aligned(sx_in: u32, X_in: U4, ex_in: i32, sy_in: u32, Y_in: U4, ey_in: i32) -> U2 {
  var X = X_in; var Y = Y_in; var ex = ex_in; var ey = ey_in; var sx = sx_in; var sy = sy_in;
  if (ey > ex) { let T = X; X = Y; Y = T; let te = ex; ex = ey; ey = te; let ts = sx; sx = sy; sy = ts; }
  let d = u32(ex - ey);
  Y = u4_shr_jam(Y, d);
  var S: U4; var s = sx;
  if (sx == sy) { S = u4_add(X, Y); }
  else {
    if (u4_lt(X, Y)) { S = u4_sub(Y, X); s = sy; } else { S = u4_sub(X, Y); }
    if (u4_zero(S)) { return f64e_zero(select(0u, 1u, PLANT == P_ZERO)); }
  }
  return f64e_round_wide(s, S, ex);
}
fn f64e_add(a: U2, b: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return F64_NAN; }
  let sa = a.y >> 31u; let sb = b.y >> 31u;
  if (f64e_is_inf(a)) { if (f64e_is_inf(b) && sa != sb) { return F64_NAN; } return a; }
  if (f64e_is_inf(b)) { return b; }
  if (f64e_is_zero(a)) { if (f64e_is_zero(b)) { return f64e_zero(sa & sb); } return b; }
  if (f64e_is_zero(b)) { return a; }
  let ua = f64e_unpack(a); let ub = f64e_unpack(b);
  return f64e_add_aligned(sa, u4_shl(U4(ua.m, 0u, 0u), 73u), ua.e - 73, sb, u4_shl(U4(ub.m, 0u, 0u), 73u), ub.e - 73);
}
fn f64e_sub(a: U2, b: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return F64_NAN; }
  return f64e_add(a, U2(b.x, b.y ^ 0x80000000u));
}
fn f64e_mul(a: U2, b: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return F64_NAN; }
  let s = (a.y ^ b.y) >> 31u;
  if (f64e_is_inf(a) || f64e_is_inf(b)) { if (f64e_is_zero(a) || f64e_is_zero(b)) { return F64_NAN; } return f64e_inf(s); }
  if (f64e_is_zero(a) || f64e_is_zero(b)) { return f64e_zero(s); }
  let ua = f64e_unpack(a); let ub = f64e_unpack(b);
  return f64e_round_wide(s, mul64(ua.m, ub.m), ua.e + ub.e);
}
fn f64e_div(a: U2, b: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return F64_NAN; }
  let s = (a.y ^ b.y) >> 31u;
  if (f64e_is_inf(a)) { if (f64e_is_inf(b)) { return F64_NAN; } return f64e_inf(s); }
  if (f64e_is_inf(b)) { return f64e_zero(s); }
  if (f64e_is_zero(b)) { if (f64e_is_zero(a)) { return F64_NAN; } return f64e_inf(s); }
  if (f64e_is_zero(a)) { return f64e_zero(s); }
  let ua = f64e_unpack(a); let ub = f64e_unpack(b);
  // q = floor(r0 * 2^54 / mb), r0 in [mb, 2 mb): 55 quotient bits, then the remainder test
  var r = ua.m; var k = 54;
  if (u2_lt(ua.m, ub.m)) { r = u2_shl(ua.m, 1u); k = 55; }
  var q = U2(0u, 0u);
  for (var i = 0; i < 55; i++) {
    q = u2_shl(q, 1u);
    if (!u2_lt(r, ub.m)) { r = u2_sub(r, ub.m); q.x = q.x | 1u; }
    r = u2_shl(r, 1u);
  }
  var S = u2_shl(q, 1u);
  if (!u2_zero(r) && PLANT != P_DIV) { S.x = S.x | 1u; }
  return f64e_round_wide(s, U4(S, 0u, 0u), ua.e - ub.e - k - 1);
}
fn f64e_sqrt(a: U2) -> U2 {
  if (f64e_is_nan(a)) { return F64_NAN; }
  if (f64e_is_zero(a)) { return a; }
  if ((a.y >> 31u) != 0u) { return F64_NAN; }
  if (f64e_is_inf(a)) { return a; }
  let u = f64e_unpack(a);
  var m = u.m; var e = u.e;
  if ((e & 1) != 0) { m = u2_shl(m, 1u); e = e - 1; }
  // root of M = m * 2^56 (110 bits), digit by digit: 55 root bits, then the remainder test
  var r = U2(0u, 0u); var q = U2(0u, 0u);
  for (var j = 54; j >= 0; j--) {
    var pair = 0u;
    if (j >= 28) { pair = u2_shr(m, u32(2 * j - 56)).x & 3u; }
    r = u2_shl(r, 2u); r.x = r.x | pair;
    var t = u2_shl(q, 2u); t.x = t.x | 1u;
    if (!u2_lt(r, t)) { r = u2_sub(r, t); q = u2_shl(q, 1u); q.x = q.x | 1u; } else { q = u2_shl(q, 1u); }
  }
  var S = u2_shl(q, 1u);
  if (!u2_zero(r) && PLANT != P_SQRT) { S.x = S.x | 1u; }
  return f64e_round_wide(0u, U4(S, 0u, 0u), (e - 56) / 2 - 1);
}
fn f64e_fma(a: U2, b: U2, c: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b) || f64e_is_nan(c)) { return F64_NAN; }
  let sp = (a.y ^ b.y) >> 31u; let sc = c.y >> 31u;
  if (f64e_is_inf(a) || f64e_is_inf(b)) {
    if (f64e_is_zero(a) || f64e_is_zero(b)) { return F64_NAN; }
    if (f64e_is_inf(c) && sc != sp) { return F64_NAN; }
    return f64e_inf(sp);
  }
  if (f64e_is_inf(c)) { return c; }
  if (f64e_is_zero(a) || f64e_is_zero(b)) { if (f64e_is_zero(c)) { return f64e_zero(sp & sc); } return c; }
  if (PLANT == P_FMA) { return f64e_add(f64e_mul(a, b), c); }
  let ua = f64e_unpack(a); let ub = f64e_unpack(b);
  let P = mul64(ua.m, ub.m); let ep = ua.e + ub.e;
  if (f64e_is_zero(c)) { return f64e_round_wide(sp, P, ep); }
  let sh = 125u - (127u - clz128(P));
  let uc = f64e_unpack(c);
  return f64e_add_aligned(sp, u4_shl(P, sh), ep - i32(sh), sc, u4_shl(U4(uc.m, 0u, 0u), 73u), uc.e - 73);
}

// ---------------------------------------------------------------- rounding to an integer (SoftFloat f64_roundToInt)
// mode 0 nearest (ties to even), 1 floor, 2 ceil, 3 trunc, 4 nearest with ties away (only translator plant XP26-W)
fn f64e_round_int(x: U2, mode: u32) -> U2 {
  let E = (x.y >> 20u) & 0x7ffu; let s = x.y & 0x80000000u;
  let away = mode == 4u || (mode == 0u && PLANT == P_NEAR);
  if (E <= 0x3feu) {
    if (f64e_is_zero(x)) { return x; }
    if (mode == 0u || mode == 4u) {
      if (E == 0x3feu && ((((x.y & 0xfffffu) | x.x) != 0u) || away)) { return U2(0u, s | 0x3ff00000u); }
      return U2(0u, s);
    }
    if (mode == 1u) { if (s != 0u) { return U2(0u, 0xbff00000u); } return U2(0u, 0u); }
    if (mode == 2u) { if (s != 0u) { return U2(0u, 0x80000000u); } return U2(0u, 0x3ff00000u); }
    return U2(0u, s);
  }
  if (E >= 0x433u) { if (f64e_is_nan(x)) { return F64_NAN; } return x; }
  let last = u2_shl(U2(1u, 0u), 0x433u - E);
  let mask = u2_sub(last, U2(1u, 0u));
  var z = x;
  if (mode == 0u || mode == 4u) {
    z = u2_add(z, u2_shr(last, 1u));
    if (((z.x & mask.x) | (z.y & mask.y)) == 0u && !away) { z = z & ~last; }
  } else if ((mode == 1u && s != 0u) || (mode == 2u && s == 0u)) {
    z = u2_add(z, mask);
  }
  return z & ~mask;
}
fn f64e_nearest(x: U2) -> U2 { return f64e_round_int(x, 0u); }
fn f64e_floor(x: U2) -> U2 { return f64e_round_int(x, 1u); }
fn f64e_ceil(x: U2) -> U2 { return f64e_round_int(x, 2u); }
fn f64e_trunc(x: U2) -> U2 { return f64e_round_int(x, 3u); }
fn f64e_nearest_away(x: U2) -> U2 { return f64e_round_int(x, 4u); }

// ---------------------------------------------------------------- bit operations
fn f64e_abs(x: U2) -> U2 { return U2(x.x, x.y & 0x7fffffffu); }
fn f64e_neg(x: U2) -> U2 { return U2(x.x, x.y ^ 0x80000000u); }
fn f64e_copysign(x: U2, y: U2) -> U2 { return U2(x.x, (x.y & 0x7fffffffu) | (y.y & 0x80000000u)); }

// ---------------------------------------------------------------- comparisons (WebAssembly's i32 results)
fn f64e_both_zero(a: U2, b: U2) -> bool { return (((a.y | b.y) & 0x7fffffffu) | a.x | b.x) == 0u; }
fn f64e_eq(a: U2, b: U2) -> u32 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return 0u; }
  return select(0u, 1u, u2_eq(a, b) || f64e_both_zero(a, b));
}
fn f64e_ne(a: U2, b: U2) -> u32 { return 1u - f64e_eq(a, b); }
fn f64e_lt(a: U2, b: U2) -> u32 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return 0u; }
  let sa = a.y >> 31u; let sb = b.y >> 31u;
  if (sa != sb) {
    if (PLANT == P_CMP) { return sa; }
    return select(0u, 1u, sa != 0u && !f64e_both_zero(a, b));
  }
  if (u2_eq(a, b)) { return 0u; }
  return select(0u, 1u, (sa != 0u) != u2_lt(a, b));
}
fn f64e_le(a: U2, b: U2) -> u32 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return 0u; }
  let sa = a.y >> 31u; let sb = b.y >> 31u;
  if (sa != sb) { return select(0u, 1u, sa != 0u || f64e_both_zero(a, b)); }
  return select(0u, 1u, u2_eq(a, b) || ((sa != 0u) != u2_lt(a, b)));
}
fn f64e_gt(a: U2, b: U2) -> u32 { return f64e_lt(b, a); }
fn f64e_ge(a: U2, b: U2) -> u32 { return f64e_le(b, a); }

// ---------------------------------------------------------------- conversions to f64
fn f64e_from_mag(s: u32, m: U2) -> U2 { if (u2_zero(m)) { return U2(0u, 0u); } return f64e_round_wide(s, U4(m, 0u, 0u), 0); }
fn f64e_convert_i32_s(x: u32) -> U2 { let s = x >> 31u; return f64e_from_mag(s, U2(select(x, 0u - x, s != 0u), 0u)); }
fn f64e_convert_i32_u(x: u32) -> U2 { return f64e_from_mag(0u, U2(x, 0u)); }
fn f64e_convert_i64_s(x: U2) -> U2 { let s = x.y >> 31u; var m = x; if (s != 0u) { m = u2_sub(U2(0u, 0u), x); } return f64e_from_mag(s, m); }
fn f64e_convert_i64_u(x: U2) -> U2 { return f64e_from_mag(0u, x); }

// ---------------------------------------------------------------- truncations to integers (they trap)
// |trunc(x)| for finite x with |x| < 2^64
fn f64e_trunc_mag(x: U2) -> U2 {
  let E = (x.y >> 20u) & 0x7ffu;
  if (E < 0x3ffu) { return U2(0u, 0u); }
  let m = U2(x.x, (x.y & 0xfffffu) | 0x100000u);
  let sh = i32(E) - 1075;
  if (sh >= 0) { return u2_shl(m, u32(sh)); }
  return u2_shr(m, u32(-sh));
}
fn f64e_i32_trunc_f64_s(x: U2) -> u32 {
  // in range: -2^31 - 1 < x < 2^31 (the plant takes -2^31 - 1 itself)
  var lo_ok = f64e_gt(x, U2(0x00200000u, 0xc1e00000u));
  if (PLANT == P_TRUNC) { lo_ok = f64e_ge(x, U2(0x00200000u, 0xc1e00000u)); }
  if (lo_ok == 0u || f64e_lt(x, U2(0u, 0x41e00000u)) == 0u) { fl = 1u; return 0u; }
  let m = f64e_trunc_mag(x).x;
  return select(m, 0u - m, (x.y >> 31u) != 0u);
}
fn f64e_i32_trunc_f64_u(x: U2) -> u32 {
  // -1 < x < 2^32
  if (f64e_gt(x, U2(0u, 0xbff00000u)) == 0u || f64e_lt(x, U2(0u, 0x41f00000u)) == 0u) { fl = 1u; return 0u; }
  return f64e_trunc_mag(x).x;
}
fn f64e_i64_trunc_f64_s(x: U2) -> U2 {
  // -2^63 <= x < 2^63
  if (f64e_ge(x, U2(0u, 0xc3e00000u)) == 0u || f64e_lt(x, U2(0u, 0x43e00000u)) == 0u) { fl = 1u; return U2(0u, 0u); }
  let m = f64e_trunc_mag(x);
  if ((x.y >> 31u) != 0u) { return u2_sub(U2(0u, 0u), m); }
  return m;
}
fn f64e_i64_trunc_f64_u(x: U2) -> U2 {
  // -1 < x < 2^64
  if (f64e_gt(x, U2(0u, 0xbff00000u)) == 0u || f64e_lt(x, U2(0u, 0x43f00000u)) == 0u) { fl = 1u; return U2(0u, 0u); }
  return f64e_trunc_mag(x);
}

// ---------------------------------------------------------------- i64 (WebAssembly)
fn i64e_add(a: U2, b: U2) -> U2 { return u2_add(a, b); }
fn i64e_sub(a: U2, b: U2) -> U2 { return u2_sub(a, b); }
fn i64e_mul(a: U2, b: U2) -> U2 {
  let p = mul32(a.x, b.x);
  if (PLANT == P_I64) { return p; }
  return U2(p.x, p.y + a.x * b.y + a.y * b.x);
}
fn i64e_and(a: U2, b: U2) -> U2 { return a & b; }
fn i64e_or(a: U2, b: U2) -> U2 { return a | b; }
fn i64e_xor(a: U2, b: U2) -> U2 { return a ^ b; }
fn i64e_shl(a: U2, b: U2) -> U2 { return u2_shl(a, b.x & 63u); }
fn i64e_shr_u(a: U2, b: U2) -> U2 { return u2_shr(a, b.x & 63u); }
fn i64e_shr_s(a: U2, b: U2) -> U2 {
  let s = b.x & 63u;
  if (s == 0u && PLANT != P_SHIFT) { return a; }
  if (s < 32u) { return U2((a.x >> s) | (a.y << (32u - s)), u32(bitcast<i32>(a.y) >> s)); }
  return U2(u32(bitcast<i32>(a.y) >> (s - 32u)), u32(bitcast<i32>(a.y) >> 31u));
}
fn i64e_eq(a: U2, b: U2) -> u32 { return select(0u, 1u, u2_eq(a, b)); }
fn i64e_ne(a: U2, b: U2) -> u32 { return select(1u, 0u, u2_eq(a, b)); }
fn i64e_lt_u(a: U2, b: U2) -> u32 { return select(0u, 1u, u2_lt(a, b)); }
fn i64e_lt_s(a: U2, b: U2) -> u32 { return select(0u, 1u, u2_lt(U2(a.x, a.y ^ 0x80000000u), U2(b.x, b.y ^ 0x80000000u))); }
fn i64e_gt_u(a: U2, b: U2) -> u32 { return i64e_lt_u(b, a); }
fn i64e_gt_s(a: U2, b: U2) -> u32 { return i64e_lt_s(b, a); }
fn i64e_le_u(a: U2, b: U2) -> u32 { return 1u - i64e_lt_u(b, a); }
fn i64e_le_s(a: U2, b: U2) -> u32 { return 1u - i64e_lt_s(b, a); }
fn i64e_ge_u(a: U2, b: U2) -> u32 { return 1u - i64e_lt_u(a, b); }
fn i64e_ge_s(a: U2, b: U2) -> u32 { return 1u - i64e_lt_s(a, b); }
fn i64e_eqz(a: U2) -> u32 { return select(0u, 1u, u2_zero(a)); }
fn i64e_extend_i32_s(x: u32) -> U2 { return U2(x, u32(bitcast<i32>(x) >> 31u)); }
fn i64e_extend_i32_u(x: u32) -> U2 { return U2(x, 0u); }
fn i64e_wrap(a: U2) -> u32 { return a.x; }

// ---------------------------------------------------------------- i32 (WebAssembly; u32 wraps as i32 does)
fn i32e_add(a: u32, b: u32) -> u32 { return a + b; }
fn i32e_sub(a: u32, b: u32) -> u32 { return a - b; }
fn i32e_mul(a: u32, b: u32) -> u32 { return a * b; }
fn i32e_and(a: u32, b: u32) -> u32 { return a & b; }
fn i32e_or(a: u32, b: u32) -> u32 { return a | b; }
fn i32e_xor(a: u32, b: u32) -> u32 { return a ^ b; }
fn i32e_shl(a: u32, b: u32) -> u32 { return a << (b & 31u); }
fn i32e_shr_u(a: u32, b: u32) -> u32 { return a >> (b & 31u); }
fn i32e_shr_s(a: u32, b: u32) -> u32 { return u32(bitcast<i32>(a) >> (b & 31u)); }
fn i32e_eq(a: u32, b: u32) -> u32 { return select(0u, 1u, a == b); }
fn i32e_ne(a: u32, b: u32) -> u32 { return select(0u, 1u, a != b); }
fn i32e_lt_u(a: u32, b: u32) -> u32 { return select(0u, 1u, a < b); }
fn i32e_lt_s(a: u32, b: u32) -> u32 { return select(0u, 1u, bitcast<i32>(a) < bitcast<i32>(b)); }
fn i32e_gt_u(a: u32, b: u32) -> u32 { return select(0u, 1u, a > b); }
fn i32e_gt_s(a: u32, b: u32) -> u32 { return select(0u, 1u, bitcast<i32>(a) > bitcast<i32>(b)); }
fn i32e_le_u(a: u32, b: u32) -> u32 { return select(0u, 1u, a <= b); }
fn i32e_le_s(a: u32, b: u32) -> u32 { return select(0u, 1u, bitcast<i32>(a) <= bitcast<i32>(b)); }
fn i32e_ge_u(a: u32, b: u32) -> u32 { return select(0u, 1u, a >= b); }
fn i32e_ge_s(a: u32, b: u32) -> u32 { return select(0u, 1u, bitcast<i32>(a) >= bitcast<i32>(b)); }
fn i32e_eqz(a: u32) -> u32 { return select(0u, 1u, a == 0u); }

// ---------------------------------------------------------------- amendment 3: f64.min, f64.max, f32.demote_f64
fn f64e_min(a: U2, b: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return F64_NAN; }
  if (f64e_both_zero(a, b) && PLANT != P_MINZ) { return U2(0u, (a.y | b.y) & 0x80000000u); }
  if (f64e_lt(b, a) != 0u) { return b; }
  return a;
}
fn f64e_max(a: U2, b: U2) -> U2 {
  if (f64e_is_nan(a) || f64e_is_nan(b)) { return F64_NAN; }
  if (f64e_both_zero(a, b) && PLANT != P_MINZ) { return U2(0u, (a.y & b.y) & 0x80000000u); }
  if (f64e_lt(a, b) != 0u) { return b; }
  return a;
}
// binary64 -> binary32 bits, round to nearest, ties to even; the canonical binary32 NaN is 0x7FC00000.
// m = the 53-bit significand, value m * 2^(E - 1075); the binary32 result keeps m >> sh, sh = 29 (normal) or
// 926 - E (subnormal, unit 2^-149), rounded on the bits shifted out.
fn f64e_demote(x: U2) -> u32 {
  let s = x.y & 0x80000000u; let E = (x.y >> 20u) & 0x7ffu;
  if (E == 0x7ffu) { if (f64e_is_nan(x)) { return 0x7fc00000u; } return s | 0x7f800000u; }
  if (E <= 871u) { return s; } // |x| < 2^-151 (zeros and binary64 subnormals included): rounds to zero
  if (E >= 1151u) { return s | 0x7f800000u; } // |x| >= 2^128
  let m = U2(x.x, (x.y & 0xfffffu) | 0x100000u);
  var sh = 29u;
  if (E < 897u) { sh = 926u - E; } // 30 to 54
  var q = u2_shr(m, sh);
  let mask = u2_sub(u2_shl(U2(1u, 0u), sh), U2(1u, 0u));
  let rem = m & mask; let half = u2_shl(U2(1u, 0u), sh - 1u);
  if (u2_lt(half, rem) || (u2_eq(rem, half) && ((q.x & 1u) != 0u || PLANT == P_DEMOTE))) { q = u2_add(q, U2(1u, 0u)); }
  if (E < 897u) { return s | q.x; } // a carry to 2^23 is the smallest normal, bit for bit
  let b = ((E - 897u) << 23u) + q.x; // q's leading bit adds one to the exponent field; a carry to 2^24 adds two
  if (b >= 0x7f800000u) { return s | 0x7f800000u; }
  return s | b;
}
