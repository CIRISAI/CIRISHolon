#!/usr/bin/env bash
# build_rten.sh: the RT arm, rten's wasm build (stake section 3, the RT row; README 1, 2.4, 11.1).
#   bash engine/kernel/gw_infer1/build_rten.sh <lists dir> [--src <dir>] [--target <dir>]
# The fork's Makefile `wasm` target followed whole, from the checkout at --src (default $S/dl/rten-src, held at
# 753d1fdbd810983fb86d2283fee50eb009a8ae43):
#   1. RUSTFLAGS="-C target-feature=+simd128" cargo build --features=wasm_api --release --target wasm32-unknown-unknown
#      (the Makefile's WASM_TARGET_FEATURES without RELAXED), in the machine's one cargo form: under $S/cargo.lock,
#      nice'd, two jobs, no wrapper, no incremental state, target directory --target (default $S/target), and offline:
#      every crate is read from the local cargo cache, nothing is fetched;
#   2. wasm-bindgen 0.2.105 (the version the fork's Cargo.lock pins) on the built rten.wasm, --target web --weak-refs,
#      written to $S/build/rten-dist/ (the Makefile's dist/; README 2.4: rt-unopt/rten_bg.wasm);
#   3. the wasm-bindgen output copied aside to $S/build/rten-opt/ (the script overwrites its input in place), then the
#      fork's tools/optimize-wasm.sh run on $S/build/rten-opt/rten_bg.wasm with wasm-opt version 132 (npm binaryen
#      132.0.0, under $S/tools/binaryen) on the path and SKIP_WASM_OPT unset (README 2.4: rt/rten.js and
#      rt/rten_bg.wasm, the optimised file the arm runs).
# Both files' sha256 and the script's output are printed; RT is RED (exit 1) when the two digests are equal or the
# script printed a "Skipping" line (stake: "RT is NOT-READ, with the reason"). <lists dir>/rten_build.txt (README
# 11.1; G1's list, stake: "G1's list names both files ..., each tool's version and the script's command line as run")
# holds the commit, each tool's version, every command as run, the script's output whole and both files' sha256 and
# bytes, paths as $S/... Every build stops when less than 30 GB is free. Exit 0, 1 red, 2 on an error of its own.
set -euo pipefail

COMMIT=753d1fdbd810983fb86d2283fee50eb009a8ae43
TOOLCHAIN=1.95.0
BINDGEN_VERSION="wasm-bindgen 0.2.105"
WASMOPT_VERSION_RE='^wasm-opt version 132 '
MIN_FREE_KB=$((30 * 1024 * 1024))

fail() { echo "build_rten.sh: $*" >&2; exit 2; }
[ -n "${GW_INFER1_SCRATCH:-}" ] || fail "GW_INFER1_SCRATCH is unset"
S="${GW_INFER1_SCRATCH%/}"
[ "$#" -ge 1 ] || fail "usage: bash build_rten.sh <lists dir> [--src <dir>] [--target <dir>]"
LISTS="$1"; shift
SRC="$S/dl/rten-src"
TR="$S/target"
while [ $# -gt 0 ]; do
  case "$1" in
    --src) SRC="${2:?--src needs a directory}"; shift 2 ;;
    --target) TR="${2:?--target needs a directory}"; shift 2 ;;
    *) fail "usage: bash build_rten.sh <lists dir> [--src <dir>] [--target <dir>]" ;;
  esac
done
DIST="$S/build/rten-dist"
OPT="$S/build/rten-opt"
BINDGEN_DIR="$S/tools/bin"
WASMOPT_DIR="$S/tools/binaryen/node_modules/binaryen/bin"

sum() { sha256sum "$1" | cut -d' ' -f1; }
size() { stat -c %s "$1"; }
# shown <text>: every $S path in the text written as $S/... (README conventions).
shown() { printf '%s' "$1" | sed "s|$S/|\$S/|g"; }
free_kb() { df -Pk "$S" | awk 'NR == 2 { print $4 }'; }

# ---- the source and the tools
[ "$(git -C "$SRC" rev-parse HEAD)" = "$COMMIT" ] || fail "$(shown "$SRC") is not at $COMMIT"
[ -z "$(git -C "$SRC" status --porcelain)" ] || fail "$(shown "$SRC") holds changes against $COMMIT"
grep -A1 '^name = "wasm-bindgen"$' "$SRC/Cargo.lock" | grep -qx 'version = "0.2.105"' || fail "the fork's Cargo.lock does not pin wasm-bindgen 0.2.105"
export PATH="$BINDGEN_DIR:$WASMOPT_DIR:$PATH"
bindgen_version="$(wasm-bindgen --version)"
[ "$bindgen_version" = "$BINDGEN_VERSION" ] || fail "wasm-bindgen on the path is '$bindgen_version', not '$BINDGEN_VERSION'"
wasmopt_version="$(wasm-opt --version)"
printf '%s\n' "$wasmopt_version" | grep -Eq "$WASMOPT_VERSION_RE" || fail "wasm-opt on the path is '$wasmopt_version', not version 132"
[ "$(command -v wasm-opt)" = "$WASMOPT_DIR/wasm-opt" ] || fail "the wasm-opt the script finds is not binaryen 132's"
rustup "+$TOOLCHAIN" target list --installed | grep -qx wasm32-unknown-unknown || fail "rustc $TOOLCHAIN has no wasm32-unknown-unknown target"
rustc_version="$(rustc "+$TOOLCHAIN" --version)"
cargo_version="$(cargo "+$TOOLCHAIN" --version)"
[ "$(free_kb)" -ge "$MIN_FREE_KB" ] || fail "less than 30 GB free under \$S; no build"
mkdir -p "$LISTS"

