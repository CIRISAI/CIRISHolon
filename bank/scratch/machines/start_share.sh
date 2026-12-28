#!/bin/bash
# start_share.sh COMMIT N [N ...]: start helper branches claude/water-runs-N at an existing commit of another
# line (its shares stand in that commit). NEW branches only: it refuses if any of them exists. With DRY=1 it
# only says what it would push.
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon
g() { git -C "$R" -c gc.auto=0 -c maintenance.auto=false "$@"; }
c=$1; shift
[ -n "$c" ] && [ $# -ge 1 ] || { echo "usage: start_share.sh COMMIT N [N ...]"; exit 1; }
full=$(g rev-parse --verify "$c^{commit}" 2>/dev/null) || { echo "no such commit here: fetch its branch by name first"; exit 1; }
for n in "$@"; do
  if g ls-remote --exit-code origin "refs/heads/claude/water-runs-$n" > /dev/null 2>&1; then echo "the branch claude/water-runs-$n exists already: nothing is pushed"; exit 1; fi
done
for n in "$@"; do
  if [ -n "$DRY" ]; then echo "would push $full to claude/water-runs-$n"; continue; fi
  g push -q origin "${full:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3
  g ls-remote origin "refs/heads/claude/water-runs-$n" | cut -c1-12
done
