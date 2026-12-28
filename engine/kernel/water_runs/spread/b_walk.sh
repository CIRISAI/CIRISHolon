#!/bin/bash
# One walk of line spread B, then its record committed and pushed. usage: b_walk.sh NAME KELVIN PS HOT [flags]
# Called by b_queue.sh, four at once. The walk's lines go to water_runs/spread/b/NAME.txt.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
kernel="$(cd "$here/../.." && pwd)"
# a first word "@DIR" sends the walk's lines to DIR in the place of b
sub=b
if [ "${1#@}" != "$1" ]; then sub="${1#@}"; shift; fi
name="$1"
# a line "hold NAME" keeps a place of the four until the walk NAME, begun by an earlier queue, has ended
if [ "$name" = hold ]; then
  while pgrep -f "node walk5g.mjs $2 " > /dev/null; do sleep 10; done
  exit 0
fi
cd "$kernel" || exit 1
mkdir -p "$here/$sub/logs"
sha256sum kernel_s5g.wasm > "$here/$sub/logs/$name.sha256"
if [ "${name#k}" != "$name" ]; then
  # a name that begins with k is a walk of B5, heard by the count
  nice -n 19 node "$here/b_count.mjs" "$@" --out "$here/$sub/count" > "$here/$sub/logs/$name.log" 2>&1
elif [ "${name%h_[0-9]*}" != "$name" ]; then
  # a group whose name ends with h is a walk of B10, at half the step: its lines go to b/half
  nice -n 19 node walk5g.mjs "$@" --widths own --kind 1 --out "$here/b/half" > "$here/$sub/logs/$name.log" 2>&1
else
  nice -n 19 node walk5g.mjs "$@" --widths own --kind 1 --out "$here/$sub" > "$here/$sub/logs/$name.log" 2>&1
fi
code=$?
(
  flock 9
  git add "$here" > /dev/null 2>&1
  git commit -q -m "spread B: the walk $name" -m "Claude-Session: https://claude.ai/code/session_01QhnFA8GoMF2v1F2LKrMzF6" \
    > /dev/null 2>&1
  for wait in 2 4 8 16; do
    git push -q -u origin claude/water-runs-13 > /dev/null 2>&1 && break
    sleep "$wait"
  done
) 9> "$(git rev-parse --git-dir)/b_walk.lock"
exit $code
