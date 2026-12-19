#!/bin/bash
# Checks every row of quotes.tsv: the quoted words are found at that file and that line.
# file is "<full commit>:<path>" in the repository, an absolute path, or a path beside this script.
# usage: check_quotes.sh [repository]   (default /Users/macmini/CIRISHolon-wt/gantt-evidence)
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="${1:-/Users/macmini/CIRISHolon-wt/gantt-evidence}"
ok=0; bad=0
while IFS=$'\t' read -r rec quote file line; do
  [ "$rec" = record ] && continue
  case "$file" in
    /*) text="$(sed -n "${line}p" "$file")" ;;
    *:*) text="$(git -C "$REPO" show "$file" | sed -n "${line}p")" ;;
    *) text="$(sed -n "${line}p" "$HERE/$file")" ;;
  esac
  case "$text" in *"$quote"*) ok=$((ok+1)) ;; *) bad=$((bad+1)); echo "NOT FOUND: $rec $file:$line: $quote" ;; esac
done < "$HERE/quotes.tsv"
echo "quotes found: $ok of $((ok+bad))"
[ "$bad" = 0 ]
