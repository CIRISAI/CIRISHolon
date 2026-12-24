#!/usr/bin/env bash
# KM's planted faults (src/mix.rs, tests/mix.rs): each one must turn a test of tests/mix.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_km.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_km (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/mix.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_km"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK"/holon-reason-train/plants*.sh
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test mix -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# weights chosen on the scoring windows
plant fit-on-score src/mix.rs \
  'let f = fit(held);' \
  'let f = fit(score);'
# the gate applied under h_f in place of over
plant gate-under src/mix.rs \
  'if p.h > h {' \
  'if p.h <= h {'
# the product not normalised
plant product-unnormalised src/mix.rs \
  '*z -= lse;' \
  '*z -= 0.0 * lse;'
# a refused start accepted
plant refused-accepted src/mix.rs \
  '} else if meets(&u, s) {' \
  '} else if meets(&u, s) && false {'
# the sample sd over n in place of n - 1
plant sd-over-n src/mix.rs \
  '/ (n - 1.0);' \
  '/ n;'
# a value equal to an edge goes to the lower bin
plant edge-lower src/mix.rs \
  'EDGES.iter().filter(|&&e| h >= e).count()' \
  'EDGES.iter().filter(|&&e| h > e).count()'
# the quantile one index high
plant quantile-high src/mix.rs \
  '.div_ceil(1000) - 1;' \
  '.div_ceil(1000);'
# weight 0 and weight 1 swapped
plant ends-swapped src/mix.rs \
  'if k == KMAX {' \
  'if k == 0 {'
# the mix's second weight not 1 - w
plant mix-weight src/mix.rs \
  'core::array::from_fn(|x| w * pt[x] + (1.0 - w) * pa[x])' \
  'core::array::from_fn(|x| w * pt[x] + (1.05 - w) * pa[x])'
# the greatest weight on a tie
plant tie-greatest src/mix.rs \
  'if s < least {' \
  'if s <= least {'
# starts under the counted bytes accepted
plant first-accepted src/mix.rs \
  'if s < first {' \
  'if s < first && false {'
# the entropy in nats
plant entropy-nats src/mix.rs \
  's -= x * x.log2();' \
  's -= x * x.ln();'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
