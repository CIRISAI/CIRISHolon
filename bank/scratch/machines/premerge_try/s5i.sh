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

# S5i (2026-12-28, build mode; kernel/briefs/RING.md): the ring of copies. P copies of a column of rigid waters walk as
# one ring, each nucleus tied to itself in the next copy, and each copy stands in an instance of a law's own module. A
# build, with no stake (kernel/S5I_RESULTS.md; standard/registry/kernel.ring_copies.json): it changes no law's module
# and no number of law 7, of its sheet or of the page. The referee's own tests are in the holon-kernel-ref tests above.
# pin5i writes pins5i.json again; pins5i.sha256 holds it, the two texts of kernel/src_s5i and the module,
# kernel_s5i.wasm, which kernel/build_s5i.sh builds: 12,068 bytes, 72 pages. gate5i.mjs reads six tests, I0 to I5. I3
# reads the kept walks of a published ice in kernel/s5i_runs and walks none of them again. I4, the cost, is a
# quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5i 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5i.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { r_out=$(cd kernel && node gate5i.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5i kernel gates: 5/5 (181 records)$' <<<"$r_out"; }; } \
  && ok "the kernel, S5i: the committed kernel_s5i.wasm meets the referee's pins (pins5i.sha256; S5i 5 of 5 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5i: the committed kernel_s5i.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5i; cd kernel; sha256sum -c pins5i.sha256; node gate5i.mjs --no-cost)"

exit $fail
