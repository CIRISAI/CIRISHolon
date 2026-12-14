#!/usr/bin/env bash
# SPEC_TS TSG2 (0): the frozen crates are the bound bytes, and their examples reprint the banked records byte for byte.
# usage: tsg2_0.sh <target_dir> <outdir>      (the frozen crate 2 built first: cargo build --release --examples)
set -uo pipefail
T="$1"; O="$2"; mkdir -p "$O"
HERE="$(cd "$(dirname "$0")" && pwd)"; F="${TS_FROZEN:-$HERE/../frozen/two_sector1}"
REPO="$(git -C "$HERE" rev-parse --show-toplevel)"
red=0
echo "glibc: $(ldd --version | head -1); toolchain: $(cd "$F/baryo" && rustc --version)"
# SPEC_TS section 1's digests, as frozen (the contract's table; DIGESTS must agree with it and with git)
declare -A SPEC=(
 [closure/src/one_read.rs]=8e4779e502f855a90faa274451eca0e69ee0fb760f1535e422e37edc80cf1ab9
 [closure/src/held_reads.rs]=4e24b0164e63e95b86b0ac24d0f4d278faae3567610a13bddb929d9a057bfb2d
 [closure/src/frame.rs]=4c4fd04a668c70ed76e407f03079c1140c65f0a04efd9dd00b092ad32f47a4d4
 [baryo/src/two_sector.rs]=51a785401839813ef987b2e2b31be2fd4e7c9b721d7abc889a0442664fea855f
 [baryo/src/walk.rs]=9ae7f46aa85b9912b1c5b8d1dc28c8e5cb44aecc1f8b5b90d637f728a42b0013
 [baryo/src/lib.rs]=73f4bc99f9953dfd53ad6b48607006592d97b7b03ea2e798a4eac1e0b3c61c86
 [baryo/src/json.rs]=986f67bcb2207fe3234143bbcd1f04d6dad80f2a2cf1859705a06a974b45efdd
 [baryo/examples/frame_sixteen.rs]=f3694e1a9b33256dd8fc5fe29d731ad84f0781caeaee627c9c70cd4ea0eda609
 [baryo/examples/frame_words.rs]=7d33a1fd65390d65a8d22ff43b9e939c18b2ed7be8af62486448e5500574c582
 [baryo/examples/dilated_read.rs]=e4ac252cf1e2559feacf70bfbe70007711177ff245d89f194b808b827e89959f
 [baryo/examples/frame_derive.rs]=fe07e52fa71c52b69968641a72d333ac73637df301594a65283a07a2ed0d9a12
 [baryo/examples/two_sector_walk.rs]=512123aede0c8ff5cff625698e5f6b10abc290bf15f023d60f49d8191e376528
 [baryo/examples/one_read1_baryo.rs]=8d9b1ab860299c82765f7f8a7d76a3307f098255865b6bc63e21dc37f86ef8ed
 [bound/engine/crates/holon-baryo/Cargo.toml]=05b3e54f69382c3cd4b6e154ae5d1bd879606081f6972ee660a17492cbd2fb1e
 [bound/engine/crates/holon-closure/src/lib.rs]=1ef25f257557ab599017eb18df40a5789fff348dd5e22137bf4314a26bb7a84a
 [bound/engine/crates/holon-closure/Cargo.toml]=de84b1075dc30d8f14c5a08e23a92aeb8f51604755a62dbd23920310150fe24d
)
while read -r h l r c sl ll; do
  [[ $h == \#* ]] && continue
  have=$(sha256sum "$F/$l" | cut -d' ' -f1)
  if [ -z "${sl:-}" ]; then
    git_h=$(git -C "$REPO" show "$c:$r" | sha256sum | cut -d' ' -f1)
    ok=$([ "$have" = "$h" ] && [ "$git_h" = "$h" ] && { [ -z "${SPEC[$l]:-}" ] || [ "${SPEC[$l]}" = "$h" ]; } && echo yes || echo no)
    echo "DIGEST $l $h $([ $ok = yes ] && echo "equal to git show $c:$r${SPEC[$l]:+ and to SPEC_TS section 1}" || echo DIFFERS)"
  else
    have=$(sed -n "${ll}p" "$F/$l" | sha256sum | cut -d' ' -f1)
    git_h=$(git -C "$REPO" show "$c:$r" | sed -n "${sl}p" | sha256sum | cut -d' ' -f1)
    ok=$([ "$have" = "$h" ] && [ "$git_h" = "$h" ] && echo yes || echo no)
    echo "SPAN $l lines $ll $h $([ $ok = yes ] && echo "equal to git show $c:$r lines $sl" || echo DIFFERS)"
  fi
  [ $ok = yes ] || red=1
done < "$F/DIGESTS"
# every frozen source file is in DIGESTS
for f in $(cd "$F" && ls closure/src/*.rs baryo/src/*.rs baryo/examples/*.rs); do
  [ "$f" = closure/src/lib.rs ] && continue
  grep -q "  $f  " "$F/DIGESTS" || { echo "UNLISTED $f"; red=1; }
done
B="$T/release/examples"
rec() { # name, binary args, record commit:path, [sed range of the record]
  local n=$1 a=$2 r=$3 rng=${4:-}
  t0=$(date +%s)
  "$B/$a" ${5:-} > "$O/$n.txt"
  if [ -n "$rng" ]; then git -C "$REPO" show "$r" | sed -n "${rng}p" > "$O/banked_$n.txt"; else git -C "$REPO" show "$r" > "$O/banked_$n.txt"; fi
  if cmp -s "$O/banked_$n.txt" "$O/$n.txt"; then x="byte for byte"; else x="DIFFERS: $(diff "$O/banked_$n.txt" "$O/$n.txt" | grep -c '^[<>]') lines"; red=1; fi
  echo "TSG2(0) $n ($(wc -l < "$O/banked_$n.txt") lines): $x ($(( $(date +%s) - t0 )) s)"
}
rec frame_sixteen frame_sixteen 40ac0c9f:conformance/omega/FRAME_SIXTEEN1_RUN.txt
rec frame_words frame_words 579a6845:conformance/omega/FRAME_WORDS1_RUN.txt
rec dilated_read dilated_read 7a6ba575:conformance/omega/antiparticle_frame1/dilated_read.txt
rec frame_derive frame_derive 560cf1f5:conformance/omega/FRAME_DERIVE1_RUN.txt
rec table0 two_sector_walk bf1f0369:conformance/baryo/overshoot1/TWO_SECTOR_WALK.md 16,46 0
[ $red = 0 ] && echo "TSG2(0) GREEN" || { echo "TSG2(0) RED"; exit 1; }
