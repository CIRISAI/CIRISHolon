#!/usr/bin/env bash
# WC amendment 2's lane plant WB-P7 (SPEC_WC_AMEND2.md section 7): the lane built to read BM0 for b = 1 states
# (-DWC_PLANT_B0) must turn WB4 red (CORNERS' odd states in the moving script). The planted binary is
# built and kept aside, the lane rebuilt unplanted and its PTX checked back, then the planted binary runs on the device
# through gpuwca.sh (the lock, the temperature rules). Each build goes through the scheduler. usage: CARGO_TARGET_DIR=<dir> plantswca_gpu.sh
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAN="$HERE/../crates/holon-gpu/Cargo.toml"
PTX="$HERE/../crates/holon-gpu/kernels/wc.ptx"
BIN="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR}/release/wcgpu"
AWAY="$HERE/build/wcgpu_plant_wbp7"
mkdir -p "$HERE/build"
good=$(sha256sum "$PTX" | cut -d' ' -f1)
~/.local/bin/grace-sched run --owner holon --kind "WC-A2 WB-P7 build" --peak 6 --priority low --timeout 3600 --wait 86400 -- env WC_PLANT_B0=1 nice cargo build -q --release --manifest-path "$MAN" --bin wcgpu 2>/dev/null || exit 2
echo "planted PTX: $(sha256sum "$PTX" | cut -c1-16) against the unplanted $(echo "$good" | cut -c1-16)"
cp "$BIN" "${AWAY:?}"
~/.local/bin/grace-sched run --owner holon --kind "WC-A2 WB-P7 rebuild" --peak 6 --priority low --timeout 3600 --wait 86400 -- nice cargo build -q --release --manifest-path "$MAN" --bin wcgpu 2>/dev/null || exit 2
[ "$(sha256sum "$PTX" | cut -d' ' -f1)" = "$good" ] || { echo "PTX not restored"; exit 3; }
out=$("$HERE/gpuwca.sh" "WC-A2 WB-P7 lane" 3600 -- "$AWAY" pinsb "$HERE/build/pinswcb_lane_p7.json" 2>/dev/null | grep -E "^WB4|^GPU_RUN")
echo "$out"
case "$out" in *"WB4: FAIL"*) echo "WB-P7: named WB4; RED (caught)"; exit 0 ;; *) echo "WB-P7: named WB4; NOT CAUGHT"; exit 1 ;; esac
