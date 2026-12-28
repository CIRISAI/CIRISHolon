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

# S5k (2026-12-25, build mode; kernel/briefs/BENCH.md): the bench, the kernel's own molecules laid as a column of ice
# with layers of it held at set temperatures, their heat counted and the temperature read in bins. A build, with no
# stake (CLAUDE.md, "How a build runs"; kernel/S5K_RESULTS.md; standard/registry/kernel.water_bench.json). The
# referee's K0 is in the holon-kernel-ref tests above. pin5k writes pins5k.json and the ice table's fragment again;
# pins5k.sha256 holds them, the six older modules with their fragments and the bench module, kernel_s5k.wasm, which
# kernel/build_s5k.sh builds from the flow module's seven fragments, unchanged, and kernel/src_s5k/ on a memory of
# 1,180 pages. gate5k.mjs reads K1 to K8 and K10 on the committed modules, the flow's gate on the bench module among
# them; K9, the cost, is a quiet-machine run (--no-cost). Four of the six numbers of the row the bench was built to
# measure are read (kernel/S5K_RESULTS.md); no gate reads them.
cargo run -q --release -p holon-kernel-ref --example pin5k 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5k.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5k.mjs --no-cost 2>/dev/null | grep -q '^S5k kernel tests: 9/9 (K9 not read)$'); } \
  && ok "the kernel, S5k: the committed kernel_s5k.wasm meets the referee's pins (pins5k.sha256; S5k 9 tests, K9 a quiet-machine run)" \
  || no "the kernel, S5k: the committed kernel_s5k.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5k; cd kernel; sha256sum -c pins5k.sha256; node gate5k.mjs --no-cost)"

exit $fail
