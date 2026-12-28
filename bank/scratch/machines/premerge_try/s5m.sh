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

# S5m (2026-12-22, SCAFFOLD 15.7; SPEC_S5 Amendments 21 to 25): the element of elements on the ground, on the slab
# tiled 3 x 3. Read at branch (h) (kernel/S5M_RESULTS.md; standard/registry/kernel.stake_s5m.json). The referee's L0
# is in the holon-kernel-ref tests above. pin5m writes pins5m.json again; pins5m.sha256 holds it and the mesh module,
# kernel_s5m.wasm, which kernel/build_s5m.sh builds from kernel_s5.wasm's own S5 text on a memory of 503 pages
# (kernel/src_s5m/00_memory.wat). gate5m.mjs reads L1, L3 to L7 and L9 on the two committed modules. L2 is the gate
# above, on the same kernel_s5.wasm, and is left out here (--no-l2); L10, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5m 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5m.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5m.mjs --no-l2 --no-cost 2>/dev/null | grep -q '^S5m kernel gates: 7/7 (L2 not read) (L10 not read)$'); } \
  && ok "the kernel, S5m: the committed kernel_s5.wasm and kernel_s5m.wasm meet the referee's pins (pins5m.sha256; S5m 7 gates, L2 the gate above, L10 a quiet-machine run)" \
  || no "the kernel, S5m: the committed kernel_s5.wasm and kernel_s5m.wasm meet the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5m; cd kernel; sha256sum -c pins5m.sha256; node gate5m.mjs --no-l2 --no-cost)"

exit $fail
