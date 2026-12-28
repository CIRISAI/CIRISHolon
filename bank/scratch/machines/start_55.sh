#!/bin/bash
# start_55.sh: the branch claude/water-runs-55 = the working branch's tip and one commit with Brief 44 and its places
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines; N=$S/tmp/n2kernel
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_55; base=b4a191ead589f958d9242ea2b85c4c40041e3404
[ "$($G ls-remote origin refs/heads/claude/water-bench-row | cut -c1-40)" = "$base" ]
[ -z "$($G ls-remote origin refs/heads/claude/water-runs-55)" ]
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
lay() { b=$($G hash-object -w "$1"); GIT_INDEX_FILE=$I $G update-index --add --cacheinfo "100644,$b,$2"; }
lay $N/NITROGEN.md engine/kernel/briefs/NITROGEN.md
for f in pairs_N2_N2.json far_N2_N2.json; do lay $N/send/places/$f engine/kernel/water_runs/air/$f; done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n\n%s\n%s\n' "Brief 44: two nitrogen molecules, solved in the kernel" "The brief of tier S4a and the 332 places it solves, shapes alone." "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/commit55.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/commit55.txt)
echo $C > $M/commit_55; $G diff --stat $base $C | tail -n 6
for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-55" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; if [ "$($G ls-remote origin refs/heads/claude/water-runs-55 | cut -c1-40)" = "$C" ]; then echo pushed $C; break; fi; sleep $((2**i)); done