# ---- 1. cargo (the Makefile's first line), its output shown only when it fails
cargo_cmd="flock $S/cargo.lock env RUSTC_WRAPPER= CARGO_TARGET_DIR=$TR CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS=\"-C target-feature=+simd128\" nice -n 19 cargo +$TOOLCHAIN build --offline --features=wasm_api --release --target wasm32-unknown-unknown (in $SRC)"
if ! log="$(cd "$SRC" && flock "$S/cargo.lock" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$TR" CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
    RUSTFLAGS="-C target-feature=+simd128" nice -n 19 cargo "+$TOOLCHAIN" build --offline --features=wasm_api --release \
    --target wasm32-unknown-unknown 2>&1)"; then
  printf '%s\n' "$log" >&2
  fail "cargo build failed"
fi
built="$TR/wasm32-unknown-unknown/release/rten.wasm"
[ -f "$built" ] || fail "cargo wrote no $(shown "$built")"
echo "build_rten.sh: rten.wasm $(sum "$built") $(size "$built") bytes"

# ---- 2. wasm-bindgen (the Makefile's second line), into $S/build/rten-dist
rm -rf "${DIST:?}"
mkdir -p "$DIST"
bindgen_cmd="wasm-bindgen $built --out-dir $DIST --target web --weak-refs"
nice -n 19 wasm-bindgen "$built" --out-dir "$DIST" --target web --weak-refs
[ -f "$DIST/rten_bg.wasm" ] && [ -f "$DIST/rten.js" ] || fail "wasm-bindgen wrote no rten_bg.wasm and rten.js"

# ---- 3. the copy aside, then the optimiser (the Makefile's third line) on the copy
rm -rf "${OPT:?}"
mkdir -p "$OPT"
cp "$DIST/rten.js" "$DIST/rten_bg.wasm" "$OPT/"
unset SKIP_WASM_OPT
script_cmd="sh $SRC/tools/optimize-wasm.sh $OPT/rten_bg.wasm"
script_out="$(nice -n 19 sh "$SRC/tools/optimize-wasm.sh" "$OPT/rten_bg.wasm" 2>&1)" || {
  printf '%s\n' "$script_out" >&2
  fail "tools/optimize-wasm.sh failed"
}

unopt_sha="$(sum "$DIST/rten_bg.wasm")"; unopt_bytes="$(size "$DIST/rten_bg.wasm")"
opt_sha="$(sum "$OPT/rten_bg.wasm")"; opt_bytes="$(size "$OPT/rten_bg.wasm")"
js_sha="$(sum "$OPT/rten.js")"; js_bytes="$(size "$OPT/rten.js")"
echo "build_rten.sh: the optimiser's output:"
printf '%s\n' "${script_out:-(no output)}" | sed 's/^/  | /'
echo "rt-unopt/rten_bg.wasm $unopt_sha $unopt_bytes"
echo "rt/rten_bg.wasm $opt_sha $opt_bytes"
echo "rt/rten.js $js_sha $js_bytes"

red=0
why=""
if [ "$unopt_sha" = "$opt_sha" ]; then red=1; why="the optimised file equals the wasm-bindgen output"; fi
if printf '%s\n' "$script_out" | grep -q '^Skipping'; then red=1; why="${why:+$why; }the optimiser printed a Skipping line"; fi

{
  echo "rten fork emooreatx/rten commit $COMMIT"
  echo "rustc: $rustc_version"
  echo "cargo: $cargo_version"
  echo "wasm-bindgen: $bindgen_version"
  echo "wasm-opt: $wasmopt_version"
  echo "cargo command: $(shown "$cargo_cmd")"
  echo "wasm-bindgen command: $(shown "$bindgen_cmd")"
  echo "copy aside: cp \$S/build/rten-dist/rten.js \$S/build/rten-dist/rten_bg.wasm \$S/build/rten-opt/"
  echo "optimiser command: $(shown "$script_cmd") (SKIP_WASM_OPT unset)"
  echo "optimiser output:"
  printf '%s\n' "${script_out:-(no output)}" | sed 's/^/  | /'
  echo "rten.wasm $(sum "$built") $(size "$built") $(shown "$built")"
  echo "rt-unopt/rten_bg.wasm $unopt_sha $unopt_bytes \$S/build/rten-dist/rten_bg.wasm"
  echo "rt/rten_bg.wasm $opt_sha $opt_bytes \$S/build/rten-opt/rten_bg.wasm"
  echo "rt/rten.js $js_sha $js_bytes \$S/build/rten-opt/rten.js"
  if [ "$red" = 1 ]; then echo "RT NOT-READ: $why"; else echo "RT built: the optimised file differs from the wasm-bindgen output and no Skipping line"; fi
} > "$LISTS/rten_build.txt"

if [ "$red" = 1 ]; then
  echo "build_rten.sh: RED $why"
  exit 1
fi
echo "build_rten.sh: the two digests differ and the optimiser did not skip; $(shown "$LISTS")/rten_build.txt written"
