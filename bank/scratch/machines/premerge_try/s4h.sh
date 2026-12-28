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

# S4h (2026-12-27, build mode; kernel/briefs/NEXT.md): a pair of waters by second order in aug-cc-pVQZ beside
# aug-cc-pVTZ, both ways, by squares, with g shells on the oxygens, and its limit in the pair's own functions with no
# number declared (kernel_s4h.wasm). A build, with no stake (kernel/S4H_RESULTS.md;
# standard/registry/kernel.next_space.json). The referee's H0 is in the holon-kernel-ref tests above. pin4h writes
# pins4h.json again; pins4h.sha256 holds it, the fragments and the module, 145,612 bytes, which kernel/build_s4h.sh
# builds. gate4h.mjs reads nine tests. --small leaves out the times and every solve of two waters.
cargo run -q --release -p holon-kernel-ref --example pin4h 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4h.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4h.mjs --small 2>/dev/null | grep -Eq '^S4h kernel gates: 9/9 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4h: the committed kernel_s4h.wasm meets the referee's pins (pins4h.sha256; S4h 9 gates, the solves of two waters and the cost a quiet-machine run)" \
  || no "the kernel, S4h: the committed kernel_s4h.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4h; cd kernel; sha256sum -c pins4h.sha256; node gate4h.mjs)"

exit $fail
