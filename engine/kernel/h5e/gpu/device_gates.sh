#!/usr/bin/env bash
# The device's gates and plants for the HAND-5 electron tier (SPEC_HAND5_ELECTRON section 8), each device job under
# gpurun.sh: GP2 (-fmad=true) must turn the bit gate red; the production path at level 1, lam = 1, with two launch shapes
# (the same bits, L2G8's analogue) and its audit; GP7 (a trap flag) must void a run. usage: device_gates.sh <out dir>
set -uo pipefail
H="$(cd "$(dirname "$0")" && pwd)"
O="${1:?out dir}"; mkdir -p "$O"
echo "== GP2: the bit gate on the -fmad=true build (must FAIL)"
"$H/gpurun.sh" node "$H/gate_h5egpu.mjs" --bin "$H/build_GP2/h5egpu" > "$O/GP2.txt" 2>&1; echo "rc $?" >> "$O/GP2.txt"; grep "H5E-G1 device" "$O/GP2.txt"
echo "== level 1, lam = 1, bs 128 shape B"
node "$H/h5egpu_run.mjs" 1 0 1 --dir "$O/L1_lam1_B128" --slices 2 > "$O/L1_lam1_B128.json" 2>"$O/L1_lam1_B128.err"; echo "rc $?"
echo "== level 1, lam = 1, bs 64"
node "$H/h5egpu_run.mjs" 1 0 1 --dir "$O/L1_lam1_B64" --slices 3 --bs 64 > "$O/L1_lam1_B64.json" 2>"$O/L1_lam1_B64.err"; echo "rc $?"
echo "== GP7 at level 1, lam = 1 (must be void)"
node "$H/h5egpu_run.mjs" 1 0 1 --dir "$O/L1_lam1_GP7" --slices 1 --bin "$H/build_GP7/h5egpu" --no-audit > "$O/L1_lam1_GP7.json" 2>"$O/L1_lam1_GP7.err"; echo "rc $?"
