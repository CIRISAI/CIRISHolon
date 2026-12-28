#!/bin/bash
# fly7.sh DIR KELVIN FLIGHTS SEED WORKERS KIND...   (tables DIR/k_KIND.txt)
cd "$(dirname "$0")"; D=$1; T=$2; N=$3; X=$4; W=$5; shift 5
printf '%s\n' "$@" | xargs -P "$W" -I{} bash -c "./flight2 $D/k_{}.txt $T $N $X 0.008 > $D/o_k_{}_$T.txt"
date -u +%H:%M:%S >> $D/fly_$T.done
