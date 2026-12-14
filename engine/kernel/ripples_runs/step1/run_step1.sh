#!/bin/bash
# SPEC_S1X amendment 7, step 1: build the referee and run XC0 (referee half), XC2, XD2. Argument: a plant name or "none".
# NOBUILD=1 runs the binaries already built by build_step1.sh (the unplanted run, at --peak 1).
set -u
cd "$(dirname "$0")/../../.."
P="${1:-none}"
if [ "$P" = none ]; then unset RIPPLES_PLANT; else export RIPPLES_PLANT="$P"; fi
[ "${NOBUILD:-0}" = 1 ] || RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-ripples CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo build -q --release -p holon-kernel-ref --example gatec_ref --example gated_ref --example pinc --example pind || exit 2
/home/emoore/CIRISHolon/.claude/target-ripples/release/examples/gatec_ref; a=$?
/home/emoore/CIRISHolon/.claude/target-ripples/release/examples/gated_ref; b=$?
echo "exit gatec_ref $a gated_ref $b"
if [ "$P" = none ]; then
  /home/emoore/CIRISHolon/.claude/target-ripples/release/examples/pinc kernel/ripples_runs/step1/pinsc.json && /home/emoore/CIRISHolon/.claude/target-ripples/release/examples/pind kernel/ripples_runs/step1/pinsd.json
  echo "exit pins $?"
  sha256sum kernel/ripples_runs/step1/pinsc.json kernel/ripples_runs/step1/pinsd.json
fi
