// l2gpu.cu -- SPEC_L2_AMEND1: the kernel on the GPU, bit for bit. Device glue and host driver.
// The device code that computes is build/l2dev.cuh, translated from kernel.wasm by translate.mjs; this file only places
// instances and moves bits:
//   kfold   one thread a direction: $b2_consts, $b2_dir, $b2_fold (l2_fold_dir's and $b2_dirsum's own calls)
//   kpoint  one thread a point (AMEND1 section 3): the point's l, weight and tag in $b2_dirsum's operation order, then
//           $b2_point, then the 8 weighted channels w v_k ($b2_acc's products)
//   ksum    one thread a direction: its points' channels added in the referee's radial order into tot, inn, shell
// The host combines directions in index order by Neumaier's rule (SPEC_L2 section 3, as l2run.mjs).
// Modes (binary job file in, binary out; the Node driver l2gpu.mjs writes and reads them):
//   sigma, point, fold, voldir (the exports, one thread an item), dirs (the production path at listed directions),
//   run (the production path over direction ranges, partials and Neumaier totals), tables (L2G4-GPU (v)).
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <chrono>
#include <algorithm>
#include <cuda_runtime.h>

#include "build/l2const.cuh"
#include "l2rt.cuh"
#include "build/l2dev.cuh"
#ifdef L2_NATIVE
#include "native.cuh"
#define L2_LAYOUT "native"
#else
#define L2_LAYOUT "port"
#endif
#ifdef L2_COUNT
#include "l2count.cuh"   // the traffic count: its own file, copied into a build only by L2GPU_COUNT=1 (it names a CUDA atomic, which L2G4-GPU (i) forbids in a production build)
#endif

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

#define V_L   0x1F18560u
#define B_RIN 0x1F13000u
#define B_EDW 0x1F17200u

// ---------------------------------------------------------------------------------------------------------------
// device glue

struct DirInfo { double n0, n1, n2, wo, rf; };

__global__ void kfold(int nd, const uint32_t *dimg, const int32_t *dd, const uint64_t *imgs, DirInfo *info, uint8_t *err) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= nd) return;
  Ctx c;
  l2_ctx_init(c, imgs + (size_t)dimg[j] * L2_IMG_WORDS, err + j);
  k_b2_consts(c);
  R_f64_f64_f64_f64 q = k_b2_dir(c, (uint32_t)dd[j]);
  double rf = k_b2_fold(c, q.r0, q.r1, q.r2);
  info[j] = DirInfo{q.r0, q.r1, q.r2, q.r3, rf};
}

// the point p of the chunk: direction j by search in dpt (dpt[j] = the job's first point of direction j)
__global__ void kpoint(long long pbase, long long npts, int nd, const long long *dpt, const uint32_t *dimg,
                       const uint64_t *imgs, const DirInfo *info, double *out, uint8_t *tag, uint8_t *err, long long cap) {
  long long t = (long long)blockIdx.x * blockDim.x + threadIdx.x;
  if (t >= npts) return;
  long long p = pbase + t;
  int lo = 0, hi = nd - 1;
  while (lo < hi) { int m = (lo + hi + 1) >> 1; if (dpt[m] <= p) lo = m; else hi = m - 1; }
  const int j = lo;
  const uint32_t i = (uint32_t)(p - dpt[j]);
  const DirInfo D = info[j];
  if (D.rf < 0.0) { tag[t] = 0xFF; return; }
  Ctx c;
  l2_ctx_init(c, imgs + (size_t)dimg[j] * L2_IMG_WORDS, err + t);
#ifdef PLANT_GP7
  c.gp7 = (t == 1234);
#endif
#ifndef L2_NATIVE
  k_b2_consts(c);
#endif
  // $b2_dirsum: inner points, then the wedge
  const uint32_t nin = l2_ld_i32(c, L2_H2 + 80u) * l2_ld_i32(c, L2_H2 + 60u);
  double r, w, l0, l1, l2; uint32_t tg;
  if (i < nin) {
    r = l2_ld_f64(c, B_RIN + 16u * i);
    w = l2_mul(D.wo, l2_ld_f64(c, B_RIN + 16u * i + 8u));
    tg = (uint32_t)(r < l2_ld_f64(c, L2_H2 + 128u));   // SPEC_L2_AMEND3: the tag threshold 8.0 rmin from the header
  } else {
    const uint32_t ngw = l2_ld_i32(c, L2_H2 + 76u);
    const uint32_t k = i - nin, pi = k / ngw, q = k % ngw;
    const double len = l2_sub(D.rf, l2_ld_f64(c, L2_H2 + 40u));
    const double a = l2_mul(l2_ld_f64(c, B_EDW + 8u * pi), len);
    const double b = l2_mul(l2_ld_f64(c, B_EDW + 8u * (pi + 1u)), len);
    const double x = l2_add(l2_mul(l2_mul(0.5, l2_add(k_b2_gx(c, ngw, q), 1.0)), l2_sub(b, a)), a);
    r = l2_sub(D.rf, x);
    w = l2_mul(l2_mul(l2_mul(l2_mul(l2_mul(D.wo, 0.5), l2_sub(b, a)), k_b2_gw(c, ngw, q)), r), r);
    tg = 2u;
  }
  l0 = l2_mul(r, D.n0); l1 = l2_mul(r, D.n1); l2 = l2_mul(r, D.n2);
#ifdef L2_NATIVE
  n_point(c, l0, l1, l2);
#else
  k_b2_vset(c, V_L, l0, l1, l2);
  k_b2_point(c);
#endif
  for (int k = 0; k < 8; k++) out[(size_t)k * cap + t] = l2_mul(w, l2_f64_of(c.H[32 + k]));
  tag[t] = (uint8_t)tg;
}

