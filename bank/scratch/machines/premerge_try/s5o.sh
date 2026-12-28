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

# S5o (2026-12-26, build mode; kernel/briefs/LOOKS.md): a clock for each part of the force between the kernel's waters.
# o_look keeps the power of the near pairs, the far pairs and the third water at a look, o_third says what a step twice
# as long loses, and o_pick sets the longest clocks that stay under two bars in kT; o_beats walks by them, and o_level
# reads the potential and the kinetic energy at one look. A build, with no stake (kernel/S5O_RESULTS.md;
# standard/registry/kernel.water_looks.json). The referee's O0 is in the holon-kernel-ref tests above. pin5o writes
# pins5o.json again; pins5o.sha256 holds it, the fragments and the module, kernel_s5o.wasm, which kernel/build_s5o.sh
# builds. gate5o.mjs reads O1 to O7: the records by bits, S5z's own under one step a beat, what is dropped, the walk
# back, the level of the energy, and the refusals. The cost and S5z's gate on this module are quiet-machine runs
# (--no-cost, --no-older).
cargo run -q --release -p holon-kernel-ref --example pin5o 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5o.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5o.mjs --no-cost --no-older 2>/dev/null | grep -q '^S5o kernel gates: 7/7 (406 records)$'); } \
  && ok "the kernel, S5o: the committed kernel_s5o.wasm meets the referee's pins (pins5o.sha256; S5o 7 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5o: the committed kernel_s5o.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5o; cd kernel; sha256sum -c pins5o.sha256; node gate5o.mjs --no-cost)"

exit $fail
