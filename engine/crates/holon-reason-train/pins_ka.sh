#!/usr/bin/env bash
# KA's pins (REASON.md part 6.3, row KA): the default build, with no width feature, gives after 25 steps the weights
# every pin was made on: arm (a) seed 1 6f4d4ebb..., arm (b) seed 1 879f53db..., and arm (f) seed 9 the digest of
# the file made before KA's change (5cb9ea30..., /home/user/runs/eq/ka/arm_f.s9.25.bin, recorded before any edit).
#
# usage: CARGO_TARGET_DIR=<default target dir> [SLOT=<slot wrapper>] [OUT=<dir>] engine/crates/holon-reason-train/pins_ka.sh
# Each training takes the slot once. Exit 0 only when all three are equal.
set -uo pipefail
: "${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to the target directory of the default build}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
OUT="${OUT:-/home/user/runs/ka/pins}"
VALID=/home/user/data/tinystories-valid/TinyStories-valid.txt
SCORE=/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin
mkdir -p "$OUT"
(cd "$CRATE/../.." && ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 \
  cargo build --release -p holon-reason-train --example f2) || exit 2
F2="$CARGO_TARGET_DIR/release/examples/f2"
BAD=0
for spec in "a 1 6f4d4ebb4baaecfe143d4524c18da9fc57378ea08a71cb0f7bcb1cc3e4527404" \
            "b 1 879f53dbf9424533ae97bdd78031edacd1f4608228d3c6dcb299f1def2909ed0" \
            "f 9 5cb9ea30626b21b9785c0ccc8c30fada908e42c4786dea095243185362c025a8"; do
  set -- $spec
  ${SLOT:+env SLOTS=2 "$SLOT"} "$F2" train --arm "$1" --seed "$2" --steps 25 --valid "$VALID" --score "$SCORE" --out "$OUT" | tail -1
  got=$(sha256sum "$OUT/arm_$1.s$2.25.bin" | cut -d' ' -f1)
  if [ "$got" = "$3" ]; then echo "pin arm $1 s$2 25 steps: $got equal"; else echo "pin arm $1 s$2 25 steps: $got DIFFERENT from $3"; BAD=1; fi
done
exit $BAD
