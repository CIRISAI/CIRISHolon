#!/usr/bin/env bash
# PRICE-FORM-3 (conformance/unify/PRICE_FORM3_STAKE.md, frozen 2026-12-31): the run, in the stake's order.
# usage: pf3.sh provenance | pins | lists | pregate | cells | plants | read | all
# env:   PF3_REF     the referee's binary:    cargo build --release -p holon-kernel-ref --example pf3_ref
#        PF3_PINL2   the pin writer's binary: cargo build --release -p holon-kernel-ref --example pinl2
#        PF3_WORK    lists and outputs (default ../build_pf3, ignored by git)
#        PF3_REC     the records (default conformance/unify/price_form3)
#        PF3_LADDER, PF3_ARM, PF3_PLANT_N   the cells. The defaults are the staked ones; any other value is a test,
#                    and the read then says so.
#        wasm-tools on PATH, for plant Q5's kernel.
# Every program runs under nice -n 19 with PF3_THREADS threads (default 4), one at a time.
# Gates before reads: no cell is run until the pins and every list's gates are green, and the run stops at the first
# cell with a gate red or absent.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../.." && pwd)
cert=f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac
kernel="$here/../certified/$cert.wasm"
work=${PF3_WORK:-$here/../build_pf3}
recroot=${PF3_REC:-$root/conformance/unify/price_form3}
rec="$recroot/runs"
pl="$recroot/plants"
ladder=${PF3_LADDER:-20 24 28 32}
arm=${PF3_ARM:-24}
pn=${PF3_PLANT_N:-20}
threads=${PF3_THREADS:-4}
ref=${PF3_REF:?the referee binary}
host="$here/pf3_host.mjs"
N="nice -n 19"
mkdir -p "$work" "$rec" "$pl"
top=${ladder##* }

sha() { sha256sum "$1" | cut -d' ' -f1; }
field() { grep -o "\"$2\": \"[0-9a-f]*\"" "$1" | cut -d'"' -f4; }
gates() { "$ref" gates "$@"; }
# every gate of a gates file but the plant's line Q6 is green; the lines that are not are printed
allgreen() { # file where
  local bad
  bad=$(grep -v '^Q6 ' "$1" | grep -v -E '^[A-Za-z0-9]+ green( |$)' || true)
  if [ -n "$bad" ]; then
    echo "$bad" >&2
    echo "a gate is red or absent $2: no further cell is run" >&2
    exit 4
  fi
}

# what the run is made with: taken before anything is written, so the count of changes is the worktree's own
provenance() {
  local head changes
  head=$(git -C "$root" rev-parse HEAD)
  changes=$(git -C "$root" status --porcelain | wc -l) # counted before this record is written
  { echo '{'
    echo '"what": "PRICE-FORM-3 provenance: what the run is made with",'
    echo "\"commit\": \"$head\","
    echo "\"uncommitted_changes\": $changes,"
    echo "\"pf3_ref_sha256\": \"$(sha "$ref")\","
    echo "\"pinl2_sha256\": \"$(sha "${PF3_PINL2:?the pin writer binary}")\","
    echo "\"host_sha256\": \"$(sha "$host")\","
    echo "\"driver_sha256\": \"$(sha "$here/pf3.sh")\","
    echo "\"kernel_sha256\": \"$(sha "$kernel")\","
    echo "\"rustc\": \"$(rustc --version)\","
    echo "\"node\": \"$(node --version)\","
    echo "\"wasm_tools\": \"$(wasm-tools --version)\","
    echo "\"cores\": $(nproc),"
    echo "\"threads\": $threads,"
    echo "\"ladder\": \"$ladder\","
    echo "\"arm\": $arm,"
    echo "\"started_utc\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\""
    echo '}'; } > "$rec/provenance.json"
  cat "$rec/provenance.json"
}

# G1 (ii): the referee built for this run writes the certification pins again, into a directory of the run
pins_record() { # fresh-dir committed-pinsl2 committed-pinsl2j record seconds
  local ea=false eb=false
  cmp -s "$1/pinsl2.json" "$2" && ea=true
  cmp -s "$1/pinsl2j.json" "$3" && eb=true
  printf '{\n"what": "PRICE-FORM-3 pins: the referee of this run writes the certification pins again",\n"pinsl2_sha256": "%s",\n"pinsl2j_sha256": "%s",\n"pinsl2_equal": %s,\n"pinsl2j_equal": %s,\n"secs": %s\n}\n' \
    "$(sha "$1/pinsl2.json")" "$(sha "$1/pinsl2j.json")" $ea $eb "$5" > "$4"
}
pins() {
  local d="$work/pins" t0=$SECONDS
  rm -rf "${d:?}"; mkdir -p "$d"
  L2_PINS_DIR="$d" L2_THREADS=$threads $N "${PF3_PINL2:?the pin writer binary}" | tail -n 1
  L2_PINS_DIR="$d" L2_THREADS=$threads $N "$PF3_PINL2" j | tail -n 1
  pins_record "$d" "$here/../pinsl2.json" "$here/../pinsl2j.json" "$rec/pins.json" $((SECONDS - t0))
  cat "$rec/pins.json"
}

# the lists, with G3's and G6's readings (the calibration pass); each digest taken again by another program
lists() {
  local n
  for n in $ladder; do
    $N "$ref" list "$n" "$work/list_n$n.bin" "$rec/list_n$n.json" --threads "$threads"
    test "$(sha "$work/list_n$n.bin")" = "$(field "$rec/list_n$n.json" list_sha256)"
  done
}

# gates before reads: the kernel's digest, the pins and every gate a list alone decides (G2's digest and count, G3,
# G4, G5, G6) are green before any point is evaluated
pregate() {
  local n f
  for n in $ladder; do
    f="$work/pregate_n$n.txt"
    $N node "$host" --wasm "$kernel" --list "$work/list_n$n.bin" --fac-k 2 --record "$work/pregate_n$n.json" --gates-only > /dev/null
    gates "$rec/list_n$n.json" "$work/pregate_n$n.json" - "$rec/pins.json" | { grep -E '^(G1i|G1ii|G2digest|G2count|G3|G4|G5|G6) ' || true; } > "$f"
    sed "s/^/n = $n: /" "$f"
    test "$(wc -l < "$f")" = 8
    allgreen "$f" "before the cells at n = $n"
  done
}

# one cell: the kernel at every point, then the referee's twin on the same list and outputs, then its gates
cell() { # n fac_k
  local n=$1 k=$2 o="$work/out_n${1}_k$2.bin" f="$work/gates_n${1}_k$2.txt"
  $N node "$host" --wasm "$kernel" --list "$work/list_n$n.bin" --fac-k "$k" --out "$o" --record "$rec/cell_n${n}_k$k.json" --threads "$threads"
  $N "$ref" twin "$work/list_n$n.bin" "$k" "$o" "$rec/twin_n${n}_k$k.json" --threads "$threads"
  # the plants' cell keeps its outputs for Q13
  if [ "$n" != "$pn" ] || [ "$k" != 2 ]; then rm -f "${o:?}"; fi
  gates "$rec/list_n$n.json" "$rec/cell_n${n}_k$k.json" "$rec/twin_n${n}_k$k.json" "$rec/pins.json" > "$f"
  allgreen "$f" "at n = $n fac_k = $k"
}
cells() { # the ten cells, smallest first
  local n k ks
  for n in $ladder; do
    ks="2 3"; [ "$n" = "$arm" ] && ks="0 1 2 3"
    for k in $ks; do cell "$n" "$k"; done
  done
}

# the device plants, each on a cell of this grid; a plant reads as stated when every line it names is found
plants() {
  local W="$work/plants" L="$work/list_n$pn.bin" LR="$rec/list_n$pn.json"
  mkdir -p "$W"
  : > "$pl/DEVICE.txt"
  declare -A V=()
  says() { # name file pattern..   a plant with two clauses reads as stated when both do
    local q=$1 f=$2 v="reads as stated" p
    shift 2
    for p in "$@"; do grep -q -E "$p" "$f" || v="FAILS"; done
    { echo "== $q: $v"; { grep -v ' absent' "$f" || true; } | sed 's/^/   /'; } | tee -a "$pl/DEVICE.txt"
    local base=${q%%-*}
    if [ "$v" = FAILS ] || [ "${V[$base]:-}" = FAILS ]; then V[$base]=FAILS; else V[$base]="reads as stated"; fi
  }
  # a plant's stated number, checked as a number: the line "CHECK <name> met" is added where the awk test holds
  check() { # file name awk-condition
    local line
    line=$(awk -v n="$pn" "$3 { ok = 1 } END { print \"CHECK $2 \" (ok ? \"met\" : \"NOT MET\") }" "$1")
    echo "$line" >> "$1"
  }

  # Q1: one pyramid of one quadrant left out of the list
  $N "$ref" list "$pn" "$W/q1.bin" "$pl/q1_list.json" --plant q1 --threads "$threads"
  $N node "$host" --wasm "$kernel" --list "$W/q1.bin" --fac-k 2 --record "$pl/q1_cell.json" --gates-only
  gates "$pl/q1_list.json" "$pl/q1_cell.json" - - > "$pl/q1_gates.txt"
  check "$pl/q1_gates.txt" "the-count-is-168n3-less-n3" '$1 == "G2count" && $2 == "red" && $3 == 167 * n * n * n && $5 == 168 * n * n * n'
  check "$pl/q1_gates.txt" "the-volume-is-short-by-more-than-1e-8" '$1 == "G4" && $2 == "red" && $6 + 0 < -1e-8'
  says Q1 "$pl/q1_gates.txt" '^G2count red' '^G4 red' '^CHECK the-count-is-168n3-less-n3 met' '^CHECK the-volume-is-short-by-more-than-1e-8 met'
  rm -f "${W:?}/q1.bin"

  # Q2: the first direction's radius times 1 + 1e-6, before its points and weights are formed
  $N "$ref" list "$pn" "$W/q2.bin" "$pl/q2_list.json" --plant q2 --threads "$threads"
  gates "$pl/q2_list.json" - - - > "$pl/q2_gates.txt"
  check "$pl/q2_gates.txt" "s-is-above-1e-6-at-direction-0" '$1 == "G3" && $2 == "red" && $5 + 0 > 1e-6 && $8 == "0,"'
  says Q2 "$pl/q2_gates.txt" '^G3 red' '^CHECK s-is-above-1e-6-at-direction-0 met'
  rm -f "${W:?}/q2.bin"

  # Q3: one weight of the list file raised by one ulp after it is written
  node -e 'const fs = require("fs"); const [f, g] = process.argv.slice(1); const b = fs.readFileSync(f);
    const o = 32 + 40 * Number(b.readBigUInt64LE(16)) + 24; b.writeBigUInt64LE(b.readBigUInt64LE(o) + 1n, o); fs.writeFileSync(g, b);' "$L" "$W/q3.bin"
  $N node "$host" --wasm "$kernel" --list "$W/q3.bin" --fac-k 2 --record "$pl/q3_cell.json" --gates-only
  gates "$LR" "$pl/q3_cell.json" - - > "$pl/q3_gates.txt"
  echo "bytes differing between the list and the planted copy: $(cmp -l "$L" "$W/q3.bin" | wc -l)" >> "$pl/q3_gates.txt"
  says Q3 "$pl/q3_gates.txt" '^G2digest red' '^bytes differing between the list and the planted copy: [1-8]$'
  rm -f "${W:?}/q3.bin"

  # Q4: the cell at fac 1/8 run at fac 1/4; then the same with the header's read-back spoofed
  $N node "$host" --wasm "$kernel" --list "$L" --fac-k 3 --record "$pl/q4_cell.json" --threads "$threads" --plant q4
  gates "$LR" "$pl/q4_cell.json" - - > "$pl/q4_gates.txt"
  says Q4-header "$pl/q4_gates.txt" '^G2header red'
  $N node "$host" --wasm "$kernel" --list "$L" --fac-k 3 --out "$W/q4s.bin" --record "$pl/q4s_cell.json" --threads "$threads" --plant q4spoof
  $N "$ref" twin "$L" 3 "$W/q4s.bin" "$pl/q4s_twin.json" --threads "$threads"
  gates "$LR" "$pl/q4s_cell.json" "$pl/q4s_twin.json" - > "$pl/q4s_gates.txt"
  check "$pl/q4s_gates.txt" "more-than-0-points-differ" '$1 == "G1iii" && $2 == "red" && $7 + 0 > 0'
  says Q4-spoofed "$pl/q4s_gates.txt" '^G2header green' '^G1iii red' '^CHECK more-than-0-points-differ met'
  rm -f "${W:?}/q4s.bin"

  # Q5: a kernel assembled from the sources at 676ec4e1 with the 0.25 of $b2_point's quadrupole changed in its last
  # place; the same build unplanted gives the certified digest
  local K="$W/q5"
  rm -rf "${K:?}"; mkdir -p "$K/a"
  git -C "$root" archive 676ec4e1 engine/kernel/src engine/kernel/build.sh | tar -x -C "$K/a"
  (cd "$K/a/engine/kernel" && ./build.sh src "$K/control.wasm") > "$K/control.log"
  cp -r "$K/a/engine/kernel/src" "$K/src"
  sed -i 's/^      (f64.div (f64.mul (f64.const 0.25) (f64.sub (local.get \$r2) (f64.mul (f64.mul (f64.const 3.0) (local.get \$lj)) (local.get \$lj))))/      (f64.div (f64.mul (f64.const 0x1.0000000000001p-2) (f64.sub (local.get $r2) (f64.mul (f64.mul (f64.const 3.0) (local.get $lj)) (local.get $lj))))/' "$K/src/c0_beat2.wat"
  (cd "$K/a/engine/kernel" && ./build.sh "$K/src" "$K/planted.wasm") > "$K/planted.log"
  { echo "the build unplanted: $(sha "$K/control.wasm")"; echo "the build planted:   $(sha "$K/planted.wasm")"
    echo "lines of c0_beat2.wat changed: $(diff "$K/a/engine/kernel/src/c0_beat2.wat" "$K/src/c0_beat2.wat" | grep -c '^>')"
    { diff "$K/a/engine/kernel/src/c0_beat2.wat" "$K/src/c0_beat2.wat" || true; } | grep '^[<>]' | sed 's/^\([<>]\) */\1 /'; } > "$pl/q5_kernels.txt"
  test "$(sha "$K/control.wasm")" = "$cert"
  test "$(sha "$K/planted.wasm")" != "$cert"
  test "$(diff "$K/a/engine/kernel/src/c0_beat2.wat" "$K/src/c0_beat2.wat" | grep -c '^>')" = 1
  $N node "$host" --wasm "$K/planted.wasm" --list "$L" --fac-k 2 --record "$pl/q5_cell.json" --threads "$threads" || [ $? = 3 ]
  gates "$LR" "$pl/q5_cell.json" - - > "$pl/q5_gates.txt"
  says Q5-digest "$pl/q5_gates.txt" '^G1i red'
  $N node "$host" --wasm "$K/planted.wasm" --list "$L" --fac-k 2 --out "$W/q5b.bin" --record "$pl/q5b_cell.json" --threads "$threads" --plant q5
  $N "$ref" twin "$L" 2 "$W/q5b.bin" "$pl/q5b_twin.json" --threads "$threads"
  gates "$LR" "$pl/q5b_cell.json" "$pl/q5b_twin.json" - > "$pl/q5b_gates.txt"
  check "$pl/q5b_gates.txt" "more-than-0-points-differ" '$1 == "G1iii" && $2 == "red" && $7 + 0 > 0'
  says Q5-bits "$pl/q5b_gates.txt" '^G1iii red' '^CHECK more-than-0-points-differ met'
  rm -f "${W:?}/q5b.bin"; rm -rf "${K:?}"

  # Q6: C1 with the hidden slow mode, at the ladder's top
  gates "$rec/list_n$top.json" - - - > "$pl/q6_gates.txt"
  says Q6 "$pl/q6_gates.txt" '^Q6 red'

  # Q13: the referee's twin with its plant S1Shift, on the unplanted list and the cell's own outputs
  $N "$ref" twin "$L" 2 "$work/out_n${pn}_k2.bin" "$pl/q13_twin.json" --threads "$threads" --plant s1shift
  gates "$LR" "$rec/cell_n${pn}_k2.json" "$pl/q13_twin.json" - > "$pl/q13_gates.txt"
  check "$pl/q13_gates.txt" "more-than-0-points-differ" '$1 == "G1iii" && $2 == "red" && $7 + 0 > 0'
  says Q13 "$pl/q13_gates.txt" '^G1iii red' '^CHECK more-than-0-points-differ met'

  # Q14: one hexadecimal digit changed in a copy of the committed pinsl2.json
  node -e 'const fs = require("fs"); const [f, g] = process.argv.slice(1); const s = fs.readFileSync(f, "latin1");
    const m = /[0-9a-f]{16}/.exec(s); const i = m.index + 15; fs.writeFileSync(g, s.slice(0, i) + (s[i] === "0" ? "1" : "0") + s.slice(i + 1), "latin1");' "$here/../pinsl2.json" "$W/q14_pinsl2.json"
  pins_record "$work/pins" "$W/q14_pinsl2.json" "$here/../pinsl2j.json" "$pl/q14_pins.json" 0
  gates - - - "$pl/q14_pins.json" > "$pl/q14_gates.txt"
  echo "bytes differing between the committed pinsl2.json and the copy: $(cmp -l "$here/../pinsl2.json" "$W/q14_pinsl2.json" | wc -l)" >> "$pl/q14_gates.txt"
  says Q14 "$pl/q14_gates.txt" '^G1ii red' '^bytes differing between the committed pinsl2.json and the copy: 1$'
  rm -f "${W:?}/q14_pinsl2.json"

  # Q15: one quadrant's directions left out of the principal value
  $N node "$host" --wasm "$kernel" --list "$L" --fac-k 2 --record "$pl/q15_cell.json" --gates-only --plant q15
  gates "$LR" "$pl/q15_cell.json" - - > "$pl/q15_gates.txt"
  says Q15 "$pl/q15_gates.txt" '^G5 red'

  # Q18: the first box's l written at t / 2, its weights unchanged
  $N "$ref" list "$pn" "$W/q18.bin" "$pl/q18_list.json" --plant q18 --threads "$threads"
  $N node "$host" --wasm "$kernel" --list "$W/q18.bin" --fac-k 2 --record "$pl/q18_cell.json" --gates-only
  gates "$pl/q18_list.json" "$pl/q18_cell.json" - - > "$pl/q18_gates.txt"
  check "$pl/q18_gates.txt" "C1-is-further-than-1e-8-from-exact" '$1 == "G6" && $2 == "red" && ($5 + 0 > 1e-8 || $5 + 0 < -1e-8)'
  says Q18 "$pl/q18_gates.txt" '^G6 red' '^G2count green' '^G4 green' '^CHECK C1-is-further-than-1e-8-from-exact met'
  rm -f "${W:?}/q18.bin" "${work:?}/out_n${pn}_k2.bin"

  local q
  { echo '{'; echo '"what": "PRICE-FORM-3 device plants, each on a cell of this grid",'
    for q in Q1 Q2 Q3 Q4 Q5 Q6 Q13 Q14 Q15 Q18; do echo "\"$q\": \"${V[$q]:-absent}\","; done
    echo "\"cells\": \"n = $pn\""; echo '}'; } > "$pl/plants_device.json"
  cat "$pl/plants_device.json"

  # the synthetic plants, through the estimator's own code
  "$ref" plants "$pl/plants_synthetic.json" | tee "$pl/SYNTHETIC.txt" | tail -n 1
}

readit() {
  "$ref" read "$rec" "$pl" --ladder "${ladder// /,}" --arm "$arm" | tee "$recroot/READ.txt"
}

# a step, with its wall time and the processor time of everything the driver has run so far
step() {
  local t0=$SECONDS
  "$@"
  times > "$work/times.txt" # in this shell: a subshell would read its own, empty, count
  echo "$1: $((SECONDS - t0)) s of wall time; the driver's children so far, user and system: $(tail -n 1 "$work/times.txt")" | tee -a "$recroot/TIMES.txt"
}

case "${1:-}" in
  provenance) provenance ;;
  pins) pins ;;
  lists) lists ;;
  pregate) pregate ;;
  cells) cells ;;
  plants) plants ;;
  read) readit ;;
  all)
    provenance # before any other file of the run is written
    : > "$recroot/TIMES.txt"
    step pins; step lists; step pregate; step cells; step plants; step readit ;;
  *) echo "usage: pf3.sh provenance|pins|lists|pregate|cells|plants|read|all" >&2; exit 2 ;;
esac