// one thread a direction: tot, inn, shell from zero, the points in the referee's order (SPEC_L2 section 3, $b2_acc)
__global__ void ksum(int j0, int j1, long long pbase, const long long *dpt, const DirInfo *info, const double *out,
                     const uint8_t *tag, long long cap, double *part, long long *count) {
  int j = j0 + blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= j1) return;
  double acc[24];
  for (int k = 0; k < 24; k++) acc[k] = 0.0;
  if (info[j].rf < 0.0) {
    for (int k = 0; k < 24; k++) part[(size_t)j * 24 + k] = acc[k];
    count[j] = -2; return;
  }
  const long long a = dpt[j] - pbase, b = dpt[j + 1] - pbase;
  for (long long p = a; p < b; p++) {
    const uint8_t tg = tag[p];
    for (int k = 0; k < 8; k++) {
      const double v = out[(size_t)k * cap + p];
      acc[k] = l2_add(acc[k], v);
      if (tg == 1) acc[8 + k] = l2_add(acc[8 + k], v);
      if (tg == 2) acc[16 + k] = l2_add(acc[16 + k], v);
    }
  }
  for (int k = 0; k < 24; k++) part[(size_t)j * 24 + k] = acc[k];
  count[j] = b - a;
}

#ifdef PLANT_GP3
#include "plants/gp3.cuh"
#endif
#ifdef PLANT_GP4
#include "plants/gp4.cuh"
#endif

// the exports, one thread an item (the scripts of SPEC_L2 section 8)
__global__ void ksigma(int n, const uint32_t *im, const double *arg, const uint64_t *imgs, double *res, uint8_t *err) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  Ctx c;
  l2_ctx_init(c, imgs + (size_t)im[j] * L2_IMG_WORDS, err + j);
  const double *a = arg + (size_t)j * 7;
