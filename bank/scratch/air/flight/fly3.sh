#!/bin/bash
# the tables of the new laws, then the three pairs of N2 and O2 flown at one temperature: fly3.sh KELVIN WORKERS
cd "$(dirname "$0")"
/tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python tab.py > tab_new.log 2>&1 && printf '%s\n' k_N2_N2 k_N2_O2 k_O2_O2 | xargs -P "$2" -I{} bash -c "./flight2 {}.txt $1 240000 7 0.008 > new_{}_$1.txt"
date -u +%H:%M:%S > fly3_$1.done
