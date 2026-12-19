// h5rules_host.cpp -- the batched driver's server (hand5_rules.cu's protocol) on the host: the same rule code
// (hand5_rules.cuh) and the same translated kernel (build/h5dev.cuh), one instance, every call in order. It checks the
// batched driver's host side and its rule port against the CPU driver without the card, and tests the driver's
// slices and checkpoints. Not a certified tier. Build (gpu/build_hand5.sh): g++ -O2 -ffp-contract=off -fno-fast-math
// -DH5_HOST. usage: h5rules_host
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include "h5rt.cuh"
#include "build/h5dev.cuh"
#include "hand5_native.cuh"
#include "hand5_rules.cuh"

static void rd(void *p, size_t n) {
  size_t got = 0;
  while (got < n) { size_t k = fread((char *)p + got, 1, n - got, stdin); if (k == 0) { fprintf(stderr, "h5rules_host: short read\n"); exit(2); } got += k; }
}
static void wr(const void *p, size_t n) { if (fwrite(p, 1, n, stdout) != n) exit(2); }
struct H5Line { uint32_t field, plants; double lam, q0, q1, q2; };

int main() {
  static H5Geo G; H5Line L;
  rd(&G, sizeof G);
  rd(&L.field, 4); rd(&L.plants, 4); rd(&L.lam, 8); rd(&L.q0, 8); rd(&L.q1, 8); rd(&L.q2, 8);
  static Ctx c;
  h5n_start(c, nullptr);
  std::vector<H5Req> req; std::vector<H5Res> res; std::vector<double> K, F; std::vector<uint8_t> U;
  const double mq0 = 0.0 - L.q0, mq1 = 0.0 - L.q1, mq2 = 0.0 - L.q2;
  for (;;) {
    uint32_t n = 0; rd(&n, 4);
    if (n == 0) break;
    req.resize(n); res.resize(n); K.assign((size_t)n * 64 * 3, 0.0); F.assign((size_t)n * 64 * G.nv * 2, 0.0); U.assign((size_t)n * 64, 0);
    rd(req.data(), (size_t)n * sizeof(H5Req));
    H5Slots S; S.K = K.data(); S.U = U.data(); S.F = F.data();
    for (uint32_t r = 0; r < n; r++) (void)r_rule(G, req[r], r, 0, S);
    uint32_t e = 0;
    for (uint32_t s = 0; s < n * 64u; s++) {
      if (!U[s]) continue;
      for (uint32_t v = 0; v < G.nv; v++) {
        H5Item it; it.mode = 0u; it.field = L.field; it.plants = L.plants; it.pad = 0u; it.lam = L.lam;
        if (G.i0Mode || v == 2u) { it.q0 = 0.0; it.q1 = 0.0; it.q2 = 0.0; }
        else if (v == 1u) { it.q0 = mq0; it.q1 = mq1; it.q2 = mq2; }
        else { it.q0 = L.q0; it.q1 = L.q1; it.q2 = L.q2; }
        it.x0 = K[3 * s]; it.x1 = K[3 * s + 1]; it.x2 = K[3 * s + 2]; it.h0 = it.h1 = it.h2 = 0.0;
        const H5Out o = h5n_item(c, it);
        if (o.rc != 1u || !(l2_abs(o.re) <= 1.7976931348623157e308) || !(l2_abs(o.im) <= 1.7976931348623157e308)) e = o.rc != 1u ? 20u : 21u;
        F[2 * (s * G.nv + v)] = o.re; F[2 * (s * G.nv + v) + 1] = o.im;
      }
    }
    for (uint32_t r = 0; r < n; r++) res[r] = r_rule(G, req[r], r, 1, S);
    wr(res.data(), (size_t)n * sizeof(H5Res)); wr(&e, 4); fflush(stdout);
  }
  return 0;
}
