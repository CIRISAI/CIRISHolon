#!/bin/bash
# plants_join.sh: a planted fault for each test of the join (REASON.md part 6.3, rows KD and KS). Each plant copies one
# file with one exact text replaced (found exactly once), runs the test it is planted against on the copy, inside the
# slot once for each plant, and is caught when that test exits non-zero AND the one check the plant is aimed at is
# red: for kjoin its exit code 1 (a window over the bound) or the windows assert's own message; for ks_test and
# page_test that check is false in the printed JSON ("<check>":false).
#
#   bash plants_join.sh <scratch dir>        (ONLY=<plant> runs one plant)
#
# kjoin (KD's bar by the kernel's calls, on the 1,500-step mode-1 tables):
#   j1  the host scores byte t - 1 in place of byte t           -> kernel and twin differ past the bound (exit 1)
#   j2  the host writes a window's sum, not its sum over 128    -> kernel and twin differ past the bound (exit 1)
#   j3  the windows file shifted by one record (window 0 moved to the end) -> "is not the trainer's" assert
# ks_test.mjs:
#   k1  ks reads its readings from --start, not after the bytes thrown away -> bits_equal_time
#   k2  ks takes one reading fewer than --reps                  -> three
#   k3  ks prints each rate's mean as its median                -> median_range
#   k4  ks forms the host share as host time over the time alone -> host_share
# page_test.mjs (Playwright's Chromium):
#   p1  the page's digest of the module off by one hex digit    -> no_error (the page refuses the module)
#   p2  the page's pass over the text steps each byte before it reads the logits -> bits_equal_host
#   p3  the page's Content-Security-Policy removed and an image from another host added -> no_request
#   p4  the typed text's loop steps each byte before it reads the logits -> typed_equal_host
#   p5  the page shows four next bytes, not five                -> five_next
#   p6  the page times two of its three shapes (n = 15 left out) -> rates
set -u
D="${1:?scratch dir}"
ONLY="${ONLY:-}"
mkdir -p "$D"
HERE="$(cd "$(dirname "$0")" && pwd)"
ENG="$(cd "$HERE/../.." && pwd)"
SLOT="env SLOTS=2 /home/user/sched/bin/slot"
R=/home/user/runs/kd
KJ=/home/user/targets/kd/release/examples/kjoin
TR=/home/user/data/tinystories-valid/TinyStories-valid.txt
SC=/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin
caught=0; total=0

plant() { # src dst old new
  node -e '
    const fs = require("fs"); const [src, dst, o, n] = process.argv.slice(1);
    const s = fs.readFileSync(src, "utf8"); const c = s.split(o).length - 1;
    if (c !== 1) { console.error("plant text found " + c + " times in " + src); process.exit(3); }
    fs.writeFileSync(dst, s.replace(o, n));' "$1" "$2" "$3" "$4"
}
want() { [ -z "$ONLY" ] || [ "$ONLY" = "$1" ]; }
verdict() { # name exit want-exit
  total=$((total + 1))
  if [ "$2" -eq "$3" ]; then caught=$((caught + 1)); echo "plant $1: caught (exit $2)"; else echo "plant $1: NOT caught (exit $2, wanted $3)"; fi
}
verdict_grep() { # name exit file text
  total=$((total + 1))
  if [ "$2" -ne 0 ] && grep -qF "$4" "$3"; then caught=$((caught + 1)); echo "plant $1: caught (exit $2, $4)"; else echo "plant $1: NOT caught (exit $2, $4 not seen)"; cat "$3"; fi
}
join_run() { # host copy
  $SLOT bash -c "node '$1' score --protocol arm --tables $R/kd_m1_k32_P1_n1.s9.1500.tables --windows $R/score_windows.u8 --per '$D/per.f64' > /dev/null && $KJ read --tables $R/kd_m1_k32_P1_n1.s9.1500.tables --windows $R/score_windows.u8 --per '$D/per.f64' --score $SC --train $TR --train-sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4"
}
page_plant() { # name dst check
  $SLOT node "$HERE/page/page_test.mjs" --html "$2" > "$D/$1.out" 2>&1; verdict_grep "$1" $? "$D/$1.out" "\"$3\":false"
}
ks_plant() { # name host-copy check
  $SLOT node "$HERE/ks_test.mjs" --host "$2" > "$D/$1.out" 2>&1; verdict_grep "$1" $? "$D/$1.out" "\"$3\":false"
}

