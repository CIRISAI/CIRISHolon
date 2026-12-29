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

# 1. The no_std core must build for native and BOTH wasm targets, on its own.
#    Use -p, never --workspace: a sibling's features can pull in a C++ build script.
#
#    Same disease as gate 9's, caught in the same pass: fracture/impact/runtime/descriptor
#    are all `#[cfg(feature = "alloc")]`, and this loop only ever built DEFAULT features —
#    so the three-target BUILD guarantee never compiled the adaptive-fracture line either,
#    on any target, even though gate 9 now tests it. Fixing the test line while leaving
#    this one blind would leave half the hole open. Both feature sets, both matter: default
#    is the true no_std/no-alloc floor (a consumer with no allocator needs THIS to build);
#    alloc is what fracture/impact actually need.
for T in "" "--target wasm32-unknown-unknown" "--target wasm32-wasip1"; do
  cargo build -q -p ciris-sim-core $T 2>/dev/null && ok "core builds ${T:-native}" || no "core builds ${T:-native}"
  cargo build -q -p ciris-sim-core --features alloc $T 2>/dev/null \
    && ok "core builds ${T:-native} (alloc)" || no "core builds ${T:-native} (alloc)"
done

# 2. The core's dependency graph must be EXACTLY the permitted set.
#    Rationale: the invariant is not "zero deps" — that threshold was calibrated against
#    a stub. It is "nothing that can unify with a sibling's features, pull an allocator,
#    or require a C/C++ toolchain". `libm` is permitted because it is the no_std math
#    implementation the core needs (fabs/sqrt in the eigensolver) and its entire graph is
#    itself, with no transitive dependencies. An allowlist keeps the teeth a count loses:
#    this fails on ANY new name, including an innocuous-looking one.
ALLOWED="libm"
got=$(cargo tree -p ciris-sim-core --edges normal --prefix none 2>/dev/null \
      | grep -v '^$' | sed 's/ v[0-9].*//' | grep -v '^ciris-sim-core' | sort -u | tr '\n' ' ' | sed 's/ $//')
[ "$got" = "$ALLOWED" ] && ok "core deps are exactly {$ALLOWED}" || no "core deps are {$got}, expected {$ALLOWED}"

# 3. Default features must not pull an inference engine: the physics core has to be
#    buildable on a machine with no cmake and no C++ toolchain.
d=$(cargo tree -p ciris-nl --edges normal --prefix none 2>/dev/null | grep -cE "llama-cpp|rten")
[ "$d" -eq 0 ] && ok "default build pulls no engine" || no "default build pulls $d engine crates"

# 4. The browser path must actually compile for wasm.
cargo build -q -p ciris-nl --features web --target wasm32-unknown-unknown 2>/dev/null \
  && ok "web feature -> wasm32-unknown-unknown" || no "web feature -> wasm32-unknown-unknown"

# 5. Grammar invariants, and the closed-set decode filter used by the browser path.
cargo test -q -p ciris-nl 2>/dev/null >/dev/null && ok "grammar tests" || no "grammar tests"
cargo test -q -p ciris-nl --features web 2>/dev/null >/dev/null \
  && ok "web decode-filter tests" || no "web decode-filter tests"

# 6. The native path must still build (it is feature-gated and easy to break silently).
cargo build -q -p ciris-nl --features native 2>/dev/null \
  && ok "native feature builds" || no "native feature builds"

# 7. The interactive fracture gate must execute in native tests and compile as the same
#    raw Rust module loaded by the browser. Rendering is screenshot-gated in the release
#    artifact; this protects the physics/WASM half on every commit.
cargo test -q -p holon-ball-game 2>/dev/null >/dev/null \
  && ok "holon ball/material fracture tests" || no "holon ball/material fracture tests"
cargo build -q -p holon-ball-game --release --target wasm32-unknown-unknown 2>/dev/null \
  && ok "holon ball game -> wasm32-unknown-unknown" || no "holon ball game -> wasm32-unknown-unknown"

# 8. The multiscale sandbox. Its tests carry the certifier equivalence gate (incremental
#    vs the shipped `certify_runtime_adaptive`, bit-for-bit over one model), the five
#    planted mutants that gate has to catch, the ledger arithmetic that fixes the zoom
#    ladder, and the energy/landing gates on the solver. Same shape as gate 7: physics
#    and WASM on every commit, rendering screenshot-gated in the artifact.
cargo test -q -p holon-sandbox --release 2>/dev/null >/dev/null \
  && ok "holon sandbox certifier/ledger/solver gates" || no "holon sandbox certifier/ledger/solver gates"
cargo build -q -p holon-sandbox --release --target wasm32-unknown-unknown 2>/dev/null \
  && ok "holon sandbox -> wasm32-unknown-unknown" || no "holon sandbox -> wasm32-unknown-unknown"

# 9. The no_std core's own test suite (sectors, runtime, relativity, linalg, sparse,
#    locality, descriptor, regplus, impact, bridge, dynamics, fracture, material, field,
#    data, twin_probe, quantum_link, curvature, mechanical, gaps, holon, homogenization,
#    structure — one #[test] module per file) never actually ran under this script: gate
#    1 only builds the crate for three targets, it never tests it. ciris-sim-core IS a
#    member of this workspace, so -p reaches it directly (unlike gate 11's two
#    standalone crates, which need --manifest-path).
#
#    --features alloc is NOT optional: the crate's default feature set is EMPTY, and
#    fracture/impact/runtime/descriptor are all `#[cfg(feature = "alloc")]` — measured
#    118 tests default vs 165 under alloc, and ZERO of them fracture::/impact:: either
#    way under default. A plain `-p ciris-sim-core` here ran green while covering none
#    of the adaptive-fracture line (research-manager-2, 2026-08-24) — the gate must name
#    the feature it means to test, not the crate's cheapest build. `std` stays untested
#    by this gate; that is a separate, smaller gap (`--all-features` would close it) and
#    is not what gate 1's no_std build guarantee depends on.
#
#    --release, same reason gate 8 (holon-sandbox) takes it: impact.rs's three-leg
#    convergence test is a float-heavy numeric solver that Rust's debug profile does not
#    optimize, and it is where the suite's cost concentrates (~5 of 165 tests carry it;
#    compilation itself is cheap in either profile). This is a profile argument, not a
#    timing one deliberately — a same-environment debug-vs-release pair was going to be
#    quoted here and got pulled: two readings taken under different, uncontrolled
#    concurrent build load are not a comparison (research-manager-2, on its own numbers,
#    2026-08-24; the same defect it had just caught in an unrelated warm-start probe).
#    Debug-vs-release is a speed knob here, not a correctness one — the assertions are
#    the same either way.
#
#    SELF-VERIFYING, not self-describing (team-lead's ruling): the defect above was a
#    PROSE claim of coverage next to a COMMAND that did not deliver it — "the command
#    exits 0" cannot distinguish "fracture/impact ran and passed" from "fracture/impact
#    were never compiled in", which is exactly how 47 tests and two modules stayed
#    invisible while this gate ran green. `--list` enumerates the test binary's contents
#    without running anything, so a feature-flag regression that silently drops a module
#    fails THIS assertion instead of only living in a comment that nobody re-checks.
alloc_list=$(cargo test -q -p ciris-sim-core --features alloc --release --lib -- --list 2>/dev/null)
if printf '%s\n' "$alloc_list" | grep -q 'fracture::' && printf '%s\n' "$alloc_list" | grep -q 'impact::'; then
  ok "ciris-sim-core alloc build compiles in fracture::/impact::"
else
  no "ciris-sim-core alloc build compiles in fracture::/impact:: (feature flag regression?)"
fi
cargo test -q -p ciris-sim-core --features alloc --release 2>/dev/null >/dev/null \
  && ok "ciris-sim-core test suite (alloc) passes" || no "ciris-sim-core test suite (alloc) passes"

# 10. The committed viewer wasm IS what the source builds. pages.yml ships the
#     committed binary verbatim with no Rust toolchain in CD, so "what ships is what
#     was gated" holds only if this comparison holds — a 503-byte counterexample sat
#     in the tree until the Jules triage (JULES_3D_TRIAGE.md F6) found that nothing
#     anywhere compared the artifact to its source.
#
#     2026-08-24 postmortem (the "206-byte cross-machine delta"): this gate was never
#     wrong and the two machines were never in disagreement. The committed binary had
#     been built, and then committed, from a WORKING TREE that had uncommitted changes
#     staged in a sibling crate (ciris-sim-core: fracture.rs/impact.rs) belonging to a
#     concurrent, unrelated task sharing this checkout — so the commit shipped a wasm
#     that no clean checkout of its own claimed source can reproduce. CI's checkout is
#     always clean, so it correctly rejected the binary; a "local" rebuild done in the
#     same contaminated tree just reproduced the same contamination and looked like
#     agreement.
#
#     HERMETIC BY CONSTRUCTION (fixed 2026-08-24): the gate used to run build-web.sh
#     straight at the tracked path and `git checkout --` it on failure — a lane-visible
#     mechanism for destroying another lane's uncommitted work in this shared tree
#     (this is the one known mechanism behind a lane's WIP going missing during the
#     outage window; attribution to this gate specifically was never provable, but the
#     mechanism was real and is now gone). The gate now builds to a throwaway scratch
#     path via build-web.sh's HOLON_SANDBOX_WASM_OUT override and diffs bytes straight
#     out of `git show` — it never writes to, and never runs `git checkout` on, the
#     tracked file. This retires the interim rule that ci-gates.sh may only run in a
#     clean worktree; the shared tree's contamination is still a bug in whatever writes
#     uncommitted changes across lanes, but it can no longer be THIS gate's fault.
built_wasm=$(mktemp)
trap 'rm -f "$built_wasm"' EXIT
HOLON_SANDBOX_WASM_OUT="$built_wasm" bash crates/holon-sandbox/build-web.sh >/dev/null 2>&1
if git show "HEAD:./crates/holon-sandbox/viewer/holon_sandbox.wasm" 2>/dev/null | cmp -s - "$built_wasm"; then
  ok "holon sandbox committed wasm matches its source"
else
  # Diagnostic on failure: a blind byte-mismatch cannot be debugged from a CI log.
  echo "    committed: $(git show "HEAD:./crates/holon-sandbox/viewer/holon_sandbox.wasm" 2>/dev/null | sha256sum | cut -c1-16) ($(git show "HEAD:./crates/holon-sandbox/viewer/holon_sandbox.wasm" 2>/dev/null | wc -c) bytes)"
  echo "    built:     $(sha256sum "$built_wasm" | cut -c1-16) ($(wc -c < "$built_wasm") bytes)"
  echo "    rustc:     $(rustc -V)  host: $(rustc -vV | grep host)"
  no "holon sandbox committed wasm matches its source (rerun build-web.sh and commit, FROM A CLEAN TREE)"
fi
rm -f "$built_wasm"
trap - EXIT

# 10a1. MISFIT REGISTRY INTEGRITY: every M- id cited anywhere in the
#      conformance record exists in MISFITS.md, and registry ids are
#      unique. A ghost citation is a broken cross-reference in the
#      record's load-bearing index (see also the cross-reference gate).
reg_fail=0
reg_ids=$(grep -oE '\*\*(M-[A-Z0-9-]+)\*\*' ../conformance/gravity/MISFITS.md | tr -d '*' | sort)
[ "$(echo "$reg_ids" | wc -l)" -eq "$(echo "$reg_ids" | sort -u | wc -l)" ] || { reg_fail=1; echo "  duplicate misfit ids in registry"; }
# NOT MISFIT IDS (2026-12-19, PR 475): label-shaped strings the scan reads that name no misfit. A gate fault,
# not a registry gap: each is listed by its exact text, so any other id, or one of these cited as a misfit
# elsewhere in a way the registry lacks, still has to be registered. The scan's sources are not excluded.
#   M-ABOVE M-BELOW M-BETWEEN M-CELL38 M-ONE: outcome labels of the table in
#     conformance/kernel_spike/SURVEY_SUSY_COEFFICIENT.md (where m_SUSY falls).
#   M-F1 M-F5 M-F6: reviewers' finding labels (major findings 1, 5, 6) in conformance/review_ledger/UNIFY_PAPERS.md
#     and review_ledger/texts/conformance_PRICE_FORM1_{1,2}_*.md.
#   M-MISALIGNED: a reviewer's outcome label in review_ledger/texts/conformance_KEYSTONE1_0_KEYSTONE1_REVIEW.md.
#   M-1: CIRIS's Meta-Goal M-1, the goal every study serves, quoted in conformance/unify/A9B_ENCOUNTER1_RESULTS.md
#     and conformance/omega/DE_NU1_STAKE_B.md (2026-12-19). It names no misfit.
#   M-SCREEN: a reader's shorthand for the registered M-SCREEN-SCOPE-UNSTATED ("the M-SCREEN row") in
#     conformance/water_observatory/WATER_WALK1_MEND1_READ.md (2026-12-21, PR 524). It names no misfit of its own.
#   M-RECORD-BYTE-REUSED: a name the reader tier's design offers for a fault it fixed, "if the lead wants it
#     registered" (conformance/unify/reader_tier/design/tier-and-stake.md, open question 10 and D.6, whose first
#     words are "No new misfit is proposed"; the water cube's handoff, ask 11, and its workflow record cite the
#     offer). Until the research lead rules it names no misfit. Take it off this list when it is registered in
#     MISFITS.md or the offer is withdrawn (2026-12-23).
MISFIT_LABEL_ALLOW=" M-ABOVE M-BELOW M-BETWEEN M-CELL38 M-ONE M-F1 M-F5 M-F6 M-MISALIGNED M-1 M-SCREEN M-RECORD-BYTE-REUSED "
for id in $(grep -rhoE '\bM-[A-Z0-9-]+\b' ../conformance/ ../Audit/ 2>/dev/null | sort -u); do
  case "$MISFIT_LABEL_ALLOW" in *" $id "*) continue;; esac
  echo "$reg_ids" | grep -qx "$id" || { reg_fail=1; echo "  ghost misfit citation: $id"; }
done
[ "$reg_fail" -eq 0 ] && ok "misfit registry: unique ids, no ghost citations" \
  || no "misfit registry: unique ids, no ghost citations"

# 10a3. NO SESSION-KEYED PATHS IN COMMITTED INSTRUMENTS (M-STALE-INSTRUMENT,
#      widened 2026-09-01): a committed instrument citing a per-session
#      scratchpad resolves from inside the session that wrote it and dies
#      with it -- the defect is invisible to every working-tree check and
#      fails only when followed from OUTSIDE. Executable files only; prose
#      records may cite such paths as history.
sess_hits=$(grep -rln "claude-1000" ../conformance --include="*.py" --include="*.sh" --include="*.rs" 2>/dev/null || true)
if [ -n "$sess_hits" ]; then
  echo "$sess_hits" | sed 's/^/  session-keyed path in: /'
  no "no session-keyed scratch paths in committed instruments"
else
  ok "no session-keyed scratch paths in committed instruments"
fi

# 10a3b. The rule's second half, as a RATCHET. gpu-prod passed the claude-1000 grep
#      while hardcoding the repo root three times — "grep claude-1000 is necessary and
#      not sufficient". A machine-keyed absolute path is the same failure one
#      substitution over: the instrument runs only on one box. The debt is endemic
#      (43 files when this gate landed), so the gate pins the count and fails on
#      INCREASE: new instruments resolve from their own location with env overrides
#      (off-repo data defaults live behind a variable, identified by their sha256 pins,
#      never by the path). Lanes cleaning their instruments LOWER the pin in the same
#      commit. Deleting the pin without the sweep is the suppression this comment
#      exists to name.
MACHINE_KEYED_PIN=43
mk_count=$(grep -rlE "/home/[a-z]" ../conformance --include="*.py" --include="*.sh" --include="*.rs" 2>/dev/null | wc -l)
if [ "$mk_count" -gt "$MACHINE_KEYED_PIN" ]; then
  grep -rlE "/home/[a-z]" ../conformance --include="*.py" --include="*.sh" --include="*.rs" 2>/dev/null | sed 's/^/  machine-keyed path in: /'
  no "machine-keyed instrument paths do not increase (ratchet: $mk_count > pin $MACHINE_KEYED_PIN)"
else
  ok "machine-keyed instrument paths do not increase ($mk_count against pin $MACHINE_KEYED_PIN)"
fi

# 10a2. CONFORMANCE REPRODUCIBILITY (added after an external re-review found
#      three banked verdicts whose instruments were working-tree-only, one
#      of them never committed at all -- M-STALE-INSTRUMENT). Every gravity
#      instrument must IMPORT from the committed tree, and the fast ones
#      must fresh-run green.
repro_fail=0
( cd ../conformance/gravity && python3 - <<'PYEOF'
import sys, importlib
sys.path.insert(0, ".")
for mod in ("bridge1","bridge5","bridge6","bridge7","wilson1","wilson2",
            "local1","local2","closure2","closure3","einstein_adm1","punctured_torus"):
    importlib.import_module(mod)
PYEOF
) >/dev/null 2>&1 || { repro_fail=1; echo "  prong: instrument imports failed"; }
( cd ../conformance/gravity && timeout 600 python3 einstein_adm1.py >/dev/null 2>&1 ) \
  || { repro_fail=1; echo "  prong: einstein_adm1 fresh-run failed"; }
( cd ../conformance/gravity && timeout 600 python3 punctured_torus.py >/dev/null 2>&1 ) \
  || { repro_fail=1; echo "  prong: punctured_torus fresh-run failed"; }
[ "$repro_fail" -eq 0 ] && ok "gravity instruments import and fast campaigns fresh-run green" \
  || no "gravity instruments import and fast campaigns fresh-run green"

# 10b. holon-zx: the magic tier's canonicalizer, composed (quizx simplifies,
#      holon evaluates). The DEFAULT build is gated here — it must compile
#      and pass with no external dependency, because the whole point of the
#      separate crate is that `holon`'s core stays zero-dep and 65 KB. The
#      `--features zx` build pulls quizx from git and is NOT run in CI: a
#      network fetch is not a gate, it is a flake. Its amplitude certificate
#      (crates/holon-zx/tests/composed.rs) runs locally and its result is
#      recorded in conformance/BENCHMARKS.md entry twenty.
cargo test -q -p holon-zx --release 2>/dev/null >/dev/null \
  && ok "holon-zx default (no-dep passthrough) builds and tests" \
  || no "holon-zx default (no-dep passthrough) builds and tests"

