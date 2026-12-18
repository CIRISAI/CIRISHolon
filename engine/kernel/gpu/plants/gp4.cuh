// PLANT GP4 (SPEC_L2_AMEND1 section 6): the directions combined by atomicAdd on the device (included only by -DPLANT_GP4)
__global__ void kcomb_gp4(const double *part, const int *sel, int n, double *tot) {
  int j = blockIdx.x * blockDim.x + threadIdx.x;
  if (j >= n) return;
  for (int k = 0; k < 24; k++) atomicAdd(&tot[k], part[(size_t)sel[j] * 24 + k]);
}
static void gp4_combine(const double *part_h, const std::vector<int> &sel, double tot[24]) {
  size_t nd = 0; for (int j : sel) if ((size_t)j + 1 > nd) nd = j + 1;
  double *p, *t; int *s;
  cudaMalloc(&p, nd * 24 * 8); cudaMalloc(&t, 24 * 8); cudaMalloc(&s, sel.size() * 4);
  cudaMemcpy(p, part_h, nd * 24 * 8, cudaMemcpyHostToDevice); cudaMemset(t, 0, 24 * 8);
  cudaMemcpy(s, sel.data(), sel.size() * 4, cudaMemcpyHostToDevice);
  kcomb_gp4<<<((int)sel.size() + 127) / 128, 128>>>(p, s, (int)sel.size(), t);
  cudaMemcpy(tot, t, 24 * 8, cudaMemcpyDeviceToHost);
  cudaFree(p); cudaFree(t); cudaFree(s);
}
