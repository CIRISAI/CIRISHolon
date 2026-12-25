#!/usr/bin/env bash
# KR's planted faults (src/ncost.rs, src/nprune.rs; tests/ncost.rs): each one must turn a test of tests/ncost.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kr.sh
#
# The files mutated must be committed and clean. The unmutated tree is run first and must be green. For each fault one
# file is mutated in place (an exact string that must occur exactly once in it, else the script stops) and
# tests/ncost.rs is run through the slot wrapper, taken once for each fault; then the file is restored with
# `git checkout`. The fault is caught when any test is red. One line a fault, then "N of N caught"; the exit code is 0
# only when every fault is caught.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
LOGS="$CARGO_TARGET_DIR/plants_kr"
mkdir -p "$LOGS"
cd "$CRATE" || exit 2
for f in src/ncost.rs src/nprune.rs; do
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

tests() {
  ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= CARGO_TARGET_DIR="$CARGO_TARGET_DIR" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    RUSTFLAGS="${RUSTFLAGS:-}" cargo test --release -p holon-reason-train --test ncost -- --test-threads=1 > "$LOGS/$1.log" 2>&1
}

if ! tests unmutated; then
  echo "the unmutated tree is red: see $LOGS/unmutated.log" >&2
  exit 2
fi
echo "unmutated tree: green"

N=0
CAUGHT=0
plant() {
  local name="$1" file="$2" old="$3" new="$4"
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

# s' taken as s less its latest byte
plant latest-byte src/ncost.rs \
  "let sp = suffix(lev.ctx[i], l); // s', its oldest byte dropped" \
  "let sp = lev.ctx[i] >> 8; // s', its oldest byte dropped"
# the weight n(s, x) left out
plant no-weight src/ncost.rs \
  's += lev.count[k] as f64 * (kp[l][k].log2()' \
  's += 1.0 * (kp[l][k].log2()'
# bytes(s) taken as 1
plant bytes-one src/ncost.rs \
  'Some(i) => kw + 4 + tw + (lev.start[i + 1] - lev.start[i]) as usize * (1 + cw),' \
  'Some(_i) => 1,'
# the removable rule ignored: every kept context removable
plant removable-ignored src/ncost.rs \
  '!self.done[l][i] && self.kids[l][i] == 0' \
  '!self.done[l][i]'
# the ratio sorted from the greatest
plant greatest-first src/ncost.rs \
  'self.r.total_cmp(&o.r)' \
  'o.r.total_cmp(&self.r)'
# the tie rule dropped
plant tie-dropped src/ncost.rs \
  '.then(self.n.cmp(&o.n)).then(self.lf.cmp(&o.lf)).then(self.key.cmp(&o.key))' \
  ''
# K's value at an entry: its sum taken one higher
plant k-sum src/ncost.rs \
  'v[k] = (ax + g * p) / nf;' \
  'v[k] = (ax + g * p) / (nf + 1.0);'
# the order given read only in its first half
plant order-half src/nprune.rs \
  'let rank = ranks(t, c, order);' \
  'let rank = ranks(t, c, &order[..order.len() / 2]);'
# the budget widened by a tenth on KR's path
plant budget-wide src/ncost.rs \
  'let built = nprune::build_with_order(t, budget, &order)?;' \
  'let built = nprune::build_with_order(t, budget + budget / 10, &order)?;'
# gamma without the discount of counts of 3 or more (the whole distribution)
plant gamma-third src/nprune.rs \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;' \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64;'
# the file read in place: the context's sum read at the count width
plant file-sum-width src/nprune.rs \
  '(a, b, rd(&p.buf, e[7] + i * e[3], e[3]))' \
  '(a, b, rd(&p.buf, e[7] + i * e[3], e[4]))'

# the attacker's three (2026-12-25): contexts of zero bytes ordered last
plant zero-bytes-last src/ncost.rs \
  'f64::NEG_INFINITY } else { c / b as f64 }' \
  'f64::INFINITY } else { c / b as f64 }'
# the continuation counts' discounts taken from the plain levels
plant cont-disc-from-plain src/ncost.rs \
  'let d = Disc::of(&cont[j]);' \
  'let d = Disc::of(&t.levels[j]);'
# the cost formed again: a context not in the cut's file ends the chain at 1/256 in place of passing it on
plant reform-chain-skip src/ncost.rs \
  'None => chain(kq, r, j - 1, suffix(key, ju), x),' \
  'None => 1.0 / 256.0,'
# the cost formed again: a byte not seen after a kept context read without gamma
plant reform-gamma src/ncost.rs \
  '(0.0 + g * chain(kq, r, j - 1, suffix(key, ju), x)) / lev.total[i] as f64' \
  '(0.0 + chain(kq, r, j - 1, suffix(key, ju), x)) / lev.total[i] as f64'
# the repricing keeps the old ratios
plant reprice-unchanged src/ncost.rs \
  'self.ratio = ratio;' \
  'let _ = ratio;'
# part (ii): the second file written in place of the first
plant files-plain-as-first src/ncost.rs \
  'let (fb, pb) = (ntable::pack(&kq.first, kq.c), ntable::pack(&kq.plain, kq.plain.order()));' \
  'let (fb, pb) = (ntable::pack(&kq.plain, kq.plain.order()), ntable::pack(&kq.plain, kq.plain.order()));'
# part (ii): the comparison blind to the second reading
plant gaps-blind src/ncost.rs \
  '.map(|(x, y)| (x - y).abs())' \
  '.map(|(x, _y)| (x - x).abs())'

echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
