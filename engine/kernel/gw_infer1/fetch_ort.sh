#!/usr/bin/env bash
# fetch_ort.sh: the ORT arm's three files and onnxruntime-node's package tree from the npm tarballs of
# onnxruntime-web, onnxruntime-common and onnxruntime-node 1.31.1 (stake section 3, the ORT row and "Reported beside
# them"; README 1, 2.4, 11.1).
#   bash engine/kernel/gw_infer1/fetch_ort.sh
# 1. Each tarball under $S/dl/<dir>/ is held to its sha256 below. A copy that holds is used and nothing is fetched;
#    only a missing or differing copy is fetched, by `npm pack <name>@1.31.1` into a new empty directory, and held to
#    the same sha256.
# 2. Each tarball is unpacked to $S/dl/<dir>/x/package (the tree provenance.mjs reads); an unpacked tree equal to the
#    tarball's is kept.
# 3. $S/build/ort/: ort.wasm.min.mjs, ort-wasm-simd-threaded.mjs, ort-wasm-simd-threaded.wasm, copied from
#    onnxruntime-web's dist/; the wasm held to the stake's sha256 and 14,848,852 bytes.
# 4. onnxruntime-node (stake: "installed with ONNXRUNTIME_NODE_INSTALL=skip"; no install script runs here, so no
#    post-install download either): its linux/x64 binding and library copied to the engine keys
#    $S/dl/ortnode/onnxruntime_binding.node and $S/dl/ortnode/libonnxruntime.so.1 (README 2.4), and the package tree
#    $S/build/ortnode/node_modules/{onnxruntime-node,onnxruntime-common} that node/ortnode.mjs loads, its two binary
#    files hard links to those keyed files, so the files the package loads are the keyed bytes.
# Printed: `<key> <sha256> <bytes>` for each file it places, paths as $S/... Exit 0 when every staked file holds, 1
# when the staked wasm differs, 2 on an error of its own.
set -euo pipefail

VERSION=1.31.1
WEB_TGZ_SHA=bdccdb9fbb9ab537247c0c734e9b1d2b1b338b4f2a09faa58f0dc1cfa27c312c
COMMON_TGZ_SHA=967acac0c2a22122461e526aeda07305da7289d94f276920d8a6919483f07bfc
NODE_TGZ_SHA=d7a3de2b1bba92614abc74af909cc0ba4f4dd5347735418794edeb58cfef2d22
# Stake section 3, the ORT row.
WASM_SHA=4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d
WASM_BYTES=14848852

fail() { echo "fetch_ort.sh: $*" >&2; exit 2; }
[ "$#" -eq 0 ] || fail "usage: bash fetch_ort.sh"
[ -n "${GW_INFER1_SCRATCH:-}" ] || fail "GW_INFER1_SCRATCH is unset"
S="${GW_INFER1_SCRATCH%/}"

sum() { sha256sum "$1" | cut -d' ' -f1; }
size() { stat -c %s "$1"; }
shown() { echo "\$S/${1#"$S"/}"; }
show() { echo "$1 $(sum "$2") $(size "$2")"; }

# tarball <dir> <npm name> <sha256>: $S/dl/<dir>/<name>-<version>.tgz holding the sha256.
tarball() {
  local dir="$S/dl/$1" name="$2" want="$3"
  local file="$dir/$name-$VERSION.tgz"
  mkdir -p "$dir"
  if [ -f "$file" ] && [ "$(sum "$file")" = "$want" ]; then
    echo "tarball $(shown "$file") $want kept" >&2
    return
  fi
  local tmp
  tmp="$(mktemp -d "$dir/.fetch.XXXXXX")"
  (cd "$tmp" && npm pack --silent "$name@$VERSION" >/dev/null) || { rm -rf "${tmp:?}"; fail "npm pack $name@$VERSION failed"; }
  [ -f "$tmp/$name-$VERSION.tgz" ] || { rm -rf "${tmp:?}"; fail "npm pack wrote no $name-$VERSION.tgz"; }
  [ "$(sum "$tmp/$name-$VERSION.tgz")" = "$want" ] || { rm -rf "${tmp:?}"; fail "$name-$VERSION.tgz fetched with a sha256 other than $want"; }
  mv -f "$tmp/$name-$VERSION.tgz" "$file"
  rm -rf "${tmp:?}"
  echo "tarball $(shown "$file") $want fetched" >&2
}

