#!/usr/bin/env bash
# SPEC_WC amendment 3, the lane step (SPEC_WC_AMEND3.md sections 3, 4 and 7, step 5), in its order:
#  WB-P3L landed: the lane built from an edited copy of wc.cu (wc_brow regrouped as b0 f0 + (b1 f1 + b2 f2), named to build.rs by
#    WC_CU_SRC; the committed wc.cu is not touched) writes the section "full", and its pins must differ from the unplanted lane's;
#  WB4 (full): the unplanted lane's pins equal pinswcc.json byte for byte;
#  WB-P3L against WB4 (full): the planted lane's verdict must be FAIL;
#  WB-P7 (on full): amendment 2's planted lane (-DWC_PLANT_B0) on the section "full", WB4 (full) must be FAIL.
# Each planted binary is built and kept aside, the lane rebuilt unplanted and its PTX checked against its blob at b3e62c57; every
# device run goes through gpuwca.sh (the scheduler, the one device lock, no start above 75 C or with another compute process,
# stopped at 83 C). usage: CARGO_TARGET_DIR=<dir> plantswcc_gpu.sh
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MAN="$HERE/../crates/holon-gpu/Cargo.toml"
PTX="$HERE/../crates/holon-gpu/kernels/wc.ptx"
CU="$HERE/../crates/holon-gpu/kernels/wc.cu"
BIN="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR}/release/wcgpu"
B="$HERE/build"
mkdir -p "$B"
good=$(git -C "$HERE" show b3e62c57:engine/crates/holon-gpu/kernels/wc.ptx | sha256sum | cut -d' ' -f1)
build() { # kind, env...
  local kind="$1"; shift
  ~/.local/bin/grace-sched run --owner holon --kind "$kind" --peak 6 --priority low --timeout 3600 --wait 86400 -- env "$@" nice cargo build -q --release --manifest-path "$MAN" --bin wcgpu 2>&1 | grep -v "^grace-sched" | tail -5
}
unplanted() {
  build "WC-A3 lane rebuild" CARGO_TARGET_DIR="$CARGO_TARGET_DIR"
  [ "$(sha256sum "$PTX" | cut -d' ' -f1)" = "$good" ] || { echo "PTX not restored to its blob at b3e62c57"; exit 3; }
}

# the planted binaries, built and kept aside
sed 's/    return (b\[3 \* q\] \* f0 + b\[3 \* q + 1\] \* f1) + b\[3 \* q + 2\] \* f2;/    return b[3 * q] * f0 + (b[3 * q + 1] * f1 + b[3 * q + 2] * f2);/' "$CU" > "$B/wc_p3l.cu"
[ "$(diff "$CU" "$B/wc_p3l.cu" | grep -c '^[<>]')" = 2 ] || { echo "WB-P3L: the edit did not land on one line"; exit 2; }
build "WC-A3 WB-P3L build" CARGO_TARGET_DIR="$CARGO_TARGET_DIR" WC_CU_SRC="$B/wc_p3l.cu"
echo "WB-P3L planted PTX: $(sha256sum "$PTX" | cut -c1-16) against the unplanted $(echo "$good" | cut -c1-16)"
cp "$BIN" "$B/wcgpu_plant_wbp3l"
build "WC-A3 WB-P7 build" CARGO_TARGET_DIR="$CARGO_TARGET_DIR" WC_PLANT_B0=1
echo "WB-P7 planted PTX: $(sha256sum "$PTX" | cut -c1-16)"
cp "$BIN" "$B/wcgpu_plant_wbp7_full"
unplanted
cp "$BIN" "$B/wcgpu_a3"
echo "unplanted lane: PTX $(sha256sum "$PTX" | cut -c1-16), equal to its blob at b3e62c57"

dev() { "$HERE/gpuwca.sh" "$1" 3600 -- "$2" pinsc "$3" 2>/dev/null | grep -E "^WB4full|^GPU_RUN"; }
p3l=$(dev "WC-A3 WB-P3L lane" "$B/wcgpu_plant_wbp3l" "$B/pinswcc_lane_p3l.json"); echo "$p3l" | sed 's/^/  WB-P3L run: /' | cut -c1-400
clean=$(dev "WC-A3 WB4 full" "$B/wcgpu_a3" "$B/pinswcc_lane.json"); echo "$clean" | sed 's/^/  unplanted run: /' | cut -c1-400
p7=$(dev "WC-A3 WB-P7 on full" "$B/wcgpu_plant_wbp7_full" "$B/pinswcc_lane_p7.json"); echo "$p7" | sed 's/^/  WB-P7 run: /' | cut -c1-400

land=no
if [ -s "$B/pinswcc_lane_p3l.json" ] && [ -s "$B/pinswcc_lane.json" ] && ! cmp -s "$B/pinswcc_lane_p3l.json" "$B/pinswcc_lane.json"; then land=yes; fi
echo "WB-P3L landing: the planted lane's pins differ from the unplanted lane's: $land ($(cmp "$B/pinswcc_lane_p3l.json" "$B/pinswcc_lane.json" 2>&1 | head -1))"
case "$clean" in *"WB4full: PASS"*) wb4=PASS ;; *) wb4=FAIL ;; esac
echo "WB4 (full): $wb4"
case "$p3l" in *"WB4full: FAIL"*) c3=caught ;; *) c3=missed ;; esac
case "$p7" in *"WB4full: FAIL"*) c7=caught ;; *) c7=missed ;; esac
[ $land = yes ] || c3=missed
echo "WB-P3L: named WB4 (full); $([ $c3 = caught ] && echo 'RED (caught)' || echo 'NOT CAUGHT')"
echo "WB-P7 (on full): named WB4 (full); $([ $c7 = caught ] && echo 'RED (caught)' || echo 'NOT CAUGHT')"
echo "{\"WB4full\":$([ $wb4 = PASS ] && echo true || echo false),\"WB-P3L\":$([ $c3 = caught ] && echo true || echo false),\"WB-P7full\":$([ $c7 = caught ] && echo true || echo false)}"
[ $wb4 = PASS ] && [ $c3 = caught ] && [ $c7 = caught ]
