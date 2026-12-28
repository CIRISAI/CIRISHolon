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

# S5v (2026-12-26, build mode; kernel/briefs/SHEET.md): the chain from a law of water to the cube's own sheet. v_steps
# steps the walk and keeps a book of the push along the column, from which two gauges read one pressure; sheet5v, an
# example of the referee, puts one function through the readings, ties ice to it and lays the file that the reader of
# phases takes with no change; f_law hands the flow its three conductivities and three heats. A build, with no stake
# (kernel/S5V_RESULTS.md; standard/registry/kernel.water_sheet.json). The referee's V0 is in the holon-kernel-ref
# tests above. pin5v writes pins5v.json again; pins5v.sha256 holds it, the fragments and the module, kernel_s5v.wasm,
# which kernel/build_s5v.sh builds from S5y's fragments and its own: 289,129 bytes, 1,388 pages. gate5v.mjs reads V1
# and V2, the law's own records and S5f's among them; the cost is a quiet-machine run (--no-cost). sheetgate5v.mjs
# reads V3 to V5: the builder on waters whose answer is known, the sheet by the kernel's readers, the flow on it.
cargo run -q --release -p holon-kernel-ref --example pin5v 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5v.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { (cd kernel && node gate5v.mjs --no-cost 2>/dev/null | grep -q '^S5v kernel gates: 2/2 green') \
            && (cd kernel && node sheetgate5v.mjs 2>/dev/null | grep -q '^green: V3, V4 and V5'); }; } \
  && ok "the kernel, S5v: the committed kernel_s5v.wasm meets the referee's pins (pins5v.sha256; S5v 2 kernel gates and the sheet's 3, the cost a quiet-machine run)" \
  || no "the kernel, S5v: the committed kernel_s5v.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5v; cd kernel; sha256sum -c pins5v.sha256; node gate5v.mjs --no-cost; node sheetgate5v.mjs)"

exit $fail
