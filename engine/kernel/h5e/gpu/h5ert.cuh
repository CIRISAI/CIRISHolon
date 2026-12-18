// h5ert.cuh -- lane L2's l2rt.cuh (hand1/kernel-lane f6db6910) with the HAND-5 electron tier's page added to the map
// (SPEC_HAND5_ELECTRON section 8, amendment 1 section 10): the header, OUT, PART and SIGOUT [0x1F50000, 0x1F50440) private
// to the instance (its first four words from the image's tail), and WORK [0x1F51000, 0x1F5A000) mapped onto the instance's
// L2 WORK words, which the electron's point never touches (kfold and kpoint are separate launches).
// l2rt.cuh -- the instance's runtime for the translated kernel (SPEC_L2_AMEND1 section 2).
// Hand-written. Every f64 operation is one IEEE operation, round-to-nearest-even (add, sub, mul, div as C operators
// under -fmad=false; sqrt, nearest, floor, ceil as inline PTX); no CUDA math API function is named (L2G4-GPU (i));
// bit casts are mov.b64. The instance's memory is a map of the WASM kernel's
// linear memory onto: its own WORK and OUT/PART (local memory), the world-and-rule image (global, read-only, the
// bytes the WASM kernel's l2_world and l2_rule wrote), and the GL table (__constant__, by bits from c1_table_l2.wat).
// A WebAssembly trap (unreachable, an out-of-range truncation, an integer division by zero, an address outside the map)
// sets the instance's error flag and ends the instance.
#pragma once
#include <stdint.h>

#ifndef L2DEV
#ifdef L2_INLINE
#define L2DEV static __device__ __forceinline__
#else
#define L2DEV static __device__ __noinline__
#endif
#endif
#define L2IN static __device__ __forceinline__
#ifndef L2DEV_I
#define L2DEV_I static __device__ __forceinline__
#endif

// ---- the map (byte addresses of the WASM kernel's memory)
#define L2_H2      0x1F10000u
#define L2_OUT     0x1F10100u
#define L2_IMG_END 0x1F18000u                 // header, OUT, PART, LIST, UW, RIN, ED, ED_W: [H2, IMG_END)
#define L2_WORK0   0x1F18000u
#define L2_WORK1   0x1F26940u                 // the highest WORK byte c0_beat2.wat names: M_WP + 37 x 64
#define L2_WWORDS  ((L2_WORK1 - L2_WORK0) / 8u)
#define L2_GL0     (0x1F1D400u + 0x200u)      // $S_C + 0x200: the GL table $b2_glfill writes
#define L2_GL1     (L2_GL0 + 1280u)           // SPEC_L2_AMEND3: n = 10, 12, 16 at $S_C + 0x400 .. + 0x700
#define L2_HWORDS  96u                        // [H2, H2 + 0x300): header, OUT, PART, private to the instance
#define L2_LOW_BYTES 0x100u                   // [0, 0x100): the WASM kernel's low memory, carried with the image
#define L2_IMG_WORDS0 ((L2_IMG_END - L2_H2) / 8u + L2_LOW_BYTES / 8u)
#define H5_HDR_WORDS 4u                      // the electron's header (plants, refusals, lam, last_rc) after the L2 image
#define L2_IMG_WORDS (L2_IMG_WORDS0 + H5_HDR_WORDS)
#define H5_E0 0x1F50000u
#define H5_E1 0x1F50500u                      // SPEC_HAND8_MASS: the forms' vectors [0x1F50440, 0x1F50500) private too
#define H5_EWORDS ((H5_E1 - H5_E0) / 8u)
#define H5_W0 0x1F51000u
#define H5_W1 0x1F5A000u
static_assert(H5_W1 - H5_W0 <= L2_WORK1 - L2_WORK0, "the electron's WORK must fit the instance's L2 WORK words");

