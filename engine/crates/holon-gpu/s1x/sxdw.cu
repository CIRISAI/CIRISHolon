// SPEC_S1X amendment 9, section 4: lane D-W (the doubling extension of the digit lane) on the device.
// Hand-written: only the loops over sites and blocks, the gathers, the memory copies and the launches. Every leaf is translated
// from kernel.wasm by translate.mjs --slot --slot-base 0x6F90000 --slot-bytes 0x4000 into sxdw_leaves.cuh (roots sdw_site,
// sdw_terms, sdw_end, sd_disp), with lane D's KTAB as TAB_SD_KTAB. Gather only; per-thread control flow; no fused multiply-add;
// every guard violation sets the thread's flag. The table source t = 2 (TBLP) is refused on the device (section 4).
//
// usage: sxdw run <spec.txt> <outdir> <block> <grid|0> <launches>
//   spec.txt line 1: t r0 pad F m1 .. m8
//   then any number of lines: mom <f> <b> <lo> <n> <ydiv bits hex> <l bits hex> <reach>     (f must be F or F - 1 ... or F: the
//   device holds A_F and A_(F-1))
//   writes <outdir>/digests.txt (FNV-1a 64 of A_f for every f, host hash of the device buffer's bytes), <outdir>/top.bin (the
//   first 2^20 sites of A_F, 8 f64 each), <outdir>/mom_<i>.bin (per block: 6 trees + flag), <outdir>/flags.txt
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <stdint.h>
#include <string>
#include <vector>
#include <cuda_runtime.h>
#include "sxdw_leaves.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static const uint32_t HEADDW = 0x6F90000u;
static const size_t   SLOT   = 0x4000;
static const uint32_t GATH   = 0x1D00u, OUT = 0x2180u;

static long long cap_grid(long long m, int block, long long grid, long long max_slots) {
  long long g = (grid == 0) ? (m + block - 1) / block : grid;
  if (g < 1) g = 1;
  long long max_g = max_slots / block;
  if (max_g < 1) max_g = 1;
  if (g > max_g) g = max_g;
  return g;
}

struct Cube { long long H, s; };
__host__ __device__ static inline long long cidx(Cube c, long long d0, long long d1, long long d2) {
  if (d0 < -c.H || d0 > c.H || d1 < -c.H || d1 > c.H || d2 < -c.H || d2 > c.H) return -1;
  return (d0 + c.H) + c.s * ((d1 + c.H) + c.s * (d2 + c.H));
}

// one launch of step f: sites [lo, lo + m) of A_f, each gathered from prev (A_(f-1)) into the slot, the site leaf, written to next
__global__ void __launch_bounds__(1024) step_launch(long long lo, long long m, uint8_t *slots, const double *prev, Cube pc,
                                                   double *next, Cube nc, uint32_t t, uint32_t r, long long mf, uint32_t *flags) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT;
  for (long long q = tid; q < m; q += stride) {
    long long k = lo + q;
    long long d0 = (k % nc.s) - nc.H, d1 = ((k / nc.s) % nc.s) - nc.H, d2 = (k / (nc.s * nc.s)) - nc.H;
    uint32_t fl = 0u;
    for (uint32_t i = 0; i < 18; i++) {
      long long e0 = d0 - mf * (long long)sx_sd_disp(fl, sl, r, i, 0u);
      long long e1 = d1 - mf * (long long)sx_sd_disp(fl, sl, r, i, 1u);
      long long e2 = d2 - mf * (long long)sx_sd_disp(fl, sl, r, i, 2u);
      long long a = cidx(pc, e0, e1, e2);
      double *g = (double *)(sl + GATH + 64 * i);
      for (int c = 0; c < 8; c++) g[c] = (a < 0) ? 0.0 : prev[8 * a + c];
    }
    sx_sdw_site(fl, sl, t, r, HEADDW + GATH, HEADDW + OUT);
    const double *o = (const double *)(sl + OUT);
    for (int c = 0; c < 8; c++) next[8 * k + c] = o[c];
    if (fl) atomicOr(flags, fl);
  }
}

