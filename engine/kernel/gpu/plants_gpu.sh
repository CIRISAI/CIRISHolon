#!/bin/sh
# The GPU kernel's plants (SPEC_L2_AMEND1 section 6; LP14, LP15 of SPEC_L2 section 10), each on a copy (its own build
# directory or its own copy of the fragments; the WASM reference stays the unplanted kernel.wasm). Each must turn its
# named gate red. Writes ../l2_runs/L2GPU_plants.txt. Run inside one scheduler job with the GPU otherwise idle.
# usage: [L2GPU_DEFS=...] plants_gpu.sh [plant ...]   (default: all)
cd "$(dirname "$0")"
G=$PWD; K=$PWD/..; B=$G/build/plants; mkdir -p $B
R=$K/l2_runs/L2GPU_plants.txt
PL=${*:-"GP1 GP2 GP3 GP4 GP5 GP6 GP7 LP14 LP15"}
line() { echo "$*" | tee -a $R; }
red() { # name gate cmd...: the gate must exit non-zero
  n=$1; g=$2; shift 2
  "$@" > $B/$n.$(echo $g | tr -c 'A-Za-z0-9' _).log 2>&1; rc=$?
  if [ $rc -ne 0 ]; then line "$n $g: red (caught)"; else line "$n $g: GREEN (MISSED)"; fi
  grep -E 'FAIL|PASS|GATE|differ|void' $B/$n.$(echo $g | tr -c 'A-Za-z0-9' _).log | sed 's/^/    /' | head -12 >> $R
}
echo "# GPU plants $(date -u +%FT%TZ), defs '${L2GPU_DEFS:-}'" >> $R
for p in $PL; do
  case $p in
    GP1|GP2|GP5)
      ./build.sh $B/$p --plant $p > /dev/null 2>&1 || { line "$p: build failed"; continue; }
      [ $p = GP1 ] && { red GP1 "L2G4-GPU" node gate4_regime.mjs $B/GP1; grep -E '\((i|ii)\)' $B/GP1.L2G4_GPU.log | sed 's/^/  /' >> $R; red GP1 L2G6 node gate6_bits.mjs --bin $B/GP1/l2gpu --tag plantGP1; }
      [ $p = GP2 ] && { red GP2 "L2G4-GPU" node gate4_regime.mjs $B/GP2; grep -E '\((iii|iv)\)' $B/GP2.L2G4_GPU.log | sed 's/^/  /' >> $R; red GP2 L2G6 node gate6_bits.mjs --bin $B/GP2/l2gpu --tag plantGP2; }
      [ $p = GP5 ] && { red GP5 "L2G4-GPU" node gate4_regime.mjs $B/GP5; grep -E '\(v\)' $B/GP5.L2G4_GPU.log | sed 's/^/  /' >> $R; }
      ;;
    GP3)
      ./build.sh $B/GP3 --plant GP3 > /dev/null 2>&1 || { line "GP3: build failed"; continue; }
      red GP3 L2G8 node gate8_mesh.mjs --bin $B/GP3/l2gpu --rows P_L1
      red GP3 "L2G6(scripts)" node gate6_bits.mjs --bin $B/GP3/l2gpu --tag plantGP3
      node l2gpu_run.mjs 0 0 0 2 --bin $B/GP3/l2gpu --no-audit --out $B/GP3_P_L2.json > /dev/null 2>&1
      red GP3 "L2G6(integral P_L2)" node -e "const a=require('$B/GP3_P_L2.json'),b=require('$K/l2_runs/L2G3_kernel_P_L2.json');const e=a.tot.filter((h,i)=>h===b.tot[i]).length;console.log(e+' of 24 totals equal');process.exit(e===24?0:1)"
      ;;
    GP4)
      ./build.sh $B/GP4 --plant GP4 > /dev/null 2>&1 || { line "GP4: build failed"; continue; }
      red GP4 L2G8 node gate8_mesh.mjs --bin $B/GP4/l2gpu --rows P_L1
      ;;
    GP6|LP14)
      node wat_plant.mjs $p $B/src_$p > /dev/null && $K/build.sh $B/src_$p $B/kernel_$p.wasm > /dev/null && ./build.sh $B/$p --wasm $B/kernel_$p.wasm $( [ "${L2GPU_NATIVE:-0}" = 1 ] && [ $p = LP14 ] && echo "--plant LP14" ) > /dev/null 2>&1 || { line "$p: build failed"; continue; }
      red $p L2G6 node gate6_bits.mjs --bin $B/$p/l2gpu --tag plant$p
      ;;
    GP7)
      ./build.sh $B/GP7 --plant GP7 > /dev/null 2>&1 || { line "GP7: build failed"; continue; }
      red GP7 "error flag (run void)" node -e "
        const {execFileSync}=require('child_process');
        const s=execFileSync('node',['l2gpu_run.mjs','0','0','0','1','--bin','$B/GP7/l2gpu','--no-audit']).toString().trim().split('\n').pop();
        const r=JSON.parse(s); console.log('error flags '+r.gpu.error_flags+', void '+r.void); process.exit(r.void?1:0)"
      ;;
    LP15)
      red LP15zero "L2G7(ii) volume" node -e "
        const {execFileSync}=require('child_process');
        const r=JSON.parse(execFileSync('node',['l2gpu_run.mjs','0','0','0','2','--plant','LP15zero','--seed','5']).toString().trim().split('\n').pop());
        console.log('d* '+r.audit.d_star+' sample s '+r.audit.sample.s+'; volume '+JSON.stringify(r.audit.volume)+'; coverage '+r.audit.coverage.ok+'; void '+r.void); process.exit(r.audit.volume.ok?0:1)"
      red LP15drop "L2G7(i) coverage" node -e "
        const {execFileSync}=require('child_process');
        const r=JSON.parse(execFileSync('node',['l2gpu_run.mjs','0','0','0','2','--plant','LP15drop','--seed','5']).toString().trim().split('\n').pop());
        console.log('coverage '+JSON.stringify(r.audit.coverage)+'; void '+r.void); process.exit(r.audit.coverage.ok?0:1)"
      ;;
  esac
done
