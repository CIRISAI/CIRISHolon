#!/usr/bin/env bash
# KU's planted faults (examples/text_arg/text_arg.rs, examples/held/held.rs, examples/kr.rs, examples/kq.rs; tests/ku.rs): each one must turn a
# test of tests/ku.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] [PLANTS="<name> ..."] engine/crates/holon-reason-train/plants_ku.sh
#
# With PLANTS set, only the faults it names are planted (the unmutated tree is still run first) and the count is of
# those; a name in PLANTS that no fault has stops the script.
#
# The files mutated must be committed and clean. The unmutated tree is run first and must be green. For each fault one
# file is mutated in place (an exact string that must occur exactly once in it, else the script stops); the two
# examples are built and tests/ku.rs is run, one slot command for each fault; then the file is restored with
# `git checkout`. The fault is caught when any test is red. One line a fault, then "N of N caught"; the exit code is 0
# only when every fault is caught.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
LOGS="$CARGO_TARGET_DIR/plants_ku"
mkdir -p "$LOGS"
cd "$CRATE" || exit 2
for f in examples/text_arg/text_arg.rs examples/held/held.rs examples/kr.rs examples/kq.rs; do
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

# the examples are built, then the test run: one slot command a fault
tests() {
  local env=(env RUSTC_WRAPPER= CARGO_TARGET_DIR="$CARGO_TARGET_DIR" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="${RUSTFLAGS:-}")
  ${SLOT:+env SLOTS=2 "$SLOT"} bash -c '"$@" cargo build --release -p holon-reason-train --example kr --example kq &&
    "$@" cargo test --release -p holon-reason-train --test ku -- --test-threads=1' _ "${env[@]}" > "$LOGS/$1.log" 2>&1
}

if ! tests unmutated; then
  echo "the unmutated tree is red: see $LOGS/unmutated.log" >&2
  exit 2
fi
echo "unmutated tree: green"

