#!/usr/bin/env bash
# Makes again the committed files whose bytes depend on the platform's maths library, and reads the gates that
# compare them. It is meant for the reference platform, the CI runner: .github/workflows/regen.yml runs it
# and uploads OUT. On another platform the files it writes are that platform's, and are not committed.
#
#   (from engine/)  ../tools/regen_platform_files.sh OUT
#
# OUT/SUMMARY.txt has one line a step, and the tail of the output of each step that fails. OUT/tree/ holds every
# tracked file the run changed or wrote, at its path in the repository, ready to copy over a checkout.
# The files: the drawing engine's two fixtures (crates/holon-draw/web/surface_ref.json, surface_demo.json), the
# ladder's built-in curve (crates/holon-draw-atoms/data/h2_sto3g.json), the render crate's receipt (read, not
# rewritten: rewriting it freezes the force law again and is done by hand), and the kernel referee's pin tables.
set -u
[ -f ci-gates.sh ] || { echo "run from engine/" >&2; exit 2; }
out=$(mkdir -p "$1" && cd "$1" && pwd)
: > "$out/SUMMARY.txt"
say(){ printf '%s\n' "$*" | tee -a "$out/SUMMARY.txt"; }
run(){ # NAME COMMAND...: the output to OUT/NAME.txt, the verdict to the summary
  local name=$1 rc; shift
  "$@" > "$out/$name.txt" 2>&1; rc=$?
  if [ $rc -eq 0 ]; then say "ok    $name"; else
    say "FAIL  $name (exit $rc)"
    # every test that fails, then the end of the output
    { grep -E -- '--- FAILED|^test result: FAILED|^error: test failed|panicked at' "$out/$name.txt" | head -40; echo ...; tail -12 "$out/$name.txt"; } | sed 's/^/        /' | tee -a "$out/SUMMARY.txt"
  fi
  return $rc
}
say "platform: $(uname -sm); $(rustc -V); node $(node -v 2>/dev/null || echo none)"
say "commit: $(git rev-parse HEAD)"

say "== 1. the drawing engine: its two fixtures, then its gates"
for ex in surface_ref surface_demo; do
  if cargo run -q -p holon-draw --example $ex > "$out/$ex.json" 2> "$out/$ex.err"; then cp "$out/$ex.json" crates/holon-draw/web/$ex.json; say "made  crates/holon-draw/web/$ex.json ($(wc -c < "$out/$ex.json" | tr -d ' ') bytes)"; else say "FAIL  the example $ex"; tail -5 "$out/$ex.err"; fi
done
run holon-draw.gate cargo test -q -p holon-draw
run holon-draw-atoms.gate cargo test -q --release -p holon-draw -p holon-draw-atoms

say "== 2. the ladder's built-in curve"
run ladder.curve-as-committed cargo test -q -p holon-draw-ladder --lib the_built_in_curve_is_the_curve_the_engine_solves
cp crates/holon-draw-atoms/data/h2_sto3g.json "$out/h2_sto3g.committed.json"
if cargo run -q --release -p holon-draw-atoms --example export_curve -- "$(git rev-parse --short=7 HEAD)" > "$out/h2_sto3g.json" 2> "$out/export_curve.err"; then
  if diff <(grep -v '"provenance"' "$out/h2_sto3g.committed.json") <(grep -v '"provenance"' "$out/h2_sto3g.json") > "$out/h2_sto3g.diff"; then say "same  the curve made here is the committed curve, its provenance line aside"
  else say "moved the curve made here differs from the committed curve in $(grep -c '^[<>]' "$out/h2_sto3g.diff") lines (h2_sto3g.diff)"; cp "$out/h2_sto3g.json" crates/holon-draw-atoms/data/h2_sto3g.json; fi
else say "FAIL  the example export_curve"; tail -5 "$out/export_curve.err"; fi
run ladder.gate cargo test -q -p holon-draw-ladder --no-fail-fast

