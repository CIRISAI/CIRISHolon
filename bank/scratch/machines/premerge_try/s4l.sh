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

# S4l (2026-12-26, build mode; kernel/briefs/LIMIT.md): two waters solved as they stand and in the pair's functions,
# in aug-cc-pVDZ and in aug-cc-pVTZ, and the limit that the two ways meet in; three waters with every part solved in
# the three's functions. The electrons' repulsion is a sum of squares, formed once a set of functions. A build, with
# no stake (kernel/S4L_RESULTS.md; standard/registry/kernel.limit_solve.json). The referee's L0 is in the
# holon-kernel-ref tests above. pin4l writes pins4l.json and the table of the spaces again; pins4l.sha256 holds them,
# the fragments, the module, kernel_s4l.wasm, which kernel/build_s4l.sh builds: 81,692 bytes, 5,664 pages, and the
# shifts of the joined law's rows, limit4l.json. gate4l.mjs reads seven tests: the records by bits, the refusals, the
# regime, S4b's own numbers, known answers, the two ways over every kept pair, and thirds that are known. It takes two
# of the 24 pairs here (--small leaves the times and three scripts out too).
cargo run -q --release -p holon-kernel-ref --example pin4l 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4l.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4l.mjs --small 2>/dev/null | grep -Eq '^S4l kernel gates: 7/7 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4l: the committed kernel_s4l.wasm meets the referee's pins (pins4l.sha256; S4l 7 gates, the 24 pairs of the map and the cost a quiet-machine run)" \
  || no "the kernel, S4l: the committed kernel_s4l.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4l; cd kernel; sha256sum -c pins4l.sha256; node gate4l.mjs)"

exit $fail
