#!/bin/bash
# start_own.sh: one commit over the seventeen's start with the lists of triples, on ONE new branch, 38
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_own; base=$(cat $M/commit_rings)
for n in 38; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
W=engine/kernel/water_runs; D=$S/tmp/gap/iceread/$W/ice
add() { local b; b=$($G hash-object -w "$1"); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,"$2"; }
add $D/ownpull.mjs $W/ice/ownpull.mjs; for w in 0 1; do for s in 0 -0.03 0.03; do add $D/springv/own_${w}_$s.json $W/ice/springv/own_${w}_$s.json; done; done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: the start of the triples' own pull on an arm (machine 38)" "Every triple of one water of ice at rest among its two rings, at three" "volumes, with the pull that the kernel's form gives it." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/own_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/own_commit.txt)
echo $C > $M/commit_own; $G diff --stat $base $C | tail -n 8
for n in 38; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3 || true; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12; done
