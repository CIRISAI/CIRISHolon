#!/bin/bash
# start_drawn.sh: one commit over main with 3,000 fours drawn by their weight, on its own branch
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_drawn; base=aba36221510b54bd0ad713dee381fc66eb9c6bad
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
for f in list_ice240_11:drawn_ice240 list_liq300_12:drawn_liq300; do
  b=$($G hash-object -w $S/tmp/crowd/third/${f%%:*}.json); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,engine/kernel/water_runs/fours/${f##*:}.json
done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: 3,000 fours of waters drawn by their weight" "1,500 of ice at 240 K and 1,500 of the liquid at 300 K, each with the chance it was" "drawn at, so that a sum over them stands for every four within 11 bohr of a water." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/drawn_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/drawn_commit.txt)
echo $C > $M/commit_drawn; $G diff --stat $base $C | tail -n 4
for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-drawn" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; $G ls-remote origin refs/heads/claude/water-runs-drawn | cut -c1-12 | grep . && break; sleep $((i*4)); done
