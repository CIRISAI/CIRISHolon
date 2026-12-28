#!/bin/bash
# start_law8.sh: one commit over the tools branch's last with the final law's two modules on trial and the runner of their walks
set -e
S=/tmp/claude-0/s/584917408965/scratchpad; R=/home/user/cirisai/cirisholon; M=$S/tmp/machines; K=$S/tmp/walks/k/engine/kernel
G="git -C $R -c gc.auto=0 -c maintenance.auto=false"; I=$M/index_law8; $G fetch -q origin claude/water-runs-props:refs/remotes/origin/water-runs-props; base=$($G rev-parse origin/water-runs-props)
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I $G read-tree $base
for f in "$@"; do b=$($G hash-object -w $K/water_runs/$f); mode=100644; case $f in *.sh) mode=100755;; esac; GIT_INDEX_FILE=$I $G update-index --add --cacheinfo $mode,$b,engine/kernel/water_runs/$f; done
T=$(GIT_INDEX_FILE=$I $G write-tree)
printf '%s\n\n%s\n\n%s\n%s\n' "$SUBJECT" "$BODY" "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1" > $M/law8_commit.txt
an="$($G log -1 --format=%an a7293fbd)"; ae="$($G log -1 --format=%ae a7293fbd)"
C=$(GIT_AUTHOR_NAME="$an" GIT_AUTHOR_EMAIL="$ae" GIT_COMMITTER_NAME="$an" GIT_COMMITTER_EMAIL="$ae" $G commit-tree $T -p $base -F $M/law8_commit.txt)
echo $C > $M/commit_law8; $G diff --stat $base $C | tail -n 8
for i in 1 2 3 4; do $G push -q origin "${C:?no commit}:refs/heads/claude/water-runs-props" 2>&1 | grep -v "remote:\|moved\|CIRISAI" | head -n 3; if [ "$($G ls-remote origin refs/heads/claude/water-runs-props | cut -c1-40)" = "$C" ]; then echo pushed $C; break; fi; sleep $((2**i)); done
