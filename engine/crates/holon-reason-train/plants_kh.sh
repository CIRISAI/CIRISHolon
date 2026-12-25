#!/usr/bin/env bash
# KH's planted faults (src/kh.rs, tests/kh.rs): each one must turn a test of tests/kh.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_kh.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_kh (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/kh.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_kh"
WORK="$ROOT/work"
mkdir -p "$ROOT"

fresh() {
  rm -rf "${WORK:?}"
  mkdir -p "$WORK"
  cp "$TOOLCHAIN" "$WORK/rust-toolchain.toml"
  cp -r "$CRATE" "$WORK/holon-reason-train"
  rm -f "$WORK/holon-reason-train/plants_kh.sh" "$WORK/holon-reason-train/plants.sh"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test kh -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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
# 1. the gradient: the offset left out of the reverse pass's soft-max
plant grad-offset-dropped src/kh.rs \
  'softmax_grad(&z, win[p], inv, &mut dl);' \
  'softmax_grad(&lg, win[p], inv, &mut dl);'
# 2. zero offset is KG: one operation reordered in the reverse pass (the logits' rows taken from the last)
plant reverse-reordered src/kh.rs \
  'for v in 0..256usize {' \
  'for v in (0..256usize).rev() {'
# 2. zero offset is KG: the descent's weight decay dropped
plant descent-decay-dropped src/kh.rs \
  '            if decay[q] {' \
  '            if false && decay[q] {'
# 3. a silent process is the table: the offset scaled by a constant
plant offset-scaled src/kh.rs \
  'z[v] = off_t[v] + lg[v];' \
  'z[v] = 1.5 * off_t[v] + lg[v];'
# 3. the table's bits in nats, not bits
plant table-bits-nats src/kh.rs \
  's += -o[(p - 1) * 256 + w[p] as usize] / std::f64::consts::LN_2;' \
  's += -o[(p - 1) * 256 + w[p] as usize];'
# 4. the history shifted to include byte t
plant history-includes-t src/kh.rs \
  'let h = &text[start + t - t.min(c)..start + t];' \
  'let h = &text[start + t + 1 - t.min(c)..start + t + 1];'
# 4. the history reaching before the window's first byte
plant history-before-window src/kh.rs \
  'let h = &text[start + t - t.min(c)..start + t];' \
  'let h = &text[start + t - c..start + t];'
# 4. a zero probability not refused
plant zero-p-unrefused src/kh.rs \
  'if !l.is_finite() {' \
  'if false {'
# 5. the sampler draws on the whole file
plant sampler-whole-file src/kh.rs \
  'lo + rng.below((hi - lo - TAIL) as u64) as usize' \
  'rng.below((hi - TAIL) as u64) as usize'
# 5. the 80,000,000-byte range taken as 82,000,000
plant range-82m src/kh.rs \
  'pub const TRAIN80: (usize, usize) = (0, 80_000_000);' \
  'pub const TRAIN80: (usize, usize) = (0, 82_000_000);'
# 6. the held-out stream replayed with the wrong step count
plant heldout-wrong-steps src/kh.rs \
  'crate::kg::heldout_starts(self.hi - self.lo, seed, steps)' \
  'crate::kg::heldout_starts(self.hi - self.lo, seed, steps / 2)'
# 7. the bar: n in place of n - 1
plant bar-n src/kh.rs \
  '.sum::<f64>() / (n - 1.0);' \
  '.sum::<f64>() / n;'

# 8. (i) KR's cell: one count of the table changed (the space's count at length 0 of the first file, plus one)
plant kr-count-changed src/kh.rs \
  'crate::ncost::build(&n, KR_BUDGET)' \
  '{ let mut k = crate::ncost::build(&n, KR_BUDGET)?; let l0 = &mut k.built.kq.first.levels[0]; let i = l0.byte.iter().position(|&b| b == 32).unwrap(); l0.count[i] += 1; Ok(k) }'
# 8. (ii) KR's cell: one offset moved by 1e-6 (the target byte's at place 64 of every window)
plant offset-moved src/kh.rs \
  'row[x] = l;' \
  'row[x] = if t == 64 && x == text[start + t] as usize { l + 1e-6 } else { l };'

# 9. the by-place path: place p reads the offsets of place p + 1 (place 128 keeps its own) (the attack's plant A)
plant offset-place-shift src/kh.rs \
  'let (mut lg, mut z) = (vec![0.0; 256], vec![0.0; 256]);' \
  'let (mut lg, mut z) = (vec![0.0; 256], vec![0.0; 256]); let shifted: Vec<f64> = (0..POS).flat_map(|q| { let q = if q + 1 < POS { q + 1 } else { q }; off[q * 256..(q + 1) * 256].to_vec() }).collect(); let off = &shifted[..];'
# 9. the table's place bits read the byte before the target
plant table-place-shift src/kh.rs \
  'win[p] as usize] / std::f64::consts::LN_2).collect()' \
  'win[p - 1] as usize] / std::f64::consts::LN_2).collect()'
# 10. the last band from place 64
plant band-from-64 src/kh.rs \
  '[band(1, 8), band(9, 32), band(33, 64), band(65, 128)]' \
  '[band(1, 8), band(9, 32), band(33, 64), band(64, 128)]'
# 10. KP's G with its first band to place 33
plant g-band-to-33 src/kh.rs \
  'let g = band(9, 32) - band(65, 128);' \
  'let g = band(9, 33) - band(65, 128);'
# 11. the tables file's numbers read from the last
plant tables-numbers-reversed src/kh.rs \
  'f64::from_le_bytes(b[crate::kg::HEADER + 8 * q..crate::kg::HEADER + 8 + 8 * q]' \
  'f64::from_le_bytes(b[crate::kg::HEADER + 8 * (sh.numbers() - 1 - q)..crate::kg::HEADER + 8 + 8 * (sh.numbers() - 1 - q)]'
# 11. the header's count and the file's size not checked
plant tables-size-unchecked src/kh.rs \
  'if h[3] as usize != sh.numbers() || b.len() != crate::kg::HEADER + 8 * sh.numbers() {' \
  'if false {'
# 5. the sampler's start one byte under the range (a window can hold the last byte the table counted) (the attack's plant B)
plant sampler-one-under-lo src/kh.rs \
  'lo + rng.below((hi - lo - TAIL) as u64) as usize' \
  'lo - lo.min(1) + rng.below((hi - lo - TAIL) as u64) as usize'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
