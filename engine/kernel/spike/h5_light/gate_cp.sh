cd "$(dirname "$0")"
set -e
bash build_h1.sh ../../src/d0_hand1.wat h1_base.wasm
cmp h1_base.wasm ../../kernel.wasm && echo "h1_base == certified kernel.wasm"
bash build_h1.sh d0_cp.wat h1_cp.wasm
node ../../gate_hand1.mjs "$PWD/h1_cp.wasm" | tail -4
node ../../gate_hand1.mjs "$PWD/h1_cp.wasm" --plants | tail -2
node ../../gate_hand1_read.mjs "$PWD/h1_cp.wasm" | tail -3
bash build_variant.sh e0_v_all.wat v_all_cp.wasm d0_cp.wat | tail -1
node ../../gate_hand5.mjs "$PWD/v_all_cp.wasm" | grep -E "GATE|differ"
node ../../gate_hand5.mjs "$PWD/v_all_cp.wasm" --plants | tail -1
