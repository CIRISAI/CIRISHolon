#!/bin/bash
# the lead's watch, second form: a change of a local line's state, the tips of the branches of machines 9, 14, 31 and 32
# 15, the end of the trial walk at 22.3 A, the reference table's files, and the queue's length
S=/tmp/claude-0/s/584917408965/scratchpad; M=/home/user/cirisai/cirisholon
declare -A last
n=0
while true; do
  for l in kept count ring w15 pieces; do
    f=$S/tmp/gap/build/$l/REPORT.md
    [ -f "$f" ] || continue
    s=$(grep -m1 -i '^state\|^\*\*state\|State at\|State of this file\|^State:' "$f" 2>/dev/null | cut -c1-230)
    if [ "$s" != "${last[$l]}" ]; then
      [ -n "${last[$l]+x}" ] && echo "$(date -u +%H:%M) $l: $s"
      last[$l]="$s"
    fi
  done
  f=$S/tmp/gap/walk/t5_22.3.txt
  if [ -f "$f" ] && [ -z "${last[trial]}" ] && grep -q '^{"name"' "$f" 2>/dev/null; then
    echo "$(date -u +%H:%M) trial walk t5_22.3 ended: $(grep '^{"name"' "$f" | cut -c1-200)"; last[trial]=1
  fi
  for f in "$S"/tmp/gap/lit/values/*.md; do
    [ -f "$f" ] || continue
    k="v_$f"
    if [ -z "${last[$k]}" ]; then echo "$(date -u +%H:%M) reference file written: $(basename "$f")"; last[$k]=1; fi
  done
  if [ $((n % 6)) = 0 ]; then
    t=$(git -C "$M" -c gc.auto=0 -c maintenance.auto=false ls-remote origin refs/heads/claude/water-runs-9 \
        refs/heads/claude/water-runs-31 refs/heads/claude/water-runs-32 refs/heads/claude/water-runs-33 refs/heads/claude/water-runs-34 refs/heads/claude/water-runs-35 refs/heads/claude/water-runs-36 2>/dev/null | awk '{print substr($2,30) ":" substr($1,1,9)}' || true)
    for x in $t; do
      b=${x%%:*}; h=${x##*:}
      if [ "$h" != "${last[b_$b]}" ]; then
        [ -n "${last[b_$b]+x}" ] && echo "$(date -u +%H:%M) machine $b pushed $h"
        last[b_$b]="$h"
      fi
    done
  fi
  n=$((n+1))
  if [ $((n % 60)) = 0 ]; then
    w=$(ps -eo args= | grep "bin/slot" | grep -v grep | wc -l)
    echo "$(date -u +%H:%M) queue: $w jobs running or waiting"
  fi
  sleep 15
done