// one launch of mom: blocks [blo, blo + m) of 2^b sites from lo, each the terms leaf on its sites, the six block trees
__global__ void __launch_bounds__(1024) mom_launch(long long blo, long long m, uint8_t *slots, const double *amp, Cube c,
                                                  long long lo, long long n, int b, double ydiv, double l, long long reach,
                                                  double *out, uint32_t *bflags) {
  long long tid = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  long long stride = (long long)gridDim.x * blockDim.x;
  if (tid >= m) return;
  uint8_t *sl = slots + (size_t)tid * SLOT;
  for (long long q = tid; q < m; q += stride) {
    long long blk = blo + q;
    long long s0 = lo + (blk << b), cnt = (1ll << b);
    if (s0 + cnt > lo + n) cnt = lo + n - s0;
    uint32_t fl = 0u;
    for (long long i = 0; i < cnt; i++) {
      long long k = s0 + i;
      long long d0 = (k % c.s) - c.H, d1 = ((k / c.s) % c.s) - c.H, d2 = (k / (c.s * c.s)) - c.H;
      double *e = (double *)(sl + OUT);
      for (int j = 0; j < 8; j++) e[j] = amp[8 * k + j];
      sx_sdw_terms(fl, sl, HEADDW + OUT, (uint64_t)d0, (uint64_t)d1, (uint64_t)d2, ydiv, l, (uint64_t)reach, (uint64_t)i);
    }
    for (int j = 0; j < 6; j++) out[6 * blk + j] = sx_sdw_end(fl, sl, 8u + j, (uint64_t)cnt);
    bflags[blk] = fl;
  }
}

static uint64_t fnv_bytes(const uint8_t *p, size_t n) {
  uint64_t h = 0xcbf29ce484222325ull;
  for (size_t i = 0; i < n; i++) { h ^= p[i]; h *= 0x100000001b3ull; }
  return h;
}

