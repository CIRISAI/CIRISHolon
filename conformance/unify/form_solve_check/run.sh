#!/bin/bash
# FORM-SOLVE-CHECK: the polished form (sixspin_one.mjs lev vec=1, c1bf1178) at every form cell the record holds for TURN-SPREAD-1
# (270 cells) and TURN-ONE-2 (36 cells), and a pin of the unpolished path against TURN-SPREAD-1's record on one cell a box.
# usage: run.sh <TURN-SPREAD-1 data root> <TURN-ONE-2 data root> <out root>
set -u
TSP="$1"; TT="$2"; OUT="$3"; HERE=$(cd "$(dirname "$0")" && pwd); FORM="$HERE/../six_spin/sixspin_one.mjs"; HOST="$HERE/../turn_one2_runs/tools/two_host.mjs"
sched() { local kind="$1"; shift; ~/.local/bin/grace-sched run --owner holon --kind "c131 form-solve-check $kind" --peak 0.5 --priority low --wait 86400 --timeout 36000 -- nice -n 19 "$@"; }
TS=$(node -e 'console.log(1 - Math.exp(-2 / 512))')
for L in 15 21 27; do mkdir -p "$OUT/spread/L$L" "$OUT/pin/L$L"
  t0=$(head -1 "$TSP/L$L/form_jobs.txt" | cut -d' ' -f1); j0=$(head -1 "$TSP/L$L/form_jobs.txt" | cut -d' ' -f2); p0=$(head -1 "$TSP/L$L/form_jobs.txt" | cut -d' ' -f3)
  sched "pin L$L" node "$FORM" lev "$TSP/L$L/$t0.req.ref" "$t0" "$j0" "$p0" "$L" 54 "$OUT/pin/L$L/$t0.flev" | grep -v '^grace'
  a=$(cut -d' ' -f1-8 "$OUT/pin/L$L/$t0.flev" | sha256sum | cut -d' ' -f1); b=$(cut -d' ' -f1-8 "$TSP/L$L/$t0.flev" | sha256sum | cut -d' ' -f1)
  echo "PIN L$L $t0 $([ "$a" = "$b" ] && echo equal || echo DIFFERS)"
  sched "TURN-SPREAD-1 L$L, 90 cells" bash -c "while read -r t j tp; do node '$FORM' lev '$TSP/L$L/'\$t.req.ref \$t \"\$j\" \$tp $L 54 '$OUT/spread/L$L/'\$t.flev vec=1; done < '$TSP/L$L/form_jobs.txt'" | grep -c 'sixspin_one lev'
done
for L in 15 21 27; do mkdir -p "$OUT/one2/L$L"
  { for car in O F; do for sg in h 1 2; do for lam in 1 s; do echo "$car$sg$lam $(node "$HOST" vec $car $sg $lam)"; done; done; done; } > "$OUT/one2/L$L/jobs.txt"
  sched "TURN-ONE-2 L$L, 12 cells" bash -c "while read -r t j; do node '$FORM' lev '$TT/L$L/Z34.req.ref' \$t \"\$j\" $TS $L 54 '$OUT/one2/L$L/'\$t.flev vec=1; done < '$OUT/one2/L$L/jobs.txt'" | grep -c 'sixspin_one lev'
done
echo "FSC DONE"
