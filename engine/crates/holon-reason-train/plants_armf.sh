#!/usr/bin/env bash
# The planted faults of arm (f) (REASON R23), each caught when any test is red.
# usage: plants_armf.sh SCRATCH [NAME...]
# Copies this crate to SCRATCH/crate as a workspace of its own, and for each plant (all of plants_armf.mjs's, or the
# NAMEs given) restores the copy, applies the plant and runs arm (f)'s tests (tests/arm_f.rs, the gradient check
# armf_gradient, the pins) through the slot, once for each plant. Prints one line a plant: caught, with the tests it
# turned red, or NOT CAUGHT. Exit 0 when every plant is caught.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
scratch="${1:?usage: plants_armf.sh SCRATCH [NAME...]}"
shift
slot="${SLOT:-/home/user/sched/bin/slot}"
crate="$scratch/crate"
mkdir -p "$scratch"
names=("$@")
[ ${#names[@]} -gt 0 ] || mapfile -t names < <(node "$here/plants_armf.mjs" --list)
fresh() {
  rm -rf "${crate:?}"
  mkdir -p "$crate"
  cp -r "$here/Cargo.toml" "$here/src" "$here/tests" "$crate/"
  printf '\n[workspace]\n' >> "$crate/Cargo.toml"
}
fresh
node "$here/plants_armf.mjs" --check "$crate" || exit 2
caught=0
total=0
for n in "${names[@]}"; do
  fresh
  node "$here/plants_armf.mjs" --apply "$n" "$crate" || { echo "plant $n: the edit does not apply"; exit 2; }
  total=$((total + 1))
  log="$scratch/$n.log"
  (cd "$crate" && SLOTS=2 "$slot" env RUSTC_WRAPPER= CARGO_TARGET_DIR="$scratch/target" CARGO_BUILD_JOBS=2 \
    CARGO_INCREMENTAL=0 cargo test --release --no-fail-fast --test arm_f --test pins --test gradient -- --test-threads=1 armf_ two_steps) \
    > "$log" 2>&1
  rc=$?
  red="$(grep -E '^test .* FAILED$' "$log" | sed -E 's/^test (.*) \.\.\. FAILED$/\1/' | tr '\n' ' ')"
  if [ $rc -ne 0 ]; then
    caught=$((caught + 1))
    [ -n "$red" ] || red="the build ($(grep -m1 -E '^error' "$log"))"
    echo "plant $n: caught ($red)"
  else
    echo "plant $n: NOT CAUGHT"
  fi
done
echo "$caught of $total planted faults caught"
[ "$caught" -eq "$total" ]
