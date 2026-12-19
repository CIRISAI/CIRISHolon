#!/bin/bash
# HAND-8 re-certification chain on the Mac mini, one job at a time, nice 19, 8 threads.
# Prints "STEP <name> OK" or "FAILED: <step>" per step and "CHAIN DONE" at the end. Re-running resumes: every line and
# slice already on disk is kept.
set -u
R=/Users/macmini/hand8-recert-runs
T=8
step() { local name="$1"; shift; echo "STEP $name start $(date '+%F %T')"; "$@" || { echo "FAILED: $name $(date '+%F %T')"; exit 1; }; echo "STEP $name OK $(date '+%F %T')"; }
# 1. light's lines, two passes a form (run_hand8_read.sh's arguments)
step f3_m2 "$R/light_lines.sh" 3 1 128 96 64 "$R/f3" m2 $T
step f5_m1 "$R/light_lines.sh" 5 1 224 192 160 "$R/f5" m1 $T
step f5_m2 "$R/light_lines.sh" 5 1 224 192 160 "$R/f5" m2 $T
# 2. the cross-machine check: form 0 on kernel_h8.wasm at HAND-6's read_l1 arguments (N 288, N' 256, N'' 224)
step f0_x1 "$R/light_lines.sh" 0 1 288 256 224 "$R/f0" x1 $T --wasm /Users/macmini/CIRISHolon-wt/hand8-recert/engine/kernel/kernel_h8.wasm
# the electron is not re-run here (research lead, 2026-12-18): the card's runs come from the old box. Its record ran F3 on kernel_h8e2.wasm (2e0149ed) and F5 on kernel_h8e.wasm (46db2f11).
echo "CHAIN DONE $(date '+%F %T')"
