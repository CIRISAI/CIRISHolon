#!/bin/bash
# NU-PASS-2 driver: the gates in the stake's order, then the read twice; one log a stage in logs/, and logs/run.txt whose last
# line is DONE or FAILED <stage>. Each stage is its own scheduler job.
# usage: run.sh <repo worktree> <referee> <planted referee> <scratch dir>
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REPO="$1"; REF="$2"; REFP="$3"; S="$4"
KD="$REPO/engine/kernel/openl/out"; L="$HERE/logs"; mkdir -p "$L"; RUN="$L/run.txt"; : > "$RUN"
GS() { ~/.local/bin/grace-sched run --owner holon --kind "c118 nu-pass2 $1" --peak 1 --priority low --wait 86400 --timeout 14400 -- nice -n 19 "${@:2}"; }
stage() { local st="$1"; shift; echo "== $st $(date -u +%FT%TZ)" >> "$RUN"
  for try in 1 2 3; do GS "$st" "$@" > "$L/$st.txt" 2>&1; rc=$?; [ $rc -ne 75 ] && break; done
  tail -n 1 "$L/$st.txt" >> "$RUN"; [ $rc -eq 0 ] || { echo "FAILED $st" >> "$RUN"; exit 1; }; }
got=$(sha256sum "$KD/lanel.wasm" | cut -d' ' -f1)
[ "$got" = df62b7af84ad037168b6ee6295e9653a2e86ca21d353d38de01e249204a03f92 ] || { echo "FAILED tier: module $got" >> "$RUN"; exit 1; }
echo "module $got" >> "$RUN"
stage tier bash -c "bash '$REPO/engine/kernel/openl/run_gates.sh' '$REF' '$REFP' '$S/g' '$L/tier_gates.log'; tail -n 1 '$L/tier_gates.log'; grep -q '^DONE$' '$L/tier_gates.log'"
for st in ring band whole free edgetrace; do stage "$st" node "$HERE/pass2.mjs" "$st" "$KD"; done
stage read1 node "$HERE/pass2.mjs" read "$KD"
stage read2 node "$HERE/pass2.mjs" read "$KD"
host() { grep -v "^grace-sched:" "$1"; }   # amendment 1: the host's lines
if cmp -s <(host "$L/read1.txt") <(host "$L/read2.txt"); then echo "read twice: byte-equal ($(host "$L/read1.txt" | sha256sum | cut -c1-16))" >> "$RUN"; else echo "read twice: DIFFER" >> "$RUN"; echo "FAILED replay" >> "$RUN"; exit 1; fi
echo DONE >> "$RUN"
