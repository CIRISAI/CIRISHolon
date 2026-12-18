// SPEC_S1X amendment 2, lane R on the device. Hand-written: only the iteration over blocks, the launch, and the host's writes and
// reads of the slots (the host writes SUBS, VEC and RHO before a call as the kernel's host does, and reads the pinned regions after).
// Every leaf is translated from the kernel by translate.mjs --slot into sxr_leaves.cuh. One thread owns a block's slot; the slots
// are slot_base + b * SLOT_BYTES (one slot of padding after the last). Channel A's read is three launches, in the fragment's order.
//
// usage: sxr calls <in.txt> <out.txt> <block> <grid|0> <launches>      section 6's scripts, split in segments, one block each
//        sxr x0 <nblk> <nops> <seed> <out.bin> <block> <grid|0> <launches>   gate XR0 (gate build only, -DSXR_X0)
//        sxr exp <in.bin> <out.bin> <block> <grid|0>                     gate XR0e: $a_exp at each argument
//        sxr div <in.bin> <out.bin> <block> <grid|0>                     gate XR0r (amendment 3; gate build only, -DSXR_DIV)
//        sxr bench <L> <nblk> <min_seconds> <block> <subs.txt>          XR5: one period of V-C, channel A, h = 2/512 (reported)
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <string>
#include <vector>
#include <chrono>
#include <cuda_runtime.h>
#include "sxr_leaves.cuh"

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %d\n", cudaGetErrorString(e_), __LINE__); exit(3); } } while (0)
static const uint32_t HEADR = 0x1FC0000u;
static const size_t SLOT = 0x110000;

enum { OP_SUBS, OP_BLOCK, OP_VEC, OP_PURE, OP_RHOSET, OP_WALK, OP_READ, OP_FID, OP_DERIV, OP_FIDOUT, OP_BRANCH,
       OP_PINRHO, OP_PINOUT, OP_PINBQ, OP_PINPHI, OP_PINVEC, OP_EXP, OP_SIN, OP_COS,
       // amendment 5: sxr_kread, one launch (i0 = sigma2, f[0] = c0, f[1] = s1); 20 and 21 are amendment 6's OP_AXIS and OP_PINAX
       OP_KREAD = 19,
       // amendment 6: sxr_axis, one launch phase (f[0..2] = n0, n1, n2); the host op pinax
       OP_AXIS = 20, OP_PINAX = 21,
       // the host's pins of stage k: the scratch (A, K0, K1) digested, RHO in full
       OP_PINSCR = 22, OP_PINRHOFULL = 23, OP_NONE = -1 };
struct Call { int op, i0, i1; double f[6]; };

