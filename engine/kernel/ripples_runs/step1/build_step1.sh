#!/bin/bash
# SPEC_S1X amendment 7, step 1: build the referee's examples, and run holon-unify's splitmix test (ruling 2's published vector).
set -u
cd "$(dirname "$0")/../../.."
export RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-ripples CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0
nice -n 19 cargo build -q --release -p holon-kernel-ref --example gatec_ref --example gated_ref --example pinc --example pind || exit 2
nice -n 19 cargo test -q --release -p holon-unify --lib splitmix 2>&1 | tail -5
