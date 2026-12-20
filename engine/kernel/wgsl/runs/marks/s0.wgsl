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

// GENERATED by engine/kernel/wgsl/translate_wgsl.mjs from kernel.wasm. Do not edit.
// roots: init, frame, digest, set_view; plant: none
// memory map (SPEC_WGSL amendment 2): instance windows of 262144 bytes; mb is the window's first word
@group(0) @binding(0) var<storage, read_write> mem: array<u32>;
var<private> mb: u32;
fn k_fine_zero(p_base: u32, p_words: u32) {
  var br: u32 = 0u;
  var v_base: u32 = p_base;
  var v_words: u32 = p_words;
  var v_end: u32;
  let t0: u32 = v_base;
  let t1: u32 = v_words;
  let t2: u32 = 3u;
  let t3: u32 = i32e_shl(t1, t2);
  let t4: u32 = i32e_add(t0, t3);
  v_end = t4;
  loop {
    loop {
      loop {
        let t5: u32 = v_base;
        let t6: u32 = v_end;
        let t7: u32 = i32e_ge_u(t5, t6);
        if (t7 != 0u) {
          br = 1u; break;
        }
        let t8: u32 = v_base;
        let t9: vec2<u32> = vec2<u32>(0x0u, 0x0u);
        let t10: u32 = t8 + 0u;
        if (!(t10 >= t8 && t10 <= 262136u && (t10 & 3u) == 0u)) { fl = 1u; return; }
        let t11: u32 = mb + (t10 >> 2u);
        mem[t11] = t9.x; mem[t11 + 1u] = t9.y;
        let t12: u32 = v_base;
        let t13: u32 = 8u;
        let t14: u32 = i32e_add(t12, t13);
        v_base = t14;
        br = 2u; break;
      }
      if (br == 2u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 1u) { br = 0u; }
  return;
}
fn k_init(p_a: vec2<u32>) {
  var br: u32 = 0u;
  var v_a: vec2<u32> = p_a;
  var v_b: vec2<u32>;
  let t0: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t1: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
  let t2: vec2<u32> = v_a;
  let t3: vec2<u32> = f64e_min(t1, t2);
  let t4: vec2<u32> = f64e_max(t0, t3);
  v_a = t4;
  let t5: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
  let t6: vec2<u32> = v_a;
  let t7: vec2<u32> = v_a;
  let t8: vec2<u32> = f64e_mul(t6, t7);
  let t9: vec2<u32> = f64e_sub(t5, t8);
  let t10: vec2<u32> = f64e_sqrt(t9);
  v_b = t10;
  let t11: u32 = 0u;
  let t12: vec2<u32> = v_a;
  let t13: u32 = t11 + 16u;
  if (!(t13 >= t11 && t13 <= 262136u && (t13 & 3u) == 0u)) { fl = 1u; return; }
  let t14: u32 = mb + (t13 >> 2u);
  mem[t14] = t12.x; mem[t14 + 1u] = t12.y;
  let t15: u32 = 0u;
  let t16: vec2<u32> = v_b;
  let t17: u32 = t15 + 24u;
  if (!(t17 >= t15 && t17 <= 262136u && (t17 & 3u) == 0u)) { fl = 1u; return; }
  let t18: u32 = mb + (t17 >> 2u);
  mem[t18] = t16.x; mem[t18 + 1u] = t16.y;
  let t19: u32 = 4096u;
  let t20: u32 = 2404u;
  k_fine_zero(t19, t20);
  if (fl != 0u) { return; }
  let t21: u32 = 24576u;
  let t22: u32 = 2404u;
  k_fine_zero(t21, t22);
  if (fl != 0u) { return; }
  let t23: u32 = 45056u;
  let t24: u32 = 2404u;
  k_fine_zero(t23, t24);
  if (fl != 0u) { return; }
  let t25: u32 = 4096u;
  let t26: vec2<u32> = vec2<u32>(0x667f3bcdu, 0x3fe6a09eu);
  let t27: u32 = t25 + 9600u;
  if (!(t27 >= t25 && t27 <= 262136u && (t27 & 3u) == 0u)) { fl = 1u; return; }
  let t28: u32 = mb + (t27 >> 2u);
  mem[t28] = t26.x; mem[t28 + 1u] = t26.y;
  let t29: u32 = 4096u;
  let t30: vec2<u32> = vec2<u32>(0x667f3bcdu, 0x3fe6a09eu);
  let t31: u32 = t29 + 9624u;
  if (!(t31 >= t29 && t31 <= 262136u && (t31 & 3u) == 0u)) { fl = 1u; return; }
  let t32: u32 = mb + (t31 >> 2u);
  mem[t32] = t30.x; mem[t32 + 1u] = t30.y;
  let t33: u32 = 0u;
  let t34: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t35: u32 = t33 + 8u;
  if (!(t35 >= t33 && t35 <= 262136u && (t35 & 3u) == 0u)) { fl = 1u; return; }
  let t36: u32 = mb + (t35 >> 2u);
  mem[t36] = t34.x; mem[t36 + 1u] = t34.y;
  let t37: u32 = 0u;
  let t38: u32 = 0u;
  let t39: u32 = t37 + 44u;
  if (!(t39 >= t37 && t39 <= 262140u && (t39 & 3u) == 0u)) { fl = 1u; return; }
  let t40: u32 = mb + (t39 >> 2u);
  mem[t40] = t38;
  let t41: u32 = 0u;
  let t42: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t43: u32 = t41 + 48u;
  if (!(t43 >= t41 && t43 <= 262136u && (t43 & 3u) == 0u)) { fl = 1u; return; }
  let t44: u32 = mb + (t43 >> 2u);
  mem[t44] = t42.x; mem[t44 + 1u] = t42.y;
  let t45: u32 = 0u;
  let t46: u32 = 0u;
  let t47: u32 = t45 + 56u;
  if (!(t47 >= t45 && t47 <= 262140u && (t47 & 3u) == 0u)) { fl = 1u; return; }
  let t48: u32 = mb + (t47 >> 2u);
  mem[t48] = t46;
  let t49: u32 = 0u;
  let t50: u32 = 0u;
  let t51: u32 = t49 + 60u;
  if (!(t51 >= t49 && t51 <= 262140u && (t51 & 3u) == 0u)) { fl = 1u; return; }
  let t52: u32 = mb + (t51 >> 2u);
  mem[t52] = t50;
  let t53: u32 = 0u;
  let t54: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
  let t55: u32 = t53 + 32u;
  if (!(t55 >= t53 && t55 <= 262136u && (t55 & 3u) == 0u)) { fl = 1u; return; }
  let t56: u32 = mb + (t55 >> 2u);
  mem[t56] = t54.x; mem[t56 + 1u] = t54.y;
  let t57: u32 = 0u;
  let t58: u32 = 601u;
  let t59: u32 = t57 + 40u;
  if (!(t59 >= t57 && t59 <= 262140u && (t59 & 3u) == 0u)) { fl = 1u; return; }
  let t60: u32 = mb + (t59 >> 2u);
  mem[t60] = t58;
  let t61: u32 = 0u;
  let t62: u32 = 1024u;
  let t63: u32 = t61 + 64u;
  if (!(t63 >= t61 && t63 <= 262140u && (t63 & 3u) == 0u)) { fl = 1u; return; }
  let t64: u32 = mb + (t63 >> 2u);
  mem[t64] = t62;
  let t65: u32 = 0u;
  let t66: u32 = 601u;
  let t67: u32 = t65 + 68u;
  if (!(t67 >= t65 && t67 <= 262140u && (t67 & 3u) == 0u)) { fl = 1u; return; }
  let t68: u32 = mb + (t67 >> 2u);
  mem[t68] = t66;
  let t69: u32 = 0u;
  let t70: u32 = 1u;
  let t71: u32 = t69 + 0u;
  if (!(t71 >= t69 && t71 <= 262140u && (t71 & 3u) == 0u)) { fl = 1u; return; }
  let t72: u32 = mb + (t71 >> 2u);
  mem[t72] = t70;
  return;
}
fn k_allocate() -> u32 {
  var br: u32 = 0u;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 32u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  let t4: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
  let t5: u32 = f64e_le(t3, t4);
  let t6: u32 = 0u;
  let t7: u32 = t6 + 68u;
  if (!(t7 >= t6 && t7 <= 262140u && (t7 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t8: u32 = mb + (t7 >> 2u);
  let t9: u32 = mem[t8];
  let t10: u32 = 601u;
  let t11: u32 = i32e_ge_s(t9, t10);
  let t12: u32 = i32e_and(t5, t11);
  return t12;
}
fn k_walk_sum4(p_p: u32) -> vec2<u32> {
  var br: u32 = 0u;
  var v_p: u32 = p_p;
  let t0: u32 = v_p;
  let t1: u32 = t0 + 0u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  let t4: u32 = v_p;
  let t5: u32 = t4 + 0u;
  if (!(t5 >= t4 && t5 <= 262136u && (t5 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t6: u32 = mb + (t5 >> 2u);
  let t7: vec2<u32> = vec2<u32>(mem[t6], mem[t6 + 1u]);
  let t8: vec2<u32> = f64e_mul(t3, t7);
  let t9: u32 = v_p;
  let t10: u32 = t9 + 8u;
  if (!(t10 >= t9 && t10 <= 262136u && (t10 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t11: u32 = mb + (t10 >> 2u);
  let t12: vec2<u32> = vec2<u32>(mem[t11], mem[t11 + 1u]);
  let t13: u32 = v_p;
  let t14: u32 = t13 + 8u;
  if (!(t14 >= t13 && t14 <= 262136u && (t14 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t15: u32 = mb + (t14 >> 2u);
  let t16: vec2<u32> = vec2<u32>(mem[t15], mem[t15 + 1u]);
  let t17: vec2<u32> = f64e_mul(t12, t16);
  let t18: vec2<u32> = f64e_add(t8, t17);
  let t19: u32 = v_p;
  let t20: u32 = t19 + 16u;
  if (!(t20 >= t19 && t20 <= 262136u && (t20 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t21: u32 = mb + (t20 >> 2u);
  let t22: vec2<u32> = vec2<u32>(mem[t21], mem[t21 + 1u]);
  let t23: u32 = v_p;
  let t24: u32 = t23 + 16u;
  if (!(t24 >= t23 && t24 <= 262136u && (t24 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t25: u32 = mb + (t24 >> 2u);
  let t26: vec2<u32> = vec2<u32>(mem[t25], mem[t25 + 1u]);
  let t27: vec2<u32> = f64e_mul(t22, t26);
  let t28: vec2<u32> = f64e_add(t18, t27);
  let t29: u32 = v_p;
  let t30: u32 = t29 + 24u;
  if (!(t30 >= t29 && t30 <= 262136u && (t30 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t31: u32 = mb + (t30 >> 2u);
  let t32: vec2<u32> = vec2<u32>(mem[t31], mem[t31 + 1u]);
  let t33: u32 = v_p;
  let t34: u32 = t33 + 24u;
  if (!(t34 >= t33 && t34 <= 262136u && (t34 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t35: u32 = mb + (t34 >> 2u);
  let t36: vec2<u32> = vec2<u32>(mem[t35], mem[t35 + 1u]);
  let t37: vec2<u32> = f64e_mul(t32, t36);
  let t38: vec2<u32> = f64e_add(t28, t37);
  return t38;
}
fn k_norm_fine() -> vec2<u32> {
  var br: u32 = 0u;
  var v_sum: vec2<u32>;
  var v_p: u32;
  var v_end: u32;
  let t0: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  v_sum = t0;
  let t1: u32 = 4096u;
  v_p = t1;
  let t2: u32 = 4096u;
  let t3: u32 = 601u;
  let t4: u32 = 32u;
  let t5: u32 = i32e_mul(t3, t4);
  let t6: u32 = i32e_add(t2, t5);
  v_end = t6;
  loop {
    loop {
      let t7: vec2<u32> = v_sum;
      let t8: u32 = v_p;
      let t9: vec2<u32> = k_walk_sum4(t8);
      if (fl != 0u) { return vec2<u32>(0u, 0u); }
      let t10: vec2<u32> = f64e_add(t7, t9);
      v_sum = t10;
      let t11: u32 = v_p;
      let t12: u32 = 32u;
      let t13: u32 = i32e_add(t11, t12);
      v_p = t13;
      let t14: u32 = v_p;
      let t15: u32 = v_end;
      let t16: u32 = i32e_lt_u(t14, t15);
      if (t16 != 0u) {
        br = 1u; break;
      }
      break;
    }
    if (br == 1u) { br = 0u; continue; }
    break;
  }
  let t17: vec2<u32> = v_sum;
  return t17;
}
fn k_fine_copy(p_dst: u32, p_src: u32, p_words: u32) {
  var br: u32 = 0u;
  var v_dst: u32 = p_dst;
  var v_src: u32 = p_src;
  var v_words: u32 = p_words;
  var v_end: u32;
  let t0: u32 = v_src;
  let t1: u32 = v_words;
  let t2: u32 = 3u;
  let t3: u32 = i32e_shl(t1, t2);
  let t4: u32 = i32e_add(t0, t3);
  v_end = t4;
  loop {
    loop {
      loop {
        let t5: u32 = v_src;
        let t6: u32 = v_end;
        let t7: u32 = i32e_ge_u(t5, t6);
        if (t7 != 0u) {
          br = 1u; break;
        }
        let t8: u32 = v_dst;
        let t9: u32 = v_src;
        let t10: u32 = t9 + 0u;
        if (!(t10 >= t9 && t10 <= 262136u && (t10 & 3u) == 0u)) { fl = 1u; return; }
        let t11: u32 = mb + (t10 >> 2u);
        let t12: vec2<u32> = vec2<u32>(mem[t11], mem[t11 + 1u]);
        let t13: u32 = t8 + 0u;
        if (!(t13 >= t8 && t13 <= 262136u && (t13 & 3u) == 0u)) { fl = 1u; return; }
        let t14: u32 = mb + (t13 >> 2u);
        mem[t14] = t12.x; mem[t14 + 1u] = t12.y;
        let t15: u32 = v_src;
        let t16: u32 = 8u;
        let t17: u32 = i32e_add(t15, t16);
        v_src = t17;
        let t18: u32 = v_dst;
        let t19: u32 = 8u;
        let t20: u32 = i32e_add(t18, t19);
        v_dst = t20;
        br = 2u; break;
      }
      if (br == 2u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 1u) { br = 0u; }
  return;
}
fn k_ledger_post(p_dir: u32, p_quantity: vec2<u32>) {
  var br: u32 = 0u;
  var v_dir: u32 = p_dir;
  var v_quantity: vec2<u32> = p_quantity;
  var v_c: u32;
  var v_row: u32;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 60u;
  if (!(t1 >= t0 && t1 <= 262140u && (t1 & 3u) == 0u)) { fl = 1u; return; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: u32 = mem[t2];
  v_c = t3;
  let t4: u32 = v_c;
  let t5: u32 = 256u;
  let t6: u32 = i32e_ge_u(t4, t5);
  loop {
    if (t6 != 0u) {
      return;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t7: u32 = 65536u;
  let t8: u32 = v_c;
  let t9: u32 = 5u;
  let t10: u32 = i32e_shl(t8, t9);
  let t11: u32 = i32e_add(t7, t10);
  v_row = t11;
  let t12: u32 = v_row;
  let t13: u32 = 0u;
  let t14: u32 = t13 + 8u;
  if (!(t14 >= t13 && t14 <= 262136u && (t14 & 3u) == 0u)) { fl = 1u; return; }
  let t15: u32 = mb + (t14 >> 2u);
  let t16: vec2<u32> = vec2<u32>(mem[t15], mem[t15 + 1u]);
  let t17: u32 = t12 + 0u;
  if (!(t17 >= t12 && t17 <= 262136u && (t17 & 3u) == 0u)) { fl = 1u; return; }
  let t18: u32 = mb + (t17 >> 2u);
  mem[t18] = t16.x; mem[t18 + 1u] = t16.y;
  let t19: u32 = v_row;
  let t20: u32 = 0u;
  let t21: u32 = t19 + 8u;
  if (!(t21 >= t19 && t21 <= 262140u && (t21 & 3u) == 0u)) { fl = 1u; return; }
  let t22: u32 = mb + (t21 >> 2u);
  mem[t22] = t20;
  let t23: u32 = v_row;
  let t24: u32 = v_dir;
  let t25: u32 = t23 + 12u;
  if (!(t25 >= t23 && t25 <= 262140u && (t25 & 3u) == 0u)) { fl = 1u; return; }
  let t26: u32 = mb + (t25 >> 2u);
  mem[t26] = t24;
  let t27: u32 = v_row;
  let t28: vec2<u32> = v_quantity;
  let t29: u32 = t27 + 16u;
  if (!(t29 >= t27 && t29 <= 262136u && (t29 & 3u) == 0u)) { fl = 1u; return; }
  let t30: u32 = mb + (t29 >> 2u);
  mem[t30] = t28.x; mem[t30 + 1u] = t28.y;
  let t31: u32 = v_row;
  let t32: u32 = 0u;
  let t33: u32 = t32 + 32u;
  if (!(t33 >= t32 && t33 <= 262136u && (t33 & 3u) == 0u)) { fl = 1u; return; }
  let t34: u32 = mb + (t33 >> 2u);
  let t35: vec2<u32> = vec2<u32>(mem[t34], mem[t34 + 1u]);
  let t36: u32 = t31 + 24u;
  if (!(t36 >= t31 && t36 <= 262136u && (t36 & 3u) == 0u)) { fl = 1u; return; }
  let t37: u32 = mb + (t36 >> 2u);
  mem[t37] = t35.x; mem[t37 + 1u] = t35.y;
  let t38: u32 = 0u;
  let t39: u32 = v_c;
  let t40: u32 = 1u;
  let t41: u32 = i32e_add(t39, t40);
  let t42: u32 = t38 + 60u;
  if (!(t42 >= t38 && t42 <= 262140u && (t42 & 3u) == 0u)) { fl = 1u; return; }
  let t43: u32 = mb + (t42 >> 2u);
  mem[t43] = t41;
  return;
}
fn k_coarsen() {
  var br: u32 = 0u;
  var v_q: vec2<u32>;
  let t0: vec2<u32> = k_norm_fine();
  if (fl != 0u) { return; }
  v_q = t0;
  let t1: u32 = 45056u;
  let t2: u32 = 4096u;
  let t3: u32 = 2404u;
  k_fine_copy(t1, t2, t3);
  if (fl != 0u) { return; }
  let t4: u32 = 4096u;
  let t5: u32 = 2404u;
  k_fine_zero(t4, t5);
  if (fl != 0u) { return; }
  let t6: u32 = 0u;
  let t7: u32 = 0u;
  let t8: u32 = t7 + 8u;
  if (!(t8 >= t7 && t8 <= 262136u && (t8 & 3u) == 0u)) { fl = 1u; return; }
  let t9: u32 = mb + (t8 >> 2u);
  let t10: vec2<u32> = vec2<u32>(mem[t9], mem[t9 + 1u]);
  let t11: u32 = t6 + 48u;
  if (!(t11 >= t6 && t11 <= 262136u && (t11 & 3u) == 0u)) { fl = 1u; return; }
  let t12: u32 = mb + (t11 >> 2u);
  mem[t12] = t10.x; mem[t12 + 1u] = t10.y;
  let t13: u32 = 0u;
  let t14: u32 = 1u;
  let t15: u32 = t13 + 44u;
  if (!(t15 >= t13 && t15 <= 262140u && (t15 & 3u) == 0u)) { fl = 1u; return; }
  let t16: u32 = mb + (t15 >> 2u);
  mem[t16] = t14;
  let t17: u32 = 1u;
  let t18: vec2<u32> = v_q;
  k_ledger_post(t17, t18);
  if (fl != 0u) { return; }
  return;
}
fn k_step_fine() {
  var br: u32 = 0u;
  var v_a: vec2<u32>;
  var v_b: vec2<u32>;
  var v_rre: vec2<u32>;
  var v_rim: vec2<u32>;
  var v_lre: vec2<u32>;
  var v_lim: vec2<u32>;
  var v_p: u32;
  var v_end: u32;
  var v_i: u32;
  var v_q: u32;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 16u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  v_a = t3;
  let t4: u32 = 0u;
  let t5: u32 = t4 + 24u;
  if (!(t5 >= t4 && t5 <= 262136u && (t5 & 3u) == 0u)) { fl = 1u; return; }
  let t6: u32 = mb + (t5 >> 2u);
  let t7: vec2<u32> = vec2<u32>(mem[t6], mem[t6 + 1u]);
  v_b = t7;
  let t8: u32 = 4096u;
  v_p = t8;
  let t9: u32 = 4096u;
  let t10: u32 = 601u;
  let t11: u32 = 32u;
  let t12: u32 = i32e_mul(t10, t11);
  let t13: u32 = i32e_add(t9, t12);
  v_end = t13;
  loop {
    loop {
      let t14: u32 = v_p;
      let t15: u32 = t14 + 0u;
      if (!(t15 >= t14 && t15 <= 262136u && (t15 & 3u) == 0u)) { fl = 1u; return; }
      let t16: u32 = mb + (t15 >> 2u);
      let t17: vec2<u32> = vec2<u32>(mem[t16], mem[t16 + 1u]);
      v_rre = t17;
      let t18: u32 = v_p;
      let t19: u32 = t18 + 8u;
      if (!(t19 >= t18 && t19 <= 262136u && (t19 & 3u) == 0u)) { fl = 1u; return; }
      let t20: u32 = mb + (t19 >> 2u);
      let t21: vec2<u32> = vec2<u32>(mem[t20], mem[t20 + 1u]);
      v_rim = t21;
      let t22: u32 = v_p;
      let t23: u32 = t22 + 16u;
      if (!(t23 >= t22 && t23 <= 262136u && (t23 & 3u) == 0u)) { fl = 1u; return; }
      let t24: u32 = mb + (t23 >> 2u);
      let t25: vec2<u32> = vec2<u32>(mem[t24], mem[t24 + 1u]);
      v_lre = t25;
      let t26: u32 = v_p;
      let t27: u32 = t26 + 24u;
      if (!(t27 >= t26 && t27 <= 262136u && (t27 & 3u) == 0u)) { fl = 1u; return; }
      let t28: u32 = mb + (t27 >> 2u);
      let t29: vec2<u32> = vec2<u32>(mem[t28], mem[t28 + 1u]);
      v_lim = t29;
      let t30: u32 = v_p;
      let t31: vec2<u32> = v_a;
      let t32: vec2<u32> = v_rre;
      let t33: vec2<u32> = f64e_mul(t31, t32);
      let t34: vec2<u32> = v_b;
      let t35: vec2<u32> = v_lre;
      let t36: vec2<u32> = f64e_mul(t34, t35);
      let t37: vec2<u32> = f64e_add(t33, t36);
      let t38: u32 = t30 + 0u;
      if (!(t38 >= t30 && t38 <= 262136u && (t38 & 3u) == 0u)) { fl = 1u; return; }
      let t39: u32 = mb + (t38 >> 2u);
      mem[t39] = t37.x; mem[t39 + 1u] = t37.y;
      let t40: u32 = v_p;
      let t41: vec2<u32> = v_a;
      let t42: vec2<u32> = v_rim;
      let t43: vec2<u32> = f64e_mul(t41, t42);
      let t44: vec2<u32> = v_b;
      let t45: vec2<u32> = v_lim;
      let t46: vec2<u32> = f64e_mul(t44, t45);
      let t47: vec2<u32> = f64e_add(t43, t46);
      let t48: u32 = t40 + 8u;
      if (!(t48 >= t40 && t48 <= 262136u && (t48 & 3u) == 0u)) { fl = 1u; return; }
      let t49: u32 = mb + (t48 >> 2u);
      mem[t49] = t47.x; mem[t49 + 1u] = t47.y;
      let t50: u32 = v_p;
      let t51: vec2<u32> = v_b;
      let t52: vec2<u32> = v_rre;
      let t53: vec2<u32> = f64e_mul(t51, t52);
      let t54: vec2<u32> = v_a;
      let t55: vec2<u32> = v_lre;
      let t56: vec2<u32> = f64e_mul(t54, t55);
      let t57: vec2<u32> = f64e_sub(t53, t56);
      let t58: u32 = t50 + 16u;
      if (!(t58 >= t50 && t58 <= 262136u && (t58 & 3u) == 0u)) { fl = 1u; return; }
      let t59: u32 = mb + (t58 >> 2u);
      mem[t59] = t57.x; mem[t59 + 1u] = t57.y;
      let t60: u32 = v_p;
      let t61: vec2<u32> = v_b;
      let t62: vec2<u32> = v_rim;
      let t63: vec2<u32> = f64e_mul(t61, t62);
      let t64: vec2<u32> = v_a;
      let t65: vec2<u32> = v_lim;
      let t66: vec2<u32> = f64e_mul(t64, t65);
      let t67: vec2<u32> = f64e_sub(t63, t66);
      let t68: u32 = t60 + 24u;
      if (!(t68 >= t60 && t68 <= 262136u && (t68 & 3u) == 0u)) { fl = 1u; return; }
      let t69: u32 = mb + (t68 >> 2u);
      mem[t69] = t67.x; mem[t69 + 1u] = t67.y;
      let t70: u32 = v_p;
      let t71: u32 = 32u;
      let t72: u32 = i32e_add(t70, t71);
      v_p = t72;
      let t73: u32 = v_p;
      let t74: u32 = v_end;
      let t75: u32 = i32e_lt_u(t73, t74);
      if (t75 != 0u) {
        br = 1u; break;
      }
      break;
    }
    if (br == 1u) { br = 0u; continue; }
    break;
  }
  let t76: u32 = 24576u;
  let t77: u32 = 2404u;
  k_fine_zero(t76, t77);
  if (fl != 0u) { return; }
  let t78: u32 = 0u;
  v_i = t78;
  let t79: u32 = 4096u;
  v_p = t79;
  let t80: u32 = 24576u;
  v_q = t80;
  loop {
    loop {
      let t81: u32 = v_i;
      let t82: u32 = 1u;
      let t83: u32 = i32e_add(t81, t82);
      let t84: u32 = 601u;
      let t85: u32 = i32e_lt_s(t83, t84);
      loop {
        if (t85 != 0u) {
          let t86: u32 = v_q;
          let t87: u32 = v_p;
          let t88: u32 = t87 + 0u;
          if (!(t88 >= t87 && t88 <= 262136u && (t88 & 3u) == 0u)) { fl = 1u; return; }
          let t89: u32 = mb + (t88 >> 2u);
          let t90: vec2<u32> = vec2<u32>(mem[t89], mem[t89 + 1u]);
          let t91: u32 = t86 + 32u;
          if (!(t91 >= t86 && t91 <= 262136u && (t91 & 3u) == 0u)) { fl = 1u; return; }
          let t92: u32 = mb + (t91 >> 2u);
          mem[t92] = t90.x; mem[t92 + 1u] = t90.y;
          let t93: u32 = v_q;
          let t94: u32 = v_p;
          let t95: u32 = t94 + 8u;
          if (!(t95 >= t94 && t95 <= 262136u && (t95 & 3u) == 0u)) { fl = 1u; return; }
          let t96: u32 = mb + (t95 >> 2u);
          let t97: vec2<u32> = vec2<u32>(mem[t96], mem[t96 + 1u]);
          let t98: u32 = t93 + 40u;
          if (!(t98 >= t93 && t98 <= 262136u && (t98 & 3u) == 0u)) { fl = 1u; return; }
          let t99: u32 = mb + (t98 >> 2u);
          mem[t99] = t97.x; mem[t99 + 1u] = t97.y;
        }
        break;
      }
      if (br == 3u) { br = 0u; }
      if (br != 0u) { break; }
      let t100: u32 = v_i;
      let t101: u32 = 0u;
      let t102: u32 = i32e_gt_s(t100, t101);
      loop {
        if (t102 != 0u) {
          let t103: u32 = v_q;
          let t104: u32 = 32u;
          let t105: u32 = i32e_sub(t103, t104);
          let t106: u32 = v_p;
          let t107: u32 = t106 + 16u;
          if (!(t107 >= t106 && t107 <= 262136u && (t107 & 3u) == 0u)) { fl = 1u; return; }
          let t108: u32 = mb + (t107 >> 2u);
          let t109: vec2<u32> = vec2<u32>(mem[t108], mem[t108 + 1u]);
          let t110: u32 = t105 + 16u;
          if (!(t110 >= t105 && t110 <= 262136u && (t110 & 3u) == 0u)) { fl = 1u; return; }
          let t111: u32 = mb + (t110 >> 2u);
          mem[t111] = t109.x; mem[t111 + 1u] = t109.y;
          let t112: u32 = v_q;
          let t113: u32 = 32u;
          let t114: u32 = i32e_sub(t112, t113);
          let t115: u32 = v_p;
          let t116: u32 = t115 + 24u;
          if (!(t116 >= t115 && t116 <= 262136u && (t116 & 3u) == 0u)) { fl = 1u; return; }
          let t117: u32 = mb + (t116 >> 2u);
          let t118: vec2<u32> = vec2<u32>(mem[t117], mem[t117 + 1u]);
          let t119: u32 = t114 + 24u;
          if (!(t119 >= t114 && t119 <= 262136u && (t119 & 3u) == 0u)) { fl = 1u; return; }
          let t120: u32 = mb + (t119 >> 2u);
          mem[t120] = t118.x; mem[t120 + 1u] = t118.y;
        }
        break;
      }
      if (br == 4u) { br = 0u; }
      if (br != 0u) { break; }
      let t121: u32 = v_i;
      let t122: u32 = 1u;
      let t123: u32 = i32e_add(t121, t122);
      v_i = t123;
      let t124: u32 = v_p;
      let t125: u32 = 32u;
      let t126: u32 = i32e_add(t124, t125);
      v_p = t126;
      let t127: u32 = v_q;
      let t128: u32 = 32u;
      let t129: u32 = i32e_add(t127, t128);
      v_q = t129;
      let t130: u32 = v_i;
      let t131: u32 = 601u;
      let t132: u32 = i32e_lt_s(t130, t131);
      if (t132 != 0u) {
        br = 2u; break;
      }
      break;
    }
    if (br == 2u) { br = 0u; continue; }
    break;
  }
  let t133: u32 = 4096u;
  let t134: u32 = 24576u;
  let t135: u32 = 2404u;
  k_fine_copy(t133, t134, t135);
  if (fl != 0u) { return; }
  let t136: u32 = 0u;
  let t137: u32 = 0u;
  let t138: u32 = t137 + 8u;
  if (!(t138 >= t137 && t138 <= 262136u && (t138 & 3u) == 0u)) { fl = 1u; return; }
  let t139: u32 = mb + (t138 >> 2u);
  let t140: vec2<u32> = vec2<u32>(mem[t139], mem[t139 + 1u]);
  let t141: vec2<u32> = vec2<u32>(0x1u, 0x0u);
  let t142: vec2<u32> = i64e_add(t140, t141);
  let t143: u32 = t136 + 8u;
  if (!(t143 >= t136 && t143 <= 262136u && (t143 & 3u) == 0u)) { fl = 1u; return; }
  let t144: u32 = mb + (t143 >> 2u);
  mem[t144] = t142.x; mem[t144 + 1u] = t142.y;
  return;
}
fn k_refine() {
  var br: u32 = 0u;
  var v_target: vec2<u32>;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 8u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  v_target = t3;
  let t4: u32 = 4096u;
  let t5: u32 = 45056u;
  let t6: u32 = 2404u;
  k_fine_copy(t4, t5, t6);
  if (fl != 0u) { return; }
  let t7: u32 = 0u;
  let t8: u32 = 0u;
  let t9: u32 = t8 + 48u;
  if (!(t9 >= t8 && t9 <= 262136u && (t9 & 3u) == 0u)) { fl = 1u; return; }
  let t10: u32 = mb + (t9 >> 2u);
  let t11: vec2<u32> = vec2<u32>(mem[t10], mem[t10 + 1u]);
  let t12: u32 = t7 + 8u;
  if (!(t12 >= t7 && t12 <= 262136u && (t12 & 3u) == 0u)) { fl = 1u; return; }
  let t13: u32 = mb + (t12 >> 2u);
  mem[t13] = t11.x; mem[t13 + 1u] = t11.y;
  loop {
    loop {
      loop {
        let t14: u32 = 0u;
        let t15: u32 = t14 + 8u;
        if (!(t15 >= t14 && t15 <= 262136u && (t15 & 3u) == 0u)) { fl = 1u; return; }
        let t16: u32 = mb + (t15 >> 2u);
        let t17: vec2<u32> = vec2<u32>(mem[t16], mem[t16 + 1u]);
        let t18: vec2<u32> = v_target;
        let t19: u32 = i64e_ge_u(t17, t18);
        if (t19 != 0u) {
          br = 1u; break;
        }
        k_step_fine();
        if (fl != 0u) { return; }
        br = 2u; break;
      }
      if (br == 2u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t20: u32 = 0u;
  let t21: u32 = 0u;
  let t22: u32 = t20 + 44u;
  if (!(t22 >= t20 && t22 <= 262140u && (t22 & 3u) == 0u)) { fl = 1u; return; }
  let t23: u32 = mb + (t22 >> 2u);
  mem[t23] = t21;
  let t24: u32 = 2u;
  let t25: vec2<u32> = k_norm_fine();
  if (fl != 0u) { return; }
  k_ledger_post(t24, t25);
  if (fl != 0u) { return; }
  return;
}
fn k_alpha(p_d: vec2<u32>) -> u32 {
  var br: u32 = 0u;
  var v_d: vec2<u32> = p_d;
  let t0: vec2<u32> = v_d;
  let t1: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
  let t2: vec2<u32> = f64e_min(t0, t1);
  let t3: vec2<u32> = vec2<u32>(0x0u, 0x406fe000u);
  let t4: vec2<u32> = f64e_mul(t2, t3);
  let t5: u32 = f64e_i32_trunc_f64_u(t4);
  if (fl != 0u) { return 0u; }
  return t5;
}
fn k_write_instance(p_px: vec2<u32>, p_sx: vec2<u32>, p_sy: vec2<u32>, p_ax: vec2<u32>, p_ay: vec2<u32>, p_alpha: u32, p_tag: u32, p_kind: u32, p_flags: u32) {
  var br: u32 = 0u;
  var v_px: vec2<u32> = p_px;
  var v_sx: vec2<u32> = p_sx;
  var v_sy: vec2<u32> = p_sy;
  var v_ax: vec2<u32> = p_ax;
  var v_ay: vec2<u32> = p_ay;
  var v_alpha: u32 = p_alpha;
  var v_tag: u32 = p_tag;
  var v_kind: u32 = p_kind;
  var v_flags: u32 = p_flags;
  var v_p: u32;
  let t0: u32 = 73728u;
  let t1: u32 = 56u;
  let t2: u32 = t1 + 0u;
  if (!(t2 >= t1 && t2 <= 262140u && (t2 & 3u) == 0u)) { fl = 1u; return; }
  let t3: u32 = mb + (t2 >> 2u);
  let t4: u32 = mem[t3];
  let t5: u32 = 52u;
  let t6: u32 = i32e_mul(t4, t5);
  let t7: u32 = i32e_add(t0, t6);
  v_p = t7;
  let t8: u32 = v_p;
  let t9: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t10: u32 = t8 + 0u;
  if (!(t10 >= t8 && t10 <= 262136u && (t10 & 3u) == 0u)) { fl = 1u; return; }
  let t11: u32 = mb + (t10 >> 2u);
  mem[t11] = t9.x; mem[t11 + 1u] = t9.y;
  let t12: u32 = v_p;
  let t13: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t14: u32 = t12 + 8u;
  if (!(t14 >= t12 && t14 <= 262136u && (t14 & 3u) == 0u)) { fl = 1u; return; }
  let t15: u32 = mb + (t14 >> 2u);
  mem[t15] = t13.x; mem[t15 + 1u] = t13.y;
  let t16: u32 = v_p;
  let t17: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t18: u32 = t16 + 16u;
  if (!(t18 >= t16 && t18 <= 262136u && (t18 & 3u) == 0u)) { fl = 1u; return; }
  let t19: u32 = mb + (t18 >> 2u);
  mem[t19] = t17.x; mem[t19 + 1u] = t17.y;
  let t20: u32 = v_p;
  let t21: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t22: u32 = t20 + 24u;
  if (!(t22 >= t20 && t22 <= 262136u && (t22 & 3u) == 0u)) { fl = 1u; return; }
  let t23: u32 = mb + (t22 >> 2u);
  mem[t23] = t21.x; mem[t23 + 1u] = t21.y;
  let t24: u32 = v_p;
  let t25: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t26: u32 = t24 + 32u;
  if (!(t26 >= t24 && t26 <= 262136u && (t26 & 3u) == 0u)) { fl = 1u; return; }
  let t27: u32 = mb + (t26 >> 2u);
  mem[t27] = t25.x; mem[t27 + 1u] = t25.y;
  let t28: u32 = v_p;
  let t29: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t30: u32 = t28 + 40u;
  if (!(t30 >= t28 && t30 <= 262136u && (t30 & 3u) == 0u)) { fl = 1u; return; }
  let t31: u32 = mb + (t30 >> 2u);
  mem[t31] = t29.x; mem[t31 + 1u] = t29.y;
  let t32: u32 = v_p;
  let t33: u32 = 0u;
  let t34: u32 = t32 + 48u;
  if (!(t34 >= t32 && t34 <= 262140u && (t34 & 3u) == 0u)) { fl = 1u; return; }
  let t35: u32 = mb + (t34 >> 2u);
  mem[t35] = t33;
  let t36: u32 = v_p;
  let t37: vec2<u32> = v_px;
  let t38: u32 = f64e_demote(t37);
  let t39: u32 = t36 + 0u;
  if (!(t39 >= t36 && t39 <= 262140u && (t39 & 3u) == 0u)) { fl = 1u; return; }
  let t40: u32 = mb + (t39 >> 2u);
  mem[t40] = t38;
  let t41: u32 = v_p;
  let t42: vec2<u32> = v_sx;
  let t43: u32 = f64e_demote(t42);
  let t44: u32 = t41 + 12u;
  if (!(t44 >= t41 && t44 <= 262140u && (t44 & 3u) == 0u)) { fl = 1u; return; }
  let t45: u32 = mb + (t44 >> 2u);
  mem[t45] = t43;
  let t46: u32 = v_p;
  let t47: vec2<u32> = v_sy;
  let t48: u32 = f64e_demote(t47);
  let t49: u32 = t46 + 16u;
  if (!(t49 >= t46 && t49 <= 262140u && (t49 & 3u) == 0u)) { fl = 1u; return; }
  let t50: u32 = mb + (t49 >> 2u);
  mem[t50] = t48;
  let t51: u32 = v_p;
  let t52: vec2<u32> = v_ax;
  let t53: u32 = f64e_demote(t52);
  let t54: u32 = t51 + 24u;
  if (!(t54 >= t51 && t54 <= 262140u && (t54 & 3u) == 0u)) { fl = 1u; return; }
  let t55: u32 = mb + (t54 >> 2u);
  mem[t55] = t53;
  let t56: u32 = v_p;
  let t57: vec2<u32> = v_ay;
  let t58: u32 = f64e_demote(t57);
  let t59: u32 = t56 + 28u;
  if (!(t59 >= t56 && t59 <= 262140u && (t59 & 3u) == 0u)) { fl = 1u; return; }
  let t60: u32 = mb + (t59 >> 2u);
  mem[t60] = t58;
  let t61: u32 = v_p;
  let t62: u32 = 255u;
  let t63: u32 = t61 + 40u;
  if (!(t63 >= t61 && t63 <= 262143u)) { fl = 1u; return; }
  let t64: u32 = mb + (t63 >> 2u);
  mem[t64] = (mem[t64] & ~(0xffu << ((t63 & 3u) * 8u))) | ((t62 & 0xffu) << ((t63 & 3u) * 8u));
  let t65: u32 = v_p;
  let t66: u32 = 255u;
  let t67: u32 = t65 + 41u;
  if (!(t67 >= t65 && t67 <= 262143u)) { fl = 1u; return; }
  let t68: u32 = mb + (t67 >> 2u);
  mem[t68] = (mem[t68] & ~(0xffu << ((t67 & 3u) * 8u))) | ((t66 & 0xffu) << ((t67 & 3u) * 8u));
  let t69: u32 = v_p;
  let t70: u32 = 255u;
  let t71: u32 = t69 + 42u;
  if (!(t71 >= t69 && t71 <= 262143u)) { fl = 1u; return; }
  let t72: u32 = mb + (t71 >> 2u);
  mem[t72] = (mem[t72] & ~(0xffu << ((t71 & 3u) * 8u))) | ((t70 & 0xffu) << ((t71 & 3u) * 8u));
  let t73: u32 = v_p;
  let t74: u32 = v_alpha;
  let t75: u32 = t73 + 43u;
  if (!(t75 >= t73 && t75 <= 262143u)) { fl = 1u; return; }
  let t76: u32 = mb + (t75 >> 2u);
  mem[t76] = (mem[t76] & ~(0xffu << ((t75 & 3u) * 8u))) | ((t74 & 0xffu) << ((t75 & 3u) * 8u));
  let t77: u32 = v_p;
  let t78: u32 = v_tag;
  let t79: u32 = t77 + 44u;
  if (!(t79 >= t77 && t79 <= 262140u && (t79 & 3u) == 0u)) { fl = 1u; return; }
  let t80: u32 = mb + (t79 >> 2u);
  mem[t80] = t78;
  let t81: u32 = v_p;
  let t82: u32 = v_kind;
  let t83: u32 = t81 + 48u;
  if (!(t83 >= t81 && t83 <= 262143u)) { fl = 1u; return; }
  let t84: u32 = mb + (t83 >> 2u);
  mem[t84] = (mem[t84] & ~(0xffu << ((t83 & 3u) * 8u))) | ((t82 & 0xffu) << ((t83 & 3u) * 8u));
  let t85: u32 = v_p;
  let t86: u32 = v_flags;
  let t87: u32 = t85 + 50u;
  if (!(t87 >= t85 && t87 <= 262143u)) { fl = 1u; return; }
  let t88: u32 = mb + (t87 >> 2u);
  mem[t88] = (mem[t88] & ~(0xffu << ((t87 & 3u) * 8u))) | ((t86 & 0xffu) << ((t87 & 3u) * 8u));
  let t89: u32 = 56u;
  let t90: u32 = 56u;
  let t91: u32 = t90 + 0u;
  if (!(t91 >= t90 && t91 <= 262140u && (t91 & 3u) == 0u)) { fl = 1u; return; }
  let t92: u32 = mb + (t91 >> 2u);
  let t93: u32 = mem[t92];
  let t94: u32 = 1u;
  let t95: u32 = i32e_add(t93, t94);
  let t96: u32 = t89 + 0u;
  if (!(t96 >= t89 && t96 <= 262140u && (t96 & 3u) == 0u)) { fl = 1u; return; }
  let t97: u32 = mb + (t96 >> 2u);
  mem[t97] = t95;
  return;
}
fn k_marks_fine() {
  var br: u32 = 0u;
  var v_i: u32;
  var v_c: u32;
  var v_dr: vec2<u32>;
  var v_dl: vec2<u32>;
  var v_d: vec2<u32>;
  loop {
    loop {
      loop {
        let t0: u32 = v_i;
        let t1: u32 = 601u;
        let t2: u32 = i32e_ge_s(t0, t1);
        if (t2 != 0u) {
          br = 1u; break;
        }
        let t3: u32 = 56u;
        let t4: u32 = t3 + 0u;
        if (!(t4 >= t3 && t4 <= 262140u && (t4 & 3u) == 0u)) { fl = 1u; return; }
        let t5: u32 = mb + (t4 >> 2u);
        let t6: u32 = mem[t5];
        let t7: u32 = 64u;
        let t8: u32 = t7 + 0u;
        if (!(t8 >= t7 && t8 <= 262140u && (t8 & 3u) == 0u)) { fl = 1u; return; }
        let t9: u32 = mb + (t8 >> 2u);
        let t10: u32 = mem[t9];
        let t11: u32 = 1u;
        let t12: u32 = i32e_sub(t10, t11);
        let t13: u32 = i32e_ge_s(t6, t12);
        if (t13 != 0u) {
          br = 1u; break;
        }
        let t14: u32 = 4096u;
        let t15: u32 = v_i;
        let t16: u32 = 5u;
        let t17: u32 = i32e_shl(t15, t16);
        let t18: u32 = i32e_add(t14, t17);
        v_c = t18;
        let t19: u32 = v_c;
        let t20: u32 = t19 + 0u;
        if (!(t20 >= t19 && t20 <= 262136u && (t20 & 3u) == 0u)) { fl = 1u; return; }
        let t21: u32 = mb + (t20 >> 2u);
        let t22: vec2<u32> = vec2<u32>(mem[t21], mem[t21 + 1u]);
        let t23: u32 = v_c;
        let t24: u32 = t23 + 0u;
        if (!(t24 >= t23 && t24 <= 262136u && (t24 & 3u) == 0u)) { fl = 1u; return; }
        let t25: u32 = mb + (t24 >> 2u);
        let t26: vec2<u32> = vec2<u32>(mem[t25], mem[t25 + 1u]);
        let t27: vec2<u32> = f64e_mul(t22, t26);
        let t28: u32 = v_c;
        let t29: u32 = t28 + 8u;
        if (!(t29 >= t28 && t29 <= 262136u && (t29 & 3u) == 0u)) { fl = 1u; return; }
        let t30: u32 = mb + (t29 >> 2u);
        let t31: vec2<u32> = vec2<u32>(mem[t30], mem[t30 + 1u]);
        let t32: u32 = v_c;
        let t33: u32 = t32 + 8u;
        if (!(t33 >= t32 && t33 <= 262136u && (t33 & 3u) == 0u)) { fl = 1u; return; }
        let t34: u32 = mb + (t33 >> 2u);
        let t35: vec2<u32> = vec2<u32>(mem[t34], mem[t34 + 1u]);
        let t36: vec2<u32> = f64e_mul(t31, t35);
        let t37: vec2<u32> = f64e_add(t27, t36);
        v_dr = t37;
        let t38: u32 = v_c;
        let t39: u32 = t38 + 16u;
        if (!(t39 >= t38 && t39 <= 262136u && (t39 & 3u) == 0u)) { fl = 1u; return; }
        let t40: u32 = mb + (t39 >> 2u);
        let t41: vec2<u32> = vec2<u32>(mem[t40], mem[t40 + 1u]);
        let t42: u32 = v_c;
        let t43: u32 = t42 + 16u;
        if (!(t43 >= t42 && t43 <= 262136u && (t43 & 3u) == 0u)) { fl = 1u; return; }
        let t44: u32 = mb + (t43 >> 2u);
        let t45: vec2<u32> = vec2<u32>(mem[t44], mem[t44 + 1u]);
        let t46: vec2<u32> = f64e_mul(t41, t45);
        let t47: u32 = v_c;
        let t48: u32 = t47 + 24u;
        if (!(t48 >= t47 && t48 <= 262136u && (t48 & 3u) == 0u)) { fl = 1u; return; }
        let t49: u32 = mb + (t48 >> 2u);
        let t50: vec2<u32> = vec2<u32>(mem[t49], mem[t49 + 1u]);
        let t51: u32 = v_c;
        let t52: u32 = t51 + 24u;
        if (!(t52 >= t51 && t52 <= 262136u && (t52 & 3u) == 0u)) { fl = 1u; return; }
        let t53: u32 = mb + (t52 >> 2u);
        let t54: vec2<u32> = vec2<u32>(mem[t53], mem[t53 + 1u]);
        let t55: vec2<u32> = f64e_mul(t50, t54);
        let t56: vec2<u32> = f64e_add(t46, t55);
        v_dl = t56;
        let t57: vec2<u32> = v_dr;
        let t58: vec2<u32> = v_dl;
        let t59: vec2<u32> = f64e_add(t57, t58);
        v_d = t59;
        let t60: vec2<u32> = v_d;
        let t61: vec2<u32> = vec2<u32>(0x0u, 0x0u);
        let t62: u32 = f64e_ne(t60, t61);
        loop {
          if (t62 != 0u) {
            let t63: u32 = v_i;
            let t64: u32 = 300u;
            let t65: u32 = i32e_sub(t63, t64);
            let t66: vec2<u32> = f64e_convert_i32_s(t65);
            let t67: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
            let t68: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
            let t69: vec2<u32> = v_dr;
            let t70: vec2<u32> = v_dl;
            let t71: vec2<u32> = v_d;
            let t72: u32 = k_alpha(t71);
            if (fl != 0u) { return; }
            let t73: u32 = 0u;
            let t74: u32 = 1u;
            let t75: u32 = 0u;
            k_write_instance(t66, t67, t68, t69, t70, t72, t73, t74, t75);
            if (fl != 0u) { return; }
          }
          break;
        }
        if (br == 3u) { br = 0u; }
        if (br != 0u) { break; }
        let t76: u32 = v_i;
        let t77: u32 = 1u;
        let t78: u32 = i32e_add(t76, t77);
        v_i = t78;
        br = 2u; break;
      }
      if (br == 2u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 1u) { br = 0u; }
  return;
}
fn k_atan(p_x: vec2<u32>) -> vec2<u32> {
  var br: u32 = 0u;
  var v_x: vec2<u32> = p_x;
  var v_ax: vec2<u32>;
  var v_xx: vec2<u32>;
  var v_z: vec2<u32>;
  var v_w: vec2<u32>;
  var v_s1: vec2<u32>;
  var v_s2: vec2<u32>;
  var v_hi: vec2<u32>;
  var v_lo: vec2<u32>;
  var v_id: u32;
  var v_neg: u32;
  var v_r: vec2<u32>;
  let t0: vec2<u32> = v_x;
  let t1: vec2<u32> = f64e_abs(t0);
  v_ax = t1;
  let t2: vec2<u32> = v_x;
  let t3: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t4: u32 = f64e_lt(t2, t3);
  v_neg = t4;
  let t5: vec2<u32> = v_ax;
  let t6: vec2<u32> = vec2<u32>(0x0u, 0x44100000u);
  let t7: u32 = f64e_ge(t5, t6);
  loop {
    if (t7 != 0u) {
      let t8: vec2<u32> = vec2<u32>(0x54442d18u, 0x3ff921fbu);
      let t9: vec2<u32> = t8;
      let t10: vec2<u32> = vec2<u32>(0x33145c07u, 0x3c91a626u);
      let t11: vec2<u32> = t10;
      let t12: vec2<u32> = f64e_add(t9, t11);
      v_r = t12;
      let t13: u32 = v_neg;
      loop {
        if (t13 != 0u) {
          let t14: vec2<u32> = v_r;
          let t15: vec2<u32> = f64e_neg(t14);
          v_r = t15;
        }
        break;
      }
      if (br == 2u) { br = 0u; }
      if (br != 0u) { break; }
      let t16: vec2<u32> = v_r;
      return t16;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t17: vec2<u32> = v_x;
  v_xx = t17;
  let t18: vec2<u32> = v_ax;
  let t19: vec2<u32> = vec2<u32>(0x0u, 0x3fdc0000u);
  let t20: u32 = f64e_lt(t18, t19);
  loop {
    if (t20 != 0u) {
      let t21: vec2<u32> = v_ax;
      let t22: vec2<u32> = vec2<u32>(0x0u, 0x3e200000u);
      let t23: u32 = f64e_lt(t21, t22);
      loop {
        if (t23 != 0u) {
          let t24: vec2<u32> = v_x;
          return t24;
        }
        break;
      }
      if (br == 4u) { br = 0u; }
      if (br != 0u) { break; }
      let t25: u32 = 4294967295u;
      v_id = t25;
    } else {
      let t26: vec2<u32> = v_ax;
      let t27: vec2<u32> = vec2<u32>(0x0u, 0x3ff30000u);
      let t28: u32 = f64e_lt(t26, t27);
      loop {
        if (t28 != 0u) {
          let t29: vec2<u32> = v_ax;
          let t30: vec2<u32> = vec2<u32>(0x0u, 0x3fe60000u);
          let t31: u32 = f64e_lt(t29, t30);
          loop {
            if (t31 != 0u) {
              let t32: u32 = 0u;
              v_id = t32;
              let t33: vec2<u32> = vec2<u32>(0x0u, 0x40000000u);
              let t34: vec2<u32> = v_ax;
              let t35: vec2<u32> = f64e_mul(t33, t34);
              let t36: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
              let t37: vec2<u32> = f64e_sub(t35, t36);
              let t38: vec2<u32> = vec2<u32>(0x0u, 0x40000000u);
              let t39: vec2<u32> = v_ax;
              let t40: vec2<u32> = f64e_add(t38, t39);
              let t41: vec2<u32> = f64e_div(t37, t40);
              v_xx = t41;
            } else {
              let t42: u32 = 1u;
              v_id = t42;
              let t43: vec2<u32> = v_ax;
              let t44: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
              let t45: vec2<u32> = f64e_sub(t43, t44);
              let t46: vec2<u32> = v_ax;
              let t47: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
              let t48: vec2<u32> = f64e_add(t46, t47);
              let t49: vec2<u32> = f64e_div(t45, t48);
              v_xx = t49;
            }
            break;
          }
          if (br == 6u) { br = 0u; }
          if (br != 0u) { break; }
        } else {
          let t50: vec2<u32> = v_ax;
          let t51: vec2<u32> = vec2<u32>(0x0u, 0x40038000u);
          let t52: u32 = f64e_lt(t50, t51);
          loop {
            if (t52 != 0u) {
              let t53: u32 = 2u;
              v_id = t53;
              let t54: vec2<u32> = v_ax;
              let t55: vec2<u32> = vec2<u32>(0x0u, 0x3ff80000u);
              let t56: vec2<u32> = f64e_sub(t54, t55);
              let t57: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
              let t58: vec2<u32> = vec2<u32>(0x0u, 0x3ff80000u);
              let t59: vec2<u32> = v_ax;
              let t60: vec2<u32> = f64e_mul(t58, t59);
              let t61: vec2<u32> = f64e_add(t57, t60);
              let t62: vec2<u32> = f64e_div(t56, t61);
              v_xx = t62;
            } else {
              let t63: u32 = 3u;
              v_id = t63;
              let t64: vec2<u32> = vec2<u32>(0x0u, 0xbff00000u);
              let t65: vec2<u32> = v_ax;
              let t66: vec2<u32> = f64e_div(t64, t65);
              v_xx = t66;
            }
            break;
          }
          if (br == 7u) { br = 0u; }
          if (br != 0u) { break; }
        }
        break;
      }
      if (br == 5u) { br = 0u; }
      if (br != 0u) { break; }
    }
    break;
  }
  if (br == 3u) { br = 0u; }
  let t67: vec2<u32> = v_xx;
  let t68: vec2<u32> = v_xx;
  let t69: vec2<u32> = f64e_mul(t67, t68);
  v_z = t69;
  let t70: vec2<u32> = v_z;
  let t71: vec2<u32> = v_z;
  let t72: vec2<u32> = f64e_mul(t70, t71);
  v_w = t72;
  let t73: vec2<u32> = v_z;
  let t74: vec2<u32> = vec2<u32>(0x5555550du, 0x3fd55555u);
  let t75: vec2<u32> = t74;
  let t76: vec2<u32> = v_w;
  let t77: vec2<u32> = vec2<u32>(0x920083ffu, 0x3fc24924u);
  let t78: vec2<u32> = t77;
  let t79: vec2<u32> = v_w;
  let t80: vec2<u32> = vec2<u32>(0xc54c206eu, 0x3fb745cdu);
  let t81: vec2<u32> = t80;
  let t82: vec2<u32> = v_w;
  let t83: vec2<u32> = vec2<u32>(0xa0d03d51u, 0x3fb10d66u);
  let t84: vec2<u32> = t83;
  let t85: vec2<u32> = v_w;
  let t86: vec2<u32> = vec2<u32>(0x24760debu, 0x3fa97b4bu);
  let t87: vec2<u32> = t86;
  let t88: vec2<u32> = v_w;
  let t89: vec2<u32> = vec2<u32>(0xe322da11u, 0x3f90ad3au);
  let t90: vec2<u32> = t89;
  let t91: vec2<u32> = f64e_mul(t88, t90);
  let t92: vec2<u32> = f64e_add(t87, t91);
  let t93: vec2<u32> = f64e_mul(t85, t92);
  let t94: vec2<u32> = f64e_add(t84, t93);
  let t95: vec2<u32> = f64e_mul(t82, t94);
  let t96: vec2<u32> = f64e_add(t81, t95);
  let t97: vec2<u32> = f64e_mul(t79, t96);
  let t98: vec2<u32> = f64e_add(t78, t97);
  let t99: vec2<u32> = f64e_mul(t76, t98);
  let t100: vec2<u32> = f64e_add(t75, t99);
  let t101: vec2<u32> = f64e_mul(t73, t100);
  v_s1 = t101;
  let t102: vec2<u32> = v_w;
  let t103: vec2<u32> = vec2<u32>(0x9998ebc4u, 0xbfc99999u);
  let t104: vec2<u32> = t103;
  let t105: vec2<u32> = v_w;
  let t106: vec2<u32> = vec2<u32>(0xfe231671u, 0xbfbc71c6u);
  let t107: vec2<u32> = t106;
  let t108: vec2<u32> = v_w;
  let t109: vec2<u32> = vec2<u32>(0xaf749a6du, 0xbfb3b0f2u);
  let t110: vec2<u32> = t109;
  let t111: vec2<u32> = v_w;
  let t112: vec2<u32> = vec2<u32>(0x52defd9au, 0xbfadde2du);
  let t113: vec2<u32> = t112;
  let t114: vec2<u32> = v_w;
  let t115: vec2<u32> = vec2<u32>(0x2c6a6c2fu, 0xbfa2b444u);
  let t116: vec2<u32> = t115;
  let t117: vec2<u32> = f64e_mul(t114, t116);
  let t118: vec2<u32> = f64e_add(t113, t117);
  let t119: vec2<u32> = f64e_mul(t111, t118);
  let t120: vec2<u32> = f64e_add(t110, t119);
  let t121: vec2<u32> = f64e_mul(t108, t120);
  let t122: vec2<u32> = f64e_add(t107, t121);
  let t123: vec2<u32> = f64e_mul(t105, t122);
  let t124: vec2<u32> = f64e_add(t104, t123);
  let t125: vec2<u32> = f64e_mul(t102, t124);
  v_s2 = t125;
  let t126: u32 = v_id;
  let t127: u32 = 0u;
  let t128: u32 = i32e_lt_s(t126, t127);
  loop {
    if (t128 != 0u) {
      let t129: vec2<u32> = v_xx;
      let t130: vec2<u32> = v_xx;
      let t131: vec2<u32> = v_s1;
      let t132: vec2<u32> = v_s2;
      let t133: vec2<u32> = f64e_add(t131, t132);
      let t134: vec2<u32> = f64e_mul(t130, t133);
      let t135: vec2<u32> = f64e_sub(t129, t134);
      return t135;
    }
    break;
  }
  if (br == 8u) { br = 0u; }
  let t136: u32 = v_id;
  let t137: u32 = 0u;
  let t138: u32 = i32e_eq(t136, t137);
  loop {
    if (t138 != 0u) {
      let t139: vec2<u32> = vec2<u32>(0x561bb4fu, 0x3fddac67u);
      let t140: vec2<u32> = t139;
      v_hi = t140;
      let t141: vec2<u32> = vec2<u32>(0x222f65e2u, 0x3c7a2b7fu);
      let t142: vec2<u32> = t141;
      v_lo = t142;
    }
    break;
  }
  if (br == 9u) { br = 0u; }
  let t143: u32 = v_id;
  let t144: u32 = 1u;
  let t145: u32 = i32e_eq(t143, t144);
  loop {
    if (t145 != 0u) {
      let t146: vec2<u32> = vec2<u32>(0x54442d18u, 0x3fe921fbu);
      let t147: vec2<u32> = t146;
      v_hi = t147;
      let t148: vec2<u32> = vec2<u32>(0x33145c07u, 0x3c81a626u);
      let t149: vec2<u32> = t148;
      v_lo = t149;
    }
    break;
  }
  if (br == 10u) { br = 0u; }
  let t150: u32 = v_id;
  let t151: u32 = 2u;
  let t152: u32 = i32e_eq(t150, t151);
  loop {
    if (t152 != 0u) {
      let t153: vec2<u32> = vec2<u32>(0xd281f69bu, 0x3fef730bu);
      let t154: vec2<u32> = t153;
      v_hi = t154;
      let t155: vec2<u32> = vec2<u32>(0x7af0cbbdu, 0x3c700788u);
      let t156: vec2<u32> = t155;
      v_lo = t156;
    }
    break;
  }
  if (br == 11u) { br = 0u; }
  let t157: u32 = v_id;
  let t158: u32 = 3u;
  let t159: u32 = i32e_eq(t157, t158);
  loop {
    if (t159 != 0u) {
      let t160: vec2<u32> = vec2<u32>(0x54442d18u, 0x3ff921fbu);
      let t161: vec2<u32> = t160;
      v_hi = t161;
      let t162: vec2<u32> = vec2<u32>(0x33145c07u, 0x3c91a626u);
      let t163: vec2<u32> = t162;
      v_lo = t163;
    }
    break;
  }
  if (br == 12u) { br = 0u; }
  let t164: vec2<u32> = v_hi;
  let t165: vec2<u32> = v_xx;
  let t166: vec2<u32> = v_s1;
  let t167: vec2<u32> = v_s2;
  let t168: vec2<u32> = f64e_add(t166, t167);
  let t169: vec2<u32> = f64e_mul(t165, t168);
  let t170: vec2<u32> = v_lo;
  let t171: vec2<u32> = f64e_sub(t169, t170);
  let t172: vec2<u32> = v_xx;
  let t173: vec2<u32> = f64e_sub(t171, t172);
  let t174: vec2<u32> = f64e_sub(t164, t173);
  v_r = t174;
  let t175: u32 = v_neg;
  loop {
    if (t175 != 0u) {
      let t176: vec2<u32> = v_r;
      let t177: vec2<u32> = f64e_neg(t176);
      v_r = t177;
    }
    break;
  }
  if (br == 13u) { br = 0u; }
  let t178: vec2<u32> = v_r;
  return t178;
}
fn k_cdf(p_x: vec2<u32>) -> vec2<u32> {
  var br: u32 = 0u;
  var v_x: vec2<u32> = p_x;
  var v_a: vec2<u32>;
  var v_b: vec2<u32>;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 16u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  v_a = t3;
  let t4: u32 = 0u;
  let t5: u32 = t4 + 24u;
  if (!(t5 >= t4 && t5 <= 262136u && (t5 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t6: u32 = mb + (t5 >> 2u);
  let t7: vec2<u32> = vec2<u32>(mem[t6], mem[t6 + 1u]);
  v_b = t7;
  let t8: vec2<u32> = v_x;
  let t9: vec2<u32> = v_a;
  let t10: vec2<u32> = f64e_neg(t9);
  let t11: u32 = f64e_le(t8, t10);
  loop {
    if (t11 != 0u) {
      let t12: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      return t12;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t13: vec2<u32> = v_x;
  let t14: vec2<u32> = v_a;
  let t15: u32 = f64e_ge(t13, t14);
  loop {
    if (t15 != 0u) {
      let t16: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
      return t16;
    }
    break;
  }
  if (br == 2u) { br = 0u; }
  let t17: vec2<u32> = vec2<u32>(0x0u, 0x3fe00000u);
  let t18: vec2<u32> = vec2<u32>(0x6dc9c883u, 0x3fd45f30u);
  let t19: vec2<u32> = v_b;
  let t20: vec2<u32> = v_x;
  let t21: vec2<u32> = f64e_mul(t19, t20);
  let t22: vec2<u32> = v_a;
  let t23: vec2<u32> = v_a;
  let t24: vec2<u32> = f64e_mul(t22, t23);
  let t25: vec2<u32> = v_x;
  let t26: vec2<u32> = v_x;
  let t27: vec2<u32> = f64e_mul(t25, t26);
  let t28: vec2<u32> = f64e_sub(t24, t27);
  let t29: vec2<u32> = f64e_sqrt(t28);
  let t30: vec2<u32> = f64e_div(t21, t29);
  let t31: vec2<u32> = k_atan(t30);
  if (fl != 0u) { return vec2<u32>(0u, 0u); }
  let t32: vec2<u32> = f64e_mul(t18, t31);
  let t33: vec2<u32> = f64e_add(t17, t32);
  return t33;
}
fn k_bin_mass(p_j0: u32, p_j1: u32) -> vec2<u32> {
  var br: u32 = 0u;
  var v_j0: u32 = p_j0;
  var v_j1: u32 = p_j1;
  var v_t: vec2<u32>;
  var v_lo: vec2<u32>;
  var v_hi: vec2<u32>;
  var v_ft: vec2<u32>;
  var v_m1: vec2<u32>;
  var v_m2: vec2<u32>;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 8u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  v_t = t3;
  let t4: u32 = v_j0;
  let t5: vec2<u32> = i64e_extend_i32_s(t4);
  v_lo = t5;
  let t6: u32 = v_j1;
  let t7: vec2<u32> = i64e_extend_i32_s(t6);
  v_hi = t7;
  let t8: vec2<u32> = v_t;
  let t9: u32 = i64e_eqz(t8);
  loop {
    if (t9 != 0u) {
      let t10: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
      let t11: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t12: vec2<u32> = v_lo;
      let t13: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t14: u32 = i64e_le_s(t12, t13);
      let t15: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t16: vec2<u32> = v_hi;
      let t17: u32 = i64e_le_s(t15, t16);
      let t18: u32 = i32e_and(t14, t17);
      let t19: vec2<u32> = select(t11, t10, t18 != 0u);
      return t19;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t20: u32 = 0u;
  let t21: u32 = t20 + 24u;
  if (!(t21 >= t20 && t21 <= 262136u && (t21 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t22: u32 = mb + (t21 >> 2u);
  let t23: vec2<u32> = vec2<u32>(mem[t22], mem[t22 + 1u]);
  let t24: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t25: u32 = f64e_eq(t23, t24);
  loop {
    if (t25 != 0u) {
      let t26: vec2<u32> = vec2<u32>(0x0u, 0x3fe00000u);
      let t27: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t28: vec2<u32> = v_lo;
      let t29: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t30: vec2<u32> = v_t;
      let t31: vec2<u32> = i64e_sub(t29, t30);
      let t32: u32 = i64e_le_s(t28, t31);
      let t33: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t34: vec2<u32> = v_t;
      let t35: vec2<u32> = i64e_sub(t33, t34);
      let t36: vec2<u32> = v_hi;
      let t37: u32 = i64e_le_s(t35, t36);
      let t38: u32 = i32e_and(t32, t37);
      let t39: vec2<u32> = select(t27, t26, t38 != 0u);
      v_m1 = t39;
      let t40: vec2<u32> = vec2<u32>(0x0u, 0x3fe00000u);
      let t41: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t42: vec2<u32> = v_lo;
      let t43: vec2<u32> = v_t;
      let t44: u32 = i64e_le_s(t42, t43);
      let t45: vec2<u32> = v_t;
      let t46: vec2<u32> = v_hi;
      let t47: u32 = i64e_le_s(t45, t46);
      let t48: u32 = i32e_and(t44, t47);
      let t49: vec2<u32> = select(t41, t40, t48 != 0u);
      v_m2 = t49;
      let t50: vec2<u32> = v_m1;
      let t51: vec2<u32> = v_m2;
      let t52: vec2<u32> = f64e_add(t50, t51);
      return t52;
    }
    break;
  }
  if (br == 2u) { br = 0u; }
  let t53: vec2<u32> = v_t;
  let t54: vec2<u32> = f64e_convert_i64_s(t53);
  v_ft = t54;
  let t55: u32 = v_j1;
  let t56: vec2<u32> = f64e_convert_i32_s(t55);
  let t57: vec2<u32> = vec2<u32>(0x0u, 0x3fe00000u);
  let t58: vec2<u32> = f64e_add(t56, t57);
  let t59: vec2<u32> = v_ft;
  let t60: vec2<u32> = f64e_div(t58, t59);
  let t61: vec2<u32> = k_cdf(t60);
  if (fl != 0u) { return vec2<u32>(0u, 0u); }
  let t62: u32 = v_j0;
  let t63: vec2<u32> = f64e_convert_i32_s(t62);
  let t64: vec2<u32> = vec2<u32>(0x0u, 0x3fe00000u);
  let t65: vec2<u32> = f64e_sub(t63, t64);
  let t66: vec2<u32> = v_ft;
  let t67: vec2<u32> = f64e_div(t65, t66);
  let t68: vec2<u32> = k_cdf(t67);
  if (fl != 0u) { return vec2<u32>(0u, 0u); }
  let t69: vec2<u32> = f64e_sub(t61, t68);
  return t69;
}
fn k_marks_coarse() {
  var br: u32 = 0u;
  var v_n: u32;
  var v_i0: u32;
  var v_i1: u32;
  var v_j0: u32;
  var v_j1: u32;
  var v_m: vec2<u32>;
  let t0: u32 = 32u;
  let t1: u32 = t0 + 0u;
  if (!(t1 >= t0 && t1 <= 262136u && (t1 & 3u) == 0u)) { fl = 1u; return; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: vec2<u32> = vec2<u32>(mem[t2], mem[t2 + 1u]);
  let t4: u32 = f64e_i32_trunc_f64_s(t3);
  if (fl != 0u) { return; }
  v_n = t4;
  let t5: u32 = v_n;
  let t6: u32 = 1u;
  let t7: u32 = i32e_lt_s(t5, t6);
  loop {
    if (t7 != 0u) {
      let t8: u32 = 1u;
      v_n = t8;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  loop {
    loop {
      loop {
        let t9: u32 = v_i0;
        let t10: u32 = 601u;
        let t11: u32 = 1u;
        let t12: u32 = i32e_sub(t10, t11);
        let t13: u32 = i32e_gt_s(t9, t12);
        if (t13 != 0u) {
          br = 2u; break;
        }
        let t14: u32 = 56u;
        let t15: u32 = t14 + 0u;
        if (!(t15 >= t14 && t15 <= 262140u && (t15 & 3u) == 0u)) { fl = 1u; return; }
        let t16: u32 = mb + (t15 >> 2u);
        let t17: u32 = mem[t16];
        let t18: u32 = 64u;
        let t19: u32 = t18 + 0u;
        if (!(t19 >= t18 && t19 <= 262140u && (t19 & 3u) == 0u)) { fl = 1u; return; }
        let t20: u32 = mb + (t19 >> 2u);
        let t21: u32 = mem[t20];
        let t22: u32 = 1u;
        let t23: u32 = i32e_sub(t21, t22);
        let t24: u32 = i32e_ge_s(t17, t23);
        if (t24 != 0u) {
          br = 2u; break;
        }
        let t25: u32 = v_i0;
        let t26: u32 = v_n;
        let t27: u32 = 1u;
        let t28: u32 = i32e_sub(t26, t27);
        let t29: u32 = i32e_add(t25, t28);
        v_i1 = t29;
        let t30: u32 = v_i1;
        let t31: u32 = 600u;
        let t32: u32 = i32e_gt_s(t30, t31);
        loop {
          if (t32 != 0u) {
            let t33: u32 = 600u;
            v_i1 = t33;
          }
          break;
        }
        if (br == 4u) { br = 0u; }
        if (br != 0u) { break; }
        let t34: u32 = v_i0;
        let t35: u32 = 300u;
        let t36: u32 = i32e_sub(t34, t35);
        v_j0 = t36;
        let t37: u32 = v_i1;
        let t38: u32 = 300u;
        let t39: u32 = i32e_sub(t37, t38);
        v_j1 = t39;
        let t40: u32 = v_j0;
        let t41: u32 = v_j1;
        let t42: vec2<u32> = k_bin_mass(t40, t41);
        if (fl != 0u) { return; }
        v_m = t42;
        let t43: vec2<u32> = v_m;
        let t44: vec2<u32> = vec2<u32>(0x0u, 0x0u);
        let t45: u32 = f64e_ne(t43, t44);
        loop {
          if (t45 != 0u) {
            let t46: u32 = v_j0;
            let t47: u32 = v_j1;
            let t48: u32 = i32e_add(t46, t47);
            let t49: vec2<u32> = f64e_convert_i32_s(t48);
            let t50: vec2<u32> = vec2<u32>(0x0u, 0x3fe00000u);
            let t51: vec2<u32> = f64e_mul(t49, t50);
            let t52: u32 = v_j1;
            let t53: u32 = v_j0;
            let t54: u32 = i32e_sub(t52, t53);
            let t55: u32 = 1u;
            let t56: u32 = i32e_add(t54, t55);
            let t57: vec2<u32> = f64e_convert_i32_s(t56);
            let t58: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
            let t59: vec2<u32> = v_m;
            let t60: vec2<u32> = vec2<u32>(0x0u, 0x0u);
            let t61: vec2<u32> = v_m;
            let t62: u32 = k_alpha(t61);
            if (fl != 0u) { return; }
            let t63: u32 = 0u;
            let t64: u32 = 1u;
            let t65: u32 = 2u;
            k_write_instance(t51, t57, t58, t59, t60, t62, t63, t64, t65);
            if (fl != 0u) { return; }
          }
          break;
        }
        if (br == 5u) { br = 0u; }
        if (br != 0u) { break; }
        let t66: u32 = v_i0;
        let t67: u32 = v_n;
        let t68: u32 = i32e_add(t66, t67);
        v_i0 = t68;
        br = 3u; break;
      }
      if (br == 3u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 2u) { br = 0u; }
  return;
}
fn k_reach_fine() -> u32 {
  var br: u32 = 0u;
  var v_far: u32;
  var v_p: u32;
  var v_i: u32;
  var v_d: u32;
  let t0: u32 = 4096u;
  v_p = t0;
  loop {
    loop {
      let t1: u32 = v_p;
      let t2: u32 = t1 + 0u;
      if (!(t2 >= t1 && t2 <= 262136u && (t2 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t3: u32 = mb + (t2 >> 2u);
      let t4: vec2<u32> = vec2<u32>(mem[t3], mem[t3 + 1u]);
      let t5: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t6: u32 = f64e_ne(t4, t5);
      let t7: u32 = v_p;
      let t8: u32 = t7 + 8u;
      if (!(t8 >= t7 && t8 <= 262136u && (t8 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t9: u32 = mb + (t8 >> 2u);
      let t10: vec2<u32> = vec2<u32>(mem[t9], mem[t9 + 1u]);
      let t11: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t12: u32 = f64e_ne(t10, t11);
      let t13: u32 = i32e_or(t6, t12);
      let t14: u32 = v_p;
      let t15: u32 = t14 + 16u;
      if (!(t15 >= t14 && t15 <= 262136u && (t15 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t16: u32 = mb + (t15 >> 2u);
      let t17: vec2<u32> = vec2<u32>(mem[t16], mem[t16 + 1u]);
      let t18: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t19: u32 = f64e_ne(t17, t18);
      let t20: u32 = v_p;
      let t21: u32 = t20 + 24u;
      if (!(t21 >= t20 && t21 <= 262136u && (t21 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t22: u32 = mb + (t21 >> 2u);
      let t23: vec2<u32> = vec2<u32>(mem[t22], mem[t22 + 1u]);
      let t24: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      let t25: u32 = f64e_ne(t23, t24);
      let t26: u32 = i32e_or(t19, t25);
      let t27: u32 = i32e_or(t13, t26);
      loop {
        if (t27 != 0u) {
          let t28: u32 = v_i;
          let t29: u32 = 300u;
          let t30: u32 = i32e_sub(t28, t29);
          v_d = t30;
          let t31: u32 = v_d;
          let t32: u32 = 0u;
          let t33: u32 = i32e_lt_s(t31, t32);
          loop {
            if (t33 != 0u) {
              let t34: u32 = 0u;
              let t35: u32 = v_d;
              let t36: u32 = i32e_sub(t34, t35);
              v_d = t36;
            }
            break;
          }
          if (br == 3u) { br = 0u; }
          if (br != 0u) { break; }
          let t37: u32 = v_d;
          let t38: u32 = v_far;
          let t39: u32 = i32e_gt_s(t37, t38);
          loop {
            if (t39 != 0u) {
              let t40: u32 = v_d;
              v_far = t40;
            }
            break;
          }
          if (br == 4u) { br = 0u; }
          if (br != 0u) { break; }
        }
        break;
      }
      if (br == 2u) { br = 0u; }
      if (br != 0u) { break; }
      let t41: u32 = v_i;
      let t42: u32 = 1u;
      let t43: u32 = i32e_add(t41, t42);
      v_i = t43;
      let t44: u32 = v_p;
      let t45: u32 = 32u;
      let t46: u32 = i32e_add(t44, t45);
      v_p = t46;
      let t47: u32 = v_i;
      let t48: u32 = 601u;
      let t49: u32 = i32e_lt_s(t47, t48);
      if (t49 != 0u) {
        br = 1u; break;
      }
      break;
    }
    if (br == 1u) { br = 0u; continue; }
    break;
  }
  let t50: u32 = v_far;
  return t50;
}
fn k_reach() -> u32 {
  var br: u32 = 0u;
  var b1_0: u32;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 44u;
  if (!(t1 >= t0 && t1 <= 262140u && (t1 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: u32 = mem[t2];
  let t4: u32 = i32e_eqz(t3);
  loop {
    if (t4 != 0u) {
      let t5: u32 = k_reach_fine();
      if (fl != 0u) { return 0u; }
      b1_0 = t5;
    } else {
      let t6: u32 = 0u;
      let t7: u32 = t6 + 8u;
      if (!(t7 >= t6 && t7 <= 262136u && (t7 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t8: u32 = mb + (t7 >> 2u);
      let t9: vec2<u32> = vec2<u32>(mem[t8], mem[t8 + 1u]);
      let t10: u32 = i64e_wrap(t9);
      b1_0 = t10;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t11: u32 = b1_0;
  return t11;
}
fn k_m2_fine() -> vec2<u32> {
  var br: u32 = 0u;
  var v_sum: vec2<u32>;
  var v_p: u32;
  var v_i: u32;
  var v_j: vec2<u32>;
  let t0: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  v_sum = t0;
  let t1: u32 = 4096u;
  v_p = t1;
  loop {
    loop {
      let t2: u32 = v_i;
      let t3: vec2<u32> = f64e_convert_i32_s(t2);
      let t4: vec2<u32> = vec2<u32>(0x0u, 0x4072c000u);
      let t5: vec2<u32> = f64e_sub(t3, t4);
      v_j = t5;
      let t6: vec2<u32> = v_sum;
      let t7: vec2<u32> = v_j;
      let t8: vec2<u32> = v_j;
      let t9: vec2<u32> = f64e_mul(t7, t8);
      let t10: u32 = v_p;
      let t11: vec2<u32> = k_walk_sum4(t10);
      if (fl != 0u) { return vec2<u32>(0u, 0u); }
      let t12: vec2<u32> = f64e_mul(t9, t11);
      let t13: vec2<u32> = f64e_add(t6, t12);
      v_sum = t13;
      let t14: u32 = v_i;
      let t15: u32 = 1u;
      let t16: u32 = i32e_add(t14, t15);
      v_i = t16;
      let t17: u32 = v_p;
      let t18: u32 = 32u;
      let t19: u32 = i32e_add(t17, t18);
      v_p = t19;
      let t20: u32 = v_i;
      let t21: u32 = 601u;
      let t22: u32 = i32e_lt_s(t20, t21);
      if (t22 != 0u) {
        br = 1u; break;
      }
      break;
    }
    if (br == 1u) { br = 0u; continue; }
    break;
  }
  let t23: vec2<u32> = v_sum;
  return t23;
}
fn k_second_moment() -> vec2<u32> {
  var br: u32 = 0u;
  var b1_0: vec2<u32>;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 44u;
  if (!(t1 >= t0 && t1 <= 262140u && (t1 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: u32 = mem[t2];
  let t4: u32 = i32e_eqz(t3);
  loop {
    if (t4 != 0u) {
      let t5: vec2<u32> = k_m2_fine();
      if (fl != 0u) { return vec2<u32>(0u, 0u); }
      b1_0 = t5;
    } else {
      let t6: vec2<u32> = vec2<u32>(0x0u, 0x3ff00000u);
      let t7: u32 = 0u;
      let t8: u32 = t7 + 24u;
      if (!(t8 >= t7 && t8 <= 262136u && (t8 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
      let t9: u32 = mb + (t8 >> 2u);
      let t10: vec2<u32> = vec2<u32>(mem[t9], mem[t9 + 1u]);
      let t11: vec2<u32> = f64e_sub(t6, t10);
      let t12: u32 = 0u;
      let t13: u32 = t12 + 8u;
      if (!(t13 >= t12 && t13 <= 262136u && (t13 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
      let t14: u32 = mb + (t13 >> 2u);
      let t15: vec2<u32> = vec2<u32>(mem[t14], mem[t14 + 1u]);
      let t16: vec2<u32> = f64e_convert_i64_u(t15);
      let t17: u32 = 0u;
      let t18: u32 = t17 + 8u;
      if (!(t18 >= t17 && t18 <= 262136u && (t18 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
      let t19: u32 = mb + (t18 >> 2u);
      let t20: vec2<u32> = vec2<u32>(mem[t19], mem[t19 + 1u]);
      let t21: vec2<u32> = f64e_convert_i64_u(t20);
      let t22: vec2<u32> = f64e_mul(t16, t21);
      let t23: vec2<u32> = f64e_mul(t11, t22);
      b1_0 = t23;
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t24: vec2<u32> = b1_0;
  return t24;
}
fn k_marks() {
  var br: u32 = 0u;
  let t0: u32 = 56u;
  let t1: u32 = 0u;
  let t2: u32 = t0 + 0u;
  if (!(t2 >= t0 && t2 <= 262140u && (t2 & 3u) == 0u)) { fl = 1u; return; }
  let t3: u32 = mb + (t2 >> 2u);
  mem[t3] = t1;
  let t4: u32 = 44u;
  let t5: u32 = t4 + 0u;
  if (!(t5 >= t4 && t5 <= 262140u && (t5 & 3u) == 0u)) { fl = 1u; return; }
  let t6: u32 = mb + (t5 >> 2u);
  let t7: u32 = mem[t6];
  let t8: u32 = i32e_eqz(t7);
  loop {
    if (t8 != 0u) {
      k_marks_fine();
      if (fl != 0u) { return; }
    } else {
      k_marks_coarse();
      if (fl != 0u) { return; }
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t9: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t10: u32 = k_reach();
  if (fl != 0u) { return; }
  let t11: vec2<u32> = f64e_convert_i32_s(t10);
  let t12: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t13: vec2<u32> = k_second_moment();
  if (fl != 0u) { return; }
  let t14: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t15: u32 = 255u;
  let t16: u32 = 1u;
  let t17: u32 = 4u;
  let t18: u32 = 1u;
  let t19: u32 = 44u;
  let t20: u32 = t19 + 0u;
  if (!(t20 >= t19 && t20 <= 262140u && (t20 & 3u) == 0u)) { fl = 1u; return; }
  let t21: u32 = mb + (t20 >> 2u);
  let t22: u32 = mem[t21];
  let t23: u32 = 1u;
  let t24: u32 = i32e_shl(t22, t23);
  let t25: u32 = i32e_or(t18, t24);
  k_write_instance(t9, t11, t12, t13, t14, t15, t16, t17, t25);
  if (fl != 0u) { return; }
  return;
}
fn k_frame(p_n: u32) -> u32 {
  var br: u32 = 0u;
  var v_n: u32 = p_n;
  var v_rem: vec2<u32>;
  var v_n64: vec2<u32>;
  var v_k: u32;
  let t0: u32 = 0u;
  let t1: u32 = t0 + 44u;
  if (!(t1 >= t0 && t1 <= 262140u && (t1 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t2: u32 = mb + (t1 >> 2u);
  let t3: u32 = mem[t2];
  let t4: u32 = i32e_eqz(t3);
  loop {
    if (t4 != 0u) {
      let t5: u32 = k_allocate();
      if (fl != 0u) { return 0u; }
      let t6: u32 = i32e_eqz(t5);
      loop {
        if (t6 != 0u) {
          k_coarsen();
          if (fl != 0u) { return 0u; }
        }
        break;
      }
      if (br == 2u) { br = 0u; }
      if (br != 0u) { break; }
    } else {
      let t7: u32 = k_allocate();
      if (fl != 0u) { return 0u; }
      loop {
        if (t7 != 0u) {
          k_refine();
          if (fl != 0u) { return 0u; }
        }
        break;
      }
      if (br == 3u) { br = 0u; }
      if (br != 0u) { break; }
    }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t8: vec2<u32> = vec2<u32>(0x12cu, 0x0u);
  let t9: u32 = 0u;
  let t10: u32 = t9 + 8u;
  if (!(t10 >= t9 && t10 <= 262136u && (t10 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t11: u32 = mb + (t10 >> 2u);
  let t12: vec2<u32> = vec2<u32>(mem[t11], mem[t11 + 1u]);
  let t13: vec2<u32> = i64e_sub(t8, t12);
  v_rem = t13;
  let t14: u32 = v_n;
  let t15: vec2<u32> = i64e_extend_i32_s(t14);
  v_n64 = t15;
  let t16: vec2<u32> = v_n64;
  let t17: vec2<u32> = v_rem;
  let t18: u32 = i64e_gt_s(t16, t17);
  loop {
    if (t18 != 0u) {
      let t19: vec2<u32> = v_rem;
      v_n64 = t19;
    }
    break;
  }
  if (br == 4u) { br = 0u; }
  let t20: vec2<u32> = v_n64;
  let t21: vec2<u32> = vec2<u32>(0x0u, 0x0u);
  let t22: u32 = i64e_lt_s(t20, t21);
  loop {
    if (t22 != 0u) {
      let t23: vec2<u32> = vec2<u32>(0x0u, 0x0u);
      v_n64 = t23;
    }
    break;
  }
  if (br == 5u) { br = 0u; }
  let t24: u32 = 0u;
  let t25: u32 = t24 + 44u;
  if (!(t25 >= t24 && t25 <= 262140u && (t25 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t26: u32 = mb + (t25 >> 2u);
  let t27: u32 = mem[t26];
  let t28: u32 = i32e_eqz(t27);
  loop {
    if (t28 != 0u) {
      let t29: vec2<u32> = v_n64;
      let t30: u32 = i64e_wrap(t29);
      v_k = t30;
      loop {
        loop {
          loop {
            let t31: u32 = v_k;
            let t32: u32 = i32e_eqz(t31);
            if (t32 != 0u) {
              br = 7u; break;
            }
            k_step_fine();
            if (fl != 0u) { return 0u; }
            let t33: u32 = v_k;
            let t34: u32 = 1u;
            let t35: u32 = i32e_sub(t33, t34);
            v_k = t35;
            br = 8u; break;
          }
          if (br == 8u) { br = 0u; continue; }
          break;
        }
        if (br != 0u) { break; }
        break;
      }
      if (br == 7u) { br = 0u; }
      if (br != 0u) { break; }
    } else {
      let t36: u32 = 0u;
      let t37: u32 = 0u;
      let t38: u32 = t37 + 8u;
      if (!(t38 >= t37 && t38 <= 262136u && (t38 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t39: u32 = mb + (t38 >> 2u);
      let t40: vec2<u32> = vec2<u32>(mem[t39], mem[t39 + 1u]);
      let t41: vec2<u32> = v_n64;
      let t42: vec2<u32> = i64e_add(t40, t41);
      let t43: u32 = t36 + 8u;
      if (!(t43 >= t36 && t43 <= 262136u && (t43 & 3u) == 0u)) { fl = 1u; return 0u; }
      let t44: u32 = mb + (t43 >> 2u);
      mem[t44] = t42.x; mem[t44 + 1u] = t42.y;
    }
    break;
  }
  if (br == 6u) { br = 0u; }
  k_marks();
  if (fl != 0u) { return 0u; }
  let t45: u32 = 0u;
  let t46: u32 = t45 + 56u;
  if (!(t46 >= t45 && t46 <= 262140u && (t46 & 3u) == 0u)) { fl = 1u; return 0u; }
  let t47: u32 = mb + (t46 >> 2u);
  let t48: u32 = mem[t47];
  return t48;
}
fn k_digest() -> vec2<u32> {
  var br: u32 = 0u;
  var v_h: vec2<u32>;
  var v_p: u32;
  var v_end: u32;
  let t0: vec2<u32> = vec2<u32>(0x84222325u, 0xcbf29ce4u);
  v_h = t0;
  let t1: u32 = 73728u;
  v_p = t1;
  let t2: u32 = 73728u;
  let t3: u32 = 56u;
  let t4: u32 = t3 + 0u;
  if (!(t4 >= t3 && t4 <= 262140u && (t4 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t5: u32 = mb + (t4 >> 2u);
  let t6: u32 = mem[t5];
  let t7: u32 = 52u;
  let t8: u32 = i32e_mul(t6, t7);
  let t9: u32 = i32e_add(t2, t8);
  v_end = t9;
  loop {
    loop {
      loop {
        let t10: u32 = v_p;
        let t11: u32 = v_end;
        let t12: u32 = i32e_ge_u(t10, t11);
        if (t12 != 0u) {
          br = 1u; break;
        }
        let t13: vec2<u32> = v_h;
        let t14: u32 = v_p;
        let t15: u32 = t14 + 0u;
        if (!(t15 >= t14 && t15 <= 262143u)) { fl = 1u; return vec2<u32>(0u, 0u); }
        let t16: u32 = mb + (t15 >> 2u);
        let t17: vec2<u32> = vec2<u32>((mem[t16] >> ((t15 & 3u) * 8u)) & 0xffu, 0u);
        let t18: vec2<u32> = i64e_xor(t13, t17);
        let t19: vec2<u32> = vec2<u32>(0x1b3u, 0x100u);
        let t20: vec2<u32> = i64e_mul(t18, t19);
        v_h = t20;
        let t21: u32 = v_p;
        let t22: u32 = 1u;
        let t23: u32 = i32e_add(t21, t22);
        v_p = t23;
        br = 2u; break;
      }
      if (br == 2u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 1u) { br = 0u; }
  let t24: u32 = 65536u;
  v_p = t24;
  let t25: u32 = 65536u;
  let t26: u32 = 60u;
  let t27: u32 = t26 + 0u;
  if (!(t27 >= t26 && t27 <= 262140u && (t27 & 3u) == 0u)) { fl = 1u; return vec2<u32>(0u, 0u); }
  let t28: u32 = mb + (t27 >> 2u);
  let t29: u32 = mem[t28];
  let t30: u32 = 32u;
  let t31: u32 = i32e_mul(t29, t30);
  let t32: u32 = i32e_add(t25, t31);
  v_end = t32;
  loop {
    loop {
      loop {
        let t33: u32 = v_p;
        let t34: u32 = v_end;
        let t35: u32 = i32e_ge_u(t33, t34);
        if (t35 != 0u) {
          br = 3u; break;
        }
        let t36: vec2<u32> = v_h;
        let t37: u32 = v_p;
        let t38: u32 = t37 + 0u;
        if (!(t38 >= t37 && t38 <= 262143u)) { fl = 1u; return vec2<u32>(0u, 0u); }
        let t39: u32 = mb + (t38 >> 2u);
        let t40: vec2<u32> = vec2<u32>((mem[t39] >> ((t38 & 3u) * 8u)) & 0xffu, 0u);
        let t41: vec2<u32> = i64e_xor(t36, t40);
        let t42: vec2<u32> = vec2<u32>(0x1b3u, 0x100u);
        let t43: vec2<u32> = i64e_mul(t41, t42);
        v_h = t43;
        let t44: u32 = v_p;
        let t45: u32 = 1u;
        let t46: u32 = i32e_add(t44, t45);
        v_p = t46;
        br = 4u; break;
      }
      if (br == 4u) { br = 0u; continue; }
      break;
    }
    if (br != 0u) { break; }
    break;
  }
  if (br == 3u) { br = 0u; }
  let t47: vec2<u32> = v_h;
  return t47;
}
fn k_set_view(p_cpp: vec2<u32>, p_w: u32) {
  var br: u32 = 0u;
  var v_cpp: vec2<u32> = p_cpp;
  var v_w: u32 = p_w;
  let t0: u32 = 0u;
  let t1: vec2<u32> = v_cpp;
  let t2: u32 = t0 + 32u;
  if (!(t2 >= t0 && t2 <= 262136u && (t2 & 3u) == 0u)) { fl = 1u; return; }
  let t3: u32 = mb + (t2 >> 2u);
  mem[t3] = t1.x; mem[t3 + 1u] = t1.y;
  let t4: u32 = 0u;
  let t5: u32 = v_w;
  let t6: u32 = t4 + 40u;
  if (!(t6 >= t4 && t6 <= 262140u && (t6 & 3u) == 0u)) { fl = 1u; return; }
  let t7: u32 = mb + (t6 >> 2u);
  mem[t7] = t5;
  return;
}
fn export_init(a0: vec2<u32>) { k_init(a0); }
fn export_frame(a0: u32) -> u32 { return k_frame(a0); }
fn export_digest() -> vec2<u32> { return k_digest(); }
fn export_set_view(a0: vec2<u32>, a1: u32) { k_set_view(a0, a1); }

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