// one call, launch 1 of a round; launches 2 and 3 carry channel A's read on (acc = launch 1 accepted it)
__global__ void __launch_bounds__(1024) sxr_launch(int phase, long long lo, long long n, uint8_t *slots, const Call *calls,
                                                   int *resi, double *resf, int *flag, int maxl) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) {
    long long b = lo + t;
    const Call c = calls[b];
    if (c.op == OP_NONE) continue;
    uint8_t *sl = slots + b * SLOT;
    uint32_t fl = 0u;
    if (phase == 1) {
      int ri = 0; double rf = 0.0;
      switch (c.op) {
        case OP_SUBS: ri = (int)sx_sxr_subs_s(fl, sl, HEADR, (uint32_t)c.i0); break;
        case OP_BLOCK: {
          int l = c.i0;
#ifdef PLANT_XRP16
          l = maxl; // plant XR-P16: every block of the launch takes the launch's largest L
#else
          (void)maxl;
#endif
          ri = (int)sx_sxr_block_s(fl, sl, HEADR, (uint32_t)l, c.f[0], c.f[1], c.f[2], (uint32_t)c.i1, c.f[3], c.f[4], c.f[5]);
          break;
        }
        case OP_PURE: ri = (int)sx_sxr_pure_s(fl, sl, HEADR); break;
        case OP_RHOSET: ri = (int)sx_sxr_rho_set_s(fl, sl, HEADR); break;
        case OP_WALK: ri = (int)sx_sxr_walk_s(fl, sl, HEADR); break;
        case OP_READ: ri = (int)sx_sxr_read_l1(fl, sl, HEADR, (uint32_t)c.i0, (uint32_t)c.i1, c.f[0]); break;
        case OP_FID: rf = sx_sxr_fid_s(fl, sl, HEADR); break;
        case OP_DERIV: ri = (int)sx_sxr_deriv_s(fl, sl, HEADR, (uint32_t)c.i0, (uint32_t)c.i1); break;
        case OP_FIDOUT: rf = sx_sxr_fid_out_s(fl, sl, HEADR); break;
        case OP_BRANCH: ri = (int)sx_sxr_branch_s(fl, sl, HEADR, (uint32_t)c.i0, (uint32_t)c.i1, c.f[0]); break;
        case OP_EXP: rf = sx_a_exp(fl, sl, c.f[0]); break;
        case OP_SIN: rf = SX_EXPORT_l1_sin(fl, sl, c.f[0]); break;
        case OP_COS: rf = SX_EXPORT_l1_cos(fl, sl, c.f[0]); break;
#ifdef SXR_KREAD
        case OP_KREAD: ri = (int)sx_sxr_kread_s(fl, sl, HEADR, (uint32_t)c.i0, c.f[0], c.f[1]); break;
#endif
#ifdef SXR_AXIS
#ifdef PLANT_XAP6D
        case OP_AXIS: ri = (int)sx_sxr_axis_s(fl, sl, HEADR, c.f[0], c.f[2], c.f[1]); break; // plant XA-P6d: n1 stored at 56, n2 at 48
#else
        case OP_AXIS: ri = (int)sx_sxr_axis_s(fl, sl, HEADR, c.f[0], c.f[1], c.f[2]); break;
#endif
#endif
        default: break; // host-side calls (VEC, pins) and SUBS's data: nothing on the device
      }
      resi[b] = ri; resf[b] = rf; flag[b] = (int)fl;
    } else if (c.op == OP_READ && c.i0 == 0 && resi[b] == 1 && flag[b] == 0) {
      if (phase == 2) sx_r_read_a2(fl, sl, HEADR, c.f[0]); else sx_r_read_a3(fl, sl, HEADR, c.f[0]);
      flag[b] |= (int)fl;
    }
  }
}

static uint64_t fnv(const uint64_t *w, size_t n) {
  uint64_t h = 0xcbf29ce484222325ull;
  for (size_t i = 0; i < n; i++) {
    uint64_t b = w[i];
    if ((b & 0x7ff0000000000000ull) == 0x7ff0000000000000ull && (b & 0xfffffffffffffull)) b = 0x7ff8000000000000ull;
    for (int k = 0; k < 8; k++) { h ^= b & 0xff; h *= 0x100000001b3ull; b >>= 8; }
  }
  return h;
}
static uint64_t canon(uint64_t b) { return ((b & 0x7ff0000000000000ull) == 0x7ff0000000000000ull && (b & 0xfffffffffffffull)) ? 0x7ff8000000000000ull : b; }
static std::string hx(uint64_t x) { char s[24]; snprintf(s, sizeof s, "%llx", (unsigned long long)x); return s; }
static uint64_t bitsOf(double d) { uint64_t u; memcpy(&u, &d, 8); return u; }

struct SCall { int op, i0, i1; std::vector<uint64_t> f; };

