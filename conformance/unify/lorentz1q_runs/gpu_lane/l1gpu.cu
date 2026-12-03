#include "l1core.cuh"
#include <vector>
#include <string>
#include <chrono>
#include <cuda_runtime.h>

#define CK(x) do { cudaError_t e = (x); if (e != cudaSuccess) { fprintf(stderr, "CUDA error %s at %d: %s\n", #x, __LINE__, cudaGetErrorString(e)); exit(1);} } while (0)

__constant__ PData cP;

static const double GXh[4] = {-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526};
static const double GWh[4] = {0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538};
__constant__ double GX[4], GW[4];

struct KA { int images, nslab, D; double t0, dt; };

template <int MODE>
__global__ void boxkernel(KA A, int box0, double* partials) {
  int id = box0 + blockIdx.y;
  int k = id % A.nslab; int r = id / A.nslab;
  int qd = r & 3; r >>= 2; int f = r % 6; int ci = r / 6;
  int axis = f >> 1; double sign = (f & 1) ? 1.0 : -1.0;
  double c[3];
  for (int a = 0; a < 3; a++) c[a] = ((ci >> a) & 1) ? L1_PI : 0.0;
  double u_lo = (qd & 1) ? 0.0 : -1.0, v_lo = ((qd >> 1) & 1) ? 0.0 : -1.0;
  double t_lo = A.t0 + A.dt*(double)k;
  double h[3] = {0.5*A.dt, 0.5, 0.5};
  double lo[3] = {t_lo, u_lo, v_lo};
  int n = 1 << A.D;
  double hh[3]; for (int a = 0; a < 3; a++) hh[a] = h[a]/(double)n;
  int a1 = (axis + 1) % 3, a2 = (axis + 2) % 3;
  long long npts = 64LL << (3*A.D);
  long long stride = (long long)gridDim.x*blockDim.x;
  double acc[8], comp[8];
  for (int i = 0; i < 8; i++) { acc[i] = 0; comp[i] = 0; }
  for (long long idx = (long long)blockIdx.x*blockDim.x + threadIdx.x; idx < npts; idx += stride) {
    long long sb = idx >> 6; int rr = (int)(idx & 63);
    int i = rr >> 4, j = (rr >> 2) & 3, kk = rr & 3;
    int s0 = (int)(sb / ((long long)n*n)), s1 = (int)((sb / n) % n), s2 = (int)(sb % n);
    double x0 = lo[0] + (2*s0 + 1)*hh[0], x1 = lo[1] + (2*s1 + 1)*hh[1], x2 = lo[2] + (2*s2 + 1)*hh[2];
    double w = ((((GW[i]*GW[j])*GW[kk])*hh[0])*hh[1])*hh[2];
    double t = x0 + hh[0]*GX[i], u = x1 + hh[1]*GX[j], v = x2 + hh[2]*GX[kk];
    double s = exp(t);
    double l[3];
    l[axis] = c[axis] + sign*s; l[a1] = c[a1] + s*u; l[a2] = c[a2] + s*v;
    double g[8];
    l1_point<MODE>(cP, A.images, l, g);
    double sc = (s*s)*s;
    for (int q = 0; q < 8; q++) {
      double term = w*(g[q]*sc);
      double y = term - comp[q]; double tt = acc[q] + y;
      comp[q] = (tt - acc[q]) - y; acc[q] = tt;
    }
  }
  __shared__ double sh[128][8];
  for (int q = 0; q < 8; q++) sh[threadIdx.x][q] = acc[q];
  __syncthreads();
  for (int st = 64; st > 0; st >>= 1) {
    if ((int)threadIdx.x < st) for (int q = 0; q < 8; q++) sh[threadIdx.x][q] += sh[threadIdx.x + st][q];
    __syncthreads();
  }
  if (threadIdx.x == 0) {
    double* o = partials + ((long long)blockIdx.y*gridDim.x + blockIdx.x)*8;
    for (int q = 0; q < 8; q++) o[q] = sh[0][q];
  }
}

