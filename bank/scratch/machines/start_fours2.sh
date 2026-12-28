#!/bin/bash
# start_fours2.sh: one commit over main with the list of 840 fours, on NEW branches 42 and 43
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_fours2; base=aba36221510b54bd0ad713dee381fc66eb9c6bad
for n in 42 43; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
b=$($G hash-object -w $S/tmp/crowd/second/list2.json); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,engine/kernel/water_runs/fours/list2.json
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n\n%s\n%s\n' "Water runs: the start of the fours at second order (machines 42 and 43)" "The places of 840 bonded fours of ice and of the liquid, to be solved at three" "volumes. No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/fours2_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/fours2_commit.txt)
echo $C > $M/commit_fours2; $G diff --stat $base $C | tail -n 3
for n in 42 43; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3 || true; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12; done
