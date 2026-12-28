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

# S4f (2026-12-28, build mode; kernel/briefs/OWN.md): the triples' own pull on the field's own answer. The kernel solves
# what the field alone makes three bent waters answer, four parts of six numbers, and S4m's own pull is formed again on
# 1,770 solved triples with those parts beside its columns. S4s's lists, their line and the words of law 7's rows stand
# on it, and the level is summed over every water of 32 slabs. A build, with no stake (kernel/S4F_RESULTS.md;
# standard/registry/kernel.arms_own.json). The module is S4s's with the memory's map forked, one new fragment and four
# records. The referee's tests are in the holon-kernel-ref tests above. pin4f writes pins4f.json again; pins4f.sha256
# holds it, the fragments, the records, the gate's scripts and the module, kernel_s4f.wasm, which kernel/build_s4f.sh
# builds: 2,039,689 bytes, 5,070 pages. gate4f.mjs reads ten tests, S4s's own bits on this module's text among them.
cargo run -q --release -p holon-kernel-ref --example pin4f 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4f.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { f_out=$(cd kernel && node gate4f.mjs 2>/dev/null || true); \
            grep -q '^S4f kernel gates: 10/10$' <<<"$f_out"; }; } \
  && ok "the kernel, S4f: the committed kernel_s4f.wasm meets the referee's pins (pins4f.sha256; S4f 10 of 10 gates)" \
  || no "the kernel, S4f: the committed kernel_s4f.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4f; cd kernel; sha256sum -c pins4f.sha256; node gate4f.mjs)"

exit $fail
