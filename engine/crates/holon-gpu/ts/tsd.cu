// SPEC_TS step 8 under amendment 1: the two-sector walk on the device. Hand-written: the launch (the header fields the kernel's
// ts_frames and ts_params write, the exports' order and refusal logic of e0_two_sector.wat section 5) and the host's reads and
// writes. Every walk and leaf is translated from the kernel by translate.mjs --ts into tsd_leaves.cuh. One thread owns one walk's
// slot (slot_base + walk x 0x1000; one padding slot after the last). The tables are uploaded once per run as table sets of
// 3 x MAXF doubles (OM, SV, H); a walk's set is its launch record's table_index, and len is lens[table_index].
//
// usage: tsd calls <sets.bin> <walks.bin> <out.bin> <block> <grid|0> <launches>   TSG7: one export call per walk record
//        tsd x0 <sets.bin> <ops.bin> <out.bin> <block> <grid|0> <launches>        TSG0 (gate build only, -DTSD_X0)
//        tsd exp <in.bin> <out.bin> <block> <grid|0>                             TSG0e: $a_exp at each argument
//        tsd bench <sets.bin> <walks.bin> <reps> <block>                          TSG8, the lane's half (reported)
// Plants (-D): PLANT_TP28 every walk's tb from table set 0.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <string>
#include <vector>
#include <chrono>
#include <cuda_runtime.h>
#include "tsd_leaves.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %d\n", cudaGetErrorString(e_), __LINE__); exit(3); } } while (0)
static const uint32_t HEADTS = 0x20D0000u, TS_OM = 0x20E0000u, TS_SV = 0x28E0000u, TS_H = 0x30E0000u;
static const size_t SLOT = 0x1000;
static const size_t MAXF = 1048576;
static const uint32_t BOUND = 1048576u - 15u;

// one walk: the kernel's header state before the call, the call, the OUT records before it
struct Walk {
  int32_t table_index, op, a0, a1;           // op 0 ts_sector(a0), 1 ts_net(a0, a1), 2 ts_sixteen(a0, a1), 3 ts_word(a0)
  int32_t frames_ok, params_ok, kind, washout, read, refusals, pad0, pad1;
  double p, kappa, t_odd, decays;
  double out0[16], out1[16];
};
struct Rec { uint64_t ret; uint64_t out0[16], out1[16]; uint32_t refusals, flag; };

__device__ static inline int32_t &I32(uint8_t *sl, int off) { return *(int32_t *)(sl + off); }
__device__ static inline double &F64(uint8_t *sl, int off) { return *(double *)(sl + off); }
__device__ static double refuse_f(uint8_t *sl) { I32(sl, 24) += 1; return -CUDART_INF; }
__device__ static uint32_t ready(uint8_t *sl) { return (uint32_t)(I32(sl, 4) == 1) & (uint32_t)(I32(sl, 8) == 1); }
__device__ static uint32_t order_ok(uint8_t *sl, int32_t o) { return (uint32_t)((uint32_t)o <= 2u) & (uint32_t)!((o == 0) & (I32(sl, 12) != 0)); }
__device__ static uint32_t sched_ok(uint8_t *sl) {
  return ready(sl) & (uint32_t)((uint32_t)I32(sl, 12) < 3u) & (uint32_t)(I32(sl, 16) == 1) & (uint32_t)(I32(sl, 20) == 1);
}

