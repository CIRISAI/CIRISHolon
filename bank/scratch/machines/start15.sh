#!/bin/bash
# start15.sh: the start commit of machine 15 (baths): the s5g branch's tip, the building line's files of the spread
# tier as they stand in its worktree, and the note BATHS.md. It pushes to a NEW branch only.
S=/tmp/claude-0/s/584917408965/scratchpad
R=/home/user/cirisai/cirisholon; K=$S/wt/b_kept
P=2c94801cb3192670506262617ecee35a951dee7d
BR=claude/water-runs-15
note=$S/tmp/machines/BATHS.md; msg=$S/tmp/machines/baths_commit.txt
[ -s "$note" ] && [ -s "$msg" ] || { echo "no note or no message"; exit 1; }
g() { git -C "$R" -c gc.auto=0 -c maintenance.auto=false "$@"; }
if g ls-remote --exit-code origin "refs/heads/$BR" > /dev/null 2>&1; then echo "the branch $BR exists already: nothing is done"; exit 1; fi
I=$S/tmp/machines/index_15
GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false read-tree "$P" || exit 1
put() {
  [ -f "$1" ] || { echo "missing $1"; exit 1; }
  mode=100644; [ -x "$1" ] && mode=100755
  b=$(g hash-object -w "$1") || exit 1
  GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false update-index --add --cacheinfo "$mode,$b,$2" || exit 1
}
while read -r f; do [ -n "$f" ] && put "$K/$f" "$f"; done <<'LIST'
engine/crates/holon-kernel-ref/src/water5.rs
engine/crates/holon-kernel-ref/src/water5/count5.rs
engine/crates/holon-kernel-ref/examples/pin5g.rs
engine/crates/holon-kernel-ref/src/water5/spread5g.rs
engine/crates/holon-kernel-ref/tests/kernel5g_ref.rs
engine/kernel/PINS5G_SHAPE.md
engine/kernel/briefs/SPREAD.md
engine/kernel/build_s5g.sh
engine/kernel/gate5g.mjs
engine/kernel/kernel_s5g.wasm
engine/kernel/map5g.json
engine/kernel/map5g.mjs
engine/kernel/pins5g.json
engine/kernel/pins5g.sha256
engine/kernel/plants5g.mjs
engine/kernel/scripts5g.mjs
engine/kernel/src_s5g/00_memory.wat
engine/kernel/src_s5g/99_water5.wat
engine/kernel/src_s5g/9z_spread5.wat
engine/kernel/step_time5g.mjs
engine/kernel/walk5g.mjs
engine/kernel/wells5g.mjs
LIST
put "$note" engine/kernel/water_runs/notes/BATHS.md
t=$(GIT_INDEX_FILE=$I git -C "$R" -c gc.auto=0 -c maintenance.auto=false write-tree) || exit 1
N=$(g log -1 --format=%an a7293fbd); E=$(g log -1 --format=%ae a7293fbd)
c=$(GIT_AUTHOR_NAME="$N" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$N" GIT_COMMITTER_EMAIL="$E" g commit-tree "$t" -p "$P" -F "$msg") || exit 1
echo "$c" > $S/tmp/machines/commit_15
g diff --stat "$P" "$c" | tail -n 28
if [ "$1" = push ]; then
  g push -q origin "${c:?no commit, nothing is pushed}:refs/heads/$BR" 2>&1 | grep -v "moved\|CIRISAI" | head -n 3
  g ls-remote origin "refs/heads/$BR" | cut -c1-12
fi
