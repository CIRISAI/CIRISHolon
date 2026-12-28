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

# S5u (2026-12-26, build mode; kernel/briefs/WHOLE.md): the whole liquid answers. Under law 6 every molecule bends
# once, in the field of all the others, the charges reach their end by clouds near and by waves far, and the far pull
# has its own third. One call forms the law from the 3,358 pairs and 3,040 triples of map5u.json. A build, with no
# stake (kernel/S5U_RESULTS.md; standard/registry/kernel.water_whole.json). The referee's tests are in the
# holon-kernel-ref tests above. pin5u writes pins5u.json again; pins5u.sha256 holds it, the map, the fragments and the
# module, kernel_s5u.wasm, which kernel/build_s5u.sh builds: 1,691,018 bytes, 2,806 pages. gate5u.mjs reads nine
# tests: the records by bits, S5j's records on this module, the slope, the solves, the reach against the whole sum,
# the wall, a round of its own walk, that it stands, the doubt, and the refusals. All nine are green. The cost is a
# quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5u 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5u.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { u_out=$(cd kernel && node gate5u.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5u kernel gates: 9/9 (1477 records)' <<<"$u_out"; }; } \
  && ok "the kernel, S5u: the committed kernel_s5u.wasm meets the referee's pins (pins5u.sha256; S5u 9 of 9 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5u: the committed kernel_s5u.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5u; cd kernel; sha256sum -c pins5u.sha256; node gate5u.mjs --no-cost)"

exit $fail
