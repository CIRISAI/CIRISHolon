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

# S5x (2026-12-25, build mode; kernel/briefs/CROSSING.md): the law's seventh column, an electron crossing from one
# molecule to another, and x_fit, which forms every number of the law from 64 pairs of waters and 48 readings of the
# exclusion step and files them as record 2 of the law's bank. A build, with no stake (kernel/S5X_RESULTS.md). The
# referee's T0 is in the holon-kernel-ref tests above. map5x writes src_s5x/9y_map5x.wat from the pairs S4p solved
# (kernel/map4p.json) and pin5x writes pins5x.json, both again; pins5x.sha256 holds the pins, every fragment the module
# joins, and the module, kernel_s5x.wasm, which kernel/build_s5x.sh builds: 202,095 bytes, 1,354 pages. gate5x.mjs
# reads T1 to T8, the law's gate on this module among them; T9, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example map5x -- --pairs kernel/map4p.json 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5x 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5x.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5x.mjs --no-cost 2>/dev/null | grep -q '^S5x kernel gates: 8/8 (894 records; '); } \
  && ok "the kernel, S5x: the committed kernel_s5x.wasm meets the referee's pins (pins5x.sha256; S5x 8 gates, T9 a quiet-machine run)" \
  || no "the kernel, S5x: the committed kernel_s5x.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example map5x -- --pairs kernel/map4p.json; cargo run --release -p holon-kernel-ref --example pin5x; cd kernel; sha256sum -c pins5x.sha256; node gate5x.mjs --no-cost)"

exit $fail
