#!/usr/bin/env bash
# REASON R44, KW: the planted faults of the counted table's reader in WebAssembly (crate holon-count-wasm,
# table_time.mjs). The two crates and the host are copied to a workspace of their own; every test runs there on the
# unmutated copy first and must be green; then each plant edits the copy, runs the one test it must turn red, one slot
# an item, and puts the copy back. A plant is caught when its test is red by a failed test or a FAIL line, not by a build that breaks.
#   table_plants.sh <target dir> <table c5.knt> <native c5.knw> <windows.u8> <scoring text> [i/k: every k-th plant, from i]
set -uo pipefail
TD="${1:?target dir}"; TAB="${2:?table}"; KNW="${3:?native bits}"; WIN="${4:?windows}"; SC="${5:?scoring text}"; PART="${6:-1/1}"; I="${PART%/*}"; K="${PART#*/}"
HERE="$(cd "$(dirname "$0")" && pwd)"; ENGINE="$(cd "$HERE/../.." && pwd)"
SLOT=/home/user/sched/bin/slot; [ -x "$SLOT" ] || SLOT=env
MEAN=1.512135718
R="$(mktemp -d)"; trap 'rm -rf "${R:?}"' EXIT
fresh() {
  rm -rf "${R:?}/crates" "${R:?}/host"; mkdir -p "$R/crates" "$R/host"
  cp -r "$ENGINE/crates/holon-reason-train" "$ENGINE/crates/holon-count-wasm" "$R/crates/"
  cp "$HERE/table_time.mjs" "$R/host/"; cp "$ENGINE/Cargo.lock" "$ENGINE/rust-toolchain.toml" "$R/"
  printf '[workspace]\nresolver = "2"\nmembers = ["crates/holon-reason-train", "crates/holon-count-wasm"]\n' > "$R/Cargo.toml"
}
LIB=crates/holon-count-wasm/src/lib.rs; NT=crates/holon-reason-train/src/ntable.rs; HOST=host/table_time.mjs
export RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 CARGO_PROFILE_RELEASE_DEBUG=false
rust() { (cd "$R" && CARGO_TARGET_DIR="$TD/t" cargo test --offline --release -p holon-count-wasm --test count -- --test-threads=1 "$@"); }
wasm() { (cd "$R" && CARGO_TARGET_DIR="$TD/w" cargo build --offline --release -p holon-count-wasm --lib --target wasm32-unknown-unknown) && cp "$TD/w/wasm32-unknown-unknown/release/holon_count_wasm.wasm" "$R/m.wasm"; }
native() { (cd "$R" && CARGO_TARGET_DIR="$TD/t" cargo build --offline --release -p holon-count-wasm --example native_table) && cp "$TD/t/release/examples/native_table" "$R/native_table"; }
check() { node "$R/$HOST" check "$R/m.wasm" "$TAB" "$KNW" "$WIN" "$SC" $MEAN; }
both_check() { wasm && native || { echo "BUILD BROKEN"; return 1; }; "$R/native_table" bits "$TAB" "$WIN" "$R/n.knw" && KNW="$R/n.knw" check; }
built_check() { wasm || { echo "BUILD BROKEN"; return 1; }; check; }
timed() { node "$R/$HOST" time "$R/m.wasm" plain "$TAB" "$SC" "$R/native_table" "$R/time.json" 2000 3000 7; }
native_timed() { native || { echo "BUILD BROKEN"; return 1; }; timed; }
cold() { node "$R/$HOST" cold "$R/m.wasm" plain "$TAB" "$SC" "$R/cold.json" 3; }
# the verdict on made-up readings: <plain calls> <plain inside> <plain cold ms> <simd calls> <simd inside> <simd cold ms> <wanted last line>
verdict() {
  node -e '
    const fs=require("fs"),[d,...v]=process.argv.slice(1),n=v.map(Number);
    const e=(m)=>({median:m,lowest:m,highest:m,load:[0]});
    ["plain","simd128"].forEach((b,i)=>{const [c,s,ms]=n.slice(3*i,3*i+3);
      fs.writeFileSync(`${d}/t_${b}.json`,JSON.stringify({build:b,context:5,warm:100000,n:300000,readings:7,wasm_sha256:b,table_sha256:"t",rates:{"dist calls":e(c),"dist inside":e(s)}}));
      fs.writeFileSync(`${d}/c_${b}.json`,JSON.stringify({build:b,context:5,wasm_sha256:b,table_sha256:"t",parts:{total:e(ms)}}));});' "$R" "${@:1:6}"
  local got; got="$(node "$R/$HOST" bar "$R/t_plain.json" "$R/c_plain.json" "$R/t_simd128.json" "$R/c_simd128.json" | tail -1)"
  [ "$got" = "$7" ] || { echo "FAIL the verdict is '$got', not '$7'"; return 1; }
}
verdicts() {
  verdict 99999 200000 5 99999 200000 5 "KW bar: MISSED" &&
  verdict 100000 200000 5 90000 200000 5 "KW bar: MET (plain, a call a byte from the host)" &&
  verdict 100000 200000 100 90000 200000 5 "KW bar: MISSED" &&
  verdict 150000 200000 99 150000 200000 5 "KW bar: MET (plain and simd128, a call a byte from the host)"
}
# one slot for one item, whatever it builds and runs
export R TD TAB KNW WIN SC MEAN LIB NT HOST
export -f rust wasm native check both_check built_check timed native_timed cold verdict verdicts
item() { SLOTS=2 "$SLOT" bash -c '"$@"' item "$@"; }
unmutated() { for t in rust wasm native check both_check timed cold verdicts; do "$t" > "$R/out.txt" 2>&1 && echo "unmutated $t: green" || { echo "unmutated $t: RED"; tail -20 "$R/out.txt"; return 1; }; done; }
export -f unmutated

