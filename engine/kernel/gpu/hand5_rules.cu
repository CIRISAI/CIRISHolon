// hand5_rules.cu -- the device side of the batched HAND-5 driver (SPEC_HAND5_DRIVE_AMEND3.md): a server that takes
// batches of rule requests on stdin and returns their sums on stdout. For a batch: pass 0 of every rule writes its
// points (one thread a rule, hand5_rules.cuh); the integrand is called at every used point and every q of the line
// (HAND-5's own translated kernel, one WebAssembly instance a thread, hand5_native.cuh); pass 1 of every rule forms its
// sum in the driver's order (one thread a rule). The host keeps the adaptive stacks and every sum above a rule.
//
// Protocol (little-endian, binary): on start, H5Geo then the line: u32 field, plants; f64 lam, q0, q1, q2.
// Then batches: u32 n (0 ends), n H5Req; the answer is n H5Res and then u32 err (0: every call returned 1 with finite
// outputs; else the first bad flag). usage: hand5_rules [--threads T] [--bs N]
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <cuda_runtime.h>

#include "h5rt.cuh"
#include "build/h5dev.cuh"
#include "hand5_native.cuh"
#include "hand5_rules.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)
static_assert(sizeof(H5Req) == 72, "H5Req size");
static_assert(sizeof(H5Res) == 40, "H5Res size");

__constant__ H5Geo cG;
struct H5Line { uint32_t field, plants; double lam, q0, q1, q2; };
__constant__ H5Line cL;

__global__ void kr_pass0(uint32_t n, const H5Req *req, H5Slots S) {
  const uint32_t r = blockIdx.x * blockDim.x + threadIdx.x;
  if (r >= n) return;
  const H5Req R = req[r];
  (void)r_rule(cG, R, r, 0, S);
}
__global__ void kr_pass1(uint32_t n, const H5Req *req, H5Slots S, H5Res *res) {
  const uint32_t r = blockIdx.x * blockDim.x + threadIdx.x;
  if (r >= n) return;
  const H5Req R = req[r];
  res[r] = r_rule(cG, R, r, 1, S);
}
// the integrand at every used slot s and q-variant v, taken variant-major (j = v ns + s, so a warp shares one q);
// instance t takes j = t, t + T, ...; the value goes to F[2 (s nv + v)]
__global__ void kr_calls(uint32_t nj, uint32_t T, const double *K, const uint8_t *U, double *F, uint8_t *err) {
  const uint32_t t = blockIdx.x * blockDim.x + threadIdx.x;
  if (t >= T) return;
  const uint32_t nv = cG.nv;
  bool started = false;
  Ctx c;
  // q-variants: a link's three are q, -q (0.0 - q, as the driver forms it), 0; one call: q, or 0 with --i0
  const double mq0 = 0.0 - cL.q0, mq1 = 0.0 - cL.q1, mq2 = 0.0 - cL.q2;
  for (uint32_t j = t; j < nj; j += T) {
    const uint32_t ns = nj / nv;
    const uint32_t v = j / ns, s = j - v * ns;
    if (!U[s]) continue;
    if (!started) { h5n_start(c, err + t); started = true; }
    H5Item it;
    it.mode = 0u; it.field = cL.field; it.plants = cL.plants; it.pad = 0u; it.lam = cL.lam;
    if (cG.i0Mode || v == 2u) { it.q0 = 0.0; it.q1 = 0.0; it.q2 = 0.0; }
    else if (v == 1u) { it.q0 = mq0; it.q1 = mq1; it.q2 = mq2; }
    else { it.q0 = cL.q0; it.q1 = cL.q1; it.q2 = cL.q2; }
    it.x0 = K[3u * s]; it.x1 = K[3u * s + 1u]; it.x2 = K[3u * s + 2u];
    it.h0 = 0.0; it.h1 = 0.0; it.h2 = 0.0;
    const H5Out o = h5n_item(c, it);
    if (o.rc != 1u || !(l2_abs(o.re) <= 1.7976931348623157e308) || !(l2_abs(o.im) <= 1.7976931348623157e308)) {
      err[t] = o.rc != 1u ? 20u : 21u;
    }
    F[2u * (s * nv + v)] = o.re;
    F[2u * (s * nv + v) + 1u] = o.im;
  }
}

