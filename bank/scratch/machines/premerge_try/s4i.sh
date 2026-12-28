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

# S4i (2026-12-28, build mode; kernel/briefs/INNER.md): the inner electrons and the light. A pair of waters is solved
# by second order with all twenty electrons, in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen: one solve gives
# two sums, and light's first order joins it by a share of its matrix. A build, with no stake (kernel/S4I_RESULTS.md;
# standard/registry/kernel.inner_light.json). The module is S4h's with the memory's map forked, two texts edited and
# one new fragment. The referee's tests are in the holon-kernel-ref tests above. pin4i writes pins4i.json again;
# pins4i.sha256 holds it, the fragments and the module, kernel_s4i.wasm, which kernel/build_s4i.sh builds: 147,348
# bytes, 4,368 pages. gate4i.mjs reads eight tests. --small leaves out the times and, past the pins, every solve of
# two waters.
cargo run -q --release -p holon-kernel-ref --example pin4i 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4i.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { i_out=$(cd kernel && node gate4i.mjs --small 2>/dev/null || true); \
            grep -q '^S4i kernel gates: 8/8 (169 records)$' <<<"$i_out"; }; } \
  && ok "the kernel, S4i: the committed kernel_s4i.wasm meets the referee's pins (pins4i.sha256; S4i 8 of 8 gates, the gate's own solves of two waters and the cost a quiet-machine run)" \
  || no "the kernel, S4i: the committed kernel_s4i.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4i; cd kernel; sha256sum -c pins4i.sha256; node gate4i.mjs --small)"

exit $fail
