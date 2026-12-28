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

# The sheet in counts (2026-12-26, build mode; kernel/briefs/COUNTED.md): the nuclei's counts heard at the places that
# the sheet is made from, one free energy added for the fluid and one for ice, and the readings moved by their slopes.
# No new kernel text and no new module: build_s5n.sh lays the count past a law's last page, and with no argument it
# gives kernel_s5n.wasm by bytes. count5v.mjs reads D0 to D4 with no walk, and its faults plants thirteen, each
# caught by one of those. D0's walk, D4 on heard rows and D5 are the runs' (kernel/COUNTED_RESULTS.md).
{ _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
     || { c_dir=$(mktemp -d) && (cd kernel && bash build_s5n.sh "$c_dir/default.wasm" >/dev/null 2>&1 && cmp -s "$c_dir/default.wasm" kernel_s5n.wasm); c_ok=$?; rm -rf "$c_dir"; [ "$c_ok" = 0 ] \
          && (cd kernel && node count5v.mjs test 2>/dev/null | grep -q '^count5v: 5 of 5$') \
          && (cd kernel && node count5v.mjs faults 2>/dev/null | grep -q '^count5v faults: 13 of 13 caught$'); }; } \
  && ok "the kernel, the sheet in counts: build_s5n.sh's default is kernel_s5n.wasm, count5v.mjs D0 to D4 with no walk, 13 of 13 faults caught" \
  || no "the kernel, the sheet in counts (cd engine/kernel; bash build_s5n.sh /tmp/s5n.wasm; cmp /tmp/s5n.wasm kernel_s5n.wasm; node count5v.mjs test; node count5v.mjs faults)"

exit $fail