static void rd(void *p, size_t n) {
  size_t got = 0;
  while (got < n) { size_t k = fread((char *)p + got, 1, n - got, stdin); if (k == 0) { fprintf(stderr, "hand5_rules: short read\n"); exit(2); } got += k; }
}
static void wr(const void *p, size_t n) { if (fwrite(p, 1, n, stdout) != n) { fprintf(stderr, "hand5_rules: short write\n"); exit(2); } }

int main(int argc, char **argv) {
  uint32_t T = 32768; int bs = 64;
  for (int i = 1; i < argc; i++) {
    if (!strcmp(argv[i], "--threads") && i + 1 < argc) T = (uint32_t)strtoul(argv[++i], 0, 10);
    else if (!strcmp(argv[i], "--bs") && i + 1 < argc) bs = atoi(argv[++i]);
    else { fprintf(stderr, "unknown option %s\n", argv[i]); return 2; }
  }
  H5Geo G; H5Line L;
  rd(&G, sizeof G);
  rd(&L.field, 4); rd(&L.plants, 4); rd(&L.lam, 8); rd(&L.q0, 8); rd(&L.q1, 8); rd(&L.q2, 8);
  if (G.nC > H5R_MAXC || G.nN > H5R_MAXN || !(G.nv == 1u || G.nv == 3u)) { fprintf(stderr, "hand5_rules: geometry out of range\n"); return 2; }
  CK(cudaMemcpyToSymbol(cG, &G, sizeof G));
  CK(cudaMemcpyToSymbol(cL, &L, sizeof L));
  const unsigned zero = 0u;
  CK(cudaMemcpyToSymbol(l2_err_any, &zero, 4));
  uint32_t cap = 0;
  H5Req *dReq = nullptr; H5Res *dRes = nullptr; double *dK = nullptr, *dF = nullptr; uint8_t *dU = nullptr;
  uint8_t *dErr = nullptr;
  CK(cudaMalloc(&dErr, T));
  std::vector<H5Req> hReq; std::vector<H5Res> hRes; std::vector<uint8_t> hErr(T);
  for (;;) {
    uint32_t n = 0;
    rd(&n, 4);
    if (n == 0) break;
    if (n > cap) {
      if (dReq) { cudaFree(dReq); cudaFree(dRes); cudaFree(dK); cudaFree(dF); cudaFree(dU); }
      cap = n;
      CK(cudaMalloc(&dReq, (size_t)cap * sizeof(H5Req)));
      CK(cudaMalloc(&dRes, (size_t)cap * sizeof(H5Res)));
      CK(cudaMalloc(&dK, (size_t)cap * 64u * 3u * 8u));
      CK(cudaMalloc(&dF, (size_t)cap * 64u * G.nv * 2u * 8u));
      CK(cudaMalloc(&dU, (size_t)cap * 64u));
    }
    hReq.resize(n); hRes.resize(n);
    rd(hReq.data(), (size_t)n * sizeof(H5Req));
    CK(cudaMemcpy(dReq, hReq.data(), (size_t)n * sizeof(H5Req), cudaMemcpyHostToDevice));
    CK(cudaMemset(dU, 0, (size_t)n * 64u));
    CK(cudaMemset(dErr, 0, T));
    H5Slots S; S.K = dK; S.U = dU; S.F = dF;
    const unsigned gr = (n + 63u) / 64u;
    kr_pass0<<<gr, 64>>>(n, dReq, S);
    CK(cudaGetLastError());
    const uint32_t nj = n * 64u * G.nv;
    const uint32_t Tn = T < nj ? T : nj;
    kr_calls<<<(Tn + (unsigned)bs - 1u) / (unsigned)bs, bs>>>(nj, Tn, dK, dU, dF, dErr);
    CK(cudaGetLastError());
    kr_pass1<<<gr, 64>>>(n, dReq, S, dRes);
    CK(cudaGetLastError());
    CK(cudaDeviceSynchronize());
    CK(cudaMemcpy(hRes.data(), dRes, (size_t)n * sizeof(H5Res), cudaMemcpyDeviceToHost));
    CK(cudaMemcpy(hErr.data(), dErr, Tn, cudaMemcpyDeviceToHost));
    unsigned any = 0u;
    CK(cudaMemcpyFromSymbol(&any, l2_err_any, 4));
    uint32_t e = any ? 1u : 0u;
    for (uint32_t i = 0; i < Tn && !e; i++) if (hErr[i]) e = hErr[i];
    wr(hRes.data(), (size_t)n * sizeof(H5Res));
    wr(&e, 4);
    fflush(stdout);
  }
  return 0;
}
