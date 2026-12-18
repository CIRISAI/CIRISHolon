#!/bin/sh
# One PRICE-FORM-2 cell on the GPU-native lane: run (rule m,ng,panel,ngi,mw,ngw,rk,fk on world W), audit (L2G7, in
# l2gpu_run.mjs), thermal record, the stakes' names, then commit. Resubmits on exit 75. Skips a cell already on disk.
# usage: pf2_cell.sh <world P|d6|d7|d9> <cell name> <rule> [run|cal]
set -u
cd "$(dirname "$0")"
W=$1; C=$2; RULE=$3; MODE=${4:-run}
WT=$(git rev-parse --show-toplevel); D=$WT/conformance/unify/price_form2/runs/$W
[ "$MODE" = cal ] && D=$WT/conformance/unify/price_form2/cal/$W
[ -n "${PF2_DIR:-}" ] && D=$PF2_DIR
mkdir -p "$D"; OUTF=$D/$C.json
[ -s "$OUTF" ] && { echo "$W $C on disk"; exit 0; }
case $W in P|Pgold) M=0;; d6) M=8;; d7) M=20;; d9) M=85;; esac
BIN=build_native/l2gpu
export PF2_PAUSE=${PF2_PAUSE:-82:72}
while :; do
  if [ "$MODE" = cal ]; then
    ~/.local/bin/grace-sched run --owner holon --kind "l2gpu PRICE-FORM-2 $W cal $C slice 0" --peak 2 --priority low --timeout 14400 --wait 86400 -- \
      ./pf2_job.sh "$D/$C.therm.txt" node calrun.mjs 0 $M 0 $RULE --bin $BIN --out "$OUTF.tmp" > /dev/null
  elif [ "$MODE" = level ]; then
    ~/.local/bin/grace-sched run --owner holon --kind "l2gpu PRICE-FORM-2 $W $C slice 0" --peak 2 --priority low --timeout 14400 --wait 86400 -- \
      ./pf2_job.sh "$D/$C.therm.txt" env L2GPU_BIN=$BIN node l2gpu_run.mjs 0 $M 0 $RULE --budget 365000000 --seed $(date +%s) --out "$OUTF.tmp" > /dev/null
  else
    ~/.local/bin/grace-sched run --owner holon --kind "l2gpu PRICE-FORM-2 $W $C slice 0" --peak 2 --priority low --timeout 14400 --wait 86400 -- \
      ./pf2_job.sh "$D/$C.therm.txt" env L2GPU_BIN=$BIN node l2gpu_run.mjs 0 $M 0 0 --rule $RULE --budget 365000000 --seed $(date +%s) --out "$OUTF.tmp" > /dev/null
  fi
  rc=$?
  [ $rc -eq 75 ] && { sleep 90; continue; }
  break
done
[ $rc -ne 0 ] && { echo "$W $C FAILED rc $rc"; rm -f "$OUTF.tmp"; exit $rc; }
node -e '
const fs=require("fs");const [f,w,c,rule,mode]=process.argv.slice(1);const r=JSON.parse(fs.readFileSync(f));
const m={world:w,cell:c,rule,mode,finished:new Date().toISOString(),void:r.void,
 stakes:["PRICE-FORM-2 (frozen c71748fd)","PRICE-FORM-1 L2 amendment (0cf508a3)","SPEC_L2 amendment 3 (05efa669)","certification, outcome (g) (676ec4e1)"],
 kernel_digest:r.kernel_digest,gpu_digest:r.gpu_digest};
fs.writeFileSync(f.replace(/\.json\.tmp$/,".meta.json"),JSON.stringify(m)+"\n");' "$OUTF.tmp" "$W" "$C" "$RULE" "$MODE"
mv "$OUTF.tmp" "$OUTF"
v=$(node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(r.void?"VOID":"ok", r.points, (r.pv||r.cal).map(x=>x.toFixed(10)).join(" "), r.secs.toFixed(0)+"s")' "$OUTF")
echo "$W $C $RULE $v"
cd "$WT" && git add "$D/$C.json" "$D/$C.meta.json" "$D/$C.therm.txt" && git commit -q -m "PRICE-FORM-2 $W $C ($RULE): $v

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017sG7j8oBbbo1zR8GB78h8S" && echo committed
case "$v" in VOID*) exit 3;; esac
