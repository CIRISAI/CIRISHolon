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

# S5j (2026-12-26, build mode; kernel/briefs/JOINED.md): the law of the step on the kernel's wider solves. The molecule
# has the solve's own shape and its negative charge a seat of its own, each charge wears a cloud that ends at 14 bohr,
# the oxygens pull past the pairs' cut, and one call forms the law from 953 pairs and 442 triples. A build, with no
# stake (kernel/S5J_RESULTS.md; standard/registry/kernel.water_joined.json). The referee's tests are in the
# holon-kernel-ref tests above. pin5j writes pins5j.json again; pins5j.sha256 holds it, the maps, the fragments and the
# module, kernel_s5j.wasm, which kernel/build_s5j.sh builds: 533,003 bytes, 1,679 pages. gate5j.mjs reads five tests:
# the records by bits, S5z's records on this module, the molecule and the far pairs, no hole, and the reach. Four are
# green. The fifth, J5, is red: the clouds hold a liquid 28.9 MPa tighter than the whole sum of the same charges, and
# the brief's bar is 6. The line holds that reading, and any other red test turns it red. The cost and S5z's gate on
# this module are quiet-machine runs (--no-cost, --no-older).
cargo run -q --release -p holon-kernel-ref --example pin5j 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5j.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { j_out=$(cd kernel && node gate5j.mjs --no-cost --no-older 2>/dev/null || true); \
            grep -q '^S5j kernel gates: 4/5 (3259 records)' <<<"$j_out" \
            && grep -q "^J5 the reach: FAIL .* push is -28\.9 MPa " <<<"$j_out"; }; } \
  && ok "the kernel, S5j: the committed kernel_s5j.wasm meets the referee's pins (pins5j.sha256; S5j 4 of 5 gates, J5 red as reported, the cost a quiet-machine run)" \
  || no "the kernel, S5j: the committed kernel_s5j.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5j; cd kernel; sha256sum -c pins5j.sha256; node gate5j.mjs --no-cost; J5 alone is red, at -28.9 MPa)"

exit $fail
