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

# S4r (2026-12-27, build mode; kernel/briefs/PULLS.md): what pulls an arm. Three slopes and three curves of a water's
# two arms and its angle, formed on the kernel's own solves as a function of where a neighbour stands, and the word of
# what three waters do to an arm that no two of them do. A build, with no stake (kernel/S4R_RESULTS.md;
# standard/registry/kernel.arms_pulls.json). The module is S5s's with two fragments forked and two new ones. The
# referee's tests are in the holon-kernel-ref tests above. pin4r writes pins4r.json again; pins4r.sha256 holds it, the
# rows, the fragments and the module, kernel_s4r.wasm, which kernel/build_s4r.sh builds: 1,889,267 bytes, 5,065 pages.
# gate4r.mjs reads eight tests. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4r 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4r.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { r_out=$(cd kernel && node gate4r.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S4r kernel gates: 8/8 (2129 records)' <<<"$r_out"; }; } \
  && ok "the kernel, S4r: the committed kernel_s4r.wasm meets the referee's pins (pins4r.sha256; S4r 8 of 8 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4r: the committed kernel_s4r.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4r; cd kernel; sha256sum -c pins4r.sha256; node gate4r.mjs --no-cost)"

exit $fail
