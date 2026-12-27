#!/usr/bin/env bash
# task 6's walks of the lowest state, one after another on one processor, after clusters.sh has ended
cd "$(dirname "${BASH_SOURCE[0]}")"; export TRIAL_ROOT="${TRIAL_ROOT:-/root/trial}" PATH="/root/bin:$PATH"
C="$TRIAL_ROOT/tmp/gap/critic"
while pgrep -f clusters.sh > /dev/null; do sleep 20; done
( cd ../trial && nice -n 19 node dimer3.mjs 10 4000 3000 1 plain ) > out/logs/dimer3_a.log 2>&1
nice -n 19 node lowest.mjs low2_a 2 "$C/c2.json" 10 4000 3000 1 > out/logs/low2_a.log 2>&1
nice -n 19 node lowest.mjs low3_a 3 "$C/c3.json" 10 4000 3000 1 > out/logs/low3_a.log 2>&1
nice -n 19 node lowest.mjs low2_b 2 "$C/c2.json" 5 8000 3000 2 > out/logs/low2_b.log 2>&1
nice -n 19 node lowest.mjs low3_b 3 "$C/c3.json" 5 8000 3000 2 > out/logs/low3_b.log 2>&1
