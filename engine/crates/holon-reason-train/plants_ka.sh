#!/usr/bin/env bash
# KA's planted faults (src/ka.rs, the width switch and the table's rows in src/beat.rs, tests/ka.rs): each one must
# turn a test of tests/ka.rs red, run at the width of `FEATURE` (default d24).
#
# usage: CARGO_TARGET_DIR=<target dir> [FEATURE=d24|d36|d48|d96] [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_ka.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_ka (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/ka.rs is run through the slot wrapper, which is taken
# once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be green.
# One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The pins of the
# default build are pins_ka.sh's. The scratch directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
FEATURE="${FEATURE:-d24}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_ka"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/"plants*.sh "$WORK/holon-reason-train/pins_ka.sh"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --features "$FEATURE" --test ka -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# the bias left out of the backward's soft-max: the probabilities kept for the reverse pass are the arm's alone
plant bias-out-of-backward src/beat.rs \
  'l[v] = ((z[v] - mx).exp() / s) as f32;' \
  'l[v] = ((z[v] - b[v] - mx).exp() / s) as f32;'
# the table's row one byte late: the context of prediction j stops at win[j - 2]
plant row-shifted src/ka.rs \
  'tab.dist(&win[..j], c, &mut d);' \
  'tab.dist(&win[..j - 1], c, &mut d);'
# no refusal: a start inside the counted bytes is kept
plant no-refusal src/ka.rs \
  'if a >= from {' \
  'if a + from >= from {'
# the band cut one place late
plant band-off-by-one src/ka.rs \
  'w[lo - 1..hi].iter().sum::<f64>() / (hi - lo + 1) as f64' \
  'w[lo..hi.min(127) + 1].iter().sum::<f64>() / (hi.min(127) + 1 - lo) as f64'
# the width's feed-forward at 3 D
plant ff-3d src/beat.rs \
  'pub const FF: usize = 4 * D;' \
  'pub const FF: usize = 3 * D;'
# the row's formula with the attention term one position on
plant formula-position src/ka.rs \
  '28 * d * d + 6 * t * d + 256 * d' \
  '28 * d * d + 6 * (t + 1) * d + 256 * d'
# the code's count leaves out the columns past the last whole 16
plant count-tiles-only src/beat.rs \
  'MADDS.with(|m| m.set(m.get() + (na * nb * w) as u64));' \
  'MADDS.with(|m| m.set(m.get() + (na * nb * (w - w % 16)) as u64));'
# the narrow columns not summed
plant remainder-dropped src/beat.rs \
  'for col in wt..w {' \
  'for col in w..w {'
# (the mend after the attack) the scorer drops the table: training keeps it, the bar lines' places lose it
plant bias-out-of-scoring-only src/ka.rs \
  'net.bias = self.rows[i].clone();' \
  'net.bias = vec![0f64; self.rows[i].len()];'
# the scorer's rows one byte late
plant scoring-rows-one-byte-late src/ka.rs \
  'net.bias = self.rows[i].clone();' \
  'net.bias = { let mut r = self.rows[i].clone(); r.rotate_right(V); r };'
# the scorer with no table reads the probability of the wrong byte
plant no-table-wrong-byte src/ka.rs \
  'w[t + 1] as usize' \
  'w[t] as usize'
# the table counted on the whole file, the arm's training bytes among them
plant table-on-whole-file src/ka.rs \
  'ntable::count_mode(train, Mode::First(FIRST), C)' \
  'ntable::count_mode(train, Mode::Whole, C)'
# the cells' draw without the refusal (the window start taken as the trainer draws it)
plant train-windows-no-refusal src/ka.rs \
  'let (s, f) = draw_after(self.len, &mut self.rng, self.n, FIRST);' \
  'let (s, f) = (train::window_start(self.len, &mut self.rng, self.n, 1).0, 0);'
# the group width held at 64 while D and FF follow the feature
plant group-not-following-width src/beat.rs \
  'pub const G: usize = D / 3;' \
  'pub const G: usize = if cfg!(feature = "narrow") { 64 } else { D / 3 };'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
