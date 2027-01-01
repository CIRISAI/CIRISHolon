#!/bin/bash
# Builds the three programs of this note. g++ with OpenMP and libquadmath.
cd "$(dirname "$0")" || exit 1
g++ -O2 -fopenmp m1r.cpp -o m1r -lquadmath || exit 1
g++ -O2 -fopenmp m1c.cpp -o m1c -lquadmath || exit 1
g++ -O2 -fopenmp volf.cpp -o volf -lquadmath || exit 1
echo "built m1r m1c volf"
