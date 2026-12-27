#!/bin/bash
# lc.sh NAME: compiles the worktree's lean/CIRISHolon/NAME.lean by hand, as the lead does, into this line's own folder
S=/tmp/claude-0/s/584917408965/scratchpad; B=$S/tmp/gap/build/lean; W=$S/wt/b_lean
cd $S/lean/work; export PATH=$S/lean/tool/bin:$PATH; P=$(lake env printenv LEAN_PATH 2>/dev/null)
( time LEAN_PATH=$B/olean:$S/lean/own:$P nice -n 10 lean -R $W/lean -o $B/olean/CIRISHolon/$1.olean $W/lean/CIRISHolon/$1.lean ) > $B/$1.log 2>&1
echo "exit $? $(date -u +%H:%M:%S)" >> $B/$1.log
