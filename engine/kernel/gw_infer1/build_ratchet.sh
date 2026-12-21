#!/usr/bin/env bash
# build_ratchet.sh: R-N's `trace` and R-W's `trace_engine.wasm` rebuilt with rustc 1.95.0 from a `git archive` of
# RATCHET's trace engine (stake section 3, lines 193 and 194; README 1 and 2.4), each held to the stake's byte count
# and to the lane's step-2 digest (engine/kernel/gate_gw/logs/step2.out); then `gwrun` and `pingw` built by name
# (README 5.3; section 14 item 34).
#   bash build_ratchet.sh [--src <dir>] [--target <dir>]
# --src (default $S/ratchet_src) is where the archive is unpacked and --target (default $S/target/ratchet) the cargo
# target directory of the two RATCHET builds; README 2.4 names the defaults, and the flags let a development run build
# under $S/dev/ (README 12). RATCHET's checkout is only read: `git archive` of its checked-out HEAD, which writes
# nothing there. The archive's lib.rs must equal the vendored copy the referee imports (SPEC_GOLDWORM section 7).
# Every build is nice'd, takes $S/cargo.lock, runs offline and stops when less than 30 GB is free (shared machine).
# Exit 0 when every digest and byte count is the staked one, 1 when one differs, 2 on an error of its own.
set -euo pipefail

S="${GW_INFER1_SCRATCH:?GW_INFER1_SCRATCH is unset}"
R="${GW_INFER1_RATCHET:?GW_INFER1_RATCHET is unset}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
SRC="$S/ratchet_src"
TR="$S/target/ratchet"
while [ $# -gt 0 ]; do
  case "$1" in
    --src) SRC="${2:?--src needs a directory}"; shift 2 ;;
    --target) TR="${2:?--target needs a directory}"; shift 2 ;;
    *) echo "usage: bash build_ratchet.sh [--src <dir>] [--target <dir>]" >&2; exit 2 ;;
  esac
done

# Stake lines 193 and 194 (bytes) with the lane's step-2 record (the digests in full).
TRACE_SHA=91bb06583976946b058b50dbcfb814b551b3c54080d0bd7acd9bdd19fb879374
TRACE_BYTES=518736
WASM_SHA=8ef7581efb34448c6cc2b79368cabb5ed4e2253876ea5108e2954a88c7a55e4f
WASM_BYTES=43659
TOOLCHAIN=1.95.0
MIN_FREE_KB=$((30 * 1024 * 1024))

free_kb() { df -Pk "$S" | awk 'NR == 2 { print $4 }'; }
need_disk() {
  if [ "$(free_kb)" -lt "$MIN_FREE_KB" ]; then echo "build_ratchet: less than 30 GB free under \$S; no build" >&2; exit 2; fi
}
# cargo, the machine's one form: flock, nice, two jobs, no wrapper, no incremental state, offline. Its output is shown
# only when it fails.
build() {
  local target="$1"; shift
  local log
  need_disk
  if ! log="$(flock "$S/cargo.lock" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$target" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
      nice -n 19 cargo "+$TOOLCHAIN" build --release --offline "$@" 2>&1)"; then
    printf '%s\n' "$log" >&2
    echo "build_ratchet: cargo build $* failed" >&2
    exit 2
  fi
}
sha() { sha256sum "$1" | cut -c1-64; }
bytes() { stat -c %s "$1"; }

red=0
held() { # <what> <file> <sha256> <bytes>
  local h b
  h="$(sha "$2")"; b="$(bytes "$2")"
  if [ "$h" = "$3" ] && [ "$b" = "$4" ]; then
    echo "build_ratchet: $1 sha256 $h, $b bytes: the staked file"
  else
    echo "build_ratchet: RED $1 sha256 $h, $b bytes; staked $3, $4 bytes"
    red=1
  fi
}

# ---- the archive: RATCHET's trace engine at its checked-out HEAD, unpacked outside both working trees
mkdir -p "$SRC"
rm -rf "${SRC:?}/experiments/trace_engine"
git -C "$R" archive --format=tar HEAD experiments/trace_engine | tar -x -C "$SRC"
ARCH="$SRC/experiments/trace_engine"
if [ "$(sha "$ARCH/src/lib.rs")" != "$(sha "$ENGINE/vendor/trace_engine/src/lib.rs")" ]; then
  echo "build_ratchet: RED the archive's lib.rs differs from the vendored lib.rs the referee imports"
  exit 1
fi
echo "build_ratchet: the archive's lib.rs equals engine/vendor/trace_engine/src/lib.rs"

# ---- R-N and R-W (the lane's recipe, engine/kernel/gate_gw/step2_producers.sh)
mkdir -p "$TR"
( cd "$ARCH" && build "$TR" --bin trace )
( cd "$ARCH" && build "$TR" --lib --target wasm32-unknown-unknown )
held "R-N trace" "$TR/release/trace" "$TRACE_SHA" "$TRACE_BYTES"
held "R-W trace_engine.wasm" "$TR/wasm32-unknown-unknown/release/trace_engine.wasm" "$WASM_SHA" "$WASM_BYTES"

# ---- gwrun and pingw by name (README 5.3; section 14 item 34): their digests are taken here, at the build
for ex in gwrun pingw; do
  ( cd "$ENGINE" && build "$S/target" -p holon-kernel-ref --example "$ex" )
  f="$S/target/release/examples/$ex"
  echo "build_ratchet: $ex sha256 $(sha "$f"), $(bytes "$f") bytes"
done

exit "$red"
