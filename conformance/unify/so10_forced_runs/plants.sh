#!/bin/bash
# SO10-FORCED-1, gate G3: the definition plants PD1 to PD6 (the stake, section 7). Written at the run,
# 2026-12-19. Usage (from the repository root), after G1-local is green:
#   SCRATCH=<dir> bash conformance/unify/so10_forced_runs/plants.sh [PD1 ... PD6]
# Each plant is lean/CIRISHolon/SO10Forced.lean with ONE definition mutated by sed on a scratch copy,
# elaborated with `lake env lean`. A plant is convicted when the mutated file elaborates with 1 error
# or more in a named theorem (the "must break" column); it fails (convicts nothing) at 0 errors.
# Every declaration that carries an error is listed, and each must-break theorem is marked.
# One Lean process at a time; nice -n 19.
# Amendment 1 (conformance/unify/SO10_FORCED_AMEND1.md): a must-break theorem BROKE by (a) an error
# positioned in it, (b) `sorryAx` in its axioms after elaboration (probe lines `#print axioms` appended
# after the file's last line), or (c) when the elaboration stops with an unpositioned error, a truncation
# test: the file up to the line before the theorem's block elaborates with exit 0 and 0 errors and the
# file through the theorem's last line does not. Otherwise "held", or "not reached" when (c1) is unclean.
set -u
: "${SCRATCH:?set SCRATCH to a scratch folder}"
ROOT=$(git rev-parse --show-toplevel)
export PATH="$HOME/.elan/bin:$PATH"
SRC="$ROOT/lean/CIRISHolon/SO10Forced.lean"
cd "$ROOT/lean"
LP=$(lake env printenv LEAN_PATH 2>/dev/null)
plants=${*:-PD1 PD2 PD3 PD4 PD5 PD6}

# name, sed program (restricted to the defining line), the line it must change, must-break theorems
spec() {
  case "$1" in
    PD1) LINE='^  6 \* (s.2.2.2.toNat : ℤ) + 2 \* ((s.1.toNat + s.2.1.toNat + s.2.2.1.toNat : ℕ) : ℤ) - 6$'
         SED='s/ - 6$/ - 4/'; MUST="SO10ForcedOwed.readQ6_is_code_charge SO10ForcedOwed.map96_per_state_axis_orders SO10ForcedOwed.orbit_six_of_96" ;;
    PD2) LINE='^  decide (Allowed (p.1, p.2.1, p.2.2.1, p.2.2.2, true))$'
         SED='s/decide (Allowed (p.1, p.2.1, p.2.2.1, p.2.2.2, true))/p.1/'; MUST="SO10ForcedOwed.parityBit_eq_forcedBit SO10ForcedOwed.ident_in_parity_class SO10ForcedOwed.charge_level_parity" ;;
    PD3) LINE='xor s.2.2.2 x.2.2)$'
         SED='s/xor s.2.2.2 x.2.2)$/xor s.1 x.2.2)/'; MUST="SO10ForcedOwed.identPrefix_injective" ;;
    PD4) LINE='^def isChiral (a : Acc) : Bool := a.cen != a.neg$'
         SED='s/:= a.cen != a.neg$/:= true/'; MUST="SO10ForcedDraft.count_af_chiral SO10ForcedOwed.lone_word_not_afc" ;;
    PD5) LINE='^def plant2 : Multiset (ℤ × ℤ) := qnList (fA.set 1 true)$'
         SED='s/qnList (fA.set 1 true)$/qnList (fA.set 1 false)/'; MUST="SO10ForcedOwed.plant2_no_afc" ;;
    PD6) LINE='a 3 \* sg w.2.2.2.1 + a 4 \* sg w.2.2.2.2$'
         SED='s/+ a 4 \* sg w.2.2.2.2$/+ - a 4 * sg w.2.2.2.2/'; MUST="SO10ForcedOwed.hyper12_is_weight" ;;
    *) echo "unknown plant $1"; exit 2 ;;
  esac
}

# the declaration enclosing a line of a file: the last `theorem|def|abbrev|instance|structure` at or above it
decl_at() { awk -v L="$2" 'NR<=L && /^(theorem|def|abbrev|instance|structure|lemma) / {split($0,a," "); n=a[2]} NR==L {print n; exit}' "$1"; }

