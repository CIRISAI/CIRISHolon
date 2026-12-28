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

# S5l (2026-12-25, build mode; kernel/briefs/LAW.md): the kernel's own law of water beside TIP3P, a record of a bank that
# one call lays into the tables the step reads: masses by the count of S3c, a shape, a charge, a field, three walls and
# two contacts. A build, with no stake (CLAUDE.md, "How a build runs"; kernel/S5L_RESULTS.md). The referee's L0 is in
# the holon-kernel-ref tests above. pin5l writes pins5l.json and src_s5l/9l_table5l.wat again; pins5l.sha256 holds
# them, the older modules, every fragment the module joins, and the module, kernel_s5l.wasm, which
# kernel/build_s5l.sh builds: 157,859 bytes, 1,344 pages. gate5l.mjs reads L1 to L8, the bench's gate on this module
# among them; L9, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5l 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5l.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5l.mjs --no-cost 2>/dev/null | grep -q '^S5l kernel gates: 8/8 (1205 records; L9 not read; '); } \
  && ok "the kernel, S5l: the committed kernel_s5l.wasm meets the referee's pins (pins5l.sha256; S5l 8 gates, L9 a quiet-machine run)" \
  || no "the kernel, S5l: the committed kernel_s5l.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5l; cd kernel; sha256sum -c pins5l.sha256; node gate5l.mjs --no-cost)"

exit $fail
