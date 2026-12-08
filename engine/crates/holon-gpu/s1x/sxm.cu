// SPEC_S1X section 5: the mode lane on the device. Hand-written: only the loop over records and the launch. Every leaf
// ($sxm_rN, and below them every function of d0_modex.wat they reach) is translated from the kernel by translate.mjs into
// sxm_leaves.cuh. Gather only: the thread that owns record i writes out[48 i .. 48 i + 47] and nothing else.
//
// usage: sxm <in.bin> <out.bin> <block> <grid|0 for the largest> [launches] [repeat]
//   in.bin: int64 n, int64 lams_n, 4096 f64 LAMS, then n records of 17 f64 (the function number, then I0 .. I15).
//   out.bin: per repeat, n records of 48 f64 (O0 .. O47), as the kernel lays them out in MIO.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <cuda_runtime.h>
#include "sxm_leaves.cuh"

#define NI 16
#define NO 48
#define RW 17

// The record loop: the kernel's $sxm_rec, without the memory: every output +0, the function's leaf, O47 from `refused`; a thread
// flag (a guarded truncation or `unreachable` in a leaf) refuses the record as section 2 refuses it.
__global__ void __launch_bounds__(1024) sxm_launch(long long base, long long n, const double *rec, const double *lams, int lams_n, double *out) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) {
    long long idx = base + t;
    const double *r = rec + RW * idx;
    double o[NO];
    for (int j = 0; j < NO; j++) o[j] = 0.0;
    uint32_t fl = 0u, ref = 1u;
    int fn = (int)r[0];
    (void)lams;
    switch (fn) {
      case 1: sx_sxm_r1(fl, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[13], r[14], r[15], r[16],
                        (uint32_t)lams_n, &o[0], &o[1], &o[2], &o[3], &o[4], &ref); break;
      case 2: sx_sxm_r2(fl, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[13], r[14], r[15], r[16],
                        (uint32_t)lams_n, &o[0], &o[1], &o[2], &o[3], &o[4], &ref); break;
      // the trig script on the device: the kernel's exports sx_acos (I0) and sx_atan2 (I0, I1), O0
      case 101: o[0] = sx_sx_acos(fl, r[1]); ref = 0u; break;
      case 102: o[0] = sx_sx_atan2(fl, r[1], r[2]); ref = 0u; break;
      default: ref = 1u;
    }
    if (fl || ref) { for (int j = 0; j < NO; j++) o[j] = 0.0; o[NO - 1] = 1.0; }
    else o[NO - 1] = 0.0;
    for (int j = 0; j < NO; j++) out[NO * idx + j] = o[j];
  }
}

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "cuda: %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

int main(int argc, char **argv) {
  if (argc < 5) { fprintf(stderr, "usage: sxm in.bin out.bin block grid [launches] [repeat]\n"); return 2; }
  int block = atoi(argv[3]); long long grid = atoll(argv[4]);
  int launches = argc > 5 ? atoi(argv[5]) : 1; int repeat = argc > 6 ? atoi(argv[6]) : 1;
  FILE *f = fopen(argv[1], "rb"); if (!f) return 2;
  long long hdr[2]; if (fread(hdr, 8, 2, f) != 2) return 2;
  long long n = hdr[0]; int lams_n = (int)hdr[1];
  std::vector<double> lams(4096), rec(RW * n), out(NO * n);
  if (fread(lams.data(), 8, 4096, f) != 4096 || fread(rec.data(), 8, RW * n, f) != (size_t)(RW * n)) { fprintf(stderr, "short input\n"); return 2; }
  fclose(f);
  double *drec, *dl, *dout;
  CK(cudaMalloc(&drec, 8 * RW * n)); CK(cudaMalloc(&dl, 8 * 4096)); CK(cudaMalloc(&dout, 8 * NO * n));
  CK(cudaMemcpy(drec, rec.data(), 8 * RW * n, cudaMemcpyHostToDevice));
  CK(cudaMemcpy(dl, lams.data(), 8 * 4096, cudaMemcpyHostToDevice));
  FILE *o = fopen(argv[2], "wb"); if (!o) return 2;
  for (int rp = 0; rp < repeat; rp++) {
    CK(cudaMemset(dout, 0xA5, 8 * NO * n)); // poison: a slot no thread writes cannot pass
    // the records split into `launches` consecutive ranges, one launch each
    for (int L = 0; L < launches; L++) {
      long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      long long g = grid == 0 ? (m + block - 1) / block : grid;
      sxm_launch<<<(unsigned)g, block>>>(lo, m, drec, dl, lams_n, dout);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    CK(cudaMemcpy(out.data(), dout, 8 * NO * n, cudaMemcpyDeviceToHost));
    fwrite(out.data(), 8, NO * n, o);
  }
  fclose(o);
  return 0;
}