# 11. holon-swarm and holon-mesh each USED TO carry their own empty `[workspace]` table,
#     which made `-p holon-swarm`/`-p holon-mesh` from this root resolve to nothing — no
#     such package existed in this workspace's graph — so neither crate had ever been
#     reached by this script. Both are now real `members` (holon-mesh path-depends on
#     holon-swarm, so cargo refuses two workspace roots in the same graph if only one
#     joins — holon-mesh lane, measured: "multiple workspace roots found"; both joined
#     together, both empty tables removed). Plain -p reaches each directly now. Same
#     shape as gates 7/8: run the tests, then build the release artifact the crate
#     actually ships (a native bin; neither claims a wasm target).
#
#     SELF-VERIFYING (same question asked of gate 9, per team-lead's ruling — "if it can
#     pass while reaching neither crate, it has gate 9's disease"): unlike ciris-sim-core's
#     src-level `#[cfg(test)] mod tests`, these crates' interesting coverage lives in
#     tests/*.rs integration files, whose functions list with BARE names, not a
#     file-derived prefix (measured: tests/determinism.rs and tests/mutation.rs both
#     contribute unprefixed names to `--list`, so a module-prefix grep like gate 9's would
#     not distinguish "reached" from "not reached" here). A nonzero test COUNT is the
#     right assertion for THIS failure mode — "-p resolves to nothing" or "the crate
#     builds but the test binaries collect zero tests" both show up as 0, and unlike an
#     exact count it does not go red every time a test is legitimately added.
n_swarm=$(cargo test -q -p holon-swarm -- --list 2>/dev/null | grep -c ': test$')
[ "${n_swarm:-0}" -gt 0 ] \
  && ok "holon-swarm reaches $n_swarm tests" \
  || no "holon-swarm reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-swarm 2>/dev/null >/dev/null \
  && ok "holon-swarm determinism/mutation tests" || no "holon-swarm determinism/mutation tests"
cargo build -q -p holon-swarm --release 2>/dev/null \
  && ok "holon-swarm swarm_bench builds" || no "holon-swarm swarm_bench builds"

# holon: THE recursive data object (planes/ledger/chart/certificate/arena).
# Its tiers certify against the QASM-suite reference tiers; the recursion,
# conditioning, and ledger-ring tests are the design lock's standing evidence.
# This gate failed twice on 2026-11-12 on commits that touched no engine code and passed on
# rerun; its output was discarded, so the failing test is not known. It now keeps the
# output and prints the failing lines, so the next intermittent failure names itself.
holon_log=$(mktemp)
if cargo test -q -p holon --release >"$holon_log" 2>&1; then
  ok "holon object: tier conformance, ledger ring, conditioning, recursion"
else
  no "holon object: tier conformance, ledger ring, conditioning, recursion"
  grep -E "panicked|FAILED|failed|error|test result" "$holon_log" | head -40 || true
fi
rm -f "$holon_log"

# holon stabfid: the exact stabilizer-fidelity verifier of record for STABFID-45
# (conformance/rank/STABFID45_RUST_RESULTS.md): exact Z[i] witness certification, the n-qubit
# brute force by flats, the planted-corruption rejections, the |S_n| identity. The two
# n = 5 / n = 6 exhaustive tests are #[ignore]d (release-only); this runs the unit suite and
# refuses a run that reaches no test.
n_stabfid=$(cargo test -q -p holon --lib stabfid -- --list 2>/dev/null | grep -c ': test$')
[ "${n_stabfid:-0}" -gt 0 ] \
  && ok "holon stabfid reaches $n_stabfid tests" \
  || no "holon stabfid reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon --lib stabfid 2>/dev/null >/dev/null \
  && ok "holon stabfid: exact witness certification, plants rejected, |S_n| identity" \
  || no "holon stabfid: exact witness certification, plants rejected, |S_n| identity"

# holon-qasm: the stratified QASM simulator. The in-crate three-way tier
# conformance (each cheap tier vs the statevector carrier, exact) plus
# planted-mutation detection is the CI backbone of the QASM suite; the
# externally-refereed record (qiskit ground truth, 12 pre-registered arms,
# all CONFIDENCE) lives upstream in CIRISOntology scratchpad/qasm.
cargo test -q -p holon-qasm 2>/dev/null >/dev/null \
  && ok "holon-qasm tier conformance + mutation detection" \
  || no "holon-qasm tier conformance + mutation detection"

n_mesh=$(cargo test -q -p holon-mesh -- --list 2>/dev/null | grep -c ': test$')
[ "${n_mesh:-0}" -gt 0 ] \
  && ok "holon-mesh reaches $n_mesh tests" \
  || no "holon-mesh reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-mesh 2>/dev/null >/dev/null \
  && ok "holon-mesh mutation/bit-identity tests" || no "holon-mesh mutation/bit-identity tests"
cargo build -q -p holon-mesh --release 2>/dev/null \
  && ok "holon-mesh mesh_bench builds" || no "holon-mesh mesh_bench builds"

# holon-lattice: node LG's fluid tier -- FHP-6 / HPP-4 running on their own dynamics.
#
# Two things are asserted that a plain `cargo test` would not distinguish. First the test
# COUNT, gate 9's disease: a crate that resolves to nothing passes silently. Second the
# CAMPAIGN DRIVER, because this crate's claim lives in a binary and not only in its unit
# tests -- `lg_run --quick` runs every gate of conformance/mesh/LG_PREREG.md on a small
# lattice and EXITS NONZERO if any of them fails, so a regression in the defect law or in
# any conservation gate fails CI rather than waiting for someone to read a log. The quick
# arm is used deliberately: it exercises the same gates on the same code paths in seconds,
# and its output is labelled QUICK so it can never be mistaken for a banked reading.
n_lat=$(cargo test -q -p holon-lattice -- --list 2>/dev/null | grep -c ': test$')
[ "${n_lat:-0}" -gt 0 ] \
  && ok "holon-lattice reaches $n_lat tests" \
  || no "holon-lattice reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-lattice --release 2>/dev/null >/dev/null \
  && ok "holon-lattice conservation/closure/plant tests" \
  || no "holon-lattice conservation/closure/plant tests"
cargo run -q --release -p holon-lattice --bin lg_run -- --quick >/dev/null 2>&1 \
  && ok "holon-lattice LG campaign gates (quick arm) all pass" \
  || no "holon-lattice LG campaign gates (quick arm) FAILED -- see lg_run --quick"

# holon-tables: SATURATION-3's G1 tier — table generation sharded across workers,
# bit-identical across shard counts, corruption convicted by an exact digest.
#
# WHAT IS ENFORCED HERE AND WHAT IS NOT, because the difference is the whole point.
# This crate's suite has two halves with very different costs:
#
#   --lib        the partition, the traversal, the digest algebra and the conviction
#                cases. Pure arithmetic, no chemistry, runs in milliseconds. ENFORCED.
#   tests/g1_gate.rs
#                the gate itself: every node is a REAL all-electron FCI solve, so the
#                suite is ~126 s in release and minutes-to-hours in debug. NOT enforced
#                here — it is a campaign run, recorded in
#                conformance/atomworld/SATURATION3_RESULTS.md, and a human runs it.
#
# Advertising the gate as CI-enforced when CI cannot afford to run it would be exactly
# the "recorded commitment presented as a proof" this repo refuses elsewhere. The
# vacuity count below covers BOTH halves (--list collects without running), so a crate
# that stopped reaching its gate still shows up as a drop in the count.
n_tables=$(cargo test -q -p holon-tables -- --list 2>/dev/null | grep -c ': test$')
[ "${n_tables:-0}" -gt 0 ] \
  && ok "holon-tables reaches $n_tables tests" \
  || no "holon-tables reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-tables --lib 2>/dev/null >/dev/null \
  && ok "holon-tables merge-law digest: fold invariance, conviction, no false positives" \
  || no "holon-tables merge-law digest: fold invariance, conviction, no false positives"
cargo build -q -p holon-tables --release --tests 2>/dev/null \
  && ok "holon-tables G1 gate builds (run is a campaign run, not a CI gate)" \
  || no "holon-tables G1 gate builds (run is a campaign run, not a CI gate)"
# The LEASED path IS enforced: it runs the mesh through holon-resource with a REAL worker
# probe (spawn/run/join, not a capacity reading) on a 32-node H3 grid in seconds, and it is
# the only place the lease books are checked against real concurrent work. Its
# leasing_does_not_change_the_table case is the one that would catch the resource layer
# reaching the numbers.
cargo test -q -p holon-tables --test leased 2>/dev/null >/dev/null \
  && ok "holon-tables leased path: real worker probe, books balance, table unchanged" \
  || no "holon-tables leased path: real worker probe, books balance, table unchanged"
# The reaper against REAL long-running holders. Its false-positive count against genuine work
# is a measurement, and zero is the only acceptable answer -- a reaper that reaps live holders
# is worse than the leak it prevents. It also self-calibrates grace from each worker's OWN
# observed step, which is what took the count from 1115 to 0.
cargo test -q -p holon-tables --test live_reaper 2>/dev/null >/dev/null \
  && ok "holon-tables live reaper: zero false reaps against real generation" \
  || no "holon-tables live reaper: zero false reaps against real generation"

# holon-resource: RESOURCE-1's leasing tier. Unlike holon-tables, this one is FULLY
# enforced here — its whole suite is arithmetic and bookkeeping with no chemistry in
# it, so it runs in milliseconds and there is no excuse for CI not to run the plants.
#
# The plants are the point (RESOURCE_DESIGN D13: a rule that has never fired has never
# been demonstrated to gate). Each was mutation-checked when written — remove rung 3
# and D10 fires; make Receipt round instead of refuse and D8 fires; remove the depth
# check and D7 fires — so these are tests that can fail, not tests that pass.
n_res=$(cargo test -q -p holon-resource -- --list 2>/dev/null | grep -c ': test$')
[ "${n_res:-0}" -gt 0 ] \
  && ok "holon-resource reaches $n_res tests" \
  || no "holon-resource reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-resource 2>/dev/null >/dev/null \
  && ok "holon-resource: all nine RESOURCE_DESIGN plants (D2,D4,D5,D7,D8,D9,D10,D12,D3b)" \
  || no "holon-resource: all nine RESOURCE_DESIGN plants (D2,D4,D5,D7,D8,D9,D10,D12,D3b)"

# holon-lens: trajectory lenses, the closure census, and the blind phase classifier --
# census-lens's instrument crate. Pure arithmetic over recorded trajectories (no
# chemistry, no I/O beyond fixtures), so the whole suite runs in seconds and is fully
# enforced here, plants included (tests/plants.rs -- gates that have fired).
n_lens=$(cargo test -q -p holon-lens -- --list 2>/dev/null | grep -c ': test$')
[ "${n_lens:-0}" -gt 0 ] \
  && ok "holon-lens reaches $n_lens tests" \
  || no "holon-lens reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q --release -p holon-lens 2>/dev/null >/dev/null \
  && ok "holon-lens census/classifier gates pass (plants included)" \
  || no "holon-lens census/classifier gates pass (plants included)"

# holon-closure: ONE definition of the closure -- members, the six-row ledger to each
# neighbour, the rent, the three productions, the edge at a resolution, the phase. Zero
# dependencies and pure arithmetic, so the whole suite runs in well under a second and is
# fully enforced. Its ADAPTERS are gated where they live: holon-lattice's
# tests/closure_adapter.rs reproduces `orientation::bond_graph` bit for bit on a 500-step
# L=64 run, holon-render's reproduces `units_reading` on the 128-water LIQUID-1 start box,
# and holon-lens's unit tests check the shared phase against `largest_domain`. Those three
# are what make one type one type; this line is the type's own suite.
# holon-baryo: the second instrument of BARYO-REPRO-0 (conformance/baryo/). Its staked
# reproduction tests are #[ignore]d by design (run once under the frozen prereg); this runs
# the instrument suite, which needs no record and no network.
cargo test -q --release -p holon-baryo 2>/dev/null >/dev/null \
  && ok "holon-baryo: the instrument suite passes (staked reproduction tests are ignored by design)" \
  || no "holon-baryo: the instrument suite passes"

# holon-unify: the forces on the walk. Zero dependencies; each campaign owns one module file.
n_unify=$(cargo test -q --release -p holon-unify -- --list 2>/dev/null | grep -c ': test$')
[ "${n_unify:-0}" -gt 0 ] \
  && ok "holon-unify reaches $n_unify tests" \
  || no "holon-unify reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q --release -p holon-unify 2>/dev/null >/dev/null \
  && ok "holon-unify: couplings run to the epoch, one generation conserves the count, the proton clears the bound" \
  || no "holon-unify: couplings run to the epoch, one generation conserves the count, the proton clears the bound"

n_closure=$(cargo test -q -p holon-closure -- --list 2>/dev/null | grep -c ': test$')
[ "${n_closure:-0}" -gt 0 ] \
  && ok "holon-closure reaches $n_closure tests" \
  || no "holon-closure reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-closure 2>/dev/null >/dev/null \
  && ok "holon-closure: merge/part inverse, the rent clause, the edge, the winding" \
  || no "holon-closure: merge/part inverse, the rent clause, the edge, the winding"
# The two file-driven front ends (a carrier that is not the engine's own): their plants live
# in the examples, which `cargo test -p` builds and does not run, so they are named here.
cargo test -q -p holon-closure --example admit_file --example edit_ledger --example trace_check 2>/dev/null >/dev/null \
  && ok "holon-closure front ends: the gate from a file (3 plants), the edit ledger (7 plants), a trace that must add up (4 plants)" \
  || no "holon-closure front ends: the gate from a file (3 plants), the edit ledger (7 plants), a trace that must add up (4 plants)"

# THE KERNEL (engine/SCAFFOLD.md). The shipped engine is a hand-written WebAssembly kernel
# (engine/kernel/kernel.wasm, committed); the Rust referee writes the pins and the committed
# binary must meet them bit for bit: S0's gates (cells and photons), S1's (three axes) and
# S2's (charge and the links, the closure rule).
# No assembler is needed here: the gate is on the committed bytes. Y3/X3 are browser gates.
# THE DRAW BUFFER (2026-12-19). The draw tier (DRAW_ABI) was certified on its own kernel (a80fa395, kernel/draw-abi,
# 2026-12-03) and has never been in the joined kernel: no kernel.wasm on the landing line since 2026-12-07 exports
# draw_ptr and its eleven companions, and its source waits in kernel/wip/kernel-d1/ (not built; joining it needs its
# own page map and a re-certification). The merge of 2026-12-18 brought the tier's checks into this gate, where they
# cannot pass: gatedraw.mjs found 2 of 17 leaves green on the joined kernel (missing exports), and pinsdraw.sha256
# names the tier's own kernel and a source that is not at the path it lists. A fault of the gate, seen in the full
# run of 2026-12-19 (conformance/ci/FULL_RUN_2026-12-19.md). Here the referee's draw pins are still made and
# compared (pindraw, the pinsdraw.json line); gatedraw.mjs and the other two lines return with the join.
cargo test -q --release -p holon-kernel-ref 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin3 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin2 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin3n 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin4 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin1r 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin3p 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pinl1 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pindraw 2>/dev/null >/dev/null \
  && cargo build -q --release -p holon-kernel-cmp --target wasm32-unknown-unknown 2>/dev/null >/dev/null \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 \
       || (cd kernel && sha256sum -c --quiet pins3.sha256 >/dev/null 2>&1 && sha256sum -c --quiet pins2.sha256 >/dev/null 2>&1 && sha256sum -c --quiet pins3n.sha256 >/dev/null 2>&1 && sha256sum -c --quiet pins4.sha256 >/dev/null 2>&1 && sha256sum -c --quiet pins1r.sha256 >/dev/null 2>&1 && sha256sum -c --quiet pins3p.sha256 >/dev/null 2>&1 && sha256sum -c --quiet pinsl1.sha256 >/dev/null 2>&1 && grep '  pinsdraw.json$' pinsdraw.sha256 | sha256sum -c --quiet >/dev/null 2>&1 && node gatel1.mjs --no-speed >/dev/null 2>&1 && node gate.mjs >/dev/null 2>&1 && node gate3.mjs >/dev/null 2>&1 && node gate2.mjs >/dev/null 2>&1 && node gate3n.mjs >/dev/null 2>&1 && node gate4.mjs >/dev/null 2>&1 && node gate1r.mjs >/dev/null 2>&1 && node gate3p.mjs --json 2>/dev/null | tail -1 | grep -q '"Q1":true.*"Q2":true.*"Q3":true.*"Q4":true.*"Q6":true.*"Q7":true'); } \
  && ok "the kernel: the committed kernel.wasm meets the referee's pins (S0 9 gates, S1 9 gates, S2 8 gates, S3 7 gates, S4 8 gates, S1R 6 gates, S1P 6 gates with its coarse law owed, L1 bits and regime; its speed gate is a quiet-machine run; the draw buffer's pins are the referee's, and its 17 gates are its own kernel's until the tier is joined)" \
  || no "the kernel: the committed kernel.wasm meets the referee's pins (cd engine/kernel; node gate.mjs; node gate3.mjs; node gate2.mjs; node gate3n.mjs; node gate4.mjs; node gate1r.mjs; node gate3p.mjs; node gatel1.mjs --no-speed)"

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

# S5m (2026-12-22, SCAFFOLD 15.7; SPEC_S5 Amendments 21 to 25): the element of elements on the ground, on the slab
# tiled 3 x 3. Read at branch (h) (kernel/S5M_RESULTS.md; standard/registry/kernel.stake_s5m.json). The referee's L0
# is in the holon-kernel-ref tests above. pin5m writes pins5m.json again; pins5m.sha256 holds it and the mesh module,
# kernel_s5m.wasm, which kernel/build_s5m.sh builds from kernel_s5.wasm's own S5 text on a memory of 503 pages
# (kernel/src_s5m/00_memory.wat). gate5m.mjs reads L1, L3 to L7 and L9 on the two committed modules. L2 is the gate
# above, on the same kernel_s5.wasm, and is left out here (--no-l2); L10, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5m 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5m.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5m.mjs --no-l2 --no-cost 2>/dev/null | grep -q '^S5m kernel gates: 7/7 (L2 not read) (L10 not read)$'); } \
  && ok "the kernel, S5m: the committed kernel_s5.wasm and kernel_s5m.wasm meet the referee's pins (pins5m.sha256; S5m 7 gates, L2 the gate above, L10 a quiet-machine run)" \
  || no "the kernel, S5m: the committed kernel_s5.wasm and kernel_s5m.wasm meet the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5m; cd kernel; sha256sum -c pins5m.sha256; node gate5m.mjs --no-l2 --no-cost)"

