#!/bin/bash
# start_values.sh: the start commit of the lines of other values (machines 16 to 21): machine 15's start commit
# (the spread tier's second edition and the notes) plus the notes VALUES.md and BATHS2.md. It pushes to NEW
# branches only: with the argument push it refuses if any of the six exists.
S=/tmp/claude-0/s/584917408965/scratchpad
R=/home/user/cirisai/cirisholon
P=c2e66ecc20139b355ddc4ac6ff12e29d045e9776
msg=$S/tmp/machines/values_commit.txt
for f in VALUES.md BATHS2.md; do [ -s "$S/tmp/machines/$f" ] || { echo "no $f"; exit 1; }; done
[ -s "$msg" ] || { echo "no message"; exit 1; }
g() { git -C "$R" -c gc.auto=0 -c maintenance.auto=false "$@"; }
I=$S/tmp/machines/index_values
GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false read-tree "$P" || exit 1
for f in VALUES.md BATHS2.md; do
  b=$(g hash-object -w "$S/tmp/machines/$f") || exit 1
  GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false update-index --add --cacheinfo "100644,$b,engine/kernel/water_runs/notes/$f" || exit 1
done
t=$(GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false write-tree) || exit 1
N=$(g log -1 --format=%an a7293fbd); E=$(g log -1 --format=%ae a7293fbd)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" g commit-tree "$t" -p "$P" -F "$msg") || exit 1
echo "$c" > $S/tmp/machines/commit_values
g diff --stat "$P" "$c" | tail -n 4
if [ "$1" = push ]; then
  for n in 16 17 18 19 20 21; do
    if g ls-remote --exit-code origin "refs/heads/claude/water-runs-$n" > /dev/null 2>&1; then echo "the branch claude/water-runs-$n exists already: nothing is pushed"; exit 1; fi
  done
  for n in 16 17 18 19 20 21; do
    g push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "moved\|CIRISAI" | head -n 3
    g ls-remote origin "refs/heads/claude/water-runs-$n" | cut -c1-12
  done
fi
