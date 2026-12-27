#!/bin/bash
# One walk of line spread B, then its record committed and pushed. usage: b_walk.sh NAME KELVIN PS HOT [flags]
# Called by b_queue.sh, four at once. The walk's lines go to water_runs/spread/b/NAME.txt.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
kernel="$(cd "$here/../.." && pwd)"
name="$1"
cd "$kernel" || exit 1
sha256sum kernel_s5g.wasm > "$here/b/logs/$name.sha256"
if [ "${name#k}" != "$name" ]; then
  # a name that begins with k is a walk of B5, heard by the count
  nice -n 19 node "$here/b_count.mjs" "$@" --out "$here/b/count" > "$here/b/logs/$name.log" 2>&1
else
  nice -n 19 node walk5g.mjs "$@" --widths own --kind 1 --out "$here/b" > "$here/b/logs/$name.log" 2>&1
fi
code=$?
(
  flock 9
  git add "$here/b" > /dev/null 2>&1
  git commit -q -m "spread B: the walk $name" -m "Claude-Session: https://claude.ai/code/session_01QhnFA8GoMF2v1F2LKrMzF6" \
    > /dev/null 2>&1
  for wait in 2 4 8 16; do
    git push -q -u origin claude/water-runs-13 > /dev/null 2>&1 && break
    sleep "$wait"
  done
) 9> "$(git rev-parse --git-dir)/b_walk.lock"
exit $code
