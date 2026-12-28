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

# S4p (2026-12-25, build mode; kernel/briefs/PAIR.md): two molecules at rest beside each other, the electrons of both
# solved at once in the declared basis STO-3G: four states of the pair, each allowed one thing more than the one before,
# and the four steps between them, which the columns of the molecule's law are fitted on. A build, with no stake
# (kernel/S4P_RESULTS.md; standard/registry/kernel.pair_solve.json). The referee's P0 is in the holon-kernel-ref tests
# above. pin4p writes pins4p.json again; pins4p.sha256 holds it, the fragments and the module, kernel_s4p.wasm, which
# kernel/build_s4p.sh builds. gate4p.mjs reads P1 to P8, P6 over the 113 pairs of kernel/map4p.json, which map4p.mjs
# solves; P9, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4p 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4p.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4p.mjs --no-cost 2>/dev/null | grep -q '^S4p kernel gates: 8/8 (155 records)$'); } \
  && ok "the kernel, S4p: the committed kernel_s4p.wasm meets the referee's pins (pins4p.sha256; S4p 8 gates, P9 a quiet-machine run)" \
  || no "the kernel, S4p: the committed kernel_s4p.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4p; cd kernel; sha256sum -c pins4p.sha256; node gate4p.mjs --no-cost)"

exit $fail
