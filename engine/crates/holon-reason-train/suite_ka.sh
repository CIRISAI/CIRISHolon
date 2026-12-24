#!/usr/bin/env bash
# KA's suite: the crate's whole test suite with no width feature and with each of d24, d36, d48, d96, one test binary
# a slot. Each width builds in its own target directory, ${TARGET_BASE}-<feature> (the default in ${TARGET_BASE}).
#
# usage: TARGET_BASE=<target dir> [SLOT=<slot wrapper>] [WIDTHS="none d24 d36 d48 d96"] engine/crates/holon-reason-train/suite_ka.sh
# One line a binary and width; exit 0 only when every binary is green.
set -uo pipefail
: "${TARGET_BASE:?set TARGET_BASE to the cargo target directory of the lane}"
CRATE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -z "${SLOT:-}" ] && [ -x /home/user/sched/bin/slot ]; then SLOT=/home/user/sched/bin/slot; fi
WIDTHS="${WIDTHS:-none d24 d36 d48 d96}"
LOGS="${LOGS:-$TARGET_BASE/suite_ka}"
mkdir -p "$LOGS"
BAD=0
for w in $WIDTHS; do
  if [ "$w" = none ]; then feat=(); tgt="$TARGET_BASE"; else feat=(--features "$w"); tgt="$TARGET_BASE-$w"; fi
  for t in lib $(cd "$CRATE/tests" && ls *.rs | sed 's/\.rs$//'); do
    if [ "$t" = lib ]; then sel=(--lib); else sel=(--test "$t"); fi
    log="$LOGS/$w.$t.log"
    (cd "$CRATE/../.." && ${SLOT:+env SLOTS=2 "$SLOT"} env RUSTC_WRAPPER= CARGO_TARGET_DIR="$tgt" CARGO_BUILD_JOBS=2 \
      CARGO_INCREMENTAL=0 cargo test --release -p holon-reason-train "${feat[@]}" "${sel[@]}" -- --test-threads=1) > "$log" 2>&1
    rc=$?
    sum=$(grep -E "^test result" "$log" | tail -1)
    if [ $rc = 0 ]; then echo "$w $t: green: $sum"; else echo "$w $t: RED: $sum (log $log)"; BAD=1; fi
  done
done
exit $BAD
