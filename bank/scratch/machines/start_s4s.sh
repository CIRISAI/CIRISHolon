#!/bin/bash
# start_s4s.sh: one commit over the working branch with the brief, the solve's host, the places and the kept frames of tier S4s; on the branches of the builder and of its helpers
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_s4s; base=456234eaa4faae5f5853351f31f5b3f2b8657ff3
for n in "$@"; do if $G ls-remote --exit-code origin refs/heads/claude/water-runs-$n > /dev/null 2>&1; then echo "branch $n exists: nothing is pushed"; exit 1; fi; done
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
put() { b=$($G hash-object -w "$1"); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo 100644,$b,engine/kernel/$2; }
A=$S/tmp/gap/iceread/engine/kernel/water_runs/arms/runs
put $S/tmp/s4s/SHARED.md briefs/SHARED.md; put $S/tmp/s4s/run4s.mjs run4s.mjs; put $S/tmp/s4s/places.json s4s_runs/places.json; put $A/ice240.json s4s_runs/frames_ice240.json; put $A/liq300.json s4s_runs/frames_liq300.json
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n%s\n%s\n%s\n\n%s\n%s\n' "S4s, the arms' shared answer: its brief, its solves' host and its places" "What a molecule's neighbours add to the pull on its arms when their own arms stand" "longer, solved by the kernel at 48 places of kept frames, answered once and laid on" "the words of the pairs and the triples. The host of the solves stands; the module, its" "referee and its gate are to be built from the brief." > /dev/null
{ echo "S4s: the brief of the arms' shared answer, its solves' host and its places"; echo; echo "What a molecule's neighbours add to the pull on its arms when their own arms stand"; echo "longer: solved by the kernel at 48 places of kept frames, answered once, and laid on the"; echo "words of the pairs and the triples. The host of the solves stands here. The module, its"; echo "referee and its gate are built from the brief."; echo; echo "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; echo "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1"; } > $M/s4s_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/s4s_commit.txt)
echo $C > $M/commit_s4s; $G diff --stat $base $C | tail -n 8
for n in "$@"; do for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; $G ls-remote origin refs/heads/claude/water-runs-$n | cut -c1-12 | grep . && break; sleep $((i*4)); done; done