struct Ctx {
  uint64_t W[L2_WWORDS];
  uint64_t H[L2_HWORDS];
  uint64_t E[H5_EWORDS];
  const uint64_t *__restrict__ img;           // the world-and-rule image, word 0 at H2; then the low window
  uint8_t *errp;                              // this instance's error flag (host-read after every launch)
#ifdef PLANT_GP7
  int gp7;                                    // PLANT GP7: this instance's l1_sincos argument forced to |x| >= 64
#endif
#ifdef L2_COUNT
  unsigned long long nld, nst;                // words loaded and stored through memory (the traffic count, NATIVE.md)
#endif
};

__device__ unsigned int l2_err_any;           // set by any trap of the launch (a summary; the flags are per instance)
__device__ unsigned long long l2_dbg_addr;     // the last address outside the map (for the report)

L2IN void l2_trap(Ctx &c, int code) {
  if (c.errp) *c.errp = (uint8_t)code;
  atomicOr(&l2_err_any, 1u);
  asm volatile("exit;");
}

// ---- f64 by bits
L2IN double l2_f64_of(uint64_t b) { double r; asm("mov.b64 %0, %1;" : "=d"(r) : "l"(b)); return r; }
L2IN uint64_t l2_bits_of(double x) { uint64_t r; asm("mov.b64 %0, %1;" : "=l"(r) : "d"(x)); return r; }
// add, sub, mul, div are the C operators: with -fmad=false nvcc writes them add.rn / sub.rn / mul.rn and ptxas may not
// fuse them; with -prec-div=true the quotient is div.rn (L2G4-GPU (iii) reads the PTX; plant GP2 builds with -fmad=true)
L2IN double l2_add(double a, double b) { return a + b; }
L2IN double l2_sub(double a, double b) { return a - b; }
L2IN double l2_mul(double a, double b) { return a * b; }
L2IN double l2_div(double a, double b) { return a / b; }
L2IN double l2_sqrt(double a) { double r; asm("sqrt.rn.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_rni(double a) { double r; asm("cvt.rni.f64.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_rmi(double a) { double r; asm("cvt.rmi.f64.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_rpi(double a) { double r; asm("cvt.rpi.f64.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_abs(double a) { return l2_f64_of(l2_bits_of(a) & 0x7fffffffffffffffULL); }
L2IN double l2_neg(double a) { return l2_f64_of(l2_bits_of(a) ^ 0x8000000000000000ULL); }
L2IN double l2_cvt_s32(uint32_t a) { double r; asm("cvt.rn.f64.s32 %0, %1;" : "=d"(r) : "r"(a)); return r; }
L2IN double l2_cvt_u32(uint32_t a) { double r; asm("cvt.rn.f64.u32 %0, %1;" : "=d"(r) : "r"(a)); return r; }
// i64.trunc_f64_s and i32.trunc_f64_s: trap where WebAssembly traps (NaN, or the truncation out of range)
L2IN uint64_t l2_trunc_s64(Ctx &c, double x) {
  if (!(x >= -9223372036854775808.0 && x < 9223372036854775808.0)) l2_trap(c, 2);
  int64_t r; asm("cvt.rzi.s64.f64 %0, %1;" : "=l"(r) : "d"(x)); return (uint64_t)r;
}
L2IN uint32_t l2_trunc_s32(Ctx &c, double x) {
  if (!(x > -2147483649.0 && x < 2147483648.0)) l2_trap(c, 2);
  int32_t r; asm("cvt.rzi.s32.f64 %0, %1;" : "=r"(r) : "d"(x)); return (uint32_t)r;
}
L2IN uint32_t l2_divu(Ctx &c, uint32_t a, uint32_t b) { if (b == 0u) l2_trap(c, 3); return a / b; }
L2IN uint32_t l2_remu(Ctx &c, uint32_t a, uint32_t b) { if (b == 0u) l2_trap(c, 3); return a % b; }

// ---- loads and stores through the map. 8-byte values must be 8-aligned (the kernel's layout is); i32 is half a word.
L2IN uint64_t l2_ld_w(Ctx &c, uint64_t a) {
#ifdef L2_COUNT
  c.nld++;
#endif
  if (a >= L2_GL0 && a < L2_GL1) return L2_GL[(uint32_t)(a - L2_GL0) >> 3];
  if (a >= H5_W0 && a < H5_W1) return c.W[(uint32_t)(a - H5_W0) >> 3];
  if (a >= H5_E0 && a < H5_E1) return c.E[(uint32_t)(a - H5_E0) >> 3];
  if (a >= L2_WORK0 && a < L2_WORK1) return c.W[(uint32_t)(a - L2_WORK0) >> 3];
  if (a >= L2_H2 && a < L2_H2 + 8u * L2_HWORDS) return c.H[(uint32_t)(a - L2_H2) >> 3];
  if (a >= L2_H2 && a < L2_IMG_END) return c.img[(uint32_t)(a - L2_H2) >> 3];
  // $b2_xs evaluates keyeq(donor, v, ax) with donor = 0 where no donor was found (the i32.and reads both operands; the
  // value is not used): addresses 0 .. 23 of the WASM kernel's memory, which the image carries as it found them
  if (a < L2_LOW_BYTES) return c.img[(L2_IMG_END - L2_H2) / 8u + ((uint32_t)a >> 3)];
  l2_dbg_addr = a; l2_trap(c, 4); return 0;
}
L2IN uint64_t *l2_st_w(Ctx &c, uint64_t a) {
#ifdef L2_COUNT
  c.nst++;
#endif
  if (a >= L2_GL0 && a < L2_GL1) { l2_trap(c, 5); return 0; }
  if (a >= H5_W0 && a < H5_W1) return &c.W[(uint32_t)(a - H5_W0) >> 3];
  if (a >= H5_E0 && a < H5_E1) return &c.E[(uint32_t)(a - H5_E0) >> 3];
  if (a >= L2_WORK0 && a < L2_WORK1) return &c.W[(uint32_t)(a - L2_WORK0) >> 3];
  if (a >= L2_H2 && a < L2_H2 + 8u * L2_HWORDS) return &c.H[(uint32_t)(a - L2_H2) >> 3];
  l2_trap(c, 5); return 0;
}
L2IN double l2_ld_f64(Ctx &c, uint64_t a) { if (a & 7u) l2_trap(c, 6); return l2_f64_of(l2_ld_w(c, a)); }
L2IN uint64_t l2_ld_i64(Ctx &c, uint64_t a) { if (a & 7u) l2_trap(c, 6); return l2_ld_w(c, a); }
L2IN uint32_t l2_ld_i32(Ctx &c, uint64_t a) {
  if (a & 3u) l2_trap(c, 6);
  uint64_t w = l2_ld_w(c, a & ~7ull);
  return (a & 4u) ? (uint32_t)(w >> 32) : (uint32_t)w;
}
L2IN void l2_st_f64(Ctx &c, uint64_t a, double x) { if (a & 7u) l2_trap(c, 6); *l2_st_w(c, a) = l2_bits_of(x); }
L2IN void l2_st_i64(Ctx &c, uint64_t a, uint64_t x) { if (a & 7u) l2_trap(c, 6); *l2_st_w(c, a) = x; }
L2IN void l2_st_i32(Ctx &c, uint64_t a, uint32_t x) {
  if (a & 3u) l2_trap(c, 6);
  uint64_t *p = l2_st_w(c, a & ~7ull);
  if (a & 4u) *p = (*p & 0x00000000ffffffffULL) | ((uint64_t)x << 32);
  else *p = (*p & 0xffffffff00000000ULL) | (uint64_t)x;
}

// the instance starts: the world's header copied from the image, OUT and PART zero (WORK is set by $b2_consts)
L2IN void l2_ctx_init(Ctx &c, const uint64_t *img, uint8_t *errp) {
  c.img = img; c.errp = errp;
#ifdef PLANT_GP7
  c.gp7 = 0;
#endif
#ifdef L2_COUNT
  c.nld = 0; c.nst = 0;
#endif
  for (uint32_t i = 0; i < 32u; i++) c.H[i] = img[i];
  for (uint32_t i = 32u; i < L2_HWORDS; i++) c.H[i] = 0;
  for (uint32_t i = 0; i < H5_EWORDS; i++) c.E[i] = i < H5_HDR_WORDS ? img[L2_IMG_WORDS0 + i] : 0;
}