echo "# $(date '+%Y-%m-%d %H:%M:%S %z') plants.sh $plants; frozen file sha256 $(shasum -a 256 "$SRC" | cut -d' ' -f1); $(lean --version)"
conv=0; fail=0
for p in $plants; do
  spec "$p"
  d="${SCRATCH:?}/plants/$p"; rm -rf "$d"; mkdir -p "$d"
  f="$d/SO10Forced.lean"
  hits=$(grep -c -- "$LINE" "$SRC")
  # apply the sed program only on the lines matching LINE
  sed "/$LINE/ $SED" "$SRC" > "$f"
  nd=$(diff "$SRC" "$f" | grep -c '^>')
  echo "## $p: defining line matched $hits time(s); lines changed $nd"
  diff "$SRC" "$f" | sed 's/^/##   /'
  if [ "$hits" != 1 ] || [ "$nd" != 1 ]; then echo "## $p: MUTATION NOT PLACED EXACTLY ONCE: plant not run"; fail=$((fail + 1)); continue; fi
  [ "${DRY:-0}" = 1 ] && continue
  for m in $MUST; do echo "#print axioms CIRISHolon.$m" >> "$f"; done
  echo "##   probe lines appended (amendment 1 (b)): $(echo $MUST | wc -w | tr -d ' ')"
  while pgrep -x lean >/dev/null; do sleep 15; done
  t0=$(date +%s)
  msgs=$(env LEAN_PATH="$LP" nice -n 19 lean "$f" 2>&1); rc=$?
  t1=$(date +%s)
  errs=$(echo "$msgs" | grep -E "^$f:[0-9]+:[0-9]+: error" )
  nerr=$(echo "$errs" | grep -c ": error")
  # an unpositioned error: a line outside every positioned message that names an error, a timeout or a panic
  UNPOS='error|timeout|missing context|PANIC|[Ss]tack overflow|out of memory'
  unpos=$(echo "$msgs" | grep -v -E "^$f:[0-9]+:[0-9]+: |depends on axioms" | grep -c -E "$UNPOS")
  echo "## $p: exit $rc, wall $((t1 - t0)) s, positioned errors $nerr, unpositioned message lines $unpos"
  [ "$unpos" -gt 0 ] && echo "$msgs" | grep -v -E "^$f:[0-9]+:[0-9]+: |depends on axioms" | grep -E "$UNPOS" | sed 's/^/##   unpositioned: /' | cut -c1-200
  broke=""
  while IFS= read -r e; do
    [ -z "$e" ] && continue
    ln=$(echo "$e" | sed -E "s|^$f:([0-9]+):.*|\1|")
    nm=$(decl_at "$f" "$ln")
    echo "##   error at line $ln in $nm: $(echo "$e" | sed -E "s|^$f:[0-9]+:[0-9]+: error: ||" | cut -c1-120)"
    broke="$broke $nm"
  done <<< "$errs"
  named=0
  for m in $MUST; do
    short=${m##*.}
    ax=$(echo "$msgs" | grep "^'CIRISHolon.$m' depends on axioms")
    if echo " $broke " | grep -q " $short "; then echo "##   must break $m: BROKE (a) error in it"; named=$((named + 1))
    elif echo "$ax" | grep -q sorryAx; then echo "##   must break $m: BROKE (b) $ax"; named=$((named + 1))
    elif [ -n "$ax" ]; then echo "##   must break $m: held ($ax)"
    elif [ "$rc" != 0 ] && [ "$unpos" -gt 0 ]; then
      tl=$(grep -n "^theorem $short " "$f" | head -1 | cut -d: -f1)
      bs=$tl; while [ "$bs" -gt 1 ] && [ -n "$(sed -n "$((bs - 1))p" "$f")" ]; do bs=$((bs - 1)); done
      be=$tl; n=$(wc -l < "$f"); while [ "$be" -lt "$n" ] && [ -n "$(sed -n "$((be + 1))p" "$f")" ]; do be=$((be + 1)); done
      head -n $((bs - 1)) "$f" > "$d/c1.lean"; head -n "$be" "$f" > "$d/c2.lean"
      while pgrep -x lean >/dev/null; do sleep 15; done
      m1=$(env LEAN_PATH="$LP" nice -n 19 lean "$d/c1.lean" 2>&1); r1=$?; e1=$(echo "$m1" | grep -c ": error")
      while pgrep -x lean >/dev/null; do sleep 15; done
      m2=$(env LEAN_PATH="$LP" nice -n 19 lean "$d/c2.lean" 2>&1); r2=$?; e2=$(echo "$m2" | grep -c ": error")
      u2=$(echo "$m2" | grep -v -E "^$d/c2.lean:[0-9]+:[0-9]+: |depends on axioms" | grep -c -E "$UNPOS")
      echo "##   truncation (c) for $m: block lines $bs-$be; c1 (lines 1-$((bs - 1))) exit $r1 errors $e1; c2 (lines 1-$be) exit $r2 errors $e2 unpositioned $u2"
      if [ "$r1" = 0 ] && [ "$e1" = 0 ] && { [ "$r2" != 0 ] || [ "$e2" != 0 ]; }; then echo "##   must break $m: BROKE (c) the stop is in it"; named=$((named + 1))
      elif [ "$r1" != 0 ] || [ "$e1" != 0 ]; then echo "##   must break $m: not reached (c1 unclean)"
      else echo "##   must break $m: held (c2 clean)"; fi
    else echo "##   must break $m: held (no error, no sorryAx line)"; fi
  done
  if [ "$named" -ge 1 ]; then echo "$p: CONVICTED ($nerr positioned errors; $named of $(echo $MUST | wc -w | tr -d ' ') must-break theorems broke)"; conv=$((conv + 1))
  else echo "$p: NOT CONVICTED ($nerr positioned errors; exit $rc; no must-break theorem broke)"; fail=$((fail + 1)); fi
done
echo "# convicted $conv, not convicted or not run $fail"
if [ "$fail" = 0 ]; then echo "G3: GREEN (every plant convicted)"; else echo "G3: RED"; fi
