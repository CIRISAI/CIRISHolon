// PLANT GP3 (SPEC_L2_AMEND1 section 6), included only by a planted build (-DPLANT_GP3): the per-direction partial summed
// in thread order. One warp a direction; the direction's points are taken in the groups the point launch's blocks made
// (block size bs, counted from the launch's first point), and within a group 32 at a time by a warp shuffle tree.
__global__ void ksum_gp3(int j0, int j1, long long pbase, const long long *dpt, const DirInfo *info, const double *out,
                         const uint8_t *tag, long long cap, double *part, long long *count, int bs) {
  const int j = j0 + (blockIdx.x * blockDim.x + threadIdx.x) / 32, lane = threadIdx.x & 31;
  if (j >= j1) return;
  const long long a = dpt[j] - pbase, b = dpt[j + 1] - pbase;
  for (int k = 0; k < 24; k++) {
    double acc = 0.0;
    if (!(info[j].rf < 0.0)) {
      const int ch = k & 7, sel = k >> 3;
      for (long long g0 = a; g0 < b;) {
        const long long g1 = ((g0 / bs) + 1) * bs < b ? ((g0 / bs) + 1) * bs : b;
        for (long long p0 = g0; p0 < g1; p0 += 32) {
          const long long p = p0 + lane;
          double s = 0.0;
          if (p < g1 && (sel == 0 || tag[p] == sel)) s = out[(size_t)ch * cap + p];
          for (int off = 16; off; off >>= 1) s = s + __shfl_down_sync(0xffffffffu, s, off);
          acc = acc + s;
        }
        g0 = g1;
      }
    }
    if (lane == 0) part[(size_t)j * 24 + k] = acc;
  }
  if (lane == 0) count[j] = info[j].rf < 0.0 ? -2 : b - a;
}