static int calls_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  FILE *fi = fopen(argv[2], "r"); if (!fi) return 2;
  int block = atoi(argv[4]); long long grid = atoll(argv[5]); int launches = atoi(argv[6]);
  int nseg; if (fscanf(fi, "%d", &nseg) != 1) return 2;
  std::vector<std::vector<SCall>> seg(nseg);
  size_t rounds = 0;
  for (int s = 0; s < nseg; s++) {
    int nc; if (fscanf(fi, "%d", &nc) != 1) return 2;
    seg[s].resize(nc);
    for (int j = 0; j < nc; j++) {
      SCall &c = seg[s][j]; int nf;
      if (fscanf(fi, "%d %d %d %d", &c.op, &c.i0, &c.i1, &nf) != 4) return 2;
      c.f.resize(nf);
      for (int k = 0; k < nf; k++) { unsigned long long u; if (fscanf(fi, "%llx", &u) != 1) return 2; c.f[k] = u; }
    }
    if ((size_t)nc > rounds) rounds = nc;
  }
  fclose(fi);
  uint8_t *dslots; Call *dcalls; int *dri, *dfl; double *drf;
  CK(cudaMalloc(&dslots, SLOT * (nseg + 1))); CK(cudaMemset(dslots, 0, SLOT * (nseg + 1)));
  CK(cudaMalloc(&dcalls, sizeof(Call) * nseg)); CK(cudaMalloc(&dri, 4 * nseg)); CK(cudaMalloc(&drf, 8 * nseg)); CK(cudaMalloc(&dfl, 4 * nseg));
  std::vector<Call> hc(nseg); std::vector<int> hri(nseg), hfl(nseg); std::vector<double> hrf(nseg);
  std::vector<std::vector<std::string>> out(nseg);
  std::vector<uint8_t> hdr(64);
  auto H32 = [&](int s, int off) { int32_t v; CK(cudaMemcpy(&v, dslots + s * SLOT + off, 4, cudaMemcpyDeviceToHost)); return v; };
  auto W = [&](int s, int off, size_t nw) { std::vector<uint64_t> w(nw); if (nw) CK(cudaMemcpy(w.data(), dslots + s * SLOT + off, 8 * nw, cudaMemcpyDeviceToHost)); return w; };
  for (size_t r = 0; r < rounds; r++) {
    // the host's side of the round: SUBS's data, VEC, RHO
    for (int s = 0; s < nseg; s++) {
      hc[s].op = OP_NONE;
      if (r >= seg[s].size()) continue;
      const SCall &c = seg[s][r];
      Call d; d.op = c.op; d.i0 = c.i0; d.i1 = c.i1; for (int k = 0; k < 6; k++) { uint64_t u = k < (int)c.f.size() ? c.f[k] : 0; memcpy(&d.f[k], &u, 8); }
      int n = H32(s, 16);
      if (c.op == OP_SUBS) { size_t m = c.f.size() < 90 ? c.f.size() : 90; CK(cudaMemcpy(dslots + s * SLOT + 0x100, c.f.data(), 8 * m, cudaMemcpyHostToDevice)); }
      if (c.op == OP_VEC && c.f.size() == (size_t)(2 * n)) CK(cudaMemcpy(dslots + s * SLOT + 0x3000, c.f.data(), 8 * c.f.size(), cudaMemcpyHostToDevice));
      if (c.op == OP_RHOSET && H32(s, 28) != 0 && c.f.size() == (size_t)(2 * n * n)) CK(cudaMemcpy(dslots + s * SLOT + 0x10000, c.f.data(), 8 * c.f.size(), cudaMemcpyHostToDevice));
      hc[s] = d;
    }
    CK(cudaMemcpy(dcalls, hc.data(), sizeof(Call) * nseg, cudaMemcpyHostToDevice));
    for (int ph = 1; ph <= 3; ph++)
      for (int L = 0; L < launches; L++) {
        long long lo = (long long)nseg * L / launches, hi = (long long)nseg * (L + 1) / launches, m = hi - lo;
        if (m <= 0) continue;
        int maxl = 0; for (long long b = lo; b < hi; b++) if (hc[b].op == OP_BLOCK && hc[b].i0 > maxl && hc[b].i0 <= 32) maxl = hc[b].i0;
        long long g = grid == 0 ? (m + block - 1) / block : grid;
        sxr_launch<<<(unsigned)g, block>>>(ph, lo, m, dslots, dcalls, dri, drf, dfl, maxl);
        CK(cudaGetLastError());
      }
    CK(cudaDeviceSynchronize());
    CK(cudaMemcpy(hri.data(), dri, 4 * nseg, cudaMemcpyDeviceToHost)); CK(cudaMemcpy(hrf.data(), drf, 8 * nseg, cudaMemcpyDeviceToHost));
    CK(cudaMemcpy(hfl.data(), dfl, 4 * nseg, cudaMemcpyDeviceToHost));
    for (int s = 0; s < nseg; s++) {
      if (r >= seg[s].size()) continue;
      const SCall &c = seg[s][r];
      int n = H32(s, 16), nq = H32(s, 12);
      std::string res;
      switch (c.op) {
        case OP_VEC: res = "1"; break;
        case OP_FID: case OP_FIDOUT: case OP_EXP: case OP_SIN: case OP_COS: res = hx(bitsOf(hrf[s])); break;
        case OP_PINRHO: { auto w = W(s, 0x10000, 2 * (size_t)n * n); res = hx(fnv(w.data(), w.size())); break; }
        case OP_PINOUT: { auto w = W(s, 0x50000, 2 * (size_t)n * n); res = hx(fnv(w.data(), w.size())); break; }
        case OP_PINBQ: { if (H32(s, 28)) { auto w = W(s, 0x1000, 8 * (size_t)nq); res = hx(fnv(w.data(), w.size())); } else res = "0"; break; }
        case OP_PINPHI: { auto w = W(s, 0x2000, 2 * (size_t)nq); for (size_t i = 0; i < w.size(); i++) { if (i) res += " "; res += hx(w[i]); } break; }
        case OP_PINVEC: { auto w = W(s, 0x3000, 2 * (size_t)n); for (size_t i = 0; i < w.size(); i++) { if (i) res += " "; res += hx(canon(w[i])); } break; }
        case OP_PINSCR: { size_t m = 2 * (size_t)n * n; auto a = W(s, 0x90000, m), k0 = W(s, 0xA0000, m), k1 = W(s, 0xB0000, m);
          a.insert(a.end(), k0.begin(), k0.end()); a.insert(a.end(), k1.begin(), k1.end()); res = hx(fnv(a.data(), a.size())); break; }
        case OP_PINAX: { if (H32(s, 28)) { auto w = W(s, 40, 3); char b[64]; snprintf(b, sizeof b, "%016llx %016llx %016llx", (unsigned long long)w[0], (unsigned long long)w[1], (unsigned long long)w[2]); res = b; } else res = "0"; break; }
        case OP_PINRHOFULL: { auto w = W(s, 0x10000, 2 * (size_t)n * n); for (size_t i = 0; i < w.size(); i++) { if (i) res += " "; res += hx(canon(w[i])); } break; }
        default: res = std::to_string(hri[s]); break;
      }
      bool dev = !(c.op == OP_VEC || (c.op >= OP_PINRHO && c.op <= OP_PINVEC) || c.op == OP_PINSCR || c.op == OP_PINRHOFULL || c.op == OP_PINAX);
      if (dev && hfl[s]) res = "FLAG";
      out[s].push_back(res + "\t" + std::to_string(H32(s, 4)));
    }
  }
  FILE *fo = fopen(argv[3], "w"); if (!fo) return 2;
  for (int s = 0; s < nseg; s++) for (auto &l : out[s]) fprintf(fo, "%d\t%s\n", s, l.c_str());
  fclose(fo);
  return 0;
}

