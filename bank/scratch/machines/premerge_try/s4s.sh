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

# S4s (2026-12-28, build mode; kernel/briefs/SHARED.md): the arms' shared answer. What the sixteen nearest add to a
# molecule's pull with their own arms as long as they stand is solved at 48 places; the water answers it, half of what
# two waters would both count comes off, and one line lays it with the level and the turning on the words of pairs and
# triples. A build, with no stake (kernel/S4S_RESULTS.md; standard/registry/kernel.arms_shared.json). The module is
# S4m's with the memory's map forked and two new fragments. The referee's tests are in the holon-kernel-ref tests
# above. pin4s writes pins4s.json again; pins4s.sha256 holds it, the three fragments, the record, the gate's rows and
# the module, kernel_s4s.wasm, which kernel/build_s4s.sh builds: 2,032,990 bytes, 5,069 pages. gate4s.mjs reads eight
# tests, S4m's own bits on this module among them. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4s 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4s.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { s_out=$(cd kernel && node gate4s.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S4s kernel gates: 8/8$' <<<"$s_out"; }; } \
  && ok "the kernel, S4s: the committed kernel_s4s.wasm meets the referee's pins (pins4s.sha256; S4s 8 of 8 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4s: the committed kernel_s4s.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4s; cd kernel; sha256sum -c pins4s.sha256; node gate4s.mjs --no-cost)"

exit $fail
