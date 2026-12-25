#!/usr/bin/env bash
# REASON R50, KF: the planted faults of Kneser and Ney's reader of two files in WebAssembly (holon-count-wasm,
# src/two.rs, over nprune's KqFiles) and of table_time.mjs on two files. Every test first runs on the unmutated tree
# and must be green; then each plant edits one file in place, runs the one test it must turn red, one slot an item, and
# the file is restored by git checkout. The files named must be committed. A plant is caught when its test is red by a
# failed test or a FAIL line, not by a build that breaks.
# A plant is one item: the edit, its test and the restoring, under one lock, so no two stand at a time. By default each
# waits for the one before it. STAGGER=<seconds> asks for the items' slots that far apart in place of that, for a
# machine whose slots are long in coming; GOOD=<dir> takes good.wasm and good_native from a green unmutated run of the
# same Rust sources, makes no build again, and runs the host's tests on them, the host being the tree's own.
# ONE=<plant> runs that plant alone, ONE=unmutated the host's tests alone (or those of them
# TESTS names); both need GOOD, and both run at the caller's own priority.
#   plants_kf.sh <target dir> <first.knt>,<plain.knt> <native.knw> <windows.u8> <scoring text>
set -uo pipefail
TD="${1:?target dir}"; TAB="${2:?table}"; KNW="${3:?native bits}"; WIN="${4:?windows}"; SC="${5:?scoring text}"
ARGS=("$@"); SELF="$(cd "$(dirname "$0")" && pwd)/plants_kf.sh"; ONE="${ONE:-}"; GOOD="${GOOD:-}"; STAGGER="${STAGGER:-}"
ENGINE="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$ENGINE"
SLOT=/home/user/sched/bin/slot; [ -x "$SLOT" ] || SLOT=env
MEAN=1.2563829097
TWO=crates/holon-count-wasm/src/two.rs; LIB=crates/holon-count-wasm/src/lib.rs; NP=crates/holon-reason-train/src/nprune.rs
NAT=crates/holon-count-wasm/examples/native_two.rs; HOST=kernel/reason/table_time.mjs
if [ -n "$ONE" ]; then exec 9> "$TD/plants_kf.lock"; flock 9; fi
git diff --quiet HEAD -- "$TWO" "$LIB" "$NP" "$NAT" "$HOST" || { echo "a file to be mutated is not committed"; exit 2; }
R="$(mktemp -d)"
restore() { git checkout -q HEAD -- "$TWO" "$LIB" "$NP" "$NAT" "$HOST"; }
trap 'restore; rm -rf "${R:?}"' EXIT
export RUSTC_WRAPPER= CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 CARGO_PROFILE_RELEASE_DEBUG=false
rust() { CARGO_TARGET_DIR="$TD" cargo test --offline --release -p holon-count-wasm --test two -- --test-threads=1 "$@"; }
wasm() { CARGO_TARGET_DIR="$TD/wplain" cargo build --offline --release -p holon-count-wasm --lib --target wasm32-unknown-unknown && cp "$TD/wplain/wasm32-unknown-unknown/release/holon_count_wasm.wasm" "$R/m.wasm"; }
native() { CARGO_TARGET_DIR="$TD" cargo build --offline --release -p holon-count-wasm --example native_two && cp "$TD/release/examples/native_two" "$R/native_two"; }
check() { node "$HOST" check "$R/m.wasm" "$TAB" "$KNW" "$WIN" "$SC" $MEAN; }
# one fault, both judges: red only when the native test panics and the module's check prints FAIL
twin() { rust "$@" > "$R/a.txt" 2>&1; local a=$?; built_check > "$R/b.txt" 2>&1; local b=$?; cat "$R/b.txt" "$R/a.txt"
  [ $a -ne 0 ] && grep -q 'panicked at' "$R/a.txt" || { echo "the native test is not red"; return 0; }
  [ $b -ne 0 ] && grep -q '^FAIL' "$R/b.txt" || { echo "the module's check is not red"; return 0; }; return 1; }