// ---- XR0e: $a_exp at each argument
__global__ void __launch_bounds__(1024) sxr_exp(long long n, const double *x, double *y, int *fl) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long i = (long long)blockIdx.x * blockDim.x + threadIdx.x; i < n; i += stride) {
    uint32_t f = 0u; y[i] = sx_a_exp(f, nullptr, x[i]); fl[i] = (int)f;
  }
}
static int exp_mode(int argc, char **argv) {
  if (argc < 6) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  fseek(fi, 0, SEEK_END); long long n = ftell(fi) / 8; fseek(fi, 0, SEEK_SET);
  std::vector<double> x(n), y(n); std::vector<int> fl(n);
  if ((long long)fread(x.data(), 8, n, fi) != n) return 2; fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]);
  double *dx, *dy; int *df;
  CK(cudaMalloc(&dx, 8 * n)); CK(cudaMalloc(&dy, 8 * n)); CK(cudaMalloc(&df, 4 * n));
  CK(cudaMemcpy(dx, x.data(), 8 * n, cudaMemcpyHostToDevice));
  long long g = grid == 0 ? (n + block - 1) / block : grid;
  sxr_exp<<<(unsigned)g, block>>>(n, dx, dy, df); CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
  CK(cudaMemcpy(y.data(), dy, 8 * n, cudaMemcpyDeviceToHost)); CK(cudaMemcpy(fl.data(), df, 4 * n, cudaMemcpyDeviceToHost));
  for (long long i = 0; i < n; i++) if (fl[i]) { uint64_t u = 0xdeadull; memcpy(&y[i], &u, 8); }
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2; fwrite(y.data(), 8, n, fo); fclose(fo);
  return 0;
}

