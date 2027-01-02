#!/usr/bin/env bash
# Every check, every planted fault and every read of WHOLE_TURN_FORM.md, written to RUN.txt. Two at a time, a few minutes.
set -u
cd "$(dirname "$0")"
part=$(mktemp -d)
trap 'rm -rf "${part:?}"' EXIT
jobs_list='checks
checks path
checks late
checks weight
checks line
checks five
checks few
checks before
rest
grow
sea
meet
beside'
export part
n=0
while read -r args; do n=$((n + 1)); printf '%02d %s\n' "$n" "$args"; done <<< "$jobs_list" > "$part/list"
xargs -a "$part/list" -P 2 -I{} bash -c 'set -- {}; i=$1; shift; node rates.mjs "$@" > "$part/$i.txt" 2>&1'
{
  while read -r i args; do
    case "$args" in
      "checks ") ;;
      checks) echo "== the checks" ;;
      checks\ *) echo "== planted fault: ${args#checks }" ;;
      *) echo "== $args" ;;
    esac
    if [ "${args#checks }" != "$args" ]; then grep RED "$part/$i.txt" || echo "NOT CAUGHT"; else cat "$part/$i.txt"; fi
  done < "$part/list"
} > RUN.txt
grep -q 'NOT CAUGHT' RUN.txt && exit 1
sed -n 2,9p RUN.txt | grep -q '^all green' || exit 1