// the exports of e0_two_sector.wat section 5, in its order (refusals add 1 to the slot's count and return -inf)
__device__ static double run_walk(uint32_t &fl, uint8_t *sl, const double *tb, uint32_t len, const Walk &w) {
  const uint32_t O0 = HEADTS + 0x100u, O1 = HEADTS + 0x180u;
  switch (w.op) {
    case 0: {
      if (!(ready(sl) & order_ok(sl, w.a0))) return refuse_f(sl);
      uint32_t st = sx_ts_walk(fl, sl, tb, len, HEADTS, TS_OM, TS_SV, TS_H, (uint32_t)w.a0, O0);
      if (fl) return 0.0;
      if (st) { sx_ts_out_zero(fl, sl, tb, len, O0); return refuse_f(sl); }
      return F64(sl, 0x140);
    }
    case 1: {
      if (!(ready(sl) & order_ok(sl, w.a0) & order_ok(sl, w.a1))) return refuse_f(sl);
      uint32_t s0 = sx_ts_walk(fl, sl, tb, len, HEADTS, TS_OM, TS_SV, TS_H, (uint32_t)w.a0, O0);
      if (fl) return 0.0;
      uint32_t s1 = sx_ts_walk(fl, sl, tb, len, HEADTS, TS_OM, TS_SV, TS_H, (uint32_t)w.a1, O1);
      if (fl) return 0.0;
      if (s0 | s1) { sx_ts_out_zero(fl, sl, tb, len, O0); sx_ts_out_zero(fl, sl, tb, len, O1); return refuse_f(sl); }
      double l = F64(sl, 0x140), a = F64(sl, 0x1C0), d = F64(sl, 56);
      F64(sl, 0x168) = (l - a) / d;
      F64(sl, 0x170) = (l + a) / d;
      return F64(sl, 0x168);
    }
    case 2: case 3: {
      uint32_t ok = w.op == 2 ? (sched_ok(sl) & (uint32_t)((uint32_t)w.a0 <= 3u) & (uint32_t)((uint32_t)w.a1 <= 1u))
                              : (sched_ok(sl) & (uint32_t)((uint32_t)w.a0 <= 0xFFFFu));
      if (!ok) return refuse_f(sl);
      double y0, y1, y2; uint32_t st;
      if (w.op == 2) sx_ts_walk16(fl, sl, tb, len, HEADTS, TS_OM, TS_SV, TS_H, (uint32_t)w.a0, (uint32_t)w.a1, &y0, &y1, &y2, &st);
      else sx_ts_walkw(fl, sl, tb, len, HEADTS, TS_OM, TS_SV, TS_H, (uint32_t)w.a0, &y0, &y1, &y2, &st);
      if (fl) return 0.0;
      if (st) { sx_ts_out_zero(fl, sl, tb, len, O0); return refuse_f(sl); }
      return sx_ts_out_y(fl, sl, tb, len, O0, y0, y1, y2);
    }
  }
  fl = 1u; return 0.0;
}

__global__ void __launch_bounds__(1024) tsd_calls(long long lo, long long n, uint8_t *slots, const double *tables, const uint32_t *lens,
                                                  int nsets, const Walk *walks, Rec *recs) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) {
    long long b = lo + t;
    const Walk w = walks[b];
    uint8_t *sl = slots + b * SLOT;
    uint32_t fl = 0u; double ret = 0.0;
    // the launch: table_index from the launch record, never from the slot; its bounds checked before anything runs
    if (!(w.table_index >= 0 && w.table_index < nsets && lens[w.table_index] >= 1u && lens[w.table_index] <= BOUND)) fl = 1u;
    else {
      int ti = w.table_index;
#ifdef PLANT_TP28
      ti = 0; // plant TP28: every walk's tb from table set 0
#endif
      const double *tb = tables + (size_t)3 * MAXF * (size_t)ti;
      uint32_t len = lens[w.table_index];
      // the header the kernel's ts_frames and ts_params write (m is the set's len), and the OUT records as they stood
      I32(sl, 0) = (int32_t)len; I32(sl, 4) = w.frames_ok; I32(sl, 8) = w.params_ok; I32(sl, 12) = w.kind;
      I32(sl, 16) = w.washout; I32(sl, 20) = w.read; I32(sl, 24) = w.refusals;
      F64(sl, 32) = w.p; F64(sl, 40) = w.kappa; F64(sl, 48) = w.t_odd; F64(sl, 56) = w.decays;
      F64(sl, 64) = 2.0 * sqrt(w.p * (1.0 - w.p));
      F64(sl, 72) = 2.0 * w.p - 1.0;
      for (int i = 0; i < 16; i++) { F64(sl, 0x100 + 8 * i) = w.out0[i]; F64(sl, 0x180 + 8 * i) = w.out1[i]; }
      ret = run_walk(fl, sl, tb, len, w);
    }
    Rec r;
    r.ret = (uint64_t)__double_as_longlong(ret);
    for (int i = 0; i < 16; i++) { r.out0[i] = *(uint64_t *)(sl + 0x100 + 8 * i); r.out1[i] = *(uint64_t *)(sl + 0x180 + 8 * i); }
    r.refusals = (uint32_t)I32(sl, 24); r.flag = fl;
    recs[b] = r;
  }
}

