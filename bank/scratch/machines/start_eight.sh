#!/bin/bash
# start_eight.sh: the start commit of line eight (machine 31): the working branch's tip plus the notes EIGHT.md and
# LAW8.md. It pushes to a NEW branch only: with the argument push it refuses if the branch exists.
S=/tmp/claude-0/s/584917408965/scratchpad
R=/home/user/cirisai/cirisholon
P=d14cdd78731f31b87fe779ca6c47c6aa46c617eb
n=31
msg=$S/tmp/machines/eight_commit.txt
for f in EIGHT.md LAW8.md; do [ -s "$S/tmp/machines/$f" ] || { echo "no $f"; exit 1; }; done
[ -s "$msg" ] || { echo "no message"; exit 1; }
g() { git -C "$R" -c gc.auto=0 -c maintenance.auto=false "$@"; }
g cat-file -e "$P^{commit}" || { echo "the parent is not in this repository"; exit 1; }
I=$S/tmp/machines/index_eight
[ -e "$I" ] && mv -f "$I" "$I.old"
GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false read-tree "$P" || exit 1
for f in EIGHT.md LAW8.md; do
  b=$(g hash-object -w "$S/tmp/machines/$f") || exit 1
  GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false update-index --add --cacheinfo "100644,$b,engine/kernel/water_runs/notes/$f" || exit 1
done
t=$(GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false write-tree) || exit 1
N=$(g log -1 --format=%an a7293fbd); E=$(g log -1 --format=%ae a7293fbd)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" g commit-tree "$t" -p "$P" -F "$msg") || exit 1
echo "$c" > $S/tmp/machines/commit_eight
g diff --stat "$P" "$c" | tail -n 4
if [ "$1" = push ]; then
  if g ls-remote --exit-code origin "refs/heads/claude/water-runs-$n" > /dev/null 2>&1; then echo "the branch claude/water-runs-$n exists already: nothing is pushed"; exit 1; fi
  g push -q origin "${c:?no commit, nothing is pushed}:refs/heads/claude/water-runs-$n" 2>&1 | grep -v "moved\|CIRISAI\|remote:" | head -n 3
  g ls-remote origin "refs/heads/claude/water-runs-$n" | cut -c1-12
fi
