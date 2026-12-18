// h5count.cpp -- G-W6 part (a)'s bar (conformance/unify/HAND5_AMEND2.md): the translated HAND-5 kernel on the host with
// every rounded f64 operation counted. Items in pairs (reversed carrier at (q, k), forward at (-q, -k)); for each pair
// it takes N the larger count of rounded operations of the two evaluations and M the largest |result| of any of them,
// and prints, by field: the largest N, and the largest of 2 N u M / (1 + |value|) (u = 2^-53), with no value.
// With <bounds.bin> it writes each pair's bound b = 2 N u M / (1 + |value|) (f64, value the forward evaluation's).
// Build: g++ -O2 -ffp-contract=off -fno-fast-math -DH5_HOST -DH5_COUNT -x c++ h5count.cpp. usage: h5count <in.bin> [bounds.bin]
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
#include "h5rt.cuh"
#include "build/h5dev.cuh"
#include "hand5_native.cuh"
int main(int argc, char **argv) {
  if (argc < 2) return 2;
  FILE *fp = fopen(argv[1], "rb"); uint32_t n = 0;
  if (!fp || fread(&n, 4, 1, fp) != 1) return 2;
  std::vector<H5Item> in(n);
  if (fread(in.data(), sizeof(H5Item), n, fp) != n) return 2;
  fclose(fp);
  static Ctx c; h5n_start(c, nullptr);
  const double u = 1.1102230246251565e-16;
  unsigned long long nmax[4] = {0, 0, 0, 0}, nmin[4] = {~0ull, ~0ull, ~0ull, ~0ull}; double bar[4] = {0, 0, 0, 0}, mmax[4] = {0, 0, 0, 0};
  unsigned cnt[4] = {0, 0, 0, 0};
  std::vector<double> bvec;
  for (uint32_t i = 0; i + 1 < n; i += 2) {
    unsigned long long nn = 0; double mm = 0.0, v = 0.0;
    for (int s = 0; s < 2; s++) {
      h5_nops = 0; h5_maxabs = 0.0;
      const H5Out o = h5n_item(c, in[i + s]);
      if (o.rc != 1u) { fprintf(stderr, "refused at item %u\n", i + s); return 3; }
      if (h5_nops > nn) nn = h5_nops;
      if (h5_maxabs > mm) mm = h5_maxabs;
      const double av = (o.re < 0 ? -o.re : o.re) > (o.im < 0 ? -o.im : o.im) ? (o.re < 0 ? -o.re : o.re) : (o.im < 0 ? -o.im : o.im);
      if (s == 1) v = av;
    }
    const uint32_t f = in[i].field;
    cnt[f]++;
    if (nn > nmax[f]) nmax[f] = nn;
    if (nn < nmin[f]) nmin[f] = nn;
    if (mm > mmax[f]) mmax[f] = mm;
    const double b = 2.0 * (double)nn * u * mm / (1.0 + v);
    if (b > bar[f]) bar[f] = b;
    bvec.push_back(b);
  }
  if (argc > 2) { FILE *bo = fopen(argv[2], "wb"); if (!bo || fwrite(bvec.data(), 8, bvec.size(), bo) != bvec.size()) return 2; fclose(bo); }
  for (int f = 0; f < 4; f++)
    printf("field %d: %u pairs; rounded operations an evaluation %llu to %llu; largest |intermediate| %.3e; largest 2 N u M / (1 + |value|) %.3e\n",
           f, cnt[f], nmin[f], nmax[f], mmax[f], bar[f]);
  return 0;
}