#ifdef L2_NATIVE
  n_sigma(c, a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
#else
  k_export_l2_sigma(c, a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
#endif
  for (int k = 0; k < 8; k++) res[(size_t)j * 8 + k] = l2_f64_of(c.H[32 + k]);
}
__global__ void kpt(int n, const uint32_t *im, const double *arg, const uint64_t *imgs, double *res, uint8_t *err) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  Ctx c;
  l2_ctx_init(c, imgs + (size_t)im[j] * L2_IMG_WORDS, err + j);
  const double *a = arg + (size_t)j * 3;
#ifdef L2_NATIVE
  n_point(c, a[0], a[1], a[2]);
#else
  k_export_l2_point(c, a[0], a[1], a[2]);
#endif
  for (int k = 0; k < 10; k++) res[(size_t)j * 10 + k] = l2_f64_of(c.H[32 + k]);
#ifdef L2_COUNT
  l2_count(c);
#endif
}
__global__ void kfoldx(int n, const uint32_t *im, const int32_t *dd, const uint64_t *imgs, double *res, uint8_t *err, int vol) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  Ctx c;
  l2_ctx_init(c, imgs + (size_t)im[j] * L2_IMG_WORDS, err + j);
  res[j] = vol ? k_export_l2_vol_dir(c, (uint32_t)dd[j]) : k_export_l2_fold_dir(c, (uint32_t)dd[j]);
}
__global__ void ktrig(int n, const double *arg, double *res, uint8_t *err) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  Ctx c; c.errp = err + j;
  const double *a = arg + (size_t)j * 3;
  res[j] = a[0] == 0.0 ? k_b2_asin(c, a[1]) : k_b2_atan2(c, a[1], a[2]);
}
// SPEC_L2_AMEND3 section 3: the calibration pass, one thread a direction (the kernel's l2_cal_dir): CAL[8] and the count
__global__ void kcal(int n, const uint32_t *im, const int32_t *dd, const uint64_t *imgs, double *res, uint8_t *err) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  Ctx c;
  l2_ctx_init(c, imgs + (size_t)im[j] * L2_IMG_WORDS, err + j);
  const int32_t k = (int32_t)k_export_l2_cal_dir(c, (uint32_t)dd[j]);
  for (int q = 0; q < 8; q++) res[(size_t)j * 9 + q] = l2_f64_of(c.H[88 + q]);
  res[(size_t)j * 9 + 8] = (double)k;
}
__global__ void ktables(uint64_t *o) {
  int j = threadIdx.x;
  for (int q = j; q < L2_GL_WORDS; q += blockDim.x) o[q] = L2_GL[q];
  for (int k = j; k < L2_EXP4_WORDS; k += blockDim.x) o[L2_GL_WORDS + k] = L2_EXP4[k];
}

// ---------------------------------------------------------------------------------------------------------------
// host

static std::vector<uint8_t> slurp(const char *f) {
  FILE *fp = fopen(f, "rb"); if (!fp) { perror(f); exit(2); }
  std::vector<uint8_t> v; uint8_t b[1 << 16]; size_t n;
  while ((n = fread(b, 1, sizeof b, fp)) > 0) v.insert(v.end(), b, b + n);
  fclose(fp); return v;
}
static void spit(const char *f, const void *p, size_t n) {
  FILE *fp = fopen(f, "wb"); if (!fp) { perror(f); exit(2); }
  fwrite(p, 1, n, fp); fclose(fp);
}
struct Rd { const uint8_t *p; size_t o = 0; template <class T> T get() { T x; memcpy(&x, p + o, sizeof x); o += sizeof x; return x; } };
static double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }

static int ERRS = 0; // instances with the error flag set, over every launch
static void read_flags(const uint8_t *d, size_t n) {
  if (!n) return;
  std::vector<uint8_t> h(n);
  CK(cudaMemcpy(h.data(), d, n, cudaMemcpyDeviceToHost));
  for (size_t i = 0; i < n; i++) if (h[i]) { if (ERRS < 5) fprintf(stderr, "error flag %d at instance %zu\n", h[i], i); ERRS++; }
}

struct Opt { int bs = 128; char shape = 'B'; long long chunk = 0; int shards = 1; long long budget = 4000000000LL; int nradA = 0; };

