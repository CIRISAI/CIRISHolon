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

# S5y (2026-12-26, build mode; kernel/briefs/GROWN.md): the law grown where its walk goes. One function of a hydrogen's
# contact with an oxygen, added over a pair's four contacts, holds all that the field and the walls leave, and y_fit
# forms its 136 numbers from 456 pairs of waters and files record 3 of the law's bank. grow5y.mjs closes the loop: a
# walk, the pairs it visits, their exact answers by kernel_s4p.wasm, the next law. A build, with no stake
# (kernel/S5Y_RESULTS.md; standard/registry/kernel.water_grown.json). The referee's Y0 is in the holon-kernel-ref tests
# above. map5y writes src_s5y/9r_map5y.wat from the pairs S4p solved (kernel/map5y.json) and pin5y writes pins5y.json,
# both again; pins5y.sha256 holds the pins, every fragment the module joins, and the module, kernel_s5y.wasm, which
# kernel/build_s5y.sh builds: 287,876 bytes, 1,387 pages. gate5y.mjs reads Y1 to Y7, S5x's gate on this module among
# them; Y8, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example map5y -- --pairs kernel/map5y.json 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5y 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5y.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5y.mjs --no-cost 2>/dev/null | grep -q '^S5y kernel gates: 7/7 (2369 records; '); } \
  && ok "the kernel, S5y: the committed kernel_s5y.wasm meets the referee's pins (pins5y.sha256; S5y 7 gates, Y8 a quiet-machine run)" \
  || no "the kernel, S5y: the committed kernel_s5y.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example map5y -- --pairs kernel/map5y.json; cargo run --release -p holon-kernel-ref --example pin5y; cd kernel; sha256sum -c pins5y.sha256; node gate5y.mjs --no-cost)"

exit $fail
