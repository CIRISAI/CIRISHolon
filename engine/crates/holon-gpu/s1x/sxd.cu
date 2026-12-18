// SPEC_S1X amendment 7, section 5: lane D (the digit lane) on the device.
// Hand-written: only the loop over records, memory copies, and launches.
// Every leaf is translated from kernel.wasm by translate.mjs --slot --slot-base 0x3AE0000 --slot-bytes 0x1000
// into sxd_leaves.cuh (with SD_KTAB emitted as __device__ const uint64_t TAB_SD_KTAB[864]).
// Per section 3.1 and section 6, source 1 (KBLD) is refused on the device.
// Gather only; per-record control flow; no fused multiply-add; every guard violation sets the thread flag.
//
// usage:
//   sxd rec <in.bin> <out.bin> <block> <grid|0> <launches> [repeat]
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <stdint.h>
#include <vector>
#include <cuda_runtime.h>
#include <math_constants.h>
#include "sxd_leaves.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static const uint32_t HEADD    = 0x3AE0000u;
static const size_t   SLOT_REC = 0x1000;
static const uint64_t ONE_BITS = 0x3ff0000000000000ull;

static long long cap_grid(long long m, int block, long long grid, long long max_slots) {
  long long g = (grid == 0) ? (m + block - 1) / block : grid;
  if (g < 1) g = 1;
  long long max_g = max_slots / block;
  if (max_g < 1) max_g = 1;
  if (g > max_g) g = max_g;
  return g;
}

// in.bin: int64 n, then n * 17 uint64 (fn, I0..I15).
// out.bin: per repeat, n * 49 uint64 (O0..O47, flag).
__global__ void __launch_bounds__(1024) sxd_rec_launch(
    long long lo, long long m, uint8_t *slots, const uint64_t *in, uint64_t *out) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT_REC;
  // Inside [0, 0x1000): SD_STACK uses 0x100..0x700 and scratch uses 0xC00..0xD40 -> rec at 0xE00..0x1000.
  const uint32_t rec_off = 0xE00u;
  uint64_t *srec = (uint64_t *)(sl + rec_off);
  for (long long t = tid; t < m; t += stride) {
    long long idx = lo + t;
    const uint64_t *r = in + 17 * idx;
    uint64_t *dst = out + 49 * idx;
    uint64_t fn64 = r[0];
    // Refuse unknown fn or source 1 (KBLD: fn 1 I4 == 1.0, fn 2 I3 == 1.0) on device builds
    bool dev_refuse = (fn64 < 1ull || fn64 > 4ull)
                   || (fn64 == 1ull && r[1 + 4] == ONE_BITS)
                   || (fn64 == 2ull && r[1 + 3] == ONE_BITS);
    if (dev_refuse) {
      for (int j = 0; j < 47; j++) dst[j] = 0ull;
      dst[47] = ONE_BITS;
      dst[48] = 0ull;
      continue;
    }
    for (int j = 0; j < 16; j++) srec[j] = r[1 + j];
    uint32_t fl = 0u;
    (void)sx_sxd_rec(fl, sl, (uint32_t)fn64, HEADD + rec_off);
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

  long long max_slots = 262144; // 1 GiB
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
      long long g = cap_grid(m, block, grid, max_slots);
      sxd_rec_launch<<<(unsigned)g, block>>>(lo, m, dslots, din, dout);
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

int main(int argc, char **argv) {
  if (argc < 2) { fprintf(stderr, "usage: sxd rec ...\n"); return 2; }
  if (!strcmp(argv[1], "rec")) return rec_mode(argc, argv);
  fprintf(stderr, "sxd: unknown mode %s\n", argv[1]);
  return 2;
}