#ifdef TSD_X0
// TSG0: one probe op per record. kind 0 tsx_op(op, e, v, iv) on the slot; 1 a table load through ts_tab with a parameter base
// (which = table, k); 2 the same through the global literal; 3 the select-guarded read-ahead (k, m); 4 tsx_ld(addr);
// 5 tsx_ldi(addr); 6 tsx_st(addr, v). Each op's fl is its own.
struct Op { int32_t walk, kind, a0, a1; double v; int32_t iv, table_index; };
struct ORec { uint64_t ret; uint32_t flag, pad; };
__global__ void __launch_bounds__(1024) tsd_x0(long long lo, long long n, uint8_t *slots, const double *tables, const uint32_t *lens,
                                               int nsets, const Op *ops, const long long *first, ORec *out) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) {
    long long b = lo + t; // one walk: its ops are first[b] .. first[b + 1]
    uint8_t *sl = slots + b * SLOT;
    for (long long q = first[b]; q < first[b + 1]; q++) {
      const Op o = ops[q];
      uint32_t fl = 0u; double r = 0.0;
      if (!(o.table_index >= 0 && o.table_index < nsets && lens[o.table_index] >= 1u && lens[o.table_index] <= BOUND)) fl = 1u;
      else {
        int ti = o.table_index;
#ifdef PLANT_TP28
        ti = 0;
#endif
        const double *tb = tables + (size_t)3 * MAXF * (size_t)ti;
        uint32_t len = lens[o.table_index];
        switch (o.kind) {
          case 0: r = sx_tsx_op(fl, sl, tb, len, HEADTS, (uint32_t)o.a0, (uint32_t)o.a1, o.v, (uint32_t)o.iv); break;
          case 1: r = sx_tsx_tab(fl, sl, tb, len, (uint32_t)o.a0, (uint32_t)o.a1); break;
          case 2: r = sx_tsx_tabg(fl, sl, tb, len, (uint32_t)o.a0, (uint32_t)o.a1); break;
          case 3: r = sx_tsx_ra(fl, sl, tb, len, (uint32_t)o.a0, (uint32_t)o.a1); break;
          case 4: r = sx_tsx_ld(fl, sl, tb, len, (uint32_t)o.a0); break;
          case 5: r = (double)(int32_t)sx_tsx_ldi(fl, sl, tb, len, (uint32_t)o.a0); break;
          case 6: sx_tsx_st(fl, sl, tb, len, (uint32_t)o.a0, o.v); r = o.v; break;
          default: fl = 1u;
        }
      }
      out[q].ret = (uint64_t)__double_as_longlong(r); out[q].flag = fl; out[q].pad = 0u;
    }
  }
}
#endif

__global__ void tsd_exp(long long n, const uint64_t *in, uint64_t *out, uint32_t *flags) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long i = (long long)blockIdx.x * blockDim.x + threadIdx.x; i < n; i += stride) {
    uint32_t fl = 0u;
    double r = sx_a_exp(fl, nullptr, nullptr, 0u, __longlong_as_double((long long)in[i]));
    out[i] = (uint64_t)__double_as_longlong(r); flags[i] = fl;
  }
}

static std::vector<uint8_t> slurp(const char *p) {
  FILE *f = fopen(p, "rb"); if (!f) { fprintf(stderr, "open %s\n", p); exit(2); }
  fseek(f, 0, SEEK_END); long n = ftell(f); fseek(f, 0, SEEK_SET);
  std::vector<uint8_t> b(n); if (n && fread(b.data(), 1, n, f) != (size_t)n) exit(2); fclose(f); return b;
}
static void spit(const char *p, const void *d, size_t n) { FILE *f = fopen(p, "wb"); if (!f || fwrite(d, 1, n, f) != n) exit(2); fclose(f); }