built_check() { wasm || { echo "BUILD BROKEN"; return 1; }; check; }
both_check() { wasm && native || { echo "BUILD BROKEN"; return 1; }; "$R/native_two" bits "$TAB" "$WIN" "$R/n.knw" && KNW="$R/n.knw" check; }
timed() { node "$HOST" time "$R/m.wasm" plain "$TAB" "$SC" "$R/native_two" "$R/time.json" 2000 3000 7; }
native_timed() { native || { echo "BUILD BROKEN"; return 1; }; timed; }
cold() { node "$HOST" cold "$R/m.wasm" plain "$TAB" "$SC" "$R/cold.json" 3; }
# the verdict on made-up readings: <plain calls> <plain inside> <plain share> <plain cold ms> <simd calls> <wanted last line>
verdict() {
  node -e '
    const fs=require("fs"),[d,host,...v]=process.argv.slice(1),n=v.map(Number);
    const kr=/KR_TABLE = .([0-9a-f]{64} \+ [0-9a-f]{64})/.exec(fs.readFileSync(host,"utf8"))[1];
    const e=(m,s)=>({median:m,lowest:m,highest:m,load:[0],cpu_share:s});
    [["plain",n[0],n[1],n[2],n[3]],["simd128",n[4],n[4],0.95,5]].forEach(([b,c,s,q,ms])=>{
      fs.writeFileSync(`${d}/t_${b}.json`,JSON.stringify({build:b,context:8,warm:100000,n:300000,readings:7,wasm_sha256:b,table_sha256:kr,rates:{"dist calls":e(c,q),"dist inside":e(s,q)}}));
      fs.writeFileSync(`${d}/c_${b}.json`,JSON.stringify({build:b,context:8,wasm_sha256:b,table_sha256:kr,bytes:2000,load:[0,0,0,0,0,0,0],parts:{total:e(ms)}}));});' "$R" "$HOST" "${@:1:5}"
  local got; got="$(node "$HOST" barkf "$R/t_plain.json" "$R/c_plain.json" "$R/t_simd128.json" "$R/c_simd128.json" | tail -1)"
  [ "$got" = "$6" ] || { echo "FAIL the verdict is '$got', not '$6'"; return 1; }
}
P="the plain build: the whole distribution a call a byte from the host"; Q=" (the processor's share is under 0.9: to be made again on a quiet machine, by the row)"
verdicts() {
  verdict 100000 90000 0.5 99.9 90000 "KF bar: MET ($P MET, the cold time MET)" &&
  verdict 99999 200000 0.95 5 200000 "KF bar: MISSED ($P MISSED, the cold time MET)" &&
  verdict 99999 200000 0.5 5 200000 "KF bar: MISSED ($P MISSED$Q, the cold time MET)" &&
  verdict 150000 200000 0.5 100 200000 "KF bar: MISSED ($P MET, the cold time MISSED)"
}
# the cold file cold() writes, held by barkf: 3 instances refused; the same with 7 loads given a verdict, whichever
# the machine's load makes it; of 1,900 bytes refused
coldheld() { cold || return 1
  node -e '
    const fs=require("fs"),{spawnSync}=require("child_process"),[d,host]=process.argv.slice(1);
    const c=JSON.parse(fs.readFileSync(d+"/cold.json","utf8")),e={median:1e6,lowest:1e6,highest:1e6,load:[0],cpu_share:1};
    const put=(n,o)=>{fs.writeFileSync(d+"/"+n,JSON.stringify(o));return d+"/"+n;},seven=[1,2,3,4,5,6,7];
    const t=(build)=>put("h_"+build,{build,context:8,warm:100000,n:300000,readings:7,wasm_sha256:c.wasm_sha256,table_sha256:c.table_sha256,rates:{"dist calls":e}});
    let bad=0;const fail=(s)=>{bad=1;console.log("FAIL "+s);};
    if(c.bytes!==2000)fail("the cold file names "+c.bytes+" bytes scored, not 2000");
    if(c.load.length!==3)fail("the cold file names "+c.load.length+" loads for 3 instances");
    const ask=(plain,simd,want)=>{
      const p=spawnSync(process.execPath,[host,"barkf",t("plain"),put("k_plain",{...c,...plain}),t("simd128"),put("k_simd",{...c,build:"simd128",...simd})],{encoding:"utf8"});
      const got=p.status===0?(/^KF bar: (MET|MISSED) /m.test(p.stdout)?"a verdict":"no verdict"):(p.stderr.match(/^Error: (.*)$/m)||[,"no reason"])[1];
      if(got!==want)fail("barkf gives: "+got+"; wanted: "+want);};
    const good={load:seven,bytes:2000};
    ask(good,good,"a verdict");
    ask({bytes:2000},good,"the cold time of the plain build is of 3 fresh instances, not 7");
    ask(good,{bytes:2000},"the cold time of the simd128 build is of 3 fresh instances, not 7");
    ask({load:seven,bytes:1900},good,"the cold time of the plain build is of 1900 bytes, not 2000");
    ask(good,{load:seven,bytes:1900},"the cold time of the simd128 build is of 1900 bytes, not 2000");
    process.exit(bad);' "$R" "$HOST"
}
# the printed files read again: time's and cold's own lines, the bar formed from them
printed() { timed > "$R/p.txt" && cold >> "$R/p.txt" || { cat "$R/p.txt"; echo "FAIL a reading"; return 1; }; node "$HOST" again "$R/p.txt"; }
barred() { timed > "$R/p.txt" || return 1
  printf 'KF bar: made up: median 1 bytes a second (lowest 1, highest 1; load 0)\n' >> "$R/p.txt"; ! node "$HOST" again "$R/p.txt" > "$R/q.txt" || { echo "FAIL a bar line of no reading passes"; return 1; }; }
