// SPEC_S1X amendment 8, section 8: lane W (the baryo walk's lane) on the device.
// Hand-written: only the loops over records, the copies and the launches. Every leaf is translated from kernel.wasm by
// translate.mjs --slot --slot-base 0x4B60000: unit WALK with --slot-bytes 0xC20000 (the header, WS and table 0) into
// sxw_walk_leaves.cuh; units GRID, SOLVE and TAIL with --slot-bytes 0x20000 (the header and the arrays) into sxw_region_leaves.cuh.
// Gather only: a thread reads the shared tables and its own record and writes only its own slot and its own output row; per-record
// control flow; no fused multiply-add; every guard violation sets the thread's flag.
//
// usage:
//   sxw walk   <tables.lst> <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
//       tables.lst: one table file per line (wframes' format: u64 m, f64 decays, OM, SV, H).
//       in.bin: int64 n, then n * 4 uint64 (table index, p bits, kappa bits, label bits).
//       out.bin: per repeat, n * 35 uint64 (status, flag, net bits, OUT0 16, OUT1 16).
//   sxw region <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
//       in.bin: int64 n, then n * (1 + 16384) uint64 (unit 1 GRID, 2 SOLVE, 3 TAIL; the region's 0x20000 bytes).
//       out.bin: per repeat, n * (2 + 16384) uint64 (status, flag, the region after the unit).
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <stdint.h>
#include <vector>
#include <string>
#include <unistd.h>
#include <sys/stat.h>
#include <cuda_runtime.h>
#include <math_constants.h>
namespace sxw_walk_ns {
#include "sxw_walk_leaves.cuh"
}
namespace sxw_region_ns {
#include "sxw_region_leaves.cuh"
}

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static const uint32_t HEADW = 0x4B60000u;
static const size_t SLOT_WALK = 0xC20000;
static const size_t SLOT_REGION = 0x20000;
static const size_t TAB0 = 0x20000;          // table 0 in the region
static const size_t OUT_WALK = 35;
static const size_t REG_WORDS = 0x20000 / 8;

// Thermal rest: every launch is issued as sub-launches of at most CHUNK records; before each one the host waits while the file named by
// SXW_PAUSE exists (dev_guard.sh creates it at 80 C and removes it at 74 C). Records, slots and outputs are unchanged by the split.
static void rest() {
  const char *p = getenv("SXW_PAUSE");
  if (!p) return;
  struct stat st;
  while (stat(p, &st) == 0) sleep(1);
}

static long long cap_grid(long long m, int block, long long grid, long long max_slots) {
  long long g = (grid == 0) ? (m + block - 1) / block : grid;
  if (g < 1) g = 1;
  long long max_g = max_slots / block;
  if (max_g < 1) max_g = 1;
  if (g > max_g) g = max_g;
  return g;
}

// one walk per record: copy the record's table into the slot's table 0, write the header fields WALK reads, run the leaf
__global__ void __launch_bounds__(256) sxw_walk_launch(long long lo, long long m, uint8_t *slots, const uint64_t *in,
    const double *tabs, const long long *toff, const long long *tm, const double *tdec, uint64_t *out) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_WALK;
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint64_t *r = in + 4 * idx;
    uint64_t *dst = out + OUT_WALK * idx;
    long long ti = (long long)r[0];
    long long mm = tm[ti];
    const double *src = tabs + toff[ti];
    double *om = (double *)(sl + TAB0), *sv = (double *)(sl + TAB0 + 0x400000), *hh = (double *)(sl + TAB0 + 0x800000);
    for (long long k = 0; k < mm; k++) { om[k] = src[k]; sv[k] = src[mm + k]; hh[k] = src[2 * mm + k]; }
    *(uint32_t *)(sl + 16) = 0u;                          // t
    *(uint32_t *)(sl + 28) = 1u;                          // ok[0]
    *(uint32_t *)(sl + 40) = (uint32_t)mm;                // m[0]
    memcpy(sl + 64, &r[1], 8);                            // p
    memcpy(sl + 72, &r[2], 8);                            // kappa
    memcpy(sl + 96, &tdec[ti], 8);                        // decays[0]
    memcpy(sl + 120, &r[3], 8);                           // label[0]
    uint32_t fl = 0u;
    uint32_t st = sxw_walk_ns::sx_sxw_walk(fl, sl, HEADW);
    dst[0] = (uint64_t)st;
    dst[1] = (uint64_t)fl;
    memcpy(&dst[2], sl + 232, 8);
    memcpy(&dst[3], sl + 0x200, 0x100);
  }
}

