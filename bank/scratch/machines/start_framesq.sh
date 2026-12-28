#!/bin/bash
# start_framesq.sh: one commit over the tools branch with the spread walk's kept frames in both phases
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_framesq
$G fetch -q origin claude/water-runs-props:refs/remotes/origin/water-runs-props; base=$($G rev-parse origin/water-runs-props)
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
for f in frames_ice240q.json frames_liq300q.json; do
  b=$($G hash-object -w $S/tmp/quiver/$f); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,engine/kernel/s4s_runs/$f
done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: kept frames of the spread walk, ice at 240 K and the liquid at 300 K" "Law 7 under kernel_s5g.wasm: two walks a phase, 600 waters, eight draws a walk," "both sides of every draw. The level's line of tier S4s is formed on them" "(briefs/SHARED.md, B7)." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/framesq_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/framesq_commit.txt)
echo $C > $M/commit_framesq; $G diff --stat $base $C | tail -n 3
for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-props" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; $G ls-remote origin refs/heads/claude/water-runs-props | cut -c1-12 | grep . && break; sleep $((i*4)); done
