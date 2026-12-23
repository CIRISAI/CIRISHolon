#!/usr/bin/env bash
# The kernel's stakes as frozen files (standard/HSL-DRAFT.md section 4.5: a stake statement names "the stake's
# file as frozen, and its digest"). A kernel stake is committed alone as the last section of engine/SCAFFOLD.md,
# and an amendment as the last section of engine/kernel/SPEC_S5.md; both files grow, so neither holds a stake's
# bytes alone. Each row of FROZEN.tsv names a file of this folder, a commit, a source file and the first words of
# a heading line: the file is the source as that commit holds it, from the first line that begins with those
# words to its end, byte for byte.
#   usage: check.sh           compare every file with its commit's text; exit 1 if one differs or a commit is absent
#          check.sh --write   write the files again from the commits
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"
write=0; [ "${1:-}" = "--write" ] && write=1
n=0; bad=0
while IFS=$'\t' read -r file commit src head; do
  [ -n "$file" ] || continue
  n=$((n + 1))
  if ! git cat-file -e "$commit^{commit}" 2>/dev/null; then echo "MISSING $file: commit $commit is not in this clone"; bad=$((bad + 1)); continue; fi
  tmp="$(mktemp)"
  git show "$commit:$src" | awk -v h="$head" 'on || index($0, h) == 1 { on = 1; print }' > "$tmp"
  if [ ! -s "$tmp" ]; then echo "EMPTY   $file: no line of $src at $commit begins with '$head'"; bad=$((bad + 1)); rm -f "$tmp"; continue; fi
  if [ "$write" = 1 ]; then cp "$tmp" "$file"; echo "wrote   $file ($(wc -c < "$file" | tr -d ' ') bytes, sha256 $(sha256sum "$file" | cut -c1-64))"
  elif cmp -s "$tmp" "$file"; then echo "equal   $file $(sha256sum "$file" | cut -c1-64) = $src at $commit from '$head'"
  else echo "DIFFERS $file: not $src at $commit from '$head'"; bad=$((bad + 1)); fi
  rm -f "$tmp"
done < FROZEN.tsv
echo "stakes: $((n - bad)) of $n frozen files equal their commits' text"
[ "$bad" -eq 0 ]
