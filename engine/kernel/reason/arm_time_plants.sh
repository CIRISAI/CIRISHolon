#!/usr/bin/env bash
# REASON R33: the planted faults of the arm's forward in WebAssembly (crate holon-reason-wasm, arm_time.mjs).
# Each plant edits one line, runs the one test it must turn red through the slot wrapper (one slot a plant), and
# puts the line back. A plant is caught when its test is red.
#   arm_time_plants.sh <target dir> <arm.wasm plain> <arm.wasm simd128> <weights a> <native_a.hrp> <scoring text>
set -uo pipefail
TD="${1:?target dir}"; WP="${2:?plain wasm}"; WS="${3:?simd128 wasm}"; WA="${4:?weights a}"; HRP="${5:?native hrp}"; SC="${6:?scoring text}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
LIB="$ENGINE/crates/holon-reason-wasm/src/lib.rs"
HOST="$HERE/arm_time.mjs"
SLOT=/home/user/sched/bin/slot
BAK="$(mktemp -d)"
cp "$LIB" "$BAK/lib.rs"; cp "$HOST" "$BAK/arm_time.mjs"
restore() { cp "$BAK/lib.rs" "$LIB"; cp "$BAK/arm_time.mjs" "$HOST"; rm -rf "${BAK:?}"; }
trap restore EXIT
cargo_test() {
  (cd "$ENGINE" && SLOTS=2 "$SLOT" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TD" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    cargo test --release -p holon-reason-wasm --test arm -- --test-threads=1 "$1")
}
caught=0; total=0
plant() { # name, file, from, to, command...
  local name="$1" file="$2" from="$3" to="$4"; shift 4
  total=$((total + 1))
  grep -qF -- "$from" "$file" || { echo "plant $name: line not found"; return; }
  FROM="$from" TO="$to" node -e 'const fs=require("fs");const f=process.argv[1];const s=fs.readFileSync(f,"utf8");fs.writeFileSync(f,s.replace(process.env.FROM,process.env.TO));' "$file"
  if "$@" > "$BAK/out.txt" 2>&1; then echo "plant $name: NOT caught"; tail -5 "$BAK/out.txt"
  else caught=$((caught + 1)); echo "plant $name: caught ($(grep -m1 -E 'FAIL|panicked|RED' "$BAK/out.txt" | cut -c1-160))"; fi
  cp "$BAK/lib.rs" "$LIB"; cp "$BAK/arm_time.mjs" "$HOST"
}
# 1. the probabilities scaled off one by 1e-4: the row sums are red
plant sum-off-one "$LIB" 'self.out.copy_from_slice(self.net.probs());' \
  'self.out.iter_mut().zip(self.net.probs()).for_each(|(o, p)| *o = p * 1.0001);' cargo_test probabilities_sum_to_one
# 2. an unknown tag taken as arm (a): the refusal test is red
plant tag-falls-to-a "$LIB" '_ => return Err(Refusal::Tag),' '_ => Arm::Beat,' cargo_test wrong_arm_tag_refused
# 3. the WebAssembly build fed the window one byte on: the agreement with the native build is red
plant window-shifted "$HOST" 'tx.subarray(w.start, w.start + W)' 'tx.subarray(w.start + 1, w.start + 1 + W)' \
  env SLOTS=2 "$SLOT" node "$HOST" check "$WP" a "$WA" "$HRP" "$SC"
# 4. the simd128 build fed the window one byte on: the plain-against-simd128 bit check is red
plant simd-window-shifted "$HOST" 'a.forward(win); b.forward(win);' 'a.forward(win); b.forward(tx.subarray(i * W + 1, (i + 1) * W + 1));' \
  env SLOTS=2 "$SLOT" node "$HOST" same "$WP" "$WS" a "$WA" "$SC"
echo "plants caught: $caught of $total"
[ "$caught" -eq "$total" ]
