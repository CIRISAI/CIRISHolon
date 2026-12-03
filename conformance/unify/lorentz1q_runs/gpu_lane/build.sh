#!/bin/sh
set -e
cd "$(dirname "$0")"
FLAGS="-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89 -std=c++14 -Xcompiler -fno-fast-math,-ffp-contract=off"
nvcc $FLAGS -o l1gpu l1gpu.cu
nvcc $FLAGS -o l1gpu_point l1gpu_point.cu