// the production path over a list of directions (img, d): partials (24 per direction) and counts, in list order
static void run_dirs(const std::vector<uint32_t> &dimg, const std::vector<int32_t> &dd, const uint64_t *imgs_d,
                     const std::vector<uint32_t> &nrad_of_img, const Opt &o, std::vector<double> &part, std::vector<long long> &cnt,
                     double *t_fold, double *t_pts) {
  const int nd = (int)dd.size();
  part.assign((size_t)nd * 24, 0.0); cnt.assign(nd, 0);
  std::vector<long long> dpt(nd + 1, 0);
  for (int j = 0; j < nd; j++) dpt[j + 1] = dpt[j] + nrad_of_img[dimg[j]];
  uint32_t *d_img; int32_t *d_d; long long *d_dpt; DirInfo *d_info; uint8_t *d_ferr; double *d_part; long long *d_cnt;
  CK(cudaMalloc(&d_img, nd * 4)); CK(cudaMalloc(&d_d, nd * 4)); CK(cudaMalloc(&d_dpt, (nd + 1) * 8));
  CK(cudaMalloc(&d_info, nd * sizeof(DirInfo))); CK(cudaMalloc(&d_ferr, nd)); CK(cudaMemset(d_ferr, 0, nd));
  CK(cudaMalloc(&d_part, (size_t)nd * 24 * 8)); CK(cudaMalloc(&d_cnt, nd * 8));
  CK(cudaMemcpy(d_img, dimg.data(), nd * 4, cudaMemcpyHostToDevice));
  CK(cudaMemcpy(d_d, dd.data(), nd * 4, cudaMemcpyHostToDevice));
  CK(cudaMemcpy(d_dpt, dpt.data(), (nd + 1) * 8, cudaMemcpyHostToDevice));
  double t0 = now();
  kfold<<<(nd + o.bs - 1) / o.bs, o.bs>>>(nd, d_img, d_d, imgs_d, d_info, d_ferr);
  CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
  read_flags(d_ferr, nd);
  double t1 = now();
  // chunks of whole directions: at most o.chunk directions, and at most the budget's points
  long long maxpts = o.budget / 73;
  std::vector<std::pair<int, int>> chunks;
  for (int j = 0; j < nd;) {
    int k = j;
    while (k < nd && (o.chunk == 0 || k - j < o.chunk) && dpt[k + 1] - dpt[j] <= maxpts) k++;
    if (k == j) { fprintf(stderr, "a direction exceeds the budget\n"); exit(4); }
    chunks.push_back({j, k}); j = k;
  }
  long long cap = 0;
  for (auto &ch : chunks) { const long long w = dpt[ch.second] - dpt[ch.first]; if (w > cap) cap = w; }
  double *d_out; uint8_t *d_tag, *d_perr;
  CK(cudaMalloc(&d_out, (size_t)cap * 8 * 8)); CK(cudaMalloc(&d_tag, cap)); CK(cudaMalloc(&d_perr, cap));
  for (auto &ch : chunks) {
    const long long pb = dpt[ch.first], np = dpt[ch.second] - pb;
    CK(cudaMemset(d_perr, 0, np));
    if (o.shape == 'A') {
      // one direction a block (uniform nrad)
      kpoint<<<ch.second - ch.first, o.nradA>>>(pb, np, nd, d_dpt, d_img, imgs_d, d_info, d_out, d_tag, d_perr, cap);
    } else {
      kpoint<<<(unsigned)((np + o.bs - 1) / o.bs), o.bs>>>(pb, np, nd, d_dpt, d_img, imgs_d, d_info, d_out, d_tag, d_perr, cap);
    }
    CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    read_flags(d_perr, np);
    const int n = ch.second - ch.first;
#ifdef PLANT_GP3
    ksum_gp3<<<(n * 32 + 127) / 128, 128>>>(ch.first, ch.second, pb, d_dpt, d_info, d_out, d_tag, cap, d_part, d_cnt, o.shape == 'A' ? o.nradA : o.bs);
#else
    ksum<<<(n + 127) / 128, 128>>>(ch.first, ch.second, pb, d_dpt, d_info, d_out, d_tag, cap, d_part, d_cnt);
#endif
    CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
  }
  CK(cudaMemcpy(part.data(), d_part, (size_t)nd * 24 * 8, cudaMemcpyDeviceToHost));
  CK(cudaMemcpy(cnt.data(), d_cnt, nd * 8, cudaMemcpyDeviceToHost));
  double t2 = now();
  if (t_fold) *t_fold += t1 - t0;
  if (t_pts) *t_pts += t2 - t1;
  cudaFree(d_img); cudaFree(d_d); cudaFree(d_dpt); cudaFree(d_info); cudaFree(d_ferr); cudaFree(d_part); cudaFree(d_cnt);
  cudaFree(d_out); cudaFree(d_tag); cudaFree(d_perr);
}

// |x| by clearing the sign bit (Math.abs in l2run.mjs)
static double habs(double x) { uint64_t b; memcpy(&b, &x, 8); b &= 0x7fffffffffffffffULL; memcpy(&x, &b, 8); return x; }

