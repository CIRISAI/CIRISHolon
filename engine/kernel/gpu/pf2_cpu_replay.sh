#!/bin/sh
# PRICE-FORM-2 amendment 3, the certification's replay on this machine: committed cells of the device replayed on the
# certified WASM kernel through pf2_replay.mjs, smallest first, one log a cell under price_form2/run3/; then the replay's
# own plants on the smallest cell of the group (one hex digit of the committed record changed; one setting of its rule
# changed), each of which must read DIFFERS. Skips a cell whose log is on disk.
# usage: pf2_cpu_replay.sh cal|run|gold [threads] [max points a cell] [--plants]
set -u
cd "$(dirname "$0")"
MODE=$1; T=${2:-4}; MAX=${3:-60000000}; PL=${4:-}
WT=$(git rev-parse --show-toplevel); R=$WT/conformance/unify/price_form2
K=$WT/engine/kernel/certified/f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac.wasm
case $MODE in cal) S=$R/cal/P; O=$R/run3/cal/P; M=cal;; run) S=$R/runs/P; O=$R/run3/runs/P; M=run;; gold) S=$R/gates/gold; O=$R/run3/gold; M=run;; *) exit 2;; esac
mkdir -p "$O"; W=$(mktemp -d)
for f in "$S"/*.json; do
  case $f in *.meta.json|*/level_*) continue;; esac
  node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1]));if(r.kernel_digest.startsWith("f48c20f7"))console.log(r.points,process.argv[1])' "$f"
done | sort -n > "$W/list"
if [ "$PL" = --plants ]; then
  f=$(head -1 "$W/list" | cut -d' ' -f2); c=$(basename "$f" .json)
  node -e '
const fs=require("fs");const [f,w,m]=process.argv.slice(1);const h=m==="cal"?"cal_hex":"tot";
const a=JSON.parse(fs.readFileSync(f));const x=a[h][0];a[h][0]=x.slice(0,-1)+(x.slice(-1)==="0"?"1":"0");fs.writeFileSync(w+"/byte.json",JSON.stringify(a));
const b=JSON.parse(fs.readFileSync(f));const r=(m==="cal"?b.rule:b.rule.split(",")).slice();r[2]="0.25"===String(r[2])?"0.5":"0.25";b.rule=m==="cal"?r.map(Number):r.join(",");fs.writeFileSync(w+"/setting.json",JSON.stringify(b));' "$f" "$W" "$MODE"
  for p in byte setting; do
    l=$(nice -n 19 node pf2_replay.mjs "$W/$p.json" $M --wasm "$K" --threads "$T")
    case $l in *DIFFERS*) echo "PLANT $p ($c) CAUGHT: $l";; *) echo "PLANT $p ($c) MISSED: $l";; esac
  done | tee "$O/plants.txt"
  rm -r "${W:?}"; exit 0
fi
while read -r pts f; do
  c=$(basename "$f" .json)
  [ -s "$O/$c.run3.json" ] && { echo "$c on disk"; continue; }
  [ "$pts" -gt "$MAX" ] && { echo "$c over $MAX points: not replayed"; continue; }
  nice -n 19 node pf2_replay.mjs "$f" $M --wasm "$K" --threads "$T" --out "$O/$c.run3.json" < /dev/null | tee "$O/$c.run3.txt"
done < "$W/list"
rm -r "${W:?}"
echo "$(cat "$O"/*.run3.txt | grep -c BIT-EQUAL) bit-equal, $(cat "$O"/*.run3.txt | grep -vc BIT-EQUAL) not"
