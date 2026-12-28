#!/bin/bash
# fetches the three run branches side by side and gathers the newest lines: pairs of S4h, walks p13
S=/tmp/claude-0/s/584917408965/scratchpad; cd $S/wt/tip || exit 1; G="git -c gc.auto=0 -c maintenance.auto=false"
for n in 1 2 3; do (timeout 80 $G fetch -q origin +claude/water-runs-$n:refs/remotes/origin/water-runs-$n 2>/dev/null) & done; wait
for n in 1 2 3; do echo "$n $($G log -1 --format='%h %cd' --date=format:%H:%M origin/water-runs-$n)"
  for d in next/runs:s4h/got/pairs next/moved:s4h/got/moved next/far:s4h/got/far walks/out:walks/got arms1:arms1/got; do from=${d%%:*}; to=$S/tmp/${d##*:}; mkdir -p "$to"
    for f in $($G ls-tree --name-only origin/water-runs-$n engine/kernel/water_runs/$from/ 2>/dev/null | grep "jsonl$\|p13_.*txt$\|fr_p13.*json$\|q14.*txt$"); do $G show origin/water-runs-$n:$f > "$to/$(basename $f)"; done; done; done