int main(int argc, char **argv) {
  if (argc < 7 || strcmp(argv[1], "run") != 0) { fprintf(stderr, "usage: sxdw run <spec.txt> <outdir> <block> <grid|0> <launches>\n"); return 2; }
  FILE *fs = fopen(argv[2], "r"); if (!fs) return 2;
  std::string out = argv[3];
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  if (block < 1 || block > 1024 || launches < 1) return 2;
  int t, r0, pad, F; long long mult[9] = {0};
  if (fscanf(fs, "%d %d %d %d", &t, &r0, &pad, &F) != 4) return 2;
  for (int i = 1; i <= 8; i++) if (fscanf(fs, "%lld", &mult[i]) != 1) return 2;
  if (t == 2 || t < 0 || t > 2 || r0 < 0 || r0 > 2 || pad < 0 || pad > 1 || F < 1 || F > 8) { fprintf(stderr, "sxdw: refused (t %d)\n", t); return 4; }
  std::vector<Cube> cube(F + 1);
  long long h = 0;
  for (int f = 1; f <= F; f++) { h += mult[f]; cube[f] = Cube{h + pad, 2 * (h + pad) + 1}; }
  long long maxn = cube[F].s * cube[F].s * cube[F].s;
  double *buf[2]; uint8_t *slots; uint32_t *dflags;
  CK(cudaMalloc(&buf[0], 64 * (size_t)maxn)); CK(cudaMalloc(&buf[1], 64 * (size_t)maxn));
  long long max_slots = 65536;
  CK(cudaMalloc(&slots, (size_t)(max_slots + 1) * SLOT)); CK(cudaMemset(slots, 0, (size_t)(max_slots + 1) * SLOT));
  CK(cudaMalloc(&dflags, 4)); CK(cudaMemset(dflags, 0, 4));
  // A_1 on the host: zero, then the table's 18 slots of frame r_1 at m_1 d (copies of KTAB's bits)
  std::vector<uint64_t> ktab(864);
  CK(cudaMemcpyFromSymbol(ktab.data(), TAB_SD_KTAB, 864 * 8));
  {
    long long n1 = cube[1].s * cube[1].s * cube[1].s;
    std::vector<uint64_t> a1(8 * (size_t)n1, 0ull);
    int r = r0 % 3;
    for (int i = 0; i < 18; i++) {
      // sd_disp on the host: axis j of frame r is (r + j) mod 3; slot i = 9 e + 3 (d_a + 1) + (d_b + 1), d_c = e ? 1 : -1
      int e = i / 9, rem = i % 9, dl[3] = {rem / 3 - 1, rem % 3 - 1, e ? 1 : -1};
      long long d[3];
      for (int a = 0; a < 3; a++) d[a] = dl[(a - r + 3) % 3];
      long long k = cidx(cube[1], mult[1] * d[0], mult[1] * d[1], mult[1] * d[2]);
      for (int c = 0; c < 8; c++) a1[8 * k + c] = ktab[(((t * 3 + r) * 18) + i) * 8 + c];
    }
    CK(cudaMemcpy(buf[0], a1.data(), 64 * (size_t)n1, cudaMemcpyHostToDevice));
  }
  FILE *fd = fopen((out + "/digests.txt").c_str(), "w");
  std::vector<uint8_t> host(64 * (size_t)maxn);
  auto digest = [&](int f) {
    long long n = cube[f].s * cube[f].s * cube[f].s;
    CK(cudaMemcpy(host.data(), buf[(f - 1) % 2], 64 * (size_t)n, cudaMemcpyDeviceToHost));
    fprintf(fd, "%d %016llx\n", f, (unsigned long long)fnv_bytes(host.data(), 64 * (size_t)n));
  };
  digest(1);
  for (int f = 2; f <= F; f++) {
    long long n = cube[f].s * cube[f].s * cube[f].s;
    uint32_t r = (uint32_t)((r0 + f - 1) % 3);
    for (int L = 0; L < launches; L++) {
      long long lo = n * L / launches, hi = n * (L + 1) / launches, m = hi - lo;
      if (m <= 0) continue;
      long long g = cap_grid(m, block, grid, max_slots);
#ifdef PLANT_XWP5
      const double *prevb = buf[(f - 1) % 2]; // plant XW-P5: the next buffer read in place of the previous one
#else
      const double *prevb = buf[(f - 2) % 2];
#endif
      step_launch<<<(unsigned)g, block>>>(lo, m, slots, prevb, cube[f - 1], buf[(f - 1) % 2], cube[f], (uint32_t)t, r, mult[f], dflags);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    digest(f);
  }
  fclose(fd);
  {
    long long n = cube[F].s * cube[F].s * cube[F].s, top = n < (1ll << 20) ? n : (1ll << 20);
    FILE *ft = fopen((out + "/top.bin").c_str(), "wb");
    CK(cudaMemcpy(host.data(), buf[(F - 1) % 2], 64 * (size_t)top, cudaMemcpyDeviceToHost));
    fwrite(host.data(), 64, (size_t)top, ft); fclose(ft);
  }
  // the moments' block trees
  char kw[8]; int mi = 0;
  while (fscanf(fs, "%7s", kw) == 1) {
    int f, b; long long lo, n, reach; unsigned long long yb, lb;
    if (strcmp(kw, "mom") != 0 || fscanf(fs, "%d %d %lld %lld %llx %llx %lld", &f, &b, &lo, &n, &yb, &lb, &reach) != 7) return 2;
    if (f < F - 1 || f > F || f < 1 || b < 0 || b > 10) { fprintf(stderr, "sxdw: mom refused\n"); return 4; }
    double ydiv, l; memcpy(&ydiv, &yb, 8); memcpy(&l, &lb, 8);
    long long nblk = (n + (1ll << b) - 1) >> b;
    double *dout; uint32_t *bfl;
    CK(cudaMalloc(&dout, 48 * (size_t)nblk)); CK(cudaMalloc(&bfl, 4 * (size_t)nblk));
    for (int L = 0; L < launches; L++) {
      long long bl = nblk * L / launches, bh = nblk * (L + 1) / launches, m = bh - bl;
      if (m <= 0) continue;
      long long g = cap_grid(m, block, grid, max_slots);
      mom_launch<<<(unsigned)g, block>>>(bl, m, slots, buf[(f - 1) % 2], cube[f], lo, n, b, ydiv, l, reach, dout, bfl);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    std::vector<double> ho(6 * (size_t)nblk); std::vector<uint32_t> hf((size_t)nblk);
    CK(cudaMemcpy(ho.data(), dout, 48 * (size_t)nblk, cudaMemcpyDeviceToHost));
    CK(cudaMemcpy(hf.data(), bfl, 4 * (size_t)nblk, cudaMemcpyDeviceToHost));
    FILE *fm = fopen((out + "/mom_" + std::to_string(mi++) + ".bin").c_str(), "wb");
    for (long long i = 0; i < nblk; i++) { fwrite(&ho[6 * i], 8, 6, fm); uint64_t fl = hf[i]; fwrite(&fl, 8, 1, fm); }
    fclose(fm);
    cudaFree(dout); cudaFree(bfl);
  }
  uint32_t hfl; CK(cudaMemcpy(&hfl, dflags, 4, cudaMemcpyDeviceToHost));
  FILE *ff = fopen((out + "/flags.txt").c_str(), "w"); fprintf(ff, "step guard flags %u\n", hfl); fclose(ff);
  cudaFree(buf[0]); cudaFree(buf[1]); cudaFree(slots); cudaFree(dflags);
  return 0;
}
