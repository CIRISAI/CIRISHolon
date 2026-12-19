#!/bin/bash
# Harvest recheck of SPEC_PARTNER_SPEED_L section 0: build_psl.sh's steps, in a scratch folder outside the tree.
S="$1"; cd "$S" || exit 2; B=$S/x/engine/kernel; P=$S/psl/engine/kernel/psl; FEAT=(--disable-simd --disable-bulk-memory --disable-reference-types)
rm -rf fb fp; mkdir fb fp
echo "harvest recheck of SPEC_PARTNER_SPEED_L section 0, 2026-12-18: build_psl.sh's steps (ca95cba0) made by hand in a scratch folder outside the tree; base from git archive 2ecae604, psl/ from git archive ca95cba0; wat2wasm $(wat2wasm --version), node $(node --version)"
echo "kernel_h8.wasm at 2ecae604 sha256=$(shasum -a 256 $B/kernel_h8.wasm | cut -d' ' -f1)"
for f in $B/src/*.wat; do [ "$(basename $f)" = 00_memory.wat ] && continue; cp $f fb/; cp $f fp/; done
cp $B/h5/00_memory.wat $B/h8/e0_hand5f.wat fb/; cp $B/h8/e0_hand5f.wat fp/; cp $P/00_memory.wat $P/f0_psl.wat fp/
wrap() { echo '(module'; for f in "$1"/*.wat; do cat "$f"; echo; done; echo ')'; }
wrap fb > base.wat; wrap fp > fork.wat
wat2wasm "${FEAT[@]}" base.wat -o base.wasm && node $P/psl_sections.mjs base base.wasm $B/kernel_h8.wasm; echo "base check exit $?"
wat2wasm "${FEAT[@]}" fork.wat -o fork.wasm && wasm-validate "${FEAT[@]}" fork.wasm && node $P/psl_sections.mjs fork fork.wasm base.wasm 502; echo "fork check exit $?"
echo "size_bytes=$(wc -c < fork.wasm | tr -d ' ')"; echo "rebuilt fork sha256=$(shasum -a 256 fork.wasm | cut -d' ' -f1)"; echo "committed kernel_psl.wasm (ca95cba0) sha256=$(shasum -a 256 $P/kernel_psl.wasm | cut -d' ' -f1)"
