// reads "l0 l1 l2" lines on stdin; args: mode images z p0 p1 p2 [hostcheck]
#include "l1core.cuh"
#include <vector>
#include <string>
#include <cuda_runtime.h>
#define CK(x) do { cudaError_t e = (x); if (e != cudaSuccess) { fprintf(stderr, "CUDA error %s: %s\n", #x, cudaGetErrorString(e)); exit(1);} } while (0)
template <int MODE>
__global__ void pk(PData P, int images, const double* L, double* O, int n) {
  int i = blockIdx.x*blockDim.x + threadIdx.x; if (i >= n) return;
  double l[3] = {L[3*i], L[3*i+1], L[3*i+2]};
  l1_point<MODE>(P, images, l, O + 8*i);
}
template <int MODE> void hostpt(const PData& P, int im, const double* l, double* o) { l1_point<MODE>(P, im, l, o); }
int main(int argc, char** argv) {
  if (argc < 7) { fprintf(stderr, "usage: l1gpu_point mode images z p0 p1 p2 [hostcheck]\n"); return 1; }
  int mode = atoi(argv[1]), images = atoi(argv[2]);
  double z = atof(argv[3]), p[3] = {atof(argv[4]), atof(argv[5]), atof(argv[6])};
  bool hc = argc > 7 && std::string(argv[7]) == "hostcheck";
  std::vector<double> L;
  if (hc) {
    unsigned long long s = 0x4C312026ULL;
    auto g = [&]() { s = s*6364136223846793005ULL + 1442695040888963407ULL; return (double)(s >> 11)/9007199254740992.0; };
    for (int i = 0; i < 400; i++) for (int a = 0; a < 3; a++) L.push_back((g() - 0.5)*L1_TWO_PI);
  } else {
    double a, b, c; while (scanf("%lf %lf %lf", &a, &b, &c) == 3) { L.push_back(a); L.push_back(b); L.push_back(c); }
  }
  int n = (int)(L.size()/3); if (n == 0) return 0;
  PData P; prep(P, z, p);
  double *dL, *dO; CK(cudaMalloc(&dL, L.size()*8)); CK(cudaMalloc(&dO, (size_t)n*64));
  CK(cudaMemcpy(dL, L.data(), L.size()*8, cudaMemcpyHostToDevice));
  int bl = (n + 63)/64;
  switch (mode) {
    case 0: pk<0><<<bl, 64>>>(P, images, dL, dO, n); break;
    case 1: pk<1><<<bl, 64>>>(P, images, dL, dO, n); break;
    case 2: pk<2><<<bl, 64>>>(P, images, dL, dO, n); break;
    default: pk<3><<<bl, 64>>>(P, images, dL, dO, n); break;
  }
  CK(cudaGetLastError());
  std::vector<double> O((size_t)n*8); CK(cudaMemcpy(O.data(), dO, O.size()*8, cudaMemcpyDeviceToHost));
  double maxd = 0, maxrel = 0;
  for (int i = 0; i < n; i++) {
    if (!hc) { for (int q = 0; q < 8; q++) printf("%s%.17g", q ? " " : "", O[(size_t)i*8 + q]); printf("\n"); }
    else {
      double h[8];
      switch (mode) { case 0: hostpt<0>(P, images, &L[3*i], h); break; case 1: hostpt<1>(P, images, &L[3*i], h); break;
                      case 2: hostpt<2>(P, images, &L[3*i], h); break; default: hostpt<3>(P, images, &L[3*i], h); }
      for (int q = 0; q < 8; q++) { double d = fabs(h[q] - O[(size_t)i*8 + q]); double rel = d/fmax(1.0, fabs(h[q])); if (d > maxd) maxd = d; if (rel > maxrel) maxrel = rel; }
    }
  }
  if (hc) printf("hostcheck points %d max_abs_diff %.3g max_rel_diff(max(1,|v|)) %.3g\n", n, maxd, maxrel);
  return 0;
}
