#!/usr/bin/env bash
# R22's planted faults: each fault is applied to a scratch copy of this crate (its text must match exactly once), the
# crate's tests run through the slot wrapper, and the fault is caught when any test is red. Prints one line a fault
# and "N of N caught". The unplanted copy is run first and must be green.
#
# usage: plants_f2r.sh [WORK_DIR]   (WORK_DIR defaults to a new directory under ${TMPDIR:-/tmp})
# env:   SLOT (default /home/user/sched/bin/slot), SLOTS (default 2), PLANT_TARGET (cargo target directory,
#        default WORK_DIR/target)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
WORK="${1:-$(mktemp -d "${TMPDIR:-/tmp}/plants_f2r.XXXXXX")}"
SLOT="${SLOT:-/home/user/sched/bin/slot}"
export SLOTS="${SLOTS:-2}"
TARGET="${PLANT_TARGET:-$WORK/target}"
mkdir -p "$WORK"

# file<TAB>text<TAB>replacement
PLANTS=$(cat <<'EOF'
src/logp.rs	win[t + 1] as usize	win[t] as usize
src/logp.rs	(q as f64).ln() as f32	(q as f64).log2() as f32
src/stageset.rs	let x = net.stream(s);	let x = net.stream(s.saturating_sub(1));
src/stageset.rs	fctx.write_all(&[before])?;	let _ = before;
src/split.rs	class(win[t], target(win, t) as u8)	class(win[t.saturating_sub(1)], target(win, t) as u8)
src/split.rs	s.count[c] += 1;	s.count[c] += 1 + (c == START) as u64;
src/table.rs	None => count_whole(&train.bytes),	None => count_whole(&score.bytes),
src/table.rs	pub const HALF: f64 = 0.5;	pub const HALF: f64 = 0.0;
src/armio.rs	if got != sha.to_ascii_lowercase() {	if false {
src/armio.rs	if want != got {	if false {
src/armio.rs	if tag != arm.tag() {	if false {
src/armio.rs	if i >= first {	if i + 1 >= first {
src/stageset.rs	.filter(|&&b| b).count() % 3	.filter(|&&b| b).count()
src/stageset.rs	if count == 0 || count % 32 != 0 {	if count == 0 {
src/f2rcmd.rs	stageset::turned(sh, s)	stageset::turned(sh, s.min(4))
src/armio.rs	m.push(format!("\"n\": {}", self.n));	m.push(format!("\"n\": {}", self.n + 1));
src/armio.rs	if sha == SCORE_SHA256 {	if false {
src/f2rcmd.rs	let Rule::Stride { start, count, .. } = rule else {	io(std::fs::create_dir_all(&out))?; let Rule::Stride { start, count, .. } = rule else {
src/f2rcmd.rs	bits a character ({:.9}) from forward's nats	nats ({:.9}) from forward's nats
src/f2rcmd.rs	[s, n] => Ok((s.parse	[n, s] => Ok((s.parse
src/f2rcmd.rs	command: a.to_vec(),	command: a[1..].to_vec(),
src/f2rcmd.rs	windows: rule_s.clone(),	windows: String::new(),
src/f2rcmd.rs	weights: Some((wpath.display().to_string(), wsha)),	weights: Some((wpath.display().to_string(), String::new())),
EOF
)

fresh_copy() {
  rm -rf "${WORK:?}/crate"
  mkdir -p "$WORK/crate"
  cp -r "$HERE/Cargo.toml" "$HERE/ORIGIN.sha256" "$HERE/src" "$HERE/examples" "$HERE/tests" "$WORK/crate/"
  cp "$ENGINE/rust-toolchain.toml" "$WORK/crate/"
  printf '\n[workspace]\n' >> "$WORK/crate/Cargo.toml"
}

run_tests() {
  (cd "$WORK/crate" && "$SLOT" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TARGET" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    cargo test --release -q -- --test-threads=1) >"$WORK/last.log" 2>&1
}

fresh_copy
if ! run_tests; then
  echo "the unplanted copy is red: see $WORK/last.log"
  tail -30 "$WORK/last.log"
  exit 1
fi
echo "unplanted: green"

n=0
caught=0
while IFS=$'\t' read -r file old new; do
  [ -n "$file" ] || continue
  n=$((n + 1))
  fresh_copy
  count=$(OLD="$old" NEW="$new" F="$WORK/crate/$file" node -e '
    const fs = require("fs");
    const s = fs.readFileSync(process.env.F, "utf8");
    const k = s.split(process.env.OLD).length - 1;
    if (k === 1) fs.writeFileSync(process.env.F, s.replace(process.env.OLD, () => process.env.NEW));
    process.stdout.write(String(k));
  ')
  if [ "$count" != "1" ]; then
    echo "plant $n ($file: $old): the text matches $count times, not once: NOT APPLIED"
    continue
  fi
  if run_tests; then
    echo "plant $n ($file: $old -> $new): all green: NOT CAUGHT"
  else
    red=$(grep -E "^test .* FAILED$|panicked at" "$WORK/last.log" | head -3 | tr '\n' ' ')
    echo "plant $n ($file: $old -> $new): caught: $red"
    caught=$((caught + 1))
  fi
done <<< "$PLANTS"
echo "$caught of $n caught"
[ "$caught" -eq "$n" ]
