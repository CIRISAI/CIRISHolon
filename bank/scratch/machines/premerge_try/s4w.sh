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

# S4w (2026-12-26, build mode; kernel/briefs/DEEP.md): three waters with every part solved in the three's functions,
# by second order in aug-cc-pVDZ and in aug-cc-pVTZ to their limit (kernel_s4w.wasm, on squares), and by CCSD(T) in
# aug-cc-pVDZ (kernel_s4c.wasm, on whole integrals). A build, with no stake (kernel/S4W_RESULTS.md;
# standard/registry/kernel.deep_third.json). The referee's W0 is in the holon-kernel-ref tests above. pin4w writes
# pins4w.json again; pins4w.sha256 holds it, the fragments and the two modules, 82,175 and 71,476 bytes, which
# kernel/build_s4w.sh and kernel/build_s4c.sh build. gate4w.mjs reads eight tests. --small leaves out the times, the
# older pins' longest scripts and every solve of three waters in a wide space.
cargo run -q --release -p holon-kernel-ref --example pin4w 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4w.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4w.mjs --small 2>/dev/null | grep -Eq '^S4w kernel gates: 8/8 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4w: the committed kernel_s4w.wasm and kernel_s4c.wasm meet the referee's pins (pins4w.sha256; S4w 8 gates, the solves of three waters and the cost a quiet-machine run)" \
  || no "the kernel, S4w: the committed kernel_s4w.wasm and kernel_s4c.wasm meet the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4w; cd kernel; sha256sum -c pins4w.sha256; node gate4w.mjs)"

exit $fail
