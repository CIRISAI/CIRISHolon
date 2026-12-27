#!/bin/bash
# every cheap reading again on the boxes that stand whole, then the table: finish.sh
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; cd $D
node hear_own.mjs | head -1
node hear_w15.mjs | tail -1 && node say_w15.mjs
node say_rule.mjs w15rule.json "W15's pairs" --json heard_w15.json | tail -2
node say_rule.mjs tworule.json "two waters' arms at once" --json heard_two.json | tail -2
ls four/A.npy four/B.npy > /dev/null 2>&1 && node four_read.mjs A B
[ -s heard/doubt.jsonl ] && node doubt_read.mjs --json doubt.json
node table.mjs
