#!/usr/bin/env bash
# SPEC_WC amendment 3, WB5 (full) (SPEC_WC_AMEND3.md section 3), in its order, after stage a3 has run:
#  (i)   every earlier *.sha256 file of engine/kernel/ is byte-identical to its blob at b3e62c57;
#  (ii)  every file each of them names, as it stands on disk, has that sha256 (the line WB-P8c turns red);
#  (iii) every earlier pin file then regenerates byte-identical (the referee's pin writers, stages a1 and a2 included);
#  (iv)  gatewcb.mjs, kernel.wasm, every src/*.wat, wc.cu and wc.ptx are byte-identical to their blobs at b3e62c57;
#  (v)   gatewcb.mjs writes the same gate lines (WB0, WB1, WB2host, WB5) and the same per-section byte comparisons as at b3e62c57
#        (wb5full_gatewcb.ref: those lines of the run of 2026-12-08 00:44 on these bytes, the timing taken out).
# With --p8c, WB-P8c first: pinwc --stage a3 --plant 38 writes the full pins into pinswcb.json; caught when (ii) is red. The
# regeneration in (iii) writes pinswcb.json back, and the file is restored from git after.
# usage: CARGO_TARGET_DIR=<dir> wb5full.sh [--p8c]
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EX="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR}/release/examples"
BASE=b3e62c57
cd "$HERE"
fail_i=0; fail_ii=0; fail_iii=0; fail_iv=0; fail_v=0

if [ "${1:-}" = "--p8c" ]; then
  echo "== WB-P8c: stage a3 with plant 38 writes its pins into pinswcb.json"
  "$EX/pinwc" --stage a3 --plant 38 2>&1 | tail -1
fi

echo "== (i) every earlier *.sha256 against its blob at $BASE"
SHAS=$(git ls-tree --name-only "$BASE" -- . | grep 'sha256$')
for f in $SHAS; do
  if ! git show "$BASE:engine/kernel/$f" | cmp -s - "$f"; then echo "  $f differs from its blob"; fail_i=1; fi
done
n=$(echo "$SHAS" | wc -w)
echo "  $n files; $([ $fail_i = 0 ] && echo 'every one byte-identical' || echo 'NOT all byte-identical')"

echo "== (ii) every file they name, on disk, against its line"
lines=0
for f in $SHAS; do
  while read -r sum file; do
    lines=$((lines + 1))
    got=$(sha256sum "$file" | cut -d' ' -f1)
    if [ "$got" != "$sum" ]; then echo "  $f: $file $got recorded $sum"; fail_ii=1; fi
  done < "$f"
done
echo "  $lines lines; $([ $fail_ii = 0 ] && echo 'every file has its sha256' || echo 'NOT every file has its sha256')"

echo "== (iii) every earlier pin file regenerated"
for p in pin pin2 pin3 pin3n pin3p pin4 pin1r pinl1 pinwc; do
  "$EX/$p" > "build/wb5full_$p.log" 2>&1 || { echo "  $p: rc $?"; fail_iii=1; }
done
"$EX/pinwc" --stage a1 > build/wb5full_a1.log 2>&1 || { echo "  pinwc a1: rc $?"; fail_iii=1; }
"$EX/pinwc" --stage a2 > build/wb5full_a2.log 2>&1 || { echo "  pinwc a2: rc $?"; fail_iii=1; }
changed=$(git status --porcelain -- pins.json pins2.json pins3.json pins3n.json pins3p.json pins4.json pins1r.json pinsl1.json pinswc.json \
  pinswca.json wca_rows.json pinswcb.json bmats_a2.json src/91_table2.wat src/61_table3.wat src/96_table3n.wat src/62_table3p.wat \
  src/98_table4.wat src/a1_table1r.wat src/b1_table_l1.wat src/c1_table_wc.wat)
if [ -n "$changed" ]; then echo "  CHANGED after regeneration:"; echo "$changed" | sed 's/^/    /'; fail_iii=1; else echo "  every earlier pins*.json, wca_rows.json, bmats_a2.json and generated table byte-identical (git status clean)"; fi

echo "== (iv) the kernel, the lane's source and PTX, and gatewcb.mjs against their blobs at $BASE"
cnt=0
for f in gatewcb.mjs kernel.wasm src/*.wat ../crates/holon-gpu/kernels/wc.cu ../crates/holon-gpu/kernels/wc.ptx; do
  cnt=$((cnt + 1))
  rel=$(realpath --relative-to="$(git rev-parse --show-toplevel)" "$f")
  if ! git show "$BASE:$rel" | cmp -s - "$f"; then echo "  $rel differs from its blob"; fail_iv=1; fi
done
echo "  $cnt files; $([ $fail_iv = 0 ] && echo 'every one byte-identical' || echo 'NOT all byte-identical')"

echo "== (v) gatewcb.mjs's lines against the record"
node gatewcb.mjs > build/wb5full_gatewcb.log 2>&1
got=$(grep -E "^(WB0|WB1|WB2host|WB5):|^WC amendment 2 kernel" build/wb5full_gatewcb.log | sed -E 's/ \([0-9.]+ s\)//')
if [ "$got" = "$(cat wb5full_gatewcb.ref)" ]; then echo "  the same $(echo "$got" | wc -l) lines as at $BASE"; else echo "  DIFFERENT:"; diff <(echo "$got") wb5full_gatewcb.ref | head -10 | sed 's/^/    /'; fail_v=1; fi

if [ "${1:-}" = "--p8c" ]; then
  git checkout -q -- pinswcb.json
  echo "WB-P8c: named WB5 (full) (ii); $([ $fail_ii = 1 ] && echo 'RED (caught)' || echo 'NOT CAUGHT'); pinswcb.json restored from git"
fi
v() { [ "$1" = 0 ] && echo true || echo false; }
echo "{\"WB5full_i\":$(v $fail_i),\"WB5full_ii\":$(v $fail_ii),\"WB5full_iii\":$(v $fail_iii),\"WB5full_iv\":$(v $fail_iv),\"WB5full_v\":$(v $fail_v)}"
bad=$((fail_i | fail_ii | fail_iii | fail_iv | fail_v))
echo "WB5 (full): $([ $bad = 0 ] && echo PASS || echo FAIL)"
exit $bad