N=0
CAUGHT=0
SEEN=" "
plant() {
  local name="$1" file="$2" old="$3" new="$4"
  SEEN="$SEEN$name "
  if [ -n "${PLANTS:-}" ] && [[ " $PLANTS " != *" $name "* ]]; then return 0; fi
  N=$((N + 1))
  mutate "$file" "$old" "$new"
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

# the digest given is not compared: the file's own digest is passed in its place
plant digest-unchecked examples/text_arg/text_arg.rs \
  'let t = Text::named(Path::new(&p), &h)?;' \
  'let t = Text::named(Path::new(&p), &holon_reason_train::sha256::hex(&std::fs::read(&p).unwrap()))?;'
# --train PATH alone read without TinyStories-valid's digest
plant train-alone-unasserted examples/text_arg/text_arg.rs \
  '(Some(p), None) => Ok((Text::valid(Path::new(&p)), None)),' \
  '(Some(p), None) => Ok((Text { bytes: std::fs::read(&p).unwrap(), source: holon_reason_train::data::Source::Valid, offset: 0 }, None)),'
# the default path read without TinyStories-valid's digest
plant default-unasserted examples/text_arg/text_arg.rs \
  '(None, None) => Ok((Text::valid(Path::new(default)), None)),' \
  '(None, None) => Ok((Text { bytes: std::fs::read(default).unwrap(), source: holon_reason_train::data::Source::Valid, offset: 0 }, None)),'
# --train-sha256 alone taken, the default read
plant sha-alone-taken examples/text_arg/text_arg.rs \
  '(None, Some(_)) => Err("--train-sha256 HEX names the digest of --train PATH: give both".into()),' \
  '(None, Some(_)) => Ok((Text::valid(Path::new(default)), None)),'
# a named text's name dropped
plant name-dropped examples/text_arg/text_arg.rs \
  'Ok((t, Some(name)))' \
  'Ok((t, None))'
# kr does not pass --train-sha256 on
plant kr-sha-ignored examples/kr.rs \
  'text_arg::train_text(arg(a, "--train"), arg(a, "--train-sha256"), TRAIN)' \
  'text_arg::train_text(arg(a, "--train"), None, TRAIN)'
# kq does not pass --train-sha256 on
plant kq-sha-ignored examples/kq.rs \
  'text_arg::train_text(arg(a, "--train"), arg(a, "--train-sha256"), TRAIN)' \
  'text_arg::train_text(arg(a, "--train"), None, TRAIN)'
# kr's per-window file tagged as the whole file whatever was counted
plant kr-tag-fixed examples/kr.rs \
  'cx.tag_for(&cx.label())' \
  'cx.tag_for("whole file")'
# kq's read names the whole file whatever was counted
plant kq-label-fixed examples/kq.rs \
  'None => (Mode::Whole, cx.label()),' \
  'None => (Mode::Whole, "whole file".to_string()),'

# R48, KU's ablation (examples/held/held.rs and kr held; tests 6 to 11)
# the held second file not put in: the counted text's own stays
plant held-not-swapped examples/held/held.rs \
  'b.kq.plain = held;' \
  'drop(held);'
# the held second file's discounts not set: the counted text's own stay
plant held-disc-kept examples/held/held.rs \
  'b.kq.disc_plain = held.levels.iter().map(Disc::of).collect();' \
  'let _ = Disc::of;'
# the scan's budget not given back the counted text's own second file: the prefix is not the shortest
plant budget-not-shifted examples/held/held.rs \
  'budget - held_bytes + own, order' \
  'budget - held_bytes, order'
# the scan given the whole budget: the first file over its part
plant budget-whole examples/held/held.rs \
  'budget - held_bytes + own, order' \
  'budget, order'
# the second file's bytes stated as the counted text's own
plant plain-bytes-own examples/held/held.rs \
  'b.plain_bytes = held_bytes;' \
  'b.plain_bytes = own;'
# a held table of another order taken
plant held-order-unchecked examples/held/held.rs \
  'if held.order() != pc {' \
  'if false {'
# a held file over the budget taken
plant held-over-budget examples/held/held.rs \
  'if held_bytes > budget {' \
  'if false {'
# the second file counted to C, not to 3
plant second-file-to-c examples/held/held.rs \
  'ntable::count_mode(text, Mode::Whole, c.min(PLAIN_MAX))' \
  'ntable::count_mode(text, Mode::Whole, c)'
# a window counted found on its first eight bytes alone
plant found-on-key examples/held/held.rs \
  'if !found[i] && text[p..p + len] == score[starts[i]..starts[i] + len] {' \
  'if !found[i] {'
# kr held takes a per-window file of another digest
plant held-win-sha-unchecked examples/kr.rs \
  'if got != h {' \
  'if false {'
# kr held takes a per-window file of other starts
plant held-win-starts-unchecked examples/kr.rs \
  'if starts != cx.starts {' \
  'if false {'
# kr held's bar paired the wrong way round (ablated less alone)
plant held-bar-sign examples/kr.rs \
  'let (m, se, r) = ntable::paired(aw, &win);' \
  'let (m, se, r) = ntable::paired(&win, aw);'
# kr held's verdict words swapped
plant held-verdict-swapped examples/kr.rs \
  'if met { "MET" } else { "MISSED" }' \
  'if met { "MISSED" } else { "MET" }'
# kr held leaves out no window
plant held-leftout-none examples/kr.rs \
  '.filter(|&i| !found[i]).collect();' \
  '.collect();'
# kr held's second file counted on the counted text, not on TinyStories-valid: the ablated cell is the counted text's
# own cell again
plant held-on-counted-text examples/kr.rs \
  'held::second_file(&valid, c)' \
  'held::second_file(&cx.train, c)'

for p in ${PLANTS:-}; do
  [[ "$SEEN" == *" $p "* ]] || { echo "PLANTS names $p, which is no fault of this script" >&2; exit 2; }
done
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