# unpack <dir> <npm name>: $S/dl/<dir>/x/package from the tarball; a tree already equal to it is kept.
unpack() {
  local dir="$S/dl/$1" name="$2"
  local x="$dir/x" tmp
  tmp="$(mktemp -d "$dir/.x.XXXXXX")"
  tar -xzf "$dir/$name-$VERSION.tgz" -C "$tmp" --no-same-owner
  if [ -d "$x/package" ] && diff -rq "$tmp/package" "$x/package" >/dev/null 2>&1; then
    rm -rf "${tmp:?}"
    echo "unpacked $(shown "$x/package") kept" >&2
  else
    rm -rf "${x:?}"
    mv "$tmp" "$x"
    echo "unpacked $(shown "$x/package") written" >&2
  fi
}

tarball ortweb onnxruntime-web "$WEB_TGZ_SHA"
tarball ortcommon onnxruntime-common "$COMMON_TGZ_SHA"
tarball ortnode onnxruntime-node "$NODE_TGZ_SHA"
unpack ortweb onnxruntime-web
unpack ortcommon onnxruntime-common
unpack ortnode onnxruntime-node

# ---- ORT (README 2.4: ort/ort.wasm.min.mjs, ort/ort-wasm-simd-threaded.mjs, ort/ort-wasm-simd-threaded.wasm)
web="$S/dl/ortweb/x/package/dist"
ort="$S/build/ort"
mkdir -p "$ort"
for f in ort.wasm.min.mjs ort-wasm-simd-threaded.mjs ort-wasm-simd-threaded.wasm; do
  [ -f "$web/$f" ] || fail "onnxruntime-web $VERSION holds no dist/$f"
  cp "$web/$f" "$ort/.$f.part"
  mv -f "$ort/.$f.part" "$ort/$f"
  show "ort/$f" "$ort/$f"
done
red=0
if [ "$(sum "$ort/ort-wasm-simd-threaded.wasm")" != "$WASM_SHA" ] || [ "$(size "$ort/ort-wasm-simd-threaded.wasm")" != "$WASM_BYTES" ]; then
  echo "fetch_ort.sh: RED ort-wasm-simd-threaded.wasm is not the stake's ($WASM_SHA, $WASM_BYTES bytes)"
  red=1
else
  echo "fetch_ort.sh: ort-wasm-simd-threaded.wasm is the stake's file ($WASM_SHA, $WASM_BYTES bytes)"
fi

# ---- onnxruntime-node (README 2.4: ortnode/onnxruntime_binding.node, ortnode/libonnxruntime.so.1)
bin="bin/napi-v6/linux/x64"
pkg="$S/dl/ortnode/x/package"
for f in onnxruntime_binding.node libonnxruntime.so.1; do
  [ -f "$pkg/$bin/$f" ] || fail "onnxruntime-node $VERSION holds no $bin/$f"
  cp "$pkg/$bin/$f" "$S/dl/ortnode/.$f.part"
  mv -f "$S/dl/ortnode/.$f.part" "$S/dl/ortnode/$f"
  show "ortnode/$f" "$S/dl/ortnode/$f"
done
tree="$S/build/ortnode/node_modules"
rm -rf "${tree:?}"
mkdir -p "$tree"
cp -a "$pkg" "$tree/onnxruntime-node"
cp -a "$S/dl/ortcommon/x/package" "$tree/onnxruntime-common"
for f in onnxruntime_binding.node libonnxruntime.so.1; do
  ln -f "$S/dl/ortnode/$f" "$tree/onnxruntime-node/$bin/$f"
done
echo "fetch_ort.sh: $(shown "$tree") holds onnxruntime-node and onnxruntime-common $VERSION, the binding and library linked to the keyed files"
exit "$red"
