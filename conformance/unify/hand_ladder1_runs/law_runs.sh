#!/usr/bin/env bash
# Writes grid_law.out, ball_law.out and outside_check.out from their programs (DERIVED_BARS.md section 13). Node v22, four
# processes at a time, about one minute. From this directory: bash law_runs.sh
set -euo pipefail
cd "$(dirname "$0")"
T="$(mktemp -d)"; trap 'rm -rf "${T:?}"' EXIT
run() { local out="$1"; shift; nice -n 10 node "$@" > "$T/$out"; }
run g grid_law.mjs & run p1 ball_law.mjs plant 0.02 0.05 0.1 0.2 & run p2 ball_law.mjs plant 0.3 0.4 0.6 0.8 0.898 0.9 0.9533 0.9735 1 & run p3 ball_law.mjs plant K9 1 & wait
run k ball_law.mjs kept & run c1 ball_law.mjs cut F3 1 0.8 0.6 0.4 0.2 & run c2 ball_law.mjs cut F5 1 0.9866 & run c3 ball_law.mjs cut F5 0.9735 & wait
run c4 ball_law.mjs cut F5 0.9533 & run c5 ball_law.mjs cut F5 0.9 0.75 0.5 & run c6 ball_law.mjs cut K9 1 & run o1 outside_check.mjs '(2pi/3)e' F5 1 1e-3 'pi e' F5 1 1e-3 & wait
run o2 outside_check.mjs theta F5 1 1e-3 pi-theta F5 0.64 1e-3 & run o3 outside_check.mjs '(1pi/3)e' F5 1 1e-2 '(pi,pi,pi)' F5 1 1e-4 & run o4 outside_check.mjs 'pi/2 odd' F5 1 1e-3 '(pi,pi,0)' F3 0.3 1e-3 & wait
cp "$T/g" grid_law.out
cat "$T/o1" "$T/o2" "$T/o3" "$T/o4" > outside_check.out
{ head -n 3 "$T/p1"; grep -h -E '^(F3|F5|K9) |balls:' "$T/p1" "$T/p2" "$T/p3"; echo; cat "$T/k"; echo
  echo "the set of balls of least cost: N'' the coarse grid, N = N'' + 64, law = law(N'') + law(N), points = the three grids and the balls' two rules"
  cat "$T/c1" "$T/c2" "$T/c3" "$T/c4" "$T/c5" "$T/c6"; } > ball_law.out
