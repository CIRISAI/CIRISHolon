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

# S4e (2026-12-25, build mode; kernel/briefs/EXACT.md): a molecule's electrons solved in the kernel, all at once and
# with nothing dropped, in the declared basis STO-3G: any molecule of S3's ten nuclei with ten orbitals or fewer, and
# from it water's shape and charge. A build, with no stake (kernel/S4E_RESULTS.md). The referee's X0, against the
# engine's own solve, is in the holon-kernel-ref tests above. pin4e writes pins4e.json and src_s4e/98e_table4e.wat
# again; pins4e.sha256 holds them, the four older fragments the module joins, and the module, kernel_s4e.wasm, which
# kernel/build_s4e.sh builds: 55,837 bytes, 1,883 pages. gate4e.mjs reads X1 to X8; X9, the cost, is a quiet-machine
# run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4e 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4e.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4e.mjs --no-cost 2>/dev/null | grep -q '^S4e kernel gates: 8/8 (918 records)$'); } \
  && ok "the kernel, S4e: the committed kernel_s4e.wasm meets the referee's pins (pins4e.sha256; S4e 8 gates, X9 a quiet-machine run)" \
  || no "the kernel, S4e: the committed kernel_s4e.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4e; cd kernel; sha256sum -c pins4e.sha256; node gate4e.mjs --no-cost)"

exit $fail
