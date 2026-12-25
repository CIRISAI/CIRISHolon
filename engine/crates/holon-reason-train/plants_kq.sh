#!/usr/bin/env bash
# KQ's planted faults (src/nprune.rs, tests/nprune.rs): each one must turn a test of tests/nprune.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kq.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kq (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/nprune.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kq"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/"plants*.sh
  printf '\n[workspace]\n\n[profile.release]\ndebug = true\n' >> "$WORK/holon-reason-train/Cargo.toml"
}

occurrences() {
  awk -v s="$2" 'BEGIN { n = 0 } { l = $0; while ((i = index(l, s)) > 0) { n++; l = substr(l, i + length(s)) } } END { print n }' "$1"
}

mutate() {
  local file="$WORK/holon-reason-train/$1" old="$2" new="$3" n
  n=$(occurrences "$file" "$old")
  if [ "$n" != 1 ]; then
    echo "plant mutation matches $n times in $1, not once: $old" >&2
    exit 2
  fi
  awk -v s="$old" -v r="$new" '{ i = index($0, s); if (i > 0) { $0 = substr($0, 1, i - 1) r substr($0, i + length(s)) } print }' \
    "$file" > "$file.new" && mv "$file.new" "$file"
}

tests() {
  (cd "$WORK/holon-reason-train" && ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= CARGO_TARGET_DIR="$ROOT/target" \
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test nprune -- --test-threads=1) > "$ROOT/$1.log" 2>&1
}

fresh
if ! tests unmutated; then
  echo "the unmutated copy is red: see $ROOT/unmutated.log" >&2
  exit 2
fi
echo "unmutated copy: green"

N=0
CAUGHT=0
plant() {
  local name="$1" file="$2" old="$3" new="$4"
  N=$((N + 1))
  fresh
  mutate "$file" "$old" "$new"
  if tests "$name"; then
    echo "plant $name: NOT caught (log $ROOT/$name.log)"
  else
    CAUGHT=$((CAUGHT + 1))
    local red
    red=$(grep -E "^test .* FAILED$|^error(\[|:)" "$ROOT/$name.log" | sed 's/ \.\.\. FAILED//' | tr '\n' ' ')
    echo "plant $name: caught (${red:-red})"
  fi
}

# the minus one left out of the return
plant minus-one src/nprune.rs \
  'below.count[q] += v - 1; // the return' \
  'below.count[q] += v; // the return'
# the return applied one length down only: a removed context gives its counts before its own returns came in
plant not-chained src/nprune.rs \
  'let v = cur.count[k];' \
  'let v = kc[l].count[k];'
# the discounts not set again: taken from K's counts on the uncut table
plant discounts-stale src/nprune.rs \
  'let disc = first.levels.iter().map(Disc::of).collect();' \
  'let disc = kc.iter().map(Disc::of).collect();'
# the second file left out of the budget
plant budget-one-file src/nprune.rs \
  'if first + plain_bytes <= budget {' \
  'if first <= budget {'
# the place rule: a place with 0 to 3 bytes known read on the first file
plant place-first-file src/nprune.rs \
  '(h, h <= PLAIN_MAX)' \
  '(h, false)'
# the order's tie broken shortest first: a context removed before a longer one that ends in it
plant order-shortest-first src/nprune.rs \
  'let longest_first = (CMAX - l) as u8;' \
  'let longest_first = l as u8;'
# the scan's widths: a count or sum of 256 or more taken as one byte
plant scan-width src/nprune.rs \
  'let rep = |a: usize, b: usize| if b > 0 { 65536 } else if a > 0 { 256 } else { 0 };' \
  'let rep = |a: usize, b: usize| if b > 0 { 65536 } else if a > 0 { 0 } else { 0 };'
# gamma without the discount of counts of 3 or more (the whole distribution)
plant gamma-third src/nprune.rs \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;' \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64;'
# the files' discounts formed without the counts of 1
plant file-discounts src/nprune.rs \
  'if (1..=4).contains(&v) {' \
  'if (2..=4).contains(&v) {'
# the file read in place: the context's sum read at the count width
plant file-sum-width src/nprune.rs \
  '(a, b, rd(&p.buf, e[7] + i * e[3], e[3]))' \
  '(a, b, rd(&p.buf, e[7] + i * e[3], e[4]))'
# the budget's edge: a cut of exactly the budget's bytes taken as over it (the bar's C = 8 cell is exactly 4,400,248)
plant budget-strict src/nprune.rs \
  'if first + plain_bytes <= budget {' \
  'if first + plain_bytes < budget {'
# the window's read: the context taken from 4 bytes before the window's first byte (Kq, then the files)
plant window-context-uncut src/nprune.rs \
  'self.dist(&text[start..=start + t], &mut d);' \
  'self.dist(&text[start - 4..=start + t], &mut d);'
plant window-context-uncut-files src/nprune.rs \
  'self.dist(&text[start..start + t + 1], &mut d);' \
  'self.dist(&text[start - 4..start + t + 1], &mut d);'
# KN's cut on the bar's other side: its order's tie broken shortest first
plant kn-cut-tie-shortest src/nprune.rs \
  'order.push((n, (CMAX - l) as u8, l as u32, i as u32));' \
  'order.push((n, l as u8, l as u32, i as u32));'
# the files' discounts out of range kept even where some context's gamma is at zero or under
plant file-discounts-out-of-range src/nprune.rs \
  'if d.form == DiscForm::OutOfRange && !(0..self.0.dir[l][0])' \
  'if false && d.form == DiscForm::OutOfRange && !(0..self.0.dir[l][0])'
# the ablation: returns off taken as on
plant ablate-returns src/nprune.rs \
  'let first = if returns { revise(t, kc, removed) } else { drop_removed(t, kc, removed) };' \
  'let first = revise(t, kc, removed);'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
