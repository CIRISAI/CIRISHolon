#!/usr/bin/env bash
# The law of S5a from its words in one call (briefs/EIGHT.md, part 8, B19): the word past second order of a folder's
# solves, the line heard on the slabs, the rows, the record, the module and the pins. PATH holds wasm-tools.
# usage: bash lay5a.sh [FOLDER [W]]  (from engine/kernel) FOLDER has list.json and solves.jsonl; past_runs/ if none.
#        W is what the far third grows by in the wider space; it is kept in past_runs/wide, and read there if none
set -euo pipefail
cd "$(dirname "$0")"
command -v wasm-tools > /dev/null || { echo "lay5a: wasm-tools is not on PATH"; exit 1; }
if [ $# -gt 0 ] && ! [ "$1" -ef past_runs ]; then cp "$1/list.json" "$1/solves.jsonl" past_runs/; fi
if [ $# -gt 1 ]; then echo "$2" > past_runs/wide; fi
wide=$(cat past_runs/wide)
# every place of the list has one good solve, or its number is told
node -e 'const r = (f) => require("fs").readFileSync(f, "utf8"), ids = new Set(JSON.parse(r("past_runs/list.json"))
  .map((p) => String(p.id))), all = r("past_runs/solves.jsonl").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const good = new Set(all.filter((s) => s.tier === "c" && s.why === 0 && ids.has(String(s.id)))
  .map((s) => String(s.id)));
console.log(`${good.size} of ${ids.size} places have a solve, ${all.length - good.size} lines are none or twice`);'
node past5a.mjs s5a_runs/past.json --wide "$wide" --folds
# the words are heard with no other word in the rows, so the line hangs on no word past second order
node words5a.mjs --hold s4f_runs/slabs4f.json --parts s4f_runs/words4f.json --told s5a_runs/slabs.json
line=$(node -p 'JSON.parse(require("fs").readFileSync("s5a_runs/slabs.json")).line.map((x) => x.toFixed(4))
  .join(",")')
node words5a.mjs --by "$line" --parts s4f_runs/words4f.json --out s5a_runs/arms.json
node map5a.mjs --arms s5a_runs/arms.json --inner s5a_runs/inner.json --lag s5a_runs/lag.json --past s5a_runs/past.json
node map5a.mjs --lay | tail -2
node map5a.mjs --check
bash build_s5a.sh | tail -1
sha256sum kernel_s5a.wasm map5a.bin map5a.json src_s5a/9n_numbers5.wat s5a_runs/*.json past_runs/* \
  s4f_runs/words4f.json s4f_runs/slabs4f.json > pins5a.sha256
echo "the law stands: $(cut -c1-64 pins5a.sha256 | head -1) is kernel_s5a.wasm"
