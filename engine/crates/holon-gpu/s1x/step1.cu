// SPEC_S1X section 10 step 1: the device's first bits. Hand-written: only the loop over records and the launch.
// The leaves (l1_sin, l1_cos, $atan, f64.sqrt, f64.div) are translated from the gate build by translate.mjs into
// step1_leaves.cuh. Gather only: thread i writes out[i] and flag[i] for the records i it owns (grid-stride), nothing else.
//
// usage: step1 <fn 1..5> <in.bin> <n> <out.bin> <block> <grid|0 for the largest> [repeat]
//   in.bin: n records of 2 f64 (the second used by div only); out.bin: n f64 then n uint32 flags.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <cuda_runtime.h>
#include "step1_leaves.cuh"

__global__ void step1_kernel(int fn, long long n, const double *in, double *out, uint32_t *flag) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long i = (long long)blockIdx.x * blockDim.x + threadIdx.x; i < n; i += stride) {
    uint32_t fl = 0u;
    double x = in[2 * i], y = in[2 * i + 1], r = 0.0;
    switch (fn) {
      case 1: r = SX_EXPORT_l1_sin(fl, x); break;
      case 2: r = SX_EXPORT_l1_cos(fl, x); break;
      case 3: r = SX_EXPORT_g_atan(fl, x); break;
      case 4: r = SX_EXPORT_g_sqrt(fl, x); break;
      case 5: r = SX_EXPORT_g_div(fl, x, y); break;
      default: fl = 2u;
    }
    out[i] = fl ? 0.0 : r;
    flag[i] = fl;
  }
}

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "cuda: %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

int main(int argc, char **argv) {
  if (argc < 7) { fprintf(stderr, "usage: step1 fn in.bin n out.bin block grid [repeat]\n"); return 2; }
  int fn = atoi(argv[1]); long long n = atoll(argv[3]); int block = atoi(argv[5]); long long grid = atoll(argv[6]);
  int repeat = argc > 7 ? atoi(argv[7]) : 1;
  if (grid == 0) grid = (n + block - 1) / block;
  std::vector<double> in(2 * n), out(n); std::vector<uint32_t> fl(n);
  FILE *f = fopen(argv[2], "rb"); if (!f || fread(in.data(), 8, 2 * n, f) != (size_t)(2 * n)) { fprintf(stderr, "read %s\n", argv[2]); return 2; } fclose(f);
  double *din, *dout; uint32_t *dfl;
  CK(cudaMalloc(&din, 16 * n)); CK(cudaMalloc(&dout, 8 * n)); CK(cudaMalloc(&dfl, 4 * n));
  CK(cudaMemcpy(din, in.data(), 16 * n, cudaMemcpyHostToDevice));
  FILE *o = fopen(argv[4], "wb"); if (!o) return 2;
  for (int rep = 0; rep < repeat; rep++) {
    CK(cudaMemset(dout, 0xA5, 8 * n)); CK(cudaMemset(dfl, 0xA5, 4 * n)); // poison: an unwritten slot cannot pass
    step1_kernel<<<(unsigned)grid, block>>>(fn, n, din, dout, dfl);
    CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    CK(cudaMemcpy(out.data(), dout, 8 * n, cudaMemcpyDeviceToHost)); CK(cudaMemcpy(fl.data(), dfl, 4 * n, cudaMemcpyDeviceToHost));
    fwrite(out.data(), 8, n, o); fwrite(fl.data(), 4, n, o);
  }
  fclose(o);
  int drv = 0, rt = 0; cudaDriverGetVersion(&drv); cudaRuntimeGetVersion(&rt);
  printf("fn=%d n=%lld block=%d grid=%lld repeat=%d driver=%d runtime=%d\n", fn, n, block, grid, repeat, drv, rt);
  return 0;
}
