#!/bin/bash
# On trial: one sheet laid on the pass restated. usage: [WARM=FILE] lay.sh NAME [restate.mjs's options]
# WARM=FILE lays FILE in place of the pass's row/warm.json, the thermometer's table, before the chain runs.
# The folder chain/NAME is a fresh copy of the pass; a folder of that name made by this script before is removed first.
S=/tmp/claude-0/s/584917408965/scratchpad; W=$S/tmp/gap/build/count; N=${1:?a name}; shift
export PATH=$S/bin:$PATH
case "$N" in base|flat95|""|*/*|.*) echo "lay.sh: not that name"; exit 2;; esac
[ -d "$W/chain/$N" ] && [ -f "$W/chain/$N/made_by_lay" ] && rm -r "$W/chain/$N"
[ -e "$W/chain/$N" ] && { echo "lay.sh: $N stands and is not this script's"; exit 2; }
cp -r $S/tmp/sheet8/now "$W/chain/$N" && : > "$W/chain/$N/made_by_lay" || exit 1
node $W/rehear/restate.mjs --to "$W/chain/$N" --fit $W/rehear/fit.json "$@" > "$W/chain/$N.txt" 2>&1 || { tail -3 "$W/chain/$N.txt"; exit 1; }
[ -n "$WARM" ] && { cp "$WARM" "$W/chain/$N/row/warm.json" || exit 1; echo "the thermometer's table is $WARM" >> "$W/chain/$N.txt"; }
bash $S/tmp/sheet8/chain.sh "$W/chain/$N" >> "$W/chain/$N.txt" 2>&1
tail -9 "$W/chain/$N.txt" | cut -c 1-200
