// stabfid5_n10_witness_cuda.cu -- witness / coverage / plant-switch variant of stabfid5_n10_cuda.cu (STABFID-45).
// The original is untouched. Same targets as the n = 9 build plus k5x2 (n=10; the T10 of the prereg), whose k = 10
// sector is the 374-representative S_5 x S_4 half-split of the original.
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 stabfid5_n10_witness_cuda.cu -o /tmp/stabfid5_n10_witness
#define STABFID45_K10 1
#include "stabfid45_driver.cuh"
int main(int argc, char** argv) { return driver_main(argc, argv, 10); }
