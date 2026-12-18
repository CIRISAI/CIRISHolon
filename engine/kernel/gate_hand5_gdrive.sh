#!/usr/bin/env bash
# Gate G-DWg of SPEC_HAND5_DRIVE_AMEND3.md section 2 with amendment 5: the batched device driver against the CPU driver,
# bit for bit on every bit pattern and count of G-DW's four cases at lam = 0.3 and on the digest of the accepted boxes
# (--box-digest); the CPU driver's line with the digest equal to its line without it (the field set aside); plants
# P-DWg (every box's eight-sum reversed) and P-DWr (every rule's sum reversed on the device), each of which must turn
# the gate red. Prints match or differ, no value. The CPU lines go through the scheduler; each device line is one job
# under the GPU lock (gpu/gpu_job.sh). With --cpu-only it takes the CPU lines and the digest check and stops.
# usage: gate_hand5_gdrive.sh [cpu_threads] [outdir] [--cpu-only]
set -euo pipefail
cd "$(dirname "$0")"
T="${1:-2}"
OUT="${2:-build/gdwg}"
CPU_ONLY=0; [ "${3:-}" = "--cpu-only" ] && CPU_ONLY=1
mkdir -p "$OUT"
strip() { tr ' ' '\n' | grep -v '^threads=\|^secs=' | tr '\n' ' '; }
nodig() { tr ' ' '\n' | grep -v '^threads=\|^secs=\|^box_digest=' | tr '\n' ' '; }
field_of() { tr ' ' '\n' | grep "^$1=" | head -1 | cut -d= -f2; }
cpu() { # tag args...
  local tag="$1"; shift
  [ -s "$OUT/cpu_$tag.txt" ] || ~/.local/bin/grace-sched run --owner holon --kind "G-DWg cpu $tag" --peak 0.25 --priority low \
    --wait 86400 --timeout 14400 -- nice -n 19 node hand5_drive.mjs "$@" | grep -E '^(OK|CAPPED)' > "$OUT/cpu_$tag.txt"
  cat "$OUT/cpu_$tag.txt"
}
dev() { # tag args...
  local tag="$1"; shift
  # slice by slice (the driver takes the GPU lock at 75 C for each slice of at most 25 device seconds), held awake;
  # RULES selects the device server (default the translated point's; the register layout's in gpu/build_h5reg)
  [ -s "$OUT/dev_$tag.txt" ] || systemd-inhibit --what=sleep:idle --why="HAND-5 G-DWg" nice -n 19 node hand5_gdrive.mjs "$@" \
    --slice 25 --rules "${RULES:-gpu/build_h5/hand5_rules}" | grep -E '^(OK|CAPPED|KILLED)' > "$OUT/dev_$tag.txt"
  cat "$OUT/dev_$tag.txt"
}
fail=0
cmp() { # name cpu_line dev_line
  if [ -n "$2" ] && [ "$(echo "$2" | strip)" = "$(echo "$3" | strip)" ] && echo "$2" | grep -q '^OK'; then
    echo "G-DWg ($1): match (CPU driver, batched device driver; every bit pattern, count and the box digest)"
  else
    echo "G-DWg ($1): DIFFER"; fail=1
  fi
}
# the CPU lines with the digest
c1=$(cpu di 0.3 2 0 0.4 1e-4 0 "$T" --i0 --box-digest)
I0RE=$(echo "$c1" | field_of re_bits); I0IM=$(echo "$c1" | field_of im_bits)
c2=$(cpu dii 0.3 0 0 0.4 4.8e-4 0 "$T" --box-digest)
c3=$(cpu diii 0.3 2 0 0.4 3.6e-4 0 "$T" --i0 "$I0RE" "$I0IM" --box-digest)
c4=$(cpu div 0.3 0 0 0.4 4.8e-4 16 "$T" --box-digest)
# the digest changes no certified bit: each line with it equals the CPU driver's line without it, the field set aside
for tag in i ii iii iv; do
  ref="$OUT/cpu_$tag.txt"; new="$OUT/cpu_d$tag.txt"
  if [ -s "$ref" ] && [ "$(nodig < "$ref")" = "$(nodig < "$new")" ] && grep -q 'box_digest=0x' "$new"; then
    echo "G-DWg digest ($tag): the CPU driver's line with --box-digest equals its line without it, the field set aside"
  else
    echo "G-DWg digest ($tag): DIFFER or absent"; fail=1
  fi
done
[ "$CPU_ONLY" = 1 ] && { [ "$fail" -eq 0 ] && echo "G-DWg CPU PART PASS" || echo "G-DWg CPU PART FAIL"; exit "$fail"; }
d1=$(dev di 0.3 2 0 0.4 1e-4 0 "$T" --i0 --box-digest); cmp i "$c1" "$d1"
d2=$(dev dii 0.3 0 0 0.4 4.8e-4 0 "$T" --box-digest); cmp ii "$c2" "$d2"
d3=$(dev diii 0.3 2 0 0.4 3.6e-4 0 "$T" --i0 "$I0RE" "$I0IM" --box-digest); cmp iii "$c3" "$d3"
d4=$(dev div 0.3 0 0 0.4 4.8e-4 16 "$T" --box-digest); cmp iv "$c4" "$d4"
for pl in order-all rule-order; do
  p=$(dev "plant_$pl" 0.3 0 0 0.4 4.8e-4 0 "$T" --box-digest --plant-$pl)
  line=no; dg=no
  [ "$(echo "$c2" | nodig)" != "$(echo "$p" | nodig)" ] && line=yes
  [ "$(echo "$c2" | field_of box_digest)" != "$(echo "$p" | field_of box_digest)" ] && dg=yes
  name=$([ "$pl" = order-all ] && echo P-DWg || echo P-DWr)
  if [ "$line" = yes ] || [ "$dg" = yes ]; then echo "$name: CAUGHT (line moved: $line; digest moved: $dg)"; else echo "$name: NOT CAUGHT"; fail=1; fi
done
[ "$fail" -eq 0 ] && echo "GATE G-DWg PASS" || { echo "GATE G-DWg FAIL"; exit 1; }
