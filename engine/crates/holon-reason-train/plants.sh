#!/usr/bin/env bash
# The planted faults of holon-reason-train: each one must turn a test of the crate red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] [PLANTS="name ..."] engine/crates/holon-reason-train/plants.sh
# (PLANTS, if set, names the faults to plant; every fault is planted without it)
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants (with the engine's
# rust-toolchain.toml and the workspace's release profile, so it builds with the same compiler and settings), one
# mutation is applied (an exact string that must occur exactly once in its file, else the script fails), and the
# crate's tests are run through the slot wrapper. The fault is caught when any test is red and the copy builds (a
# mutation that does not build is a broken plant and is not counted). The unmutated copy is run
# first and must be green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants"
WORK="$ROOT/work"
mkdir -p "$ROOT"

# copy the crate afresh into $WORK
fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/plants.sh"
  printf '\n[workspace]\n\n[profile.release]\ndebug = true\n' >> "$WORK/holon-reason-train/Cargo.toml"
}

# count the occurrences of an exact string in a file
occurrences() {
  awk -v s="$2" 'BEGIN { n = 0 } { l = $0; while ((i = index(l, s)) > 0) { n++; l = substr(l, i + length(s)) } } END { print n }' "$1"
}

# replace the one occurrence of an exact string (on one line) in a file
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

# run the copy's tests; returns the test command's exit code
tests() {
  (cd "$WORK/holon-reason-train" && ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= CARGO_TARGET_DIR="$ROOT/target" \
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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
  if [ -n "${PLANTS:-}" ] && [[ " $PLANTS " != *" $name "* ]]; then return; fi
  N=$((N + 1))
  fresh
  mutate "$file" "$old" "$new"
  if tests "$name"; then
    echo "plant $name: NOT caught (log $ROOT/$name.log)"
  elif grep -q -E "^error\[E[0-9]+\]|could not compile" "$ROOT/$name.log"; then
    # a mutation that does not build turns nothing red that a test reads: it is a broken plant, not a catch
    echo "plant $name: does not build, not counted (log $ROOT/$name.log)"
  else
    CAUGHT=$((CAUGHT + 1))
    local red
    red=$(grep -m1 -E "^test .* FAILED$|^error(\[|:)" "$ROOT/$name.log" | sed 's/ \.\.\. FAILED//')
    echo "plant $name: caught (${red:-red})"
  fi
}

plant e-turns src/beat.rs \
  'let turn = matches!(arm, Arm::Beat | Arm::BeatRamp);' \
  'let turn = matches!(arm, Arm::Beat | Arm::BeatRamp | Arm::Shared);'
plant e-skips-scales src/beat.rs \
  'nx[p * D + g * G + i] = sc[g] * mid[p * D + g * G + i];' \
  'nx[p * D + g * G + i] = mid[p * D + g * G + i];'
plant e-reverse-drops-scale-gradient src/beat.rs \
  'g[si][gg] += acc;' \
  'let _ = acc;'
plant e-other-start src/beat.rs \
  'common_pos: shared,' \
  'common_pos: shared && arm != Arm::Shared,'
plant recipe-cosine-over-1500 src/train.rs \
  'Recipe { steps: n, ..RECIPE }' \
  'Recipe { steps: RECIPE.steps, ..RECIPE }'
plant recipe-warmup-scaled src/train.rs \
  'Recipe { steps: n, ..RECIPE }' \
  'Recipe { steps: n, warmup: RECIPE.warmup * n / RECIPE.steps, ..RECIPE }'
plant score-at-moves-a-weight src/run.rs \
  'say(format!("score at step {cut}: {:.4} bits a character", train::score(&mut m, text)));' \
  'say(format!("score at step {cut}: {:.4} bits a character", train::score(&mut m, text))); m.params()[0][0] += 1e-3; m.sync();'
plant text-digest-unchecked src/data.rs \
  'if got != sha.to_ascii_lowercase() {' \
  'if false && got != sha.to_ascii_lowercase() {'
plant start-written-after-step-1 src/run.rs \
  'say(format!("start weights: {}", f.display()));' \
  'say(format!("start weights: {}", f.display())); let mut a1 = Adam::new(&mut m); let mut w1 = SplitMix64(stream_seed(seed, "windows")); train::train(&mut m, &r, &mut a1, 0, 1, || draw_full(text, &mut w1), |_| {}); train::save(&f, m.params());'
plant forward-madd-in-gelu src/beat.rs \
  '0.5 * a * (1.0 + (GC * (a + 0.044715 * a * a * a)).tanh())' \
  '0.5 * a * (1.0 + (GC * (a + 0.044716 * a * a * a)).tanh())'
plant pins-against-themselves tests/pins.rs \
  'Some(p) if p != d.as_str() =>' \
  'Some(p) if p != p =>'
plant run-ignores-recipe-length src/run.rs \
  'let r = plan.length.recipe();' \
  'let r = RECIPE;'
plant run-writes-cut-name src/run.rs \
  'let f = dir.join(plan.length.file_name(tag, seed));' \
  'let f = dir.join(Length::Cut(steps).file_name(tag, seed));'
plant score-at-on-training-text src/run.rs \
  'let text = score.expect("--score-at needs a scoring text");' \
  'let _sc = score.expect("--score-at needs a scoring text");'
plant named-takes-scoring-text src/data.rs \
  'if got == SCORE_SHA256 {' \
  'if false && got == SCORE_SHA256 {'
plant pins-against-own tests/pins.rs \
  'Some(red_lines(got, pins))' \
  'Some(red_lines(got, &got.iter().map(|(t, d)| (t.as_str(), d.as_str())).collect::<Vec<_>>()))'

echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
