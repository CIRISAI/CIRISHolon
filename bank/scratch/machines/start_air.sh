#!/bin/bash
# start_air.sh: one commit over main with the places of air's pairs; on claude/water-runs-air and on the new branches 44 and 45
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_air; base=aba36221510b54bd0ad713dee381fc66eb9c6bad
for n in 44 45; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
for f in $S/tmp/air/lists/pairs_*.json $S/tmp/air/lengths.json; do b=$($G hash-object -w $f); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,engine/kernel/water_runs/air/$(basename $f); done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: the places of the pairs of air's molecules" "Nitrogen, oxygen and argon beside each other and beside a water, 1,454 places drawn" "evenly over the turns and over the gap between the two. The two bonds' lengths are" "the solves' own mean lengths. No measured value of a gas is in a list." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/air_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/air_commit.txt)
echo $C > $M/commit_air; $G diff --stat $base $C | tail -n 12
for n in air 44 45; do for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12 | grep . && break; sleep $((i*4)); done; done
