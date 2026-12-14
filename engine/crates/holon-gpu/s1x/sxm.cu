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
#include <chrono>
#include <cuda_runtime.h>
#include "sxm_leaves.cuh"

#define NI 16
#define NO 48
#define RW 17
#define RIN r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[13], r[14], r[15], r[16], (uint32_t)lams_n
#define S32(s) s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9], s[10], s[11], s[12], s[13], s[14], s[15], \
  s[16], s[17], s[18], s[19], s[20], s[21], s[22], s[23], s[24], s[25], s[26], s[27], s[28], s[29], s[30], s[31]
#define P32(s) &s[0], &s[1], &s[2], &s[3], &s[4], &s[5], &s[6], &s[7], &s[8], &s[9], &s[10], &s[11], &s[12], &s[13], &s[14], &s[15], \
  &s[16], &s[17], &s[18], &s[19], &s[20], &s[21], &s[22], &s[23], &s[24], &s[25], &s[26], &s[27], &s[28], &s[29], &s[30], &s[31]
#define PO(n) PO_##n
#define PO_1 &o[0]
#define PO_3 &o[0], &o[1], &o[2]
#define PO_6 PO_3, &o[3], &o[4], &o[5]
#define PO_12 PO_6, &o[6], &o[7], &o[8], &o[9], &o[10], &o[11]
#define PO_16 PO_12, &o[12], &o[13], &o[14], &o[15]
#define PO_30 PO_16, &o[16], &o[17], &o[18], &o[19], &o[20], &o[21], &o[22], &o[23], &o[24], &o[25], &o[26], &o[27], &o[28], &o[29]

