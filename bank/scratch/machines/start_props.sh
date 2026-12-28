#!/bin/bash
# start_props.sh: one commit over machine 40's last with the host that reads every value from one walk; on its own branch
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines; K=$S/tmp/walks/k/engine/kernel
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_props; base=$($G rev-parse origin/water-runs-40)
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
for f in crowd/props/props5g.mjs crowd/props/props_read.mjs crowd/props/PROPS.md crowd/props/run.sh values/shape/shape_read.mjs values/shape/rows.mjs; do
  b=$($G hash-object -w $K/water_runs/$f); mode=100644; case $f in *.sh) mode=100755;; esac
  GIT_INDEX_FILE=$I $G update-index --add --cacheinfo $mode,$b,engine/kernel/water_runs/$f
done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: one host that reads every value of a slab from one walk" "Density, potential, the three counts of neighbours, the pull of a face and what" "another law's module holds at the same places, for the trial law and for law 7." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/props_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/props_commit.txt)
echo $C > $M/commit_props; $G diff --stat $base $C | tail -n 8
for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-props" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; $G ls-remote origin refs/heads/claude/water-runs-props | cut -c1-12 | grep . && break; sleep $((i*4)); done
