#!/bin/bash
# the four older records by the changed referee; the pins written again; I0; then, on trial, CCSD(T) on two more pairs
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel
E=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/electrons
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
for t in kernel4l_ref kernel4w_ref kernel4n_ref kernel4h_ref; do
  echo "== $t $(date -u +%H:%M:%S)"
  $W/cargo.sh test --release -j 2 -p holon-kernel-ref --test $t -- --test-threads 1 pins 2>&1 | grep -E "^test |test result|panicked|another|^error" | tail -20
done
echo OLDER DONE $(date -u +%H:%M:%S)
echo "== pin4i $(date -u +%H:%M:%S)"
$W/cargo.sh build --release -j 2 -p holon-kernel-ref --example pin4i 2>&1 | grep -E "^error|Finished" | tail -3
/tmp/claude-0/s/584917408965/scratchpad/target_b_w15/release/examples/pin4i > /dev/null
(cd $K && sha256sum -c --quiet pins4i.sha256 && echo "pins4i.sha256 holds after pin4i")
echo "== kernel4i_ref $(date -u +%H:%M:%S)"
$W/cargo.sh test --release -j 2 -p holon-kernel-ref --test kernel4i_ref -- --nocapture --test-threads 1 2>&1 | grep -E "^test |test result|numbers|off|panicked|another" | tail -30
echo REFEREE DONE $(date -u +%H:%M:%S)
echo "== higher $(date -u +%H:%M:%S)"
cd $W/higher && OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1 \
  /tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python -B $E/higher.py ws 3 >> $W/higher/higher.log 2>&1
echo "HIGHER DONE $(date -u +%H:%M:%S) $(tail -1 $W/higher/higher.log)"