// The record loop: the kernel's $sxm_rec, without the memory: every output +0, the function's leaf, O47 from `refused`; a thread
// flag (a guarded truncation or `unreachable` in a leaf) refuses the record as section 2 refuses it.
// one record; the two kernels below differ only in their launch bounds (the registers the compiler may use), never in an operation
__device__ __forceinline__ void sxm_one(long long idx, const double *rec, const double *lams, int lams_n, double *out, int maxcnt) {
  {
    const double *r = rec + RW * idx;
    double o[NO];
    for (int j = 0; j < NO; j++) o[j] = 0.0;
    uint32_t fl = 0u, ref = 1u;
    int fn = (int)r[0];
    switch (fn) {
      case 1: sx_sxm_r1(fl, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[13], r[14], r[15], r[16],
                        (uint32_t)lams_n, &o[0], &o[1], &o[2], &o[3], &o[4], &ref); break;
      case 2: sx_sxm_r2(fl, r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12], r[13], r[14], r[15], r[16],
                        (uint32_t)lams_n, &o[0], &o[1], &o[2], &o[3], &o[4], &ref); break;
      case 3: sx_sxm_r3(fl, RIN, PO(16), &ref); break;
      case 4: sx_sxm_r4(fl, RIN, PO(30), &ref); break;
      case 5: sx_sxm_r5(fl, RIN, PO(3), &ref); break;
      case 6: sx_sxm_r6(fl, RIN, PO(3), &ref); break;
      case 7: sx_sxm_r7(fl, RIN, PO(6), &ref); break;
      case 9: sx_sxm_r9(fl, RIN, PO(12), &ref); break;
      case 11: sx_sxm_r11(fl, RIN, PO(1), &ref); break;
      case 12: sx_sxm_r12(fl, RIN, PO(1), &ref); break;
      case 13: sx_sxm_r13(fl, RIN, PO(3), &ref); break;
      case 8: {
        // init, the beats over LAMS[off .. off + cnt), the end: as the kernel's record loop
        uint32_t a = 0u, off = 0u, cnt = 0u, x = 0u; double k0, k1, k2, w0, w1, w2, d0 = 0.0, d1 = 0.0, d2 = 0.0;
        sx_sxm_r8_init(fl, RIN, &ref, &k0, &k1, &k2, &a, &off, &cnt, &w0, &w1, &w2);
        for (int t = 0; t < (int)cnt; t++) {
          double l = lams[off + t];
          sx_sx_adia_beat(fl, k0, k1, k2, a, l, w0, w1, w2, d0, d1, d2, &d0, &d1, &d2, &x);
          ref |= x;
        }
        o[0] = d0; o[1] = d1; o[2] = d2;
        break;
      }
      case 10: {
        uint32_t a = 0u, off = 0u, cnt = 0u, x = 0u; double k0, k1, k2, le, h0, h1, h2, h3;
        double s[32], nx[32];
        sx_sxm_r10_init(fl, RIN, &ref, &k0, &k1, &k2, &a, &off, &cnt, &le, &h0, &h1, &h2, &h3);
#ifdef PLANT_XP25
        // plant XP25: every record of the launch runs the launch's largest beat count
        cnt = (uint32_t)(maxcnt < 4096 - (int)off ? maxcnt : 4096 - (int)off);
#else
        (void)maxcnt;
#endif
        for (int j = 0; j < 32; j++) s[j] = 0.0;
        s[0] = 1.0; s[6] = 1.0; // U = M2_ID; dU = 0
        for (int t = 0; t < (int)cnt; t++) {
          double l = lams[off + t];
          sx_sx_run_beat(fl, k0, k1, k2, a, l, S32(s), P32(nx), &x); // returns dU[0], dU[1], dU[2], U
          for (int j = 0; j < 8; j++) s[j] = nx[24 + j];
          for (int j = 0; j < 24; j++) s[8 + j] = nx[j];
          ref |= x;
        }
        sx_sx_run_end(fl, k0, k1, k2, a, le, h0, h1, h2, h3, S32(s), &o[0], &o[1], &o[2], &o[3], &x);
        ref |= x;
        break;
      }
#ifdef SXM_AMEND2
      case 20: sx_sxm_r20(fl, RIN, PO(3), &ref); break;
      case 21: sx_sxm_r21(fl, RIN, PO(3), &ref); break;
#ifdef SXM_A22
      case 22: {
        uint32_t a = 0u, off = 0u, cnt = 0u, x = 0u; double k0, k1, k2, le, h0, h1, h2, h3;
        sx_sxm_r22_init(fl, RIN, &ref, &k0, &k1, &k2, &a, &off, &cnt, &le, &h0, &h1, &h2, &h3);
        for (int t = 0; t < (int)cnt; t++) {
          double l = lams[off + t];
          sx_sx_train_beat(fl, k0, k1, k2, a, l, h0, h1, h2, h3, &h0, &h1, &h2, &h3, &x);
          ref |= x;
        }
        sx_sx_train_end(fl, k0, k1, k2, a, le, h0, h1, h2, h3, &o[0], &o[1], &o[2], &o[3], &x);
        ref |= x;
        break;
      }
#endif
#endif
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
// blocks of up to 1,024 threads (XG6's shapes)
__global__ void __launch_bounds__(1024) sxm_launch(long long base, long long n, const double *rec, const double *lams, int lams_n, double *out, int maxcnt) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) sxm_one(base + t, rec, lams, lams_n, out, maxcnt);
}
// the production launch: blocks of at most 128 threads, so a thread may hold more registers
__global__ void __launch_bounds__(128) sxm_launch128(long long base, long long n, const double *rec, const double *lams, int lams_n, double *out, int maxcnt) {
  long long stride = (long long)gridDim.x * blockDim.x;
  for (long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x; t < n; t += stride) sxm_one(base + t, rec, lams, lams_n, out, maxcnt);
}

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "cuda: %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static int bench(int argc, char **argv);
int main(int argc, char **argv) {
  if (argc > 1 && !strcmp(argv[1], "bench")) return bench(argc, argv);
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
      int maxcnt = 0; // the launch's largest LAMS count (read only by plant XP25)
      for (long long i = lo; i < hi; i++) if ((int)rec[RW * i] == 10 && rec[RW * i + 10] > maxcnt) maxcnt = (int)rec[RW * i + 10];
      if (block <= 128) sxm_launch128<<<(unsigned)g, block>>>(lo, m, drec, dl, lams_n, dout, maxcnt);
      else sxm_launch<<<(unsigned)g, block>>>(lo, m, drec, dl, lams_n, dout, maxcnt);
      CK(cudaGetLastError());
    }
    CK(cudaDeviceSynchronize());
    CK(cudaMemcpy(out.data(), dout, 8 * NO * n, cudaMemcpyDeviceToHost));
    fwrite(out.data(), 8, NO * n, o);
  }
  fclose(o);
  return 0;
}

