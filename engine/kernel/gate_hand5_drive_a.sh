#!/usr/bin/env bash
# Gate G-DWa of SPEC_HAND5_DRIVE.md section 2: at lam = 0, q = 0.1 on axis 0, tol = 3e-5, the scalar field and the link
# A_1 (field 2, I0 at 7.5e-6, ID at 2.25e-5) against the sum of HAND-1's stage-1 lines on list 0 and list 1; plant P-DWa
# (SPEC_HAND5_DRIVE_AMEND1), the scalar line at q = 0.05 against the sums at q = 0.1. Prints the differences and the bar, no value. usage: gate_hand5_drive_a.sh [threads]
set -euo pipefail
cd "$(dirname "$0")"
T="${1:-8}"
R=../../conformance/unify/hand1_runs
bits() { tr ' ' '\n' | grep "^$1=" | head -1 | cut -d= -f2; }
ref() { # field -> "re_bits0 im_bits0 re_bits1 im_bits1"
  local a b
  a=$(grep "^OK list=0 field=$1 axis=0 q=0.1 tol=3.000000e-5 " "$R/stage1_d2_list0_trans.txt")
  b=$(grep "^OK list=1 field=$1 axis=0 q=0.1 tol=3.000000e-5 " "$R/stage1_d2_list1_trans.txt")
  echo "$(echo "$a" | bits re_bits) $(echo "$a" | bits im_bits) $(echo "$b" | bits re_bits) $(echo "$b" | bits im_bits)"
}
BAR=9e-5
s=$(node hand5_drive.mjs 0 0 0 0.1 3e-5 0 "$T" | grep '^OK')
i0=$(node hand5_drive.mjs 0 2 0 0.1 7.5e-6 0 "$T" --i0 | grep '^OK')
l=$(node hand5_drive.mjs 0 2 0 0.1 2.25e-5 0 "$T" --i0 "$(echo "$i0" | bits re_bits)" "$(echo "$i0" | bits im_bits)" | grep '^OK')
p=$(node hand5_drive.mjs 0 0 0 0.05 7.5e-6 0 "$T" | grep '^OK')
for x in "$s" "$i0" "$l" "$p"; do echo "$x" | tr ' ' '\n' | grep -v '_bits=\|^re=\|^im=' | tr '\n' ' '; echo; done
node -e '
  const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
  const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
  const a = process.argv.slice(1);
  const bar = Number(a[0]);
  const chk = (label, re, im, r0, i0, r1, i1, want) => {
    const d = Math.max(Math.abs(F(re) - (F(r0) + F(r1))), Math.abs(F(im) - (F(i0) + F(i1))));
    const ok = want === "within" ? d <= bar : d > 10 * bar;
    console.log(`${label}: |E2(four-band, lam = 0) - (E2(list 0) + E2(list 1))| = ${d.toExponential(3)} against ${want === "within" ? bar : 10 * bar} (${want}): ${ok ? "ok" : "RED"}`);
    return ok;
  };
  let ok = chk("G-DWa scalar", a[1], a[2], a[3], a[4], a[5], a[6], "within");
  ok = chk("G-DWa link A_1", a[7], a[8], a[9], a[10], a[11], a[12], "within") && ok;
  const pc = chk("P-DWa (scalar at q = 0.05)", a[13], a[14], a[3], a[4], a[5], a[6], "beyond");
  console.log(pc ? "P-DWa: CAUGHT" : "P-DWa: NOT CAUGHT");
  console.log(ok && pc ? "GATE G-DWa PASS" : "GATE G-DWa FAIL");
  process.exit(ok && pc ? 0 : 1);
' "$BAR" "$(echo "$s" | bits re_bits)" "$(echo "$s" | bits im_bits)" $(ref 0) \
  "$(echo "$l" | bits re_bits)" "$(echo "$l" | bits im_bits)" $(ref 2) \
  "$(echo "$p" | bits re_bits)" "$(echo "$p" | bits im_bits)"
