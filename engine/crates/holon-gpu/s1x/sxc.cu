// SPEC_S1X amendment 7, section 5: lane C (the correlator lane) on the device.
// Hand-written: only the loops over records/groups/lines/chains, memory copies, and launches.
// Every leaf is translated from kernel.wasm by translate.mjs --slot --slot-base 0x38E0000 at each export's
// section-5 slot size: rec (0x1000), line (0x4000), pairsum (0x6000), chain (0xCF000).
// Gather only; per-record control flow; no fused multiply-add; every guard violation sets the thread flag.
//
// usage:
//   sxc rec     <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
//   sxc pairsum <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
//   sxc line    <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
//   sxc chain   <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
//   sxc cube    <in.bin> <out.bin> <N> <inv> <block> <grid|0> <launches>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <stdint.h>
#include <vector>
#include <cuda_runtime.h>
#include <math_constants.h>

namespace sxc_rec_ns   {
#include "sxc_rec_leaves.cuh"
}
namespace sxc_line_ns  {
#include "sxc_line_leaves.cuh"
}
namespace sxc_pair_ns  {
#include "sxc_pair_leaves.cuh"
}
namespace sxc_chain_ns {
#include "sxc_chain_leaves.cuh"
}

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static const uint32_t HEADC      = 0x38E0000u;
static const size_t   SLOT_REC   = 0x1000;
static const size_t   SLOT_LINE  = 0x4000;
static const size_t   SLOT_PAIR  = 0x6000;
static const size_t   SLOT_CHAIN = 0xCF000;
static const uint64_t ONE_BITS   = 0x3ff0000000000000ull;

static long long cap_grid(long long m, int block, long long grid, long long max_slots) {
  long long g = (grid == 0) ? (m + block - 1) / block : grid;
  if (g < 1) g = 1;
  long long max_g = max_slots / block;
  if (max_g < 1) max_g = 1;
  if (g > max_g) g = max_g;
  return g;
}

// ---- mode 1: rec (fns 1..15)
// in.bin: int64 n, then n * 17 uint64 (fn, I0..I15).
// out.bin: per repeat, n * 49 uint64 (O0..O47, flag).
__global__ void __launch_bounds__(1024) sxc_rec_launch(
    long long lo, long long m, uint8_t *slots, const uint64_t *in, uint64_t *out, int maxb) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_REC;
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint64_t *r = in + 17 * idx;
    uint64_t *dst = out + 49 * idx;
    uint64_t fn64 = r[0];
    if (fn64 < 1ull || fn64 > 15ull) {
      for (int j = 0; j < 47; j++) dst[j] = 0ull;
      dst[47] = ONE_BITS;
      dst[48] = 0ull;
      continue;
    }
    uint32_t fn = (uint32_t)fn64;
    // Inside [0, 0x1000): fns 1..3 use STACK c=0..1 (0x100..0x500) and scratch (0xC00..0xF80) -> rec at 0x600..0x800.
    // Fns 4..15 (including absum fn 6, STACK c=0..4 at 0x100..0xB00) never touch 0xC00..0x1000 -> rec at 0xE00..0x1000.
    uint32_t rec_off = (fn <= 3u) ? 0x600u : 0xE00u;
    uint64_t *srec = (uint64_t *)(sl + rec_off);
    for (int j = 0; j < 16; j++) srec[j] = r[1 + j];
#ifdef PLANT_XCP8
    // plant XC-P8: every bsum/absum block in the launch takes the launch's largest b
    if (fn == 3u) {
      double pk_d; memcpy(&pk_d, &srec[15], 8);
      if (pk_d >= 0.0 && pk_d <= 4503599627370496.0) {
        long long pk = (long long)pk_d;
        if ((double)pk == pk_d && (pk % 32) <= 20) {
          long long npk = (pk / 32) * 32 + (long long)maxb;
          double nd = (double)npk;
          memcpy(&srec[15], &nd, 8);
        }
      }
    } else if (fn == 6u) {
      double b_d; memcpy(&b_d, &srec[11], 8);
      if (b_d >= 0.0 && b_d <= 20.0 && (double)(long long)b_d == b_d) {
        double nd = (double)maxb;
        memcpy(&srec[11], &nd, 8);
      }
    }
#else
    (void)maxb;
