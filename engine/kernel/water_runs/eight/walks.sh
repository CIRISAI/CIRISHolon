#!/usr/bin/env bash
# F4's walks: law 7 and a formed law side by side, two sides, two seeds each, four processes at once at the most with
# the solves of the ice line counted in. A walk that has ended is left as it stands.
# usage: bash walks.sh NAME [PS]     NAME is form.mjs's; the lines go to walks/NAME/law7 and walks/NAME/formed
set -u
here="$(cd "$(dirname "$0")" && pwd)"; cd "$here" || exit 1
name="$1"; ps="${2:-50}"; to="walks/$name"; mkdir -p build
node form.mjs "$name" --wasm "build/$name.wasm" || exit 1
seven=../../kernel_s5s.wasm; formed="build/$name.wasm"
busy() { ps -C node,rustc --no-headers | wc -l; }
for hot in 10 11; do for side in 22.0 22.2; do for law in law7 formed; do
  while [ "$(busy)" -ge 4 ]; do sleep 5; done
  if [ "$law" = law7 ]; then by=$seven; other=$formed; else by=$formed; other=$seven; fi
  nice -n 19 node ice240.mjs "i240w${side/./}_$hot" "$side" "$ps" "$hot" --by "$by" --beside "$other" \
    --out "$to/$law" &
  sleep 2
done; done; done
wait
for law in law7 formed; do echo "$law"; node ../../walk5s.mjs read --from 10 --out "$to/$law"; done
