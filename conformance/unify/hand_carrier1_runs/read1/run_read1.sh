#!/bin/bash
# HAND-CARRIER-1 read 1 (conformance/unify/HAND_CARRIER1_STAKE.md, frozen 6845c609, sections 6, 9 and 10): line C at
# lambda_3 = 0.946455 on the F carriers' reader, staked; the bracket's ends 0.90 and 0.95, and 0.9457, beside. The processor
# path on this machine, which has no job scheduler: every job under nice -n 19, one at a time, node's thread pool set by
# POOL (--v8-pool-size; 3 unless set). Each job's start and end (ISO 8601) and its literal command go to <log dir>/TIMES.txt.
#
# usage: run_read1.sh gates <log dir> <referee binary> <scratch dir>
#          the gates in order; a red gate or a plant not convicted stops the run (line C NOT-READ), and no read is taken
#        run_read1.sh reads <log dir> <referee binary> <scratch dir>
#          refused while another long run is active; each stage read twice, the two logs compared byte for byte
#        run_read1.sh third <log dir> <referee binary> <scratch dir>
#          the staked stage's third run, from a fresh build of the instrument commit (run this script from that build, with
#          another POOL), compared byte for byte with the first two
set -u
PHASE="$1"; LOG="$2"; REF="$3"; S="$4"; mkdir -p "$LOG" "$S"
HERE=$(cd "$(dirname "$0")" && pwd); U=$(cd "$HERE/../.." && pwd)
NU="$U/nu_dose1_run"; KD="$U/kept_read1/kernel"; HOST="$HERE/hc1.mjs"; POOL="${POOL:-3}"
LSTAR=0.946455; LAMS="0.946455 0.90 0.95 0.9457"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$KD/fork.wasm" 3b92a91706097a91c65cc8f420a1e41bc9292c12060e24dea2ccbc50b6bfdcdd
chk "$HOST" "$(cat "$HERE/HOST_SHA256")"
chk "$NU/nudose1.mjs" "$(cat "$NU/HOST_SHA256")"
chk "$NU/kernel/certified.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
chk "$NU/kernel/fork.wasm" "$(cat "$NU/kernel/FORK_SHA256")"
chk "$NU/kernel/plant_fork.wasm" "$(cat "$NU/kernel/PLANT_SHA256")"
echo "phase $PHASE; node $(node --version); POOL $POOL"
sha256sum "$KD/fork.wasm" "$KD/plant_read.wasm" "$HOST" "$REF"
stamp() { date '+%Y-%m-%dT%H:%M:%S%z'; }
job() {
  local name="$1"; shift; local t0 t1 rc
  t0=$(stamp); nice -n 19 "$@" > "$LOG/$name.txt" 2>&1; rc=$?; t1=$(stamp)
  echo "$name start $t0 end $t1 rc $rc: nice -n 19 $*" >> "$LOG/TIMES.txt"
  return $rc
}
gate() {
  local name="$1"; shift; local rc
  job "$name" "$@"; rc=$?
  cat "$LOG/$name.txt"
  if [ $rc -ne 0 ] || ! grep -q "GREEN; plant CONVICTED" "$LOG/$name.txt" || grep -q " RED;\|NOT CONVICTED" "$LOG/$name.txt"; then
    echo "BRANCH: NOT-READ (gate $name, rc $rc)"; exit 1
  fi
}
busy() {
  if pgrep -f 'hand6_drive.mjs|h5egpu_run.mjs|chain.sh' > /dev/null; then
    echo "REFUSED: another long run is active"; pgrep -fl 'hand6_drive.mjs|h5egpu_run.mjs|chain.sh'; exit 3
  fi
}
case "$PHASE" in
  gates)
    for st in fork ref; do gate "nu_$st" node --v8-pool-size="$POOL" "$NU/nudose1.mjs" "$st" "$NU/kernel"; done
    for st in hfork bit hop fseries hplace freset replayk1 replayh1 hmode; do
      gate "$st" node --v8-pool-size="$POOL" "$HOST" "$st" "$KD" "$REF" "$S"
    done
    for lam in $LAMS; do
      gate "frange_$lam" node --v8-pool-size="$POOL" "$HOST" frange "$KD" "$REF" "$S" "$lam"
      gate "fzero_$lam" node --v8-pool-size="$POOL" "$HOST" fzero "$KD" "$REF" "$S" "$lam"
    done
    echo GATES-DONE ;;
  reads)
    busy
    for lam in $LAMS; do
      for i in 1 2; do job "fread_${lam}_$i" node --v8-pool-size="$POOL" "$HOST" fread "$KD" "$REF" "$S" "$lam"; echo "fread $lam pass $i rc $?"; done
      if cmp -s "$LOG/fread_${lam}_1.txt" "$LOG/fread_${lam}_2.txt"; then echo "lambda $lam read twice: byte-equal"; else echo "lambda $lam: BRANCH: NOT-READ (the two reads differ)"; fi
      cat "$LOG/fread_${lam}_1.txt"
    done
    echo READS-DONE ;;
  third)
    busy
    job "fread_${LSTAR}_3" node --v8-pool-size="$POOL" "$HOST" fread "$KD" "$REF" "$S" "$LSTAR"; echo "fread $LSTAR run 3 rc $?"
    if cmp -s "$LOG/fread_${LSTAR}_3.txt" "$LOG/fread_${LSTAR}_1.txt" && cmp -s "$LOG/fread_${LSTAR}_3.txt" "$LOG/fread_${LSTAR}_2.txt"; then
      echo "lambda $LSTAR run 3 (fresh build, POOL $POOL): byte-equal to runs 1 and 2"
    else
      echo "lambda $LSTAR run 3 differs: BRANCH: NOT-READ until an amendment"
    fi
    cat "$LOG/fread_${LSTAR}_3.txt"
    echo THIRD-DONE ;;
  *) echo "usage: run_read1.sh gates|reads|third <log dir> <referee binary> <scratch dir>"; exit 2 ;;
esac
