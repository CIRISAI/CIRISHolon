#!/usr/bin/env bash
# WC amendment 1's lane plant WA-P8 (SPEC_WC_AMEND1.md section 8): the lane built to read the axis from its compiled constant
# (-DWC_PLANT_AXIS: n0, n2 <- K[15], K[16], the record's bits) must turn WA5 red at every script axis. The planted binary is
# built and kept aside, the lane rebuilt unplanted and its PTX checked back, then the planted binary runs on the device
# through gpuwca.sh (the lock, the temperature rules). Each build goes through the scheduler. usage: CARGO_TARGET_DIR=<dir> plantswca_gpu.sh
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAN="$HERE/../crates/holon-gpu/Cargo.toml"
PTX="$HERE/../crates/holon-gpu/kernels/wc.ptx"
BIN="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR}/release/wcgpu"
AWAY="$HERE/build/wcgpu_plant_p8"
mkdir -p "$HERE/build"
good=$(sha256sum "$PTX" | cut -d' ' -f1)
~/.local/bin/grace-sched run --owner holon --kind "WC-A1 WA-P8 build" --peak 6 --priority low --timeout 3600 --wait 86400 -- env WC_PLANT_AXIS=1 nice cargo build -q --release --manifest-path "$MAN" --bin wcgpu 2>/dev/null || exit 2
echo "planted PTX: $(grep -c 'wc_gtab' "$PTX") wc_gtab references, axis from the constant: $(sha256sum "$PTX" | cut -c1-16) against $(echo "$good" | cut -c1-16)"
cp "$BIN" "${AWAY:?}"
~/.local/bin/grace-sched run --owner holon --kind "WC-A1 WA-P8 rebuild" --peak 6 --priority low --timeout 3600 --wait 86400 -- nice cargo build -q --release --manifest-path "$MAN" --bin wcgpu 2>/dev/null || exit 2
[ "$(sha256sum "$PTX" | cut -d' ' -f1)" = "$good" ] || { echo "PTX not restored"; exit 3; }
out=$("$HERE/gpuwca.sh" "WC-A1 WA-P8 lane" 3600 -- "$AWAY" pinsa1 "$HERE/build/pinswca_lane_p8.json" 2>/dev/null | grep -E "^WA5|^GPU_RUN")
echo "$out"
case "$out" in *"WA5: FAIL"*) echo "WA-P8: named WA5; RED (caught)"; exit 0 ;; *) echo "WA-P8: named WA5; NOT CAUGHT"; exit 1 ;; esac
