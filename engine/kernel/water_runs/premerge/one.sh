#!/bin/bash
# one test program or one block of the gate script: one.sh t:NAME | b:NAME     (P, W and cargo's folder come from all.sh)
[ -n "${OWN_SESSION:-}" ] || { export OWN_SESSION=1; exec setsid -w bash "$0" "$@"; }
cd "${W:?}/engine" || exit 1; k=${1%%:*}; n=${1#*:}; t=$SECONDS; export CI_AFFECTED="holon-kernel-ref"
if [ "$k" = t ]; then
  if [ "$n" = lib ]; then a="--lib"; else a="--test $n"; fi
  cargo test --release -p holon-kernel-ref $a > "$P/t/$n.log" 2>&1; e=$?
  echo "$e $n $((SECONDS-t)) s: $(grep -E '^test result' "$P/t/$n.log" | tr '\n' ' ' | cut -c1-70)" >> "$P/tests.log"
else
  bash "$P/b/$n.sh" > "$P/t/b_$n.log" 2>&1; e=$?
  echo "exit $e, $n, $((SECONDS-t)) s $(cut -c1-170 "$P/t/b_$n.log" | tail -n 1)" >> "$P/blocks.log"
fi
