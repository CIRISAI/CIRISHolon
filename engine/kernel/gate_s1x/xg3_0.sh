#!/usr/bin/env bash
# SPEC_S1X XG3(0): the frozen crate's drift1, run as the banked runs were (modes and tb, lattice 32 then 16, HELD_THREADS=4), reproduces
# byte for byte every VALUES and BRANCH line of the banked outputs (origin/omega/drift1, conformance/omega/drift1_runs/*.txt.gz);
# then the moved host (holon-kernel-ref's drift1x) with the referee in the given backend does the same.
# usage: xg3_0.sh <target_dir> <outdir> [backend ...]   (default backends: platform)
set -euo pipefail
T="$1"; O="$2"; shift 2
BACKENDS=("${@:-platform}")
mkdir -p "$O"
REPO="$(git rev-parse --show-toplevel)"
echo "glibc: $(ldd --version | head -1)"
echo "toolchain: $(rustc --version)"
echo "frozen drift1 binary sha256: $(sha256sum "$T/release/examples/drift1" | cut -d' ' -f1)"
echo "drift1x binary sha256: $(sha256sum "$T/release/examples/drift1x" | cut -d' ' -f1)"
red=0
for c in modes tb; do for L in 32 16; do
  git -C "$REPO" show "origin/omega/drift1:conformance/omega/drift1_runs/${c}_L$L.txt.gz" | gunzip | grep -E '^(VALUES|BRANCH)' > "$O/banked_${c}_L$L.vb"
  HELD_THREADS=4 "$T/release/examples/drift1" "$c" --lattice "$L" > "$O/frozen_${c}_L$L.txt"
  grep -E '^(VALUES|BRANCH)' "$O/frozen_${c}_L$L.txt" > "$O/frozen_${c}_L$L.vb"
  if cmp -s "$O/banked_${c}_L$L.vb" "$O/frozen_${c}_L$L.vb"; then r=equal; else r=DIFFERS; red=1; fi
  echo "XG3(0) frozen   $c L$L: $(wc -l < "$O/banked_${c}_L$L.vb") VALUES/BRANCH lines, $r"
  for b in "${BACKENDS[@]}"; do
    HELD_THREADS=4 "$T/release/examples/drift1x" "$c" --lattice "$L" --backend "$b" > "$O/${b}_${c}_L$L.txt"
    grep -E '^(VALUES|BRANCH)' "$O/${b}_${c}_L$L.txt" > "$O/${b}_${c}_L$L.vb"
    if cmp -s "$O/banked_${c}_L$L.vb" "$O/${b}_${c}_L$L.vb"; then r=equal; else r="DIFFERS ($(diff "$O/banked_${c}_L$L.vb" "$O/${b}_${c}_L$L.vb" | grep -c '^>') lines)"; red=1; fi
    echo "XG3(0) host/$b $c L$L: $r"
  done
done; done
if [ $red = 0 ]; then echo "XG3(0) GREEN"; else echo "XG3(0) RED"; exit 1; fi
