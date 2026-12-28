#!/bin/bash
# start_rings.sh: one commit over the turned chains' start with rings17.mjs and its places, on ONE new branch, 37
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_rings; base=$(cat $M/commit_springs)
for n in 37; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
W=engine/kernel/water_runs; D=$S/tmp/gap/iceread/$W/ice
add() { local b; b=$($G hash-object -w "$1"); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,"$2"; }
add $D/rings17.mjs $W/ice/rings17.mjs; add $D/springv/rings17.json $W/ice/springv/rings17.json; add $D/springv/rings17_law.json $W/ice/springv/rings17_law.json
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n\n%s\n%s\n' "Water runs: the start of the seventeen at once (machine 37)" "The places of a water of ice turned or stretched among its two rings, at" "three volumes, and law 7's own energies there." "No module of the tree takes a number from here." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/rings_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/rings_commit.txt)
echo $C > $M/commit_rings; $G diff --stat $base $C | tail -n 5
for n in 37; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3 || true; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12; done
