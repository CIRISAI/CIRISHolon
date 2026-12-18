// h5rt.cuh -- the instance's runtime for the translated HAND-5 kernel (kernel_h5.wasm, SPEC_HAND5).
// Forked from l2rt.cuh (HAND-1 / L2 device lane): the f64 primitives are l2rt.cuh's, unchanged; the memory map is
// HAND-5's: the kernel reads and writes only page 499 (HAND-1's scratch, from 0x1F30000) and page 500 (HAND-5's,
// from 0x1F40000), SPEC_HAND5 section 1. Each instance holds the window of each page that the kernel touches
// (H5_W499_BYTES and H5_W500_BYTES from the start of the page, set from the host survey `h5survey`); any other
// address is a trap. An instance is one WebAssembly instance: its pages persist from call to call, as the CPU
// driver's do, and start as h5_init leaves them.
//
// H5_HOST builds the same translated code for the host (the survey and a host cross-check; not a certified tier):
// add, sub, mul, div, sqrt are the C operators and __builtin_sqrt under -O2 -ffp-contract=off -fno-fast-math on
// x86-64 (SSE2 scalar double, round to nearest even).
#pragma once
#include <stdint.h>

#ifndef H5_W499_BYTES
#define H5_W499_BYTES 0x5800u  // the survey: page 499 touched below 0x5790
#endif
#ifndef H5_W500_BYTES
#define H5_W500_BYTES 0x3000u  // the survey: page 500 touched below 0x2f90
#endif

#ifdef H5_HOST
#define L2DEV static __attribute__((noinline))
#define L2DEV_I static inline
#define L2IN static inline
#else
#ifndef L2DEV
#define L2DEV static __device__ __noinline__
#endif
#define L2IN static __device__ __forceinline__
#ifndef L2DEV_I
#define L2DEV_I static __device__ __forceinline__
#endif
#endif

#define H5_P499 0x1F30000u
#define H5_P500 0x1F40000u
#define H5_N499 (H5_W499_BYTES / 8u)
#define H5_N500 (H5_W500_BYTES / 8u)

struct Ctx {
  uint64_t A[H5_N499];                        // page 499, words from 0x1F30000
  uint64_t B[H5_N500];                        // page 500, words from 0x1F40000
  uint8_t *errp;                              // this instance's error flag
#ifdef H5_HOST
  uint64_t max499, max500;                    // the survey: one past the highest byte touched on each page
#endif
};

#ifdef H5_HOST
#include <stdio.h>
#include <stdlib.h>
static unsigned long long l2_dbg_addr;
L2IN void l2_trap(Ctx &c, int code) {
  fprintf(stderr, "trap %d (address 0x%llx)\n", code, l2_dbg_addr);
  exit(10 + code);
}
#else
__device__ unsigned int l2_err_any;           // set by any trap of the launch (a summary; the flags are per instance)
__device__ unsigned long long l2_dbg_addr;    // the last address outside the map (for the report)
L2IN void l2_trap(Ctx &c, int code) {
  if (c.errp) *c.errp = (uint8_t)code;
  atomicOr(&l2_err_any, 1u);
  asm volatile("exit;");
}
#endif

