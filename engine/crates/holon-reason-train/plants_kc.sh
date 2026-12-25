#!/usr/bin/env bash
# KC's planted faults (src/nmatch.rs, tests/nmatch.rs): each one must turn a test of tests/nmatch.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kc.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kc (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/nmatch.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kc"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test nmatch -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# two mutations, both applied, one fault
plant2() {
  local name="$1" file="$2" old1="$3" new1="$4" old2="$5" new2="$6"
  N=$((N + 1))
  fresh
  mutate "$file" "$old1" "$new1"
  mutate "$file" "$old2" "$new2"
  if tests "$name"; then
    echo "plant $name: NOT caught (log $ROOT/$name.log)"
  else
    CAUGHT=$((CAUGHT + 1))
    local red
    red=$(grep -E "^test .* FAILED$|^error(\[|:)" "$ROOT/$name.log" | sed 's/ \.\.\. FAILED//' | tr '\n' ' ')
    echo "plant $name: caught (${red:-red})"
  fi
}

# (a) the leak: the plain search lets j = t, so b* is the byte being predicted
plant a-leak-plain src/nmatch.rs \
  'for j in (jlo..t).rev() {' \
  'for j in (jlo..=t).rev() {'
# (a) the leak: the hashed search writes t before it asks
plant a-leak-hashed src/nmatch.rs \
  'let top = lmax.min(self.prev + 1);' \
  'for l in 1..=lmax { self.levels[l - 1].insert(keys[l - 1], t as u32); } let top = lmax.min(self.prev + 1);'
# (a) the leak on a stream: the match taken at the predicted byte
plant a-leak-stream src/nmatch.rs \
  'let t = i - 1;' \
  'let t = i;'
# (b) the earliest end on a tie
plant b-tie src/nmatch.rs \
  'if l > best.m {' \
  'if l >= best.m {'
# (b) no overlap of the run with itself
plant b-overlap src/nmatch.rs \
  'while l < MMAX && j >= lo + l && w[j - l] == w[t - l] {' \
  'while l < MMAX && j >= lo + l && j + l < t && w[j - l] == w[t - l] {'
# (b) the cap at 17
plant b-cap src/nmatch.rs \
  'while l < MMAX && j >= lo + l' \
  'while l < MMAX + 1 && j >= lo + l'
# (b) b* the last byte of the earlier run, not the byte after it
plant b-bstar src/nmatch.rs \
  'Some(w[self.j + 1])' \
  'Some(w[self.j])'
# (c) q: the table's share not scaled by 1 - lambda
plant c-q src/nmatch.rs \
  'out[x] = lam * h + (1.0 - lam) * pt[x];' \
  'out[x] = lam * h + pt[x];'
# (c) the hit read against the last known byte
plant c-hit src/nmatch.rs \
  'hit: ms[t].bstar(w) == Some(x)' \
  'hit: ms[t].bstar(w) == Some(w[t])'
# (d) bits at lambda 0 by another path than the table's log2
plant d-bits src/nmatch.rs \
  '-(lam * h + (1.0 - lam) * p).log2()' \
  '-(lam * h + (1.0 - lam) * p).ln() / LN2'
# (e) the search takes the largest k on a tie
plant e-tie src/nmatch.rs \
  'if s < best.0 {' \
  'if s <= best.0 {'
# (e) the grid stops at 0.90
plant e-grid src/nmatch.rs \
  'for k in 0..KDEN {' \
  'for k in 0..KDEN - 1 {'
# (f) the hashed search reaches one byte too far
plant f-reach src/nmatch.rs \
  'if t - j > self.reach {' \
  'if t - j > self.reach + 1 {'
# (f) the hashed search starts one length short
plant f-top src/nmatch.rs \
  'let top = lmax.min(self.prev + 1);' \
  'let top = lmax.min(self.prev.max(1));'
# (f) the hashed answer not checked against the bytes
plant f-check src/nmatch.rs \
  'if j + 1 >= lo + l && w[j + 1 - l..=j] == w[t + 1 - l..=t] {' \
  'if j + 1 >= lo + l {'
# (g) a held-out start inside the counted bytes
plant g-heldout src/nmatch.rs \
  'if s < first {' \
  'if s < first / 2 {'

# (h) the read fits the weights on the scoring windows (the attacker's x1)
plant h-fit-on-scoring src/nmatch.rs \
  'let (ks, empty) = fit(&held);' \
  'let (ks, empty) = fit(&places_of(tab, c, score, score_starts).concat());'
# (h) the verdict at 2 standard errors (the attacker's x4)
plant h-verdict-2 src/nmatch.rs \
  'if mean > 0.0 && ratio > 3.0 {' \
  'if mean > 0.0 && ratio > 2.0 {'
# (h) the verdict met at a ratio of exactly 3
plant h-verdict-at-3 src/nmatch.rs \
  'ratio > 3.0 {' \
  'ratio >= 3.0 {'
# (h) the verdict blind to the sign of the mean
plant h-verdict-sign src/nmatch.rs \
  'if mean > 0.0 && ratio' \
  'if ratio'
# (i) the median of an even count the upper middle value
plant i-median src/nmatch.rs \
  '(s[n / 2 - 1] + s[n / 2]) / 2.0' \
  's[n / 2]'
# (i) the largest tenth one window too many
plant i-top src/nmatch.rs \
  'let top: f64 = s[n - n / 10..].iter().sum();' \
  'let top: f64 = s[n - n / 10 - 1..].iter().sum();'
# (j) the entries held counted at one length
plant j-held src/nmatch.rs \
  'self.levels.iter().map(|m| m.len()).sum()' \
  'self.levels[0].len()'
# (j) the hashed table keeps the earliest place (the attacker's x3)
plant j-earliest src/nmatch.rs \
  'self.levels[l - 1].insert(keys[l - 1], u32::try_from(t).expect("a place fits u32"));' \
  'self.levels[l - 1].entry(keys[l - 1]).or_insert(u32::try_from(t).expect("a place fits u32"));'
# (j) the table reads the byte it predicts (the attacker's x2)
plant j-table-leak src/nmatch.rs \
  'let hist = &w[..=t];' \
  'let hist = &w[..=t + 1];'

# (k) the other reading of the cap: the longest uncapped run chooses the place (the latest among equal uncapped
# lengths), and its length is then reported as 16
plant2 k-uncapped-longest src/nmatch.rs \
  'let mut best = Match { m: 0, j: 0 };' \
  'let mut best = Match { m: 0, j: 0 }; let mut ub = 0usize;' \
  'if l > best.m {' \
  'let mut u = l; while l == MMAX && j >= lo + u && w[j - u] == w[t - u] { u += 1; } if u > ub { ub = u;'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
