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

# S4d (2026-12-26, build mode; kernel/briefs/ARMS.md): one water's two arms and its bend held in their lowest count,
# what that count loses to one neighbour and to two, and the answers of 120 pairs as one function of the two places. A
# build, with no stake (kernel/S4D_RESULTS.md; standard/registry/kernel.arms_answer.json). The referee's V0 is in the
# holon-kernel-ref tests above. pin4d writes pins4d.json again; pins4d.sha256 holds it, the fragments and the module,
# kernel_s4d.wasm, which kernel/build_s4d.sh builds: 85,645 bytes, 24,380 pages. gate4d.mjs reads seven tests: the
# records by bits, the refusals, the regime, known levels, no pull and a turn, the net, and the function over the
# solves that s4d_runs keeps. --no-cost leaves the times out.
cargo run -q --release -p holon-kernel-ref --example pin4d 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4d.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4d.mjs --no-cost 2>/dev/null | grep -Eq '^S4d kernel gates: 7/7 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4d: the committed kernel_s4d.wasm meets the referee's pins (pins4d.sha256; S4d 7 gates, the solves of the pairs and triples kept in s4d_runs)" \
  || no "the kernel, S4d: the committed kernel_s4d.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4d; cd kernel; sha256sum -c pins4d.sha256; node gate4d.mjs --no-cost)"

exit $fail