// sets.bin: u32 nsets, then per set u32 len, u32 0, then OM, SV, H as (len + 15) doubles each
struct Sets { int n; double *d; uint32_t *lens; size_t bytes; std::vector<uint8_t> host; };
static Sets load_sets(const char *p) {
  Sets s; std::vector<uint8_t> b = slurp(p); size_t q = 0;
  s.n = (int)*(uint32_t *)&b[0]; q = 8;
  s.bytes = (size_t)s.n * 3 * MAXF * 8;
  s.host.assign(s.bytes, 0);
  std::vector<uint32_t> lens(s.n);
  for (int i = 0; i < s.n; i++) {
    uint32_t len = *(uint32_t *)&b[q]; q += 8; lens[i] = len;
    size_t e = (size_t)len + 15;
    for (int t = 0; t < 3; t++) { memcpy(&s.host[((size_t)3 * MAXF * i + (size_t)t * MAXF) * 8], &b[q], e * 8); q += e * 8; }
  }
  CK(cudaMalloc(&s.d, s.bytes)); CK(cudaMemcpy(s.d, s.host.data(), s.bytes, cudaMemcpyHostToDevice));
  CK(cudaMalloc(&s.lens, 4 * (size_t)s.n)); CK(cudaMemcpy(s.lens, lens.data(), 4 * (size_t)s.n, cudaMemcpyHostToDevice));
  return s;
}
// the read-back: the device table buffer after the launches, FNV-1a 64 over its bytes, against the upload's
static uint64_t fnv(const uint8_t *p, size_t n) { uint64_t h = 0xcbf29ce484222325ull; for (size_t i = 0; i < n; i++) { h ^= p[i]; h *= 0x100000001b3ull; } return h; }
static void readback(const Sets &s) {
  std::vector<uint8_t> back(s.bytes); CK(cudaMemcpy(back.data(), s.d, s.bytes, cudaMemcpyDeviceToHost));
  uint64_t a = fnv(s.host.data(), s.bytes), b = fnv(back.data(), s.bytes);
  printf("TSD tables read back: fnv %016llx, uploaded %016llx: %s\n", (unsigned long long)b, (unsigned long long)a, a == b ? "equal" : "DIFFER");
}
static void shape(long long n, int block, int grid, int &g) { long long need = (n + block - 1) / block; g = grid > 0 ? grid : (int)(need > 0 ? need : 1); }

