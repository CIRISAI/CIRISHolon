#!/usr/bin/env bash
# Planted faults for d1_share.mjs and u1_bar.mjs (plan rows R28, R29). The two tools and their tests are copied to
# one scratch directory; the copy with no plant runs first and must be green; then each plant changes one text of one
# tool (matching exactly once), both tests run through the slot wrapper (each plant takes the slot once), and the
# file is restored. A plant is caught when either test exits red.
# usage: plants_d1u1.sh [scratch dir]
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SCRATCH="${1:-$(mktemp -d)}"
SLOT="${SLOT:-/home/user/sched/bin/slot}"
FILES=(d1_share.mjs d1_share.test.mjs u1_bar.mjs u1_bar.test.mjs)

# name ~ file ~ text ~ planted text
PLANTS=(
  "S formed as (P - R) / (P - D)~d1_share.mjs~(P.bits[c] - D.bits[c]) / (P.bits[c] - R.bits[c])~(P.bits[c] - R.bits[c]) / (P.bits[c] - D.bits[c])"
  "the bar's half taken strictly~d1_share.mjs~return s.inside >= 0.5 && s.start < s.inside;~return s.inside > 0.5 \&\& s.start < s.inside;"
  "the start clause dropped~d1_share.mjs~return s.inside >= 0.5 && s.start < s.inside;~return s.inside >= 0.5;"
  "the bar line on the windows' P~d1_share.mjs~for (const k of ['a', 'b']) out.push(barLine(k, shares(P, R[k], D[k])));~for (const k of ['a', 'b']) out.push(barLine(k, shares(Pw ?? P, R[k], D[k])));"
  "arm (b)'s share read against arm (a)'s R~d1_share.mjs~const s = shares(p, R[k], D[k]);~const s = shares(p, R.a, D[k]);"
  "the counts not checked~d1_share.mjs~if (R[k].count[c] !== D[k].count[c] || R[k].count[c] !== R.a.count[c]) {~if (false) {"
  "English among the wide scripts~u1_bar.mjs~export const WIDE = SCRIPTS.slice(1);~export const WIDE = SCRIPTS.slice(0, 6);"
  "level taken as under~u1_bar.mjs~const under3 = SCRIPTS.filter((s) => f3[s].bits < a3[s].bits);~const under3 = SCRIPTS.filter((s) => f3[s].bits <= a3[s].bits);"
  "the first clause against utf8 f~u1_bar.mjs~const f3 = arms['code3 f'], a8 = arms['utf8 a'], a3 = arms['code3 a'];~const f3 = arms['code3 f'], a8 = arms['utf8 f'], a3 = arms['code3 a'];"
  "the first bar at four~u1_bar.mjs~met: under8.length >= 5 && under3.length >= 6,~met: under8.length >= 4 \&\& under3.length >= 6,"
  "English's cost with its sign turned~u1_bar.mjs~english: f3.English.bits - a8.English.bits,~english: a8.English.bits - f3.English.bits,"
  "chars not compared~u1_bar.mjs~for (const k of ARMS) if (arms[k][s].chars !== c) throw~for (const k of ARMS) if (false) throw"
  "a missing arm let through~u1_bar.mjs~if (!arms[k]) throw new Error(\`no lines of arm \${k}\`);~if (!arms[k]) continue;"
)

mkdir -p "$SCRATCH"
for f in "${FILES[@]}"; do cp "$HERE/$f" "$SCRATCH/$f"; done
runtests() { (cd "$SCRATCH" && SLOTS=2 "$SLOT" bash -c 'node d1_share.test.mjs && node u1_bar.test.mjs') >"$1" 2>&1; }
if runtests "$SCRATCH/plant_0.log"; then echo "control green"; else echo "CONTROL RED: see $SCRATCH/plant_0.log"; exit 2; fi
caught=0; idx=0
for p in "${PLANTS[@]}"; do
  IFS='~' read -r name file old new <<<"$p"
  new="${new//\\/}"; old="${old//\\/}"
  n=$(grep -cF -- "$old" "$SCRATCH/$file")
  if [ "$n" -ne 1 ]; then echo "PLANT TEXT MATCHES $n TIMES: $name"; exit 2; fi
  body="$(cat "$HERE/$file"; printf x)"; body="${body%x}"
  printf '%s' "${body/"$old"/"$new"}" >"$SCRATCH/$file"
  if cmp -s "$HERE/$file" "$SCRATCH/$file"; then echo "PLANT NOT APPLIED: $name"; exit 2; fi
  idx=$((idx + 1)); log="$SCRATCH/plant_$idx.log"
  runtests "$log"; rc=$?
  cp "$HERE/$file" "$SCRATCH/$file"
  if [ "$rc" -ne 0 ]; then echo "caught: $name -- $(grep -m1 -E 'Error|assert|refus' "$log" | head -c 120)"; caught=$((caught + 1)); else echo "MISSED: $name"; fi
done
echo "$caught of ${#PLANTS[@]} plants caught"
[ "$caught" -eq "${#PLANTS[@]}" ]
