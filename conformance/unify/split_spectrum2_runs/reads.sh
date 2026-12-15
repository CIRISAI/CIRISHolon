#!/bin/bash
# SPLIT-SPECTRUM-2: the raw read twice in order, then the read; a marker at the end.
set -u
B=/home/emoore/CIRISHolon/.claude/target-higgs/release/examples/split_spectrum2
D="$(cd "$(dirname "$0")" && pwd)"
nice -n 19 "$B" raw > "$D/READ_raw_1.txt" 2>&1
nice -n 19 "$B" raw > "$D/READ_raw_2.txt" 2>&1
nice -n 19 "$B" read > "$D/READ.txt" 2>&1
echo "READS DONE" > "$D/READS.status"
