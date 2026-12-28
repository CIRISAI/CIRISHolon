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

# S5n (2026-12-26, build mode; kernel/briefs/COUNT.md): the nuclei's motion held in counts. The walk is heard, not
# touched: six motions a molecule, their last 256 readings, how each agrees with itself later, and from that the share
# of the heat at each frequency; u_count weighs each share by its count over the classical heat. A build, with no stake
# (kernel/S5N_RESULTS.md; standard/registry/kernel.motion_count.json). The referee's N0 is in the holon-kernel-ref
# tests above. pin5n writes pins5n.json again; pins5n.sha256 holds it, the two fragments and the module,
# kernel_s5n.wasm, which kernel/build_s5n.sh builds from S5y's fragments and its own: 294,488 bytes, 1,613 pages.
# gate5n.mjs reads N1 to N6, S5y's gate on this module among them; the cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5n 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5n.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5n.mjs --no-cost 2>/dev/null | grep -q '^S5n kernel gates: 6/6 (396 records)$'); } \
  && ok "the kernel, S5n: the committed kernel_s5n.wasm meets the referee's pins (pins5n.sha256; S5n 6 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5n: the committed kernel_s5n.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5n; cd kernel; sha256sum -c pins5n.sha256; node gate5n.mjs --no-cost)"

exit $fail