#ifdef SXR_X0
// ---- XR0: the slot row's own bits. The slots and the operations are drawn by splitmix64, the same in gate_s1x/xr0.mjs.
__host__ __device__ static inline uint64_t sm64(uint64_t x) {
  x += 0x9e3779b97f4a7c15ull; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ull; x = (x ^ (x >> 27)) * 0x94d049bb133111ebull; return x ^ (x >> 31);
}
__host__ __device__ static inline uint64_t slot_word(uint64_t seed, uint64_t b, uint64_t w) {
  uint64_t r = sm64(seed ^ (b << 40) ^ w);
  return (r & 0x800FFFFFFFFFFFFFull) | ((0x3f0ull + ((r >> 52) & 0x1f)) << 52); // finite, of moderate size
}
// operation t of block b: (op, e, v, iv, guard); the forms of section 5's row that lane R uses
#define X0_NOPS 37
__host__ __device__ static inline uint32_t x0_koff(uint32_t o) {
  if (o >= 2 && o <= 8) return 8 * (o - 1); if (o >= 9 && o <= 15) return 8 * (o - 8);
  if (o >= 18 && o <= 26) return 4 * (o - 17); if (o >= 27 && o <= 35) return 4 * (o - 26); return 0;
}
__host__ __device__ static inline uint32_t x0_w(uint32_t o) { return (o == 16 || o == 17 || (o >= 18 && o <= 35)) ? 4u : 8u; }
// the drawn address (final, offset included) of operation t, and whether it is a guard operation
__host__ __device__ static inline uint32_t x0_base(uint64_t seed, uint64_t b, uint64_t t, uint32_t *op, uint64_t *r2o, int *guard) {
  uint64_t r = sm64(seed ^ 0x5bd1e995ull ^ (b << 40) ^ t);
  uint32_t o = (uint32_t)(r % X0_NOPS), K = x0_koff(o), w = x0_w(o);
  uint64_t r2 = sm64(r);
  int g = ((r2 >> 7) % 64) == 0;
  uint32_t fin;
  if (g) {
    uint32_t k = (uint32_t)((r2 >> 20) % 3);
    fin = k == 0 ? (uint32_t)SLOT : k == 1 ? (uint32_t)SLOT + 8u * (uint32_t)((r2 >> 30) % 16) : (w == 8 ? 4u : 2u);
  } else {
    uint64_t span = (SLOT - K) / w;
    uint64_t q = (r2 >> 24) % (span + 2);
    fin = (uint32_t)(q == span ? 0 : q == span + 1 ? (span - 1) * w : q * w) + K; // the first and the last entries included
  }
  *op = o; *r2o = r2; *guard = g; return fin;
}
__host__ __device__ static inline void x0_gen(uint64_t seed, uint64_t b, uint64_t t, uint64_t nops, uint32_t *op, uint32_t *e, uint64_t *v, uint32_t *iv, int *guard) {
  uint64_t r2; int g; uint32_t o;
  uint32_t fin = x0_base(seed, b, t, &o, &r2, &g);
  uint32_t w = x0_w(o), K = x0_koff(o);
  if (!g && t >= nops / 2 && ((r2 >> 40) % 4) == 0) {
    // an entry the first launch may have stored: the address of operation t - nops / 2, aligned to this form
    uint32_t o2; uint64_t r22; int g2;
    uint32_t f2 = x0_base(seed, b, t - nops / 2, &o2, &r22, &g2);
    if (!g2) { fin = f2 & ~(w - 1u); if (fin < K) fin = K; if (fin + w > (uint32_t)SLOT) fin = (uint32_t)SLOT - w; }
  }
  *op = o; *e = fin - K; *v = slot_word(seed ^ 0x77ull, b, t); *iv = (uint32_t)(r2 >> 33); *guard = g;
}
__global__ void __launch_bounds__(1024) x0_fill(long long nblk, uint8_t *slots, uint64_t seed) {
  long long nw = nblk * (long long)(SLOT / 8); long long stride = (long long)gridDim.x * blockDim.x;
  for (long long i = (long long)blockIdx.x * blockDim.x + threadIdx.x; i < nw; i += stride)
    ((uint64_t *)slots)[i] = slot_word(seed, (uint64_t)(i / (SLOT / 8)), (uint64_t)(i % (SLOT / 8)));
}
__global__ void __launch_bounds__(1024) x0_launch(long long lo, long long n, uint8_t *slots, uint64_t seed, uint64_t nops, uint64_t t0, uint64_t t1, uint64_t *res, uint8_t *fls) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) {
    long long b = lo + t; uint8_t *sl = slots + b * SLOT;
    for (uint64_t k = t0; k < t1; k++) {
      uint32_t op, e, iv; uint64_t v; int g; x0_gen(seed, (uint64_t)b, k, nops, &op, &e, &v, &iv, &g);
      uint32_t fl = 0u; double dv; memcpy(&dv, &v, 8);
      double y = sx_x0_op(fl, sl, HEADR, op, e, dv, iv);
      uint64_t u; memcpy(&u, &y, 8); res[b * nops + k] = u; fls[b * nops + k] = (uint8_t)fl;
    }
  }
}
static int x0_mode(int argc, char **argv) {
  if (argc < 9) return 2;
  long long nblk = atoll(argv[2]); uint64_t nops = strtoull(argv[3], 0, 0), seed = strtoull(argv[4], 0, 0);
  int block = atoi(argv[6]); long long grid = atoll(argv[7]); int launches = atoi(argv[8]);
  uint8_t *ds, *dfl; uint64_t *dr;
  CK(cudaMalloc(&ds, SLOT * (nblk + 1))); CK(cudaMalloc(&dr, 8 * nblk * nops)); CK(cudaMalloc(&dfl, nblk * nops));
  x0_fill<<<4096, 256>>>(nblk + 1, ds, seed); CK(cudaGetLastError());
  // two launches over the operations (the second reads entries the first stored), each split over `launches` ranges of blocks
  for (int half = 0; half < 2; half++)
    for (int L = 0; L < launches; L++) {
      long long lo = nblk * L / launches, hi = nblk * (L + 1) / launches, m = hi - lo; if (m <= 0) continue;
      long long g = grid == 0 ? (m + block - 1) / block : grid;
      x0_launch<<<(unsigned)g, block>>>(lo, m, ds, seed, nops, half ? nops / 2 : 0, half ? nops : nops / 2, dr, dfl);
      CK(cudaGetLastError());
    }
  CK(cudaDeviceSynchronize());
  std::vector<uint64_t> r(nblk * nops); std::vector<uint8_t> fl(nblk * nops); std::vector<uint64_t> img(SLOT / 8);
  CK(cudaMemcpy(r.data(), dr, 8 * nblk * nops, cudaMemcpyDeviceToHost)); CK(cudaMemcpy(fl.data(), dfl, nblk * nops, cudaMemcpyDeviceToHost));
  FILE *fo = fopen(argv[5], "wb"); if (!fo) return 2;
  fwrite(r.data(), 8, r.size(), fo); fwrite(fl.data(), 1, fl.size(), fo);
  for (long long b = 0; b < nblk; b++) { CK(cudaMemcpy(img.data(), ds + b * SLOT, SLOT, cudaMemcpyDeviceToHost)); fwrite(img.data(), 8, img.size(), fo); }
  fclose(fo);
  return 0;
}
#endif

