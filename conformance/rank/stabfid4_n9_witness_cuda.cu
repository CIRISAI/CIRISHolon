// stabfid4_n9_witness_cuda.cu -- witness / coverage / plant-switch variant of stabfid4_n9_cuda.cu (STABFID-45).
// The original is untouched. Targets: ccz2 (n=6), ccz_k4 (n=7), k4x2 (n=8), ccz3 (n=9; the T9 of the prereg).
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 stabfid4_n9_witness_cuda.cu -o /tmp/stabfid4_n9_witness
#include "stabfid45_driver.cuh"
int main(int argc, char** argv) { return driver_main(argc, argv, 9); }
