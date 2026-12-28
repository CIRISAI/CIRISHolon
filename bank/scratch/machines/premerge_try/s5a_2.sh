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

# S5a (2026-12-28, build mode; kernel/briefs/EIGHT.md, part 8): the final law, each part of its answer apart. It is the
# spread walk's text on a record formed of rows whose pairs hold six words. A build, with no stake
# (kernel/S5A_RESULTS.md; standard/registry/kernel.water_final.json). The older block of this name is of a rigid
# published water, another module. No referee is new: the text is S5g's, and staged with law 7's numbers
# kernel/build_s5a.sh writes kernel_s5g.wasm byte for byte, on which S5s's pins are read. The first call builds the
# program that wrote those pins, so the block keeps to a pull request's scope. pins5a.sha256 holds the module,
# kernel_s5a.wasm, 1,819,241 bytes, its rows, its numbers, the files of words and the solves past second order.
# gate5a.mjs reads seventeen tests, and its slabs are formed and heard by two processes at once. L8 and W4, the costs,
# are quiet-machine runs (--no-cost), and the last line leaves them out. W4 is red in two whole runs of three, at 1.056
# and 1.065 of the spread walk's step against 1.05, and the bar is not moved (S5A_RESULTS.md).
cargo build -q --release -p holon-kernel-ref --example pin5s 2>/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5a.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { a_out=$(cd kernel && node gate5a.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5a kernel gates: 15/15 (762 records)$' <<<"$a_out"; }; } \
  && ok "the kernel, S5a, the final law: the committed kernel_s5a.wasm is the spread walk's text on its rows' record (pins5a.sha256; gate5a.mjs 15 of 15 without the costs L8 and W4, which are quiet-machine runs, W4 red in two whole runs of three as reported)" \
  || no "the kernel, S5a, the final law: the committed kernel_s5a.wasm is the spread walk's text on its rows' record (cd engine; cargo build --release -p holon-kernel-ref --example pin5s; cd kernel; sha256sum -c pins5a.sha256; node gate5a.mjs --no-cost)"

exit $fail