// SPEC_L2 section 3: Neumaier's compensated sum from zero, in list order (l2run.mjs's loop)
static void neumaier(const double *part, int nd, double tot[24], const std::vector<int> *sel) {
  double s[24] = {0}, c[24] = {0};
  for (int jj = 0; jj < (sel ? (int)sel->size() : nd); jj++) {
    const int j = sel ? (*sel)[jj] : jj;
    for (int i = 0; i < 24; i++) {
      const double p = part[(size_t)j * 24 + i];
      const double t = s[i] + p;
      if (habs(s[i]) >= habs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
      s[i] = t;
    }
  }
  for (int i = 0; i < 24; i++) tot[i] = s[i] + c[i];
}

static uint64_t bits(double x) { uint64_t b; memcpy(&b, &x, 8); return b; }

int main(int argc, char **argv) {
  if (argc < 4) { fprintf(stderr, "usage: l2gpu <mode> <in.bin> <out.bin> [--bs N] [--shape A|B] [--chunk D] [--shards K] [--budget B]\n"); return 2; }
  const std::string mode = argv[1];
  Opt o;
  for (int i = 4; i + 1 < argc; i += 2) {
    std::string k = argv[i];
    if (k == "--bs") o.bs = atoi(argv[i + 1]);
    else if (k == "--shape") o.shape = argv[i + 1][0];
    else if (k == "--chunk") o.chunk = atoll(argv[i + 1]);
    else if (k == "--shards") o.shards = atoi(argv[i + 1]);
    else if (k == "--budget") o.budget = atoll(argv[i + 1]);
    else { fprintf(stderr, "unknown option %s\n", k.c_str()); return 2; }
  }
  const double tstart = now();
  // the L1/shared split of the point kernel: L2GPU_CARVEOUT percent shared (unset: the driver chooses); placement only
  if (getenv("L2GPU_CARVEOUT")) CK(cudaFuncSetAttribute(kpoint, cudaFuncAttributePreferredSharedMemoryCarveout, atoi(getenv("L2GPU_CARVEOUT"))));
  if (mode == "occ") {
    // occupancy of the point kernel (theoretical, from its registers and block size), for L2G9's report
    cudaFuncAttributes fa; CK(cudaFuncGetAttributes(&fa, kpoint));
    cudaDeviceProp pr; CK(cudaGetDeviceProperties(&pr, 0));
    int nb = 0; CK(cudaOccupancyMaxActiveBlocksPerMultiprocessor(&nb, kpoint, o.bs, 0));
    printf("{\"regs\":%d,\"local_bytes\":%zu,\"bs\":%d,\"blocks_per_sm\":%d,\"threads_per_sm\":%d,\"max_threads_per_sm\":%d,\"sms\":%d,\"occupancy\":%.4f,\"resident_device\":%d,\"l2_bytes\":%d}\n",
           fa.numRegs, fa.localSizeBytes, o.bs, nb, nb * o.bs, pr.maxThreadsPerMultiProcessor, pr.multiProcessorCount,
           (double)(nb * o.bs) / pr.maxThreadsPerMultiProcessor, nb * o.bs * pr.multiProcessorCount, pr.l2CacheSize);
    return 0;
  }
  if (mode == "tables") {
    uint64_t *d; CK(cudaMalloc(&d, (L2_GL_WORDS + L2_EXP4_WORDS) * 8));
    ktables<<<1, 64>>>(d); CK(cudaDeviceSynchronize());
    std::vector<uint64_t> h(L2_GL_WORDS + L2_EXP4_WORDS);
    CK(cudaMemcpy(h.data(), d, h.size() * 8, cudaMemcpyDeviceToHost));
    spit(argv[3], h.data(), h.size() * 8);
    printf("{\"gl_words\":%d,\"exp4_words\":%d}\n", L2_GL_WORDS, L2_EXP4_WORDS);
    return 0;
  }
  std::vector<uint8_t> in = slurp(argv[2]);
  Rd r{in.data()};
  const uint32_t nimg = r.get<uint32_t>();
  std::vector<uint32_t> nrad(nimg);
  uint64_t *imgs_d; CK(cudaMalloc(&imgs_d, (size_t)nimg * L2_IMG_WORDS * 8));
  CK(cudaMemcpy(imgs_d, in.data() + r.o, (size_t)nimg * L2_IMG_WORDS * 8, cudaMemcpyHostToDevice));
  for (uint32_t k = 0; k < nimg; k++) { uint32_t v; memcpy(&v, in.data() + r.o + (size_t)k * L2_IMG_WORDS * 8 + 88, 4); nrad[k] = v; }
  r.o += (size_t)nimg * L2_IMG_WORDS * 8;
  const uint32_t n = r.get<uint32_t>();
  CK(cudaMemcpyToSymbol(l2_err_any, &ERRS, 4));
  std::vector<uint8_t> outb;
  char json[4096]; json[0] = 0;
  if (mode == "sigma" || mode == "point" || mode == "fold" || mode == "voldir" || mode == "cal") {
    const int na = mode == "sigma" ? 7 : mode == "point" ? 3 : 0;
    const int nr = mode == "sigma" ? 8 : mode == "point" ? 10 : mode == "cal" ? 9 : 1;
    std::vector<uint32_t> im(n); std::vector<double> arg((size_t)n * (na > 0 ? na : 1)); std::vector<int32_t> dd(n);
    for (uint32_t j = 0; j < n; j++) {
      im[j] = r.get<uint32_t>();
      if (na) for (int k = 0; k < na; k++) arg[(size_t)j * na + k] = r.get<double>();
      else dd[j] = r.get<int32_t>();
    }
    uint32_t *d_im; double *d_arg, *d_res; int32_t *d_dd; uint8_t *d_err;
    CK(cudaMalloc(&d_im, n * 4)); CK(cudaMalloc(&d_arg, arg.size() * 8)); CK(cudaMalloc(&d_dd, n * 4));
    CK(cudaMalloc(&d_res, (size_t)n * nr * 8)); CK(cudaMalloc(&d_err, n)); CK(cudaMemset(d_err, 0, n));
    CK(cudaMemcpy(d_im, im.data(), n * 4, cudaMemcpyHostToDevice));
    CK(cudaMemcpy(d_arg, arg.data(), arg.size() * 8, cudaMemcpyHostToDevice));
    CK(cudaMemcpy(d_dd, dd.data(), n * 4, cudaMemcpyHostToDevice));
    const int bs = 64;
    if (mode == "sigma") ksigma<<<(n + bs - 1) / bs, bs>>>(n, d_im, d_arg, imgs_d, d_res, d_err);
    else if (mode == "point") kpt<<<(n + bs - 1) / bs, bs>>>(n, d_im, d_arg, imgs_d, d_res, d_err);
    else if (mode == "cal") kcal<<<(n + bs - 1) / bs, bs>>>(n, d_im, d_dd, imgs_d, d_res, d_err);
    else kfoldx<<<(n + bs - 1) / bs, bs>>>(n, d_im, d_dd, imgs_d, d_res, d_err, mode == "voldir");
    CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    read_flags(d_err, n);
    outb.resize((size_t)n * nr * 8);
    CK(cudaMemcpy(outb.data(), d_res, outb.size(), cudaMemcpyDeviceToHost));
    snprintf(json, sizeof json, "\"items\":%u", n);
  } else if (mode == "trig") {
    std::vector<double> arg((size_t)n * 3);
    for (uint32_t j = 0; j < n; j++) { arg[j * 3] = (double)r.get<uint32_t>(); arg[j * 3 + 1] = r.get<double>(); arg[j * 3 + 2] = r.get<double>(); }
    double *d_arg, *d_res; uint8_t *d_err;
    CK(cudaMalloc(&d_arg, arg.size() * 8)); CK(cudaMalloc(&d_res, n * 8)); CK(cudaMalloc(&d_err, n)); CK(cudaMemset(d_err, 0, n));
    CK(cudaMemcpy(d_arg, arg.data(), arg.size() * 8, cudaMemcpyHostToDevice));
    ktrig<<<(n + 63) / 64, 64>>>(n, d_arg, d_res, d_err);
    CK(cudaGetLastError()); CK(cudaDeviceSynchronize());
    read_flags(d_err, n);
    outb.resize((size_t)n * 8);
    CK(cudaMemcpy(outb.data(), d_res, outb.size(), cudaMemcpyDeviceToHost));
    snprintf(json, sizeof json, "\"items\":%u", n);
  } else if (mode == "dirs" || mode == "run") {
    // dirs: items (img, d); run: items (img, d0, d1) ranges. Shards split the list into K contiguous launches.
    std::vector<uint32_t> dimg; std::vector<int32_t> dd;
    for (uint32_t j = 0; j < n; j++) {
      const uint32_t im = r.get<uint32_t>();
      if (mode == "dirs") { dimg.push_back(im); dd.push_back(r.get<int32_t>()); }
      else { const int32_t a = r.get<int32_t>(), b = r.get<int32_t>(); for (int32_t d = a; d < b; d++) { dimg.push_back(im); dd.push_back(d); } }
    }
    o.nradA = nrad[dimg.empty() ? 0 : dimg[0]];
    const int nd = (int)dd.size();
    std::vector<double> part((size_t)nd * 24); std::vector<long long> cnt(nd);
    double tf = 0, tp = 0;
    const double tr0 = now();
    for (int s = 0; s < o.shards; s++) {
      const int a = (int)((long long)nd * s / o.shards), b = (int)((long long)nd * (s + 1) / o.shards);
      std::vector<uint32_t> si(dimg.begin() + a, dimg.begin() + b); std::vector<int32_t> sd(dd.begin() + a, dd.begin() + b);
      std::vector<double> sp; std::vector<long long> sc;
      run_dirs(si, sd, imgs_d, nrad, o, sp, sc, &tf, &tp);
      std::copy(sp.begin(), sp.end(), part.begin() + (size_t)a * 24);
      std::copy(sc.begin(), sc.end(), cnt.begin() + a);
    }
    // the host's combination, in list order (rising d), for image 0 only: no sum over directions is formed for any
    // other image a job carries (L2G8 (c): the other worlds' partials are compared one direction at a time, never summed)
    std::string tots;
    long long pts = 0;
    for (uint32_t im = 0; im < 1; im++) {
      std::vector<int> sel;
      for (int j = 0; j < nd; j++) if (dimg[j] == im) sel.push_back(j);
      if (sel.empty() || mode == "dirs") continue;
      double tot[24]; neumaier(part.data(), nd, tot, &sel);
#ifdef PLANT_GP4
      gp4_combine(part.data(), sel, tot);
#endif
      char b[1024]; int q = snprintf(b, sizeof b, "%s{\"img\":%u,\"dirs\":%zu,\"tot\":[", tots.empty() ? "" : ",", im, sel.size());
      for (int i = 0; i < 24; i++) q += snprintf(b + q, sizeof b - q, "%s\"0x%016llx\"", i ? "," : "", (unsigned long long)bits(tot[i]));
      snprintf(b + q, sizeof b - q, "]}");
      tots += b;
    }
    const double tr1 = now();
    for (int j = 0; j < nd; j++) pts += cnt[j] > 0 ? cnt[j] : 0;
    outb.resize((size_t)nd * 25 * 8);
    for (int j = 0; j < nd; j++) {
      memcpy(outb.data() + (size_t)j * 200, part.data() + (size_t)j * 24, 192);
      memcpy(outb.data() + (size_t)j * 200 + 192, &cnt[j], 8);
    }
    snprintf(json, sizeof json, "\"dirs\":%d,\"points\":%lld,\"secs_fold\":%.4f,\"secs_points\":%.4f,\"secs_run\":%.4f,\"pts_per_s\":%.1f,\"totals\":[%s]",
             nd, pts, tf, tp, tr1 - tr0, pts / (tr1 - tr0), tots.c_str());
  } else { fprintf(stderr, "unknown mode\n"); return 2; }
  unsigned any = 0; CK(cudaMemcpyFromSymbol(&any, l2_err_any, 4));
  unsigned long long dbga = 0; CK(cudaMemcpyFromSymbol(&dbga, l2_dbg_addr, 8));
  if (dbga) fprintf(stderr, "address outside the map: 0x%llx\n", dbga);
  spit(argv[3], outb.data(), outb.size());
#ifdef L2_COUNT
  { unsigned long long h[3]; CK(cudaMemcpyFromSymbol(h, l2_cnt, sizeof h));
    char cb[256]; snprintf(cb, sizeof cb, ",\"count\":{\"words_loaded\":%llu,\"words_stored\":%llu,\"instances\":%llu}", h[0], h[1], h[2]);
    strncat(json, cb, sizeof json - strlen(json) - 1); }
#endif
  printf("{\"layout\":\"%s\",\"mode\":\"%s\",%s,\"error_flags\":%d,\"err_any\":%u,\"secs_total\":%.4f}\n", L2_LAYOUT, mode.c_str(), json, ERRS, any, now() - tstart);
  return ERRS ? 9 : 0;
}
