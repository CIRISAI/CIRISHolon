#!/bin/sh
# Rebuild the ladder's browser artifact into engine/kernel/kbench/rust/ with the SAME flags as
# engine/crates/holon-draw-ladder/build-web.sh (which pages.yml runs): wasm32-unknown-unknown,
# --release, opt-level 3, fat LTO, one codegen unit, panic=abort, strip, no debug. There is no
# wasm-opt pass in that script or in pages.yml. This copy exists because the wasm docs/ladder is
# served from predates the bridge exports (hl_view_world, hl_pass_digest, hl_braid_pt, SPEC_D1 s9).
# It does not touch docs/ladder. draw.js and text.js are copied from the same place build-web.sh
# copies them from, so the page under test draws with the shipped backend.
#
# Override TARGET to move the cargo target dir. Machine rules for this session: no rustc wrapper,
# 4 jobs, no incremental, nice.
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
workspace=$(CDPATH= cd -- "$here/../../" && pwd)   # engine/
out="$here/rust"
TARGET=${TARGET:-/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/tgt-d1w}
RUSTC_WRAPPER= CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 \
CARGO_TARGET_DIR="$TARGET" \
CARGO_PROFILE_RELEASE_OPT_LEVEL=3 \
CARGO_PROFILE_RELEASE_LTO=true \
CARGO_PROFILE_RELEASE_CODEGEN_UNITS=1 \
CARGO_PROFILE_RELEASE_PANIC=abort \
CARGO_PROFILE_RELEASE_STRIP=true \
CARGO_PROFILE_RELEASE_DEBUG=false \
nice -n 10 cargo build --manifest-path "$workspace/Cargo.toml" --package holon-draw-ladder --target wasm32-unknown-unknown --release
mkdir -p "$out"
cp "$TARGET/wasm32-unknown-unknown/release/holon_draw_ladder.wasm" "$out/"
cp "$workspace/crates/holon-draw/web/draw.js" "$workspace/crates/holon-draw/web/text.js" "$out/"
printf 'Built %s (%s bytes)\n' "$out/holon_draw_ladder.wasm" "$(wc -c < "$out/holon_draw_ladder.wasm")"