#endif
    uint32_t fl = 0u;
    (void)sxc_rec_ns::sx_sxc_rec(fl, sl, fn, HEADC + rec_off);
    if (fl != 0u) {
      for (int j = 0; j < 47; j++) dst[j] = 0ull;
      dst[47] = ONE_BITS;
      dst[48] = (uint64_t)fl;
    } else {
      for (int j = 0; j < 48; j++) dst[j] = srec[16 + j];
      dst[48] = 0ull;
    }
  }
}

static int rec_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  long long n = 0;
  if (fread(&n, 8, 1, fi) != 1 || n < 0) { fclose(fi); return 2; }
  std::vector<uint64_t> hin(17 * (size_t)n);
  if (n > 0 && fread(hin.data(), 8, 17 * (size_t)n, fi) != 17 * (size_t)n) { fclose(fi); return 2; }
  fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  int repeat = argc > 7 ? atoi(argv[7]) : 1;
  if (block < 1 || block > 1024 || launches < 1 || repeat < 1) return 2;

  long long max_slots = 262144; // 1 GiB of 4 KiB slots
  long long n_slots = 1;
  for (int L = 0; L < launches; L++) {
    long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
    if (m <= 0) continue;
    long long g = cap_grid(m, block, grid, max_slots);
    long long used = g * block < m ? g * block : m;
    if (used > n_slots) n_slots = used;
  }

  uint64_t *din = nullptr, *dout = nullptr;
  uint8_t *dslots = nullptr;
  if (n > 0) {
    CK(cudaMalloc(&din, 8 * 17 * (size_t)n));
    CK(cudaMalloc(&dout, 8 * 49 * (size_t)n));
    CK(cudaMemcpy(din, hin.data(), 8 * 17 * (size_t)n, cudaMemcpyHostToDevice));
  }
  CK(cudaMalloc(&dslots, (size_t)(n_slots + 1) * SLOT_REC));
  CK(cudaMemset(dslots, 0, (size_t)(n_slots + 1) * SLOT_REC));

  std::vector<uint64_t> hout(49 * (size_t)n);
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2;
  for (int rp = 0; rp < repeat; rp++) {
    if (n > 0) CK(cudaMemset(dout, 0xA5, 8 * 49 * (size_t)n));
    for (int L = 0; L < launches; L++) {
      long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      int maxb = 0;
      for (long long i = lo; i < hi; i++) {
        uint64_t fn = hin[17 * i];
        if (fn == 3ull) {
          double pk_d; memcpy(&pk_d, &hin[17 * i + 1 + 15], 8);
          if (pk_d >= 0.0 && pk_d <= 4503599627370496.0) {
            long long pk = (long long)pk_d;
            if ((double)pk == pk_d) {
              int b = (int)(pk % 32);
              if (b >= 0 && b <= 20 && b > maxb) maxb = b;
            }
          }
        } else if (fn == 6ull) {
          double b_d; memcpy(&b_d, &hin[17 * i + 1 + 11], 8);
          if (b_d >= 0.0 && b_d <= 20.0 && (double)(long long)b_d == b_d) {
            int b = (int)(long long)b_d;
            if (b > maxb) maxb = b;
          }
        }
      }
      long long g = cap_grid(m, block, grid, max_slots);
      sxc_rec_launch<<<(unsigned)g, block>>>(lo, m, dslots, din, dout, maxb);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    if (n > 0) {
      CK(cudaMemcpy(hout.data(), dout, 8 * 49 * (size_t)n, cudaMemcpyDeviceToHost));
      fwrite(hout.data(), 8, 49 * (size_t)n, fo);
    }
  }
  fclose(fo);
  if (din) cudaFree(din);
  if (dout) cudaFree(dout);
  cudaFree(dslots);
  return 0;
}

// ---- mode 2: pairsum (aligned groups of up to 1024 values per thread, slot 0x6000)
// in.bin: int64 k, then for each task: int64 n, n * uint64.
// out.bin: per repeat, k * 2 uint64 (result_bits, flag).
__global__ void __launch_bounds__(1024) sxc_pair_launch(
    long long lo, long long mg, long long total_n, uint8_t *slots,
    const uint64_t *in, uint64_t *out, uint64_t *flags) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= mg) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_PAIR;
  for (long long t = tid; t < mg; t += stride) {
    long long g = lo + t;
    long long start = g * 1024;
    long long cnt = total_n - start;
    if (cnt > 1024) cnt = 1024;
    uint64_t *pair = (uint64_t *)(sl + 0x4000);
    for (long long i = 0; i < cnt; i++) pair[i] = in[start + i];
    uint32_t fl = 0u;
    double res = sxc_pair_ns::sx_sxc_pairsum(fl, sl, (uint32_t)cnt);
    uint64_t u; memcpy(&u, &res, 8);
    out[g] = u;
    flags[g] = (uint64_t)fl;
  }
}

