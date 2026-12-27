#!/bin/bash
# The walks of line spread B, in the order of a queue file (b_queue1.txt on the first edition of the module, b_queue2.txt and b_queue3.txt on the second; b_queue_b7.txt waits for the third), four at once, one thread each.
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/b/logs"
grep -v '^$' "${1:-$here/b_queue2.txt}" | xargs -P 4 -L 1 "$here/b_walk.sh"
