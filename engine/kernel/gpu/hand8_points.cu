// hand8_points.cu -- HAND-8 (SPEC_HAND6_DRIVE_AMEND3): hand6_points with the mass form; the HAND-6 driver's device server (SPEC_HAND6_DRIVE.md section 5): batches of modes (k, h) on
// stdin, the 52 calls of HAND-5's certified point at each (the register layout's second form, hand5_native.cuh under
// H5_LAYOUT_REG2) on stdout, the real parts in the call index j = 13 f + c of section 1. One thread a call, one instance a
// thread. On start: u32 plants, f64 lam. Then batches: u32 n (0 ends), n x (f64 k0, k1, k2, h); the answer n x 52 f64
// and u32 err (0: every call returned 1 with a finite real part). usage: hand6_points [--threads T] [--bs N]
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <cuda_runtime.h>

#include "h5rt.cuh"
#include "build/h5dev.cuh"
// the register layout's second form with the forms (gpu/hand8_reg2.cuh), called directly
#include "hand5_reg.cuh"
#include "hand8_reg2.cuh"
#define H5_OUT_W   ((0x1F40100u - H5_P500) / 8u)

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

__constant__ uint32_t cPlants;
__constant__ double cLam;
__constant__ uint32_t cForm;

// call t of the batch: mode t / 52, index j = t % 52; instance a thread over t = g, g + G, ...
__global__ void k6_calls(uint32_t nt, uint32_t G, const double *modes, double *out, uint8_t *err) {
  const uint32_t g = blockIdx.x * blockDim.x + threadIdx.x;
  if (g >= G) return;
  Ctx c;
  bool started = false;
  for (uint32_t t = g; t < nt; t += G) {
    if (!started) { h5_ctx_zero(c, err + g); started = true; }
    const uint32_t m = t / 52u, j = t - 52u * m;
    const uint32_t f = j / 13u, cc = j - 13u * f;
    const double h = modes[4u * m + 3u];
    double q0 = 0.0, q1 = 0.0, q2 = 0.0;
    if (cc > 0u) {
      const uint32_t x = (cc - 1u) / 4u, s = (cc - 1u) - 4u * x;
      const double h2 = h * 0.5;
      const double v = s == 0u ? h : (s == 1u ? l2_neg(h) : (s == 2u ? h2 : l2_neg(h2)));
      if (x == 0u) q0 = v; else if (x == 1u) q1 = v; else q2 = v;
    }
    struct { double re; uint32_t rc; } o;
    o.rc = h8r2_eval(c, cForm, f, cPlants, cLam, q0, q1, q2, modes[4u * m], modes[4u * m + 1u], modes[4u * m + 2u]);
    o.re = l2_f64_of(c.B[H5_OUT_W]);
    if (o.rc != 1u || !(l2_abs(o.re) <= 1.7976931348623157e308)) err[g] = o.rc != 1u ? 20u : 21u;
    out[t] = o.re;
  }
}

static void rd(void *p, size_t n) {
  size_t got = 0;
  while (got < n) { size_t k = fread((char *)p + got, 1, n - got, stdin); if (k == 0) { fprintf(stderr, "hand6_points: short read\n"); exit(2); } got += k; }
}
static void wr(const void *p, size_t n) { if (fwrite(p, 1, n, stdout) != n) exit(2); }

int main(int argc, char **argv) {
  uint32_t T = 65536; int bs = 64;
  for (int i = 1; i < argc; i++) {
    if (!strcmp(argv[i], "--threads") && i + 1 < argc) T = (uint32_t)strtoul(argv[++i], 0, 10);
    else if (!strcmp(argv[i], "--bs") && i + 1 < argc) bs = atoi(argv[++i]);
    else { fprintf(stderr, "unknown option %s\n", argv[i]); return 2; }
  }
  uint32_t plants; double lam;
  uint32_t form;
  rd(&plants, 4); rd(&lam, 8); rd(&form, 4);
  CK(cudaMemcpyToSymbol(cForm, &form, 4));
  CK(cudaMemcpyToSymbol(cPlants, &plants, 4));
  CK(cudaMemcpyToSymbol(cLam, &lam, 8));
  uint32_t cap = 0; double *dM = nullptr, *dO = nullptr; uint8_t *dE = nullptr;
  CK(cudaMalloc(&dE, T));
  std::vector<double> hM, hO; std::vector<uint8_t> hE(T);
  for (;;) {
    uint32_t n = 0; rd(&n, 4);
    if (n == 0) break;
    if (n > cap) {
      if (dM) { cudaFree(dM); cudaFree(dO); }
      cap = n;
      CK(cudaMalloc(&dM, (size_t)cap * 4u * 8u));
      CK(cudaMalloc(&dO, (size_t)cap * 52u * 8u));
    }
    hM.resize((size_t)n * 4u); hO.resize((size_t)n * 52u);
    rd(hM.data(), (size_t)n * 32u);
    CK(cudaMemcpy(dM, hM.data(), (size_t)n * 32u, cudaMemcpyHostToDevice));
    CK(cudaMemset(dE, 0, T));
    const uint32_t nt = n * 52u;
    const uint32_t G = T < nt ? T : nt;
    k6_calls<<<(G + (unsigned)bs - 1u) / (unsigned)bs, bs>>>(nt, G, dM, dO, dE);
    CK(cudaGetLastError());
    CK(cudaDeviceSynchronize());
    CK(cudaMemcpy(hO.data(), dO, (size_t)nt * 8u, cudaMemcpyDeviceToHost));
    CK(cudaMemcpy(hE.data(), dE, G, cudaMemcpyDeviceToHost));
    uint32_t e = 0;
    for (uint32_t i = 0; i < G && !e; i++) if (hE[i]) e = hE[i];
    wr(hO.data(), (size_t)nt * 8u); wr(&e, 4); fflush(stdout);
  }
  return 0;
}
