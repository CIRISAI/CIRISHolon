#!/usr/bin/env bash
# FIRST-HEAT-3 amendment 2: XT0 to XT3 and the stake's gates (host and referee), with G-AGREE. Records to $1.
# usage: fh3t_gates.sh <records_dir> <scratch_dir> <referee_binary>
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
K="$(cd "$HERE/.." && pwd)"
REC="$(realpath -m "$1")"; SCR="$(realpath -m "$2")"; REF="$3"
mkdir -p "$REC" "$SCR"
cd "$K"
{
  top=$(git rev-parse --show-toplevel)
  ch=$(git -C "$top" diff --name-only 95270a45..HEAD -- engine/kernel/src | tr "\n" " " | sed "s/ $//")
  wt=$(git -C "$top" status --porcelain -- engine/kernel/src | tr "\n" ";" | sed "s/;$//")
  [ "$ch" = "engine/kernel/src/f0_tensorx.wat" ] && [ -z "$wt" ] && a=GREEN || a=RED
  echo "XT0 (a): changed under engine/kernel/src between 95270a45 and HEAD $(git -C "$top" rev-parse --short HEAD): [$ch]; uncommitted: [$wt]: $a"
  rm -rf "${SCR:?}/old_src"; mkdir -p "$SCR/old_src"; cp src/*.wat "$SCR/old_src/"; rm "$SCR/old_src/f0_tensorx.wat"
  ./build.sh "$SCR/old_src" "$SCR/old_rebuilt.wasm" > /dev/null
  git show 95270a45:engine/kernel/kernel.wasm > "$SCR/old_certified.wasm"
  hb=$(sha256sum "$SCR/old_rebuilt.wasm" | cut -c1-64); hc=$(sha256sum "$SCR/old_certified.wasm" | cut -c1-64)
  [ "$hb" = "$hc" ] && [ "$hc" = 488faa8aaea2e4f77d7a1d5f323349764bf65ac4e775610dcfe15e13c33ebf35 ] && b=GREEN || b=RED
  echo "XT0 (b): src without f0_tensorx.wat builds $hb; kernel.wasm at 95270a45 is $hc: $b"
  ./build.sh src "$SCR/new_rebuilt.wasm" > /dev/null
  hn=$(sha256sum "$SCR/new_rebuilt.wasm" | cut -c1-64); hk=$(sha256sum kernel.wasm | cut -c1-64)
  echo "XT0 new module: src builds $hn, committed kernel.wasm $hk: $( [ "$hn" = "$hk" ] && echo equal || echo DIFFERS)"
  node "$HERE/fh3t.mjs" xt0c "$SCR/old_certified.wasm" kernel.wasm || true
  if node gatex.mjs kernel.wasm pinsx.json > "$SCR/xg1.txt"; then d=GREEN; else d=RED; fi
  echo "XT0 (d): lane M's XG1 (gatex.mjs, pinsx.json unedited) on the new module: $(grep -c . "$SCR/xg1.txt") lines, $(grep -ci 'red\|differs' "$SCR/xg1.txt" || true) red or differing: $d"
} > "$REC/XT0.txt" 2>&1
cp "$SCR/xg1.txt" "$REC/XT0_xg1.txt"
node "$HERE/fh3t.mjs" xt kernel.wasm pinst.json > "$REC/XT.txt" || true
node "$HERE/fh3t.mjs" gates kernel.wasm > "$REC/gates_host.txt" || true
"$REF" gates > "$REC/gates_referee.txt"
if cmp -s "$REC/gates_host.txt" "$REC/gates_referee.txt"; then g=GREEN; else g=RED; fi
echo "G-AGREE (gates): host and referee files $(sha256sum "$REC/gates_host.txt" | cut -c1-16) and $(sha256sum "$REC/gates_referee.txt" | cut -c1-16): $g" > "$REC/G-AGREE.txt"
diff "$REC/gates_host.txt" "$REC/gates_referee.txt" >> "$REC/G-AGREE.txt" || true
cat "$REC/XT0.txt" "$REC/XT.txt" "$REC/gates_host.txt" "$REC/G-AGREE.txt"
echo "GATES DONE"
