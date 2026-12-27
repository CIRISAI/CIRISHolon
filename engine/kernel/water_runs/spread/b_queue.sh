#!/bin/bash
# The walks of line spread B, in the order of a queue file (b_queue1.txt on the first edition of the module, b_queue2.txt on the second), four at once, one thread each.
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/b/logs"
grep -v '^$' "${1:-$here/b_queue2.txt}" | xargs -P 4 -L 1 "$here/b_walk.sh"