static int pairsum_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  long long k = 0;
  if (fread(&k, 8, 1, fi) != 1 || k < 0) { fclose(fi); return 2; }
  std::vector<std::vector<uint64_t>> tasks((size_t)k);
  long long max_n = 0;
  for (long long i = 0; i < k; i++) {
    long long n = 0;
    if (fread(&n, 8, 1, fi) != 1 || n < 0) { fclose(fi); return 2; }
    tasks[i].resize((size_t)n);
    if (n > 0 && fread(tasks[i].data(), 8, (size_t)n, fi) != (size_t)n) { fclose(fi); return 2; }
    if (n > max_n) max_n = n;
  }
  fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  int repeat = argc > 7 ? atoi(argv[7]) : 1;
  if (block < 1 || block > 1024 || launches < 1 || repeat < 1) return 2;

  long long max_groups = (max_n + 1023) / 1024;
  if (max_groups < 1) max_groups = 1;
  long long max_slots = 32768; // 768 MiB
  long long n_slots = max_groups < max_slots ? max_groups : max_slots;

  uint64_t *dbuf0 = nullptr, *dbuf1 = nullptr, *dfl = nullptr;
  uint8_t *dslots = nullptr;
  CK(cudaMalloc(&dbuf0, 8 * (size_t)(max_n > 0 ? max_n : 1)));
  CK(cudaMalloc(&dbuf1, 8 * (size_t)max_groups));
  CK(cudaMalloc(&dfl, 8 * (size_t)max_groups));
  CK(cudaMalloc(&dslots, (size_t)(n_slots + 1) * SLOT_PAIR));
  CK(cudaMemset(dslots, 0, (size_t)(n_slots + 1) * SLOT_PAIR));

  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2;
  std::vector<uint64_t> hfl((size_t)max_groups);
  for (int rp = 0; rp < repeat; rp++) {
    std::vector<uint64_t> res(2 * (size_t)k, 0ull);
    for (long long i = 0; i < k; i++) {
      long long cur_n = (long long)tasks[i].size();
      if (cur_n == 0) { res[2 * i] = 0ull; res[2 * i + 1] = 0ull; continue; }
      CK(cudaMemcpy(dbuf0, tasks[i].data(), 8 * (size_t)cur_n, cudaMemcpyHostToDevice));
      uint64_t *src = dbuf0, *dst = dbuf1;
      uint64_t any_fl = 0ull;
      bool first = true;
      while (cur_n > 1 || first) {
        first = false;
        long long ng = (cur_n + 1023) / 1024;
        for (int L = 0; L < launches; L++) {
          long long lo = ng * L / launches, hi = ng * (L + 1) / launches, mg = hi - lo;
          if (mg <= 0) continue;
          long long g = cap_grid(mg, block, grid, max_slots);
          sxc_pair_launch<<<(unsigned)g, block>>>(lo, mg, cur_n, dslots, src, dst, dfl);
          CK(cudaGetLastError());
        }
        CK(cudaDeviceSynchronize());
        CK(cudaMemcpy(hfl.data(), dfl, 8 * (size_t)ng, cudaMemcpyDeviceToHost));
        for (long long j = 0; j < ng; j++) any_fl |= hfl[j];
        cur_n = ng;
        uint64_t *tmp = src; src = dst; dst = tmp;
      }
      uint64_t val = 0ull;
      CK(cudaMemcpy(&val, src, 8, cudaMemcpyDeviceToHost));
      res[2 * i] = val;
      res[2 * i + 1] = any_fl;
    }
    if (k > 0) fwrite(res.data(), 8, 2 * (size_t)k, fo);
  }
  fclose(fo);
  cudaFree(dbuf0); cudaFree(dbuf1); cudaFree(dfl); cudaFree(dslots);
  return 0;
}

