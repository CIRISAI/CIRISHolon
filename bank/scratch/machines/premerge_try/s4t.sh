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

# S4t (2026-12-26, build mode; kernel/briefs/THIRD.md): three molecules at rest, the electrons of all three solved at
# once, of each two and of each alone, by coupled cluster with single and double excitations in the declared basis
# STO-3G; what the three hold that no pair of them holds, and how far one molecule bends to a field. A build, with no
# stake (kernel/S4T_RESULTS.md; standard/registry/kernel.third_solve.json). The referee's T0 is in the holon-kernel-ref
# tests above. pin4t writes pins4t.json again; pins4t.sha256 holds it, the fragments and the module, kernel_s4t.wasm,
# which kernel/build_s4t.sh builds: 73,899 bytes, 2,048 pages. gate4t.mjs reads T1 to T4, the exact thirds and S4e's
# gate on this module among them; the cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4t 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4t.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4t.mjs --no-cost 2>/dev/null | grep -q '^S4t kernel gates: 4/4 (154 records)$'); } \
  && ok "the kernel, S4t: the committed kernel_s4t.wasm meets the referee's pins (pins4t.sha256; S4t 4 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4t: the committed kernel_s4t.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4t; cd kernel; sha256sum -c pins4t.sha256; node gate4t.mjs --no-cost)"

exit $fail
