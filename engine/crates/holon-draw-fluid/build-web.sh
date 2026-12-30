#!/bin/sh
# Build the smoother's browser artifact into docs/water-cube/, beside the page that draws with it: one module with no
# imports, whose loops run on WebAssembly's 128-bit lanes. The toolchain is the workspace's pinned one, which rustup
# finds by the folder it runs in, so the build runs in the workspace and the bytes are the same from any folder. The
# page's smoke test holds the file to the digest in smooth.js.
# usage: build-web.sh [out.wasm]
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
workspace=$(CDPATH= cd -- "$here/../.." && pwd)
out="${1:-$workspace/../docs/water-cube/holon_draw_fluid.wasm}"
case "$out" in /*) ;; *) out="$PWD/$out" ;; esac
cd -- "$workspace"
target="${CARGO_TARGET_DIR:-$workspace/target/web-dist}"
CARGO_TARGET_DIR="$target" \
RUSTFLAGS="-C target-feature=+simd128 --remap-path-prefix=$workspace=." \
CARGO_PROFILE_RELEASE_OPT_LEVEL=3 \
CARGO_PROFILE_RELEASE_LTO=true \
CARGO_PROFILE_RELEASE_CODEGEN_UNITS=1 \
CARGO_PROFILE_RELEASE_PANIC=abort \
CARGO_PROFILE_RELEASE_STRIP=true \
CARGO_PROFILE_RELEASE_DEBUG=false \
cargo build -q --package holon-draw-fluid --target wasm32-unknown-unknown --release
cp "$target/wasm32-unknown-unknown/release/holon_draw_fluid.wasm" "$out"
printf 'Built %s (%s bytes)\n' "$out" "$(wc -c < "$out")"
