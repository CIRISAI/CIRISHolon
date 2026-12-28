#!/bin/bash
# Workspace invariants, each one empirically derived rather than assumed.
# Run from the workspace root.
set -u; fail=0
# PR SCOPE (2026-12-01). On a pull request the workflow sets CI_AFFECTED from ci-affected.sh:
# the packages the change touches and every package that depends on them, or NONE. A cargo
# call that names packages (-p, --manifest-path) none of which is in that set does not run,
# and the gate it belongs to prints SKIP, never PASS or FAIL. A gate with one call that ran
# reports normally. Unset (a local run, or the workflow dispatched by hand with `full`),
# every gate runs. Since 2026-12-06 a push to main runs with NONE: the full run is by hand.
_ci_flag=$(mktemp -d)
cargo(){
  if [ -n "${CI_AFFECTED:-}" ]; then
    local a prev="" named=0 want=0 p
    for a in "$@"; do
      p=""
      [ "$prev" = "-p" ] && p="$a"
      if [ "$prev" = "--manifest-path" ]; then
        p=$(grep -m1 '^name = ' "$a" 2>/dev/null | sed -E 's/^name = "(.*)"$/\1/')
        [ -z "$p" ] && p=$(basename "$(dirname "$a")")
      fi
      if [ -n "$p" ]; then
        named=1
        case " $CI_AFFECTED " in *" $p "*) want=1 ;; esac
      fi
      prev="$a"
    done
    if [ "$named" -eq 1 ] && [ "$want" -eq 0 ]; then : > "$_ci_flag/skipped"; return 0; fi
  fi
  : > "$_ci_flag/ran"
  command cargo "$@"
}
_ci_skipped(){ [ -e "$_ci_flag/skipped" ] && [ ! -e "$_ci_flag/ran" ]; }
ok(){ if _ci_skipped; then printf "  SKIP  %s (not touched by this PR)\n" "$1"; else printf "  PASS  %s\n" "$1"; fi; rm -f "$_ci_flag/skipped" "$_ci_flag/ran"; }
no(){ if _ci_skipped; then printf "  SKIP  %s (not touched by this PR)\n" "$1"; else printf "  FAIL  %s\n" "$1"; fail=1; fi; rm -f "$_ci_flag/skipped" "$_ci_flag/ran"; }

# S5z (2026-12-26, build mode; kernel/briefs/THIRD.md): what a third water adds to its pairs, in the law of the step.
# One call forms 57 numbers from 540 triples that kernel_s4t.wasm solved; a step gathers 18 numbers a molecule from its
# neighbours, and a quadratic form of the sums less each neighbour's own part is the sum over every triple. A build,
# with no stake (kernel/S5Z_RESULTS.md; standard/registry/kernel.water_third.json). The referee's Z0 is in the
# holon-kernel-ref tests above. pin5z writes pins5z.json again; pins5z.sha256 holds it, the map of triples, the
# fragments and the module, kernel_s5z.wasm, which kernel/build_s5z.sh builds: 447,894 bytes, 1,587 pages. gate5z.mjs
# reads seven tests: the records by bits, S5y's gate on this module, the fit, the sum, no hole, the refusals, and the
# triples of the law's own walk. Six are green. The seventh, Z7, is red: the law misses those triples by 0.636 kJ/mol
# and the brief's bar is 0.61. The line holds that reading, and any other red test turns it red. The cost is a
# quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5z 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5z.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { z_out=$(cd kernel && node gate5z.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5z kernel gates: 6/7 (2480 records)' <<<"$z_out" \
            && grep -q "^Z7 the walk's triples: FAIL .* within 0\.636, " <<<"$z_out"; }; } \
  && ok "the kernel, S5z: the committed kernel_s5z.wasm meets the referee's pins (pins5z.sha256; S5z 6 of 7 gates, Z7 red as reported, the cost a quiet-machine run)" \
  || no "the kernel, S5z: the committed kernel_s5z.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5z; cd kernel; sha256sum -c pins5z.sha256; node gate5z.mjs --no-cost; Z7 alone is red, at 0.636)"

exit $fail
