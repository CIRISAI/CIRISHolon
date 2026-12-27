#!/bin/bash
# one unit of the pass heard again on S5c's module with the trial's ear: unit.sh UNIT [only]   (row units R*, press
# units W*). A unit is claimed by its folder under claim/, so two jobs never walk the same one. Without "only" the
# liquid's line R3:5:0 goes on with the list of feeder.sh when it has ended or stands claimed.
S=/tmp/claude-0/s/584917408965/scratchpad; W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count; K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel
export PATH=$S/bin:$PATH; cd $K || exit 1
u=$1; f=${u//:/_}
if mkdir $W/rehear/claim/$f 2>/dev/null; then
  echo "$(date -u +%H:%M:%S) $u begins"
  case $u in
    R*) node --import $W/trial/redirect.mjs row5s.mjs $u --out $W/rehear/row --layings 2 --fronts 260,275,290,305,320 --wasm $W/count7c.wasm --scale 1 --count;;
    W*) node --import $W/trial/redirect.mjs press5v.mjs $u --module $W/count7c.wasm --law $K/row5s.mjs --row $W/rehear/row --places $S/tmp/sheet8/more/places_all.json --out $W/rehear/press --scale 1 --count;;
  esac
  echo "$(date -u +%H:%M:%S) $u ended $?"
else echo "$(date -u +%H:%M:%S) $u stands claimed"; fi
if [ "$u" = R3:5:0 ] && [ "$2" != only ]; then exec $W/rehear/feeder.sh; fi
