#!/bin/bash
# plants_join.sh: a planted fault for each test of the join (REASON.md part 6.3, rows KD and KS). Each plant copies one
# file with one exact text replaced (found exactly once), runs the test it is planted against on the copy, inside the
# slot once for each plant, and is caught when that test exits non-zero.
#
#   bash plants_join.sh <scratch dir>
#
# kjoin (KD's bar by the kernel's calls, on the 1,500-step mode-1 tables):
#   j1  the host scores byte t - 1 in place of byte t           -> kernel and twin differ past the bound
#   j2  the host writes a window's sum, not its sum over 128    -> kernel and twin differ past the bound
# ks_test.mjs:
#   k1  ks reads its readings from --start, not after the bytes thrown away -> bits differ from time's
# page_test.mjs (Playwright's Chromium):
#   p1  the page's digest of the module off by one hex digit    -> the page refuses the module
#   p2  the page's pass over the text steps each byte before it reads the logits -> bits differ from the host's
#   p3  the page's Content-Security-Policy removed and an image from another host added -> a request leaves the page
set -u
D="${1:?scratch dir}"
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
verdict() { # name exit
  total=$((total + 1))
  if [ "$2" -ne 0 ]; then caught=$((caught + 1)); echo "plant $1: caught (exit $2)"; else echo "plant $1: NOT caught"; fi
}
join_run() { # host copy
  $SLOT bash -c "node '$1' score --protocol arm --tables $R/kd_m1_k32_P1_n1.s9.1500.tables --windows $R/score_windows.u8 --per '$D/per.f64' > /dev/null && $KJ read --tables $R/kd_m1_k32_P1_n1.s9.1500.tables --windows $R/score_windows.u8 --per '$D/per.f64' --score $SC --train $TR --train-sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4"
}

# the host's copies sit beside the real one so that its default --wasm (../kernel_rsn.wasm) is the module
H="$HERE/host_rsn.mjs"
P1="$HERE/.plant_host_j1.mjs"; P2="$HERE/.plant_host_j2.mjs"; P3="$HERE/.plant_host_k1.mjs"
trap 'rm -f "$P1" "$P2" "$P3"' EXIT

plant "$H" "$P1" "ws = ws + bitsOf(lg, rec[t]); count++;" "ws = ws + bitsOf(lg, rec[t - 1]); count++;" || exit 3
join_run "$P1"; verdict j1 $?
plant "$H" "$P2" "per[w] = ws / 128;" "per[w] = ws;" || exit 3
join_run "$P2"; verdict j2 $?

plant "$H" "$P3" "const a0 = start + warm, a1 = a0 + nb;" "const a0 = start, a1 = a0 + nb;" || exit 3
$SLOT node "$HERE/ks_test.mjs" --host "$P3"; verdict k1 $?

PG="$HERE/page/kernel_speed.html"
plant "$PG" "$D/p1.html" "const WASM_SHA256 = 'e791058e986a1e0c" "const WASM_SHA256 = 'e791058e986a1e0d" || exit 3
$SLOT node "$HERE/page/page_test.mjs" --html "$D/p1.html"; verdict p1 $?
plant "$PG" "$D/p2.html" "{ X.r_logits(); bits = bits + bitsOf(lg, text[i]); X.r_step(text[i]); }" "{ X.r_step(text[i]); X.r_logits(); bits = bits + bitsOf(lg, text[i]); }" || exit 3
$SLOT node "$HERE/page/page_test.mjs" --html "$D/p2.html"; verdict p2 $?
plant "$PG" "$D/p3a.html" "<meta http-equiv=\"Content-Security-Policy\"" "<meta name=\"planted\"" || exit 3
plant "$D/p3a.html" "$D/p3.html" "<h1>How fast" "<img src=\"http://127.0.0.1:9/planted.png\" alt=\"\"><h1>How fast" || exit 3
$SLOT node "$HERE/page/page_test.mjs" --html "$D/p3.html"; verdict p3 $?

echo "plants: $caught of $total caught"
[ "$caught" -eq "$total" ]
