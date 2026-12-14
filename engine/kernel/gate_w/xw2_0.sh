#!/usr/bin/env bash
# SPEC_S1X amendment 8 XW2 (0), with amendment 1: frozen crate 4 is the bound bytes; solve_with and rhs_with differ from solve only by
# TOKEN_DIFF; the frozen frame_join reprints FRAME_JOIN1_RUN.txt's lines (empty and `===` lines filtered; the J2 (b) line's S_IO masked).
# usage: xw2_0.sh <target_dir> <outdir>      (crate 4 built first: cargo build --release --examples --manifest-path .../baryo_walk1/Cargo.toml)
set -uo pipefail
T="$1"; O="$2"; mkdir -p "$O"
HERE="$(cd "$(dirname "$0")" && pwd)"; F="${W_FROZEN:-$HERE/../frozen}"
REPO="$(git -C "$HERE" rev-parse --show-toplevel)"
red=0
echo "glibc: $(ldd --version | head -1); toolchain: $(cd "$F/baryo_walk1" && rustc --version)"
while read -r h l r c sl ll; do
  [[ $h == \#* ]] && continue
  if [ -z "${sl:-}" ]; then
    have=$(sha256sum "$F/$l" | cut -d' ' -f1); git_h=$(git -C "$REPO" show "$c:$r" | sha256sum | cut -d' ' -f1)
    ok=$([ "$have" = "$h" ] && [ "$git_h" = "$h" ] && echo yes || echo no)
    echo "DIGEST $l $h $([ $ok = yes ] && echo "equal to git show $c:$r" || echo DIFFERS)"
  else
    have=$(sed -n "${ll}p" "$F/$l" | sha256sum | cut -d' ' -f1); git_h=$(git -C "$REPO" show "$c:$r" | sed -n "${sl}p" | sha256sum | cut -d' ' -f1)
    ok=$([ "$have" = "$h" ] && [ "$git_h" = "$h" ] && echo yes || echo no)
    echo "SPAN $l lines $ll $h $([ $ok = yes ] && echo "equal to git show $c:$r lines $sl" || echo DIFFERS)"
  fi
  [ $ok = yes ] || red=1
done < "$F/baryo_walk1/DIGESTS"
# the token diff: solve_with and rhs_with are the source lines with only TOKEN_DIFF's substitutions
while read -r name sl ll expr; do
  [[ $name == \#* ]] && continue
  want=$(git -C "$REPO" show 2e497157:engine/crates/holon-baryo/examples/frame_join.rs | sed -n "${sl}p" | sed "$expr" | sha256sum | cut -d' ' -f1)
  have=$(sed -n "${ll}p" "$F/baryo_walk1/src/x_join.rs" | sha256sum | cut -d' ' -f1)
  if [ "$want" = "$have" ]; then echo "TOKEN_DIFF $name: source lines $sl with only the listed substitutions equal local lines $ll"; else echo "TOKEN_DIFF $name: DIFFERS"; red=1; fi
done < "$F/baryo_walk1/TOKEN_DIFF"
for f in $(cd "$F" && ls baryo_walk1/src/*.rs baryo_walk1/examples/*.rs); do
  [ "$f" = baryo_walk1/src/lib.rs ] && continue
  grep -q "  $f  " "$F/baryo_walk1/DIGESTS" || { echo "UNLISTED $f"; red=1; }
done
t0=$(date +%s)
"$T/release/examples/frame_join" > "$O/frame_join.txt"
mask() { sed -E 's/S_IO = [0-9.]+ meV/S_IO = <masked> meV/'; }
git -C "$REPO" show d37bc2cd:conformance/omega/FRAME_JOIN1_RUN.txt | sed -n '/^N_meas/,/^primary:/p' > "$O/banked.txt"
grep -v '^$' "$O/frame_join.txt" | grep -v '^===' > "$O/reprint.txt"
nb=$(wc -l < "$O/banked.txt"); nr=$(wc -l < "$O/reprint.txt")
neq=$(paste -d'\n' "$O/banked.txt" "$O/reprint.txt" | awk 'NR%2{a=$0;next}{if(a==$0)n++}END{print n+0}')
if cmp -s <(mask < "$O/banked.txt") <(mask < "$O/reprint.txt"); then x="byte for byte with S_IO masked ($neq of $nb lines equal unmasked)"; else x="DIFFERS: $(diff <(mask < "$O/banked.txt") <(mask < "$O/reprint.txt") | grep -c '^[<>]') lines"; red=1; fi
echo "XW2(0) frame_join ($nb banked lines, $nr reprinted): $x ($(( $(date +%s) - t0 )) s)"
echo "XW2(0) S_IO: record $(grep -oE 'S_IO = [0-9.]+' "$O/banked.txt" | cut -d' ' -f3), frozen code $(grep -oE 'S_IO = [0-9.]+' "$O/reprint.txt" | cut -d' ' -f3)"
if [ $red = 0 ]; then echo "XW2(0) GREEN"; else echo "XW2(0) RED"; exit 1; fi