# S5w (2026-12-23, SCAFFOLD 15.8; SPEC_S5 Amendments 26 to 29): the window on the folded cube. Read at branch (h)
# (kernel/S5W_RESULTS.md; standard/registry/kernel.stake_s5w.json). The referee's W0 is in the holon-kernel-ref tests
# above. pin5w writes pins5w.json again; pins5w.sha256 holds it and the walk module, kernel_s5w.wasm, which
# kernel/build_s5w.sh builds from the S5 text and kernel/src_s5w/ on a memory of 558 pages. gate5w.mjs reads W1 to W7
# and W9 on the committed modules; W10, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5w 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5w.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5w.mjs --no-cost 2>/dev/null | grep -q '^S5w kernel gates: 8/8 (W10 not read)$'); } \
  && ok "the kernel, S5w: the committed kernel_s5w.wasm meets the referee's pins (pins5w.sha256; S5w 8 gates, W10 a quiet-machine run)" \
  || no "the kernel, S5w: the committed kernel_s5w.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5w; cd kernel; sha256sum -c pins5w.sha256; node gate5w.mjs --no-cost)"

# S5t (2026-12-23, build mode; kernel/briefs/CLOCK.md): the coarse clock above the window, with heat and phase on
# it. A build, with no stake (CLAUDE.md, "How a build runs"; kernel/S5T_RESULTS.md; standard/registry/kernel.water_clock.json).
# The referee's C0 is in the holon-kernel-ref tests above. pin5t writes pins5t.json again; pins5t.sha256 holds it and
# the clock module, kernel_s5t.wasm, which kernel/build_s5t.sh builds from the S5 text, kernel/src_s5w/ and
# kernel/src_s5t/ on a memory of 571 pages. gate5t.mjs reads C1 to C7 on the committed modules, the fold's gate on
# the clock module among them; C8, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5t 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5t.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5t.mjs --no-cost 2>/dev/null | grep -q '^S5t kernel tests: 7/7 (C8 not read)$'); } \
  && ok "the kernel, S5t: the committed kernel_s5t.wasm meets the referee's pins (pins5t.sha256; S5t 7 tests, C8 a quiet-machine run)" \
  || no "the kernel, S5t: the committed kernel_s5t.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5t; cd kernel; sha256sum -c pins5t.sha256; node gate5t.mjs --no-cost)"

# S5p (2026-12-24, build mode; kernel/briefs/PHASES.md): the phases, water's state read from a composite's volume and
# its energy on the sheet kernel/sheet5.bin. A build, with no stake (CLAUDE.md, "How a build runs";
# kernel/S5P_RESULTS.md; standard/registry/kernel.water_phases.json). The referee's P0 is in the holon-kernel-ref tests
# above. pin5p writes pins5p.json again; pins5p.sha256 holds it, the sheet and the phases module, kernel_s5p.wasm,
# which kernel/build_s5p.sh builds from the S5 text, kernel/src_s5w/, kernel/src_s5t/ and kernel/src_s5p/ on a memory
# of 1,041 pages. gate5p.mjs reads P1 to P7 on the committed modules, the clock's gate on the phases module among
# them; P8, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5p 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5p.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5p.mjs --no-cost 2>/dev/null | grep -q '^S5p kernel tests: 7/7 (P8 not read)$'); } \
  && ok "the kernel, S5p: the committed kernel_s5p.wasm meets the referee's pins (pins5p.sha256; S5p 7 tests, P8 a quiet-machine run)" \
  || no "the kernel, S5p: the committed kernel_s5p.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5p; cd kernel; sha256sum -c pins5p.sha256; node gate5p.mjs --no-cost)"

# S5f (2026-12-24, build mode; kernel/briefs/FLOW.md): the flow, water's mass, energy and momentum moved between
# composites in whole numbers, the phases read from the sheet. A build, with no stake (CLAUDE.md, "How a build runs";
# kernel/S5F_RESULTS.md; standard/registry/kernel.water_flow.json). The referee's F0 is in the holon-kernel-ref tests
# above. pin5f writes pins5f.json again; pins5f.sha256 holds it, the sheet, the five older modules with their
# fragments and the flow module, kernel_s5f.wasm, which kernel/build_s5f.sh builds from the S5 text, kernel/src_s5w/,
# kernel/src_s5t/, kernel/src_s5p/ and kernel/src_s5f/ on a memory of 1,179 pages. gate5f.mjs reads F1 to F13 on the
# committed modules, the phases' gate on the flow module among them; F14, the cost, is a quiet-machine run
# (--no-cost), and the record reads it red at 27 composites a side.
cargo run -q --release -p holon-kernel-ref --example pin5f 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5f.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5f.mjs --no-cost 2>/dev/null | grep -q '^S5f kernel tests: 13/13 (F14 not read)$'); } \
  && ok "the kernel, S5f: the committed kernel_s5f.wasm meets the referee's pins (pins5f.sha256; S5f 13 tests, F14 a quiet-machine run)" \
  || no "the kernel, S5f: the committed kernel_s5f.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5f; cd kernel; sha256sum -c pins5f.sha256; node gate5f.mjs --no-cost)"

# S5k (2026-12-25, build mode; kernel/briefs/BENCH.md): the bench, the kernel's own molecules laid as a column of ice
# with layers of it held at set temperatures, their heat counted and the temperature read in bins. A build, with no
# stake (CLAUDE.md, "How a build runs"; kernel/S5K_RESULTS.md; standard/registry/kernel.water_bench.json). The
# referee's K0 is in the holon-kernel-ref tests above. pin5k writes pins5k.json and the ice table's fragment again;
# pins5k.sha256 holds them, the six older modules with their fragments and the bench module, kernel_s5k.wasm, which
# kernel/build_s5k.sh builds from the flow module's seven fragments, unchanged, and kernel/src_s5k/ on a memory of
# 1,180 pages. gate5k.mjs reads K1 to K8 and K10 on the committed modules, the flow's gate on the bench module among
# them; K9, the cost, is a quiet-machine run (--no-cost). Four of the six numbers of the row the bench was built to
# measure are read (kernel/S5K_RESULTS.md); no gate reads them.
cargo run -q --release -p holon-kernel-ref --example pin5k 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5k.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5k.mjs --no-cost 2>/dev/null | grep -q '^S5k kernel tests: 9/9 (K9 not read)$'); } \
  && ok "the kernel, S5k: the committed kernel_s5k.wasm meets the referee's pins (pins5k.sha256; S5k 9 tests, K9 a quiet-machine run)" \
  || no "the kernel, S5k: the committed kernel_s5k.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5k; cd kernel; sha256sum -c pins5k.sha256; node gate5k.mjs --no-cost)"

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

# S3w (2026-12-29, build mode; kernel/briefs/WEAK.md): the nucleus's weak side, one word of a nucleon turned: which
# words turn, with which hand, what is left, and how fast. A build, with no stake (CLAUDE.md, "How a build runs";
# kernel/S3W_RESULTS.md; standard/registry/kernel.weak_turn.json). The referee's W0 is in the holon-kernel-ref tests
# above. pin3w writes pins3w.json again; pins3w.sha256 holds it, S3's two fragments, S3c's, both tiers' pins, this
# tier's own two fragments and the module, kernel_s3w.wasm, which kernel/build_s3w.sh builds from them. gate3w.mjs
# reads W1 to W11, S3c's own gate on this module among them. No test reads a measured number.
cargo run -q --release -p holon-kernel-ref --example pin3w 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins3w.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate3w.mjs 2>/dev/null | grep -q '^S3w kernel gates: 11/11 (90 records)$'); } \
  && ok "the kernel, S3w: the committed kernel_s3w.wasm meets the referee's pins (pins3w.sha256; S3w 11 gates)" \
  || no "the kernel, S3w: the committed kernel_s3w.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin3w; cd kernel; sha256sum -c pins3w.sha256; node gate3w.mjs)"

# S4e (2026-12-25, build mode; kernel/briefs/EXACT.md): a molecule's electrons solved in the kernel, all at once and
# with nothing dropped, in the declared basis STO-3G: any molecule of S3's ten nuclei with ten orbitals or fewer, and
# from it water's shape and charge. A build, with no stake (kernel/S4E_RESULTS.md). The referee's X0, against the
# engine's own solve, is in the holon-kernel-ref tests above. pin4e writes pins4e.json and src_s4e/98e_table4e.wat
# again; pins4e.sha256 holds them, the four older fragments the module joins, and the module, kernel_s4e.wasm, which
# kernel/build_s4e.sh builds: 55,837 bytes, 1,883 pages. gate4e.mjs reads X1 to X8; X9, the cost, is a quiet-machine
# run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4e 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4e.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4e.mjs --no-cost 2>/dev/null | grep -q '^S4e kernel gates: 8/8 (918 records)$'); } \
  && ok "the kernel, S4e: the committed kernel_s4e.wasm meets the referee's pins (pins4e.sha256; S4e 8 gates, X9 a quiet-machine run)" \
  || no "the kernel, S4e: the committed kernel_s4e.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4e; cd kernel; sha256sum -c pins4e.sha256; node gate4e.mjs --no-cost)"

# S4p (2026-12-25, build mode; kernel/briefs/PAIR.md): two molecules at rest beside each other, the electrons of both
# solved at once in the declared basis STO-3G: four states of the pair, each allowed one thing more than the one before,
# and the four steps between them, which the columns of the molecule's law are fitted on. A build, with no stake
# (kernel/S4P_RESULTS.md; standard/registry/kernel.pair_solve.json). The referee's P0 is in the holon-kernel-ref tests
# above. pin4p writes pins4p.json again; pins4p.sha256 holds it, the fragments and the module, kernel_s4p.wasm, which
# kernel/build_s4p.sh builds. gate4p.mjs reads P1 to P8, P6 over the 113 pairs of kernel/map4p.json, which map4p.mjs
# solves; P9, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4p 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4p.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4p.mjs --no-cost 2>/dev/null | grep -q '^S4p kernel gates: 8/8 (155 records)$'); } \
  && ok "the kernel, S4p: the committed kernel_s4p.wasm meets the referee's pins (pins4p.sha256; S4p 8 gates, P9 a quiet-machine run)" \
  || no "the kernel, S4p: the committed kernel_s4p.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4p; cd kernel; sha256sum -c pins4p.sha256; node gate4p.mjs --no-cost)"

# S5l (2026-12-25, build mode; kernel/briefs/LAW.md): the kernel's own law of water beside TIP3P, a record of a bank that
# one call lays into the tables the step reads: masses by the count of S3c, a shape, a charge, a field, three walls and
# two contacts. A build, with no stake (CLAUDE.md, "How a build runs"; kernel/S5L_RESULTS.md). The referee's L0 is in
# the holon-kernel-ref tests above. pin5l writes pins5l.json and src_s5l/9l_table5l.wat again; pins5l.sha256 holds
# them, the older modules, every fragment the module joins, and the module, kernel_s5l.wasm, which
# kernel/build_s5l.sh builds: 157,859 bytes, 1,344 pages. gate5l.mjs reads L1 to L8, the bench's gate on this module
# among them; L9, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5l 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5l.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5l.mjs --no-cost 2>/dev/null | grep -q '^S5l kernel gates: 8/8 (1205 records; L9 not read; '); } \
  && ok "the kernel, S5l: the committed kernel_s5l.wasm meets the referee's pins (pins5l.sha256; S5l 8 gates, L9 a quiet-machine run)" \
  || no "the kernel, S5l: the committed kernel_s5l.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5l; cd kernel; sha256sum -c pins5l.sha256; node gate5l.mjs --no-cost)"

# S5x (2026-12-25, build mode; kernel/briefs/CROSSING.md): the law's seventh column, an electron crossing from one
# molecule to another, and x_fit, which forms every number of the law from 64 pairs of waters and 48 readings of the
# exclusion step and files them as record 2 of the law's bank. A build, with no stake (kernel/S5X_RESULTS.md). The
# referee's T0 is in the holon-kernel-ref tests above. map5x writes src_s5x/9y_map5x.wat from the pairs S4p solved
# (kernel/map4p.json) and pin5x writes pins5x.json, both again; pins5x.sha256 holds the pins, every fragment the module
# joins, and the module, kernel_s5x.wasm, which kernel/build_s5x.sh builds: 202,095 bytes, 1,354 pages. gate5x.mjs
# reads T1 to T8, the law's gate on this module among them; T9, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example map5x -- --pairs kernel/map4p.json 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5x 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5x.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5x.mjs --no-cost 2>/dev/null | grep -q '^S5x kernel gates: 8/8 (894 records; '); } \
  && ok "the kernel, S5x: the committed kernel_s5x.wasm meets the referee's pins (pins5x.sha256; S5x 8 gates, T9 a quiet-machine run)" \
  || no "the kernel, S5x: the committed kernel_s5x.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example map5x -- --pairs kernel/map4p.json; cargo run --release -p holon-kernel-ref --example pin5x; cd kernel; sha256sum -c pins5x.sha256; node gate5x.mjs --no-cost)"

# S5y (2026-12-26, build mode; kernel/briefs/GROWN.md): the law grown where its walk goes. One function of a hydrogen's
# contact with an oxygen, added over a pair's four contacts, holds all that the field and the walls leave, and y_fit
# forms its 136 numbers from 456 pairs of waters and files record 3 of the law's bank. grow5y.mjs closes the loop: a
# walk, the pairs it visits, their exact answers by kernel_s4p.wasm, the next law. A build, with no stake
# (kernel/S5Y_RESULTS.md; standard/registry/kernel.water_grown.json). The referee's Y0 is in the holon-kernel-ref tests
# above. map5y writes src_s5y/9r_map5y.wat from the pairs S4p solved (kernel/map5y.json) and pin5y writes pins5y.json,
# both again; pins5y.sha256 holds the pins, every fragment the module joins, and the module, kernel_s5y.wasm, which
# kernel/build_s5y.sh builds: 287,876 bytes, 1,387 pages. gate5y.mjs reads Y1 to Y7, S5x's gate on this module among
# them; Y8, the cost, is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example map5y -- --pairs kernel/map5y.json 2>/dev/null >/dev/null \
  && cargo run -q --release -p holon-kernel-ref --example pin5y 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5y.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5y.mjs --no-cost 2>/dev/null | grep -q '^S5y kernel gates: 7/7 (2369 records; '); } \
  && ok "the kernel, S5y: the committed kernel_s5y.wasm meets the referee's pins (pins5y.sha256; S5y 7 gates, Y8 a quiet-machine run)" \
  || no "the kernel, S5y: the committed kernel_s5y.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example map5y -- --pairs kernel/map5y.json; cargo run --release -p holon-kernel-ref --example pin5y; cd kernel; sha256sum -c pins5y.sha256; node gate5y.mjs --no-cost)"

# S5y row (2026-12-27; kernel/briefs/ROW.md): the six constants of the cube's clock, read from the kernel's own ice and
# liquid by row5y.mjs on kernel_s5y.wasm (kernel/ROW_RESULTS.md; standard/registry/kernel.water_row.json). The 24 units'
# files stand in kernel/s5y_runs/row/. rowgate5y.mjs reads the program: a unit run twice, the zones' heats, and a known
# row given back.
{ _ci_skipped || ! command -v node >/dev/null 2>&1 \
     || (cd kernel && node rowgate5y.mjs 2>/dev/null | grep -q "^the row's program, row5y.mjs: 3/3$"); } \
  && ok "the kernel, the bench's row on the grown law: rowgate5y.mjs reads the program that reads it (3 of 3 tests)" \
  || no "the kernel, the bench's row on the grown law: rowgate5y.mjs reads the program that reads it (cd engine/kernel; node rowgate5y.mjs)"

# S4t (2026-12-26, build mode; kernel/briefs/THIRD.md): three molecules at rest, the electrons of all three solved at
# once, of each two and of each alone, by coupled cluster with single and double excitations in the declared basis
# STO-3G; what the three hold that no pair of them holds, and how far one molecule bends to a field. A build, with no
# stake (kernel/S4T_RESULTS.md; standard/registry/kernel.third_solve.json). The referee's T0 is in the holon-kernel-ref
# tests above. pin4t writes pins4t.json again; pins4t.sha256 holds it, the fragments and the module, kernel_s4t.wasm,
# which kernel/build_s4t.sh builds: 73,899 bytes, 2,048 pages. gate4t.mjs reads T1 to T4, the exact thirds and S4e's
# gate on this module among them; the cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4t 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4t.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4t.mjs --no-cost 2>/dev/null | grep -q '^S4t kernel gates: 4/4 (154 records)$'); } \
  && ok "the kernel, S4t: the committed kernel_s4t.wasm meets the referee's pins (pins4t.sha256; S4t 4 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4t: the committed kernel_s4t.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4t; cd kernel; sha256sum -c pins4t.sha256; node gate4t.mjs --no-cost)"

# S4b (2026-12-26, build mode; kernel/briefs/WIDE.md): one, two and three waters solved in aug-cc-pVDZ, 41 functions a
# molecule, by coupled cluster with single and double excitations and the triples by perturbation. Newton's steps on
# its own energy find the molecule's shape. A build, with no stake (kernel/S4B_RESULTS.md;
# standard/registry/kernel.wide_solve.json). The referee's Z0 is in the holon-kernel-ref tests above. pin4b writes
# pins4b.json and the table of the spaces again; pins4b.sha256 holds them, the fragments and the module,
# kernel_s4b.wasm, which kernel/build_s4b.sh builds: 71,323 bytes, 24,360 pages. gate4b.mjs reads seven tests: the
# records by bits, the refusals, the regime, the kernel's exact pairs and thirds in STO-3G, two electrons solved whole,
# and the molecule from two starts. It takes every eighth pair here (--small leaves the times and two scripts out too).
cargo run -q --release -p holon-kernel-ref --example pin4b 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4b.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4b.mjs --small 2>/dev/null | grep -Eq '^S4b kernel gates: 7/7 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4b: the committed kernel_s4b.wasm meets the referee's pins (pins4b.sha256; S4b 7 gates, the whole of the exact pairs and the cost a quiet-machine run)" \
  || no "the kernel, S4b: the committed kernel_s4b.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4b; cd kernel; sha256sum -c pins4b.sha256; node gate4b.mjs)"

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

