// h5host.cpp -- the translated HAND-5 kernel on the host, one instance, items in file order: the memory survey that
// sets h5rt.cuh's windows (it prints one past the highest byte touched on pages 499 and 500), and a host cross-check
// of the translation. Not a certified tier. Build: g++ -O2 -ffp-contract=off -fno-fast-math -DH5_HOST
//   -DH5_W499_BYTES=0x10000 -DH5_W500_BYTES=0x10000 -x c++ h5host.cpp
// usage: h5host <in.bin> <out.bin>   (the formats of hand5_gpu.cu)
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include "h5rt.cuh"
#include "build/h5dev.cuh"
#include "hand5_native.cuh"

int main(int argc, char **argv) {
  if (argc < 3) { fprintf(stderr, "usage: h5host <in.bin> <out.bin>\n"); return 2; }
  FILE *fp = fopen(argv[1], "rb");
  if (!fp) { perror(argv[1]); return 2; }
  uint32_t n = 0;
  if (fread(&n, 4, 1, fp) != 1) return 2;
  std::vector<H5Item> in(n);
  if (n && fread(in.data(), sizeof(H5Item), n, fp) != n) { fprintf(stderr, "short input\n"); return 2; }
  fclose(fp);
  static Ctx c;
  h5n_start(c, nullptr);
  std::vector<H5Out> out(n);
  for (uint32_t i = 0; i < n; i++) out[i] = h5n_item(c, in[i]);
  fp = fopen(argv[2], "wb");
  if (!fp || (n && fwrite(out.data(), sizeof(H5Out), n, fp) != n)) { perror(argv[2]); return 2; }
  fclose(fp);
  printf("{\"items\":%u,\"max499\":\"0x%llx\",\"max500\":\"0x%llx\"}\n", n, (unsigned long long)c.max499, (unsigned long long)c.max500);
  return 0;
}
