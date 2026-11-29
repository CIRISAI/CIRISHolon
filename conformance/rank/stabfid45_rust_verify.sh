#!/usr/bin/env bash
# stabfid45_rust_verify.sh -- the run driver of record (STABFID45_AMENDMENT_2.md): builds the engine's
# stabfid45_verify example (one cargo, guarded) and re-verifies run 1's GPU output, appending everything to
# stabfid45_rust.log. No Python. Usage: conformance/rank/stabfid45_rust_verify.sh
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$HERE/../../engine"
LOG="$HERE/stabfid45_rust.log"
G="env CARGO_GUARD_LOCK=/tmp/cargo_guard.holon.lock CARGO_GUARD_MAX_GB=3 CARGO_GUARD_FLOOR_GB=8 CARGO_INCREMENTAL=0 CARGO_BUILD_JOBS=2 nice -n 19 cargo_guard.sh"
echo "### STABFID-45 Rust verification, commit $(git -C "$HERE" rev-parse HEAD), $(date '+%F %T')" >> "$LOG"
(cd "$ENGINE" && $G cargo build --release -p holon --example stabfid45_verify) >> "$LOG" 2>&1 || { echo "### build failed" >> "$LOG"; exit 1; }
BIN="$ENGINE/target/release/examples/stabfid45_verify"
fail=0
run() { echo "### [$*]" >> "$LOG"; /usr/bin/time -f "### wall=%es peak_rss_kb=%M" timeout 600 "$BIN" "$@" >> "$LOG" 2>&1; rc=$?; echo "### exit=$rc" >> "$LOG"; [ $rc -eq 0 ] || fail=1; }
run identity
run verify "$HERE/stabfid45_witnesses.jsonl"
run plants "$HERE/stabfid45_witnesses.jsonl"
run brute ccz
run brute k4
run brute k5
run brute k5 real
run brute ccz2
run probe "$HERE/stabfid45_probe_n9.json"
run probe "$HERE/stabfid45_probe_n10.json"
run orbits "$HERE/stabfid45_raw.log"
echo "### rust verification complete, fail=$fail" >> "$LOG"
exit $fail