# a build takes the slot, one an item; the host alone, a second or two of node, does not
item() { case $1 in rust|wasm|native|built_check|both_check|native_timed|twin) SLOTS=2 "$SLOT" bash -c '"$@"' item "$@";; *) nice -n 19 bash -c '"$@"' item "$@";; esac; }
export R TD TAB KNW WIN SC MEAN HOST P Q
export -f twin rust wasm native check built_check both_check timed native_timed cold coldheld printed barred verdict verdicts
if [ -z "$GOOD" ]; then
  echo "== the unmutated tree, $(git rev-parse HEAD)"
  for t in rust wasm native check both_check timed cold coldheld printed barred verdicts; do
    if item "$t" > "$R/out.txt" 2>&1; then echo "unmutated $t: green"; else echo "unmutated $t: RED"; tail -20 "$R/out.txt"; exit 1; fi
  done
  mkdir "$R/good"; cp "$R/m.wasm" "$R/good/good.wasm"; cp "$R/native_two" "$R/good/good_native"; GOOD="$R/good"
fi
cp "$GOOD/good.wasm" "$R/m.wasm"; cp "$GOOD/good_native" "$R/native_two"
if [ "$GOOD" != "$R/good" ] && { [ -z "$ONE" ] || [ "$ONE" = unmutated ]; }; then
  echo "== the unmutated tree's host, $(git rev-parse HEAD), on $(sha256sum "$GOOD/good.wasm" | cut -c1-64)"
  for t in ${TESTS:-check timed cold coldheld printed barred verdicts}; do
    if { [ -n "$ONE" ] && "$t" || { [ -z "$ONE" ] && item "$t"; }; } > "$R/out.txt" 2>&1; then echo "unmutated $t: green"; else echo "unmutated $t: RED"; tail -20 "$R/out.txt"; exit 1; fi
  done
  [ -z "$ONE" ] || exit 0
