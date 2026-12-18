#!/usr/bin/env bash
# build each named variant and run the certified gate (and plants) on it
set -uo pipefail
cd "$(dirname "$0")"
for v in "$@"; do
  bash build_variant.sh "e0_$v.wat" "$v.wasm" | tail -1
  node ../../gate_hand5.mjs "$PWD/$v.wasm" | grep -E "GATE|PASS|FAIL" | tr '\n' ' '; echo
  node ../../gate_hand5.mjs "$PWD/$v.wasm" --plants | grep -E "PLANTS|FAIL" | tr '\n' ' '; echo
done
