#!/usr/bin/env bash
# law 7's least forms of two to six lone waters, one after another on one processor
cd "$(dirname "${BASH_SOURCE[0]}")"; export TRIAL_ROOT="${TRIAL_ROOT:-/root/trial}" PATH="/root/bin:$PATH"
for kt in "2 20" "3 40" "4 150" "5 300" "6 800"; do set -- $kt; nice -n 19 node cluster.mjs "c$1" "$1" --tries "$2" > "out/logs/c$1.log" 2>&1; done
