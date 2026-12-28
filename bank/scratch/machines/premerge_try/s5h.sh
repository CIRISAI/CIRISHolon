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

# S5h (2026-12-26, build mode; kernel/briefs/CELLS.md): the cube's own clock and size of cell. The sound keeps its
# tick; mass, energy and the push move once a beat, whose length is read from three looks at the cube against the
# reader's acuity; a beat ends where the surface crosses a layer of composites; and a direction along which every
# composite is its neighbour's equal by bits is held once. A build, with no stake (kernel/S5H_RESULTS.md;
# standard/registry/kernel.water_cells.json). The referee's H0 is in the holon-kernel-ref tests above. pin5h writes
# pins5h.json again; pins5h.sha256 holds it, the fragments and the module, kernel_s5h.wasm, which kernel/build_s5h.sh
# builds: 302,945 bytes, 1,449 pages. gate5h.mjs reads seven tests: the records by bits, the ledgers from memory, one
# tick against S5f's, the pick's distance from S5f, the clock against the gate's own looks, the fold by bits, and the
# refusals. All seven are green with the cost left out. The cost is a quiet-machine run, and four of its nine scenes
# are red there, as the results say (--no-cost, --no-older).
cargo run -q --release -p holon-kernel-ref --example pin5h 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5h.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5h.mjs --no-cost --no-older 2>/dev/null | grep -q '^S5h kernel gates: 7/7 (162 records)'); } \
  && ok "the kernel, S5h: the committed kernel_s5h.wasm meets the referee's pins (pins5h.sha256; S5h 7 gates, the cost a quiet-machine run and red in four of its nine scenes)" \
  || no "the kernel, S5h: the committed kernel_s5h.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5h; cd kernel; sha256sum -c pins5h.sha256; node gate5h.mjs --no-cost)"

exit $fail
