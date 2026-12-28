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

# S3c (2026-12-25, build mode; kernel/briefs/NUCLEUS.md): the nucleus from the hadron's closed sets of words, its charge,
# its electrons and its mass counted and not declared. A build, with no stake (CLAUDE.md, "How a build runs";
# kernel/S3C_RESULTS.md; standard/registry/kernel.nucleus_count.json). The referee's C0 is in the holon-kernel-ref
# tests above. pin3c writes pins3c.json again; pins3c.sha256 holds it, S3's two fragments and its pins, and the module,
# kernel_s3c.wasm, which kernel/build_s3c.sh builds from them and kernel/src_s3c/. gate3c.mjs reads C1 to C8, S3's own
# gate on this module among them.
cargo run -q --release -p holon-kernel-ref --example pin3c 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins3c.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate3c.mjs 2>/dev/null | grep -q '^S3c kernel gates: 8/8 (4140 records)$'); } \
  && ok "the kernel, S3c: the committed kernel_s3c.wasm meets the referee's pins (pins3c.sha256; S3c 8 gates)" \
  || no "the kernel, S3c: the committed kernel_s3c.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin3c; cd kernel; sha256sum -c pins3c.sha256; node gate3c.mjs)"

exit $fail
