#!/usr/bin/env bash
# KZ's planted faults (src/ntree.rs, tests/ntree.rs): each one must turn a test of tests/ntree.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] [ONLY=<plant name>] [COPY=<empty or new directory>] engine/crates/holon-reason-train/plants_kz.sh
#
# With COPY set, the crate's Cargo.toml, src and tests at the commit (git show HEAD) are written into a one-crate workspace
# under COPY and every mutation is made there: the worktree is never mutated, so a build or a suite running in the
# worktree at the same time compiles the committed code (the attacker's finding of 2026-12-25: ag-kz-plant-gamma3
# mutated src/ntree.rs in place while ag-kz-suite2 compiled in the same worktree).
#
# The unmutated tree is run first and must be green. Then for each fault: one or more mutations of src/ntree.rs in
# place (each an exact string that must occur exactly once, else the script fails), tests/ntree.rs run through the slot
# wrapper (taken once for each fault), and src/ntree.rs restored from the commit (git show HEAD). The fault is caught when any test
# is red. src/ntree.rs must be committed and unmodified at the start; it is restored on any exit. One line a fault,
# then "N of N caught"; the exit code is 0 only when every fault is caught. Test 6 reads the two texts at their paths.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FILE="$CRATE/src/ntree.rs"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
LOGS="$CARGO_TARGET_DIR/plants_kz"
ROOT="$CRATE/../.."
if [ -n "${COPY:-}" ]; then
  ROOT="$COPY"
  mkdir -p "$COPY/crates/holon-reason-train"
  printf '[workspace]\nmembers = ["crates/holon-reason-train"]\nresolver = "2"\n\n[profile.release]\ndebug = true\n' > "$COPY/Cargo.toml"
  (cd "$CRATE" && git archive HEAD Cargo.toml src tests) | tar -x -C "$COPY/crates/holon-reason-train"
  FILE="$COPY/crates/holon-reason-train/src/ntree.rs"
fi
mkdir -p "$LOGS"
if ! git -C "$CRATE" diff --quiet -- src/ntree.rs tests/ntree.rs; then
  echo "src/ntree.rs or tests/ntree.rs has uncommitted changes: commit them first" >&2
  exit 2
fi
# restored from the commit with git show (no index lock: a git process elsewhere holding the index does not stop it)
restore() { git -C "$CRATE" show HEAD:./src/ntree.rs > "$FILE.restore" && mv "$FILE.restore" "$FILE"; }
trap restore EXIT

occurrences() {
  awk -v s="$2" 'BEGIN { n = 0 } { l = $0; while ((i = index(l, s)) > 0) { n++; l = substr(l, i + length(s)) } } END { print n }' "$1"
}

mutate() {
  local old="$1" new="$2" n
  n=$(occurrences "$FILE" "$old")
  if [ "$n" != 1 ]; then
    echo "plant mutation matches $n times, not once: $old" >&2
    exit 2
  fi
  awk -v s="$old" -v r="$new" '{ i = index($0, s); if (i > 0) { $0 = substr($0, 1, i - 1) r substr($0, i + length(s)) } print }' \
    "$FILE" > "$FILE.new" && mv "$FILE.new" "$FILE"
}

tests() {
  (cd "$ROOT" && ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= RUSTFLAGS="-C target-cpu=native" \
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 bash -c 'ulimit -v 6000000; cargo test --release -p holon-reason-train --test ntree -- --test-threads=1') \
    > "$LOGS/$1.log" 2>&1
}

if ! tests unmutated; then
  echo "the unmutated tree is red: see $LOGS/unmutated.log" >&2
  exit 2
fi
echo "unmutated: green"

