// Unfused f64 add/mul throughput: every op is __dadd_rn or __dmul_rn (never fused), 8 independent chains a thread.
#include <cstdio>
#include <cuda_runtime.h>
__global__ void k(double *out, int iters, double a, double b) {
  double x[8];
  for (int j = 0; j < 8; j++) x[j] = threadIdx.x * 1e-9 + j;
  for (int i = 0; i < iters; i++) {
#pragma unroll
    for (int j = 0; j < 8; j++) { x[j] = __dmul_rn(x[j], a); x[j] = __dadd_rn(x[j], b); }
  }
  double s = 0; for (int j = 0; j < 8; j++) s = __dadd_rn(s, x[j]);
  out[blockIdx.x * blockDim.x + threadIdx.x] = s;
}
int main() {
  int blocks = 76 * 16, threads = 256, iters = 20000;
  double *d; cudaMalloc(&d, sizeof(double) * blocks * threads);
  k<<<blocks, threads>>>(d, 100, 0.999999, 1e-7); cudaDeviceSynchronize();
  cudaEvent_t s, e; cudaEventCreate(&s); cudaEventCreate(&e);
  for (int rep = 0; rep < 3; rep++) {
    cudaEventRecord(s); k<<<blocks, threads>>>(d, iters, 0.999999, 1e-7); cudaEventRecord(e); cudaEventSynchronize(e);
    float ms; cudaEventElapsedTime(&ms, s, e);
    double ops = (double)blocks * threads * iters * 16;
    printf("rep %d: %.3f ms, %.3e unfused f64 ops/s\n", rep, ms, ops / (ms * 1e-3));
  }
  return 0;
}