int main(int argc, char** argv) {
  if (argc < 11) { fprintf(stderr, "usage: l1gpu mode images z p0 p1 p2 t0 t1 nslab D [perbox]\n"); return 1; }
  int mode = atoi(argv[1]), images = atoi(argv[2]);
  double z = atof(argv[3]), p[3] = {atof(argv[4]), atof(argv[5]), atof(argv[6])};
  double t0 = atof(argv[7]), t1 = atof(argv[8]);
  int nslab = atoi(argv[9]), D = atoi(argv[10]);
  bool perbox = argc > 11 && std::string(argv[11]) == "perbox";
  if (mode < 0 || mode > 3 || (images != 1 && images != 4) || D < 0 || D > 8 || nslab < 1) { fprintf(stderr, "bad arguments\n"); return 1; }
  PData P; prep(P, z, p);
  CK(cudaMemcpyToSymbol(cP, &P, sizeof(P)));
  CK(cudaMemcpyToSymbol(GX, GXh, sizeof(GXh)));
  CK(cudaMemcpyToSymbol(GW, GWh, sizeof(GWh)));
  KA A; A.images = images; A.nslab = nslab; A.D = D; A.t0 = t0; A.dt = (t1 - t0)/(double)nslab;
  int nbox = 192*nslab;
  long long npts = 64LL << (3*D);
  int nbx = (int)std::min<long long>(64, std::max<long long>(1, (npts + 127)/128));
  double target = getenv("L1_BATCH_PTS") ? atof(getenv("L1_BATCH_PTS")) : 2e7;
  long long bb = (long long)(target/(double)npts); if (bb < 1) bb = 1; if (bb > 60000) bb = 60000;
  if (bb > nbox) bb = nbox;
  double* dpart; CK(cudaMalloc(&dpart, (size_t)bb*nbx*8*sizeof(double)));
  std::vector<double> hpart((size_t)bb*nbx*8), boxsum((size_t)nbox*8);
  auto t_start = std::chrono::steady_clock::now();
  for (int b0 = 0; b0 < nbox; b0 += (int)bb) {
    int nb = (int)std::min<long long>(bb, nbox - b0);
    dim3 grid(nbx, nb), blk(128);
    switch (mode) {
      case 0: boxkernel<0><<<grid, blk>>>(A, b0, dpart); break;
      case 1: boxkernel<1><<<grid, blk>>>(A, b0, dpart); break;
      case 2: boxkernel<2><<<grid, blk>>>(A, b0, dpart); break;
      default: boxkernel<3><<<grid, blk>>>(A, b0, dpart); break;
    }
    CK(cudaGetLastError());
    CK(cudaMemcpy(hpart.data(), dpart, (size_t)nb*nbx*8*sizeof(double), cudaMemcpyDeviceToHost));
    for (int b = 0; b < nb; b++) for (int q = 0; q < 8; q++) {
      double s = 0, cc = 0;
      for (int x = 0; x < nbx; x++) { double y = hpart[((size_t)b*nbx + x)*8 + q] - cc; double tt = s + y; cc = (tt - s) - y; s = tt; }
      boxsum[(size_t)(b0 + b)*8 + q] = s;
    }
  }
  double secs = std::chrono::duration<double>(std::chrono::steady_clock::now() - t_start).count();
  double tot[8];
  for (int q = 0; q < 8; q++) {
    double s = 0, cc = 0;
    for (int b = 0; b < nbox; b++) { double y = boxsum[(size_t)b*8 + q] - cc; double tt = s + y; cc = (tt - s) - y; s = tt; }
    tot[q] = s;
  }
  printf("total");
  for (int q = 0; q < 8; q++) printf(" %.17g", tot[q]);
  printf("\n");
  long long N = (long long)nbox*npts;
  printf("points %lld seconds %.6f\n", N, secs);
  fprintf(stderr, "rule points %lld, integrand evaluations (x images) %lld, %.4g rule pts/s, %.4g evals/s\n", N,
          N*((mode < 2 && images == 4) ? 4 : 1), N/secs, N*((mode < 2 && images == 4) ? 4.0 : 1.0)/secs);
  if (perbox) for (int b = 0; b < nbox; b++) printf("%d %.17g %.17g\n", b, boxsum[(size_t)b*8], boxsum[(size_t)b*8 + 1]);
  return 0;
}
