#!/bin/bash
# every cheap reading again on the boxes that stand whole, then the table: finish.sh [--report]
# (--report writes REPORT.md anew from report_prose.md, fill.json and the table; fill.json's numbers are typed by hand)
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; cd $D
node hear_own.mjs | head -1
node hear_w15.mjs | tail -1 && node say_w15.mjs
node say_rule.mjs w15rule.json "W15's pairs" --json heard_w15.json | tail -2
node say_rule.mjs tworule.json "two waters' arms at once" --json heard_two.json | tail -2
names=$(ls four/*.npy 2>/dev/null | xargs -n1 basename | sed 's/\.npy$//' | tr '\n' ' ')
[ -n "$names" ] && node four_read.mjs $names
node sum_arms.mjs
[ -s heard/doubt.jsonl ] && node doubt_read.mjs --json doubt.json | grep -v "ten pushes"
node table.mjs
[ "$1" = "--report" ] && python3 report.py
