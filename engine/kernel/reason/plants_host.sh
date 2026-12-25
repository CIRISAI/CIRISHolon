#!/usr/bin/env bash
# plants_host.sh: one planted fault for each test of host_rsn_test.mjs. Each plant is a changed copy of host_rsn.mjs
# (one exact text replaced, the replacement checked to happen once); the test it belongs to is run on the copy and
# must exit red. Every run takes the slot once, inside the loop.
#   usage: bash plants_host.sh [work dir]    (default: $TMPDIR or /tmp, under host_rsn_plants)
#   a  the hand-over turns the chart one place too far: tau[f] read as tau[(f + 1) % 3]
#   b  A written transposed at R1's strides: A[j][i][m] at 1024 j + 32 m + i
#   c  the arm protocol steps byte t before it reads the logits that predict byte t
#   d  law exits 0 on a refusal
#   e  the bound off by one: a stage equal to --stages accepted (stage > nS in place of stage >= nS)
#   f  the SHA256SUMS line read and never compared: a renamed stage file runs
#   g  the bits file's sum columns written one framing over for alone (alone's sums are h<T-1>'s)
#   h  one window's line dropped from the bits file (the eighth)
set -u
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
work="${1:-${TMPDIR:-/tmp}/host_rsn_plants}"
slot="${SLOT:-/home/user/sched/bin/slot}"
mkdir -p "$work"
caught=0; total=0
plant() { # name test old new
  local name="$1" test="$2" old="$3" new="$4" dir="$work/$1"
  mkdir -p "$dir"
  if ! node -e '
    const fs = require("fs"); const [src, dst, o, n] = process.argv.slice(1);
    const s = fs.readFileSync(src, "utf8"); const c = s.split(o).length - 1;
    if (c !== 1) { console.error(`the text to replace is found ${c} times`); process.exit(3); }
    fs.writeFileSync(dst, s.replace(o, n));' "$here/host_rsn.mjs" "$dir/host_rsn.mjs" "$old" "$new"; then
    echo "{\"plant\":\"$name\",\"test\":\"$test\",\"caught\":false,\"why\":\"not planted\"}"; total=$((total + 1)); return
  fi
  local t0 out rc
  t0=$(date +%s.%N)
  out=$(SLOTS=2 "$slot" node "$here/host_rsn_test.mjs" --only "$test" --host "$dir/host_rsn.mjs" --wasm "$here/../kernel_rsn.wasm" --work "$work/w") ; rc=$?
  total=$((total + 1))
  if [ "$rc" -ne 0 ]; then caught=$((caught + 1)); c=true; else c=false; fi
  echo "{\"plant\":\"$name\",\"test\":\"$test\",\"caught\":$c,\"exit\":$rc,\"seconds\":$(echo "$(date +%s.%N) - $t0" | bc)}"
  echo "$out" | head -c 600; echo
}
plant turn-off-by-one a 'tf = tau[f];' 'tf = tau[(f + 1) % 3];'
plant a-transposed b 'f64[at(O.A, 1024 * j + 32 * i + m)]' 'f64[at(O.A, 1024 * j + 32 * m + i)]'
plant step-before-read c '    if (X.r_logits() !== 256) ref.logits++;
    onByte(t, lg);
    if (X.r_step(rec[t]) < 0n) ref.step++;' '    if (X.r_step(rec[t]) < 0n) ref.step++;
    if (X.r_logits() !== 256) ref.logits++;
    onByte(t, lg);'
plant refusal-exits-0 d 'process.exit(r.ok === 1 ? 0 : 1);' 'process.exit(0);'
plant bound-off-by-one e 'stage >= nS) die(' 'stage > nS) die('
plant sums-not-compared f 'if (want[0] !== digest) die(' 'if (false && want[0] !== digest) die('
plant bits-sums-shifted g '...wsum.map((a) => g17(a[i]))' '...wsum.map((a, q) => g17(wsum[q === 0 ? 1 : q][i]))'
plant bits-line-dropped h '    for (let i = 0; i < Nh; i++) {
      const means' '    for (let i = 0; i < Nh; i++) {
      if (i === 7) continue;
      const means'
echo "{\"plants\":$total,\"caught\":$caught}"
[ "$caught" -eq "$total" ]