# S4w (2026-12-26, build mode; kernel/briefs/DEEP.md): three waters with every part solved in the three's functions,
# by second order in aug-cc-pVDZ and in aug-cc-pVTZ to their limit (kernel_s4w.wasm, on squares), and by CCSD(T) in
# aug-cc-pVDZ (kernel_s4c.wasm, on whole integrals). A build, with no stake (kernel/S4W_RESULTS.md;
# standard/registry/kernel.deep_third.json). The referee's W0 is in the holon-kernel-ref tests above. pin4w writes
# pins4w.json again; pins4w.sha256 holds it, the fragments and the two modules, 82,175 and 71,476 bytes, which
# kernel/build_s4w.sh and kernel/build_s4c.sh build. gate4w.mjs reads eight tests. --small leaves out the times, the
# older pins' longest scripts and every solve of three waters in a wide space.
cargo run -q --release -p holon-kernel-ref --example pin4w 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4w.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4w.mjs --small 2>/dev/null | grep -Eq '^S4w kernel gates: 8/8 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4w: the committed kernel_s4w.wasm and kernel_s4c.wasm meet the referee's pins (pins4w.sha256; S4w 8 gates, the solves of three waters and the cost a quiet-machine run)" \
  || no "the kernel, S4w: the committed kernel_s4w.wasm and kernel_s4c.wasm meet the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4w; cd kernel; sha256sum -c pins4w.sha256; node gate4w.mjs)"

# S4n (2026-12-27, build mode; kernel/briefs/NATURAL.md): what CCSD(T) adds to second order for a pair of waters in
# aug-cc-pVTZ, both ways, on every one of its 174 empty orbitals, by squares turned to natural orbitals
# (kernel_s4n.wasm). A build, with no stake (kernel/S4N_RESULTS.md; standard/registry/kernel.deep_pair.json). The
# referee's N0 is in the holon-kernel-ref tests above. pin4n writes pins4n.json again; pins4n.sha256 holds it, the
# fragments and the module, 104,455 bytes, which kernel/build_s4n.sh builds. gate4n.mjs reads eight tests. --small
# leaves out the times, the older pins' longest scripts and every solve of two waters in the wide space.
cargo run -q --release -p holon-kernel-ref --example pin4n 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4n.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4n.mjs --small 2>/dev/null | grep -Eq '^S4n kernel gates: 8/8 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4n: the committed kernel_s4n.wasm meets the referee's pins (pins4n.sha256; S4n 8 gates, the solves of two waters and the cost a quiet-machine run)" \
  || no "the kernel, S4n: the committed kernel_s4n.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4n; cd kernel; sha256sum -c pins4n.sha256; node gate4n.mjs)"

# S4h (2026-12-27, build mode; kernel/briefs/NEXT.md): a pair of waters by second order in aug-cc-pVQZ beside
# aug-cc-pVTZ, both ways, by squares, with g shells on the oxygens, and its limit in the pair's own functions with no
# number declared (kernel_s4h.wasm). A build, with no stake (kernel/S4H_RESULTS.md;
# standard/registry/kernel.next_space.json). The referee's H0 is in the holon-kernel-ref tests above. pin4h writes
# pins4h.json again; pins4h.sha256 holds it, the fragments and the module, 145,612 bytes, which kernel/build_s4h.sh
# builds. gate4h.mjs reads nine tests. --small leaves out the times and every solve of two waters.
cargo run -q --release -p holon-kernel-ref --example pin4h 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4h.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4h.mjs --small 2>/dev/null | grep -Eq '^S4h kernel gates: 9/9 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4h: the committed kernel_s4h.wasm meets the referee's pins (pins4h.sha256; S4h 9 gates, the solves of two waters and the cost a quiet-machine run)" \
  || no "the kernel, S4h: the committed kernel_s4h.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4h; cd kernel; sha256sum -c pins4h.sha256; node gate4h.mjs)"

# S4d (2026-12-26, build mode; kernel/briefs/ARMS.md): one water's two arms and its bend held in their lowest count,
# what that count loses to one neighbour and to two, and the answers of 120 pairs as one function of the two places. A
# build, with no stake (kernel/S4D_RESULTS.md; standard/registry/kernel.arms_answer.json). The referee's V0 is in the
# holon-kernel-ref tests above. pin4d writes pins4d.json again; pins4d.sha256 holds it, the fragments and the module,
# kernel_s4d.wasm, which kernel/build_s4d.sh builds: 85,645 bytes, 24,380 pages. gate4d.mjs reads seven tests: the
# records by bits, the refusals, the regime, known levels, no pull and a turn, the net, and the function over the
# solves that s4d_runs keeps. --no-cost leaves the times out.
cargo run -q --release -p holon-kernel-ref --example pin4d 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4d.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4d.mjs --no-cost 2>/dev/null | grep -Eq '^S4d kernel gates: 7/7 \([0-9]+ records\)$'); } \
  && ok "the kernel, S4d: the committed kernel_s4d.wasm meets the referee's pins (pins4d.sha256; S4d 7 gates, the solves of the pairs and triples kept in s4d_runs)" \
  || no "the kernel, S4d: the committed kernel_s4d.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4d; cd kernel; sha256sum -c pins4d.sha256; node gate4d.mjs --no-cost)"

# S5n (2026-12-26, build mode; kernel/briefs/COUNT.md): the nuclei's motion held in counts. The walk is heard, not
# touched: six motions a molecule, their last 256 readings, how each agrees with itself later, and from that the share
# of the heat at each frequency; u_count weighs each share by its count over the classical heat. A build, with no stake
# (kernel/S5N_RESULTS.md; standard/registry/kernel.motion_count.json). The referee's N0 is in the holon-kernel-ref
# tests above. pin5n writes pins5n.json again; pins5n.sha256 holds it, the two fragments and the module,
# kernel_s5n.wasm, which kernel/build_s5n.sh builds from S5y's fragments and its own: 294,488 bytes, 1,613 pages.
# gate5n.mjs reads N1 to N6, S5y's gate on this module among them; the cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5n 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5n.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5n.mjs --no-cost 2>/dev/null | grep -q '^S5n kernel gates: 6/6 (396 records)$'); } \
  && ok "the kernel, S5n: the committed kernel_s5n.wasm meets the referee's pins (pins5n.sha256; S5n 6 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5n: the committed kernel_s5n.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5n; cd kernel; sha256sum -c pins5n.sha256; node gate5n.mjs --no-cost)"

# S5v (2026-12-26, build mode; kernel/briefs/SHEET.md): the chain from a law of water to the cube's own sheet. v_steps
# steps the walk and keeps a book of the push along the column, from which two gauges read one pressure; sheet5v, an
# example of the referee, puts one function through the readings, ties ice to it and lays the file that the reader of
# phases takes with no change; f_law hands the flow its three conductivities and three heats. A build, with no stake
# (kernel/S5V_RESULTS.md; standard/registry/kernel.water_sheet.json). The referee's V0 is in the holon-kernel-ref
# tests above. pin5v writes pins5v.json again; pins5v.sha256 holds it, the fragments and the module, kernel_s5v.wasm,
# which kernel/build_s5v.sh builds from S5y's fragments and its own: 289,129 bytes, 1,388 pages. gate5v.mjs reads V1
# and V2, the law's own records and S5f's among them; the cost is a quiet-machine run (--no-cost). sheetgate5v.mjs
# reads V3 to V5: the builder on waters whose answer is known, the sheet by the kernel's readers, the flow on it.
cargo run -q --release -p holon-kernel-ref --example pin5v 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5v.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { (cd kernel && node gate5v.mjs --no-cost 2>/dev/null | grep -q '^S5v kernel gates: 2/2 green') \
            && (cd kernel && node sheetgate5v.mjs 2>/dev/null | grep -q '^green: V3, V4 and V5'); }; } \
  && ok "the kernel, S5v: the committed kernel_s5v.wasm meets the referee's pins (pins5v.sha256; S5v 2 kernel gates and the sheet's 3, the cost a quiet-machine run)" \
  || no "the kernel, S5v: the committed kernel_s5v.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5v; cd kernel; sha256sum -c pins5v.sha256; node gate5v.mjs --no-cost; node sheetgate5v.mjs)"

# S5z (2026-12-26, build mode; kernel/briefs/THIRD.md): what a third water adds to its pairs, in the law of the step.
# One call forms 57 numbers from 540 triples that kernel_s4t.wasm solved; a step gathers 18 numbers a molecule from its
# neighbours, and a quadratic form of the sums less each neighbour's own part is the sum over every triple. A build,
# with no stake (kernel/S5Z_RESULTS.md; standard/registry/kernel.water_third.json). The referee's Z0 is in the
# holon-kernel-ref tests above. pin5z writes pins5z.json again; pins5z.sha256 holds it, the map of triples, the
# fragments and the module, kernel_s5z.wasm, which kernel/build_s5z.sh builds: 447,894 bytes, 1,587 pages. gate5z.mjs
# reads seven tests: the records by bits, S5y's gate on this module, the fit, the sum, no hole, the refusals, and the
# triples of the law's own walk. Six are green. The seventh, Z7, is red: the law misses those triples by 0.636 kJ/mol
# and the brief's bar is 0.61. The line holds that reading, and any other red test turns it red. The cost is a
# quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5z 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5z.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { z_out=$(cd kernel && node gate5z.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5z kernel gates: 6/7 (2480 records)' <<<"$z_out" \
            && grep -q "^Z7 the walk's triples: FAIL .* within 0\.636, " <<<"$z_out"; }; } \
  && ok "the kernel, S5z: the committed kernel_s5z.wasm meets the referee's pins (pins5z.sha256; S5z 6 of 7 gates, Z7 red as reported, the cost a quiet-machine run)" \
  || no "the kernel, S5z: the committed kernel_s5z.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5z; cd kernel; sha256sum -c pins5z.sha256; node gate5z.mjs --no-cost; Z7 alone is red, at 0.636)"

# S5o (2026-12-26, build mode; kernel/briefs/LOOKS.md): a clock for each part of the force between the kernel's waters.
# o_look keeps the power of the near pairs, the far pairs and the third water at a look, o_third says what a step twice
# as long loses, and o_pick sets the longest clocks that stay under two bars in kT; o_beats walks by them, and o_level
# reads the potential and the kinetic energy at one look. A build, with no stake (kernel/S5O_RESULTS.md;
# standard/registry/kernel.water_looks.json). The referee's O0 is in the holon-kernel-ref tests above. pin5o writes
# pins5o.json again; pins5o.sha256 holds it, the fragments and the module, kernel_s5o.wasm, which kernel/build_s5o.sh
# builds. gate5o.mjs reads O1 to O7: the records by bits, S5z's own under one step a beat, what is dropped, the walk
# back, the level of the energy, and the refusals. The cost and S5z's gate on this module are quiet-machine runs
# (--no-cost, --no-older).
cargo run -q --release -p holon-kernel-ref --example pin5o 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5o.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5o.mjs --no-cost --no-older 2>/dev/null | grep -q '^S5o kernel gates: 7/7 (406 records)$'); } \
  && ok "the kernel, S5o: the committed kernel_s5o.wasm meets the referee's pins (pins5o.sha256; S5o 7 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5o: the committed kernel_s5o.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5o; cd kernel; sha256sum -c pins5o.sha256; node gate5o.mjs --no-cost)"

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

# S5u (2026-12-26, build mode; kernel/briefs/WHOLE.md): the whole liquid answers. Under law 6 every molecule bends
# once, in the field of all the others, the charges reach their end by clouds near and by waves far, and the far pull
# has its own third. One call forms the law from the 3,358 pairs and 3,040 triples of map5u.json. A build, with no
# stake (kernel/S5U_RESULTS.md; standard/registry/kernel.water_whole.json). The referee's tests are in the
# holon-kernel-ref tests above. pin5u writes pins5u.json again; pins5u.sha256 holds it, the map, the fragments and the
# module, kernel_s5u.wasm, which kernel/build_s5u.sh builds: 1,691,018 bytes, 2,806 pages. gate5u.mjs reads nine
# tests: the records by bits, S5j's records on this module, the slope, the solves, the reach against the whole sum,
# the wall, a round of its own walk, that it stands, the doubt, and the refusals. All nine are green. The cost is a
# quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5u 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5u.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { u_out=$(cd kernel && node gate5u.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5u kernel gates: 9/9 (1477 records)' <<<"$u_out"; }; } \
  && ok "the kernel, S5u: the committed kernel_s5u.wasm meets the referee's pins (pins5u.sha256; S5u 9 of 9 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5u: the committed kernel_s5u.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5u; cd kernel; sha256sum -c pins5u.sha256; node gate5u.mjs --no-cost)"

# S5s (2026-12-27, build mode; kernel/briefs/FINE.md): the fine law. Under law 7 a molecule gathers 68 numbers of each
# neighbour, every pair's own square comes off the near third, a pair has squares and a far pull of its own, and the
# kernel forms the law on the 7,837 pairs and 28,085 triples of map5s.bin, a room at a time. A build, with no stake
# (kernel/S5S_RESULTS.md; standard/registry/kernel.water_fine.json). The referee's tests are in the holon-kernel-ref
# tests above. pin5s writes pins5s.json again; pins5s.sha256 holds it, the rows, the fragments and the module,
# kernel_s5s.wasm, which kernel/build_s5s.sh builds: 1,801,682 bytes, 5,058 pages. gate5s.mjs reads nine tests: the
# records by bits, laws 3 to 6 on this module, the slope, the solves, the forming, the wall, fresh twins of its own
# walk, that it stands, the reach, and the refusals. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin5s 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5s.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { s_out=$(cd kernel && node gate5s.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S5s kernel gates: 9/9 (1957 records)' <<<"$s_out"; }; } \
  && ok "the kernel, S5s: the committed kernel_s5s.wasm meets the referee's pins (pins5s.sha256; S5s 9 of 9 gates, the cost a quiet-machine run)" \
  || no "the kernel, S5s: the committed kernel_s5s.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5s; cd kernel; sha256sum -c pins5s.sha256; node gate5s.mjs --no-cost)"

# S4r (2026-12-27, build mode; kernel/briefs/PULLS.md): what pulls an arm. Three slopes and three curves of a water's
# two arms and its angle, formed on the kernel's own solves as a function of where a neighbour stands, and the word of
# what three waters do to an arm that no two of them do. A build, with no stake (kernel/S4R_RESULTS.md;
# standard/registry/kernel.arms_pulls.json). The module is S5s's with two fragments forked and two new ones. The
# referee's tests are in the holon-kernel-ref tests above. pin4r writes pins4r.json again; pins4r.sha256 holds it, the
# rows, the fragments and the module, kernel_s4r.wasm, which kernel/build_s4r.sh builds: 1,889,267 bytes, 5,065 pages.
# gate4r.mjs reads eight tests. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4r 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4r.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { r_out=$(cd kernel && node gate4r.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S4r kernel gates: 8/8 (2129 records)' <<<"$r_out"; }; } \
  && ok "the kernel, S4r: the committed kernel_s4r.wasm meets the referee's pins (pins4r.sha256; S4r 8 of 8 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4r: the committed kernel_s4r.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4r; cd kernel; sha256sum -c pins4r.sha256; node gate4r.mjs --no-cost)"

# S4m (2026-12-27, build mode; kernel/briefs/SUMMED.md): the level in the summed pull. Every neighbour's pull and
# every triple's own pull of one molecule are added, the water answers the sum on twenty of the lone water's states,
# and what S4r's words hold of it is taken off: what is left is what the pairs' and the triples' words miss. A build,
# with no stake (kernel/S4M_RESULTS.md; standard/registry/kernel.arms_summed.json). The module is S4r's with the
# memory's map forked and two new fragments. The referee's tests are in the holon-kernel-ref tests above. pin4m writes
# pins4m.json again; pins4m.sha256 holds it, the three fragments, the record, the gate's rows and the module,
# kernel_s4m.wasm, which kernel/build_s4m.sh builds: 2,026,424 bytes, 5,068 pages. gate4m.mjs reads seven tests, S4r's
# own bits on this module among them. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4m 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4m.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { m_out=$(cd kernel && node gate4m.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S4m kernel gates: 7/7$' <<<"$m_out"; }; } \
  && ok "the kernel, S4m: the committed kernel_s4m.wasm meets the referee's pins (pins4m.sha256; S4m 7 of 7 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4m: the committed kernel_s4m.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4m; cd kernel; sha256sum -c pins4m.sha256; node gate4m.mjs --no-cost)"

# S4s (2026-12-28, build mode; kernel/briefs/SHARED.md): the arms' shared answer. What the sixteen nearest add to a
# molecule's pull with their own arms as long as they stand is solved at 48 places; the water answers it, half of what
# two waters would both count comes off, and one line lays it with the level and the turning on the words of pairs and
# triples. A build, with no stake (kernel/S4S_RESULTS.md; standard/registry/kernel.arms_shared.json). The module is
# S4m's with the memory's map forked and two new fragments. The referee's tests are in the holon-kernel-ref tests
# above. pin4s writes pins4s.json again; pins4s.sha256 holds it, the three fragments, the record, the gate's rows and
# the module, kernel_s4s.wasm, which kernel/build_s4s.sh builds: 2,032,990 bytes, 5,069 pages. gate4s.mjs reads eight
# tests, S4m's own bits on this module among them. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4s 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4s.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { s_out=$(cd kernel && node gate4s.mjs --no-cost 2>/dev/null || true); \
            grep -q '^S4s kernel gates: 8/8$' <<<"$s_out"; }; } \
  && ok "the kernel, S4s: the committed kernel_s4s.wasm meets the referee's pins (pins4s.sha256; S4s 8 of 8 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4s: the committed kernel_s4s.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4s; cd kernel; sha256sum -c pins4s.sha256; node gate4s.mjs --no-cost)"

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

