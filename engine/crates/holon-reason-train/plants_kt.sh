#!/usr/bin/env bash
# KT's planted faults (src/kt.rs, tests/kt.rs): each one must turn a test of tests/kt.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] [ONLY="<name> <name> ..."] engine/crates/holon-reason-train/plants_kt.sh
#
# ONLY, when set, runs the named faults alone (after the unmutated copy) and the count is of those.
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kt (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/kt.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kt"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/plants_kt.sh" "$WORK/holon-reason-train/plants_kn.sh" "$WORK/holon-reason-train/plants_kd.sh" "$WORK/holon-reason-train/plants.sh"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test kt -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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
  if [ -n "${ONLY:-}" ] && [[ " $ONLY " != *" $name "* ]]; then return 0; fi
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

# (a) the reverse pass forms the soft-max of the process's logits without the table's offset
plant a-reverse-no-offset src/kt.rs \
  'softmax_grad(&z, win[t], inv, &mut dl);' \
  'softmax_grad(&lg, win[t], inv, &mut dl);'
# (b) the training windows drawn from the whole file
plant b-whole-file src/kt.rs \
  'Text { bytes: valid.bytes[FIRST..].to_vec(), source: valid.source, offset: valid.offset + FIRST as u64 }' \
  'Text { bytes: valid.bytes.clone(), source: valid.source, offset: valid.offset }'
# (b) a window's place in the file given without the range's first byte
plant b-place src/kt.rs \
  '(text.offset + a, w)' \
  '(a, w)'
# (c) AdamW's term beside the root at 1e-9
plant c-adam-eps src/kt.rs \
  'let mut upd = mh / (vh.sqrt() + 1e-8);' \
  'let mut upd = mh / (vh.sqrt() + 1e-9);'
# (c) the second moment's bias correction one step ahead
plant c-bias src/kt.rs \
  'let c2 = 1.0 - r.beta2.powf(step as f64 + 1.0);' \
  'let c2 = 1.0 - r.beta2.powf(step as f64 + 2.0);'
# (d) the offset in bits, not nats
plant d-log2 src/kt.rs \
  'row[x] = d[x].ln();' \
  'row[x] = d[x].log2();'
# (d) the offset read at one byte of context fewer
plant d-context src/kt.rs \
  'table.dist(&win[..t], c, &mut d);' \
  'table.dist(&win[..t], c - 1, &mut d);'
# (e) the bar's difference taken KT less the table
plant e-bar-order src/kt.rs \
  'let (m, se, r) = ntable::paired(table, sum);' \
  'let (m, se, r) = ntable::paired(sum, table);'
# (f) the ablation zeroes w0 in place of W
plant f-zero-w-w0 src/kt.rs \
  'for v in &mut tb.x[o[4]..o[5]] {' \
  'for v in &mut tb.x[o[5]..o[6]] {'
# (f) the ablation leaves W's last number
plant f-zero-w-short src/kt.rs \
  'for v in &mut tb.x[o[4]..o[5]] {' \
  'for v in &mut tb.x[o[4]..o[5] - 1] {'
# (g) the table counted on the first 6,144,000 bytes
plant g-counted-2first src/kt.rs \
  'ntable::count_mode(valid, Mode::First(FIRST), c)' \
  'ntable::count_mode(valid, Mode::First(2 * FIRST), c)'
# (g) the wiring draws its windows on the whole file
plant g-rest-whole src/kt.rs \
  'Wiring { table: counted(valid, c), rest: rest(valid), c, zero }' \
  'Wiring { table: counted(valid, c), rest: Text { bytes: valid.bytes.clone(), source: valid.source, offset: valid.offset }, c, zero }'
# (g) the wiring's offsets at one byte of context fewer
plant g-item-context src/kt.rs \
  'offsets(&self.table, &w, self.c)' \
  'offsets(&self.table, &w, self.c - 1)'
# (g) the wiring ignores --zero
plant g-zero-ignored src/kt.rs \
  'if self.zero {' \
  'if false && self.zero {'
# (g) 401 scoring starts
plant g-score-starts src/kt.rs \
  'score_starts(score.bytes.len(), 400)' \
  'score_starts(score.bytes.len(), 401)'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
