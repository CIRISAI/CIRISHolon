#!/bin/sh
# Build the ladder's browser artifact into docs/ladder/, beside copies of draw.js and text.js.
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
workspace=$(CDPATH= cd -- "$here/../.." && pwd)
out="$workspace/../docs/ladder"
CARGO_TARGET_DIR="$workspace/target/web-dist" \
CARGO_PROFILE_RELEASE_OPT_LEVEL=3 \
CARGO_PROFILE_RELEASE_LTO=true \
CARGO_PROFILE_RELEASE_CODEGEN_UNITS=1 \
CARGO_PROFILE_RELEASE_PANIC=abort \
CARGO_PROFILE_RELEASE_STRIP=true \
CARGO_PROFILE_RELEASE_DEBUG=false \
cargo build --manifest-path "$workspace/Cargo.toml" --package holon-draw-ladder --target wasm32-unknown-unknown --release
mkdir -p "$out"
cp "$workspace/target/web-dist/wasm32-unknown-unknown/release/holon_draw_ladder.wasm" "$out/"
cp "$workspace/crates/holon-draw/web/draw.js" "$workspace/crates/holon-draw/web/text.js" "$workspace/crates/holon-draw/web/kernel.js" "$out/"
# kernel.js is kept committed in two places, holon-draw's web/ and docs/holon-draw/ (its pages and
# Node checks read it there with no build step): the two must be the same bytes
if ! cmp -s "$workspace/crates/holon-draw/web/kernel.js" "$workspace/../docs/holon-draw/kernel.js"; then
  echo "kernel.js: engine/crates/holon-draw/web/kernel.js and docs/holon-draw/kernel.js differ" >&2
  exit 1
fi
# the kernel's tier LADDER, which four scenes are drawn from (engine/kernel/build_ladder.sh builds
# it); without it the page draws the referee's bytes and says so
if [ -f "$workspace/kernel/kernel_ladder.wasm" ]; then
  cp "$workspace/kernel/kernel_ladder.wasm" "$out/"
else
  rm -f "$out/kernel_ladder.wasm"
fi
# the tier COPIES, the three copies of scene 14 and their mirrors in one module
# (engine/kernel/build_copies.sh builds it; made by the page only while that scene is in view)
if [ -f "$workspace/kernel/kernel_copies.wasm" ]; then
  cp "$workspace/kernel/kernel_copies.wasm" "$out/"
else
  rm -f "$out/kernel_copies.wasm"
fi
# the tier LANDSCAPE, the carrier's gap over a face of the zone for scene 17
# (engine/kernel/build_landscape.sh builds it; made by the page only while that scene is in view)
if [ -f "$workspace/kernel/kernel_landscape.wasm" ]; then
  cp "$workspace/kernel/kernel_landscape.wasm" "$out/"
else
  rm -f "$out/kernel_landscape.wasm"
fi
# the tier LINE, the read about one line for scene 3
# (engine/kernel/build_line.sh builds it; made by the page only while that scene is in view)
if [ -f "$workspace/kernel/kernel_line.wasm" ]; then
  cp "$workspace/kernel/kernel_line.wasm" "$out/"
else
  rm -f "$out/kernel_line.wasm"
fi
# the base kernel (tier S1P), the bus's slots 1 to 3
cp "$workspace/kernel/kernel.wasm" "$out/"
# Scene 19 runs the contact block of the same SIMD module as the collective host.
cp "$workspace/kernel/kernel_collective_simd.wasm" "$out/"
# the adapter a host calls (window.HOLON_LADDER), beside the files it imports
cp "$here/web/holon-ladder.js" "$out/"
printf 'Built %s (%s bytes)\n' "$out/holon_draw_ladder.wasm" "$(wc -c < "$out/holon_draw_ladder.wasm")"