N=0
CAUGHT=0
# plant NAME OLD NEW [OLD NEW ...]
plant() {
  local name="$1"
  shift
  if [ -n "${ONLY:-}" ] && [ "$ONLY" != "$name" ]; then return; fi
  N=$((N + 1))
  while [ $# -ge 2 ]; do
    mutate "$1" "$2"
    shift 2
  done
  if tests "$name"; then
    echo "plant $name: NOT caught (log $LOGS/$name.log)"
  else
    CAUGHT=$((CAUGHT + 1))
    local red
    red=$(grep -E "^test .* FAILED$|^error(\[|:)" "$LOGS/$name.log" | sed 's/ \.\.\. FAILED//' | tr '\n' ' ')
    echo "plant $name: caught (${red:-red})"
  fi
  restore
}

# the sums off by one record: pair b holds the records before record 64 b + 1
plant sums-off-by-one \
  'sums.push((cb, eb)); // the records before record r' \
  'sums.push((cb + ch, eb + ne)); // the records before record r'
# children ordered by parent only: the added byte left out of the order
plant children-by-parent-only \
  'v.sort_unstable_by_key(|k| (k.0, k.1));' \
  'v.sort_unstable_by_key(|k| (k.0, 0u8));'
# "entries less one" read as entries
plant entries-less-one \
  'f as usize + 1' \
  'f as usize'
# the side list ignored: an all-ones count read as itself
plant side-list-ignored \
  'if v == ones(w) {' \
  'if false {'
# a width one byte too small, with no side list
plant width-too-small \
  'let w = width_of(self.over, self.e);' \
  'let w = width_of(self.over, self.e).max(2) - 1;' \
  'let sn = if w == 4 { 0 } else { self.over[w - 1] };' \
  'let sn = 0;' \
  'if v >= top {' \
  'if false {'
# the walk taking the OLDEST byte first
plant walk-oldest-first \
  'let y = hist[hist.len() - l];' \
  'let y = hist[hist.len() - maxl + l - 1];'
# the root's record skipped by the walk
plant root-skipped \
  'let mut got = 1;' \
  'let mut got = 0;'
# the side lists' order not checked on open
plant side-order-unchecked \
  'if prev.is_some_and(|p| num <= p) || num as usize >= lim {' \
  'if num as usize >= lim {'
# the scan's tally of contexts with 255 children or more not raised again
plant scan-kids255 \
  '                tal[l - 1].kids255 += 1;' \
  '                tal[l - 1].kids255 += 0;'
# the reading's gamma without the discount of counts of 3 or more
plant gamma-third \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;' \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64;'
# the discounts' rule for a gamma at zero or under not applied by the tree
plant gamma-rule \
  '!(0..self.dir[l].n).all(|i| self.gamma(&d, l, i) > 0.0)' \
  '!(0..self.dir[l].n).all(|i| self.gamma(&d, l, i) > -1e300)'
# the mend after the attacker's findings: each refusal of the statement that had no test (test 8 convicts each)
# bytes after the last part accepted
plant trailing-accepted \
  'if at != buf.len() {' \
  'if false {'
# a C over 8 not refused as such
plant c-unchecked \
  'return Err(TreeError::BadHeader(format!("C = {c}")));' \
  '();'
# a W outside 1..4 not refused
plant w-unchecked \
  'if !(1..=4).contains(&d.w) {' \
  'if false {'
# a length 0 of more than the root accepted
plant root-unchecked \
  'if dir[0].n != 1 {' \
  'if false {'
# sums that disagree with the records accepted
plant sums-wrong-unchecked \
  'return Err(TreeError::SumsWrong { length: l, pair: i / SUM_EVERY });' \
  '();'
# children and entries that do not add up accepted (the guard against running over stays)
plant counts-unchecked \
  'if cb != next || eb != d.e {' \
  'if false {'
# a side list that does not name exactly the fields of all ones accepted (the reader then panics or reads wrong)
plant side-mismatch-unchecked \
  'if !tree.side_matches(l, list) {' \
  'if false {'
# children of one parent out of order accepted
plant order-children-unchecked \
  'return Err(TreeError::Order { length: l + 1, part: "children" });' \
  '();'
# entries of one context out of order accepted
plant order-entries-unchecked \
  'return Err(TreeError::Order { length: l, part: "entries" });' \
  '();'
# a count of 0 accepted
plant zero-unchecked \
  'if let Some(k) = (0..d.e).find(|&k| tree.count(l, k) == 0) {' \
  'if let Some(k) = None::<usize> {'

echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