fresh
echo "== the unmutated copy"
item unmutated || exit 1
cp "$R/m.wasm" "$R/good.wasm"
caught=0; total=0; at=0
plant() { # name, file, from, to, test...
  local name="$1" file="$R/$2" from="$3" to="$4"; shift 4
  at=$((at + 1)); [ $((at % K)) -eq $((I % K)) ] || return 0
  total=$((total + 1))
  FROM="$from" TO="$to" node -e 'const fs=require("fs"),f=process.argv[1],s=fs.readFileSync(f,"utf8"),n=s.split(process.env.FROM).length-1;if(n!==1){console.error(`the line stands ${n} times`);process.exit(1)}fs.writeFileSync(f,s.split(process.env.FROM).join(process.env.TO))' "$file" || { echo "plant $name: NOT planted"; return; }
  if item "$@" > "$R/out.txt" 2>&1; then echo "plant $name: NOT caught by $*"; tail -5 "$R/out.txt"
  elif grep -qE '^FAIL|panicked at' "$R/out.txt"; then caught=$((caught + 1)); echo "plant $name: caught by $* ($(grep -m1 -A1 -E '^FAIL|panicked at' "$R/out.txt" | tr '\n' ' ' | cut -c1-190))"
  else echo "plant $name: red for another reason"; tail -8 "$R/out.txt"; fi
  fresh; cp "$R/good.wasm" "$R/m.wasm"
}
WINDOW='let mut st = Stream::new();'
SKIP_FROM=$'                let (a, b, n) = self.span(l, i);\n                let bytes = '
SKIP_TO=$'                if l == 2 {\n                    continue;\n                }\n                let (a, b, n) = self.span(l, i);\n                let bytes = '
plant window-not-cut "$LIB" "$WINDOW" 'let mut st = self.st;' rust window_bits_are_the_tables
plant window-not-cut-wasm "$LIB" "$WINDOW" 'let mut st = self.st;' built_check
plant length-two-skipped "$NT" "$SKIP_FROM" "$SKIP_TO" rust window_bits_are_the_tables
plant length-two-skipped-wasm "$NT" "$SKIP_FROM" "$SKIP_TO" built_check
plant dist-unnormalised "$NT" 'let d = n as f64 + u;' 'let d = n as f64;' rust dist_sums_to_one_and_holds_prob
plant dist-unnormalised-wasm "$NT" 'let d = n as f64 + u;' 'let d = n as f64;' built_check
plant each-builds-own-log2 "$LIB" '-libm::log2(p)' '-p.log2()' both_check
plant size-unchecked "$LIB" 'if size != b.len() || !same {' 'if !same {' rust a_bad_file_is_refused
plant size-unchecked-wasm "$LIB" 'if size != b.len() || !same {' 'if !same {' built_check
plant directory-unchecked "$LIB" 'if size != b.len() || !same {' 'if size != b.len() {' rust a_bad_file_is_refused
plant magic-unchecked "$LIB" 'if b.len() < 4 || &b[..4] != b"KNT1" {' 'if b.len() < 4 {' rust a_bad_file_is_refused
plant context-over-eight "$LIB" 'if c > CMAX {' 'if c > CMAX + 8 {' rust a_bad_file_is_refused
plant pointer-unchecked "$LIB" 'position(|&g| g == (ptr as usize, len))' 'position(|&g| g.1 >= len)' rust a_bad_file_is_refused
plant stream-does-not-move "$LIB" $'s += bits(d[b as usize]);\n            self.push(b);' 's += bits(d[b as usize]);' rust a_stream_inside_is_the_stream_by_calls
plant stream-does-not-move-wasm "$LIB" $'s += bits(d[b as usize]);\n            self.push(b);' 's += bits(d[b as usize]);' built_check
plant fewer-bytes-timed "$HOST" 'const bits = run(at, at + n);' 'const bits = run(at, at + n - 100);' timed
plant fewer-bytes-printed-by-native crates/holon-count-wasm/examples/native_table.rs 'let s = run(b);' 'let s = run(&b[100..]);' native_timed
plant no-throw-away "$HOST" 'run(0, warm);' '' timed
plant cold-scores-fewer "$HOST" 'else bits = probByCalls(x, text, 0, FIRST);' 'else bits = probByCalls(x, text, 0, FIRST - 100);' cold
# The arithmetic between the clock and the printed line: the statistic, the seconds, the rate, the cold time.
plant median-is-highest-in-time "$HOST" 'sorted(xs)[(xs.length - 1) / 2]' 'sorted(xs)[xs.length - 1]' timed
plant median-is-highest-in-cold "$HOST" 'sorted(xs)[(xs.length - 1) / 2]' 'sorted(xs)[xs.length - 1]' cold
plant lowest-is-highest "$HOST" 'lowest: Math.min(...xs)' 'lowest: Math.max(...xs)' timed
plant seconds-halved "$HOST" 'Number(process.hrtime.bigint() - t0) / 1e9' 'Number(process.hrtime.bigint() - t0) / 2e9' timed
plant seconds-doubled "$HOST" 'Number(process.hrtime.bigint() - t0) / 1e9' 'Number(process.hrtime.bigint() - t0) / 5e8' timed
plant rate-doubled "$HOST" 'rs.map((r) => r.bytes / r.seconds)' 'rs.map((r) => 2 * r.bytes / r.seconds)' timed
plant native-seconds-halved crates/holon-count-wasm/examples/native_table.rs 't0.elapsed().as_secs_f64()' 't0.elapsed().as_secs_f64() / 2.0' native_timed
plant compile-left-out-of-cold "$HOST" 'total: t5 - t0' 'total: t5 - t1' cold
plant cold-milliseconds-halved "$HOST" 'Number(process.hrtime.bigint()) / 1e6' 'Number(process.hrtime.bigint()) / 2e6' cold
plant cold-part-counted-twice "$HOST" 'copy: t3 - t2' 'copy: t3 - t1' cold
plant cold-whole-by-one-probability "$HOST" 'bits = distByCalls(x, text, 0, FIRST, out, v);' 'bits = probByCalls(x, text, 0, FIRST);' cold
plant whole-at-every-other-byte "$HOST" 'const b = text[i]; x.cw_dist(out);' 'const b = text[i]; if (i % 2) x.cw_dist(out);' cold
plant verdict-by-the-inside-rate "$HOST" "if (t.rates['dist calls'].median >= BAR_RATE" "if (t.rates['dist inside'].median >= BAR_RATE" verdicts
plant verdict-without-the-cold "$HOST" 'BAR_RATE && k.median < BAR_MS)' 'BAR_RATE)' verdicts
echo "plants caught: $caught of $total (part $PART of $at)"
[ "$caught" -eq "$total" ]
