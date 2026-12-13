#!/usr/bin/env bash
# Gate G-DWg of SPEC_HAND5_DRIVE_AMEND3.md section 2: the batched device driver against the CPU driver, bit for bit on
# every bit pattern and count of G-DW's four cases at lam = 0.3, and plant P-DWg. Prints match or differ, no value.
# The CPU lines go through the scheduler; each device line is one job under the GPU lock (gpu/gpu_job.sh).
# usage: gate_hand5_gdrive.sh [cpu_threads] [outdir]
set -euo pipefail
cd "$(dirname "$0")"
T="${1:-4}"
OUT="${2:-build/gdwg}"
mkdir -p "$OUT"
strip() { tr ' ' '\n' | grep -v '^threads=\|^secs=' | tr '\n' ' '; }
field_of() { tr ' ' '\n' | grep "^$1=" | head -1 | cut -d= -f2; }
cpu() { # tag args...
  local tag="$1"; shift
  [ -s "$OUT/cpu_$tag.txt" ] || ~/.local/bin/grace-sched run --owner holon --kind "G-DWg cpu $tag" --peak 1 --priority low \
    --wait 86400 --timeout 14400 -- nice -n 19 node hand5_drive.mjs "$@" | grep -E '^(OK|CAPPED)' > "$OUT/cpu_$tag.txt"
  cat "$OUT/cpu_$tag.txt"
}
dev() { # tag args...
  local tag="$1"; shift
  [ -s "$OUT/dev_$tag.txt" ] || gpu/gpu_job.sh node hand5_gdrive.mjs "$@" | grep -E '^(OK|CAPPED|KILLED)' > "$OUT/dev_$tag.txt"
  cat "$OUT/dev_$tag.txt"
}
fail=0
cmp() { # name cpu_line dev_line
  if [ -n "$2" ] && [ "$(echo "$2" | strip)" = "$(echo "$3" | strip)" ] && echo "$2" | grep -q '^OK'; then
    echo "G-DWg ($1): match (CPU driver ${T}t, batched device driver; every bit pattern and count)"
  else
    echo "G-DWg ($1): DIFFER"; fail=1
  fi
}
c1=$(cpu i 0.3 2 0 0.4 1e-4 0 "$T" --i0)
d1=$(dev i 0.3 2 0 0.4 1e-4 0 "$T" --i0)
cmp i "$c1" "$d1"
I0RE=$(echo "$c1" | field_of re_bits); I0IM=$(echo "$c1" | field_of im_bits)
c2=$(cpu ii 0.3 0 0 0.4 4.8e-4 0 "$T"); d2=$(dev ii 0.3 0 0 0.4 4.8e-4 0 "$T"); cmp ii "$c2" "$d2"
c3=$(cpu iii 0.3 2 0 0.4 3.6e-4 0 "$T" --i0 "$I0RE" "$I0IM"); d3=$(dev iii 0.3 2 0 0.4 3.6e-4 0 "$T" --i0 "$I0RE" "$I0IM"); cmp iii "$c3" "$d3"
c4=$(cpu iv 0.3 0 0 0.4 4.8e-4 16 "$T"); d4=$(dev iv 0.3 0 0 0.4 4.8e-4 16 "$T"); cmp iv "$c4" "$d4"
p=$(dev plant 0.3 0 0 0.4 4.8e-4 0 "$T" --plant-order)
if [ "$(echo "$c2" | strip)" != "$(echo "$p" | strip)" ]; then echo "P-DWg: CAUGHT (one box summed in the reverse child order moves the line)"; else echo "P-DWg: NOT CAUGHT"; fail=1; fi
[ "$fail" -eq 0 ] && echo "GATE G-DWg PASS" || { echo "GATE G-DWg FAIL"; exit 1; }
