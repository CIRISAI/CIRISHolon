#!/bin/bash
# new commits on the branches that matter, every 150 s, and the counts every 10 minutes
S=/tmp/claude-0/s/584917408965/scratchpad; G="git -c gc.auto=0 -c maintenance.auto=false -C /home/user/cirisai/cirisholon"; declare -A old; n=0
B="53 54 55 24 35 37"
for b in $B; do old[$b]=$($G rev-parse -q --verify origin/water-runs-$b 2>/dev/null || echo none); done
while true; do
  n=$((n+1)); refs=""; for b in $B; do refs="$refs claude/water-runs-$b:refs/remotes/origin/water-runs-$b"; done
  $G fetch -q origin $refs 2>/dev/null || true
  for b in $B; do now=$($G rev-parse -q --verify origin/water-runs-$b 2>/dev/null || echo none); if [ "$now" != "${old[$b]}" ]; then echo "machine $b: $($G log -1 --format='%h %s' origin/water-runs-$b | cut -c1-260)"; old[$b]=$now; fi; done
  if [ $((n % 4)) = 0 ]; then
    (cd $S/tmp/crowd/whole17 && timeout 100 bash fetch17.sh 23 2>/dev/null >/dev/null)
    timeout 140 bash $S/tmp/crowd/cold260/fetch260.sh 2>/dev/null | tail -1; timeout 100 bash $S/tmp/machines/cold.sh 2>/dev/null | tail -1 | cut -c1-60; fi
  sleep 150
done
