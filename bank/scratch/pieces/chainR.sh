#!/bin/bash
# The direct walk of a newly formed record between the same walls as law 7's boxes: chainR.sh RECORD.bin NAME [SET ...]
# Six boxes a set (seeds 0 to 5, 10 ps kept each, 8 ps before), one box after another, each through the queue by itself (about 220 s of a
# processor a box). Frames go to frames_NAME/, the boxes' lines to boxes_NAME.log. Then: node walk_read.mjs NAME FORECAST_SLOPE
#   (setsid nohup bash /full/path/chainR.sh /full/path/record_w15.bin w15 zero > /full/path/chainR.log 2>&1 < /dev/null &)
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces
rec=$1; name=$2; shift 2; sets=${*:-zero}
mkdir -p $D/frames_$name
for s in $sets; do
  case $s in zero) rho=0.96;; mid) rho=1.04;; hi) rho=1.08;; *) echo "no set $s"; exit 1;; esac
  for seed in 0 1 2 3 4 5; do
    /tmp/claude-0/s/584917408965/scratchpad/bin/slot node $D/box.mjs $rho ${s}_$seed $seed 10 8 $rec $D/frames_$name/ >> $D/boxes_$name.log 2>&1
  done
done
echo "chain R $name ended $(date -u +%H:%M:%S)" >> $D/boxes_$name.log
