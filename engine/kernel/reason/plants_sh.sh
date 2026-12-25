#!/usr/bin/env bash
# plants_sh.sh: planted faults in m6_sh.mjs. Each plant is a changed copy of m6_sh.mjs (one exact text replaced, the
# replacement checked to happen once); the test it belongs to is run on the copy and must exit red. The slot is taken
# once a plant, inside the loop (SLOT overrides the command, e.g. SLOT="nice -n 19" when the slot does not come).
#   usage: bash plants_sh.sh [work dir]    (default: $TMPDIR or /tmp, under m6_sh_plants)
#   i    the error of S taken unpaired: sqrt(var(a) + S^2 var(c)) / (sqrt(n) mean(c)), the covariance of a and c dropped
#   i    the bootstrap draws M's windows apart from P's and B's (a second index)
#   iii  the bootstrap's seed read and ignored
#   ii   the planted file's exchange undone by the script (M sorted the way P is, so the pairing comes back)
set -u
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
work="${1:-${TMPDIR:-/tmp}/m6_sh_plants}"
slot="${SLOT:-env SLOTS=2 /home/user/sched/bin/slot}"
mkdir -p "$work"
caught=0; total=0
plant() { # name test old new
  local name="$1" test="$2" old="$3" new="$4" dir="$work/$1"
  mkdir -p "$dir"
  if ! node -e '
    const fs = require("fs"); const [src, dst, o, n] = process.argv.slice(1);
    const s = fs.readFileSync(src, "utf8"); const c = s.split(o).length - 1;
    if (c !== 1) { console.error(`the text to replace is found ${c} times`); process.exit(3); }
    fs.writeFileSync(dst, s.replace(o, n));' "$here/m6_sh.mjs" "$dir/m6_sh.mjs" "$old" "$new"; then
    echo "{\"plant\":\"$name\",\"test\":\"$test\",\"caught\":false,\"why\":\"not planted\"}"; total=$((total + 1)); return
  fi
  local out rc
  out=$($slot node "$here/m6_sh_test.mjs" --only "$test" --sh "$dir/m6_sh.mjs" --work "$work/w") ; rc=$?
  total=$((total + 1))
  if [ "$rc" -ne 0 ]; then caught=$((caught + 1)); c=true; else c=false; fi
  echo "{\"plant\":\"$name\",\"test\":\"$test\",\"caught\":$c,\"exit\":$rc}"
  echo "$out" | head -c 400; echo
}
plant unpaired-delta i 'se_delta: sd(d) / (Math.sqrt(n) * cm),' 'se_delta: Math.sqrt(sd(a) ** 2 + S * S * sd(c) ** 2) / (Math.sqrt(n) * cm),'
plant boot-unpaired i 'sp = sp + P[j]; sm = sm + M[j];' 'sp = sp + P[j]; sm = sm + M[Number(next() % nb)];'
plant seed-ignored iii 'let st = U64(BigInt(seed));' 'let st = U64(BigInt(20261225));'
plant pairing-restored ii "const col = (n) => Float64Array.from(rows, (r) => r[idx[n]]);" "const col = (n) => { const a = Float64Array.from(rows, (r) => r[idx[n]]); if (n === 'M') { const P = Float64Array.from(rows, (r) => r[idx.P]); const c = Array.from(a, (m, i) => P[i] - m).sort((x, y) => x - y); return Float64Array.from(P, (p, i) => p - c[i]); } return a; };"
echo "{\"plants\":$total,\"caught\":$caught}"
[ "$caught" -eq "$total" ]
