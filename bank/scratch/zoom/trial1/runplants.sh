#!/bin/bash
# trial: the three fluid plants of the runs, read by check_runs.mjs alone on a copy (the whole check runs them later)
Z=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom; W=/tmp/claude-0/s/584917408965/scratchpad/wt/page; E=conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine
C=$Z/plantcopy
fresh() { mkdir -p $C/$E/atoms/runs $C/docs/water-cube; cp $W/$E/atoms/check_runs.mjs $W/$E/atoms/runs.list $W/$E/atoms/runs_long.list $C/$E/atoms/; cp $W/$E/atoms/runs/*.txt $C/$E/atoms/runs/; cp $W/docs/water-cube/cube-molecules.js $W/docs/water-cube/cube-atoms.js $W/docs/water-cube/index.html $C/docs/water-cube/; }
read8() { (cd $C/$E/atoms && node check_runs.mjs | grep -c '^FAIL' ; cd $C/$E/atoms && node check_runs.mjs | grep '^FAIL' | cut -c1-90; cd $C/$E/atoms && node check_runs.mjs | grep -o 'not so: .*' | cut -c1-260); }
fresh; echo "== clean"; read8
fresh; sed -i 's/rhoLo: 1, rhoHi: 1300, split: 322 }/rhoLo: 1, rhoHi: 1400, split: 322 }/' $C/docs/water-cube/cube-molecules.js; echo "== rhoHi 1400"; read8
fresh; sed -i 's/rhoLo: 1, rhoHi: 1300, split: 322 }/rhoLo: 1, rhoHi: 1300, split: 300 }/' $C/docs/water-cube/cube-molecules.js; echo "== split 300"; read8
fresh; node -e "const fs=require('fs');const p='$C/$E/atoms/runs/f_650_322_s.txt',L=fs.readFileSync(p,'utf8').split('\n');let w=0;fs.writeFileSync(p,L.map((l)=>(l.startsWith('t ')&&++w>25?l.replace(/P [0-9.]+ atm/,'P 300.00 atm'):l)).join('\n'));"; echo "== gas twin at 300 atm"; read8
fresh; sed -i 's/rhoLo: 1, rhoHi: 1300, split: 322 }/rhoLo: 1, rhoHi: 1300, split: 1e9 }/' $C/docs/water-cube/cube-molecules.js; echo "== split 1e9"; read8
fresh; sed -i 's/fluid: { tLo: 650, tHi: 690,/fluid: { tLo: 640, tHi: 690,/' $C/docs/water-cube/cube-molecules.js; echo "== tLo 640"; read8
fresh; rm $C/$E/atoms/runs/f_690_1_s.txt; echo "== a corner's log gone"; read8