# the host's copies sit beside the real one so that its default --wasm (../kernel_rsn.wasm) is the module
H="$HERE/host_rsn.mjs"
P1="$HERE/.plant_host_j1.mjs"; P2="$HERE/.plant_host_j2.mjs"; K1="$HERE/.plant_host_k1.mjs"
K2="$HERE/.plant_host_k2.mjs"; K3="$HERE/.plant_host_k3.mjs"; K4="$HERE/.plant_host_k4.mjs"
trap 'rm -f "$P1" "$P2" "$K1" "$K2" "$K3" "$K4"' EXIT

if want j1; then
  plant "$H" "$P1" "ws = ws + bitsOf(lg, rec[t]); count++;" "ws = ws + bitsOf(lg, rec[t - 1]); count++;" || exit 3
  join_run "$P1"; verdict j1 $? 1
fi
if want j2; then
  plant "$H" "$P2" "per[w] = ws / 128;" "per[w] = ws;" || exit 3
  join_run "$P2"; verdict j2 $? 1
fi
if want j3; then
  # the trainer's windows with window 0 moved to the end; the kernel's own per-window file of the cell
  W="$R/score_windows.u8"
  { tail -c +130 "$W"; head -c 129 "$W"; } > "$D/shifted.u8"
  [ "$(stat -c %s "$D/shifted.u8")" -eq "$(stat -c %s "$W")" ] || exit 3
  $SLOT $KJ read --tables $R/kd_m1_k32_P1_n1.s9.1500.tables --windows "$D/shifted.u8" --per $R/join/kd_m1_k32_P1_n1.s9.1500.kernel.f64 --score $SC --train $TR --train-sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4 > "$D/j3.out" 2>&1
  verdict_grep j3 $? "$D/j3.out" "is not the trainer's"
fi

if want k1; then
  plant "$H" "$K1" "const a0 = start + warm, a1 = a0 + nb;" "const a0 = start, a1 = a0 + nb;" || exit 3
  ks_plant k1 "$K1" bits_equal_time
fi
if want k2; then
  plant "$H" "$K2" "for (let r = 0; r < reps; r++) {" "for (let r = 0; r < reps - 1; r++) {" || exit 3
  ks_plant k2 "$K2" three
fi
if want k3; then
  plant "$H" "$K3" "median: v[(v.length - 1) >> 1]" "median: v.reduce((s, x) => s + x, 0) / v.length" || exit 3
  ks_plant k3 "$K3" median_range
fi
if want k4; then
  plant "$H" "$K4" "host_share: (sb.sec - ka) / sb.sec" "host_share: (sb.sec - ka) / ka" || exit 3
  ks_plant k4 "$K4" host_share
fi

PG="$HERE/page/kernel_speed.html"
if want p1; then
  plant "$PG" "$D/p1.html" "const WASM_SHA256 = 'e791058e986a1e0c" "const WASM_SHA256 = 'e791058e986a1e0d" || exit 3
  page_plant p1 "$D/p1.html" no_error
fi
if want p2; then
  plant "$PG" "$D/p2.html" "{ X.r_logits(); bits = bits + bitsOf(lg, text[i]); X.r_step(text[i]); }" "{ X.r_step(text[i]); X.r_logits(); bits = bits + bitsOf(lg, text[i]); }" || exit 3
  page_plant p2 "$D/p2.html" bits_equal_host
fi
if want p3; then
  plant "$PG" "$D/p3a.html" "<meta http-equiv=\"Content-Security-Policy\"" "<meta name=\"planted\"" || exit 3
  plant "$D/p3a.html" "$D/p3.html" "<h1>How fast" "<img src=\"http://127.0.0.1:9/planted.png\" alt=\"\"><h1>How fast" || exit 3
  page_plant p3 "$D/p3.html" no_request
fi
if want p4; then
  plant "$PG" "$D/p4.html" "{ X.r_logits(); const b = bitsOf(lg, u[i]); bits.push(b); sum = sum + b; X.r_step(u[i]); }" "{ X.r_step(u[i]); X.r_logits(); const b = bitsOf(lg, u[i]); bits.push(b); sum = sum + b; }" || exit 3
  page_plant p4 "$D/p4.html" typed_equal_host
fi
if want p5; then
  plant "$PG" "$D/p5.html" ".slice(0, 5)" ".slice(0, 4)" || exit 3
  page_plant p5 "$D/p5.html" five_next
fi
if want p6; then
  plant "$PG" "$D/p6.html" "for (let si = 0; si < 3; si++)" "for (let si = 0; si < 2; si++)" || exit 3
  page_plant p6 "$D/p6.html" rates
fi

echo "plants: $caught of $total caught"
[ "$caught" -eq "$total" ]