// ---- f64 by bits (l2rt.cuh)
#ifdef H5_HOST
#include <string.h>
L2IN double l2_f64_of(uint64_t b) { double r; memcpy(&r, &b, 8); return r; }
L2IN uint64_t l2_bits_of(double x) { uint64_t r; memcpy(&r, &x, 8); return r; }
#ifdef H5_COUNT
// the operation count (G-W6 part (a)'s bar, HAND5_AMEND2): every rounded f64 operation and the largest |result|
static unsigned long long h5_nops = 0;
static double h5_maxabs = 0.0;
L2IN double h5_cnt(double r) { h5_nops++; const double a = r < 0 ? -r : r; if (a > h5_maxabs) h5_maxabs = a; return r; }
#else
#define h5_cnt(r) (r)
#endif
L2IN double l2_add(double a, double b) { return h5_cnt(a + b); }
L2IN double l2_sub(double a, double b) { return h5_cnt(a - b); }
L2IN double l2_mul(double a, double b) { return h5_cnt(a * b); }
L2IN double l2_div(double a, double b) { return h5_cnt(a / b); }
L2IN double l2_sqrt(double a) { return h5_cnt(__builtin_sqrt(a)); }
L2IN double l2_rni(double a) { return __builtin_nearbyint(a); }
L2IN double l2_rmi(double a) { return __builtin_floor(a); }
L2IN double l2_rpi(double a) { return __builtin_ceil(a); }
L2IN double l2_cvt_s32(uint32_t a) { return (double)(int32_t)a; }
L2IN double l2_cvt_u32(uint32_t a) { return (double)a; }
L2IN uint64_t l2_trunc_s64(Ctx &c, double x) {
  if (!(x >= -9223372036854775808.0 && x < 9223372036854775808.0)) l2_trap(c, 2);
  return (uint64_t)(int64_t)x;
}
L2IN uint32_t l2_trunc_s32(Ctx &c, double x) {
  if (!(x > -2147483649.0 && x < 2147483648.0)) l2_trap(c, 2);
  return (uint32_t)(int32_t)x;
}
#else
L2IN double l2_f64_of(uint64_t b) { double r; asm("mov.b64 %0, %1;" : "=d"(r) : "l"(b)); return r; }
L2IN uint64_t l2_bits_of(double x) { uint64_t r; asm("mov.b64 %0, %1;" : "=l"(r) : "d"(x)); return r; }
// add, sub, mul, div are the C operators: with -fmad=false nvcc writes them add.rn / sub.rn / mul.rn and ptxas may not
// fuse them; with -prec-div=true the quotient is div.rn (the gate reads the PTX)
L2IN double l2_add(double a, double b) { return a + b; }
L2IN double l2_sub(double a, double b) { return a - b; }
L2IN double l2_mul(double a, double b) { return a * b; }
L2IN double l2_div(double a, double b) { return a / b; }
L2IN double l2_sqrt(double a) { double r; asm("sqrt.rn.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_rni(double a) { double r; asm("cvt.rni.f64.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_rmi(double a) { double r; asm("cvt.rmi.f64.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_rpi(double a) { double r; asm("cvt.rpi.f64.f64 %0, %1;" : "=d"(r) : "d"(a)); return r; }
L2IN double l2_cvt_s32(uint32_t a) { double r; asm("cvt.rn.f64.s32 %0, %1;" : "=d"(r) : "r"(a)); return r; }
L2IN double l2_cvt_u32(uint32_t a) { double r; asm("cvt.rn.f64.u32 %0, %1;" : "=d"(r) : "r"(a)); return r; }
L2IN uint64_t l2_trunc_s64(Ctx &c, double x) {
  if (!(x >= -9223372036854775808.0 && x < 9223372036854775808.0)) l2_trap(c, 2);
  int64_t r; asm("cvt.rzi.s64.f64 %0, %1;" : "=l"(r) : "d"(x)); return (uint64_t)r;
}
L2IN uint32_t l2_trunc_s32(Ctx &c, double x) {
  if (!(x > -2147483649.0 && x < 2147483648.0)) l2_trap(c, 2);
  int32_t r; asm("cvt.rzi.s32.f64 %0, %1;" : "=r"(r) : "d"(x)); return (uint32_t)r;
}
#endif
L2IN double l2_abs(double a) { return l2_f64_of(l2_bits_of(a) & 0x7fffffffffffffffULL); }
L2IN double l2_neg(double a) { return l2_f64_of(l2_bits_of(a) ^ 0x8000000000000000ULL); }
L2IN uint32_t l2_divu(Ctx &c, uint32_t a, uint32_t b) { if (b == 0u) l2_trap(c, 3); return a / b; }
L2IN uint32_t l2_remu(Ctx &c, uint32_t a, uint32_t b) { if (b == 0u) l2_trap(c, 3); return a % b; }

// ---- loads and stores through the map. 8-byte values must be 8-aligned; i32 is half a word.
// $h1_fill_sc evaluates (base_v != 0) & (v[ax] == base_v[ax]) with base_v = 0 when there is no base (the i32.and reads
// both operands; the value is not used): loads from addresses 0 .. 23 of the WebAssembly memory, which no HAND-5 or
// HAND-1 routine writes and no data segment fills, so a fresh instance reads +0 there (as l2rt.cuh's low window). A
// load below H5_LOW_BYTES reads 0; a store there traps.
#define H5_LOW_BYTES 0x100u
L2IN uint64_t *l2_w(Ctx &c, uint64_t a) {
  if (a >= H5_P500 && a < H5_P500 + H5_W500_BYTES) {
#ifdef H5_HOST
    if (a - H5_P500 + 8u > c.max500) c.max500 = a - H5_P500 + 8u;
#endif
    return &c.B[(uint32_t)(a - H5_P500) >> 3];
  }
  if (a >= H5_P499 && a < H5_P499 + H5_W499_BYTES) {
#ifdef H5_HOST
    if (a - H5_P499 + 8u > c.max499) c.max499 = a - H5_P499 + 8u;
#endif
    return &c.A[(uint32_t)(a - H5_P499) >> 3];
  }
  l2_dbg_addr = a; l2_trap(c, 4); return 0;
}
L2IN uint64_t l2_r(Ctx &c, uint64_t a) {
  if (a < H5_LOW_BYTES) return 0;
  return *l2_w(c, a);
}
L2IN double l2_ld_f64(Ctx &c, uint64_t a) { if (a & 7u) l2_trap(c, 6); return l2_f64_of(l2_r(c, a)); }
L2IN uint64_t l2_ld_i64(Ctx &c, uint64_t a) { if (a & 7u) l2_trap(c, 6); return l2_r(c, a); }
L2IN uint32_t l2_ld_i32(Ctx &c, uint64_t a) {
  if (a & 3u) l2_trap(c, 6);
  uint64_t w = l2_r(c, a & ~7ull);
  return (a & 4u) ? (uint32_t)(w >> 32) : (uint32_t)w;
}
L2IN void l2_st_f64(Ctx &c, uint64_t a, double x) { if (a & 7u) l2_trap(c, 6); *l2_w(c, a) = l2_bits_of(x); }
L2IN void l2_st_i64(Ctx &c, uint64_t a, uint64_t x) { if (a & 7u) l2_trap(c, 6); *l2_w(c, a) = x; }
L2IN void l2_st_i32(Ctx &c, uint64_t a, uint32_t x) {
  if (a & 3u) l2_trap(c, 6);
  uint64_t *p = l2_w(c, a & ~7ull);
  if (a & 4u) *p = (*p & 0x00000000ffffffffULL) | ((uint64_t)x << 32);
  else *p = (*p & 0xffffffff00000000ULL) | (uint64_t)x;
}

// the instance starts as a fresh WebAssembly instance: both pages zero (h5_init then writes its state)
L2IN void h5_ctx_zero(Ctx &c, uint8_t *errp) {
  c.errp = errp;
  for (uint32_t i = 0; i < H5_N499; i++) c.A[i] = 0;
  for (uint32_t i = 0; i < H5_N500; i++) c.B[i] = 0;
#ifdef H5_HOST
  c.max499 = 0; c.max500 = 0;
#endif
}
