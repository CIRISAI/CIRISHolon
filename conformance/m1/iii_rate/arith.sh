#!/usr/bin/env bash
# III-rate under four arithmetics, diagnostic only (nothing in the instrument changes): MOVING-READ-1's read-a at L = 12
# built from the repository's own moving_read1.rs, moving_read.rs and held_reads.rs, copied into a work folder with
# every call of sin, cos, exp, ln, atan2, powf routed through soft.rs.txt (the platform's libm, or the libm crate
# 0.2.16 when named in SOFT_FNS, or a correctly rounded sine at the arguments where the two differ), a per-mode dump
# (MR1_DUMP), and a wasm32-wasip1 build run under node's WASI. Usage: conformance/m1/iii_rate/arith.sh WORKDIR
set -eu
here="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$here/../../.." && pwd)"
W="${1:?work dir}"; rm -rf "${W:?}/src"; mkdir -p "$W/src/bin"; cd "$W"
SRC="$R/engine/crates/holon-closure/src"
cp "$SRC/held_reads.rs" "$SRC/moving_read.rs" src/; cp "$SRC/bin/moving_read1.rs" src/bin/; cp "$here/soft.rs.txt" src/soft.rs
printf '[package]\nname = "holon_closure"\nversion = "0.1.0"\nedition = "2021"\n[features]\nsoft = []\n[dependencies]\nlibm = { version = "=0.2.16" }\n[profile.release]\ndebug = false\n' > Cargo.toml
printf 'pub mod held_reads;\npub mod moving_read;\npub mod soft;\n' > src/lib.rs
for f in src/held_reads.rs src/moving_read.rs src/bin/moving_read1.rs; do perl -pi -e 's/\.(sin|cos|exp|ln|atan2|powf|sin_cos)\(/.s_$1(/g' "$f"; done
perl -0pi -e 's/(use std::f64::consts::PI;)/$1\nuse crate::soft::Soft;/' src/held_reads.rs src/moving_read.rs
perl -0pi -e 's/(use std::f64::consts::PI;)/$1\nuse holon_closure::soft::Soft;/' src/bin/moving_read1.rs
perl -0pi -e 's/(    let nt = threads\.max\(1\)\.min\(n\.max\(1\)\);\n)/$1    if nt == 1 { return items.iter().map(|x| f(x)).collect(); }\n/' src/held_reads.rs
perl -0pi -e 's/(    for \(r, cov, off\) in &res \{\n)/    let mut dump = std::env::var("MR1_DUMP").ok().map(|p| std::fs::File::create(p).unwrap());\n    for (idx, (r, cov, off)) in res.iter().enumerate() {\n        if let Some(f) = dump.as_mut() { use std::io::Write; let k = modes[idx]; writeln!(f, "{:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e}", k[0], k[1], k[2], r[0], r[1], r[2]).unwrap(); }\n        let _ = (cov, off);\n/' src/bin/moving_read1.rs
perl -0pi -e 's/(fn main\(\) \{\n)/$1    struct Rep; impl Drop for Rep { fn drop(&mut self) { holon_closure::soft::report(); } } let _r = Rep;\n/' src/bin/moving_read1.rs
export RUSTC_WRAPPER= CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0
CARGO_TARGET_DIR="$W/t" nice -n 19 cargo build --release --offline --bin moving_read1 >/dev/null 2>&1
CARGO_TARGET_DIR="$W/t" nice -n 19 cargo build --release --offline --target wasm32-wasip1 --bin moving_read1 >/dev/null 2>&1
B="$W/t/release/moving_read1"; WB="$W/t/wasm32-wasip1/release/moving_read1.wasm"; P=3.543173e-15
echo "binaries: $(shasum -a 256 "$B" | cut -c1-16) native, $(shasum -a 256 "$WB" | cut -c1-16) wasm32-wasip1"
for f in none sin cos exp ln atan2 powf sin,cos,exp,ln,atan2,powf crsin; do
  out=$(SOFT_FNS=$f MR1_PHI=$P MR1_DUMP="$W/dump_$f.txt" nice -n 19 "$B" read-a 4 12 2>"$W/sin_$f.txt" | sed -n 5p)
  printf 'libm crate for [%s]: %s\n' "$f" "$(echo "$out" | sed -E 's/.*: ([0-9]+ of 1296).*other two classes (.*)/\1, largest zero class \2/')"
done
grep -h "differ\|x = " "$W/sin_none.txt"
out=$(cd "$W" && MR1_PHI=$P MR1_DUMP=/out/dump_wasm.txt nice -n 19 node --no-warnings "$here/runwasi.mjs" "$WB" read-a 1 12 2>/dev/null | sed -n 5p)
printf 'wasm32-wasip1 under node: %s\n' "$(echo "$out" | sed -E 's/.*: ([0-9]+ of 1296).*other two classes (.*)/\1, largest zero class \2/')"
cmp -s "$W/dump_wasm.txt" "$W/dump_sin,cos,exp,ln,atan2,powf.txt" && echo "wasm dump = libm crate dump" || echo "wasm dump differs from the libm crate dump per mode"
(cd "$W" && node "$here/ana.mjs" "dump_none.txt" "dump_sin,cos,exp,ln,atan2,powf.txt" "dump_wasm.txt" "dump_crsin.txt")
