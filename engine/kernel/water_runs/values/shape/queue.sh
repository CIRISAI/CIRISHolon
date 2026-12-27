#!/bin/bash
# Line shape: the walks of a list, four at once, each under nice -n 19; a walk's record is committed and pushed as it
# ends. usage: queue.sh LIST. A line of LIST is: HOST DIR NAME KELVIN PS HOT [flags], HOST one of shape, walk5g,
# walk5s; DIR a folder beside this file.
set -u
here="$(cd "$(dirname "$0")" && pwd)"
kernel="$(cd "$here/../../.." && pwd)"
export here kernel
one() {
  set -- $1
  host="$1"; dir="$2"; shift 2
  mkdir -p "$here/$dir/logs"
  cd "$kernel" || exit 1
  case "$host" in
    shape) prog="$here/shape5g.mjs"; wasm=kernel_s5g.wasm ;;
    walk5g) prog=walk5g.mjs; wasm=kernel_s5g.wasm ;;
    walk5s) prog=walk5s.mjs; wasm=kernel_s5s.wasm ;;
  esac
  sha256sum "$wasm" > "$here/$dir/logs/$1.sha256"
  echo "node $(basename "$prog") $* --out $dir" > "$here/$dir/logs/$1.cmd"
  nice -n 19 node "$prog" "$@" --out "$here/$dir" > "$here/$dir/logs/$1.log" 2>&1
  (
    flock 9
    git add "$here/$dir" > /dev/null 2>&1
    git commit -q -m "shape: the walk $1" \
      -m "Claude-Session: https://claude.ai/code/session_01QhnFA76jbAYFjeVHmvVRrS" > /dev/null 2>&1
    for wait in 2 4 8 16; do
      git push -q -u origin claude/water-runs-21 > /dev/null 2>&1 && break
      sleep "$wait"
    done
  ) 9> "$(git rev-parse --git-dir)/shape_walk.lock"
}
export -f one
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'
