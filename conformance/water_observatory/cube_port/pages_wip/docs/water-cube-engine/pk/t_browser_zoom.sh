#!/bin/bash
# The water cube page in a headless browser: each scene by its button, then the zoom into its ice, water, steam or
# air, down to the molecules. A look by hand, outside the gate: it needs a browser. It prints what the page says.
#   bash t_browser_zoom.sh <docs root> <folder for the pictures>
here="$(cd "$(dirname "$0")" && pwd)"; docs="$1"; out="$2"; bad=0
run() { node "$here/t_browser_zoom.cjs" "$docs" "$out" "$1" "$2" || bad=1; }
run water  "wait 5; read start; part water; until mol 150; wait 6; shot mol; read molecules; tap b-rise; until out 60; wait 2; read back"
run air    "wait 4; part air; until mol 110; wait 5; shot mol; read molecules"
run freeze "set sl-speed 3; scene freeze; wait 30; shot cube; read cube; part ice; until mol 150; wait 6; shot mol; read molecules"
run boil   "set sl-speed 3; scene boil; wait 45; shot cube; read cube; part steam; until mol 110; wait 5; shot mol; read molecules; tap b-rise; until out 40; part air; until card 20; read air"
run triple "set sl-speed 3; scene triple; step 3 90; wait 20; shot cube; read cube; part ice; until mol 60; wait 5; shot mol; read molecules"
run ice6   "set sl-speed 5; scene ice6; wait 45; shot cube; read cube; part ice; until mol 60; wait 5; shot mol; read molecules"
run ice7   "set sl-speed 5; scene ice7; step 2 60; wait 14; shot cube; read cube; part ice; until mol 60; wait 5; shot mol; read molecules"
run sc     "set sl-speed 5; scene sc; step 2 60; wait 30; shot cube; read cube; part water; until card 50; wait 2; shot dive; read dive"
[ "$bad" = 0 ] && echo "the page raised no error in any of the eight runs" || echo "the page raised an error"
exit $bad
