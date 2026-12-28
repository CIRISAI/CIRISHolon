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

# S5f (2026-12-24, build mode; kernel/briefs/FLOW.md): the flow, water's mass, energy and momentum moved between
# composites in whole numbers, the phases read from the sheet. A build, with no stake (CLAUDE.md, "How a build runs";
# kernel/S5F_RESULTS.md; standard/registry/kernel.water_flow.json). The referee's F0 is in the holon-kernel-ref tests
# above. pin5f writes pins5f.json again; pins5f.sha256 holds it, the sheet, the five older modules with their
# fragments and the flow module, kernel_s5f.wasm, which kernel/build_s5f.sh builds from the S5 text, kernel/src_s5w/,
# kernel/src_s5t/, kernel/src_s5p/ and kernel/src_s5f/ on a memory of 1,179 pages. gate5f.mjs reads F1 to F13 on the
# committed modules, the phases' gate on the flow module among them; F14, the cost, is a quiet-machine run
# (--no-cost), and the record reads it red at 27 composites a side.
cargo run -q --release -p holon-kernel-ref --example pin5f 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5f.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5f.mjs --no-cost 2>/dev/null | grep -q '^S5f kernel tests: 13/13 (F14 not read)$'); } \
  && ok "the kernel, S5f: the committed kernel_s5f.wasm meets the referee's pins (pins5f.sha256; S5f 13 tests, F14 a quiet-machine run)" \
  || no "the kernel, S5f: the committed kernel_s5f.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5f; cd kernel; sha256sum -c pins5f.sha256; node gate5f.mjs --no-cost)"

exit $fail
