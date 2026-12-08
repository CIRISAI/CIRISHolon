#!/bin/bash
# BREAK-RANK-ONE-1 (campaign 131), the smallest decisive run, on lane R's certified WebAssembly kernel (no device), under amendment 1
# (2458a2e8): the gates in the stake's order, each plant convicted before the next, then D7a at N = 1.
# usage: run.sh <stage> <br1ref binary> <data dir> [<schedule name> <N>]     stages: digests floor oct pin hostgates d7a; d7 (any D7a_N*, D7b_N*); gplant gorder d8 (amendments 2 and 3)
# Every stage refuses to run unless the four files carry the digests amendment 1 binds (and the kernel its certified sha256).
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
ST="$1"; BR="$2"; D="$3"
mkdir -p "$D"
T=4
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; echo "digest $2  $(basename "$1")"; }
chk "$HERE/tools/br1_host.mjs" 668aeb8aa13153a7683ee4dc68023d22d879c1e685eab25790fee52a6d4230fc
chk "$HERE/tools/mr1_run.mjs" ce93adcee940dda89e36ceec2a69a739daed45d7f90212992dd7d6b068cea5be
chk "$HERE/tools/kernel.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
SRC_BR1REF=58ae47ebd30e3e641930f33f0123e8dfa80b00fcfba155271ad9cc7dfa889b33
case "$ST" in gplant|gorder|d8)
  # amendment 3: G-ORDER on the states. br1ref.rs at d1b1b4e9 (the O request), gorder_state.mjs and gorder_lane.mjs, d8read.mjs;
  # the three above unchanged
  SRC_BR1REF=8b2382d748a1b66466324f47705ef848e70b50707dd2a3c1244985635a0f608b
  chk "$HERE/tools/gorder_state.mjs" 8f99359308043cb346ef8448bf57bb37d7d7dc94afb0d4b356cdf53aecef3eed
  chk "$HERE/tools/gorder_lane.mjs" 07ccb8c3534ba1beb1d783c6ea0ebda63a29eceabd19de2c93c158463cd0009c
  chk "$HERE/tools/d8read.mjs" 246d9c43b3f7843cbcaf961dae781addb9d623dcb8f45dd1e1883759bfbb5494 ;;
