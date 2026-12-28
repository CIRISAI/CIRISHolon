#!/bin/bash
# new commits on the branches that matter, every 150 s, and the counts every 10 minutes
S=/tmp/claude-0/s/584917408965/scratchpad; G="git -c gc.auto=0 -c maintenance.auto=false -C /home/user/cirisai/cirisholon"; declare -A old; n=0
B="54 55 24 33 36 34 46 51"; L="39 40 41 45 53"
for b in $B; do old[$b]=$($G rev-parse -q --verify origin/water-runs-$b 2>/dev/null || echo none); done
while true; do
  n=$((n+1)); refs=""; for b in $B $L 31 38 37; do refs="$refs claude/water-runs-$b:refs/remotes/origin/water-runs-$b"; done
  $G fetch -q origin $refs 2>/dev/null || true
  for b in $B; do now=$($G rev-parse -q --verify origin/water-runs-$b 2>/dev/null || echo none); if [ "$now" != "${old[$b]}" ]; then echo "machine $b: $($G log -1 --format='%h %s' origin/water-runs-$b | cut -c1-200)"; old[$b]=$now; fi; done
  if [ $((n % 4)) = 0 ]; then
    s="law12 walks, ps:"; for b in $L; do for f in $($G ls-tree --name-only origin/water-runs-$b engine/kernel/water_runs/crowd/law12/out/ 2>/dev/null | grep "/v[0-9]*_[0-9]*.txt$"); do s="$s $(basename $f .txt) $($G show origin/water-runs-$b:$f | awk '/ ps /{l=$1} END{print l+0}')"; done; done
    h="half step, ps:"; for b in 31 38; do for f in $($G ls-tree --name-only origin/water-runs-$b engine/kernel/water_runs/crowd/props/half/ 2>/dev/null | grep "/half_[0-9]*.txt$"); do h="$h $($G show origin/water-runs-$b:$f | awk '/ ps /{l=$1} END{print l+0}')"; done; done
    c=$(timeout 140 bash $S/tmp/crowd/cold260/fetch260.sh 2>/dev/null | tail -1 | cut -c1-40)
    echo "$(date -u +%H:%M) $s; $h; $c"; fi
  sleep 150
done
