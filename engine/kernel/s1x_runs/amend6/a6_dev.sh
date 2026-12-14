#!/bin/bash
# SPEC_S1X amendment 6, section 8 steps 7 and 8: the device with OP_AXIS and OP_PINAX on the regenerated leaves; XA-P6d's run on the
# device first; then XA4: stage a's pins in slices at the seven shape runs (each its own device job, started at or below 75 C, a run
# stopped by the 83 C watchdog run again), amendment 5's stage k pins on the same build, XR6 on the regenerated leaves, and R6's
# 15,904 records in slices of 98.
G=/home/emoore/CIRISHolon/.claude/wt-s1x/engine/kernel/gate_s1x
O=/home/emoore/CIRISHolon/.claude/tgt-s1x/a6/xa4
P=/home/emoore/CIRISHolon/.claude/tgt-s1x/a6/p6d
cd $G
gs() { ~/.local/bin/grace-sched run --owner holon --kind "$1" --peak 2 --priority low --timeout 3600 --wait 86400 -- "${@:2}" 2>&1 | grep -v ^grace; }
dev() { local tag="$1"; shift; for try in 1 2 3 4; do out=$($G/gpu_run.sh bit "$tag" 7200 -- "$@" 2>&1); echo "$out" | grep -E "shape \(|GPU_RUN (STOP|mode)|XK4 (RED|GREEN)|XR6|XR3|failed" | sed -E 's/\(first: (.{0,160}).*/(first: \1/' | sed "s/^/[$tag try $try] /"; echo "$out" | grep -q "GPU_RUN STOP" || return 0; done; }
echo "== build"; SXR_PINS=a gs "S1X-A6 device build" node xk4.mjs $O --build-only
echo "== XA-P6d build"; SXR_PINS=a gs "S1X-A6 XA-P6d build" node xk4.mjs $P --plant XA-P6d --build-only
echo "== XA-P6d on the device (turn records 0 and 1, shape 0)"; SXR_PINS=a dev "S1X-A6 XA-P6d" node xk4.mjs $P --plant XA-P6d --nobuild --segs 0:2 --shape 0
echo "== XA4 stage a"
for sl in 0:10 10:20 20:30 30:40 40:50 50:57; do
  for k in 0 1 2 3 4 5 6; do SXR_PINS=a dev "S1X-A6 XA4 $sl s$k" node xk4.mjs $O --nobuild --segs $sl --shape $k; done
  if cmp -s $O/dev/out_s0_${sl/:/_}.txt $O/dev/out_s6_${sl/:/_}.txt; then echo "[$sl] twice: byte-identical"; else echo "[$sl] twice: DIFFER"; fi
done
echo "== XA4 amendment 5's stage k on the same build"
K=/home/emoore/CIRISHolon/.claude/tgt-s1x/a6/xk4; mkdir -p $K; rm -rf $K/dev; cp -r $O/dev $K/dev
for sl in 0:4 4:5 5:6 6:10 10:11 11:12 12:13; do
  for k in 0 1 2 3 4 5 6; do dev "S1X-A6 XA4 stage k $sl s$k" node xk4.mjs $K --nobuild --segs $sl --shape $k; done
  if cmp -s $K/dev/out_s0_${sl/:/_}.txt $K/dev/out_s6_${sl/:/_}.txt; then echo "[k $sl] twice: byte-identical"; else echo "[k $sl] twice: DIFFER"; fi
done
echo "== XA4 XR6 on the regenerated leaves, one script a job"
for s in trig block read refuse; do dev "S1X-A6 XR6 $s" node xr6.mjs /home/emoore/CIRISHolon/.claude/tgt-s1x/a6/xr6_$s --scripts $s; done
echo "== XA4 R6's records on the new build, slices of 98"
R=/home/emoore/CIRISHolon/.claude/tgt-s1x/r6; W=/home/emoore/CIRISHolon/.claude/tgt-s1x/a6/r6; mkdir -p $W/slices; rm -f $W/slices/*
split -l 98 -d -a 3 $R/req_all.txt $W/slices/s
for f in $W/slices/s???; do dev "S1X-A6 R6 $(basename $f)" node $G/dev_r6.mjs $f $R/kernel_all.tab $f.tab $O/dev/sxr 98 $f.work; done
cat $W/slices/s???.tab > $W/device_all.tab; echo "R6 on the new build: $(wc -l < $W/device_all.tab) device records written"
echo done
