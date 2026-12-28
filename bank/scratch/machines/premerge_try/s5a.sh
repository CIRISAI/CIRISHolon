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

# S5a, S5b and S5r (2026-12-22): rigid water, the fluid element and the molecule-type column on their OWN module,
# engine/kernel/kernel_s5.wasm (SPEC_S5 Amendment 2 item 1: pages 486 to 488 of a 489-page memory, apart from
# kernel.wasm). The referee's M0 is in the holon-kernel-ref tests above. Here pin5 and pin5b write pins5.json,
# pins5b.json, pins5b_h.json and the two generated tables again; pins5.sha256 holds the pins, the tables and the
# committed binary. gate5b.mjs reads S5b's M8, M12, M13, M9, M5 and M5b on the committed bytes, and for M13 runs
# gate5.mjs, unchanged, which reads S5a's M1 to M4, M6, M7, M9 and M11 on the same bytes. M9 validates the regime
# with wasm-tools (fixed-width v128 on, relaxed SIMD off: Amendment 11), so the gates run where node and wasm-tools
# both are; without them the hashes still tie the binary to the records' runs.
# S5r (2026-12-22, SCAFFOLD 15.6): the rule between coarse elements on the same module. The referee's R0 is in the
# holon-kernel-ref tests above. pin5r writes pins5r.json again, and pins5.sha256 holds it. gate5r.mjs reads R1, R3,
# R4, R5 and R9 on the committed bytes and, for R2, runs gate5b.mjs unchanged, which runs gate5.mjs unchanged.
cargo run -q --release -p holon-kernel-ref --example pin5 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5b 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5b -- --horizon 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5r 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5r.mjs --no-cost 2>/dev/null | grep -c -e '^  |   | S5a kernel gates: 8/8$' -e '^  | S5b kernel gates: 6/6$' -e '^S5r kernel gates: 6/6$' | grep -q '^3$'); } \
  && ok "the kernel, S5a, S5b and S5r: the committed kernel_s5.wasm meets the referee's pins (S5a 8 gates, S5b 6 gates, S5r 6 gates; S5_RESULTS.md, S5B_RESULTS.md, S5R_RESULTS.md)" \
  || no "the kernel, S5a, S5b and S5r: the committed kernel_s5.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5; the same for pin5b, pin5b -- --horizon and pin5r; cd kernel; sha256sum -c pins5.sha256; node gate5r.mjs --no-cost)"

exit $fail
