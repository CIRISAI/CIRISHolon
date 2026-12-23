#!/bin/sh
# The engine of the folder above on the phases model. Copies the engine's files beside the adapter (eng/sheet2.mjs, the
# model behind the old reader's face), writes the sheet's JSON there from the packed sheet, and runs one button of the
# page through the controls, then says how its reads were answered.
#   sh eng5.sh <path to engine/kernel/sheet5.bin> <button> [cells a side = 15] [cube seconds = 150]
# Buttons: liquid freeze thaw boil triple ice6 ice7 sc slosh. The word `layers` in the button's place runs
# probe_freeze.mjs: the Freeze button with each wet layer's ice, pressure and temperature over time.
# The word `faces` there runs t_faces.mjs: sh eng5.sh <sheet5.bin> faces <cells a side> <print every, s> <stage> [<stage> ...],
# a stage being faces:kelvin:atm:seconds with faces one of all, top, floor, wall, none, bath.
set -e
here=$(cd "$(dirname "$0")" && pwd)
for f in flow3.mjs cube_ctl.mjs cube_fields.mjs t_buttons.mjs t_gaps_h.mjs t_faces.mjs; do cp "$here/../$f" "$here/eng/$f"; done
[ -f "$here/eng/sheet5.json" ] || node "$here/unpack5.mjs" "$1" "$here/eng/sheet5.json" > /dev/null
cd "$here/eng"
if [ "$2" = layers ]; then shift 2; SHEET=sheet5.json node probe_freeze.mjs "$@"; exit 0; fi
if [ "$2" = faces ]; then shift 2; SHEET=sheet5.json node t_faces.mjs "$@"; exit 0; fi
SHEET=sheet5.json node run_btn.mjs "$2" "${3:-15}" "${4:-150}"
