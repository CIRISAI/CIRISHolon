// hand5_gpu.cu -- the HAND-5 point on the GPU (SPEC_HAND5): the kernel's own operations, translated mechanically
// from kernel_h5.wasm by gpu/translate_h5.mjs (build/h5dev.cuh), on h5rt.cuh's map, through hand5_native.cuh.
// One thread is one WebAssembly instance (pages 499 and 500 in its local memory, started by h5_init); it evaluates
// items i = t, t + T, t + 2T, ... in that order (T threads in all). With --seq one thread evaluates every item in
// file order (the refusal count is the instance's, as the CPU gate reads it).
//
// Input:  u32 n, then n items of 96 bytes (hand5_native.cuh H5Item). Output: n records of 24 bytes (H5Out).
// usage: hand5_gpu <in.bin> <out.bin> [--threads T] [--bs N] [--seq] [--reps R]
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <chrono>
#include <cuda_runtime.h>

#include "h5rt.cuh"
#include "build/h5dev.cuh"
#include "hand5_native.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)
static_assert(sizeof(H5Item) == 96, "H5Item size");
static_assert(sizeof(H5Out) == 24, "H5Out size");

__global__ void kh5_items(uint32_t n, uint32_t stride, const H5Item *items, H5Out *out, uint8_t *err) {
  const uint32_t t = blockIdx.x * blockDim.x + threadIdx.x;
  if (t >= stride || t >= n) return;
  Ctx c;
  h5n_start(c, err + t);
  for (uint32_t j = t; j < n; j += stride) out[j] = h5n_item(c, items[j]);
}

static std::vector<uint8_t> slurp(const char *f) {
  FILE *fp = fopen(f, "rb");
  if (!fp) { perror(f); exit(2); }
  std::vector<uint8_t> v;
  uint8_t b[1 << 16];
  size_t k;
  while ((k = fread(b, 1, sizeof b, fp)) > 0) v.insert(v.end(), b, b + k);
  fclose(fp);
  return v;
}
static double now_s() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }

int main(int argc, char **argv) {
  if (argc < 3) { fprintf(stderr, "usage: hand5_gpu <in.bin> <out.bin> [--threads T] [--bs N] [--seq] [--reps R]\n"); return 2; }
  int bs = 64, reps = 1;
  uint32_t threads = 0;
  bool seq = false;
  for (int i = 3; i < argc; i++) {
    if (!strcmp(argv[i], "--bs") && i + 1 < argc) bs = atoi(argv[++i]);
    else if (!strcmp(argv[i], "--threads") && i + 1 < argc) threads = (uint32_t)strtoul(argv[++i], 0, 10);
    else if (!strcmp(argv[i], "--reps") && i + 1 < argc) reps = atoi(argv[++i]);
    else if (!strcmp(argv[i], "--seq")) seq = true;
    else { fprintf(stderr, "unknown option %s\n", argv[i]); return 2; }
  }
  const double t0 = now_s();
  const std::vector<uint8_t> in = slurp(argv[1]);
  uint32_t n = 0;
  if (in.size() < 4) { fprintf(stderr, "short input\n"); return 2; }
  memcpy(&n, in.data(), 4);
  if (in.size() != 4u + (size_t)n * sizeof(H5Item)) { fprintf(stderr, "input size mismatch\n"); return 2; }
  if (seq) threads = 1;
  if (threads == 0 || threads > n) threads = n;
  const unsigned zero = 0u;
  CK(cudaMemcpyToSymbol(l2_err_any, &zero, 4));
  H5Item *d_in = nullptr; H5Out *d_out = nullptr; uint8_t *d_err = nullptr;
  CK(cudaMalloc(&d_in, (size_t)n * sizeof(H5Item) + 1));
  CK(cudaMalloc(&d_out, (size_t)n * sizeof(H5Out) + 1));
  CK(cudaMalloc(&d_err, (size_t)threads + 1));
  CK(cudaMemset(d_err, 0, (size_t)threads + 1));
  CK(cudaMemcpy(d_in, in.data() + 4, (size_t)n * sizeof(H5Item), cudaMemcpyHostToDevice));
  const unsigned grid = (threads + (unsigned)bs - 1u) / (unsigned)bs;
  double best = 1e30;
  for (int r = 0; r < reps; r++) {
    const double tk0 = now_s();
    kh5_items<<<grid, seq ? 1 : bs>>>(n, threads, d_in, d_out, d_err);
    CK(cudaGetLastError());
    CK(cudaDeviceSynchronize());
    const double dt = now_s() - tk0;
    if (dt < best) best = dt;
  }
  std::vector<H5Out> h_out(n);
  std::vector<uint8_t> h_err(threads);
  CK(cudaMemcpy(h_out.data(), d_out, (size_t)n * sizeof(H5Out), cudaMemcpyDeviceToHost));
  CK(cudaMemcpy(h_err.data(), d_err, (size_t)threads, cudaMemcpyDeviceToHost));
  unsigned any = 0u;
  CK(cudaMemcpyFromSymbol(&any, l2_err_any, 4));
  int errs = 0;
  for (uint32_t i = 0; i < threads; i++) if (h_err[i]) { if (errs < 5) fprintf(stderr, "error flag %u at thread %u\n", (unsigned)h_err[i], i); errs++; }
  FILE *fp = fopen(argv[2], "wb");
  if (!fp || (n && fwrite(h_out.data(), sizeof(H5Out), n, fp) != n)) { perror(argv[2]); return 2; }
  fclose(fp);
  printf("{\"layout\":\"hand5_native\",\"items\":%u,\"threads\":%u,\"bs\":%d,\"seq\":%d,\"reps\":%d,\"error_flags\":%d,\"err_any\":%u,\"secs_kernel\":%.4f,\"secs_total\":%.4f}\n",
         n, threads, bs, seq ? 1 : 0, reps, errs, any, best, now_s() - t0);
  return (errs || any) ? 9 : 0;
}