static int walk_mode(int argc, char **argv) {
  if (argc < 8) return 2;
  std::vector<std::string> names;
  { FILE *fl = fopen(argv[2], "r"); if (!fl) return 2; char buf[4096]; while (fgets(buf, sizeof buf, fl)) { std::string s(buf); while (!s.empty() && (s.back() == '\n' || s.back() == '\r')) s.pop_back(); if (!s.empty()) names.push_back(s); } fclose(fl); }
  std::vector<double> htab; std::vector<long long> toff, tm; std::vector<double> tdec;
  for (auto &nm : names) {
    FILE *f = fopen(nm.c_str(), "rb"); if (!f) { fprintf(stderr, "no table %s\n", nm.c_str()); return 2; }
    uint64_t m; double d;
    if (fread(&m, 8, 1, f) != 1 || fread(&d, 8, 1, f) != 1 || m == 0 || m > 0x80000) { fclose(f); return 2; }
    toff.push_back((long long)htab.size()); tm.push_back((long long)m); tdec.push_back(d);
    size_t o = htab.size(); htab.resize(o + 3 * m);
    if (fread(htab.data() + o, 8, 3 * m, f) != 3 * m) { fclose(f); return 2; }
    fclose(f);
  }
  FILE *fi = fopen(argv[3], "rb"); if (!fi) return 2;
  long long n = 0;
  if (fread(&n, 8, 1, fi) != 1 || n < 0) { fclose(fi); return 2; }
  std::vector<uint64_t> hin(4 * (size_t)n);
  if (n > 0 && fread(hin.data(), 8, 4 * (size_t)n, fi) != 4 * (size_t)n) { fclose(fi); return 2; }
  fclose(fi);
  for (long long i = 0; i < n; i++) if (hin[4 * i] >= names.size()) return 2;
  int block = atoi(argv[5]); long long grid = atoll(argv[6]); int launches = atoi(argv[7]);
  int repeat = argc > 8 ? atoi(argv[8]) : 1;
  if (block < 1 || block > 256 || launches < 1 || repeat < 1) return 2;
  long long max_slots = 256;   // 256 x 0xC20000 bytes = 3.1 GiB
  long long n_slots = 1;
  for (int L = 0; L < launches; L++) {
    long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
    if (m <= 0) continue;
    long long g = cap_grid(m, block, grid, max_slots);
    long long used = g * block < m ? g * block : m;
    if (used > n_slots) n_slots = used;
  }
  uint64_t *din = nullptr, *dout = nullptr; uint8_t *dslots = nullptr;
  double *dtab = nullptr, *ddec = nullptr; long long *doff = nullptr, *dm = nullptr;
  CK(cudaMalloc(&dtab, 8 * htab.size()));
  CK(cudaMemcpy(dtab, htab.data(), 8 * htab.size(), cudaMemcpyHostToDevice));
  CK(cudaMalloc(&doff, 8 * toff.size())); CK(cudaMemcpy(doff, toff.data(), 8 * toff.size(), cudaMemcpyHostToDevice));
  CK(cudaMalloc(&dm, 8 * tm.size())); CK(cudaMemcpy(dm, tm.data(), 8 * tm.size(), cudaMemcpyHostToDevice));
  CK(cudaMalloc(&ddec, 8 * tdec.size())); CK(cudaMemcpy(ddec, tdec.data(), 8 * tdec.size(), cudaMemcpyHostToDevice));
  if (n > 0) {
    CK(cudaMalloc(&din, 8 * 4 * (size_t)n));
    CK(cudaMalloc(&dout, 8 * OUT_WALK * (size_t)n));
    CK(cudaMemcpy(din, hin.data(), 8 * 4 * (size_t)n, cudaMemcpyHostToDevice));
  }
  CK(cudaMalloc(&dslots, (size_t)n_slots * SLOT_WALK));
  CK(cudaMemset(dslots, 0, (size_t)n_slots * SLOT_WALK));
  std::vector<uint64_t> hout(OUT_WALK * (size_t)n);
  FILE *fo = fopen(argv[4], "wb"); if (!fo) return 2;
  for (int rp = 0; rp < repeat; rp++) {
    if (n > 0) CK(cudaMemset(dout, 0xA5, 8 * OUT_WALK * (size_t)n));
    for (int L = 0; L < launches; L++) {
      long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      for (long long c0 = 0; c0 < m; c0 += 512) {
        long long mc = m - c0 < 512 ? m - c0 : 512;
        rest();
        long long g = cap_grid(mc, block, grid, max_slots);
        sxw_walk_launch<<<(unsigned)g, block>>>(lo + c0, mc, dslots, din, dtab, doff, dm, ddec, dout);
        CK(cudaGetLastError());
        CK(cudaDeviceSynchronize());
      }
    }
    if (n > 0) {
      CK(cudaMemcpy(hout.data(), dout, 8 * OUT_WALK * (size_t)n, cudaMemcpyDeviceToHost));
      fwrite(hout.data(), 8, OUT_WALK * (size_t)n, fo);
    }
  }
  fclose(fo);
  cudaFree(din); cudaFree(dout); cudaFree(dslots); cudaFree(dtab); cudaFree(doff); cudaFree(dm); cudaFree(ddec);
  return 0;
}

