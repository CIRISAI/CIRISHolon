#!/usr/bin/env bash
# WC lane plant WP7 (SPEC_WC section 10): the lane built with -fmad=true must turn WCG7 red. Rebuilds the lane
# unplanted afterwards and checks the PTX is back. Run under grace-sched, only when no other compute process holds
# the card. usage: CARGO_TARGET_DIR=<dir> plantswc_gpu.sh
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAN="$HERE/../crates/holon-gpu/Cargo.toml"
PTX="$HERE/../crates/holon-gpu/kernels/wc.ptx"
BIN="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR}/release/wcgpu"
if nvidia-smi --query-compute-apps=pid --format=csv,noheader | grep -q .; then echo "card busy"; exit 75; fi
good=$(sha256sum "$PTX" | cut -d' ' -f1)
WC_PLANT_FMAD=1 cargo build -q --release --manifest-path "$MAN" --bin wcgpu || exit 2
echo "planted PTX: $(grep -c 'fma.rn.f64' "$PTX") fused multiply-adds"
out=$("$BIN" pins "$(mktemp)" 2>/dev/null | grep WCG7)
echo "$out"
cargo build -q --release --manifest-path "$MAN" --bin wcgpu || exit 2
[ "$(sha256sum "$PTX" | cut -d' ' -f1)" = "$good" ] || { echo "PTX not restored"; exit 3; }
case "$out" in *FAIL*) echo "WP7: named WCG7; RED (caught)"; exit 0 ;; *) echo "WP7: named WCG7; NOT CAUGHT"; exit 1 ;; esac