esac
echo "br1ref built from br1ref.rs sha256 $SRC_BR1REF; binary sha256 $(sha256sum "$BR" | cut -c1-64)"
HOST="node $HERE/tools/br1_host.mjs"
LANE() { rm -f "$2"; node "$HERE/tools/mr1_run.mjs" "$1" "$2" $T "$HERE/tools/kernel.wasm" || { echo "LANE RED"; exit 1; }; }
H3=0.00390625,0.001953125,0.0009765625
H2=0.00390625,0.001953125
case "$ST" in
  digests) ;;
  floor)
    "$BR" floor "$D/floor.req" && LANE "$D/floor.req" "$D/floor.tab" && "$BR" floorread "$D/floor.tab" $T ;;
  oct)
    "$BR" oct 12 | tee "$D/oct.txt"
    "$BR" emitd 12 0 "$D/oct0.req" && LANE "$D/oct0.req" "$D/oct0.tab"
    "$BR" emitd 12 2 "$D/oct2.req" && LANE "$D/oct2.req" "$D/oct2.tab"
    $HOST goct "$D/oct.txt" "$D/oct0.tab" "$D/oct2.tab" ;;
  pin)
    $HOST sched "$D/sched.txt" && grep '^AS1 ' "$D/sched.txt" > "$D/as1.txt"
    "$BR" emit 12 "$D/as1.txt" $H2 "$D/pin.req" && LANE "$D/pin.req" "$D/pin.tab"
    DRAW=" $($HOST draw) "
    awk -v d="$DRAW" '{ split($1, k, "|"); if (index(d, " " k[3] " ")) print }' "$D/pin.req" > "$D/pin32.req"
    rm -f "$D/pin32_ref.tab"; "$BR" answer kernel "$D/pin32.req" "$D/pin32_ref.tab" $T
    $HOST gpin "$D/pin.tab" "$D/pin32_ref.tab"; rc=$?
    "$BR" emit 12 "$D/as1.txt" $H2 "$D/pinx.req" x && LANE "$D/pinx.req" "$D/pinx.tab"
    $HOST gpinx "$D/pinx.tab"; rp=$?
    echo "G-PIN gate rc $rc, plant rc $rp" ;;
  hostgates)
    $HOST gsched; $HOST gsched --plant; "$BR" arith > "$D/arith_ref.txt"; $HOST garith "$D/arith_ref.txt"; $HOST garith "$D/arith_ref.txt" --plant; $HOST gb2 ;;
  d7a)
    $HOST sched "$D/sched.txt" && grep '^D7a_N1 ' "$D/sched.txt" > "$D/d7a1.txt"
    "$BR" emit 12 "$D/d7a1.txt" $H3 "$D/d7a1.req" && LANE "$D/d7a1.req" "$D/d7a1.tab"
    $HOST d7 "$D/d7a1.tab" D7a_N1 1 ;;
  d7)
    NM="$4"; NN="$5"
    $HOST sched "$D/sched.txt" && grep "^$NM " "$D/sched.txt" > "$D/$NM.txt"
    [ -s "$D/$NM.txt" ] || { echo "no schedule $NM"; exit 2; }
    "$BR" emit 12 "$D/$NM.txt" $H3 "$D/$NM.req" && LANE "$D/$NM.req" "$D/$NM.tab"
    $HOST d7 "$D/$NM.tab" "$NM" "$NN" ;;
  gplant)
    # amendment 3, step 1: G-ORDER's plant on the states at L = 12, 512 beats, h, on the referee in kernel mode (D8P, AS1's plane);
    # convicted at 10 z_G or more
    $HOST sched "$D/sched.txt" && node "$HERE/tools/gorder_state.mjs" pairs 12 512 "$D/gorder_pairs.txt" "$D/sched.txt" || exit 1
    grep "^D8P " "$D/gorder_pairs.txt" > "$D/gplant_pairs.txt"
    "$BR" emito 12 "$D/gplant_pairs.txt" 0.00390625 "$D/gplant_o.req" && rm -f "$D/gplant_o.tab" && "$BR" answer kernel "$D/gplant_o.req" "$D/gplant_o.tab" $T || exit 1
    node "$HERE/tools/gorder_state.mjs" cmp "$D/gplant_o.tab" D8P 12 --plant ;;
  gorder)
    # amendment 3, step 2: G-ORDER on the states on the lane (D8, read A then B against B then A), with the bit check of the lane runner
    # against the referee on G-PIN's 32 drawn modes
    $HOST sched "$D/sched.txt" && node "$HERE/tools/gorder_state.mjs" pairs 12 512 "$D/gorder_pairs.txt" "$D/sched.txt" || exit 1
    grep "^D8 " "$D/gorder_pairs.txt" > "$D/gorder_d8_pairs.txt"
    "$BR" emito 12 "$D/gorder_d8_pairs.txt" 0.00390625 "$D/gorder_o.req" || exit 1
    rm -f "$D/gorder_o.tab"; node "$HERE/tools/gorder_lane.mjs" "$D/gorder_o.req" "$D/gorder_o.tab" $T "$HERE/tools/kernel.wasm" || { echo "LANE RED"; exit 1; }
    DRAW=" $($HOST draw) "
    awk -v d="$DRAW" '{ split($1, k, "|"); if (index(d, " " k[3] " ")) print }' "$D/gorder_o.req" > "$D/gorder_o32.req"
    rm -f "$D/gorder_o32_ref.tab"; "$BR" answer kernel "$D/gorder_o32.req" "$D/gorder_o32_ref.tab" $T
    node "$HERE/tools/gorder_state.mjs" bits "$D/gorder_o.tab" "$D/gorder_o32_ref.tab"; rb=$?
    node "$HERE/tools/gorder_state.mjs" cmp "$D/gorder_o.tab" D8 12; rc=$?
    echo "G-ORDER (states) bits rc $rb, gate rc $rc"; [ $rb = 0 ] && [ $rc = 0 ] ;;
  d8)
    # amendment 3, step 3: D8 on the lane at h, h/2, h/4, read by d8read.mjs (bound by amendment 3)
    $HOST sched "$D/sched.txt" && grep "^D8 " "$D/sched.txt" > "$D/D8.txt"
    "$BR" emit 12 "$D/D8.txt" $H3 "$D/D8.req" && LANE "$D/D8.req" "$D/D8.tab"
    node "$HERE/tools/d8read.mjs" "$D/D8.tab" D8 ;;
  *) echo "stage?"; exit 2 ;;
esac