// ---- mode 3: line (length N = 3^n <= 729, slot 0x4000)
// in.bin: int64 k, int64 N, then k * (1 + 2*N) uint64 (inv, line[0..2N-1]).
// out.bin: per repeat, k * (2 + 2*N) uint64 (ret, flag, line[0..2N-1]).
__global__ void __launch_bounds__(1024) sxc_line_launch(
    long long lo, long long m, int N, uint8_t *slots, const uint64_t *in, uint64_t *out) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_LINE;
  long long in_w = 1 + 2 * (long long)N;
  long long out_w = 2 + 2 * (long long)N;
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint64_t *src = in + in_w * idx;
    uint64_t *dst = out + out_w * idx;
    uint32_t inv = (uint32_t)src[0];
    uint64_t *line = (uint64_t *)(sl + 0x1000);
    for (int i = 0; i < 2 * N; i++) line[i] = src[1 + i];
    uint32_t fl = 0u;
    uint32_t ret = sxc_line_ns::sx_sxc_line(fl, sl, (uint32_t)N, inv);
    dst[0] = (uint64_t)ret;
    dst[1] = (uint64_t)fl;
    for (int i = 0; i < 2 * N; i++) dst[2 + i] = line[i];
  }
}

static int line_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  long long hdr[2];
  if (fread(hdr, 8, 2, fi) != 2 || hdr[0] < 0 || hdr[1] < 1 || hdr[1] > 729) { fclose(fi); return 2; }
  long long k = hdr[0]; int N = (int)hdr[1];
  size_t in_w = (size_t)(1 + 2 * N), out_w = (size_t)(2 + 2 * N);
  std::vector<uint64_t> hin((size_t)k * in_w);
  if (k > 0 && fread(hin.data(), 8, (size_t)k * in_w, fi) != (size_t)k * in_w) { fclose(fi); return 2; }
  fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  int repeat = argc > 7 ? atoi(argv[7]) : 1;
  if (block < 1 || block > 1024 || launches < 1 || repeat < 1) return 2;

  long long max_slots = 65536; // 1 GiB
  long long n_slots = 1;
  for (int L = 0; L < launches; L++) {
    long long lo = k * L / launches, hi = k * (L + 1) / launches, m = hi - lo;
    if (m <= 0) continue;
    long long g = cap_grid(m, block, grid, max_slots);
    long long used = g * block < m ? g * block : m;
    if (used > n_slots) n_slots = used;
  }

  uint64_t *din = nullptr, *dout = nullptr;
  uint8_t *dslots = nullptr;
  if (k > 0) {
    CK(cudaMalloc(&din, 8 * (size_t)k * in_w));
    CK(cudaMalloc(&dout, 8 * (size_t)k * out_w));
    CK(cudaMemcpy(din, hin.data(), 8 * (size_t)k * in_w, cudaMemcpyHostToDevice));
  }
  CK(cudaMalloc(&dslots, (size_t)(n_slots + 1) * SLOT_LINE));
  CK(cudaMemset(dslots, 0, (size_t)(n_slots + 1) * SLOT_LINE));

  std::vector<uint64_t> hout((size_t)k * out_w);
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2;
  for (int rp = 0; rp < repeat; rp++) {
    if (k > 0) CK(cudaMemset(dout, 0xA5, 8 * (size_t)k * out_w));
    for (int L = 0; L < launches; L++) {
      long long lo = k * L / launches, hi = k * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      long long g = cap_grid(m, block, grid, max_slots);
      sxc_line_launch<<<(unsigned)g, block>>>(lo, m, N, dslots, din, dout);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    if (k > 0) {
      CK(cudaMemcpy(hout.data(), dout, 8 * (size_t)k * out_w, cudaMemcpyDeviceToHost));
      fwrite(hout.data(), 8, (size_t)k * out_w, fo);
    }
  }
  fclose(fo);
  if (din) cudaFree(din);
  if (dout) cudaFree(dout);
  cudaFree(dslots);
  return 0;
}

// ---- mode 4: chain (C-4, slot 0xCF000)
// in.bin: int64 k, then k * (9 int64 + 8 uint64 = 17 uint64): (L, R, axis, p, state, cone, mb, mc, drop, PAR[0..7]).
// out.bin: per repeat, k * 6 uint64 (ret, flag, OUTC[0..3]).
__global__ void __launch_bounds__(1024) sxc_chain_launch(
    long long lo, long long m, uint8_t *slots, const uint64_t *in, uint64_t *out) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_CHAIN;
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint64_t *src = in + 17 * idx;
    uint64_t *dst = out + 6 * idx;
    uint32_t L     = (uint32_t)(int64_t)src[0];
    uint32_t R     = (uint32_t)(int64_t)src[1];
    uint32_t axis  = (uint32_t)(int64_t)src[2];
    uint32_t p     = (uint32_t)(int64_t)src[3];
    uint32_t state = (uint32_t)(int64_t)src[4];
    uint32_t cone  = (uint32_t)(int64_t)src[5];
    uint32_t mb    = (uint32_t)(int64_t)src[6];
    uint32_t mc    = (uint32_t)(int64_t)src[7];
    uint32_t drop  = (uint32_t)(int64_t)src[8];
    uint64_t *par = (uint64_t *)(sl + 0x40);
    for (int j = 0; j < 8; j++) par[j] = src[9 + j];
    uint64_t *outc = (uint64_t *)(sl + 0x80);
    for (int j = 0; j < 4; j++) outc[j] = 0ull;
    uint32_t fl = 0u;
    uint32_t ret = sxc_chain_ns::sx_sxc_chain(fl, sl, L, R, axis, p, state, cone, mb, mc, drop);
    dst[0] = (uint64_t)ret;
    dst[1] = (uint64_t)fl;
    for (int j = 0; j < 4; j++) dst[2 + j] = outc[j];
  }
}

