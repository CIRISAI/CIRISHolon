#!/bin/bash
# trial: the two plants of the fluid's start rule, read by check_runs.mjs alone on a copy
Z=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom; W=/tmp/claude-0/s/584917408965/scratchpad/wt/page; E=conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine
C=$Z/plantcopy
fresh() { mkdir -p $C/$E/atoms/runs $C/docs/water-cube; cp $W/$E/atoms/check_runs.mjs $W/$E/atoms/runs.list $W/$E/atoms/runs_long.list $C/$E/atoms/; cp $W/$E/atoms/runs/*.txt $C/$E/atoms/runs/; cp $W/docs/water-cube/cube-molecules.js $W/docs/water-cube/cube-atoms.js $W/docs/water-cube/index.html $C/docs/water-cube/; }
read8() { (cd $C/$E/atoms && node check_runs.mjs > $Z/logs/_r8.txt; grep -c '^FAIL' $Z/logs/_r8.txt; grep '^FAIL' $Z/logs/_r8.txt | cut -c1-90; grep -o 'not so: .*' $Z/logs/_r8.txt | cut -c1-300); }
fresh; echo "== clean"; read8
fresh; node -e "const fs=require('fs');const p='$C/docs/water-cube/cube-molecules.js';let s=fs.readFileSync(p,'utf8');const a='phase: src.rho >= RANGES.fluid.split ? \"water\" : \"steam\", T: src.T, rho: src.rho, seed };';if(!s.includes(a))throw new Error('no text');fs.writeFileSync(p,s.replace(a,'phase: \"water\", T: src.T, rho: src.rho, seed };'));"; echo "== begun from the saved liquid however thin"; read8
fresh; node -e "const fs=require('fs');const p='$C/docs/water-cube/cube-molecules.js';let s=fs.readFileSync(p,'utf8');const a='phase: src.rho >= RANGES.fluid.split ? \"water\" : \"steam\", T: src.T, rho: src.rho, seed };';if(!s.includes(a))throw new Error('no text');fs.writeFileSync(p,s.replace(a,'phase: \"steam\", T: src.T, rho: src.rho, seed };'));"; echo "== begun from a gas however heavy"; read8
fresh; echo "== clean again"; read8