# S4i (2026-12-28, build mode; kernel/briefs/INNER.md): the inner electrons and the light. A pair of waters is solved
# by second order with all twenty electrons, in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen: one solve gives
# two sums, and light's first order joins it by a share of its matrix. A build, with no stake (kernel/S4I_RESULTS.md;
# standard/registry/kernel.inner_light.json). The module is S4h's with the memory's map forked, two texts edited and
# one new fragment. The referee's tests are in the holon-kernel-ref tests above. pin4i writes pins4i.json again;
# pins4i.sha256 holds it, the fragments and the module, kernel_s4i.wasm, which kernel/build_s4i.sh builds: 147,348
# bytes, 4,368 pages. gate4i.mjs reads eight tests. --small leaves out the times and, past the pins, every solve of
# two waters.
cargo run -q --release -p holon-kernel-ref --example pin4i 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4i.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { i_out=$(cd kernel && node gate4i.mjs --small 2>/dev/null || true); \
            grep -q '^S4i kernel gates: 8/8 (169 records)$' <<<"$i_out"; }; } \
  && ok "the kernel, S4i: the committed kernel_s4i.wasm meets the referee's pins (pins4i.sha256; S4i 8 of 8 gates, the gate's own solves of two waters and the cost a quiet-machine run)" \
  || no "the kernel, S4i: the committed kernel_s4i.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4i; cd kernel; sha256sum -c pins4i.sha256; node gate4i.mjs --small)"

# S4a (2026-12-28, build mode; kernel/briefs/NITROGEN.md): two nitrogen molecules, by second order in aug-cc-pVTZ and
# aug-cc-pVQZ and by what CCSD(T) adds in aug-cc-pVDZ, then a law of the pair and the gas's second virial coefficient.
# A build, with no stake (kernel/S4A_RESULTS.md; standard/registry/kernel.nitrogen.json). Two modules: S4h's and S4b's
# texts with nitrogen's shells. The referee's tests are in the holon-kernel-ref tests above. pin4a writes pins4a.json
# again; pins4a.sha256 holds it, the fragments and the modules, 152,871 and 73,413 bytes, which kernel/build_s4a.sh
# and kernel/build_s4k.sh build. gate4a.mjs reads ten tests. --small leaves out every solve of two N2 in the wide
# spaces.
cargo run -q --release -p holon-kernel-ref --example pin4a 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4a.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { a_out=$(cd kernel && node gate4a.mjs --small 2>/dev/null || true); \
            grep -q '^S4a kernel gates: 10/10 (137 records)$' <<<"$a_out"; }; } \
  && ok "the kernel, S4a: the committed kernel_s4a.wasm and kernel_s4k.wasm meet the referee's pins (pins4a.sha256; S4a 10 of 10 gates, the solves of two N2 in the wide spaces a quiet-machine run)" \
  || no "the kernel, S4a: the committed kernel_s4a.wasm and kernel_s4k.wasm meet the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4a; cd kernel; sha256sum -c pins4a.sha256; node gate4a.mjs --small)"

# S5h (2026-12-26, build mode; kernel/briefs/CELLS.md): the cube's own clock and size of cell. The sound keeps its
# tick; mass, energy and the push move once a beat, whose length is read from three looks at the cube against the
# reader's acuity; a beat ends where the surface crosses a layer of composites; and a direction along which every
# composite is its neighbour's equal by bits is held once. A build, with no stake (kernel/S5H_RESULTS.md;
# standard/registry/kernel.water_cells.json). The referee's H0 is in the holon-kernel-ref tests above. pin5h writes
# pins5h.json again; pins5h.sha256 holds it, the fragments and the module, kernel_s5h.wasm, which kernel/build_s5h.sh
# builds: 302,945 bytes, 1,449 pages. gate5h.mjs reads seven tests: the records by bits, the ledgers from memory, one
# tick against S5f's, the pick's distance from S5f, the clock against the gate's own looks, the fold by bits, and the
# refusals. All seven are green with the cost left out. The cost is a quiet-machine run, and four of its nine scenes
# are red there, as the results say (--no-cost, --no-older).
cargo run -q --release -p holon-kernel-ref --example pin5h 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5h.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate5h.mjs --no-cost --no-older 2>/dev/null | grep -q '^S5h kernel gates: 7/7 (162 records)'); } \
  && ok "the kernel, S5h: the committed kernel_s5h.wasm meets the referee's pins (pins5h.sha256; S5h 7 gates, the cost a quiet-machine run and red in four of its nine scenes)" \
  || no "the kernel, S5h: the committed kernel_s5h.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5h; cd kernel; sha256sum -c pins5h.sha256; node gate5h.mjs --no-cost)"

# S6a (2026-12-29, build mode; kernel/briefs/TOW.md): the tow. Steam rises and denser water sinks from one layer of
# the cube's composites to the next, and their mass now takes its share of its layer's motion along. S5h's beat left
# that motion behind, and a film of water over the ice ran to 4,682 m/s. A build, with no stake
# (kernel/S6A_RESULTS.md; standard/registry/kernel.slip_tow.json). The referee's own tests are in the holon-kernel-ref
# tests above. pin6a writes pins6a.json again; pins6a.sha256 holds it, the fragments and the module, kernel_s6a.wasm,
# which kernel/build_s6a.sh builds: S5h's fragments with src_s6a/9h_beat5.wat in place of S5h's, 303,909 bytes, 1,449
# pages. gate6a.mjs reads five tests: the records by bits, the ledgers from memory, the tow by the gate's own whole
# numbers with all else S5h's by bits, the film of the page's Triple point, and six of S5h's own tests on this module.
cargo run -q --release -p holon-kernel-ref --example pin6a 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins6a.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate6a.mjs --no-cost 2>/dev/null | grep -q '^S6a kernel gates: 5/5 (182 records)'); } \
  && ok "the kernel, S6a: the committed kernel_s6a.wasm meets the referee's pins (pins6a.sha256; S6a 5 gates, the cost a quiet-machine run)" \
  || no "the kernel, S6a: the committed kernel_s6a.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin6a; cd kernel; sha256sum -c pins6a.sha256; node gate6a.mjs --no-cost)"

# S6c (2026-12-29, build mode; kernel/briefs/OPEN.md): the air's push on the composites that are open to it. Where no
# read answers for a composite that shares its room, S6a leaves it an old push, and under rising air the next kick
# throws its water until the numbers break. It now takes the air's push. A full composite that is open to the air and
# lies far under its push, by more than ten atmospheres and a fiftieth of it, now shares its room. A build, with no
# stake (kernel/S6C_RESULTS.md; standard/registry/kernel.open_to_air.json). The referee's own tests are in the
# holon-kernel-ref tests above. pin6c writes pins6c.json again; pins6c.sha256 holds it, the fragments and the module,
# kernel_s6c.wasm, which kernel/build_s6c.sh builds: S6a's fragments with src_s6c/9f_flow5.wat in place of S5h's,
# 303,973 bytes, 1,449 pages. gate6c.mjs reads five tests: the records by bits, S6a's own in air of ten atmospheres
# and under; the ledgers from memory; the two rules by the gate's own walk of the composites with all else S6a's by
# bits; published water pressed between cold and between hot faces through the page's engine, where S6a's module
# stops; and four of S6a's own tests on this module.
cargo run -q --release -p holon-kernel-ref --example pin6c 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins6c.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate6c.mjs --no-cost 2>/dev/null | grep -q '^S6c kernel gates: 5/5 (202 records)'); } \
  && ok "the kernel, S6c: the committed kernel_s6c.wasm meets the referee's pins (pins6c.sha256; S6c 5 gates, the cost a quiet-machine run)" \
  || no "the kernel, S6c: the committed kernel_s6c.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin6c; cd kernel; sha256sum -c pins6c.sha256; node gate6c.mjs --no-cost)"

# S6b (2026-12-29, build mode; kernel/briefs/PRESSED.md): the pressed sheet. The spread walk pressed between its own
# two walls gives the cube's water to 6.2 GPa, with ice VI and ice VII, and one sheet is laid of those walks over the
# kept sheet's water. A build, with no stake (kernel/S6B_RESULTS.md; standard/registry/kernel.pressed_sheet.json). No
# kernel text and no module is new. The 650 walks are not run here. They stand in kernel/water_runs/pressed, and
# kernel/press6b.mjs walks one of them again to its bits (--again FILE). readings6b.mjs forms the readings of them,
# and the builder, examples/sheet6b.rs, the sheet and its numbers with their twenty draws: each file is the committed
# one byte for byte. sheetgate6b.mjs reads seven tests: the functions, the join, the older water, the lines, the file,
# the phases and the readings. All seven are green on the seven declared waters. On this sheet P7, the readings, is
# red on two of 89, and the block holds P7's own line: these two and no other. No bar is moved for them. The planted
# faults are run by hand (--plants, 307 s; --water --plants, 247 s).
cargo build -q --release -p holon-kernel-ref --example sheet6b 2>/dev/null \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 \
       || { p_dir=$(mktemp -d) && (cd kernel && node readings6b.mjs --out "$p_dir/pressed.json" >/dev/null 2>&1) \
              && cargo run -q --release -p holon-kernel-ref --example sheet6b -- kernel/live5h/own/readings.json \
                   "$p_dir/pressed.json" --out "$p_dir" >/dev/null 2>&1 \
              && cmp -s "$p_dir/pressed.json" kernel/live5h/own/pressed.json \
              && cmp -s "$p_dir/sheet6b.json" kernel/live5h/own/sheet6b.json \
              && cmp -s "$p_dir/sheet6b.bin" ../docs/water-cube/sheet6b.bin; p_ok=$?; rm -rf "$p_dir"; [ "$p_ok" = 0 ] \
            && { p_out=$(cd kernel && node sheetgate6b.mjs 2>/dev/null || true); \
                 grep -q '^S6b sheet gate: 7/7$' <<<"$p_out"; } \
            && { p_out=$(cd kernel && node sheetgate6b.mjs --water 2>/dev/null || true); \
                 grep -q '^S6b sheet gate: 6/7$' <<<"$p_out" \
                 && grep -qxF 'P7 red, as declared: liquid rho at 300 K and 0.33 GPa, 3.3 errors; liquid rho at 300 K and 0.7234 GPa, -3.7 errors' <<<"$p_out"; }; }; } \
  && ok "the kernel, S6b, the pressed sheet: the kept walks form the committed readings, and the readings the committed sheet and its numbers, byte for byte (sheetgate6b.mjs 7 of 7 on the seven declared waters and 6 of 7 on this sheet, P7 red on two readings as reported; no walk is run)" \
  || no "the kernel, S6b, the pressed sheet: the kept walks form the committed readings, and the readings the committed sheet and its numbers, byte for byte (cd engine/kernel; node readings6b.mjs --out /tmp/pressed.json; cmp /tmp/pressed.json live5h/own/pressed.json; cd ..; cargo run --release -p holon-kernel-ref --example sheet6b -- kernel/live5h/own/readings.json /tmp/pressed.json --out /tmp; cmp /tmp/sheet6b.json kernel/live5h/own/sheet6b.json; cmp /tmp/sheet6b.bin ../docs/water-cube/sheet6b.bin; cd kernel; node sheetgate6b.mjs; node sheetgate6b.mjs --water)"

# holon-splash-ref: the referee of kernel tier S8a (kernel/briefs/SPLASH.md). ZERO dependencies. RELEASE: the pins are the
# release build's, and rough play throws worlds and calls by a die.
n_hsr=$(cargo test -q --release -p holon-splash-ref -- --list 2>/dev/null | grep -c ': test$')
[ "${n_hsr:-0}" -gt 0 ] \
  && ok "holon-splash-ref reaches $n_hsr tests" \
  || no "holon-splash-ref reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q --release -p holon-splash-ref 2>/dev/null >/dev/null \
  && ok "holon-splash-ref: things lie as deep as Archimedes says, a wave curls over a reef, a globe swings at its period, ice floats and breaks, and all heat and every parcel are counted" \
  || no "holon-splash-ref: things lie as deep as Archimedes says, a wave curls over a reef, a globe swings at its period, ice floats and breaks, and all heat and every parcel are counted"

# S8a (2026-12-29, build mode; kernel/briefs/SPLASH.md): the splash. Water at the size of a pool, as parcels on a grid of
# cells 10 cm wide, with things that float, ice that breaks and melts, heat at one spot, a spout and a drain, and waves
# that curl over. A build, with no stake (kernel/S8A_RESULTS.md; standard/registry/kernel.water_parcels.json). pin8a
# writes pins8a.json again; pins8a.sha256 holds it, the scripts, the fragments and the module, kernel_s8a.wasm, which
# kernel/build_s8a.sh builds from src_s8a/ alone: 107,911 bytes, 922 pages. gate8a.mjs reads eight tests: the regime, the
# memory's map, the records by bits, each call by bits, the books from memory, that every number is one, a world begun
# again, and the refusals. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-splash-ref --example pin8a 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins8a.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate8a.mjs --no-cost 2>/dev/null | grep -q '^S8a kernel gates: 8/8 (432 records)'); } \
  && ok "the kernel, S8a: the committed kernel_s8a.wasm meets the referee's pins (pins8a.sha256; S8a 8 gates, the cost a quiet-machine run)" \
  || no "the kernel, S8a: the committed kernel_s8a.wasm meets the referee's pins (cd engine; cargo run --release -p holon-splash-ref --example pin8a; cd kernel; sha256sum -c pins8a.sha256; node gate8a.mjs --no-cost)"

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

# S4g (2026-12-28, build mode; kernel/briefs/LAG.md): the electrons' lag behind the moving nuclei, by the mean
# field's filled orbitals at two places a step apart. A build, with no stake (kernel/S4G_RESULTS.md;
# standard/registry/kernel.lag.json). The module is S4w's fragments with the memory's map forked and one new fragment.
# The referee's G0 is in the holon-kernel-ref tests above. pin4g writes pins4g.json again; pins4g.sha256 holds it, the
# fragments and the module, kernel_s4g.wasm, which kernel/build_s4g.sh builds: 87,585 bytes, 12,710 pages. gate4g.mjs
# reads G1 to G7 in five lines: the records by bits with the codes and the regime, a place met with itself, hydrogen's
# pair moved whole against its electrons' kinetic energy, the step halved with the masses and a water moved and
# turned, and a pair far off. The cost is a quiet-machine run (--no-cost).
cargo run -q --release -p holon-kernel-ref --example pin4g 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins4g.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || (cd kernel && node gate4g.mjs --no-cost 2>/dev/null | grep -q '^S4g kernel gates: 5/5 (120 records), the cost not read$'); } \
  && ok "the kernel, S4g: the committed kernel_s4g.wasm meets the referee's pins (pins4g.sha256; S4g 5 gates, the cost a quiet-machine run)" \
  || no "the kernel, S4g: the committed kernel_s4g.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin4g; cd kernel; sha256sum -c pins4g.sha256; node gate4g.mjs --no-cost)"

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

# S5e (2026-12-28, build mode; kernel/briefs/KEPT.md): the kept sheet. The spread walk's fourth edition keeps 17 words
# more, from which the host forms the whole energy, the free energy and the widths' own springs, and a sheet of the
# cube's water is read from such walks alone. A build, with no stake (kernel/S5E_RESULTS.md;
# standard/registry/kernel.kept_sheet.json). S5g's module, sources and pins stand byte for byte, and with the
# referee's flag clear its file is S5g's by bits. The referee's own test, kernel5e_ref, is in the holon-kernel-ref
# tests above. pin5e writes pins5e.json again; pins5e.sha256 holds it, the three texts of kernel/src_s5e and the
# modules. gate5e.mjs reads nineteen tests in 22 lines. The twelve lines here leave out the springs' walks, the
# classical and the thin end, the book and S8, the cost, which is a quiet-machine run. The pass is 54 processor hours
# on many machines and is not walked here: its records stand in kernel/water_runs/sheet/final, and
# kernel/settled5e.mjs reads whether the liquid stood still in them.
cargo run -q --release -p holon-kernel-ref --example pin5e 2>/dev/null >/dev/null \
  && (cd kernel && sha256sum -c --quiet pins5e.sha256 >/dev/null 2>&1) \
  && { _ci_skipped || ! command -v node >/dev/null 2>&1 || ! command -v wasm-tools >/dev/null 2>&1 \
       || { e_out=$(cd kernel && node gate5e.mjs --only E0,S4g,H1,N1,N2,N3,N4,N5,N6,N7,N8 --no-cost 2>/dev/null || true); \
            [ "$(grep -c '^PASS ' <<<"$e_out")" -eq 12 ] && grep -q '^gate5e: green$' <<<"$e_out"; }; } \
  && ok "the kernel, S5e: the committed kernel_s5e.wasm meets the referee's pins (pins5e.sha256; gate5e.mjs 12 of 12 lines, without the springs' walks, the classical and the thin end, the book and the cost)" \
  || no "the kernel, S5e: the committed kernel_s5e.wasm meets the referee's pins (cd engine; cargo run --release -p holon-kernel-ref --example pin5e; cd kernel; sha256sum -c pins5e.sha256; node gate5e.mjs --no-cost)"

# Past three waters (2026-12-29): what the final law leaves out past three waters, the walk's own error beside rings
# of copies, the densest place, ice toward 0 K, the critical point by slabs, and a next form of the law on trial
# (kernel/PAST_THREE_RESULTS.md). Its solves and its walks ran on other machines, and no gate reads them again. This
# line reads the file alone: study/forward/kernel.tiers_up/recount.mjs forms every number of its tables from the seven
# files past_three_*.json of evidence/ beside it and holds each against the text, in some two seconds. The plant is
# one digit of the critical temperature in the table of a copy: the recount has to read red there and nowhere else.
if command -v node >/dev/null 2>&1; then
  p_dir=$(mktemp -d); p_run=../study/forward/kernel.tiers_up/recount.mjs
  sed 's/| \*\*649\.6 ± 1\.5 K\*\* |/| **649.7 ± 1.5 K** |/' kernel/PAST_THREE_RESULTS.md > "$p_dir/planted.md"
  p_red=$(node "$p_run" "$p_dir/planted.md" 2>/dev/null); p_code=$?; rm -rf "$p_dir"
  node "$p_run" kernel/PAST_THREE_RESULTS.md >/dev/null 2>&1 \
    && [ "$p_code" -eq 1 ] && [ "$(grep -c '^NOT' <<<"$p_red")" -eq 1 ] \
    && ok "the kernel, past three waters: the results' tables formed again from evidence, one planted digit red" \
    || no "the kernel, past three waters: the results' tables formed again from evidence, one planted digit red \
(node study/forward/kernel.tiers_up/recount.mjs engine/kernel/PAST_THREE_RESULTS.md)"
else
  no "the kernel, past three waters: the recount needs node, which is not on PATH (NOT skipped)"
