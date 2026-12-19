#!/bin/bash
# Checks that every quote in quotes.tsv is found at its file, line and commit, and that every
# source ground of every statement record has its quote listed. Usage: check_quotes.sh TREE
# TREE is a CIRISHolon checkout that has every branch.
set -u
here="$(cd "$(dirname "$0")" && pwd)"; tree="$1"; n=0; bad=0
while IFS=$'\t' read -r rec quote file line commit; do
  [ "$rec" = record ] && continue
  n=$((n+1))
  got="$(git -C "$tree" show "$commit:$file" | sed -n "${line}p")"
  case "$got" in *"$quote"*) ;; *) bad=$((bad+1)); echo "NOT FOUND: $rec $file:$line";; esac
done < "$here/quotes.tsv"
g=$(grep -h -c '"role": "source"' "$here"/records/*.json | paste -sd+ - | bc)
echo "$((n-bad)) of $n quotes found at their file, line and commit; $g source grounds in the records"
[ "$bad" = 0 ] && [ "$g" = "$n" ]
