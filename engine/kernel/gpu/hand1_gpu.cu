// hand1_gpu.cu -- Native GPU point evaluator for HAND-1 (SPEC_HAND1.md, stage B deliverable B5).
// Uses the unmodified translate.mjs outputs (build/l2const.cuh, build/l2dev.cuh), l2rt.cuh, and hand1_native.cuh.
// Point certificate only (one GPU thread per point; no integrals on the card).
//
// Binary input file:
//   uint32_t n;
//   n * H1Item (64 bytes each): int32 list_id, field, plants, pad; double q[3], k[3].
// Binary output file:
//   n * H1Out (24 bytes each): double re, im; uint32_t rc, pad.
//
// usage: hand1_gpu <in.bin> <out.bin> [--bs N]
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <chrono>
#include <cuda_runtime.h>

#include "build/l2const.cuh"
#include "l2rt.cuh"
#include "build/l2dev.cuh"
#include "hand1_native.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

struct H1Item {
  uint32_t list_id;
  uint32_t field;
  uint32_t plants;
  uint32_t pad;
  double q0, q1, q2;
  double k0, k1, k2;
};
static_assert(sizeof(H1Item) == 64, "H1Item size");

struct H1Out {
  double re;
  double im;
  uint32_t rc;
  uint32_t pad;
};
static_assert(sizeof(H1Out) == 24, "H1Out size");

__global__ void kh1_points(uint32_t n, const H1Item *items, H1Out *out, uint8_t *err) {
  const uint32_t j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  Ctx c;
  c.img = nullptr;
  c.errp = err + j;
  const H1Item it = items[j];
  double re = 0.0, im = 0.0;
  const uint32_t rc = h1n_eval(c, it.list_id, it.field, it.plants, it.q0, it.q1, it.q2, it.k0, it.k1, it.k2, re, im);
  out[j] = H1Out{ re, im, rc, 0u };
}

static std::vector<uint8_t> slurp(const char *f) {
  FILE *fp = fopen(f, "rb");
  if (!fp) { perror(f); exit(2); }
  std::vector<uint8_t> v;
  uint8_t b[1 << 16];
  size_t n;
  while ((n = fread(b, 1, sizeof b, fp)) > 0) v.insert(v.end(), b, b + n);
  fclose(fp);
  return v;
}

static void spit(const char *f, const void *p, size_t n) {
  FILE *fp = fopen(f, "wb");
  if (!fp) { perror(f); exit(2); }
  if (fwrite(p, 1, n, fp) != n) { perror(f); exit(2); }
  fclose(fp);
}

static double now_s() {
  return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();
}

int main(int argc, char **argv) {
  if (argc < 3) {
    fprintf(stderr, "usage: hand1_gpu <in.bin> <out.bin> [--bs N]\n");
    return 2;
  }
  int bs = 64;
  for (int i = 3; i + 1 < argc; i += 2) {
    if (strcmp(argv[i], "--bs") == 0) bs = atoi(argv[i + 1]);
    else { fprintf(stderr, "unknown option %s\n", argv[i]); return 2; }
  }
  const double t0 = now_s();
  const std::vector<uint8_t> in = slurp(argv[1]);
  if (in.size() < 4) { fprintf(stderr, "short input\n"); return 2; }
  uint32_t n = 0;
  memcpy(&n, in.data(), 4);
  if (in.size() != 4u + (size_t)n * sizeof(H1Item)) {
    fprintf(stderr, "input size mismatch: got %zu, want %zu\n", in.size(), 4u + (size_t)n * sizeof(H1Item));
    return 2;
  }
  const unsigned zero = 0u;
  CK(cudaMemcpyToSymbol(l2_err_any, &zero, 4));

  H1Item *d_in = nullptr;
  H1Out *d_out = nullptr;
  uint8_t *d_err = nullptr;
  CK(cudaMalloc(&d_in, (size_t)n * sizeof(H1Item)));
  CK(cudaMalloc(&d_out, (size_t)n * sizeof(H1Out)));
  CK(cudaMalloc(&d_err, (size_t)n));
  CK(cudaMemset(d_err, 0, (size_t)n));
  CK(cudaMemcpy(d_in, in.data() + 4, (size_t)n * sizeof(H1Item), cudaMemcpyHostToDevice));

  const double tk0 = now_s();
  const unsigned grid = (n + (unsigned)bs - 1u) / (unsigned)bs;
  kh1_points<<<grid, bs>>>(n, d_in, d_out, d_err);
  CK(cudaGetLastError());
  CK(cudaDeviceSynchronize());
  const double tk1 = now_s();

  std::vector<H1Out> h_out(n);
  std::vector<uint8_t> h_err(n);
  CK(cudaMemcpy(h_out.data(), d_out, (size_t)n * sizeof(H1Out), cudaMemcpyDeviceToHost));
  CK(cudaMemcpy(h_err.data(), d_err, (size_t)n, cudaMemcpyDeviceToHost));
  unsigned any = 0u;
  CK(cudaMemcpyFromSymbol(&any, l2_err_any, 4));
  int errs = 0;
  for (uint32_t i = 0; i < n; i++) {
    if (h_err[i]) {
      if (errs < 5) fprintf(stderr, "error flag %u at point %u\n", (unsigned)h_err[i], i);
      errs++;
    }
  }
  spit(argv[2], h_out.data(), h_out.size() * sizeof(H1Out));
  cudaFree(d_in);
  cudaFree(d_out);
  cudaFree(d_err);

  printf("{\"layout\":\"hand1_native\",\"items\":%u,\"bs\":%d,\"error_flags\":%d,\"err_any\":%u,\"secs_kernel\":%.4f,\"secs_total\":%.4f}\n",
         n, bs, errs, any, tk1 - tk0, now_s() - t0);
  return (errs || any) ? 9 : 0;
}
