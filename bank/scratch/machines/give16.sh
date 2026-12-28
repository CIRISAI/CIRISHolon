#!/bin/bash
# give16.sh MACHINE LIST MESSAGE-FILE : a list of lists/ on a machine's branch with turn.sh and the law's own triples for the wider space; FILES (pairs "from to") may follow
git() { command git -c gc.auto=0 -c maintenance.auto=false "$@"; }
S=/tmp/claude-0/s/584917408965/scratchpad
m=$1; l=$2; msg=$3; shift 3
[ -s "$msg" ] && [ -s "$S/tmp/machines/lists/$l.list" ] || { echo "no message or no list"; exit 1; }
W=engine/kernel/water_runs; cd "$S/wt/tip" || exit 1
git fetch -q origin "claude/water-runs-$m:refs/remotes/origin/water-runs-$m" 2>/dev/null
export GIT_INDEX_FILE=$S/tmp/machines/index$m
git read-tree "origin/water-runs-$m"
put() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo "100644,$b,$W/$2"; }
put "$S/tmp/law7/map_w.json" wide/map.json; put "$S/tmp/machines/turn.sh" turn.sh; put "$S/tmp/machines/lists/$l.list" "$l.list"
while [ $# -ge 2 ]; do put "$1" "$2"; shift 2; done
t=$(git write-tree); N=$(git log -1 --format=%an); E=$(git log -1 --format=%ae)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" git commit-tree "$t" -p "origin/water-runs-$m" -F "$msg")
unset GIT_INDEX_FILE
git diff --stat "origin/water-runs-$m" "$c" | tail -n 8
git push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$m" 2>&1 | grep -v "moved\|CIRISAI" | head -3
git ls-remote origin "refs/heads/claude/water-runs-$m" | cut -c1-8
