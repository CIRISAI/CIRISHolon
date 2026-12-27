#!/bin/bash
# The walks of line spread B, in the order of b_queue.txt, four at once, one thread each.
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/b/logs"
grep -v '^$' "${1:-$here/b_queue.txt}" | xargs -P 4 -L 1 "$here/b_walk.sh"
