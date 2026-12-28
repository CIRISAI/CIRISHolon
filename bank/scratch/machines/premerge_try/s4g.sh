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

# S4g (2026-12-28, build mode; kernel/briefs/LAG.md): the electrons' lag behind the moving nuclei, by the mean
# field's filled orbitals at two places a step apart. A build, with no stake (kernel/S4G_RESULTS.md;
# standard/registry/kernel.lag.json). The module is S4w's fragments with the memory's map forked and one new fragment.
# The referee's G0 is in the holon-kernel-ref tests above. pin4g writes pins4g.json again; pins4g.sha256 holds it, the
# fragments and the module, kernel_s4g.wasm, which kernel/build_s4g.sh builds: 87,585 bytes, 12,710 pages. gate4g.mjs
# reads G1 to G7 in five lines: the records by bits with the codes and the regime, a place met with itself, hydrogen's
# pair moved whole against its electrons' kinetic energy, the step halved with the masses and a water moved and
# turned, and a pair far off. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4g 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4g.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4g.mjs --no-cost 2>/dev/null | grep -q '^S4g kernel gates: 5/5 (120 records), the cost not read$'); } \
  && ok "the kernel, S4g: the committed kernel_s4g.wasm meets the referee's pins (pins4g.sha256; S4g 5 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4g: the committed kernel_s4g.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4g; cd kernel; sha256sum -c pins4g.sha256; node gate4g.mjs --no-cost)"

exit $fail
