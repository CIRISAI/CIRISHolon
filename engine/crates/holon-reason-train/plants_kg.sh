#!/usr/bin/env bash
# KG's planted faults (src/kg.rs, tests/kg.rs): each one must turn a test of tests/kg.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kg.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kg (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/kg.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kg"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/plants_kg.sh" "$WORK/holon-reason-train/plants.sh"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test kg -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# the gradient of the factored map: the gate g[v] left out of the reverse of h
plant gradient-gate-dropped src/kg.rs \
  'dh0[j] = self.x[gr + j] * dh[j];' \
  'dh0[j] = dh[j];'
# the gradient of the whole map: the map of the byte predicted credited, not of the byte stepped
plant gradient-whole-wrong-map src/kg.rs \
  'Form::Whole => o[3] + v * k * k,' \
  'Form::Whole => o[3] + win[t] as usize * k * k,'
# g frozen is KD: W not drawn at the start (U and V drawn in its place)
plant init-w-not-drawn src/kg.rs \
  '        for x in &mut t.x[o[4]..o[5]] {' \
  '        for x in &mut t.x[o[6]..o[8]] {'
# g frozen is KD: the weight decay put on b
plant decay-on-b src/kg.rs \
  '(o[2]..o[5]).contains(&q) || (o[6]..o[9])' \
  '(o[1]..o[5]).contains(&q) || (o[6]..o[9])'
# the planted process: the gate not applied in the forward
plant forward-gate-dropped src/kg.rs \
  'h[j] = self.x[o[8] + v as usize * r + j] * s;' \
  'h[j] = s;'
# the planted process: the whole map's forward reads the first map at every byte
plant forward-whole-first-map src/kg.rs \
  'Form::Whole => o[3] + v as usize * k * k,' \
  'Form::Whole => o[3],'
# the counts: the whole map's numbers miss the 256 maps' factor
plant count-whole src/kg.rs \
  'Form::Whole => 2 * k + 512 * k + 256 * k * k + 256,' \
  'Form::Whole => 2 * k + 512 * k + k * k + 256,'
# the tables file: the count of numbers in the header not checked
plant file-count-unchecked src/kg.rs \
  'if h[3] as usize != sh.numbers() {' \
  'if false {'
# the held-out rule: a window that starts inside a training window kept
plant heldout-overlap src/kg.rs \
  'i < used.len() && used[i] < s + WIN' \
  'i < used.len() && used[i] < s'
# kd-heldout: the held-out stream's key changed
plant heldout-key src/kg.rs \
  'SplitMix64(stream_seed(seed, "kd held out"))' \
  'SplitMix64(stream_seed(seed, "kd held-out"))'
# the pin: AdamW's constant beside the root moved in KG's descent
plant pin-adam-eps src/kg.rs \
  'let mut upd = mh / (vh.sqrt() + 1e-8);' \
  'let mut upd = mh / (vh.sqrt() + 1e-7);'
# not finite: the check removed, so the run goes on
plant not-finite-unchecked src/kg.rs \
  'if !tot.is_finite() {' \
  'if false {'
# the bar's verdict: the absolute value of the mean against three standard errors (KG over the table would be MET)
plant paired-verdict-abs src/kg.rs \
  '(m, se, m / se, m > 3.0 * se)' \
  '(m, se, m / se, m.abs() > 3.0 * se)'
# the bar's verdict: the operands turned, every printed difference of the other sign
plant paired-operands-swapped src/kg.rs \
  'crate::ntable::paired(a, b);' \
  'crate::ntable::paired(b, a);'
# the bar's verdict: two standard errors in place of three
plant paired-two-se src/kg.rs \
  '(m, se, m / se, m > 3.0 * se)' \
  '(m, se, m / se, m > 2.0 * se)'
# the choice of rate and bar table: the most bits chosen
plant least-picks-most src/kg.rs \
  'if b < best.map_or(f64::INFINITY, |j| bits[j]) {' \
  'if b > best.map_or(f64::NEG_INFINITY, |j| bits[j]) {'
# the choice: the last of equal values in place of the first
plant least-tie-last src/kg.rs \
  'if b < best.map_or(f64::INFINITY, |j| bits[j]) {' \
  'if b <= best.map_or(f64::INFINITY, |j| bits[j]) {'
# the sweep's choice made in the example, the most bits
plant sweep-picks-most examples/kg.rs \
  'match kg::least(&bits) {' \
  'match bits.iter().enumerate().max_by(|a, b| a.1.total_cmp(b.1)).map(|x| x.0) {'
# the bar's choice made in the example, the most bits
plant bar-picks-most examples/kg.rs \
  'read.swap_remove(kg::least(&means).expect("a context with finite bits"))' \
  'read.swap_remove(means.iter().enumerate().max_by(|a, b| a.1.total_cmp(b.1)).unwrap().0)'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
