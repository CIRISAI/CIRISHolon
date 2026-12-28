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

# S4m (2026-12-27, build mode; kernel/briefs/SUMMED.md): the level in the summed pull. Every neighbour's pull and
# every triple's own pull of one molecule are added, the water answers the sum on twenty of the lone water's states,
# and what S4r's words hold of it is taken off: what is left is what the pairs' and the triples' words miss. A build,
# with no stake (kernel/S4M_RESULTS.md; standard/registry/kernel.arms_summed.json). The module is S4r's with the
# memory's map forked and two new fragments. The referee's tests are in the holon-kernel-ref tests above. pin4m writes
# pins4m.json again; pins4m.sha256 holds it, the three fragments, the record, the gate's rows and the module,
# kernel_s4m.wasm, which kernel/build_s4m.sh builds: 2,026,424 bytes, 5,068 pages. gate4m.mjs reads seven tests, S4r's
# own bits on this module among them. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4m 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4m.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { m_out=$(cd kernel && node gate4m.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S4m kernel gates: 7/7$' <<<"$m_out"; }; } \
  && ok "the kernel, S4m: the committed kernel_s4m.wasm meets the referee's pins (pins4m.sha256; S4m 7 of 7 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4m: the committed kernel_s4m.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4m; cd kernel; sha256sum -c pins4m.sha256; node gate4m.mjs --no-cost)"

exit $fail
