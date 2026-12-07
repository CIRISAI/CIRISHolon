#!/usr/bin/env bash
# ARRAY-DRIVE-1: run a phase's blocks, one at a time, each inside the stake's bracket
# (section 4, "The scheduler"): reserve, run, unreserve. A block whose binary exits 3 is void
# (G-GPU-IDLE) and is rerun in place with the next attempt number (the next seeded order); the
# phase stops if its voided blocks pass one third of its planned blocks (section 6, N1).
#
#   run_blocks.sh p0   1 10     # P0 blocks 1..10
#   run_blocks.sh null 1 233    # NULL blocks 1..233
set -u
PHASE=$1; FIRST=$2; LAST=$3
BIN=${ARRAY_DRIVE1_BIN:-/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/wt-array/engine/crates/holon-gpu/target/release/array-drive1}
GS=$HOME/.local/bin/grace-sched
DATA=${ARRAY_DRIVE1_DATA:-$HOME/.local/share/holon/array_drive1}
LOG=$DATA/${PHASE}_blocks.log
mkdir -p "$DATA"
case $PHASE in
  p0)   SUB=p0-block;   MIN=3 ;;   # 6 trials x 14.3 s plus up to 12 reruns, x 1.5
  null) SUB=null-block; MIN=4 ;;   # one 70 s trial plus up to 2 reruns, x 1.5
  *) echo "phase?"; exit 2 ;;
esac
PLANNED=$((LAST - FIRST + 1))
voided=0
for ((b=FIRST; b<=LAST; b++)); do
  a=${ARRAY_DRIVE1_ATTEMPT0:-1}; ARRAY_DRIVE1_ATTEMPT0=1   # the first block of a resumed phase starts after its recorded attempts
  while true; do
    # Do not start a block while another process holds the GPU (Xorg excepted only by ruling).
    while true; do
      others=$(nvidia-smi --query-compute-apps=pid --format=csv,noheader | grep -v '^$' | wc -l)
      if [ "$others" -eq 0 ]; then break; fi
      echo "$(date -Is) block $b: $others compute process(es) on the GPU; waiting" | tee -a "$LOG"
      sleep 60
    done
    echo "$(date -Is) $PHASE block $b attempt $a: reserve $MIN min" | tee -a "$LOG"
    $GS reserve --minutes $MIN holon >>"$LOG" 2>&1; rres=$?
    $GS status >>"$LOG" 2>&1
    $GS run --owner holon --kind "ARRAY-DRIVE-1 $PHASE block $b" --peak 2 --priority normal \
        --timeout $((60 * MIN)) --wait 86400 -- \
        env RAYON_NUM_THREADS=1 OMP_NUM_THREADS=1 "$BIN" $SUB $b $a >>"$LOG" 2>&1
    rc=$?
    $GS unreserve >>"$LOG" 2>&1
    $GS status >>"$LOG" 2>&1
    echo "$(date -Is) $PHASE block $b attempt $a: exit $rc (reserve exit $rres)" | tee -a "$LOG"
    if [ $rc -eq 75 ]; then continue; fi           # the scheduler gave up waiting: resubmit
    if [ $rc -eq 0 ] && [ $rres -eq 0 ]; then break; fi
    if [ $rc -eq 3 ] || [ $rres -ne 0 ]; then       # G-GPU-IDLE void or no reservation: rerun in place
      voided=$((voided + 1)); a=$((a + 1))
      if [ $((3 * voided)) -gt $PLANNED ]; then
        echo "$(date -Is) $PHASE: $voided voided blocks pass one third of $PLANNED planned: phase stops (B0 for its lines)" | tee -a "$LOG"
        exit 6
      fi
      continue
    fi
    echo "$(date -Is) $PHASE block $b: fault (exit $rc); stopping" | tee -a "$LOG"
    exit $rc
  done
done
echo "$(date -Is) $PHASE blocks $FIRST..$LAST done; voided blocks $voided" | tee -a "$LOG"