fi
total=0
plant() { # name, file, from, to, test...
  if [ -n "$ONE" ]; then [ "$ONE" != "$1" ] || planted "$@"; return; fi
  total=$((total + 1))
  local by=(nice -n 19)
  case $5 in rust|wasm|native|built_check|both_check|native_timed|twin) by=("$SLOT");; esac
  SLOTS=2 ONE="$1" GOOD="$GOOD" "${by[@]}" bash "$SELF" "${ARGS[@]}" > "$R/plant.$(printf %02d $total)" 2>&1 &
  if [ -z "$STAGGER" ]; then wait $!; cat "$R/plant.$(printf %02d $total)"; elif [ "${by[0]}" = "$SLOT" ]; then sleep "$STAGGER"; fi
}
planted() {
  local name="$1" file="$2" from="$3" to="$4"; shift 4
  FROM="$from" TO="$to" node -e 'const fs=require("fs"),f=process.argv[1],s=fs.readFileSync(f,"utf8"),n=s.split(process.env.FROM).length-1;if(n!==1){console.error(`the line stands ${n} times`);process.exit(1)}fs.writeFileSync(f,s.split(process.env.FROM).join(process.env.TO))' "$file" || { echo "plant $name: NOT planted"; return; }
  if "$@" > "$R/out.txt" 2>&1; then echo "plant $name: NOT caught by $*"; tail -5 "$R/out.txt"
  elif grep -qE '^FAIL|panicked at' "$R/out.txt"; then echo "plant $name: caught by $* ($(grep -m1 -A1 -E '^FAIL|panicked at' "$R/out.txt" | tr '\n' ' ' | cut -c1-210))"
  else echo "plant $name: red for another reason"; tail -8 "$R/out.txt"; fi
  restore
}
ROWS=the_reading_is_the_rows_on_the_texts_own_counts
KQ=the_bits_are_the_trainers_kq
SUMS=the_distribution_sums_to_one_and_holds_prob
BAD=a_bad_pair_is_refused_and_its_bytes_stay_the_hosts
STREAM=a_stream_inside_is_the_stream_by_calls
plant second-file-at-eight "$NP" $'if h >= c {\n        (c, false)' $'if h >= c {\n        (c.min(PLAIN_MAX), true)' twin $ROWS
plant place-rule-at-c "$NP" 'if h >= c {' 'if h > c {' rust $ROWS
plant place-rule-at-three "$NP" '(h, h <= PLAIN_MAX)' '(h, h < PLAIN_MAX)' rust $ROWS
plant second-file-ignored "$NP" '(h, h <= PLAIN_MAX)' '(h, false)' twin $ROWS
plant discount-of-the-shorter-length "$NP" 'length_dist(first, l, key, &disc[l], out, &mut ax);' 'length_dist(first, l, key, &disc[l.saturating_sub(1)], out, &mut ax);' rust $ROWS
plant discount-of-the-shorter-length-prob "$NP" 'length_prob(first, l, key, &disc[l], x, p)' 'length_prob(first, l, key, &disc[l.saturating_sub(1)], x, p)' twin $ROWS
plant raw-count-for-the-continuation-count "$NP" 'let mut v = continuation(t);' 'let mut v = t.levels[..c].to_vec();' rust $ROWS
plant last-byte-skipped "$NP" $'let nf = n as f64;\n    for x in 0..256 {' $'let nf = n as f64;\n    for x in 0..255 {' twin $SUMS
plant history-of-seven "$TWO" 'let p = self.r.prob(self.st.hist(), b);' 'let h = self.st.hist(); let p = self.r.prob(&h[h.len().saturating_sub(7)..], b);' rust $ROWS
plant each-builds-own-log2 "$LIB" '-libm::log2(p)' '-p.log2()' rust the_logarithm_is_libms
plant each-builds-own-log2-wasm "$LIB" '-libm::log2(p)' '-p.log2()' both_check
plant window-not-cut "$TWO" $'let mut st = Stream::new();\n        core' $'let mut st = self.st;\n        core' rust $KQ
plant stream-does-not-move "$TWO" $'s += bits(d[b as usize]);\n            self.push(b);' 's += bits(d[b as usize]);' rust $STREAM
plant second-magic-unchecked "$TWO" 'check(second).map_err(|r| r as i32 + SECOND)?;' 'let _ = SECOND;' rust $BAD
plant second-missing-unnamed "$TWO" $'check(first).map_err(|r| r as i32)?;\n        if second.is_empty() {\n            return Err(NO_SECOND);\n        }' 'check(first).map_err(|r| r as i32)?;' rust $BAD
plant not-a-pair-unchecked "$TWO" '(first[4] as usize).min(PLAIN_MAX) {' '(first[4] as usize).min(PLAIN_MAX) && second[4] > 200 {' rust $BAD
plant refused-bytes-taken "$TWO" 'R::check(std::slice::from_raw_parts(p1, n1), second)?;' 'if let Err(e) = R::check(std::slice::from_raw_parts(p1, n1), second) { g.swap_remove(a); return Err(e); }' rust $BAD
plant fewer-bytes-timed "$HOST" 'const bits = run(at, at + n);' 'const bits = run(at, at + n - 100);' timed
plant fewer-bytes-printed-by-native "$NAT" 'let s = run(b);' 'let s = run(&b[100..]);' native_timed
plant cold-scores-fewer "$HOST" 'const bits = probByCalls(x, text, 0, FIRST);' 'const bits = probByCalls(x, text, 0, FIRST - 100);' cold
plant verdict-by-the-inside-rate "$HOST" "const rate = (t) => t.rates['dist calls']" "const rate = (t) => t.rates['dist inside']" verdicts
plant verdict-by-the-simd-build "$HOST" 'KF bar: ${met(tp) && inside(cp)' 'KF bar: ${met(ts) && inside(cp)' verdicts
plant verdict-without-the-cold "$HOST" 'KF bar: ${met(tp) && inside(cp)' 'KF bar: ${met(tp)' verdicts
plant verdict-silent-on-the-share "$HOST" 'cpu_share < 0.9' 'cpu_share < 0.0' verdicts
plant cold-instances-not-held "$HOST" 'if (c.load.length !== 7) throw' 'if (false) throw' coldheld
plant cold-bytes-not-held "$HOST" 'if (c.bytes !== undefined && c.bytes !== FIRST) throw' 'if (false) throw' coldheld
plant cold-bytes-not-written "$HOST" 'bytes: rs[0].seen, load:' 'load:' coldheld
plant median-off-by-one "$HOST" 'sorted(xs)[(xs.length - 1) / 2]' 'sorted(xs)[(xs.length + 1) / 2]' printed
plant lowest-is-the-first "$HOST" 'lowest: Math.min(...per), highest: Math.max(...per), load' 'lowest: per[0], highest: Math.max(...per), load' printed
plant bar-line-not-held "$HOST" 'if (!formed.has(b)) fails.push' 'if (false) fails.push' barred
[ -z "$ONE" ] || exit 0
wait; [ -z "$STAGGER" ] || cat "$R"/plant.*
caught="$(cat "$R"/plant.* | grep -c '^plant [^ ]*: caught by ')"
echo "plants caught: $caught of $total; the tree after: $(git status --porcelain -- crates kernel/reason | wc -l) files changed"
[ "$caught" -eq "$total" ]