say "== 3. the render crate's receipt (read only)"
run render.receipt cargo test -q --release -p holon-render --test channel_ledger
run render.gate cargo test -q --release -p holon-render --no-fail-fast

say "== 4. the kernel: the referee's pins, then the committed kernel against them"
run kernel-ref.tests cargo test -q --release -p holon-kernel-ref
for ex in pin pin3 pin2 pin3n pin4 pin5 pin5b pin5r pin5m pin5w pin5t pin5p pin1r pin3p pinl1 pindraw; do run kernel-ref.$ex cargo run -q --release -p holon-kernel-ref --example $ex; done
run kernel-ref.pin5b-horizon cargo run -q --release -p holon-kernel-ref --example pin5b -- --horizon
run kernel-cmp.build cargo build -q --release -p holon-kernel-cmp --target wasm32-unknown-unknown
( cd kernel
  say "kernel.wasm: $(sha256sum kernel.wasm | cut -c1-64)"
  say "kernel_s5.wasm (S5a, S5b, S5r and S5m, its own module): $(sha256sum kernel_s5.wasm | cut -c1-64)"
  say "kernel_s5m.wasm (S5m, the mesh module): $(sha256sum kernel_s5m.wasm | cut -c1-64)"
  for p in pins3 pins2 pins3n pins4 pins5 pins5m pins5w pins5t pins5p pins1r pins3p pinsl1; do
    sha256sum -c $p.sha256 > "$out/kernel.$p.txt" 2>&1
    bad=$(grep -v ': OK$' "$out/kernel.$p.txt" | grep -v '^sha256sum: WARNING' | cut -d: -f1 | tr '\n' ' ')
    [ -z "$bad" ] && say "ok    $p.sha256" || say "FAIL  $p.sha256: $bad"
  done
  # the draw buffer: the referee's pins json is compared; the tier's own gates wait for its join (ci-gates.sh)
  grep '  pinsdraw.json$' pinsdraw.sha256 | sha256sum -c --quiet > "$out/kernel.pinsdraw.txt" 2>&1 && say "ok    pinsdraw.sha256, the pinsdraw.json line" || say "FAIL  pinsdraw.sha256, the pinsdraw.json line"
  for g in "gatel1.mjs --no-speed" gate.mjs gate3.mjs gate2.mjs gate3n.mjs gate4.mjs gate5.mjs "gate5b.mjs --no-cost" "gate5r.mjs --no-cost" "gate5m.mjs --no-l2 --no-cost" "gate5t.mjs --no-cost" "gate5p.mjs --no-cost" gate1r.mjs; do run "kernel.${g%%.mjs*}" node $g; done
  node gate3p.mjs --json > "$out/kernel.gate3p.txt" 2>&1; tail -1 "$out/kernel.gate3p.txt" | grep -q '"Q1":true.*"Q2":true.*"Q3":true.*"Q4":true.*"Q6":true.*"Q7":true' && say "ok    kernel.gate3p" || { say "FAIL  kernel.gate3p"; tail -3 "$out/kernel.gate3p.txt" | cut -c1-400 | tee -a "$out/SUMMARY.txt"; }
)

say "== the tracked files this run changed or wrote"
top=$(git rev-parse --show-toplevel)
( cd "$top" && { git diff --name-only; git ls-files --others --exclude-standard -- engine/crates/holon-draw/web engine/crates/holon-draw-atoms/data engine/kernel; } | sort -u > "$out/changed.txt"
  while IFS= read -r f; do [ -f "$f" ] || continue; mkdir -p "$out/tree/$(dirname "$f")"; cp "$f" "$out/tree/$f"; done < "$out/changed.txt" )
say "$(wc -l < "$out/changed.txt" | tr -d ' ') files: $(tr '\n' ' ' < "$out/changed.txt" | cut -c1-600)"
grep -c '^FAIL' "$out/SUMMARY.txt" | sed 's/^/steps that fail: /' | tee -a "$out/SUMMARY.txt"
exit 0
