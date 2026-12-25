#!/usr/bin/env bash
# KL's planted faults (src/kl.rs, src/u1.rs, src/ntable.rs; engine/kernel/reason/kl_bar.mjs): each one must turn a
# test of tests/kl.rs or of engine/kernel/reason/kl_bar.test.mjs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kl.sh
#
# The files mutated must be committed and clean. The unmutated tree is run first (tests/kl.rs and kl_bar.test.mjs)
# and must be green. For each fault one file is mutated in place (an exact string that must occur exactly once in it,
# else the script stops) and its test is run through the slot wrapper, taken once for each fault; then the file is
# restored with `git checkout`. The fault is caught when any test is red. One line a fault, then "N of N caught"; the
# exit code is 0 only when every fault is caught.
#
# PLANTS="<name> <name> ..." runs the unmutated tree and only the faults named (each name must be a plant's, else the
# script stops before any run); unset, every fault runs. A run of a subset is a whole run for the faults it names: a
# test added later only adds assertions, so a fault caught before stays caught.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BAR="$CRATE/../../kernel/reason"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
LOGS="$CARGO_TARGET_DIR/plants_kl"
mkdir -p "$LOGS"
cd "$CRATE" || exit 2
if [ -n "${PLANTS:-}" ]; then
  for p in $PLANTS; do
    grep -q -E "^plant (rust|node) $p " "$CRATE/plants_kl.sh" || { echo "PLANTS names $p, which is no plant here" >&2; exit 2; }
  done
fi
for f in src/kl.rs src/u1.rs src/ntable.rs "$BAR/kl_bar.mjs"; do
  git diff --quiet HEAD -- "$f" || { echo "$f has uncommitted changes: commit it first" >&2; exit 2; }
done
CURRENT=""
restore() { [ -n "$CURRENT" ] && git checkout -q -- "$CURRENT"; CURRENT=""; }
trap restore EXIT

occurrences() {
  awk -v s="$2" 'BEGIN { n = 0 } { l = $0; while ((i = index(l, s)) > 0) { n++; l = substr(l, i + length(s)) } } END { print n }' "$1"
}

mutate() {
  local file="$1" old="$2" new="$3" n
  n=$(occurrences "$file" "$old")
  if [ "$n" != 1 ]; then
    echo "plant mutation matches $n times in $file, not once: $old" >&2
    exit 2
  fi
  CURRENT="$file"
  awk -v s="$old" -v r="$new" '{ i = index($0, s); if (i > 0) { $0 = substr($0, 1, i - 1) r substr($0, i + length(s)) } print }' \
    "$file" > "$file.new" && cat "$file.new" > "$file" && rm -f "$file.new"
}

rust_tests() {
  ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= CARGO_TARGET_DIR="$CARGO_TARGET_DIR" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    RUSTFLAGS="${RUSTFLAGS:-}" cargo test --release -p holon-reason-train --test kl -- --test-threads=1 > "$LOGS/$1.log" 2>&1
}

node_tests() {
  ${SLOT:+env SLOTS=2 "$SLOT"} node "$BAR/kl_bar.test.mjs" > "$LOGS/$1.log" 2>&1
}

if ! rust_tests unmutated-rust; then
  echo "the unmutated tree is red: see $LOGS/unmutated-rust.log" >&2
  exit 2
fi
if ! node_tests unmutated-node; then
  echo "the unmutated tool is red: see $LOGS/unmutated-node.log" >&2
  exit 2
fi
echo "unmutated tree: green (tests/kl.rs and kl_bar.test.mjs)"
[ -n "${PLANTS:-}" ] && echo "faults run: $PLANTS"

N=0
CAUGHT=0
plant() {
  local kind="$1" name="$2" file="$3" old="$4" new="$5"
  if [ -n "${PLANTS:-}" ] && ! printf ' %s ' $PLANTS | grep -q -F " $name "; then return 0; fi
  N=$((N + 1))
  mutate "$file" "$old" "$new"
  if "${kind}_tests" "$name"; then
    echo "plant $name: NOT caught (log $LOGS/$name.log)"
  else
    CAUGHT=$((CAUGHT + 1))
    local red
    red=$(grep -E "^test .* FAILED$|^error(\[|:)|^FAILED: " "$LOGS/$name.log" | sed 's/ \.\.\. FAILED//' | tr '\n' ' ')
    echo "plant $name: caught (${red:-red})"
  fi
  restore
}

# the windows of 128 bytes, not 129
plant rust window-127 src/kl.rs \
  'pub const W: usize = 128;' \
  'pub const W: usize = 127;'
# a place's history reaching four bytes before its window's start
plant rust history-before src/kl.rs \
  'let from = if stream { 0 } else { w.start };' \
  'let from = if stream { 0 } else { w.start.saturating_sub(4) };'
# the layout's next window starting one character late (a character never counted)
plant rust layout-skip src/u1.rs \
  'k = last_whole;' \
  'k = last_whole + 1;'
# a counted character's first byte never charged
plant rust byte-skipped src/kl.rs \
  'for j in range.clone() {' \
  'for j in range.clone().skip(1) {'
# a block read one byte late
plant rust block-late src/kl.rs \
  'offset: num(f[2])?,' \
  'offset: num(f[2])? + 1,'
# the character count of a block not checked
plant rust count-unchecked src/kl.rs \
  'if n != r.chars {' \
  'if n == usize::MAX {'
# John appended to the text counted
plant rust held-appended src/kl.rs \
  'Ok(ntable::count(&[train], 0, c))' \
  'Ok(ntable::count(&[train, held], 0, c))'
# the held text not refused
plant rust held-not-refused src/kl.rs \
  'if sha256::hex(train) == sha256::hex(held) {' \
  'if sha256::hex(train) == "" {'
# the standard error without n / (n - 1)
plant rust se-no-n src/kl.rs \
  '(n as f64 / (n as f64 - 1.0) * ss)' \
  '(1.0 * ss)'
# the bits over one character more
plant rust bits-denominator src/kl.rs \
  'let big_b = b / cf;' \
  'let big_b = b / (cf + 1.0);'
# the packed file's counts written with their lowest bit set
plant rust pack-count src/ntable.rs \
  'put(&mut buf, counts + k * cw, cw, lev.count[k] as u64);' \
  'put(&mut buf, counts + k * cw, cw, lev.count[k] as u64 | 1);'
# blocks that stop short of the file accepted
plant rust blocks-short src/kl.rs \
  'if at != text.len() {' \
  'if at > text.len() {'
# the per-window file's bits written as f32
plant rust win-f32 src/kl.rs \
  'x.start, x.chars, x.bits));' \
  'x.start, x.chars, x.bits as f32));'
# a ratio of exactly 3 counted
plant node bar-at-three "$BAR/kl_bar.mjs" \
  'if (d > 0 && r > 3) k += 1;' \
  'if (d > 0 && r >= 3) k += 1;'
# five of seven taken as the bar
plant node bar-five "$BAR/kl_bar.mjs" \
  "k >= 6 ? 'MET' : 'MISSED'" \
  "k >= 5 ? 'MET' : 'MISSED'"
# lines whose chars differ not refused
plant node chars-unrefused "$BAR/kl_bar.mjs" \
  'if (x.chars !== y.chars) throw' \
  'if (false) throw'
# the difference's standard error as the sum of the two
plant node se-sum "$BAR/kl_bar.mjs" \
  'const e = Math.sqrt(x.se * x.se + y.se * y.se);' \
  'const e = x.se + y.se;'

echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