#ifdef SXR_DIV
// ---- XR0r (amendment 3): the leaf $xr_div at each (x, y, k)
__global__ void __launch_bounds__(1024) xr_div_launch(long long n, const uint64_t *in, uint64_t *out, int *fl) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long i = (long long)blockIdx.x * blockDim.x + threadIdx.x; i < n; i += stride) {
    double x, y; memcpy(&x, &in[3 * i], 8); memcpy(&y, &in[3 * i + 1], 8);
    uint32_t f = 0u; double r = sx_xr_div(f, nullptr, x, y, (uint32_t)in[3 * i + 2]);
    uint64_t u; memcpy(&u, &r, 8); out[i] = u; fl[i] = (int)f;
  }
}
static int div_mode(int argc, char **argv) {
  if (argc < 6) return 2;
  FILE *fi = fopen(argv[2], "rb"); if (!fi) return 2;
  fseek(fi, 0, SEEK_END); long long n = ftell(fi) / 24; fseek(fi, 0, SEEK_SET);
  std::vector<uint64_t> in(3 * n), out(n); std::vector<int> fl(n);
  if ((long long)fread(in.data(), 24, n, fi) != n) return 2; fclose(fi);
  int block = atoi(argv[4]); long long grid = atoll(argv[5]);
  uint64_t *din, *dout; int *df;
  CK(cudaMalloc(&din, 24 * n)); CK(cudaMalloc(&dout, 8 * n)); CK(cudaMalloc(&df, 4 * n));
  CK(cudaMemcpy(din, in.data(), 24 * n, cudaMemcpyHostToDevice));
  long long g = grid == 0 ? (n + block - 1) / block : grid;
  xr_div_launch<<<(unsigned)g, block>>>(n, din, dout, df); CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
  CK(cudaMemcpy(out.data(), dout, 8 * n, cudaMemcpyDeviceToHost)); CK(cudaMemcpy(fl.data(), df, 4 * n, cudaMemcpyDeviceToHost));
  for (long long i = 0; i < n; i++) if (fl[i]) out[i] = 0xdeadull;
  FILE *fo = fopen(argv[3], "wb"); if (!fo) return 2; fwrite(out.data(), 8, n, fo); fclose(fo);
  return 0;
}
#endif

