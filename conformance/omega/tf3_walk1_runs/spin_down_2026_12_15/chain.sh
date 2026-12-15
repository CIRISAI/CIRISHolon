#!/usr/bin/env bash
cd <WORKTREE>/engine/kernel
J() { ~/.local/bin/grace-sched run --owner holon --kind "$1" --peak 0.5 --priority low --wait 86400 --timeout 86400 -- nice -n 19 env TF3_BIN=/home/emoore/CIRISHolon/.claude/tgt-lane-w/release/examples/tf3 WFRAMES=/home/emoore/CIRISHolon/.claude/tgt-lane-w/release/examples/wframes LANEW_CERT=<SCRATCH>/dl2/lanew_cert.wasm node gate_w/tf3.mjs "$2" "$3" "$4"; }
J "tf3 gates run 3" gates <SCRATCH>/tf3/g3 ../../conformance/omega/tf3_walk1_runs/GATES_run3.txt > <SCRATCH>/tf3/gates3.log 2>&1; rc=$?; echo "GATES3 EXIT $rc" >> <SCRATCH>/tf3/chain.log
if [ $rc -ne 0 ]; then echo "CHAIN DONE (gates red)" >> <SCRATCH>/tf3/chain.log; exit 0; fi
J "tf3 read 1" read <SCRATCH>/tf3/r1 ../../conformance/omega/tf3_walk1_runs/READ1.txt > <SCRATCH>/tf3/read1.log 2>&1; echo "READ1 EXIT $?" >> <SCRATCH>/tf3/chain.log
J "tf3 read 2" read <SCRATCH>/tf3/r2 ../../conformance/omega/tf3_walk1_runs/READ2.txt > <SCRATCH>/tf3/read2.log 2>&1; echo "READ2 EXIT $?" >> <SCRATCH>/tf3/chain.log
if cmp ../../conformance/omega/tf3_walk1_runs/READ1.txt ../../conformance/omega/tf3_walk1_runs/READ2.txt >> <SCRATCH>/tf3/chain.log 2>&1; then echo "READS BYTE-EQUAL" >> <SCRATCH>/tf3/chain.log; else echo "READS DIFFER" >> <SCRATCH>/tf3/chain.log; fi
echo "CHAIN DONE" >> <SCRATCH>/tf3/chain.log
