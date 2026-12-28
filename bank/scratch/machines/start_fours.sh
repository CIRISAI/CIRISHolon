#!/bin/bash
# start_fours.sh: one commit over main with the three files of places and the note, on two NEW branches
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_fours; base=aba36221510b54bd0ad713dee381fc66eb9c6bad
for n in 33 34; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
W=engine/kernel/water_runs
b=$($G rev-parse origin/water-runs-9:$W/ice/frames/rest.json); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,$W/ice/frames/rest.json
for f in ice240 liq300; do b=$($G rev-parse origin/water-runs-6:$W/arms/runs/$f.json); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,$W/arms/runs/$f.json; done
b=$($G hash-object -w $M/FOURS.md); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,$W/notes/FOURS.md
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: the start of the fourth water (machines 33 and 34)" "The places of ice at rest, ice at 240 K and the liquid at 300 K, and the" "note of what is read on them: what four waters hold past their triples." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/fours_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/fours_commit.txt)
echo $C > $M/commit_fours; $G diff --stat $base $C | tail -n 6
for n in 33 34; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3 || true; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12; done
