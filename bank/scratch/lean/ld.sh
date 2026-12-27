#!/bin/bash
# ld.sh NAME: compiles this line's trial file dev/CIRISHolon/NAME.lean by hand; writes no compiled file
S=/tmp/claude-0/s/584917408965/scratchpad; B=$S/tmp/gap/build/lean
cd $S/lean/work; export PATH=$S/lean/tool/bin:$PATH; P=$(lake env printenv LEAN_PATH 2>/dev/null)
( time LEAN_PATH=$B/olean:$P nice -n 10 lean -R $B/dev $B/dev/CIRISHolon/$1.lean ) > $B/dev/$1.log 2>&1
echo "exit $? $(date -u +%H:%M:%S)" >> $B/dev/$1.log
