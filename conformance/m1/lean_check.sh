#!/usr/bin/env bash
# M1 Part 3: every Lean name papers/CLAIMS.tsv cites for papers I, II, III: declared where, in the root's import
# closure, built here, and its axioms. Run from anywhere; needs lake on PATH (Lean 4.14.0, the pinned Mathlib).
#   conformance/m1/lean_check.sh <out-dir>
# Writes <out-dir>/names.tsv (name, module, file:line, in closure), <out-dir>/build.log (lake build of the cited
# modules, one call) and <out-dir>/axioms.log (#check and #print axioms of every name, one lake env lean call).
set -u
here="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$here/../.." && pwd)"
OUT="${1:?out dir}"; mkdir -p "$OUT"
cd "$R/lean"
# names cited by the ledger rows of I, II, III
awk -F'\t' '$2 ~ /^papers\/(I|II|III)\.md/ && $6 ~ /\./ && $6 !~ /\.md$/ {print $6}' "$R/papers/CLAIMS.tsv" \
  | tr ',' '\n' | sed 's/^ *//;s/ *$//' | sort -u > "$OUT/names.txt"
# the root's import closure, by text
closure() {
  local todo="CIRISHolon" seen=" "
  while [ -n "$todo" ]; do
    set -- $todo; m="$1"; shift; todo="$*"
    case "$seen" in *" $m "*) continue;; esac
    seen="$seen$m "
    f="$(echo "$m" | tr . /).lean"; [ -f "$f" ] || continue
    for i in $(sed -n 's/^import \(CIRISHolon[A-Za-z0-9_.]*\).*/\1/p' "$f"); do todo="$todo $i"; done
  done
  echo "$seen" | tr ' ' '\n' | grep -v '^$' | sort
}
closure > "$OUT/closure.txt"
printf 'name\tmodule\tdeclared_at\tin_root_closure\n' > "$OUT/names.tsv"
mods=""
while read -r n; do
  mod="CIRISHolon.${n%%.*}"; short="${n#*.}"; f="CIRISHolon/${n%%.*}.lean"
  at=$(grep -n -E "^(private )?(theorem|lemma|def|abbrev|noncomputable def) ${short}( |$)" "$f" 2>/dev/null | head -1 | cut -d: -f1)
  inc=$(grep -qx "$mod" "$OUT/closure.txt" && echo yes || echo no)
  printf '%s\t%s\t%s\t%s\n' "$n" "$mod" "${at:+lean/$f:$at}" "$inc" >> "$OUT/names.tsv"
  mods="$mods $mod"
done < "$OUT/names.txt"
mods=$(echo $mods | tr ' ' '\n' | sort -u | tr '\n' ' ')
{ date; echo "nice -n 19 lake build $mods"; LEAN_NUM_THREADS=4 nice -n 19 lake build $mods 2>&1 | grep -v "manifest out of date"; echo "exit ${PIPESTATUS[0]}"; date; } > "$OUT/build.log"
{
  for m in $mods; do echo "import $m"; done
  while read -r n; do echo "#check @CIRISHolon.$n"; echo "#print axioms CIRISHolon.$n"; done < "$OUT/names.txt"
} > "$OUT/M1Check.lean"
{ date; nice -n 19 lake env lean "$OUT/M1Check.lean" 2>&1; echo "exit $?"; date; } > "$OUT/axioms.log"
tail -3 "$OUT/build.log"; grep -c "depends on axioms" "$OUT/axioms.log"; grep -i -E "sorry|error|unknown" "$OUT/axioms.log" | head