// ---- XR5 (reported): the pinned workload. sxr bench <L> <nblk> <min_seconds> <block> <subs.txt>; subs.txt: nsubs, then 2 nsubs hex words
static uint64_t sm64h(uint64_t x) { x += 0x9e3779b97f4a7c15ull; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ull; x = (x ^ (x >> 27)) * 0x94d049bb133111ebull; return x ^ (x >> 31); }
static int bench_mode(int argc, char **argv) {
  if (argc < 7) return 2;
  int L = atoi(argv[2]); long long nblk = atoll(argv[3]); double mins = atof(argv[4]); int block = atoi(argv[5]);
  FILE *fs_ = fopen(argv[6], "r"); if (!fs_) return 2;
  int nsubs; if (fscanf(fs_, "%d", &nsubs) != 1) return 2;
  std::vector<uint64_t> sw(2 * nsubs); for (auto &w : sw) { unsigned long long u; if (fscanf(fs_, "%llx", &u) != 1) return 2; w = u; } fclose(fs_);
  size_t fr, tot; CK(cudaMemGetInfo(&fr, &tot));
  long long cap = (long long)((fr - (1ull << 30)) / SLOT);
  if (nblk > cap) { fprintf(stderr, "bench: %lld blocks over the in-flight cap %lld\n", nblk, cap); return 4; }
  uint8_t *ds; Call *dc; int *dri, *dfl; double *drf;
  CK(cudaMalloc(&ds, SLOT * nblk)); CK(cudaMemset(ds, 0, SLOT * nblk));
  CK(cudaMalloc(&dc, sizeof(Call) * nblk)); CK(cudaMalloc(&dri, 4 * nblk)); CK(cudaMalloc(&drf, 8 * nblk)); CK(cudaMalloc(&dfl, 4 * nblk));
  double one = 1.0;
  for (long long b = 0; b < nblk; b++) {
    CK(cudaMemcpy(ds + b * SLOT + 0x100, sw.data(), 8 * sw.size(), cudaMemcpyHostToDevice));
    CK(cudaMemcpy(ds + b * SLOT + 0x3000, &one, 8, cudaMemcpyHostToDevice));
  }
  std::vector<Call> hc(nblk);
  auto run = [&](int op, int phases) {
    CK(cudaMemcpy(dc, hc.data(), sizeof(Call) * nblk, cudaMemcpyHostToDevice));
    long long g = (nblk + block - 1) / block;
    for (int ph = 1; ph <= phases; ph++) { sxr_launch<<<(unsigned)g, block>>>(ph, 0, nblk, ds, dc, dri, drf, dfl, 0); CK(cudaGetLastError()); }
    (void)op;
  };
  auto set = [&](int op, int i0, int i1, std::vector<double> f, bool perk) {
    for (long long b = 0; b < nblk; b++) {
      Call c; c.op = op; c.i0 = i0; c.i1 = i1; for (int k = 0; k < 6; k++) c.f[k] = k < (int)f.size() ? f[k] : 0.0;
      if (perk) for (int j = 0; j < 3; j++) c.f[j] = (double)(sm64h(0x53582026ull ^ ((uint64_t)b << 8) ^ (uint64_t)j) >> 11) / (double)(1ull << 53) * 2.0 * 3.141592653589793;
      hc[b] = c;
    }
  };
  set(OP_SUBS, nsubs, 0, {}, false); run(OP_SUBS, 1);
  set(OP_BLOCK, L, 0, {0, 0, 0, 0.0, 0.0, 1.0}, true); run(OP_BLOCK, 1);
  set(OP_PURE, 0, 0, {}, false); run(OP_PURE, 1);
  CK(cudaDeviceSynchronize());
  int ref; CK(cudaMemcpy(&ref, ds + 4, 4, cudaMemcpyDeviceToHost));
  std::vector<Call> cr(nblk), cw(nblk), cf(nblk);
  set(OP_READ, 0, 0, {2.0 / 512.0}, false); cr = hc; set(OP_WALK, 0, 0, {}, false); cw = hc; set(OP_FID, 0, 0, {}, false); cf = hc;
  Call *dcr, *dcw, *dcf;
  CK(cudaMalloc(&dcr, sizeof(Call) * nblk)); CK(cudaMalloc(&dcw, sizeof(Call) * nblk)); CK(cudaMalloc(&dcf, sizeof(Call) * nblk));
  CK(cudaMemcpy(dcr, cr.data(), sizeof(Call) * nblk, cudaMemcpyHostToDevice)); CK(cudaMemcpy(dcw, cw.data(), sizeof(Call) * nblk, cudaMemcpyHostToDevice));
  CK(cudaMemcpy(dcf, cf.data(), sizeof(Call) * nblk, cudaMemcpyHostToDevice));
  long long g = (nblk + block - 1) / block;
  auto t0 = std::chrono::steady_clock::now(); long long passes = 0; double dt = 0;
  while (dt < mins) {
    for (int ph = 1; ph <= 3; ph++) sxr_launch<<<(unsigned)g, block>>>(ph, 0, nblk, ds, dcr, dri, drf, dfl, 0);
    sxr_launch<<<(unsigned)g, block>>>(1, 0, nblk, ds, dcw, dri, drf, dfl, 0);
    sxr_launch<<<(unsigned)g, block>>>(1, 0, nblk, ds, dcf, dri, drf, dfl, 0);
    CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    passes++; dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
  }
  std::vector<int> fl(nblk); CK(cudaMemcpy(fl.data(), dfl, 4 * nblk, cudaMemcpyDeviceToHost));
  long long nfl = 0; for (int x : fl) nfl += x != 0;
  printf("sxr_bench L %d blocks %lld block %d passes %lld seconds %.3f rate %.4e block-periods/s (setup refusals in block 0: %d; flagged blocks %lld; in-flight cap %lld)\n",
         L, nblk, block, passes, dt, (double)nblk * passes / dt, ref, nfl, cap);
  return 0;
}

int main(int argc, char **argv) {
  if (argc < 2) { fprintf(stderr, "usage: sxr calls|x0|exp ...\n"); return 2; }
  if (!strcmp(argv[1], "calls")) return calls_mode(argc, argv);
  if (!strcmp(argv[1], "exp")) return exp_mode(argc, argv);
  if (!strcmp(argv[1], "bench")) return bench_mode(argc, argv);
#ifdef SXR_X0
  if (!strcmp(argv[1], "x0")) return x0_mode(argc, argv);
#endif
#ifdef SXR_DIV
  if (!strcmp(argv[1], "div")) return div_mode(argc, argv);
#endif
  fprintf(stderr, "sxr: unknown mode %s\n", argv[1]); return 2;
}