int main(int argc, char **argv) {
  if (argc < 2) { fprintf(stderr, "usage: see the header\n"); return 2; }
  std::string mode = argv[1];
  CK(cudaDeviceSetLimit(cudaLimitStackSize, 16384));
  if (mode == "calls" || mode == "bench") {
    Sets s = load_sets(argv[2]);
    std::vector<uint8_t> wb = slurp(argv[3]);
    long long n = (long long)(wb.size() / sizeof(Walk));
    Walk *dw; Rec *dr; uint8_t *dsl;
    CK(cudaMalloc(&dw, wb.size())); CK(cudaMemcpy(dw, wb.data(), wb.size(), cudaMemcpyHostToDevice));
    CK(cudaMalloc(&dr, sizeof(Rec) * n)); CK(cudaMalloc(&dsl, SLOT * (n + 1)));
    if (mode == "bench") {
      int reps = atoi(argv[4]), block = atoi(argv[5]), g; shape(n, block, 0, g);
      double best = 1e30;
      for (int r = 0; r < reps + 1; r++) {
        CK(cudaMemset(dsl, 0, SLOT * (n + 1)));
        auto t0 = std::chrono::steady_clock::now();
        tsd_calls<<<g, block>>>(0, n, dsl, s.d, s.lens, s.n, dw, dr); CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
        double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
        if (r > 0 && dt < best) best = dt;
      }
      printf("TSD bench: %lld walks, best of %d: %.4f s, %.1f walks per second\n", n, reps, best, n / best);
      return 0;
    }
    const char *outp = argv[4]; int block = atoi(argv[5]), grid = atoi(argv[6]), L = atoi(argv[7]);
    CK(cudaMemset(dsl, 0, SLOT * (n + 1)));
    for (int l = 0; l < L; l++) {
      long long lo = n * l / L, hi = n * (l + 1) / L; int g; shape(hi - lo, block, grid, g);
      tsd_calls<<<g, block>>>(lo, hi - lo, dsl, s.d, s.lens, s.n, dw, dr); CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    }
    std::vector<Rec> hr(n); CK(cudaMemcpy(hr.data(), dr, sizeof(Rec) * n, cudaMemcpyDeviceToHost));
    spit(outp, hr.data(), sizeof(Rec) * n);
    readback(s);
    return 0;
  }
#ifdef TSD_X0
  if (mode == "x0") {
    Sets s = load_sets(argv[2]);
    std::vector<uint8_t> ob = slurp(argv[3]);
    // ops.bin: u64 nwalks, then (nwalks + 1) i64 first[], then the ops
    long long nw = *(long long *)&ob[0];
    std::vector<long long> first(nw + 1); memcpy(first.data(), &ob[8], 8 * (nw + 1));
    size_t q0 = 8 + 8 * (nw + 1); long long nops = (long long)((ob.size() - q0) / sizeof(Op));
    Op *dops; long long *dfirst; ORec *dout; uint8_t *dsl;
    CK(cudaMalloc(&dops, nops * sizeof(Op))); CK(cudaMemcpy(dops, &ob[q0], nops * sizeof(Op), cudaMemcpyHostToDevice));
    CK(cudaMalloc(&dfirst, 8 * (nw + 1))); CK(cudaMemcpy(dfirst, first.data(), 8 * (nw + 1), cudaMemcpyHostToDevice));
    CK(cudaMalloc(&dout, nops * sizeof(ORec))); CK(cudaMalloc(&dsl, SLOT * (nw + 1)));
    // the slots' initial fill: byte i of the whole slot array is (i * 131 + 7) & 0xff, the same in the kernel mirror
    std::vector<uint8_t> fill(SLOT * (nw + 1)); for (size_t i = 0; i < fill.size(); i++) fill[i] = (uint8_t)((i * 131 + 7) & 0xff);
    CK(cudaMemcpy(dsl, fill.data(), fill.size(), cudaMemcpyHostToDevice));
    const char *outp = argv[4]; int block = atoi(argv[5]), grid = atoi(argv[6]), L = atoi(argv[7]);
    for (int l = 0; l < L; l++) {
      long long lo = nw * l / L, hi = nw * (l + 1) / L; int g; shape(hi - lo, block, grid, g);
      tsd_x0<<<g, block>>>(lo, hi - lo, dsl, s.d, s.lens, s.n, dops, dfirst, dout); CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    }
    std::vector<ORec> ho(nops); CK(cudaMemcpy(ho.data(), dout, nops * sizeof(ORec), cudaMemcpyDeviceToHost));
    std::vector<uint8_t> hs(SLOT * (nw + 1)); CK(cudaMemcpy(hs.data(), dsl, hs.size(), cudaMemcpyDeviceToHost));
    FILE *f = fopen(outp, "wb"); fwrite(ho.data(), sizeof(ORec), nops, f); fwrite(hs.data(), 1, hs.size(), f); fclose(f);
    readback(s);
    return 0;
  }
#endif
  if (mode == "exp") {
    std::vector<uint8_t> ib = slurp(argv[2]); long long n = (long long)(ib.size() / 8);
    int block = atoi(argv[4]), grid = atoi(argv[5]), g; shape(n, block, grid, g);
    uint64_t *din, *dout; uint32_t *dfl;
    CK(cudaMalloc(&din, 8 * n)); CK(cudaMalloc(&dout, 8 * n)); CK(cudaMalloc(&dfl, 4 * n));
    CK(cudaMemcpy(din, ib.data(), 8 * n, cudaMemcpyHostToDevice));
    tsd_exp<<<g, block>>>(n, din, dout, dfl); CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    std::vector<uint64_t> ho(n); std::vector<uint32_t> hf(n);
    CK(cudaMemcpy(ho.data(), dout, 8 * n, cudaMemcpyDeviceToHost)); CK(cudaMemcpy(hf.data(), dfl, 4 * n, cudaMemcpyDeviceToHost));
    FILE *f = fopen(argv[3], "wb"); fwrite(ho.data(), 8, n, f); fwrite(hf.data(), 4, n, f); fclose(f);
    return 0;
  }
  fprintf(stderr, "unknown mode %s\n", mode.c_str()); return 2;
}
