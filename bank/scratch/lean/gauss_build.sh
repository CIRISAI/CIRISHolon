#!/bin/bash
# the part of Mathlib the Gaussian's means stand on, from source, one at a time, where lake keeps it
S=/tmp/claude-0/s/584917408965/scratchpad; export PATH=$S/lean/tool/bin:$PATH LEAN_NUM_THREADS=1 MATHLIB_NO_CACHE_ON_UPDATE=1; cd $S/lean/work
echo "start at $(date -u +%H:%M:%S)"
lake build Mathlib.Analysis.SpecialFunctions.Gaussian.GaussianIntegral Mathlib.Probability.Distributions.Gaussian
echo "exit $? at $(date -u +%H:%M:%S)"