// one region unit per record: copy the record's region into the slot, run the unit, copy the region back
__global__ void __launch_bounds__(256) sxw_region_launch(long long lo, long long m, uint8_t *slots, const uint64_t *in, uint64_t *out) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_REGION;
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint64_t *r = in + (1 + REG_WORDS) * idx;
    uint64_t *dst = out + (2 + REG_WORDS) * idx;
    memcpy(sl, &r[1], SLOT_REGION);
    uint32_t fl = 0u, st = 0u;
    uint64_t u = r[0];
    if (u == 1ull) st = sxw_region_ns::sx_sxw_lnk(fl, sl, HEADW);
    else if (u == 2ull) st = sxw_region_ns::sx_sxw_solve(fl, sl, HEADW);
    else if (u == 3ull) st = sxw_region_ns::sx_sxw_tail(fl, sl, HEADW);
    else fl = 2u;
    dst[0] = (uint64_t)st;
    dst[1] = (uint64_t)fl;
    memcpy(&dst[2], sl, SLOT_REGION);
  }
}

static int region_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  long long n = 0;
  if (fread(&n, 8, 1, fi) != 1 || n < 0) { fclose(fi); return 2; }
  size_t rw = 1 + REG_WORDS, ow = 2 + REG_WORDS;
  std::vector<uint64_t> hin(rw * (size_t)n);
  if (n > 0 && fread(hin.data(), 8, rw * (size_t)n, fi) != rw * (size_t)n) { fclose(fi); return 2; }
  fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  int repeat = argc > 7 ? atoi(argv[7]) : 1;
  if (block < 1 || block > 256 || launches < 1 || repeat < 1) return 2;
  long long max_slots = 4096;  // 4096 x 0x20000 bytes = 512 MiB
  long long n_slots = 1;
  for (int L = 0; L < launches; L++) {
    long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
    if (m <= 0) continue;
    long long g = cap_grid(m, block, grid, max_slots);
    long long used = g * block < m ? g * block : m;
    if (used > n_slots) n_slots = used;
  }
  uint64_t *din = nullptr, *dout = nullptr; uint8_t *dslots = nullptr;
  if (n > 0) {
    CK(cudaMalloc(&din, 8 * rw * (size_t)n));
    CK(cudaMalloc(&dout, 8 * ow * (size_t)n));
    CK(cudaMemcpy(din, hin.data(), 8 * rw * (size_t)n, cudaMemcpyHostToDevice));
  }
  CK(cudaMalloc(&dslots, (size_t)n_slots * SLOT_REGION));
  CK(cudaMemset(dslots, 0, (size_t)n_slots * SLOT_REGION));
  std::vector<uint64_t> hout(ow * (size_t)n);
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2;
  for (int rp = 0; rp < repeat; rp++) {
    if (n > 0) CK(cudaMemset(dout, 0xA5, 8 * ow * (size_t)n));
    for (int L = 0; L < launches; L++) {
      long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      for (long long c0 = 0; c0 < m; c0 += 64) {
        long long mc = m - c0 < 64 ? m - c0 : 64;
        rest();
        long long g = cap_grid(mc, block, grid, max_slots);
        sxw_region_launch<<<(unsigned)g, block>>>(lo + c0, mc, dslots, din, dout);
        CK(cudaGetLastError());
        CK(cudaDeviceSynchronize());
      }
    }
    if (n > 0) {
      CK(cudaMemcpy(hout.data(), dout, 8 * ow * (size_t)n, cudaMemcpyDeviceToHost));
      fwrite(hout.data(), 8, ow * (size_t)n, fo);
    }
  }
  fclose(fo);
  cudaFree(din); cudaFree(dout); cudaFree(dslots);
  return 0;
}

int main(int argc, char **argv) {
  if (argc < 2) { fprintf(stderr, "usage: sxw walk|region ...\n"); return 2; }
  if (!strcmp(argv[1], "walk")) return walk_mode(argc, argv);
  if (!strcmp(argv[1], "region")) return region_mode(argc, argv);
  fprintf(stderr, "sxw: unknown mode %s\n", argv[1]);
  return 2;
}
