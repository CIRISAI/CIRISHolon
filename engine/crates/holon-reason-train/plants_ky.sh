#!/usr/bin/env bash
# KY's planted faults (src/nky.rs, with the functions of src/ncost.rs and src/ntree.rs it composes): each one must turn
# a test of src/nky.rs's tests red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_ky.sh
#
# The unmutated tree is run first and must be green. Then for each fault: one mutation of one file in place (an exact
# string that must occur exactly once, else the script fails), the tests of src/nky.rs run through the slot wrapper
# (taken once for each fault), and the file restored with git checkout. The fault is caught when any test is red.
# src/nky.rs, src/ncost.rs and src/ntree.rs must be committed and unmodified at the start; they are restored on any
# exit. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
LOGS="$CARGO_TARGET_DIR/plants_ky"
mkdir -p "$LOGS"
FILES="src/nky.rs src/ncost.rs src/ntree.rs"
# shellcheck disable=SC2086
if ! git -C "$CRATE" diff --quiet -- $FILES; then
  echo "one of $FILES has uncommitted changes: commit them first" >&2
  exit 2
fi
# shellcheck disable=SC2086
restore() { git -C "$CRATE" checkout -- $FILES; }
trap restore EXIT

occurrences() {
  awk -v s="$2" 'BEGIN { n = 0 } { l = $0; while ((i = index(l, s)) > 0) { n++; l = substr(l, i + length(s)) } } END { print n }' "$1"
}

mutate() {
  local file="$CRATE/$1" old="$2" new="$3" n
  n=$(occurrences "$file" "$old")
  if [ "$n" != 1 ]; then
    echo "plant mutation matches $n times, not once, in $1: $old" >&2
    exit 2
  fi
  awk -v s="$old" -v r="$new" '{ i = index($0, s); if (i > 0) { $0 = substr($0, 1, i - 1) r substr($0, i + length(s)) } print }' \
    "$file" > "$file.new" && mv "$file.new" "$file"
}

tests() {
  (cd "$CRATE/../.." && ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= RUSTFLAGS="-C target-cpu=native" \
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 bash -c 'ulimit -v 6000000; cargo test --release -p holon-reason-train --lib nky:: -- --test-threads=1') \
    > "$LOGS/$1.log" 2>&1
}

if ! tests unmutated; then
  echo "the unmutated tree is red: see $LOGS/unmutated.log" >&2
  exit 2
fi
echo "unmutated: green ($(grep -c '^test nky::.* ok$' "$LOGS/unmutated.log") tests)"

N=0
CAUGHT=0
# plant NAME FILE OLD NEW
plant() {
  local name="$1"
  N=$((N + 1))
  mutate "$2" "$3" "$4"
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

# a wrong width in bytes(s): W_l + 1
plant width-wrong src/nky.rs \
  'ntree::dirs(&tab).iter().map(|d| d.w).collect()' \
  'ntree::dirs(&tab).iter().map(|d| d.w + 1).collect()'
# the record's three bytes left out of bytes(s)
plant record-left-out src/nky.rs \
  'Some(i) => rec[l] + (1 + w[l])' \
  'Some(i) => (1 + w[l])'
# KR's bytes (KNT1) in the order in place of the tree's
plant knt1-bytes-in-order src/nky.rs \
  'let (bytes, widths) = tree_bytes(t, kc);' \
  'let (bytes, widths) = (ncost::bytes_of(t).0, widths_of(kc));'
# the tie rule reversed: the greatest n(s) first on a tie
plant tie-reversed src/ncost.rs \
  '.then(self.n.cmp(&o.n))' \
  '.then(o.n.cmp(&self.n))'
# the cost taken with the wrong sign
plant cost-sign src/ncost.rs \
  's += lev.count[k] as f64 * (kp[l][k].log2() - kp[l - 1][k1].log2());' \
  's += lev.count[k] as f64 * (kp[l - 1][k1].log2() - kp[l][k].log2());'
# a context made removable while one longer context that ends in it is kept
plant removable-early src/ncost.rs \
  'if self.kids[l - 1][j] == 0 {' \
  'if self.kids[l - 1][j] <= 1 {'
# the stop one removal late
plant stop-late src/nky.rs \
  '    Ok(m)' \
  '    Ok(m + 1)'
# the budget compared against the first tree alone
plant budget-one-tree src/ntree.rs \
  'position(|&s| s as usize + sc.plain <= budget)' \
  'position(|&s| s as usize <= budget)'
# the trees' reading without the discount of counts of 3 or more
plant tree-reading src/ntree.rs \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;' \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64;'
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