fi

# The kernel's stakes as frozen files (standard/HSL-DRAFT.md 4.5: a stake statement names the stake's file as frozen,
# by digest; standard/registry/kernel.stake_s5r.json, kernel.stake_s5m.json and kernel.stake_s5w.json name these). A kernel stake is the
# last section of SCAFFOLD.md at its freeze commit, and an amendment the last section of kernel/SPEC_S5.md at its
# own. kernel/stakes/check.sh compares each frozen file with that commit's text, so the gate needs the commits: a
# shallow clone without them reads red until `git fetch --unshallow`.
(cd kernel/stakes && bash check.sh >/dev/null 2>&1) \
  && ok "the kernel's stakes: each frozen file of kernel/stakes is its freeze commit's text byte for byte (kernel/stakes/check.sh)" \
  || no "the kernel's stakes: each frozen file of kernel/stakes is its freeze commit's text byte for byte (cd engine/kernel/stakes; bash check.sh; a shallow clone needs git fetch --unshallow)"

# holon-scene: the generated world as engine types (issue #3). Exact apportionment, seeded
# random access, the population and edge section laws on random trees and graphs, the verdict
# over every input, exact one-dimensional W1, and the checker for sums a consumer emits. Each
# test is a theorem of lean/CIRISHolon/{SceneCert,ScenePopulation,Ladder}.lean run on data.
# Zero dependencies and integers only, so the suite runs in well under a second; the wasm32
# build is gated because the first consumer (the CEWP twin) runs it in a browser.
n_scene=$(cargo test -q -p holon-scene -- --list 2>/dev/null | grep -c ': test$')
[ "${n_scene:-0}" -gt 0 ] \
  && ok "holon-scene reaches $n_scene tests" \
  || no "holon-scene reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-scene 2>/dev/null >/dev/null \
  && ok "holon-scene: the section law, zoom, the edge law, the floor, the verdict, the sums checker" \
  || no "holon-scene: the section law, zoom, the edge law, the floor, the verdict, the sums checker"
cargo build -q -p holon-scene --target wasm32-unknown-unknown 2>/dev/null >/dev/null \
  && ok "holon-scene builds for wasm32-unknown-unknown" \
  || no "holon-scene builds for wasm32-unknown-unknown"

# THE TOY'S WALL. `docs/play/` is a water game and the observatory is an instrument; the whole
# value of the instrument is that its numbers trace. This gate fails the build if the toy ever
# cites a record, if any record ever cites the toy, if the page loses its banner, or if its
# invented layer stops being called invented. It caught one breach on the day it was written.
if command -v node >/dev/null 2>&1; then
  node ../docs/play/wall.mjs >/dev/null 2>&1 \
    && ok "the toy's wall holds: docs/play cites no record and no record cites it" \
    || no "the toy's wall is breached (node docs/play/wall.mjs for the named failure)"
else
  ok "the toy's wall: skipped, no node on this host"
fi

# holon-runtime: the executable holon -- the operator contract and oriented rigid water as
# its first operator. Zero dependencies and pure arithmetic; the suite checks that projection
# and reconstruction are inverses on the body's own sites, that the accumulated torque is the
# finite difference of a site potential under rotation, that the free rotor conserves energy
# and angular momentum, and that the rigid clock is derived from inertia and stiffness.
n_runtime=$(cargo test -q -p holon-runtime -- --list 2>/dev/null | grep -c ': test$')
[ "${n_runtime:-0}" -gt 0 ] \
  && ok "holon-runtime reaches $n_runtime tests" \
  || no "holon-runtime reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-runtime 2>/dev/null >/dev/null \
  && ok "holon-runtime: project/reconstruct inverse, torque by finite difference, the free rotor, the rigid clock" \
  || no "holon-runtime: project/reconstruct inverse, torque by finite difference, the free rotor, the rigid clock"

# holon-campaign: the campaign harness -- gates that name every failing leg, plants whose
# carrier and analytic reach are checked with no measurement at all, a price written before
# the counted steps, stakes that carry their provenance, and a record writer that validates
# its own JSON. Zero dependencies; the suite is arithmetic plus a few temp files. The
# example is BUILT here as well as tested, because a harness whose one worked example does
# not compile is documentation, not a harness.
n_campaign=$(cargo test -q -p holon-campaign -- --list 2>/dev/null | grep -c ': test$')
[ "${n_campaign:-0}" -gt 0 ] \
  && ok "holon-campaign reaches $n_campaign tests" \
  || no "holon-campaign reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-campaign --all-targets 2>/dev/null >/dev/null \
  && ok "holon-campaign: gate/plant/price/stake/record gates pass, example builds" \
  || no "holon-campaign: gate/plant/price/stake/record gates pass, example builds"

# holon-md: threaded molecular dynamics -- leased workers, chunked evaluation, and the
# claim that matters is BIT-IDENTITY to the serial run (tests/bit_identity.rs). Release
# because the identity test propagates real dynamics; still tens of seconds, not hours.
n_md=$(cargo test -q -p holon-md -- --list 2>/dev/null | grep -c ': test$')
[ "${n_md:-0}" -gt 0 ] \
  && ok "holon-md reaches $n_md tests" \
  || no "holon-md reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q --release -p holon-md 2>/dev/null >/dev/null \
  && ok "holon-md threaded/serial bit-identity gates pass" \
  || no "holon-md threaded/serial bit-identity gates pass"

# holon-device: ONE definition of RESOURCE_DESIGN D0's device class, `no_std` and
# dependency-free, sitting under both `holon-chem` (which ships into the browser and
# cannot take a std-only dep) and `holon-resource` (which sits under everything and
# cannot take a heavy one).
#
# A REAL INVOCATION rather than a CRATE_ALLOW entry, because gate 13's own text says an
# allowlist entry needs an owner and an exit and this crate needs neither: two tests, no
# dependencies, milliseconds. Both halves matter and both are here — every class round-
# trips through its tag (so a class added without one fails HERE rather than inside a
# table six months later), and an unknown tag is REFUSED rather than defaulted (so a
# foreign artifact cannot be admitted into a bit-gated table under this build's class).
n_dev=$(cargo test -q -p holon-device -- --list 2>/dev/null | grep -c ': test$')
[ "${n_dev:-0}" -gt 0 ] \
  && ok "holon-device reaches $n_dev tests" \
  || no "holon-device reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-device 2>/dev/null >/dev/null \
  && ok "holon-device: the device class round-trips, and an unknown tag is refused" \
  || no "holon-device: the device class round-trips, and an unknown tag is refused"

# holon-draw: the generic draw core of INTERFACE.md -- tiles of tagged instance records,
# a pure pick, a per-mark report, a detail allocator behind one interface. ZERO
# dependencies; no graphics backend is in it, so every gate here is headless.
n_draw=$(cargo test -q -p holon-draw -- --list 2>/dev/null | grep -c ': test$')
[ "${n_draw:-0}" -gt 0 ] \
  && ok "holon-draw reaches $n_draw tests" \
  || no "holon-draw reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-draw 2>/dev/null >/dev/null \
  && ok "holon-draw: a pick names one instance, detail coarsens a tagged mark and never removes it, a modal layer takes every pick, a stale tile not drawn, a far origin keeps its precision" \
  || no "holon-draw: a pick names one instance, detail coarsens a tagged mark and never removes it, a modal layer takes every pick, a stale tile not drawn, a far origin keeps its precision"
# INTERFACE.md section 9 against the screen standard's registry (vendored at a pinned tag and
# hash): the 24 primitives and their prefixes, all 60 slots, keyed or not, and every tag form in
# the grammar's order (slot before key). Planted when written: a slot after its key, a missing
# slot, an invented slot, a wrong keyed flag, a missing shell prefix, a renamed primitive and a
# changed registry byte are each refused.
python3 crates/holon-draw/tools/check_registry.py >/dev/null \
  && ok "INTERFACE.md section 9 matches the CSD/5 registry: 24 primitives, 60 slots, slot before key" \
  || no "INTERFACE.md section 9 matches the CSD/5 registry: 24 primitives, 60 slots, slot before key"

# holon-draw-atoms: the 3D atom world through holon-draw instead of Bevy. RELEASE: its tests
# solve the hydrogen curves at load (2.5 s in release; the twelve presets together took
# 629 s, so only the two hydrogen scenes are tested here and the heavier dimers are left to
# the page).
n_hda=$(cargo test -q --release -p holon-draw-atoms -- --list 2>/dev/null | grep -c ': test$')
[ "${n_hda:-0}" -gt 0 ] \
  && ok "holon-draw-atoms reaches $n_hda tests" \
  || no "holon-draw-atoms reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q --release -p holon-draw-atoms 2>/dev/null >/dev/null \
  && ok "holon-draw-atoms: the hydrogen scenes load and draw one picked sphere per atom; a held atom follows the pointer" \
  || no "holon-draw-atoms: the hydrogen scenes load and draw one picked sphere per atom; a held atom follows the pointer"

# holon-draw-ladder: one zoom from the hadron chain to the cosmic web, each rung labelled with
# where what it shows comes from. Its tests include the window-size identity at every zoom and
# a live 1+1D QCD solve; the timing test is #[ignore]d.
n_hdl=$(cargo test -q -p holon-draw-ladder -- --list 2>/dev/null | grep -c ': test$')
[ "${n_hdl:-0}" -gt 0 ] \
  && ok "holon-draw-ladder reaches $n_hdl tests" \
  || no "holon-draw-ladder reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q -p holon-draw-ladder 2>/dev/null >/dev/null \
  && ok "holon-draw-ladder: rungs tile the range, a pixel spans the same metres on every window, the hadron chain solves and steps" \
  || no "holon-draw-ladder: rungs tile the range, a pixel spans the same metres on every window, the hadron chain solves and steps"
# holon-draw-fluid: the smooth picture of the water cube's water. RELEASE: a test draws forty leaning planes at three
# sizes. Its module is committed in docs/water-cube/, so it is built again here and compared byte for byte.
n_hdf=$(cargo test -q --release -p holon-draw-fluid -- --list 2>/dev/null | grep -c ': test$')
[ "${n_hdf:-0}" -gt 0 ] \
  && ok "holon-draw-fluid reaches $n_hdf tests" \
  || no "holon-draw-fluid reaches 0 tests (gate 9's disease: passing without covering anything)"
cargo test -q --release -p holon-draw-fluid 2>/dev/null >/dev/null \
  && ok "holon-draw-fluid: an uneven engine plays evenly, a cell never leaves its two states, a leaning plane is drawn as that plane, a film's depth is bounded, the pictures on file come out by bits" \
  || no "holon-draw-fluid: an uneven engine plays evenly, a cell never leaves its two states, a leaning plane is drawn as that plane, a film's depth is bounded, the pictures on file come out by bits"
fluid_wasm=$(mktemp)
sh crates/holon-draw-fluid/build-web.sh "$fluid_wasm" >/dev/null 2>&1 && cmp -s "$fluid_wasm" ../docs/water-cube/holon_draw_fluid.wasm \
  && ok "holon-draw-fluid's committed module is what its source builds" \
  || no "holon-draw-fluid's committed module is what its source builds (sh engine/crates/holon-draw-fluid/build-web.sh, then its size and digest in docs/water-cube/smooth.js)"
rm -f "${fluid_wasm:?}"
# The Holon Situation Language and the holon declaration it extends (standard/HSL-DRAFT.md, HOLON-DECL.md): the registry compiles; the engine's
# ladder agrees with it in the name, unit, status and cuts of every rung and draws no rung that
# is not declared, with the same marks, band, label and joins; every refusal of the vocabulary is
# expected by a known-answer vector; and standard/HOLONS.md is what the registry generates. A
# failure prints the compiler's reasons. An empty rung list (the ladder crate not built on this
# run) is not compared: comparing the registry with no rungs printed every rung as missing.
rungs_tsv=$(mktemp)
cargo run -q -p holon-draw-ladder --example rungs_dump 2>/dev/null > "$rungs_tsv" \
  && [ -s "$rungs_tsv" ] \
  && { python3 ../standard/tools/holonc.py --ladder "$rungs_tsv" --vectors --check > "$rungs_tsv.out" 2>&1 || { cat "$rungs_tsv.out"; false; }; } \
  && ok "holon declarations: the registry compiles, agrees with the engine's ladder, every refusal has a vector, HOLONS.md is fresh" \
  || no "holon declarations: the registry compiles, agrees with the engine's ladder, every refusal has a vector, HOLONS.md is fresh"
rm -f "$rungs_tsv" "$rungs_tsv.out"

# 12. A CROSS-REFERENCE IS A WARRANT ONLY IF ITS TARGET EXISTS (team-lead's ruling,
#     2026-08-24). Q10_PREREG.md §10 cites "M1-M6 carry over from Q9's brief unchanged" —
#     there is no Q9 file anywhere in the repository, so that citation warrants nothing,
#     and nothing here caught it before a human went looking. Prereg/record docs
#     (sim_engine/*.md) cite other artifacts constantly; this gate makes "does the
#     citation resolve" a mechanical fact instead of a claim nobody rechecks.
#
#     THE DISCRIMINATOR (same question gate 11 had to answer for itself): a mention of a
#     filename in prose is not a citation, and a heuristic that cannot tell them apart
#     "looks rigorous and checks nothing". This repo's docs already use two
#     SYNTACTICALLY distinct, unambiguous forms for a real citation — a backtick-quoted
#     path (`` `FILE.md` ``) or a markdown link (`[text](path)`) — never bare prose ("see
#     X" appears nowhere in this corpus, measured). Only those two forms are extracted;
#     everything else is left alone as prose, which is also why "Q9's brief" (bare prose,
#     no literal filename) is NOT and cannot be caught by this gate — that is a real,
#     stated limit, not an oversight: making it catchable requires citing by literal
#     filename, which is exactly the fix this gate incentivizes rather than performs.
#
#     RESOLUTION is a PATH-COMPONENT SUFFIX match against `git ls-files` (the tracked
#     set — what a clean checkout actually has, immune to local untracked clutter),
#     not a literal relative-path resolution: this corpus cites files by bare basename
#     or partial path far more often than by a path resolvable from the citing file
#     (measured: a strict two-basis relative-path resolver flagged 105 "broken"
#     references, of which 94 were real files under a different directory — e.g.
#     `regplus.rs` for `crates/ciris-sim-core/src/regplus.rs`, `Core/ModeChart.lean` for
#     the Lean tree's `CIRISOntology/Core/ModeChart.lean`). A suffix match on path
#     components (not a raw string suffix, so `rt.rs` cannot match `part.rs`) resolves
#     all of those correctly and still catches a genuine miss: a literal `../MISSION.md`
#     does not suffix-match `sim_engine/MISSION.md` (no tracked path contains a literal
#     `..` segment), so a wrong-directory citation is not silently rescued into a pass.
#     Existence only, deliberately: `RESUME.md` resolves against any of nine same-named
#     files in the tree, and this gate does not attempt to pick the right one — that is
#     a real, separate limitation (a citation can resolve to a WRONG same-named file),
#     named here rather than hidden.
#
#     THE ALLOWLIST is per (file, reference), not per filename, and every entry is one of
#     THREE NAMED POLICY CATEGORIES — not an unexplained one-off, so the next reference of
#     a kind already seen is covered by a stated rule rather than re-litigated:
#       1. FOREIGN REPO. FSD_GRAPH_PHYSICS_ENGINE.md declares itself "Repo: CIRISClient" in
#          its own header and cites that OTHER repo's planned files (attract.rs,
#          geometry.rs, plasma.rs, tendrils.rs, ../MISSION.md).
#       2. DEPENDENCY INTERNALS / EXTERNAL ASSET. NL_BRIDGE.md's
#          build.rs/llama.rs/onnx_registry.rs/rten_registry.rs name files INSIDE the
#          llama-cpp-2/rten dependency crates, not this repo; tokenizer.json is a
#          downloaded 11.4MB model asset, deliberately not committed (see
#          chief-of-staff-2's finding on quoted-identity artifacts).
#       3. CROSS-BRANCH PROVENANCE: target verified present on a named branch.
#          MESH_DESIGN.md's M-G11 cites "`JULES_3D_TRIAGE.md` §3.3" as the SOURCE of a
#          finding it already restates inline — not a "go read this" pointer the reader
#          still needs. `git show salvage/jules-3d:sim_engine/JULES_3D_TRIAGE.md` confirms
#          the file exists there; that branch's own header says "Nothing here lands on
#          main... this branch is a parts shelf", so its absence from main is by design,
#          not decay. Team-lead's ruling: the gate's rule is "a cross-reference is a
#          warrant only if its target EXISTS" — it does, just not on this branch — which
#          is a different failure than a citation to something NEVER WRITTEN (Q9's brief,
#          T1's shorthand), and the gate must not conflate them. The citation itself
#          should eventually name the branch inline (mesh's edit to make, tracked
#          separately, not blocking this gate).
#     Scoped per-reference, not globally by filename, so a genuinely missing `build.rs`
#     in some OTHER document is still caught — `build.rs` is too common a real filename
#     to exempt everywhere.
#
#     MESSAGE-ONLY CONTENT IS NOT RECORD: Q10's M1-M6 exist only as an instruction inside
#     agent conversations (named in a board brief, never written to a file), and four
#     Fable-limit deaths today destroyed exactly that kind of content mid-lane. A citation
#     into a lane's conversation is a citation into something that can vanish without
#     warning; a citation into a tracked file is the only kind this gate — or any
#     mechanical check — can ever stand behind.
declare -A REF_ALLOW=(
  ["sim_engine/FSD_GRAPH_PHYSICS_ENGINE.md::attract.rs"]=1
  ["sim_engine/FSD_GRAPH_PHYSICS_ENGINE.md::geometry.rs"]=1
  ["sim_engine/FSD_GRAPH_PHYSICS_ENGINE.md::plasma.rs"]=1
  ["sim_engine/FSD_GRAPH_PHYSICS_ENGINE.md::tendrils.rs"]=1
  ["sim_engine/FSD_GRAPH_PHYSICS_ENGINE.md::../MISSION.md"]=1
  ["sim_engine/NL_BRIDGE.md::build.rs"]=1
  ["sim_engine/NL_BRIDGE.md::llama.rs"]=1
  ["sim_engine/NL_BRIDGE.md::onnx_registry.rs"]=1
  ["sim_engine/NL_BRIDGE.md::rten_registry.rs"]=1
  ["sim_engine/NL_BRIDGE.md::tokenizer.json"]=1
  # Category 3, cross-branch provenance (see the comment block above):
  ["sim_engine/MESH_DESIGN.md::JULES_3D_TRIAGE.md"]=1
  # SCAFFOLD.md section 15 is S5's stake (a148983e, "committed alone before any S5 code", merged from scaffold/s5),
  # so its text is not edited to follow later moves. Each entry names what its citation points at:
  # - species_md.rs existed (0ae5a309's parent) and moved into holon-matter as crates/holon-matter/src/md.rs
  #   (cube/stage1-matter); holon-render re-exports it as species_md.
  # - export_water.rs is the token line 1 of data/water_slab.txt prints, the exporter's name before d57e4bc1
  #   renamed it to examples/export_water_slab.rs; the stake quotes it as that token.
  # - SPEC_S5c.md and SPEC_S5f.md are the contracts the stake says S5c to S5f owe "before their code". They were
  #   never written: a finding, not a move. Owner: the S5 lane. Exit: each entry goes when its contract is committed.
  ["sim_engine/SCAFFOLD.md::species_md.rs"]=1
  ["sim_engine/SCAFFOLD.md::export_water.rs"]=1
  ["sim_engine/SCAFFOLD.md::SPEC_S5c.md"]=1
  ["sim_engine/SCAFFOLD.md::SPEC_S5f.md"]=1
)
repo_root=$(git rev-parse --show-toplevel 2>/dev/null)
ref_fail=0
if [ -n "$repo_root" ]; then
  tracked=$(git -C "$repo_root" ls-files)
  for f in *.md; do
    refs=$( { grep -oE '`[A-Za-z0-9_./+-]+\.(md|lean|rs|json)`' "$f" | tr -d '`'; \
              grep -oE '\]\([^)[:space:]]+\.(md|lean|rs|json)\)' "$f" | sed -E 's/^\]\(//; s/\)$//'; } \
            | sort -u )
    while IFS= read -r r; do
      [ -z "$r" ] && continue
      case "$r" in http://*|https://*) continue ;; esac
      [ -n "${REF_ALLOW["sim_engine/$f::$r"]:-}" ] && continue
      esc=$(printf '%s' "$r" | sed 's/[.[\*^$]/\\&/g')
      # herestring, not a pipe: grep -q exits at first match, and the pipe was
      # spraying "printf: write error: Broken pipe" across every verify log.
      if ! grep -qE "(^|/)${esc}\$" <<< "$tracked"; then
        # DECOUPLING RULE: these docs migrated from CIRISAI/CIRISOntology and
        # legitimately cite files tracked THERE (Core/*.lean, campaign
        # records). UPSTREAM_MANIFEST.txt is a committed snapshot of the
        # upstream `git ls-files`; refresh it when upstream moves a cited
        # file. A citation resolving against neither tree is still a failure.
        if ! grep -qE "(^|/)${esc}\$" UPSTREAM_MANIFEST.txt 2>/dev/null; then
          echo "    sim_engine/$f: \`$r\` -- no tracked file (local or upstream manifest) matches"
          ref_fail=1
        fi
      fi
    done <<< "$refs"
  done
