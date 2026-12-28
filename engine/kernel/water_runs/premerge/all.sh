#!/bin/bash
# Every check of "Before a merge" on one commit, in a clean worktree of its own; the logs and summary.txt go to PREMERGE/out.
# usage: all.sh COMMIT [AT_ONCE [PART ...]]     parts: build kernel final rest unify light (all of them by default)
# SHARE=a/b before it takes every b-th of the kernel's test programs and blocks, so that b machines share them
set -u
C=${1:?commit}; N=${2:-4}; shift; [ $# -gt 0 ] && shift; PARTS=${*:-build kernel final rest unify light}
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(git -C "$HERE" rev-parse --show-toplevel); X=${PREMERGE:-/tmp/premerge}
export P=$X/out W=$X/tree CARGO_TARGET_DIR=$X/target CARGO_INCREMENTAL=0 CARGO_PROFILE_RELEASE_DEBUG=0
G="git -c gc.auto=0 -c maintenance.auto=false"; mkdir -p "$P/t" "$P/b"
[ -e "$W/.git" ] || $G -C "$ROOT" worktree add --detach "$W" "$C" || exit 1
[ "$($G -C "$W" rev-parse HEAD)" = "$($G -C "$ROOT" rev-parse "$C^{commit}")" ] || { echo "the tree at $W is not at $C"; exit 1; }
cd "$W/engine" || exit 1; T0=$SECONDS
say(){ echo "$*" | tee -a "$P/summary.txt"; }
changed(){ $G -C "$W" status --short | wc -l; }
build(){
  cargo test --release -p holon-kernel-ref --no-run -j "$N" > "$P/build.log" 2>&1 || { say "the referee crate's tests do not build"; return 1; }
  cargo build --release -p holon-kernel-ref --examples -j "$N" >> "$P/build.log" 2>&1 || say "the examples do not build"
  cargo build -q --release -p holon-kernel-cmp --target wasm32-unknown-unknown >> "$P/build.log" 2>&1 || say "holon-kernel-cmp does not build"
  export PATH=$CARGO_TARGET_DIR/release/examples:$PATH; say "built in $((SECONDS-T0)) s"
}
kernel(){
  node "$HERE/split.mjs" "$W" "$P/b" | tee -a "$P/summary.txt"; : > "$P/tests.log"; : > "$P/blocks.log"
  local first="kernel5q_ref kernel5m_ref kernel5w_ref" last="s5m s5w" t b
  t=$(cd crates/holon-kernel-ref/tests && ls *.rs | sed 's/\.rs$//' | grep -v -x -e kernel5q_ref -e kernel5m_ref -e kernel5w_ref)
  b=$(cd "$P/b" && ls *.sh | sed 's/\.sh$//' | grep -v -x -e rest -e s5m -e s5w)
  { for x in $first lib $t; do echo "t:$x"; done; for x in $b $last; do echo "b:$x"; done; } | awk -v s="${SHARE:-1/1}" 'BEGIN{split(s,a,"/")} (NR-1)%a[2]==a[1]-1' | xargs -P "$N" -n 1 bash "$HERE/one.sh"
  say "share ${SHARE:-1/1} of the referee crate: $(grep -c '^0 ' "$P/tests.log") test programs good, $(grep -vc '^0 ' "$P/tests.log") not; the kernel's blocks: $(grep -c '^exit 0' "$P/blocks.log") good, $(grep -vc '^exit 0' "$P/blocks.log") not"
  grep -v '^0 ' "$P/tests.log"; grep -v '^exit 0' "$P/blocks.log"
}
final(){
  (node ../docs/ladder/end_smoke.mjs > "$P/end_smoke.log" 2>&1; say "end_smoke: exit $?, $(tail -n 1 "$P/end_smoke.log")") &
  (cd ..; python3 Audit/claims_audit.py --self-test > "$P/audit_self.log" 2>&1; a=$?; python3 Audit/claims_audit.py > "$P/audit.log" 2>&1; say "claims_audit: self-test exit $a, exit $?, $(tail -n 1 "$P/audit.log" | cut -c1-120)") &
  (cargo run -q --release -p holon-draw-ladder --example rungs_dump 2> "$P/rungs.err" > "$P/rungs.tsv"; python3 ../standard/tools/holonc.py --ladder "$P/rungs.tsv" --vectors --check > "$P/holonc.log" 2>&1
    say "holonc with the ladder: exit $?, $(wc -l < "$P/rungs.tsv") rungs; $(grep -E 'registry:|vectors:' "$P/holonc.log" | tr '\n' ' ')") &
  wait
}
gates(){ CI_AFFECTED=$2 bash "$3" > "$P/$1.log" 2>&1; say "$1: $(grep -c '^  PASS' "$P/$1.log") pass, $(grep -c '^  SKIP' "$P/$1.log") skip, $(grep -c '^  FAIL' "$P/$1.log") fail"; grep '^  FAIL' "$P/$1.log" | cut -c1-200 | tee -a "$P/summary.txt"; }
rest(){ [ -e "$P/b/rest.sh" ] || node "$HERE/split.mjs" "$W" "$P/b" > /dev/null; gates rest holon-kernel-ref "$P/b/rest.sh"; }
unify(){ cargo test --release -p holon-unify > "$P/unify.log" 2>&1; say "holon-unify: exit $?, $(grep -E '^test result' "$P/unify.log" | awk '{p+=$4; f+=$6} END {print p " pass, " f " fail in " NR " programs"}')"; }
light(){ gates light none ./ci-gates.sh; }
for x in $PARTS; do echo "== $x $(date -u +%H:%M:%S)"; "$x"; done
say "ended after $(((SECONDS-T0)/60)) min on $($G -C "$W" rev-parse HEAD); files changed in the tree: $(changed)"