// XG5, the device's side: `sxm bench <workload.txt> <fn 10|11> <records> <min_seconds> <block> [dump.bin]`. The workload file is
// xg5_instr's: the schedule on line 1, then one momentum a line (hex bits). Records (fn 10: k, r = 1, a = 2, lam_start = lam_end =
// lam[0], LAMS = the schedule; fn 11: eps 0.03, tau 64) are formed on the host once; each pass is timed end to end: records up, the
// launch, outputs down, as bits on the host. Passes repeat until min_seconds. Prints beats a second and the split of the time.
static int bench(int argc, char **argv) {
  if (argc < 7) { fprintf(stderr, "usage: sxm bench workload fn records min_seconds block [dump]\n"); return 2; }
  FILE *f = fopen(argv[2], "r"); if (!f) return 2;
  int fn = atoi(argv[3]); long long n = atoll(argv[4]); double mins = atof(argv[5]); int block = atoi(argv[6]);
  std::vector<double> lams(4096, 0.0), mom; char line[1 << 16];
  int lams_n = 0;
  if (fgets(line, sizeof line, f)) { char *p = line; unsigned long long b; int c; while (sscanf(p, "%llx%n", &b, &c) == 1) { double d; memcpy(&d, &b, 8); lams[lams_n++] = d; p += c; } }
  while (fgets(line, sizeof line, f)) { unsigned long long a, b, c; if (sscanf(line, "%llx %llx %llx", &a, &b, &c) == 3) { double x[3]; memcpy(&x[0], &a, 8); memcpy(&x[1], &b, 8); memcpy(&x[2], &c, 8); mom.insert(mom.end(), x, x + 3); } }
  fclose(f);
  long long nm = (long long)mom.size() / 3;
  std::vector<double> rec(RW * n, 0.0), out(NO * n);
  for (long long i = 0; i < n; i++) {
    double *r = &rec[RW * i]; long long m = i % nm;
    r[0] = fn; r[1] = mom[3 * m]; r[2] = mom[3 * m + 1]; r[3] = mom[3 * m + 2]; r[4] = 1.0; r[5] = 2.0;
    if (fn == 10) { r[7] = lams[0]; r[8] = lams[0]; r[9] = 0.0; r[10] = (double)lams_n; }
    else { r[6] = 0.03; r[7] = 64.0; }
  }
  double beats_per = fn == 10 ? lams_n : 64;
  double *drec, *dl, *dout;
  CK(cudaMalloc(&drec, 8 * RW * n)); CK(cudaMalloc(&dl, 8 * 4096)); CK(cudaMalloc(&dout, 8 * NO * n));
  CK(cudaMemcpy(dl, lams.data(), 8 * 4096, cudaMemcpyHostToDevice));
  cudaEvent_t e0, e1, e2, e3; cudaEventCreate(&e0); cudaEventCreate(&e1); cudaEventCreate(&e2); cudaEventCreate(&e3);
  float tu = 0, tk = 0, td = 0;
  auto t0 = std::chrono::steady_clock::now(); long long passes = 0; double secs = 0;
  do {
    cudaEventRecord(e0);
    CK(cudaMemcpy(drec, rec.data(), 8 * RW * n, cudaMemcpyHostToDevice));
    cudaEventRecord(e1);
    long long g = (n + block - 1) / block;
    if (block <= 128) sxm_launch128<<<(unsigned)g, block>>>(0, n, drec, dl, lams_n, dout, 0);
    else sxm_launch<<<(unsigned)g, block>>>(0, n, drec, dl, lams_n, dout, 0);
    CK(cudaGetLastError());
    cudaEventRecord(e2);
    CK(cudaMemcpy(out.data(), dout, 8 * NO * n, cudaMemcpyDeviceToHost));
    cudaEventRecord(e3); cudaEventSynchronize(e3);
    float a, b, c; cudaEventElapsedTime(&a, e0, e1); cudaEventElapsedTime(&b, e1, e2); cudaEventElapsedTime(&c, e2, e3);
    tu += a; tk += b; td += c; passes++;
    secs = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
  } while (secs < mins);
  size_t fr, tot; cudaMemGetInfo(&fr, &tot);
  long long refused = 0; for (long long i = 0; i < n; i++) refused += out[NO * i + NO - 1] != 0.0;
  printf("XG5 device fn %d records %lld block %d passes %lld seconds %.3f beats_per_second %.6e split_ms up %.1f kernel %.1f down %.1f host %.1f device_mem_used_MiB %.0f refused %lld\n",
         fn, n, block, passes, secs, passes * n * beats_per / secs, tu, tk, td, secs * 1e3 - tu - tk - td, (tot - fr) / 1048576.0, refused);
  if (argc > 7) { FILE *o = fopen(argv[7], "wb"); fwrite(out.data(), 8, NO * n, o); fclose(o); }
  return 0;
}

