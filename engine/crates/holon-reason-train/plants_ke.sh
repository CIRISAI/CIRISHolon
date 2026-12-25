#!/usr/bin/env bash
# KE's planted faults (src/nescape.rs, tests/nescape.rs): each one must turn a test of tests/nescape.rs red.
#
# usage: CARGO_TARGET_DIR=<target dir> [SLOT=<slot wrapper>] engine/crates/holon-reason-train/plants_ke.sh
#
# For each fault: the crate is copied to a scratch directory under $CARGO_TARGET_DIR/plants_ke (with the engine's
# rust-toolchain.toml and the workspace's release profile), one mutation is applied (an exact string that must occur
# exactly once in its file, else the script fails), and tests/nescape.rs is run through the slot wrapper, which is
# taken once for each fault. The fault is caught when any test is red. The unmutated copy is run first and must be
# green. One line a fault, then "N of N caught"; the exit code is 0 only when every fault is caught. The scratch
# directory is removed at the end.
set -uo pipefail

: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the cargo target directory of this lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLCHAIN="$CRATE/../../rust-toolchain.toml"
[ -f "$TOOLCHAIN" ] || { echo "no rust-toolchain.toml at $TOOLCHAIN" >&2; exit 2; }
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
ROOT="$CARGO_TARGET_DIR/plants_ke"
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
    CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release --test nescape -- --test-threads=1) > "$ROOT/$1.log" 2>&1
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

# (W) one more in the denominator of the interpolation
plant w-denominator src/nescape.rs \
  'out[x] = (nx[x] as f64 + u as f64 * out[x]) / (n as f64 + u as f64);' \
  'out[x] = (nx[x] as f64 + u as f64 * out[x]) / (n as f64 + u as f64 + 1.0);'
# (W) the window's context reaches two bytes before its first
plant w-before-window src/nescape.rs \
  'let hist = &text[start..start + t + 1];' \
  'let hist = &text[start.saturating_sub(2)..start + t + 1];'
# (C) no exclusion in n' and u'
plant c-no-exclusion src/nescape.rs \
  'if !taken[lev.byte[k] as usize] {' \
  'if true {'
# (C) PPMC's escape one over
plant c-escape src/nescape.rs \
  '((n1 + u1) as f64, u1 as f64)' \
  '((n1 + u1) as f64, u1 as f64 + 1.0)'
# (D) Howard's share 2n - 1/2
plant d-share src/nescape.rs \
  'let num = if howard { 2.0 * lev.count[k] as f64 - 1.0 } else { lev.count[k] as f64 };' \
  'let num = if howard { 2.0 * lev.count[k] as f64 - 0.5 } else { lev.count[k] as f64 };'
# (D) Howard's escape over n', not 2 n'
plant d-escape src/nescape.rs \
  '(2.0 * n1 as f64, u1 as f64)' \
  '(2.0 * n1 as f64, 2.0 * u1 as f64)'
# (C, D) the rest shared over 256, not over the bytes not taken out
plant cd-rest src/nescape.rs \
  'let share = esc / (256 - ntaken) as f64;' \
  'let share = esc / 256.0;'
# (K) the shorter lengths read on the table's own counts, not continuation counts
plant k-plain-counts src/nescape.rs \
  'if l == c { (&self.table.levels[l], &self.disc_raw[l]) } else { (&self.cont[l], &self.disc_cont[l]) };' \
  'if l == c { (&self.table.levels[l], &self.disc_raw[l]) } else { (&self.table.levels[l], &self.disc_raw[l]) };'
# (K) the longest length fixed at the table's order: a short place reads its top on continuation counts
plant k-place src/nescape.rs \
  'if l == c { (&self.table.levels[l], &self.disc_raw[l]) } else' \
  'if l == self.order() { (&self.table.levels[l], &self.disc_raw[l]) } else'
# (K) gamma without the discount of counts of 3 or more
plant k-gamma src/nescape.rs \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64 + disc.d[2] * ni[2] as f64;' \
  'let gamma = disc.d[0] * ni[0] as f64 + disc.d[1] * ni[1] as f64;'
# (K) continuation counts keyed on the context with its newest byte dropped, not its oldest
plant k-cont-key src/nescape.rs \
  'let s = up.ctx[i] & mask;' \
  'let s = up.ctx[i] >> 8;'
# (K) D2 over n1, not n2
plant k-d2 src/nescape.rs \
  'let d2 = 2.0 - 3.0 * y * n3 / n2;' \
  'let d2 = 2.0 - 3.0 * y * n3 / n1;'
# (K) the fallback to 1/2 only when n1 is zero
plant k-half src/nescape.rs \
  'if n[0] == 0 || n[1] == 0 {' \
  'if n[0] == 0 {'
# (K) a discount out of range replaced by the plain form even where the formula's reading is a distribution
plant k-range-plain src/nescape.rs \
  'Disc { d: [d1, d2, d3], n, form }' \
  'Disc { d: if inside { [d1, d2, d3] } else { [y; 3] }, n, form }'
# (K) a discount out of range kept where it leaves a context's gamma at zero or under
plant k-range-unchecked src/nescape.rs \
  'if d.form == DiscForm::OutOfRange && !(0..lev.ctx.len()).all(|i| d.gamma(lev, i) > 0.0) {' \
  'if false {'
# (K) no refusal of gamma at zero or under
plant k-refuse src/nescape.rs \
  'assert!(gamma > 0.0, ' \
  'debug_assert!(gamma > 0.0 || true, '
# (K) continuation counts taken over the bytes AFTER s'x (the different bytes that follow), not the bytes before
plant k-cont-following src/nescape.rs \
  'keys.push(((s as u128) << 8) | up.byte[k] as u128);' \
  'keys.push(up.ctx[i] as u128 + 0 * s as u128);'
# the cut by contexts takes the largest n(s) first
plant cut-order src/nescape.rs \
  '    order.sort_unstable();' \
  '    order.sort_unstable_by(|a, b| b.cmp(a));'
# the bisection of the rows "both within": its comparison flipped
plant bisect-flip src/nescape.rs \
  '(held_with_cont(&t, c) <= budget, t)' \
  '(held_with_cont(&t, c) > budget, t)'
# the ablation's swap keeps the table's own discounts of the continuation counts
plant swap-disc src/nescape.rs \
  'disc_cont: donor.disc_cont.clone() }' \
  'disc_cont: own.disc_cont }'

rm -rf "${ROOT:?}/target" "${WORK:?}"
echo "$CAUGHT of $N caught"
[ "$CAUGHT" = "$N" ]
