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

# S5c (2026-12-28, build mode; kernel/briefs/STEP.md): the count of the nuclei's motion with the walk's step in its
# weight. A walk of step t swings a spring at another frequency than its own and holds it too hot; S5n's count takes
# both as heard, and this one puts both right. A build, with no stake (kernel/S5C_RESULTS.md;
# standard/registry/kernel.count_step.json): S5n's module, sources and pins stand byte for byte, and no number of the
# cube or of the page moves. The referee's G0 is in the holon-kernel-ref tests above. pin5c writes pins5c.json again;
# pins5c.sha256 holds it, the two fragments and the module, kernel_s5c.wasm, which kernel/build_s5c.sh builds from
# S5y's fragments and its own: 295,414 bytes, 1,613 pages. gate5c.mjs reads G3 to G6. G1 and G2 walk law 7 for 41
# minutes and are run by hand (--walk MODULE), and s5c_runs/heard120.json keeps what they heard; the cost is a
# quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5c 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5c.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { r_out=$(cd kernel && node gate5c.mjs --no-walk --no-cost 2>/dev/null || true); \
            grep -q '^S5c kernel gates: 4/4 (791 records)$' <<<"$r_out"; }; } \
  && ok "the kernel, S5c: the committed kernel_s5c.wasm meets the referee's pins (pins5c.sha256; S5c 4 of 4 gates with no walk, G1 and G2 walked by hand, the cost a quiet-machine run)" \
  || no "the kernel, S5c: the committed kernel_s5c.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5c; cd kernel; sha256sum -c pins5c.sha256; node gate5c.mjs --no-walk --no-cost)"

exit $fail