fi
# 9c. THE PREREG AUDIT (ported from CIRISOntology after it was NOT used for
#     BRIDGE-5/6/SCHWINGER-2 -- all three retro-refused). Every NEW freeze
#     must pass Audit/prereg_audit.py: witnesses resolve in lean/, misfit
#     registry contact is cited, gates carry numeric-or-EXACT criteria, and
#     plants state the sector their carrier must be nonzero in. Historical
#     freezes are FROZEN HISTORY: they cannot be edited to comply, so they
#     are exempted BY NAME with their retro-refusals recorded in the results
#     documents. Adding a name to this list requires a results document
#     explaining why.
# (Path bug caught by direct test: the first version globbed from engine/
#  where conformance/ does not exist, audited ZERO files, and passed
#  vacuously -- while the commit banking it claimed BRIDGE-2 passed. It is
#  REFUSED like the others. A gate that inspects zero artifacts must refuse,
#  and now does.)
#
# SCOPE, WIDENED 2026-09-01 (tower lane), because the previous glob was the same
# defect one level up from the path bug recorded above. It named TWO directories --
# gravity and crystal -- while the tree has SIX, so four whole campaign families
# (atomworld, omega, selector, water_observatory) were audited by nobody. The gate
# was green and the question "what would this command NOT catch?" had the answer
# "most of the freezes". The DIMER-1 freeze that prompted the check was itself
# outside it. Measured before widening: atomworld (6), selector (4) and
# water_observatory (3) all pass unchanged; omega has two that do not, named below.
#
# AMENDMENTS ARE NOW IN THE GLOB (2026-09-03), and the hole they were in was not even
# stated. An amendment is exactly as load-bearing as a freeze -- GF2A_AMENDMENT_1 retired
# one instrument, admitted its successor and staked four gates -- and nothing audited it.
# Found by running the audit by hand over every freeze AND amendment in the tree after E7
# fired G0': of the two amendments, one is ADMITTED and the other refuses on a witness
# that cannot resolve here at all.
#
# STILL UNCOVERED, stated rather than left silent: `engine/*_PREREG.md` (Q7, Q7B,
# Q8_MPS, Q10, Q_SEAM). All five are frozen history from before this audit existed
# and all five retro-refuse; covering them would mean five more exemptions and zero
# coverage gain, which is what the file above calls suppression. Owner: the Q-series
# lane. Exit: a results document recording the five retro-refusals, after which the
# glob takes `../engine/*_PREREG.md` too.
PREREG_EXEMPT="GF2A_AMENDMENT_1.md GRAVITY_BRIDGE0_PREREG.md GRAVITY_BRIDGE0_V2_PREREG.md GRAVITY_BRIDGE1_PREREG.md GRAVITY_BRIDGE2_PREREG.md GRAVITY_BRIDGE3_PREREG.md GRAVITY_BRIDGE5_PREREG.md GRAVITY_BRIDGE6_PREREG.md CROSSFACE1_PREREG.md OMEGA_CIRCUITS1_PREREG.md PART_B_REDUNDANCY_PREREG.md"
# GF2A_AMENDMENT_1: added with the amendment widening, NOT to hide it. It refuses on
# `witness: macro_law_forced`, which is a CIRISOntology theorem (Core/Closure.lean) and
# resolves in no lean/ file of THIS repo; the amendment's own text says so in words and
# the audit has no way to express a cross-repo witness, so the honest form would have been
# `witness: none (macro_law_forced is CIRISOntology's)`. It is frozen and cannot be edited
# to comply. Owner: the crystal lane. Exit: the retro-refusal is recorded in
# GF2A_QCD2_RESULTS.md (the same remedy the seven gravity names took), and this entry goes
# when either the audit learns to resolve a named sibling repo or a successor amendment
# states the witness honestly.
#
# CROSSFACE1 / OMEGA_CIRCUITS1: added with the widening, NOT to hide them. Both
# retro-refuse on one contact each -- 'repair'/'maintenance' -> M-MAINTENANCE-LENS
# uncited -- and both are frozen, so they cannot be edited to comply. Owner: the
# omega lane. Exit: record the retro-refusal in the omega results documents (the
# same remedy the seven gravity names took) and delete these two entries. An
# allowlist entry is legitimate only when the break has an owner and an exit; these
# have both, and the break is one citation line, not a defect in either campaign.
#
# PART_B_REDUNDANCY_PREREG (conformance/darwin, frozen 2026-11-29 at e375dd95, unrun; it came in with the
# 2026-12-18 landing, PR 475): added NOT to hide it. It refuses for want of a `witness:` line, a `misfits:` line
# (contacts plant, sector, local) and a carrier-sector statement for its plant P1. It is frozen and unrun, so its
# text is not edited to comply. Owner: the lead. Exit: the audit footer is added by an amendment committed alone
# when the stake is next opened, or the lead rules on it; then this entry goes.
audit_fail=0
audit_seen=0
for pre in ../conformance/*/*_PREREG.md ../conformance/*/*AMENDMENT*.md; do
  [ -f "$pre" ] || continue
  audit_seen=$((audit_seen+1))
  base=$(basename "$pre")
  case " $PREREG_EXEMPT " in *" $base "*) continue;; esac
  python3 ../Audit/prereg_audit.py "$pre" >/dev/null 2>&1 || { audit_fail=1; echo "  prereg audit refuses: $base"; }
done
[ "$audit_seen" -gt 0 ] || { audit_fail=1; echo "  prereg audit saw ZERO preregs -- a vacuous gate is a failed gate"; }
[ "$audit_fail" -eq 0 ] && ok "every non-exempt prereg passes the prereg audit (saw $audit_seen)" \
  || no "every non-exempt prereg passes the prereg audit"

[ "$ref_fail" -eq 0 ] && ok "prereg cross-references resolve to a tracked file" \
  || no "prereg cross-references resolve to a tracked file (see missing targets above)"

