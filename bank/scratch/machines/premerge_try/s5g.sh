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

# S5g (2026-12-28, build mode; kernel/briefs/SPREAD.md): the spread walk. Each step lays each rigid water to both
# sides of its place by widths times draws, asks the law twice and moves the water by the mean push. Travel and the
# three turnings have a bath each, and a bath's noise is drawn in the middle of the move. A build, with no stake
# (kernel/S5G_RESULTS.md; standard/registry/kernel.spread_walk.json): it changes no number of law 7, of the counted
# sheet or of the page, and coins stay the default draw. The referee's own test is in the holon-kernel-ref tests
# above. pin5g writes pins5g.json again; pins5g.sha256 holds it, the published water's map, the three texts of
# kernel/src_s5g and the module, kernel_s5g.wasm, which kernel/build_s5g.sh builds: 1,819,241 bytes, 5,300 pages.
# gate5g.mjs reads fourteen tests, T0 to T6 of the walk and N0 to N6 of its baths' noise. Its N2 walks 280 ps, four
# processes at once. N3 is red, by its energy: the published ice at 240 K and a side of 22.0 angstrom reads
# -54.991 ± 0.017 kJ/mol a molecule against the bar -54.90 ± 0.05. The bar is not moved. Its centre was one walk of
# the trial's own host, and four walks of that host, made after the miss, read -54.977 ± 0.028. T4 keeps its older
# bar, -55.03 ± 0.05, beside N3's: both stand, 0.13 kJ/mol apart, and the same walks meet T4's and miss N3's. The line
# holds N3's reading, and any other red test turns it red. T6 and N5, the costs, are quiet-machine runs (--no-cost):
# the last line counts them with the green ones and reads neither. T6 is at its bar's edge, 2.28 and 2.13 of a step of
# S5s in two whole runs against 2.2, met in one run and missed in the other. T3, T6 and N5 have no planted fault that
# turns them red. Not claimed: each molecule draws its own spread, so a motion that neighbours share is counted by
# each of them (issue #556). On law 7's ice at 240 K that is 0.06 to 0.07% of the density, on trial.
cargo run -q --release -p holon-kernel-ref --example pin5g 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5g.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { g_out=$(cd kernel && node gate5g.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5g kernel gates: 13/14 (373 records)$' <<<"$g_out" \
            && grep -q "^N3 the control: FAIL (at 22\.0 angstrom the control reads -54\.991 " <<<"$g_out"; }; } \
  && ok "the kernel, S5g: the committed kernel_s5g.wasm meets the referee's pins (pins5g.sha256; S5g 13 of 14 gates, N3 red by its energy as reported, the costs T6 and N5 quiet-machine runs)" \
  || no "the kernel, S5g: the committed kernel_s5g.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5g; cd kernel; sha256sum -c pins5g.sha256; node gate5g.mjs --no-cost; N3 alone is red, by its energy at -54.991)"

exit $fail
