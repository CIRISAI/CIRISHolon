#!/usr/bin/env bash
# KN's planted faults (src/ntable.rs, tests/ntable.rs): each one must turn a test of tests/ntable.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kn.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kn (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/ntable.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kn"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/plants_kn.sh" "$WORK/holon-reason-train/plants.sh"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test ntable -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# (a) the escape: n(s) + u(s) + 1 under the blend
plant a-escape src/ntable.rs \
  'p = (nx as f64 + u as f64 * p) / (n as f64 + u as f64);' \
  'p = (nx as f64 + u as f64 * p) / (n as f64 + u as f64 + 1.0);'
# (a) the distribution: a count's share over one more than n(s) + u(s)
plant a-dist src/ntable.rs \
  'out[lev.byte[k] as usize] += lev.count[k] as f64 / d;' \
  'out[lev.byte[k] as usize] += lev.count[k] as f64 / (d + 1.0);'
# (b) the context reaches four bytes before the window's first
plant b-before-window src/ntable.rs \
  'let hist = &text[start..start + t + 1];' \
  'let hist = &text[start.saturating_sub(4)..start + t + 1];'
# (c) the scoring text counted with the training text
plant c-score-counted src/ntable.rs \
  'let table = count_mode(train, mode, c);' \
  'let table = { let mut tr = Text { bytes: train.bytes.clone(), source: train.source, offset: train.offset }; tr.bytes.extend_from_slice(score); count_mode(&tr, mode, c) };'
# (c) the first byte of every context length left uncounted
plant c-sum src/ntable.rs \
  'for j in l.max(j0)..s.len() {' \
  'for j in (l + 1).max(j0)..s.len() {'
# (d) the scoring windows are not the trainer's
plant d-windows src/train.rs \
  'Pcg64::from_entropy(&[20_261_208])' \
  'Pcg64::from_entropy(&[20_261_209])'
# (e) the packed reader reads four bytes of an eight-byte key
plant e-key-read src/ntable.rs \
  'let k = rd(&self.buf, keys + mid * kw, kw);' \
  'let k = rd(&self.buf, keys + mid * kw, 4);'
# (e) the packed file writes n(s) one over
plant e-total-written src/ntable.rs \
  'put(&mut buf, total + i * tw, tw, lev.total[i]);' \
  'put(&mut buf, total + i * tw, tw, lev.total[i] + 1);'
# (f) the standard deviation over n, not n - 1
plant f-se src/ntable.rs \
  '/ (n - 1.0);' \
  '/ n;'
# (g) the cut keeps n(s) one over what it keeps
plant g-total src/ntable.rs \
  'out.total.push(tot);' \
  'out.total.push(tot + 1);'
# (g) the cut removes the shortest contexts first
plant g-order src/ntable.rs \
  'order.push((n, (CMAX - l) as u8, (base[l] + k) as u32));' \
  'order.push((n, l as u8, (base[l] + k) as u32));'
# (h) the cut by contexts writes n(s) one over
plant h-total src/ntable.rs \
  'kept.total.push(lev.total[i]);' \
  'kept.total.push(lev.total[i] + 1);'
# (h) the cut by contexts removes the shortest contexts first
plant h-order src/ntable.rs \
  'order.push((n, (CMAX - l) as u8, l as u32, i as u32));' \
  'order.push((n, l as u8, l as u32, i as u32));'

# (i) the windows counted as arm (a)'s own are drawn from another stream
plant i-drawn-stream src/ntable.rs \
  'let mut rng = SplitMix64(stream_seed(seed, "windows"));' \
  'let mut rng = SplitMix64(stream_seed(seed, "windowz"));'

# (j) the bar's threshold moved from three standard errors to 0.3
plant j-threshold src/ntable.rs \
  'pub const BAR_RATIO: f64 = 3.0;' \
  'pub const BAR_RATIO: f64 = 0.3;'
# (j) the bar's sign dropped: a table over the arm by three standard errors is met
plant j-sign src/ntable.rs \
  'if m > 0.0 && ratio > BAR_RATIO {' \
  'if ratio.abs() > BAR_RATIO {'
# (j) KN's difference taken the table less the arm
plant j-order src/ntable.rs \
  'let (m, se, r) = paired(arm, table);' \
  'let (m, se, r) = paired(table, arm);'
# (j) the training budget one byte over a 1,500-step run's predictions
plant j-first src/ntable.rs \
  'pub const FIRST: usize = 3_072_000;' \
  'pub const FIRST: usize = 3_072_001;'
# (j) KN's bar read at 4 bytes of context
plant j-cell src/ntable.rs \
  'pub const BAR_CONTEXT: usize = 5;' \
  'pub const BAR_CONTEXT: usize = 4;'
# (j) KP's far band starts at place 64
plant j-gain src/ntable.rs \
  'band(w, 9, 32) - band(w, 65, 128)' \
  'band(w, 9, 32) - band(w, 64, 128)'
# (j) KP's difference taken the table less the arm
plant j-kp-order src/ntable.rs \
  'let (m, se, r) = paired(&ga, &gt);' \
  'let (m, se, r) = paired(&gt, &ga);'
# (k) the second draw ignores ORIGIN-1's windows
plant k-avoid src/ntable.rs \
  'let mut held: Vec<usize> = avoid.to_vec();' \
  'let mut held: Vec<usize> = Vec::new();'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