static int chain_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  long long k = 0;
  if (fread(&k, 8, 1, fi) != 1 || k < 0) { fclose(fi); return 2; }
  std::vector<uint64_t> hin(17 * (size_t)k);
  if (k > 0 && fread(hin.data(), 8, 17 * (size_t)k, fi) != 17 * (size_t)k) { fclose(fi); return 2; }
  fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  int repeat = argc > 7 ? atoi(argv[7]) : 1;
  if (block < 1 || block > 1024 || launches < 1 || repeat < 1) return 2;

  size_t fr = 0, tot = 0; CK(cudaMemGetInfo(&fr, &tot));
  long long max_slots = (long long)((fr > (2ull << 30) ? (fr - (2ull << 30)) : (fr / 2)) / SLOT_CHAIN);
  if (max_slots > 4096) max_slots = 4096;
  if (max_slots < 1) max_slots = 1;
  long long n_slots = 1;
  for (int L = 0; L < launches; L++) {
    long long lo = k * L / launches, hi = k * (L + 1) / launches, m = hi - lo;
    if (m <= 0) continue;
    long long g = cap_grid(m, block, grid, max_slots);
    long long used = g * block < m ? g * block : m;
    if (used > n_slots) n_slots = used;
  }

  uint64_t *din = nullptr, *dout = nullptr;
  uint8_t *dslots = nullptr;
  if (k > 0) {
    CK(cudaMalloc(&din, 8 * 17 * (size_t)k));
    CK(cudaMalloc(&dout, 8 * 6 * (size_t)k));
    CK(cudaMemcpy(din, hin.data(), 8 * 17 * (size_t)k, cudaMemcpyHostToDevice));
  }
  CK(cudaMalloc(&dslots, (size_t)(n_slots + 1) * SLOT_CHAIN));
  CK(cudaMemset(dslots, 0, (size_t)(n_slots + 1) * SLOT_CHAIN));

  std::vector<uint64_t> hout(6 * (size_t)k);
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2;
  for (int rp = 0; rp < repeat; rp++) {
    if (k > 0) CK(cudaMemset(dout, 0xA5, 8 * 6 * (size_t)k));
    for (int L = 0; L < launches; L++) {
      long long lo = k * L / launches, hi = k * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      long long g = cap_grid(m, block, grid, max_slots);
      sxc_chain_launch<<<(unsigned)g, block>>>(lo, m, dslots, din, dout);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    if (k > 0) {
      CK(cudaMemcpy(hout.data(), dout, 8 * 6 * (size_t)k, cudaMemcpyDeviceToHost));
      fwrite(hout.data(), 8, 6 * (size_t)k, fo);
    }
  }
  fclose(fo);
  if (din) cudaFree(din);
  if (dout) cudaFree(dout);
  cudaFree(dslots);
  return 0;
}

// ---- mode 5: cube (3-pass in-place radix-3 3D FFT of side N = 3^n <= 729)
__global__ void __launch_bounds__(1024) sxc_cube_pass(
    long long lo, long long m, int N, int axis, uint32_t inv, uint8_t *slots, uint64_t *cube, uint32_t *flags) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_LINE;
  long long nN = (long long)N;
  long long n2 = nN * nN;
  long long el_stride = (axis == 0) ? 1 : (axis == 1 ? nN : n2);
  uint64_t *line = (uint64_t *)(sl + 0x1000);
  uint32_t any_fl = 0u;
  for (long long t = tid; t < m; t += stride) {
    long long o = lo + t;
    long long base = (axis == 0) ? (o * nN) : (axis == 1 ? ((o % nN) + (o / nN) * n2) : o);
    for (int i = 0; i < N; i++) {
      long long p = base + (long long)i * el_stride;
      line[2 * i]     = cube[2 * p];
      line[2 * i + 1] = cube[2 * p + 1];
    }
    uint32_t fl = 0u;
    uint32_t ret = sxc_line_ns::sx_sxc_line(fl, sl, (uint32_t)N, inv);
    if (ret != 1u) fl |= 2u;
    any_fl |= fl;
    for (int i = 0; i < N; i++) {
      long long p = base + (long long)i * el_stride;
      cube[2 * p]     = line[2 * i];
      cube[2 * p + 1] = line[2 * i + 1];
    }
  }
  if (any_fl) atomicOr(flags, any_fl);
}

