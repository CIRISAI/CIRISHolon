#!/usr/bin/env bash
# fetch_ks.sh: the KS arm's two files, engine.wasm and engine.js, copied from RATCHET's checkout into $S/build/ks/
# (README 1, 2.4, 11.1; stake section 3: "RATCHET's page engine as committed (docs/kindscope/workbench/engine.wasm in
# RATCHET, 77,911 bytes, sha256 84e8f955...), through its own engine.js calls ..., with no change to either file").
#   bash engine/kernel/gw_infer1/fetch_ks.sh [<destination directory>]
# The destination defaults to $S/build/ks; a development run names a directory under $S/dev/ (README 12: development
# output stays there). RATCHET's checkout is read only: two files are read, nothing there is written, and no git
# command runs in it. A copy already at the destination is checked first: engine.wasm by the stake's sha256 and
# bytes, engine.js against RATCHET's file byte for byte (its digest is taken at the build, README 2.4); a copy that
# holds is kept, any other is replaced. Every copy is checked after it is written. Exit 0 when both hold, 2 otherwise.
# Printed: `ks/<file> <sha256> <bytes> kept|copied` for each file, the destination as $S/... (README conventions).
set -euo pipefail

KS_WASM_SHA256=84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d
KS_WASM_BYTES=77911

fail() { echo "fetch_ks.sh: $*" >&2; exit 2; }

[ -n "${GW_INFER1_SCRATCH:-}" ] || fail "GW_INFER1_SCRATCH is unset"
[ -n "${GW_INFER1_RATCHET:-}" ] || fail "GW_INFER1_RATCHET is unset"
[ "$#" -le 1 ] || fail "usage: bash fetch_ks.sh [<destination directory>]"
scratch="${GW_INFER1_SCRATCH%/}"
src="${GW_INFER1_RATCHET%/}/docs/kindscope/workbench"
dst="${1:-$scratch/build/ks}"
case "$dst" in
  "$scratch"/*) ;;
  *) fail "the destination lies outside \$S" ;;
esac
shown="\$S/${dst#"$scratch"/}"

sum() { sha256sum "$1" | cut -d' ' -f1; }
size() { stat -c %s "$1"; }

# wasm_holds <file>: the stake's sha256 and byte count.
wasm_holds() { [ -f "$1" ] && [ "$(sum "$1")" = "$KS_WASM_SHA256" ] && [ "$(size "$1")" = "$KS_WASM_BYTES" ]; }

[ -f "$src/engine.wasm" ] && [ -f "$src/engine.js" ] || fail "RATCHET's checkout holds no docs/kindscope/workbench/engine.{wasm,js}"
wasm_holds "$src/engine.wasm" || fail "RATCHET's engine.wasm is not the stake's (sha256 $KS_WASM_SHA256, $KS_WASM_BYTES bytes)"

mkdir -p "$dst"

# place <name> <holds-test>: keep the destination's copy when it holds, else copy through a temporary file.
place() {
  local name="$1" test="$2" how=kept
  if ! "$test" "$dst/$name"; then
    cp "$src/$name" "$dst/.$name.part"
    mv -f "$dst/.$name.part" "$dst/$name"
    how=copied
  fi
  "$test" "$dst/$name" || fail "$shown/$name does not hold after the copy"
  echo "ks/$name $(sum "$dst/$name") $(size "$dst/$name") $how"
}
js_holds() { [ -f "$1" ] && cmp -s "$src/engine.js" "$1"; }

echo "fetch_ks.sh: $shown"
place engine.wasm wasm_holds
place engine.js js_holds
