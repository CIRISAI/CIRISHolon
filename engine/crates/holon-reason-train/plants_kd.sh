#!/usr/bin/env bash
# KD's planted faults (src/kproc.rs, tests/kproc.rs): each one must turn a test of tests/kproc.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kd.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kd (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/kproc.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kd"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/plants_kd.sh" "$WORK/holon-reason-train/plants.sh"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test kproc -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# the whole gradient: E's row credited at every sub-step of a byte, not the first alone
plant gradient-e-every-substep src/kproc.rs \
  '                if q == 0 {' \
  '                if q == 0 || true {'
# the turn's reverse: one group read from the wrong place
plant turn-reverse-wrong src/kproc.rs \
  'gx[i] = gc[g + i];' \
  'gx[i] = gc[2 * g + i];'
# the beat: the groups turn at residue 3, in the forward and the reverse alike
plant beat-turn-at-3 src/kproc.rs \
  'pub const TURN_AT: usize = 4;' \
  'pub const TURN_AT: usize = 3;'
# the descent: the update climbs the loss
plant descent-climbs src/kproc.rs \
  't.x[q] -= lr * upd;' \
  't.x[q] += lr * upd;'
# the tables file: P and n written in each other's place
plant file-header-swapped src/kproc.rs \
  'sh.p as i32, sh.n as i32,' \
  'sh.n as i32, sh.p as i32,'
# K0's pair table: a whole count added in place of a half
plant pair-whole-count src/kproc.rs \
  '(self.pair[u as usize * 256 + v as usize] as f64 + 0.5)' \
  '(self.pair[u as usize * 256 + v as usize] as f64 + 1.0)'
# the pin: AdamW's constant beside the root moved
plant pin-adam-eps src/kproc.rs \
  'let mut upd = mh / (vh.sqrt() + 1e-8);' \
  'let mut upd = mh / (vh.sqrt() + 1e-7);'

# a run cut into spans: the state writes the first moment twice and drops the second
plant state-moments src/kproc.rs \
  'for x in self.adam.m.iter().chain(self.adam.v.iter()) {' \
  'for x in self.adam.m.iter().chain(self.adam.m.iter()) {'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
