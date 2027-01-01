#!/usr/bin/env bash
# HAND-9 amendment 3: every layout of the read, its gates and its plants, by the two generators, into <dir>.
# usage: bash make_layouts.sh <dir> [name ...]     (no name: all of them)
#        bash make_layouts.sh --check [name ...]   each name made afresh and compared, byte for byte, with the file here
# Light: A, B the read's; T the test layout; PBALL P-BALL's; U uniform at pi/8 (P-KA, P-Z3); F0_0.95, F5_1, F0_0.90, F0_0.86 the known
# answers', and F0_0.785402668 where F0's half-gap at (pi, pi, pi) is the read's carrier's.
# Rays: E, E1 the read's (E1 is the amendment's E'); RT the test layout; RU P-E's and P-KAe's 96 uniform cells of one panel;
# RF0, RF3, RF5 the known answers'; RZ the electron's at lam = 0.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="${1:?usage: make_layouts.sh <dir>|--check [name ...]}"; shift
CHECK=0; if [ "$OUT" = --check ]; then CHECK=1; OUT="$(mktemp -d)"; fi
mkdir -p "$OUT"
ALL="A B T PBALL U F0_0.95 F5_1 F0_0.90 F0_0.86 F0_0.785402668 E E1 RT RU RF0 RF3 RF5 RZ"
cd "$HERE"
make() {
  case "$1" in
    A) node layout.mjs lay K9 1 0 ;;
    B) node layout.mjs lay K9 1 1 ;;
    T) node layout.mjs lay K9 1 1 --q 0.15 --tol 3e-4 --cap 0 --edge 2 ;;
    PBALL) node layout.mjs lay K9 1 0 --stop '(pi,pi,pi)' 4.5e-4 ;;
    U) node layout.mjs lay F5 1 0 --q 0 --tol 0 --cap 2 --edge 2 ;;
    F0_*) node layout.mjs lay F0 "${1#F0_}" 0 ;;
    F5_1) node layout.mjs lay F5 1 0 ;;
    E) node rays.mjs lay K9 1 ;;
    E1) node rays.mjs lay K9 1 --q 0.5 ;;
    RT) node rays.mjs lay F3 0.3 --q 2 --qx 2 ;;
    RU) echo "# planted: uniform cells, one panel"; echo rays; for _ in $(seq 96); do echo a; done ;;
    RF0) node rays.mjs lay F0 1 ;;
    RF3) node rays.mjs lay F3 1 ;;
    RF5) node rays.mjs lay F5 1 ;;
    RZ) node rays.mjs lay F0 0 --q 2 --qx 2 --floor 0.000244140625 ;;
    *) echo "no layout $1" >&2; return 1 ;;
  esac
}
fail=0
for n in ${*:-$ALL}; do
  make "$n" > "$OUT/$n.txt"
  if [ "$CHECK" = 1 ]; then
    if cmp -s "$OUT/$n.txt" "$HERE/$n.txt"; then echo "$n: the generator gives the file, byte for byte"; else echo "$n: DIFFERS"; fail=1; fi
  fi
done
if [ "$CHECK" = 1 ]; then rm -rf "${OUT:?}"; fi
exit "$fail"
