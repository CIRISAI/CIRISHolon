#!/usr/bin/env bash
# R52's planted faults: each fault is applied to a scratch copy of this crate (its text must match exactly once), the
# tests of `f2r export` and of the writers' command line (tests/exports.rs, tests/f2rcmd.rs) run through the slot
# wrapper, one slot a plant, and the fault is caught when any test is red. Prints one line a fault, with the first red
# test, and "N of N caught". The unplanted copy is run first and must be green.
#
# usage: plants_exports.sh [WORK_DIR]   (WORK_DIR defaults to a new directory under ${TMPDIR:-/tmp})
# env:   SLOT (default /home/user/sched/bin/slot), SLOTS (default 2), PLANT_TARGET (cargo target directory,
#        default WORK_DIR/target). HRT_GIT_DIR is set to this crate's directory, so the scratch copy's build.rs bakes
#        this checkout's commit into its binary (build.rs, src/gitstate.rs).
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
WORK="${1:-$(mktemp -d "${TMPDIR:-/tmp}/plants_exports.XXXXXX")}"
SLOT="${SLOT:-/home/user/sched/bin/slot}"
export SLOTS="${SLOTS:-2}"
export HRT_GIT_DIR="$HERE"
TARGET="${PLANT_TARGET:-$WORK/target}"
mkdir -p "$WORK"

# file<TAB>text<TAB>replacement
PLANTS=$(cat <<'EOF'
src/exports.rs	tg[t] = lp[t * V + logp::target(win, t)];	tg[t] = lp[t * V + win[t] as usize];
src/exports.rs	if j < 64 {	if j < 63 {
src/exports.rs	if j < p.stages_first {	if j <= p.stages_first {
src/exports.rs	let x = net.stream(st);	let x = net.stream(st.saturating_sub(1));
src/exports.rs	fst.put(&(s as u64).to_le_bytes())?;	fst.put(&(s as u64 + 1).to_le_bytes())?;
src/exports.rs	fc.put(text.window(s - 1, 1))?;	fc.put(text.window(s, 1))?;
src/exports.rs	fw.put(&win[..T])?;	fw.put(&win[1..])?;
src/exports.rs	if touches_sealed(text.source, text.offset + s as u64, W as u64) {	if false {
src/exports.rs	u64::from_le_bytes(c.try_into().unwrap()) as usize	u64::from_be_bytes(c.try_into().unwrap()) as usize
src/exports.rs	if s != seed {	if false {
src/exports.rs	Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")))	Net::new(arm, &mut SplitMix64(stream_seed(seed, "windows")))
src/exports.rs	if have != bytes {	if false {
src/exports.rs	m.push(format!("\"seed\": {seed}"));	m.push(format!("\"seed\": {}", seed + 1));
src/gitstate.rs	git(&["rev-parse", "HEAD"])?	git(&["rev-parse", "HEAD~1"])?
src/exports.rs	for f in [ffull, ftgt, f64w].into_iter().flatten() {	for f in [ffull, ftgt].into_iter().flatten() {
src/exports.rs	self.h.update(b);	self.h.update(&b[..b.len() / 2]);
src/exports.rs	if logp64 && n < 64 {	if false {
src/exports.rs	if starts.contains(&0) {	if false {
src/exports.rs	if stages.windows(2).any(|p| p[0] >= p[1]) {	if false {
src/exports.rs	[_, s, steps, "bin"] if s.starts_with('s')	[_, s, _, steps] if s.starts_with('s')
src/exports.rs	"a" | "b" | "c" | "d" | "e" => Ok(Arm::parse(s)),	"a" | "b" | "c" | "d" | "e" | "f" => Ok(Arm::parse(s)),
src/exports.rs	if out.exists() && io(std::fs::read_dir(&out))?.next().is_some() {	if false {
src/exports.rs	text.offset + s as u64 - 1, 1)	text.offset + s as u64, 1)
src/f2rcmd.rs	flat_map(|r| r[1..].iter().copied())	flat_map(|r| r[..129].iter().copied())
src/f2rcmd.rs	if w != from_ctx()? {	if false {
src/f2rcmd.rs	(false, true) => from_ctx(),	(false, true) => Err("no win.u8".into()),
src/sha256.rs	let need = 64 - self.buf.len();	let need = 63 - self.buf.len();
src/exports.rs	let sha = sha256::hex(&bytes);	if let Some(d) = p.parent() { let _ = std::fs::create_dir_all(d); } let _ = std::fs::write(&p, &bytes); let sha = sha256::hex(&bytes);
src/exports.rs	if start_bytes.is_some() && lexical(&wpath).starts_with(lexical(&out)) {	if false {
src/exports.rs	crate::gitstate::built()	crate::gitstate::checkout(Path::new(&std::env::var("HRT_GIT_DIR").unwrap_or_else(|_| env!("CARGO_MANIFEST_DIR").to_string())))
src/gitstate.rs	Some((head, st.is_empty()))	Some((head, true))
src/armio.rs	if let Some(j) = first_out.filter(|&j| j < n) {	if let Some(j) = first_out.filter(|&j| j < n).filter(|_| false) {
src/armio.rs	v.try_reserve_exact(count).map_err	v.reserve_exact(count); Ok::<(), ()>(()).map_err
src/armio.rs	first.checked_add(count)	Some(first.wrapping_add(count))
EOF
)

fresh_copy() {
  rm -rf "${WORK:?}/crate"
  mkdir -p "$WORK/crate"
  cp -r "$HERE/Cargo.toml" "$HERE/build.rs" "$HERE/ORIGIN.sha256" "$HERE/src" "$HERE/examples" "$HERE/tests" "$WORK/crate/"
  cp "$ENGINE/rust-toolchain.toml" "$WORK/crate/"
  printf '\n[workspace]\n' >> "$WORK/crate/Cargo.toml"
}

run_tests() {
  (cd "$WORK/crate" && "$SLOT" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TARGET" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    cargo test --release -q --test exports --test f2rcmd -- --test-threads=1) >"$WORK/last.log" 2>&1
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
    red=$(grep -E "^test .* FAILED$|^---- .* stdout ----$|error\[" "$WORK/last.log" | head -2 | tr '\n' ' ')
    echo "plant $n ($file: $old -> $new): caught: $red"
    caught=$((caught + 1))
  fi
done <<< "$PLANTS"
rm -rf "${WORK:?}/crate"
echo "$caught of $n caught"
[ "$caught" -eq "$n" ]
