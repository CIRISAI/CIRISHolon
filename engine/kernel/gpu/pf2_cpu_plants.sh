#!/bin/sh
# PRICE-FORM-2 amendment 3: the stake's device plants, planted on the certified WASM kernel's path. A plant that reads
# per direction is read on a slice of the cell's directions, as SPEC_L2 amendment 3's JP11 was. P11 and P12 need the
# planted kernels of plantsl2j.sh (JP8k: the calibrator's subtraction term left out; JP3: rmin 1e-5 with ln 1e-6).
# usage: pf2_cpu_plants.sh <referee binary> <price_form2 read binary> <JP8k k.wasm> <JP3 k.wasm> <work dir> [threads]
set -u
cd "$(dirname "$0")"
REF=$1; READ=$2; J8=$3; J3=$4; W=$5; T=${6:-4}
WT=$(git rev-parse --show-toplevel); R=$WT/conformance/unify/price_form2
K=$WT/engine/kernel/certified/f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac.wasm
go() { # tag rule kernel args...
  t=$1; r=$2; k=$3; shift 3; [ -s "$W/$t.json" ] || nice -n 19 node pf2_cpu_run.mjs 0 0 0 "$r" --wasm "$k" --ref "$REF" --ckpt "$W/ck_$t" --out "$W/$t.json" --threads "$T" --seed 20261230 "$@" > /dev/null; }
show() { node -e 'const fs=require("fs");const j=(t)=>JSON.parse(fs.readFileSync(process.argv[1]+"/"+t+".json"));console.log(eval(process.argv[2]))' "$W" "$1"; }
mkdir -p "$W"
go P1 9,5,0.5,5,9,5,6,0 "$K" --plant P1
show 'const r=j("P1"),a=r.audit;`P1 direction ${a.d_star} dropped (rule 9,5,0.5,5,9,5,6,0): coverage ${a.coverage.ok}, absent ${a.coverage.absent}; volume differs at ${a.volume.first}; points ${r.points} of 11400000: ${!a.coverage.ok&&a.volume.first===a.d_star&&r.points!==11400000?"G-AUDIT red, G-COUNT red, reads as stated":"MISSED"}`'
"$REF" 0 0 0 12,10,0.125,10,12,10,5,2 7 "$W/p2a" "$T" > /dev/null; "$REF" 0 0 0 12,10,0.125,10,12,10,5,2 7 "$W/p2b" "$T" --plant wg10ulp > /dev/null
go P2 12,10,0.125,10,12,10,5,2 "$K" --slice 200
show 'const f=(t)=>{const b=fs.readFileSync(process.argv[1]+"/"+t);return new BigUint64Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};const a=f("p2a"),b=f("p2b");let n=0,m=0;const nd=405600;for(let i=nd;i<a.length;i+=26){m++;for(let k=0;k<26;k++)if(a[i+k]!==b[i+k]){n++;break}}const s=j("P2").audit.sample;`P2 the referee wg[0] of n = 10 up one ulp: ${n} of ${m} sampled directions of (C, 12) differ in bits from the referee unplanted, which equals the kernel at ${s.directions} of ${s.directions} sampled on a slice (${s.differ} differ): ${n>0&&s.differ===0?"the bit gate red, G-TIER red, reads as stated":"MISSED"}`'
go P3 18,8,0.25,12,18,6,5,1 "$K" --slice 500
show 'const r=j("P3");`P3 (B, 18) at ng_w 6: ${r.nrad} radial points a direction against 716, header ng_w ${r.header_rule[5]}: ${r.nrad===678&&r.header_rule[5]===6?"G-COUNT red, reads as stated":"MISSED"}`'
go P4 21,10,0.125,10,21,10,5,2 "$K" --slice 400 --plant P4
go P4spoof 21,10,0.125,10,21,10,5,2 "$K" --slice 400 --plant P4spoof
go P4none 21,10,0.125,10,21,10,5,2 "$K" --slice 400
show 'const a=j("P4"),b=j("P4spoof"),c=j("P4none");const s=(r)=>`${r.audit.sample.differ_kernel}/${r.audit.sample.differ_referee} of ${r.audit.sample.directions}`;`P4 (C, 21) at fac 1/2 on a slice: header fac_k ${a.header_rule[8]} against 2; read-back spoofed (${b.header_rule[8]}), sampled directions differing from the kernel/the referee ${s(b)}; unplanted ${s(c)}: ${a.header_rule[8]===1&&b.header_rule[8]===2&&b.audit.sample.differ_kernel>0&&b.audit.sample.differ_referee>0&&c.audit.sample.differ===0&&c.audit.sample.directions>0?"G-COUNT red, G-AUDIT red, reads as stated":"MISSED"}`'
go P12 12,6,0.25,6,12,6,5,0 "$J3" --slice 100 --plant P12
show 'const r=j("P12");`P12 rmin 1e-5 built with ln(1e-6): npan ${r.header_rule[6]}, ${r.nrad} radial points against 360: ${r.header_rule[6]===56&&r.nrad!==360?"G-COUNT red, reads as stated":"MISSED"}`'
go P14 12,6,0.25,6,12,8,6,0 "$K" --slice 100; go P14none 12,6,0.25,6,12,6,6,0 "$K" --slice 100
show 'const a=j("P14"),b=j("P14none");`P14 level 3 at ng_w 8 on a slice: ${a.nrad} radial points against ${b.nrad}, direction words equal ${a.lane_digest===b.lane_digest}: ${a.nrad!==b.nrad&&b.nrad===414&&a.lane_digest!==b.lane_digest?"G-OLD red on bits and on counts, reads as stated":"MISSED"}`'
if [ ! -d "$W/p11/cal/P" ]; then
  mkdir -p "$W/p11/cal/P"
  for f in "$R"/cal/P/*.json; do
    case $f in *.meta.json) continue;; esac
    nice -n 19 node pf2_replay.mjs "$f" cal --wasm "$J8" --threads "$T" --out "$W/p11r.json" > /dev/null
    node -e 'const fs=require("fs");const r=JSON.parse(fs.readFileSync(process.argv[1])),p=JSON.parse(fs.readFileSync(process.argv[2]));r.cal=p.cal;fs.writeFileSync(process.argv[3],JSON.stringify(r))' "$f" "$W/p11r.json" "$W/p11/cal/P/$(basename "$f")"
  done
fi
"$READ" read "$W/p11" --partial | grep "G-CAL2 C1" | sed 's/^/P11 the calibrator without its subtraction term: /; s/RED$/RED: G-CAL2 red, reads as stated/; s/PASS$/PASS: MISSED/'
