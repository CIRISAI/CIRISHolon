#!/bin/bash
# peek.sh: the tips of the run branches and the head of each line's report (machines 4 to 21)
S=/tmp/claude-0/s/584917408965/scratchpad; M=/home/user/cirisai/cirisholon; G="git -C $M -c gc.auto=0 -c maintenance.auto=false"
$G ls-remote --heads origin 'claude/water-runs-*' | awk '{print substr($1,1,10), $2}'
for p in "4 hot REPORT.md" "5 heavy REPORT.md" "6 arms REPORT.md" "7 pass REPORT.md" "8 page REPORT.md" "9 ice REPORT.md" \
         "10 walks REPORT.md" "11 lag REPORT.md" "12 spread REPORT_A.md" "13 spread REPORT_B.md" "14 sheet REPORT.md" \
         "15 baths REPORT.md" "16 values/cold260 REPORT.md" "17 values/cold270 REPORT.md" "18 values/cold280 REPORT.md" \
         "19 values/cold290 REPORT.md" "20 values/warm REPORT.md" "21 values/shape REPORT.md"; do set -- $p
  $G fetch -q origin "refs/heads/claude/water-runs-$1:refs/remotes/origin/water-runs-$1" 2>/dev/null
  echo "== machine $1 ($2): $($G log -1 --format='%h %cd %s' --date=format:%H:%M origin/water-runs-$1 2>/dev/null | cut -c1-110)"
  $G show "origin/water-runs-$1:engine/kernel/water_runs/$2/$3" 2>/dev/null | head -n ${LINES_EACH:-25}
done
