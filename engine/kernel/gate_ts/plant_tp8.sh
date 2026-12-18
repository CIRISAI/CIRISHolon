#!/usr/bin/env bash
# TP8: the referee's kernel mode with Rust's exp in place of exp_k; its pins written apart, then the true kernel replayed against
# them by gatets.mjs. TSG1 must be red.
set -u
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
T=${TS_TGT:?set TS_TGT to the target dir holding tables/}
D=${TS_PLANT_TGT:?set TS_PLANT_TGT to a separate target dir}
P="$D/tp8"; rm -rf "${P:?}"; mkdir -p "$P"
TS_PLANT=TP8 RUSTC_WRAPPER= CARGO_TARGET_DIR=$D CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref --example pints 2>/dev/null || { echo "TP8 BUILD FAILED"; exit 2; }
"$D/release/examples/pints" "$T/tables" "$P" 2>&1 | sed 's/^/TP8 /'
node kernel/gatets.mjs "$T/tables" --pins "$P/pinsts.json" --calls "$P/ts_calls" --scripts sector,refuse; rc=$?
if [ $rc = 1 ]; then echo "TP8 CAUGHT (TSG1 red)"; else echo "TP8 MISSED (rc $rc)"; exit 1; fi
