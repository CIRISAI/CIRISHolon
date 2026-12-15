#!/bin/bash
# NU-PASS-2 amendment 1: the read-twice comparison made again on the two reads on file; appends to logs/run.txt.
set -uo pipefail
L=$(cd "$(dirname "$0")" && pwd)/logs; RUN="$L/run.txt"
host() { grep -v "^grace-sched:" "$1"; }
echo "== compare (amendment 1) $(date -u +%FT%TZ)" >> "$RUN"
if cmp -s <(host "$L/read1.txt") <(host "$L/read2.txt"); then echo "read twice: byte-equal ($(host "$L/read1.txt" | sha256sum | cut -c1-16))" >> "$RUN"; echo DONE >> "$RUN"; else echo "read twice: DIFFER" >> "$RUN"; echo "FAILED replay" >> "$RUN"; exit 1; fi