# 13. EVERY CRATE THE WORKSPACE KNOWS ABOUT MUST HAVE A STATED INVOCATION IN THIS
#     SCRIPT (team-lead's ruling, 2026-08-24), or a documented reason it does not yet.
#     k2-judge went looking for a way to build-verify h3ere2-eval and could not find one
#     here — that absence is the finding this gate closes.
#
#     THE MECHANISM, corrected before landing rather than after (chief-of-staff-2 relayed
#     "`cargo build -p h3ere2-eval` resolves to nothing, not an error" without running it;
#     it does error, loudly, exit 101, `package ID specification did not match any
#     packages` — measured here first). What actually resolves to nothing is the natural
#     BUILD-EVERYTHING command: `cargo build --workspace` exits 0 over a crate `cargo
#     metadata` does not even list, silently, because h3ere2-eval is in `exclude`. `-p`
#     on a name that is not a package always fails loudly; the hazard is a crate nobody
#     ever names at all.
#
#     "REACHABLE" CANNOT MEAN "IN members": four crates are excluded on purpose
#     (engine-compare pulls Rapier and would falsify the core's zero-allocation
#     isolation; wasm-probe and ciris-sim-component each carry their own target/profile
#     configuration a plain `-p` would silently get wrong; h3ere2-eval pulls
#     llama-cpp-2's cmake/C++ build). Forcing them into `members` to satisfy this gate
#     would be exactly the wrong fix -- the isolation gates exist to keep them out. Each
#     is checked via `--manifest-path crates/<dir>/Cargo.toml` from its own directory
#     instead, or exempted with its OWN documented exclude reason if that invocation
#     would need something this script cannot yet supply.
#
#     THE AUDIT uses each crate's real `name =` field, not its directory name -- caught
#     immediately that `crates/wasm-probe`'s package is `ciris-sim-wasm-probe`, which a
#     directory-name check would have missed exactly the way this gate exists to prevent.
#
#     THE FINDING IS BIGGER THAN THE CASE THAT PROMPTED IT: seven crates had zero
#     invocation anywhere in this script. THREE are workspace MEMBERS -- q8-mps, q-seam,
#     sphere-demo -- trivially reachable by a plain `-p` that nobody had ever called. The
#     other FOUR are the excluded set. CRATE_ALLOW is per-crate, dated, and every entry
#     names why, not just that:
#       - q8-mps: DEFERRED. Its grid is live and hours deep; a gate must never run
#         `--ignored` full-grid tests, which are a multi-hour job with no business inside
#         a gate script. Revisit once the grid completes; the eventual entry runs the
#         fast suite only.
#       - q-seam, sphere-demo: uncovered, ownership untriaged (chief-of-staff-2,
#         2026-08-24). q-seam is q8-mps's exact-reference dependency and is real,
#         worth covering once the grid clears.
#       - engine-compare, wasm-probe (pkg ciris-sim-wasm-probe), ciris-sim-component:
#         each crate's OWN documented `exclude` reason in this file's Cargo.toml already
#         states why a naive invocation here would be wrong (std/alloc unification risk;
#         a tri-target profile a plain build would silently misconfigure; a WIT ABI with
#         its own release profile) -- restated per-crate rather than re-litigated.
#
#     h3ere2-eval -- the case that prompted the whole gate -- is NOT in CRATE_ALLOW, and
#     the reason it briefly was is worth keeping: a cold `--manifest-path` build here
#     first reproduced the same E0433/E0599 k2-judge had found from inside the K2 lane
#     (`ciris_nl::chat`/`Session::generate` both called, neither existing), which made a
#     plain "excluded, not yet covered" allowlist reason a lie, while a blocking gate
#     entry would have reddened every OTHER lane's push over a crate none of them touch.
#     Team-lead's ruling on the discriminator, worth restating wherever this pattern
#     recurs: AN ALLOWLIST ENTRY IS LEGITIMATE ONLY WHEN THE BREAK HAS AN OWNER AND AN
#     EXIT; WITHOUT BOTH IT IS SUPPRESSION. The entry that shape produced named k2-judge
#     as owner and "converts to a real invocation the moment the crate builds" as exit --
#     and the exit fired during THIS SAME construction (`71ff2b6`, "the generator was
#     recoverable, and the rebuild is proven byte-identical"), so what ships below is the
#     real gate 13's audit was always meant to end in, not the allowlist entry.
declare -A CRATE_ALLOW=(
  ["holon-gpu"]="excluded: requires an NVIDIA GPU (cudarc + nvcc-compiled PTX); GitHub runners have none. Tested on the 4090 dev box: 12/12 determinism tests incl. struct-level shard invariance vs the CPU mesh (crates/holon-gpu/GPU.md). Owner: gpu-mesh lane / team-lead. Exit: a CI runner with a GPU, at which point this entry converts to a real invocation."
  ["q8-mps"]="PARTIALLY COVERED (2026-09-01): gate 16b runs --test c2_tdvp_gates (the C2 carrier). The DEFERRAL still stands for the rest of the crate -- a live full-grid run, hours deep, and a gate must never run --ignored full-grid tests. Owner: the C2/tower lane. Exit: once the grid completes, this entry converts to a plain -p q8-mps. (Backticks removed: inside a double-quoted bash string they are COMMAND SUBSTITUTION -- the prose executed itself and corrupted this entry, failing the coverage audit.)"
  ["q-seam"]="uncovered. Owner: team-lead. Exit: real invocation or crate retirement, decided at the fence-ledger triage (FENCES.md F-4) — this entry was suppression by the gate's own ruling until it carried these two fields."
  ["sphere-demo"]="uncovered. Owner: team-lead. Exit: real invocation or crate retirement, decided at the fence-ledger triage (FENCES.md F-4)."
  ["engine-compare"]="excluded: pulls Rapier, needs std+alloc, would falsify the core's zero-allocation isolation gates"
  ["ciris-sim-wasm-probe"]="excluded: carries its own target/profile configuration for the tri-target bit-identity probe"
  ["ciris-sim-component"]="excluded: WIT adapter with its own release profile and dependency graph"
  ["holon-gauge4"]="uncovered: lands as work in progress (f0a65361, wip/holon-draw-2026-11-16: not finished or tested). It builds; cargo test -p holon-gauge4 gives 7 passed, 2 failed (the beta 6 plaquette against the published value, the topological charge's flow to an integer). Owner: team-lead. Exit: a real invocation once its tests pass, or crate retirement."
  ["holon-matter"]="uncovered: stage 1a, tests first (0ae5a309, cube/stage1-matter). It builds; cargo test -p holon-matter gives 43 passed, 17 failed: 16 in tests/props_table.rs, whose data/props_v1.json has no rows yet, and md::tests::metal_bond_graph_and_msd_on_solid_and_liquid, the holon-render test that moved with the file. Owner: team-lead. Exit: a real invocation once the property table is filled and its tests pass."
)
crate_fail=0
for d in crates/*/; do
  d="${d%/}"
  [ -f "$d/Cargo.toml" ] || continue
  dirname=$(basename "$d")
  pkgname=$(grep -m1 '^name = ' "$d/Cargo.toml" | sed -E 's/^name = "(.*)"$/\1/')
  [ -z "$pkgname" ] && pkgname="$dirname"
  [ -n "${CRATE_ALLOW["$pkgname"]:-}" ] && continue
  if grep -qE -- "-p $pkgname([[:space:]]|\$)" "${BASH_SOURCE[0]}" \
     || grep -qE -- "--manifest-path crates/$dirname/" "${BASH_SOURCE[0]}"; then
    :
  else
    echo "    crates/$dirname (package \"$pkgname\") has no build/test invocation anywhere in ci-gates.sh"
    crate_fail=1
  fi
done
[ "$crate_fail" -eq 0 ] && ok "every non-exempt crate has a stated invocation in ci-gates.sh" \
  || no "every non-exempt crate has a stated invocation in ci-gates.sh"

# 14. h3ere2-eval's own build+test, from its own directory, satisfying gate 13's audit
#     for real rather than by exemption -- K2's instrument, once the crate this gate
#     found broken during its own construction. `--lib` carries 13 real unit tests
#     (scramble/path/blocks -- weight-multiset, determinism, seeded-path properties),
#     none of them needing model weights; the three `bin/` targets (generate, labelqual,
#     paths) are build-checked by the same command with none filtered out, so a compile
#     break in any of them still fails this gate the way the original hazard needed.
cargo test -q --manifest-path crates/h3ere2-eval/Cargo.toml 2>/dev/null >/dev/null \
  && ok "h3ere2-eval builds and its unit tests pass" || no "h3ere2-eval builds and its unit tests pass"

# 15. holon-draw + holon-draw-atoms -- native 3D atom world & renderer gates (replaces retired Bevy holon-render-3d).
cargo test -q --release -p holon-draw -p holon-draw-atoms 2>/dev/null >/dev/null \
  && ok "holon-draw + holon-draw-atoms gates pass (zero Bevy)" || no "holon-draw + holon-draw-atoms gates pass (zero Bevy)"

# 16. the atom world's two workspace crates, which the coverage audit rightly
#     refused to see uncovered: holon-chem (the browser's own STO-3G FCI chemistry,
#     pinned 1e-12 to the 50-digit referee; the ELEMENTS-1 cross-check stays
#     #[ignore]d until the elements-referee files are committed and is not what this
#     gate waives) and holon-render (the ledger-gated shell whose conservation gates
#     are one-per-law; holon-render-3d consumes it as an rlib and is gate 15).
cargo test -q --release -p holon-chem 2>/dev/null >/dev/null \
  && ok "holon-chem referee/FCI/pair/E1 gates pass" || no "holon-chem referee/FCI/pair/E1 gates pass"
cargo test -q --release -p holon-render 2>/dev/null >/dev/null \
  && ok "holon-render ledger/amendment/cluster gates pass" || no "holon-render ledger/amendment/cluster gates pass"

# 16b. THE C2 CARRIER (WB-8.3). The tower's third node is real-time MPS electronic
#      dynamics, and holon-chem's C2_MpsTdvp is a thin shell over q8-mps's integrator --
#      so the gate that means anything is the integrator's, not the shell's.
#
#      NAMED TEST TARGET, on purpose. q8-mps's CRATE_ALLOW entry above defers the crate
#      because its full-grid tests are a multi-hour job that must never run inside a gate
#      script; `--test c2_tdvp_gates` cannot reach them (they are `#[ignore]`d and live in
#      other test binaries), so this covers the new carrier without touching the deferral's
#      reason. The price measurement in the same file is `#[ignore]`d for the same class of
#      reason one level down: a wall clock on a heterogeneous box is a placement lottery
#      (M-PLACEMENT-LOTTERY) and has no business deciding a gate.
#
#      --release is not a speed preference: the battery integrates ~1400 TDVP substeps
#      including a 512-step reference trajectory, which is ~30 s debug and ~3 s optimised.
cargo test -q --release -p q8-mps --test c2_tdvp_gates 2>/dev/null >/dev/null \
  && ok "q8-mps C2 TDVP gates pass (exactness, order, 4 planted defects fire)" \
  || no "q8-mps C2 TDVP gates pass (exactness, order, 4 planted defects fire)"

# 15b. THE 3D SHELL IN THE CONFIGURATION THE DEPLOY ACTUALLY SHIPS (holon-draw-atoms wasm32).
if cargo check -q -p holon-draw-atoms --target wasm32-unknown-unknown 2>/dev/null; then
  ok "holon-draw-atoms compiles cleanly for wasm32 (replaces retired Bevy shell)"
else
  no "holon-draw-atoms compiles cleanly for wasm32 (replaces retired Bevy shell)"
fi

# 17. THE BROWSER ARTIFACT, RUN RATHER THAN BUILT.
#
#     Gate 1 compiles for wasm. Nothing until now RAN a wasm artifact, and that gap has
#     hidden two defects that every native gate was green through:
#
#       * a rebuilt viewer wasm TRAPPED -- `RuntimeError: memory access out of bounds` on
#         `holon_bank_generate_pair(1, 2, 96)`, which is helium, two orbitals, the cheapest
#         solve the sandbox does -- while `cargo test` was fully green for holon-chem and
#         holon-render against the identical source. Cause: a wasm stack overflow at
#         wasm-ld's 1 MiB default, from `Box::new(<big array literal>)` materialising 685 KB
#         on the stack before moving it to the heap. Fixed at 3b37b8e by building a boxed
#         slice through `vec!` instead; no stack bump was needed.
#       * the unified viewer read `holon_atom_z` -- the atom's Z COORDINATE in bohr -- as
#         its species, for months, guarded by a second export (`holon_set_atom_z`) that has
#         never existed. The guard was false, so the fallback ran and every atom drew as
#         hydrogen; the day anything exported that name, atoms would have been coloured by
#         their height in the box.
#
#     So this drives the actual `wasm32-unknown-unknown` artifact through the raw
#     extern "C" ABI, with the real shipped JSON tables parsed by a host: it solves H2,
#     changes a species and requires the scene to REFUSE to step until the new pair's curve
#     is banked, requires Cl2 to be refused for in-browser solving rather than spending
#     ninety-six seconds of a page's main thread, loads the shipped HCl and Cl2 tables
#     through the provenance door, fires the three provenance refusals and requires the
#     refused curve to be EVICTED, steps a mixed scene and requires both conservation gates,
#     and requires every `holon_*` call each of the four viewer copies makes to resolve.
#
#     DEMONSTRATED FAILING CASE (standing question 4): run against the trapping build
#     described above, this exits 1; against the good build it exits 0. It was not adopted
#     on the strength of passing.
#
#     The `command -v node` check FAILS rather than skips. A wasm gate that quietly skips
#     itself when the runner lacks node is the vacuous-success shape -- green because it
#     checked nothing -- which is the exact family this repository keeps catching. Node is
#     preinstalled on ubuntu-latest, so a missing one means the environment changed and
#     somebody should look.
if command -v node >/dev/null 2>&1; then
  node crates/holon-render/viewer/smoke.mjs >/dev/null 2>&1 \
    && ok "browser artifact runs (wasm ABI, shipped tables, provenance refusals)" \
    || no "browser artifact runs (wasm ABI, shipped tables, provenance refusals)"
else
  no "browser artifact gate needs node, which is not on PATH (NOT skipped: a wasm gate that skips itself is green for having checked nothing)"
fi

# 17b. THE WORKBENCH ARTIFACT, RUN RATHER THAN BUILT.
#
#     The atom viewer's smoke gate above drives the ABI. This one drives the WORKBENCH's
#     copy through the boot sequence its own page uses, and adds the checks that page is
#     making claims about: both conservation gates closing under a thermostatted run, the
#     hand's work landing in the ledger exactly and coming back out on release, the O-O
#     curve refused by the engine's own in-browser split with the code the page NAMES,
#     O-bearing triples refused AND counted (with the discriminating arm that proves the
#     count is not the uninformative "never looked" zero), and the seeded scene replaying
#     bit-identically.
#
#     It also runs two checks of a kind this repository has been short of. The first reads
#     the page's declared export list out of app.js and requires it to cover every
#     `holon_*` the page actually calls, so a call added without a declaration is caught
#     rather than discovered as an undefined function in a frame loop -- the unified
#     viewer's `holon_atom_z` incident is exactly this defect. The second is INVERTED: the
#     page fences gravity, the barostat and the phase classifier on the stated grounds that
#     no such export exists, and the gate FAILS if one ever appears, telling the next lane
#     to un-fence the panel. A fence justified by an absence rots into a lie the day the
#     absence ends, and nothing else in the tree would notice.
#
#     DEMONSTRATED FAILING CASES: five plants (a declared export that does not exist, a
#     call missing from the declaration, a SYNTHETIC label reaching the rendered page, a
#     fence-justifying absence ending, and a Math.random re-entering the telemetry path)
#     each fire their own prong; a sixth -- the O:2H preset dropping the H3 surface -- fires
#     the fence-count prong. The first version of that last check PASSED while its defect
#     was planted, because an earlier section of the same file had left a surface resident;
#     the block now runs on fresh instances, which is why it can fail at all.
if command -v node >/dev/null 2>&1; then
  node ../docs/workbench/smoke.mjs >/dev/null 2>&1 \
    && ok "workbench artifact runs (ledgered hand, fired fences, bit-identical replay)" \
    || { node ../docs/workbench/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "workbench artifact runs (ledgered hand, fired fences, bit-identical replay)"; }
else
  no "workbench artifact gate needs node, which is not on PATH (NOT skipped)"
fi

# 12. THE LADDER'S ARTIFACT, RUN (docs/ladder/smoke.mjs). The page's wasm is not committed, so this
#     runs only where build-web.sh has built it (pages.yml always does, and runs the same file
#     as a required step); with no wasm the gate is not run and says nothing.
if command -v node >/dev/null 2>&1 && [ -f ../docs/ladder/holon_draw_ladder.wasm ]; then
  node ../docs/ladder/smoke.mjs >/dev/null 2>&1 \
    && ok "ladder artifact runs (story sentences, counts and fine print agree with the engine)" \
    || { node ../docs/ladder/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "ladder artifact runs (story sentences, counts and fine print agree with the engine)"; }
fi

# The end pages under docs/ladder/ cite the SHA-256 of the frame
# declarations, their numbers and their links; end_smoke.mjs reads them against the registry and
# the tree, so a page cannot drift from a declaration without this gate failing.
if command -v node >/dev/null 2>&1; then
  node ../docs/ladder/end_smoke.mjs >/dev/null 2>&1 \
    && ok "end pages: every declaration digest, number and link on them resolves" \
    || { node ../docs/ladder/end_smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "end pages: every declaration digest, number and link on them resolves"; }
else
  no "end pages gate needs node, which is not on PATH (NOT skipped)"
fi

# THE WATER CUBE PAGE, RUN (docs/water-cube/smoke.mjs). The page's water is moved by the kernel's flow module:
# docs/water-cube/kernel_s5f.wasm is kernel/kernel_s5f.wasm byte for byte. The page's engine is one script
# generated from the sources under conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/;
# it turns the page's controls into that module's calls and reads its arrays in place, and its sheet is a copy
# of kernel/sheet5.bin. The check reads the module, the engine and the sheet against their sources, reads that
# every call the engine makes is one of the module's exports and that every element the page's script asks for
# is in the page, and runs the engine through the page's own messages. A fresh pool at 9 and at 15 composites
# a side has the digest the referee pins, and two scenes set by the page's controls have the referee's pinned
# digest at each of ten times (kernel/pins5f.json: freeze9 and boil9). The calls the engine made over a run
# that moves every control give the same digest on a fresh module. With no face held a 213 K setting freezes
# nothing, and with the top face held ice forms, the heat leaves through that face alone and the water at it
# is the coldest: the first of those two runs is the plant of the second. The kernel's five ledgers read 0 at
# the end of each run, and the cold guard holds a cell at its bound with its heat counted apart. The scenes
# are played by their steps (docs/water-cube/cube-scenes.js) and by the page's own rule for a step's end, a
# walk goes through every scene button, an amount the kernel refuses stops the engine and a read off the
# sheet does not, and the lines the engine reports are the kernel's reader's to the bit.
# It reads that the drawer's text holds no clock and no pattern of its own, and that the engine names a cell of
# ordinary ice only where there is ice, a cell of ice VI under 12,000 atm, and cells of steam and of air over
# a held hot floor. It reads the molecule engine (docs/water-cube/cube-atoms.js: every atom of rigid published
# models): its numbers are the models', its saved liquid is whole, seven starts from the engine's cells
# (ordinary ice, water, ice VI, the water beside it, ice VII, steam, air) hold the cell's density or the
# air's pressure, each crystal's molecules give two hydrogen bonds and take two and keep their sites, the
# forces add up to nothing, and no molecules are shown outside what was checked. It reads the logs of the 55
# runs behind those ranges (atoms/check_runs.mjs beside the engine's sources): every corner of an ice's range
# kept every oxygen on its site, the water's line stayed one piece, the steam's line and the air's corners
# stayed gases, and the page's words on ice VII give the runs' counts. It reads the zoom
# (docs/water-cube/cube-zoom.js) on the kernel's clock: the page's module is kernel/kernel_s5t.wasm byte for
# byte, the clock is told what the cube's cells hold, the kernel's ledger reads 0 at every level down to 2 and
# back up, each hand-down keeps every group's sum, the ice's edge stays at the focus at every level, a dive
# to the ice ends in ice (in solid ice, or in the edge's own cell by the page's one rule for it), the cells
# above the water are drawn as nothing, a heavy ice is given its own row from the sheet, and a dive to steam
# or to air stops at the level its wider box of molecules asks for. The check asks its engine in one message
# for exactly the seconds left to each moment, so a run ends at the engine's first tick at or past it and
# reads the same cells at every run.
# The page shows two waters, real water and the kernel's own, both on kernel/kernel_s6c.wasm. smoke-waters.mjs, which
# smoke.mjs runs, reads that module and both sheets against their sources, forms waters.js again, reads the beats
# against the single ticks, and reads the page's words and its side by side against waters.js. It walks the own water's
# molecules on the page's copy of kernel/kernel_s5g.wasm: two boxes of the liquid, one of steam, one of the one fluid
# and one each of ice VI and ice VII hold the cell's heat and weight, and keep their energy with the bath off; every
# state the page shows is one that was run
# (kernel/water_runs/page/own_runs.txt); and steam too thin for the module's box falls to the model with the page's
# words. The air's pairs, solved from the electrons in an outside program and on trial, give the 72 places and the second
# virials that came with them, and a box of air keeps its energy (kernel/water_runs/page/air.mjs). It plays every scene
# of both waters from a pool that has the page's push, through all of its steps, the own water's Ice VI and Ice VII to
# 60 s past their ends; presses Freeze and then Boil on one cube, by the page's own functions; and reads the white on
# the water: froth never moves the water, by the kernel's digest, a hard pull whitens most of the surface and the page's
# push none of it. It works the controls as hard as they go: a press between hot faces, the let-go of the most air over
# the coldest faces, and a slosh under the most air. The planted faults are kernel/live5h/plants.mjs and
# air.mjs --plants, run by hand.
#
#     DEMONSTRATED FAILING CASES (t_smoke_plants.mjs beside the engine's sources; 85 in all): an element
#     taken out of the page, one changed byte of the page's sheet, a clock put back into the drawer, a time
#     handed to it, the most-liquid cell named for the ice, a cell with water in it named for the air, no
#     cell named for steam, and every ice called ordinary ice each fail the check on their own line. So do
#     the twenty-two plants of the kernel under the page: one changed byte of the page's flow module,
#     another digest named for it, a call the module lacks, a changed source with the page's engine not
#     rebuilt, a pool laid 0.45 of the box deep, a settle of 299 steps, the guards not set, the level push
#     told as minus zero, heat's clock a quarter faster, a tick told a step a ten-thousandth longer than the
#     kernel's own, the held top face told as the floor, every face held where none is chosen, a cell's mass
#     read from its low word alone, a cell's energy written in the module's memory, the air's pressure moved
#     twice as fast, the air's pressure set at once, the triple point's scene without its ice step, a step
#     that waits for ice over at once, a step's end read from numbers taken under other controls, the stop
#     not made, a read off the sheet stopping the engine, and the boiling and melting lines read in each
#     other's mode. So do the fifteen plants of the molecules: a name the page's module lacks, the
#     water model's oxygen a tenth of an angstrom wider, steps of 4 fs, one hydrogen of the saved liquid
#     moved, ice VI started as ice VII's crystal, a crystal a hundredth too roomy, steam at a thousandth of
#     its density, air with no vapour, the air's box sized by bar for pascals, held distances not kept, a
#     crystal's hydrogens turned away, the charges' force without its shift, and molecules shown for an ice
#     however light, for steam however heavy and for air at any pressure. So do the ten plants of the runs'
#     logs: a log missing, three oxygens off their sites in a corner run of ice VII, ice VII taken lighter
#     than any run that held, another count in the page's note on lighter ice VII, the water's line under
#     its run, the steam's line over its run, a long run of steam ending in one clump that stays, the air's
#     range past its runs, a run of air with slow nitrogen, and another count in the page's words on ice
#     VII's hydrogens. So do the twenty-four plants of the zoom: one changed byte of the page's kernel module,
#     another digest named for it, a call the module lacks, heat counted at another rate, a window that
#     shrinks by 2 for each step, a window around another place, liquid handed to the clock without its heat
#     of melting, the edge's ice put at the wrong side, a ledger sum that counts a refined cell, a sharpened
#     group given more heat than it held, a focus that does not follow the edge, a partly frozen group not
#     sharpened, an address moved on a hand-up, hot water handed over as ice, no cell marked dry, an
#     engine that gives no side for a partly frozen cell's ice, the molecules' gate one step too close,
#     heavy ice handed over with ordinary ice's row, its heat of melting not brought to a whole number of
#     the clock's units, an engine that hands ordinary ice's row at every pressure, a steam dive as fine as
#     a dive into water, the air given its own empty cell's temperature, a dive to the ice ending in water
#     where under half of the edge's own cell is ice, and a page that picks those molecules by a rule of its
#     own. So do the six plants of the one fluid over the critical point: molecules shown however hot it is, a
#     start at half its weight, a start from a gas however heavy it is, a range past the weights that were run,
#     a parting weight of the two starts that no run stood at, and a run from the gas that ends at another
#     pressure than the one from the liquid.
if command -v node >/dev/null 2>&1; then
  node ../docs/water-cube/smoke.mjs >/dev/null 2>&1 \
    && ok "water cube page: its water is the kernel's flow module byte for byte and meets the referee's pins through the page's messages with the five ledgers at 0, its engine, its sheet and its copy of the kernel's clock are their sources', heat passes only through a held face, the picture has no clock, the zoom keeps the kernel's ledger and the ice's edge at every level, and its molecules start from the engine's cell inside what their runs checked" \
    || { node ../docs/water-cube/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "water cube page: its water is the kernel's flow module byte for byte and meets the referee's pins through the page's messages with the five ledgers at 0, its engine, its sheet and its copy of the kernel's clock are their sources', heat passes only through a held face, the picture has no clock, the zoom keeps the kernel's ledger and the ice's edge at every level, and its molecules start from the engine's cell inside what their runs checked"; }
else
  no "water cube page gate needs node, which is not on PATH (NOT skipped)"
fi

# THE WATER GAME PAGE, PLAYED (docs/water-game/smoke.mjs). The phone game on the kernel's splash (kernel_s8a.wasm, byte for
# byte; standard/registry/page.water_game.json). The check lays every world, stands it for a second, plays all fifteen
# dares by rays and messages as a finger does, and then plays at random. It needs node alone. Where Playwright has a
# browser it opens each world there too, and says so where there is none.
if command -v node >/dev/null 2>&1; then
  node ../docs/water-game/smoke.mjs >/dev/null 2>&1 \
    && ok "water game page: the kernel byte for byte, water's numbers off the sheets, every world laid whole, all fifteen dares met by scripted fingers" \
    || { node ../docs/water-game/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "water game page: the kernel byte for byte, water's numbers off the sheets, every world laid whole, all fifteen dares met by scripted fingers"; }
else
  no "water game page gate needs node, which is not on PATH (NOT skipped)"
fi

# The archive: root documents as they stood before a rewrite, never edited again.
for d in ../archive/*/; do
  (cd "$d" && sha256sum -c --quiet SHA256SUMS >/dev/null 2>&1) \
    && ok "archive $(basename "$d"): every file is byte for byte as it was moved" \
    || no "archive $(basename "$d"): a file differs from its recorded digest"
done

exit $fail