__global__ void __launch_bounds__(1024) sxc_cube_scale(long long tot, double sc, uint64_t *cube) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long i = (long long)blockIdx.x * blockDim.x + threadIdx.x; i < 2 * tot; i += stride) {
    double v; memcpy(&v, &cube[i], 8);
    v = v * sc;
    uint64_t u; memcpy(&u, &v, 8);
    cube[i] = u;
  }
}

static int cube_mode(int argc, char **argv) {
  if (argc < 9) return 2;
  int N = atoi(argv[4]); int inv = atoi(argv[5]);
  int block = atoi(argv[6]); long long grid = atoll(argv[7]); int launches = atoi(argv[8]);
  if (N < 1 || N > 729 || (inv != 0 && inv != 1) || block < 1 || block > 1024 || launches < 1) return 2;
  long long n2 = (long long)N * N, tot = n2 * N;
  std::vector<uint64_t> hcube(2 * (size_t)tot);
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  if (fread(hcube.data(), 8, 2 * (size_t)tot, fi) != 2 * (size_t)tot) { fclose(fi); return 2; }
  fclose(fi);

  long long max_slots = 65536; // 1 GiB
  long long n_slots = n2 < max_slots ? n2 : max_slots;
  uint64_t *dcube = nullptr; uint8_t *dslots = nullptr; uint32_t *dfl = nullptr;
  CK(cudaMalloc(&dcube, 16 * (size_t)tot));
  CK(cudaMemcpy(dcube, hcube.data(), 16 * (size_t)tot, cudaMemcpyHostToDevice));
  CK(cudaMalloc(&dslots, (size_t)(n_slots + 1) * SLOT_LINE));
  CK(cudaMemset(dslots, 0, (size_t)(n_slots + 1) * SLOT_LINE));
  CK(cudaMalloc(&dfl, 4)); CK(cudaMemset(dfl, 0, 4));

  for (int axis = 0; axis < 3; axis++) {
    for (int L = 0; L < launches; L++) {
      long long lo = n2 * L / launches, hi = n2 * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      long long g = cap_grid(m, block, grid, max_slots);
      sxc_cube_pass<<<(unsigned)g, block>>>(lo, m, N, axis, (uint32_t)inv, dslots, dcube, dfl);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
  }
  if (inv) {
    double sc = 1.0 / (double)tot;
    long long g = cap_grid(2 * tot, block, grid, 1048576);
    sxc_cube_scale<<<(unsigned)g, block>>>(tot, sc, dcube);
    CK(cudaGetLastError());
    CK(cudaDeviceSynchronize());
  }
  uint32_t hfl = 0u;
  CK(cudaMemcpy(&hfl, dfl, 4, cudaMemcpyDeviceToHost));
  CK(cudaMemcpy(hcube.data(), dcube, 16 * (size_t)tot, cudaMemcpyDeviceToHost));
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2;
  uint64_t fl64 = (uint64_t)hfl;
  fwrite(&fl64, 8, 1, fo);
  fwrite(hcube.data(), 8, 2 * (size_t)tot, fo);
  fclose(fo);
  cudaFree(dcube); cudaFree(dslots); cudaFree(dfl);
  return 0;
}

int main(int argc, char **argv) {
  if (argc < 2) { fprintf(stderr, "usage: sxc rec|pairsum|line|chain|cube ...\n"); return 2; }
  if (!strcmp(argv[1], "rec"))     return rec_mode(argc, argv);
  if (!strcmp(argv[1], "pairsum")) return pairsum_mode(argc, argv);
  if (!strcmp(argv[1], "line"))    return line_mode(argc, argv);
  if (!strcmp(argv[1], "chain"))   return chain_mode(argc, argv);
  if (!strcmp(argv[1], "cube"))    return cube_mode(argc, argv);
  fprintf(stderr, "sxc: unknown mode %s\n", argv[1]);
  return 2;
}
