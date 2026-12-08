#!/bin/bash
# BREAK-RANK-ONE-1 (campaign 131), the smallest decisive run, on lane R's certified WebAssembly kernel (no device), under amendment 1
# (2458a2e8): the gates in the stake's order, each plant convicted before the next, then D7a at N = 1.
# usage: run.sh <stage> <br1ref binary> <data dir> [<schedule name> <N>]     stages: digests floor oct pin hostgates d7a; d7 (any D7a_N*, D7b_N*)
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
echo "br1ref built from br1ref.rs sha256 $SRC_BR1REF (49f61e95); binary sha256 $(sha256sum "$BR" | cut -c1-64)"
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
  *) echo "stage?"; exit 2 ;;
esac
