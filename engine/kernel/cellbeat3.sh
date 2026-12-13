#!/bin/bash
# CELL-BEAT-3 (campaign 38; conformance/unify/CELL_BEAT3_STAKE.md): the row sums of arm E on the fork of the read-on tier
# for chains of 192 sites (SPEC_CELL_ON_AMEND1.md), cheapest first, resumable (each row is appended as it is taken, and a
# job skips the rows its file holds). Forked from cellbeat2_amend1.sh. Every job goes through the machine's scheduler.
# usage: cellbeat3.sh <sum dir> <threads> <peak GB> [axis]
# The sums at G = 128 with chains of 192 are taken on one axis, the one whose step from 96 to 192 sites is largest at
# G = 64 at delta_3 (the stake's G6E): give it as the fourth argument once the G = 64 sums at 192 sites are in.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
D="$1"; T="${2:-4}"; PEAK="${3:-0.5}"; AX="${4:-}"
SCHED="${GRACE_SCHED:-$HOME/.local/bin/grace-sched}"
mkdir -p "$D"
chunks() { local g="$1" n="$2" i; for ((i = 0; i < g; i += n)); do echo "$i:$((i + n))"; done; }
{
  # P6's chains of 12 and G6E's of 48 at delta_3
  for c in 12 48; do for a in 0 1 2; do echo "0:64 sum E3 0 $a 64 16 $c"; done; done
  # g 64, lcap 96: the three strengths and arm EQ from the beat's start; G7E's shifted starts; plant P7
  for X in E3 E1 E2 EQ; do for a in 0 1 2; do for r in $(chunks 64 32); do echo "$r sum $X 0 $a 64 16 96"; done; done; done
  for X in E3 E1; do for t in 5 10; do for a in 0 1 2; do for r in $(chunks 64 32); do echo "$r sum $X $t $a 64 16 96"; done; done; done; done
  for X in E3P7 E1P7; do for t in 0 5 10; do for a in 0 1 2; do for r in $(chunks 64 32); do echo "$r sum $X $t $a 64 16 96"; done; done; done; done
  # the mean kept length over the grid of 128
  for X in E1 E2 E3; do echo "- wsum $X 128"; done
  # g 64, lcap 192 at delta_3 and delta_1
  for X in E3 E1; do for a in 0 1 2; do for r in $(chunks 64 16); do echo "$r sum $X 0 $a 64 16 192"; done; done; done
  # g 128, lcap 96: the staked resolution, the three strengths and the wear's own share at delta_3
  for X in E3 E1 E2 E3W; do for a in 0 1 2; do for r in $(chunks 128 32); do echo "$r sum $X 0 $a 128 16 96"; done; done; done
  # lfac 32 at lcap 192, g 64, delta_3
  for a in 0 1 2; do for r in $(chunks 64 8); do echo "$r sum E3 0 $a 64 32 192"; done; done
  # g 128, lcap 192 on the one axis
  if [ -n "$AX" ]; then for r in $(chunks 128 8); do echo "$r sum E3 0 $AX 128 16 192"; done; fi
} > "$D/jobs.txt"
echo "jobs $(wc -l < "$D/jobs.txt"), threads $T, peak $PEAK GB, started $(date -Is)"
export HERE D PEAK SCHED
job() {
  local r="$1"; shift
  local kind="cellbeat3 $*"
  if "$SCHED" run --owner holon --kind "$kind" --peak "$PEAK" --priority low --wait 86400 --timeout 14400 -- \
      nice -n 19 env CELL2_FORK=192 CELL2_ROWS="${r/-/0:1000000}" node "$HERE/cellbeat2.mjs" "$@" "$D" >> "$D/sched_log.txt" 2>&1; then
    echo "done $r $* $(date +%H:%M:%S)"
  else
    echo "FAILED $r $* (status $?) $(date +%H:%M:%S)"
  fi
}
export -f job
xargs -P "$T" -L 1 bash -c 'job "$@"' _ < "$D/jobs.txt"
echo "CELLBEAT3-SUMS-DONE $(date -Is)"
