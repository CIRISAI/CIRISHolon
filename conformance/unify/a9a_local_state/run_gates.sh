#!/bin/sh
# Gates G1-local, G2, G4 of conformance/unify/A9A_LOCAL_STATE_STAKE_2.md (frozen at 2082dcf2) with their plants
# P-G1, P-G2, P-K, P-L, P-Q. One Lean job at a time, under nice -n 19. Logs go to logs/ beside this script.
# Usage (from lean/): sh ../conformance/unify/a9a_local_state/run_gates.sh [--summary-only]
# --summary-only rewrites logs/summary.txt from the logs already there, running nothing.
set -u
D=../conformance/unify/a9a_local_state
L=$D/logs
mkdir -p "$L"
stamp() { date '+%Y-%m-%d %H:%M:%S %z'; }
summarize() {
{
  echo "summary $(stamp)"
  for f in g1_local pg1_draft; do
    echo "$f: errors $(grep -c ': error' "$L/$f.log"), sorry warnings $(grep -c "declaration uses 'sorry'" "$L/$f.log"), $(tail -1 "$L/$f.log")"
  done
  for f in LocalState LocalStateDraft; do
    # an axiom list can wrap over several lines: count whole messages, not lines
    node -e '
      const s = require("fs").readFileSync(process.argv[1], "utf8");
      const msgs = [...s.matchAll(/\x27([^\x27]+)\x27 depends on axioms: \[([^\]]*)\]/g)];
      const none = [...s.matchAll(/\x27([^\x27]+)\x27 does not depend on any axioms/g)];
      const sorry = msgs.filter((m) => m[2].includes("sorryAx")).map((m) => m[1].split(".").pop());
      const errs = (s.match(/: error/g) || []).length;
      console.log(`${process.argv[2]}: declarations printed ${msgs.length + none.length}, with sorryAx ${sorry.length}, errors ${errs}; sorryAx in: ${sorry.join(" ")}`);
    ' "$L/g2_axioms_$f.log" "g2_axioms_$f"
  done
  echo "g4: $(grep -E '^G4:' "$L/g4_sigcheck.log")"
  echo "g4 plants: $(grep -E '^PLANTS:' "$L/g4_plants.log")"
} > "$L/summary.txt"
cat "$L/summary.txt"
}
if [ "${1:-}" = "--summary-only" ]; then summarize; exit 0; fi
run_lean() { # $1 file, $2 log
  echo "# lake env lean $1  start $(stamp)" > "$2"
  t0=$(date +%s)
  nice -n 19 lake env lean "$1" >> "$2" 2>&1
  rc=$?
  t1=$(date +%s)
  echo "# exit $rc  end $(stamp)  wall $((t1 - t0)) s" >> "$2"
}
run_lean CIRISHolon/LocalState.lean "$L/g1_local.log"
run_lean CIRISHolon/LocalStateDraft.lean "$L/pg1_draft.log"
for f in LocalState LocalStateDraft; do
  log="$L/g2_axioms_$f.log"
  echo "# print_axioms.sh CIRISHolon/$f.lean  start $(stamp)" > "$log"
  t0=$(date +%s)
  nice -n 19 sh "$D/print_axioms.sh" "CIRISHolon/$f.lean" >> "$log" 2>&1
  echo "# exit $?  end $(stamp)  wall $(( $(date +%s) - t0 )) s" >> "$log"
done
node "$D/sigcheck.mjs" > "$L/g4_sigcheck.log" 2>&1; echo "# exit $?" >> "$L/g4_sigcheck.log"
node "$D/sigcheck.mjs" --plants > "$L/g4_plants.log" 2>&1; echo "# exit $?" >> "$L/g4_plants.log"
summarize
