#!/usr/bin/env bash
# Lane GW, ruling 1 (conformance/omega/GOLDWORM_RULING1.md): GW0 rerun with the symbol clause "at most once", then the
# ruling's plant: a referee example (a copy of gwcore.rs) linked with a second #[no_mangle] `step`. The plant must be
# convicted: either the link refuses the duplicate (the refusal is recorded) or GW0 turns red naming `step` and the binary.
# Run through the scheduler. Logs to gate_gw/logs/.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ENGINE="$(cd "$HERE/../.." && pwd)"
T="${CARGO_TARGET_DIR:?}"
TP="${T}-plant"
LOGS="$HERE/logs"
SCR="${GW_SCRATCH:-/home/emoore/CIRISHolon/.claude/gw-scratch}"
ARCH="$SCR/ratchet_d60123e7/experiments/trace_engine"
cd "$ENGINE" || exit 2
fail=0
cargo build --release -p holon-kernel-ref --example gategw_ref --example gwcore --example pingw 2>&1 | grep -v '^ *Compiling' | tail -5
BINS=("$T/release/examples/gategw_ref" "$T/release/examples/gwcore" "$T/release/examples/pingw")
bash "$HERE/gw0.sh" "$ENGINE/vendor/trace_engine" "$ARCH" "${BINS[@]}" > "$LOGS/gw0_ruling1.log" 2>&1 || fail=1
grep -E 'defines|GW0 (EXACT|RED)$' "$LOGS/gw0_ruling1.log"
# the plant: a temporary example, removed on exit
PX="$ENGINE/crates/holon-kernel-ref/examples/gw0_plant_step.rs"
trap 'rm -f "${PX:?}"' EXIT
{ cat "$ENGINE/crates/holon-kernel-ref/examples/gwcore.rs"
  cat <<'RS'

// GW0's plant (ruling 1): a second definition of RATCHET's C symbol `step`, and a reference that pulls the vendored
// crate's object (core_buf, init, reset, step) into the link.
#[no_mangle]
pub extern "C" fn step(byte: u32) -> *const f32 { std::hint::black_box(byte); std::ptr::null() }
#[used]
static KEEP: [extern "C" fn(usize) -> *mut f32; 1] = [trace_engine::core_buf];
RS
} > "$PX"
CARGO_TARGET_DIR="$TP" cargo build --release -p holon-kernel-ref --example gw0_plant_step > "$LOGS/plant_GW0-step_build.log" 2>&1
brc=$?
if [ "$brc" != 0 ]; then
  if grep -qE "multiple definition of .?step|duplicate symbol.*step|symbol .?step.? is already defined" "$LOGS/plant_GW0-step_build.log"; then
    echo "plant GW0-step caught: the link refuses the duplicate: $(grep -m1 -E "multiple definition of .?step|duplicate symbol.*step|symbol .?step.? is already defined" "$LOGS/plant_GW0-step_build.log" | sed 's/^ *//')"
  else echo "PLANT GW0-step build failed for another reason (rc $brc); see the log"; fail=1; fi
else
  if bash "$HERE/gw0.sh" "$ENGINE/vendor/trace_engine" "$ARCH" "$TP/release/examples/gw0_plant_step" > "$LOGS/plant_GW0-step_gw0.log" 2>&1; then
    echo "PLANT GW0-step MISSED by GW0: $(grep defines "$LOGS/plant_GW0-step_gw0.log" | grep ' step ')"; fail=1
  else echo "plant GW0-step caught by GW0: $(grep 'RED row' "$LOGS/plant_GW0-step_gw0.log")"; fi
fi
if [ "$fail" = 0 ]; then echo "ruling 1: GW0 EXACT under the ruling, its plant caught"; else echo "ruling 1 RED"; exit 1; fi
