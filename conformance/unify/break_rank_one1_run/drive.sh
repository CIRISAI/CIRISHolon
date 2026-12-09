#!/bin/bash
# BREAK-RANK-ONE-1's smallest decisive run, stage by stage: each stage a scheduler job (nice 19, 4 threads); a red gate or a plant not
# convicted stops the run before the next stage, and no staked read is taken.
# usage: drive.sh <br1ref binary> <data dir> <log dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); BR="$1"; D="$2"; L="$3"; mkdir -p "$L"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c131 $1" --peak 4 --priority low --timeout 86400 --wait 86400 -- nice -n 19 "$HERE/run.sh" "$1" "$BR" "$D" > "$L/$1.txt" 2>&1; }
need() { grep -q -- "$2" "$L/$1.txt" || { echo "STOP at $1: '$2' not found"; exit 1; }; }
job digests; need digests "digest 6e83934a"
job floor; need floor "REPRODUCED; counts true; plant CONVICTED"; echo "G-FLOOR green, plant convicted"
job oct; need oct "G-OCT GREEN"; need oct "-> CONVICTED"; echo "G-OCT green, plant convicted"
job pin; need pin "G-PIN GREEN"; need pin "G-PIN plant CONVICTED"; echo "G-PIN green, plant convicted"
job hostgates; need hostgates "G-SCHED GREEN"; need hostgates "G-SCHED plant (drift dropped): CONVICTED"; need hostgates "G-ARITH GREEN"; need hostgates "G-ARITH plant (class sequence 0, 1, 2): CONVICTED"; need hostgates "G-B2 GREEN"; need hostgates "plant CONVICTED"; echo "G-SCHED, G-ARITH, G-B2 green, plants convicted"
job d7a; grep -E "BRANCH|misses|class [012]:|modes " "$L/d7a.txt"
