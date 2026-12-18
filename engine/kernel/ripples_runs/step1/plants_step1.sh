#!/bin/bash
# SPEC_S1X amendment 7, step 1's plants: each built alone; a plant is caught when its gate prints RED.
set -u
cd "$(dirname "$0")"
# one target directory: wait for the unplanted run to finish first
until grep -qE "pinsd.json|^error|could not compile" gates_none.log 2>/dev/null; do sleep 10; done
for P in XC-P3 XC-P4 XC-P5 XD-P2; do
  bash run_step1.sh "$P" > "plant_$P.log" 2>&1
  case "$P" in
    XC-P3) g="XC0 RED" ;;
    XC-P4) g="XC2 RED" ;;
    XC-P5) g="XC2 RED" ;;
    XD-P2) g="XD2 RED" ;;
  esac
  if grep -q "^PLANT $P" "plant_$P.log" && grep -q "^$g" "plant_$P.log"; then echo "$P caught ($g)"; else echo "$P NOT caught"; fi
done
# leave the target unplanted
bash run_step1.sh none > /dev/null 2>&1; echo "rebuilt unplanted"
