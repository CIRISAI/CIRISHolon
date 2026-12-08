#!/usr/bin/env bash
# Builds the unified PDF: the introduction, then papers 0 to 8 in the order of the floors.
# The introduction's page column is computed from the papers' own PDFs. Run from anywhere.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; papers="$(dirname "$here")"
order=(0 1 2 3 5 6 7 4 8)
declare -A pdf
for n in "${order[@]}"; do
  f=("$papers/$n"/*.pdf); [ -f "${f[0]}" ] || { echo "no PDF for paper $n" >&2; exit 1; }
  pdf[$n]="${f[0]}"
done
title8="$(sed -n 's/^\\title{\(.*\)}$/\1/p' "$papers"/8/*.tex | head -1 | sed 's/\\\\ */ /g')"
[ -n "$title8" ] || { echo "no title for paper 8" >&2; exit 1; }
cd "$here"
write_pages() { # $1 = pages of the introduction
  local at=$(( $1 + 1 )) n
  { echo '\newcommand{\pg}[1]{\csname pg@#1\endcsname}'
    printf '\\newcommand{\\papereight}{%s}\n' "$title8"
    for n in "${order[@]}"; do
      printf '\\expandafter\\def\\csname pg@%s\\endcsname{%s}\n' "$n" "$at"
      at=$(( at + $(pdfinfo "${pdf[$n]}" | awk '/^Pages:/{print $2}') ))
    done; } > pages.tex
}
intro_pages=3
for pass in 1 2 3; do
  write_pages "$intro_pages"
  pdflatex -interaction=nonstopmode -halt-on-error intro.tex > intro.build.log
  now=$(pdfinfo intro.pdf | awk '/^Pages:/{print $2}')
  [ "$now" = "$intro_pages" ] && break
  intro_pages=$now
done
args=(intro.pdf); for n in "${order[@]}"; do args+=("${pdf[$n]}"); done
pdfunite "${args[@]}" tower.pdf
rm -f intro.aux intro.log intro.build.log intro.pdf
echo "tower.pdf: $(pdfinfo tower.pdf | awk '/^Pages:/{print $2}') pages, introduction $intro_pages"
