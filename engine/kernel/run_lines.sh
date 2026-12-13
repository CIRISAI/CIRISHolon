#!/usr/bin/env bash
# Run a set of HAND-5 light lines (light_lines.mjs) on the batched device driver, one device job a line
# (gpu/gpu_job.sh: the GPU lock, 75 C, held awake), resumable: a line whose id already has an OK row in the results
# file is skipped; one checkpoint a line. I0:<field>:<plants> arguments are filled from the results file's I0 rows.
# Values are stored, not printed. usage: run_lines.sh <lines file> <results file> [--rules path]
set -euo pipefail
cd "$(dirname "$0")"
LINES="$1"; RES="$2"; shift 2
EXTRA=("$@")
touch "$RES"
bits_of() { # id -> "re_bits im_bits" of an OK row
  awk -F'\t' -v id="$1" '$1 == id && $2 ~ /^OK / { print $2 }' "$RES" | tail -1 | tr ' ' '\n' \
    | awk -F= '$1 == "re_bits" { r = $2 } $1 == "im_bits" { i = $2 } END { if (r != "") print r, i }'
}
while IFS=$'\t' read -r id argstr; do
  [ -z "$id" ] && continue
  if awk -F'\t' -v id="$id" '$1 == id && $2 ~ /^OK / { f = 1 } END { exit !f }' "$RES"; then continue; fi
  args=()
  for a in $argstr; do
    if [[ "$a" == I0:* ]]; then
      IFS=: read -r _ f p <<< "$a"
      b=$(bits_of "I0_f${f}_p${p}"); [ -z "$b" ] && b=$(bits_of "PW3_I0")
      [ -z "$b" ] && { echo "run_lines: $id needs I0 f$f p$p, not in $RES" >&2; exit 3; }
      args+=($b)
    else
      args+=("$a")
    fi
  done
  out=$(gpu/gpu_job.sh node hand5_gdrive.mjs "${args[@]}" "${EXTRA[@]}" 2>"$RES.$id.err" | grep -E '^(OK|CAPPED|KILLED)' || true)
  [ -z "$out" ] && out="FAILED $(tail -3 "$RES.$id.err" | tr '\n' ' ')"
  printf '%s\t%s\n' "$id" "$out" >> "$RES"
  [ -s "$RES.$id.err" ] || rm -f "$RES.$id.err"
  echo "run_lines: $id $(echo "$out" | cut -d' ' -f1) $(echo "$out" | tr ' ' '\n' | grep -E '^(evals|secs)=' | tr '\n' ' ')"
  case "$out" in KILLED*) echo "run_lines: the card reached 85 C; stopping" >&2; exit 85;; esac
done < "$LINES"
