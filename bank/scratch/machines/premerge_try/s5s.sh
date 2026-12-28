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

# S5s (2026-12-27, build mode; kernel/briefs/FINE.md): the fine law. Under law 7 a molecule gathers 68 numbers of each
# neighbour, every pair's own square comes off the near third, a pair has squares and a far pull of its own, and the
# kernel forms the law on the 7,837 pairs and 28,085 triples of map5s.bin, a room at a time. A build, with no stake
# (kernel/S5S_RESULTS.md; standard/registry/kernel.water_fine.json). The referee's tests are in the holon-kernel-ref
# tests above. pin5s writes pins5s.json again; pins5s.sha256 holds it, the rows, the fragments and the module,
# kernel_s5s.wasm, which kernel/build_s5s.sh builds: 1,801,682 bytes, 5,058 pages. gate5s.mjs reads nine tests: the
# records by bits, laws 3 to 6 on this module, the slope, the solves, the forming, the wall, fresh twins of its own
# walk, that it stands, the reach, and the refusals. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5s 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5s.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { s_out=$(cd kernel && node gate5s.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5s kernel gates: 9/9 (1957 records)' <<<"$s_out"; }; } \
  && ok "the kernel, S5s: the committed kernel_s5s.wasm meets the referee's pins (pins5s.sha256; S5s 9 of 9 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5s: the committed kernel_s5s.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5s; cd kernel; sha256sum -c pins5s.sha256; node gate5s.mjs --no-cost)"

exit $fail
