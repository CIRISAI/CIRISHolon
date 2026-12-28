#!/bin/bash
# start_springs.sh: one commit over machine 9's tip with springv.mjs, its lists and the note, on two NEW branches
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_springs; base=$($G rev-parse origin/water-runs-9)
for n in 35 36; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
W=engine/kernel/water_runs; D=$S/tmp/gap/iceread/$W/ice
add() { local b; b=$($G hash-object -w "$1"); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,"$2"; }
add $D/springv.mjs $W/ice/springv.mjs; add $M/SPRINGS.md $W/notes/SPRINGS.md
while IFS= read -r f; do add "$f" "$W/ice/${f#$D/}"; done < <(find $D/springv -type f | sort)
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: the start of the turned chains (machines 35 and 36)" "The lists of a water of ice turned among its neighbours' own neighbours," "at three volumes, and the note of what is read on them." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/springs_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/springs_commit.txt)
echo $C > $M/commit_springs; $G diff --stat $base $C | tail -n 30
for n in 35 36; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3 || true; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12; done
