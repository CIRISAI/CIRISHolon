# kernel-process-style: how a kernel tier and a campaign are made

Repository `/home/user/cirisai/cirisholon` at `0aa4577b` (2026-12-20, `main` = `origin/main`); worktree `.claude/worktrees/water-cube-relational-kernel` at the same commit, clean. Paths are root-relative. No repository file changed. Checks: Node v22.23.5, wasm-tools 1.264.0, no cargo.

## 1. A CAMPAIGN, STEP BY STEP

Two texts, both last changed 2026-12-19: `CLAUDE.md:167-178` and `PROCESS.md` (§3 `:29`, §4 `:58`, §5 `:80`). They differ at the freeze. CLAUDE.md:171: "One adversarial review of the stake by a fresh agent, fixes applied in one pass, then freeze." PROCESS §4 (`:62-67`) and rule 1: three reviews, "at least one on a different model"; a mend; an independent read of the mend on a different model; the audit; a freeze commit.

Checklist (bare `:n` = `CLAUDE.md` line):

0. Read the spine (`:169`): `lean/CIRISHolon/StraightLine.lean` steps 1 to 12, `Forced.lean`, `Locks.lean`, `Drive.lean`. The stake "reads the object the spine names (the closed group of three colours, never the lone word)".
1. Write the stake; "commit it alone, before any code" (`:170`).
2. Review by a fresh agent that changes nothing: `<X>_REVIEW.md`, or `<x>_prefreeze/REVIEW.md` + `REVIEW_RESPONSE.md`. "The reviewer's numerical checks stay off the staked parameter point."
3. Audit: `python3 Audit/prereg_audit.py STAKE.md` → `ADMITTED <file>`; `REFUSED` exits 1.
4. Freeze commit: only the FROZEN mark, `status:`, `frozen at:` change. "Its message says what the readers found and that no rule, answer, bar, gate or plant changed." (`study/proposal/CHECKLIST.md:44`)
5. Instrument (`:172`): "every campaign names its kernel tier, hand-written WebAssembly, native on the GPU and bit for bit with the referee. Rust is the referee, not the instrument. No Python campaign scripts in the repository; Node `.mjs` and bash are fine for hosts and harnesses."
6. Plants, gates, reads (`:173-174`): unplanted control first; each plant turns its named gate red by an error, never a timeout; "a red gate means no staked read is taken".
7. A fault (`:173`): "fixed by a ruling or an amendment, committed alone before the rerun, saying what was already seen. Tolerances are derived, never widened by hand." A changed criterion goes to the lead.
8. Results (`:175`): `<X>_RESULTS.md`; finding and numbers first; "every branch that fired, met or not".
9. Run again (`:176`): "A read on a certified kernel is a replay."

A stake contains:

- Header: `FROZEN <date>`; campaign number; GANTT task ID ("Every stake names the task or part it serves by ID in its header"); the tier, as a `**Kernel tier.**` paragraph (`conformance/unify/HAND9_STAKE.md:103`) or a `**Kernel tier:**` line with the module and its `sha256=` (`conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md:6`).
- "carrier, views, gates, plants, kills, branches, the bar". "Thresholds sit on table cell edges; exactly one branch fires per line." Branches lead with `NOT-READ` (HAND9: `NOT-READ`, `TWO`, `LIGHT-FASTER`, `ONE-SPEED`, `LIGHT-SLOWER`; bar `b = 2e-5`).
- `HAND9_STAKE.md` sections: "0. The spine and the record, read first"; "Forecast (counts zero)"; "Seen when this was written" with "Not seen:"; the regime beside every number.
- `witness:` line: `CIRISHolon.<File>.<name>`, found as `theorem|lemma|def|abbrev|structure` in `lean/CIRISHolon/**/*.lean`, or `none`.
- `misfits:` line: ids from `conformance/gravity/MISFITS.md` (110 ids); a keyword without its id is refused ("plant"→M-PLANT-OBS, "sector"→M-PLANT-SECTOR, "lattice"→M-VOLUME-SCALE, "gpu"→M-DEVICE-CLASS, "read alone"→M-SPINE-UNREAD).
- Every gate row (`- **G`, `R`, `B`, `S`) has a digit or `EXACT`; with "plant" in the text, "nonzero in" or "sector the plant acts on" appears.
- PROCESS form adds a fenced stake block (`task`, `experiment`, `status`, `frozen_at`, `rule.NAME.quantity`, `.answers`, `.expected`, `.chance`, `runs`, `rerun`; `conformance/unify/A5_OMITTED_BOUND_STAKE.md:26`) and three relational rows: one thing or the set; which reader, kept or fresh; the joint measured or not.

Record names in `conformance/<area>/` (count at HEAD): `_STAKE.md` 156, `_PREREG.md` 135, `_AMEND<k>.md` 165, `_RULING<k>.md` 15, `_RESULTS.md` 265.

## 2. A KERNEL TIER, CONCRETELY

Tier LADDER (prefix `ld_`); files in `engine/kernel/`:

- `SPEC_LADDER.md`: the contract. "FROZEN 2026-12-13 after one adversarial review ... It is committed alone, before any fragment, referee line or pin exists. Names, offsets and operation order are binding: the gates compare bits." Sections: purpose; Lean names; 1 regime; 2 memory; 3-6 laws, OUT, marks; 7 exports (25); 8 gates; 9 plants; 10 what the tier states.
- `SPEC_LADDER_REVIEW.md`: draft `a5aa7ffa`; 3 blockers, 9 faults, 8 notes, each answered.
- `SPEC_LADDER_AMEND1.md`: how two sentences are read; committed alone after the pins; "nothing was changed to meet it".
- `src_ladder/NN_name.wat`: fragments joined in name order (`00_memory`, `10_style`, `20_walk`, `30_meet`, `35_encounter`, `40_totals`, `50_marks`); module fields only.
- `build_ladder.sh [fragment_dir] [out.wasm]`: `wasm-tools parse`, then `wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types`; prints `size_bytes=`, `imports=`, `sha256=`; output `kernel_ladder.wasm`, `(memory 4 4)`.
- `pins_ladder.sha256`: `ce13b5fc91cfc488824d8ee724fa3a842bc89bbf17261afefa1cda0a2fdc7d5a pins_ladder.json`; the pins (43,404,554 bytes, 128 scripts, 3,002 calls) are git-ignored.
- `gate_ladder.mjs [kernel_ladder.wasm] [--pins FILE] [--l6c FILE] [--time]`: 12 gates; prints `<id>: GREEN|RED  <number>`; exit 0 only when all are green.
- `plants_ladder.mjs`: copies `src_ladder/` to `build/plants_ladder/<id>/`; one exact replacement that must match exactly once; rebuilds; the named gate must be RED; control first.
- `LADDER_RESULTS.md`: digest, gate numbers, "Ten of ten turn the gate they name red".

Conventions:

- Memory: no import, start, table or second memory (`SPEC.md` §1). Every region base is a global in `00_memory.wat`, "the one page map": `$HEADL` 0x0 (160 bytes), `$CELLS` 0x1000 (601×32), `$SCRATCH` 0x6000, `$PAIR` 0xAC00, `$FLASH` 0xB000, `$OUT` 0xC800, `$STYLE` 0xD000, `$PAINT` 0xD100, `$MARKS` 0x10000 (2048×52). An addition: "No existing base moves."
- Joining: "A new tier forks the latest certified lanes kernel onto pages of its own and joins the others later by digest" (CLAUDE.md:182). `LANDING_INVENTORY.md`: "Each takes the pages above the last joined tier"; a tier joined second rebases by an amendment committed alone (`SPEC_HAND1_AMEND1.md`, page 499 to 1785). COPIES, LADDER, H5 and WC are own digest-pinned modules.
- Pins: scripts from splitmix64 seed 1 (64 WALK, 64 MEET) run on the referee first; after every call the gate compares header, regions, `ld_digest`, `ld_out(k)` and totals bit for bit.
- `certified/` (`MANIFEST.md`, 21 `.wasm`, `SHA256SUMS`): "Each file is the byte copy of a kernel module that a certificate or a read on the record names"; the file name is the sha256.
- Ship rule: "A kernel tier ships only when it matches the referee and beats it on the staked benchmark." `KBENCH1_STAKE.md:46`, bar B1: "the kernel's median is at most half the Rust engine's" (run 2, kernel / Rust mean: 0.257, 0.254, 0.264). LADDER staked none: "a time, not a speed gate".

State at HEAD, measured:

- `kernel_ladder.wasm`: 14,699 bytes, sha256 `0bb99e4df80025860a5d20ae223fe1804576dd967f3baa24f102b94c2968762e`. `LADDER_RESULTS.md` names 8,656 bytes, `c6878c27c82901652af39cc918f7528295a2675658ade84c7c90f1fd2056cbe5`. Changed at `3713ad8c` (2026-12-15): scene 14, `35_encounter.wat`.
- `node gate_ladder.mjs`: 6 of 12 RED. G-L0: 42 exports against the contract's 25 (17 `ld_encounter_*`). G-L1, G-L3, G-L6d, G-L6e: no `pins_ladder.json`; G-L6c: no `build/ladder_l6c.txt`. GREEN: G-L2, G-L4, G-L5, G-L6, G-L6b, G-L7.
- `SPEC_LADDER_AMEND2.md`: ABSENT (`ls engine/kernel`).
- Relational family: `kernel_relational_simd.wasm` 10,870 bytes `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd` (two stakes cite `8407e6a7b13c5e2dd040acbcd103962c3f05f1f95abbb61147fb682b9083ec78`); `kernel_contact_simd.wasm` 13,807 bytes `a426bb25c184e72cb7ef8ba1d5461177dbea5c932bc476deb026c683f5ebb3f1`; `kernel_walkers_simd.wasm` 15,279 bytes `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583`; `kernel_collective_simd.wasm` 1,430 bytes `5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd`.
- Those five digests and both ladder digests in `certified/`: ABSENT (0 of 7 among 21 files).
- A SPEC, gate, plants, pins or RESULTS file for the family in `engine/kernel/`: ABSENT (`ls`, filtered on relational, contact, walkers, collective, rca). Present: `build_relational_simd.sh` (default 48 pages; `--contact` 160 pages; `--walkers`; `--collective`) and three `src_*_simd/` directories. Contracts and results: `conformance/unify/RCA_*` (`RCA_CONTACT_TIER.md`: "engineering acceptance tests").

## 3. WAT STYLE RULES

`engine/kernel/WAT_STYLE.md` (rules at `:14`, `:59`, `:79-133`); exemplars `src/10_walk.wat`, `src/a0_read1r.wat`.

- **H** header. Line 1 `<file>.wat -- tier <id>, <what it is in five words>`; fields WHAT IT IS; WHY IT EXISTS; LADDER AND STRAIGHT LINE; LEAN; SPEC; REFEREE; MEMORY IT OWNS; CALLS; CALLED BY; EXPORTS; CERTIFIED; THE CONTRACT A REVIEWER MUST NOT BREAK; CONSTANTS. Every field filled; `none` where none applies.
- **F** function comment. ``;; $name(p1, p2) -> type: what it computes, in the frame's words (SPEC <file> <section>, step <n>; referee `<Type::fn>`).`` Then parameters, `Result:`, `Reads:`, `Writes:`, `Must not break:`. A comment above each SPEC step and loop; capitals for the frame's acts (`THE TRAVEL.`, `THE READ.`, `THE TURN.`); a trailing `;;` on a store names the header field.
- **C1** a float that is not a short decimal is written by exact bits: `(f64.reinterpret_i64 (i64.const 0x...))` or a hex float. **C2** beside it, once: decimal, meaning, unit, source. **C3** a constant used in more than one function is a named immutable global.
- **A1** memory only through a named global plus `offset=`; no literal address. **A2** region bases in `00_memory.wat`. **A3** `offset=<field> (global.get $HEAD<tier>)` with a trailing comment.
- **N1** every function has a `$name`; names and exports carry the tier's prefix (`r1_`, `w3_`, `h1_`; LADDER `ld_`, COPIES `cp_`). **N2** names in the frame's words (`$step_fine`). **N3** a rename changes the module and is re-pinned.
- **K1** folded form: `(f64.add (f64.mul a b) (f64.mul c d))`. **K2** every `block` and `loop` labelled; branch by label, never depth. **K3** one loop shape per fragment: `(block $done (loop $again (br_if $done ...) ... (br $again)))`.
- **M1** "Core f64, f32, i32, i64 only. No fused multiply-add, no SIMD or relaxed SIMD, no bulk memory, no threads, no reference types, no imports." **M2** every sum states index range, direction, start value (`from +0.0`) and grouping; "`f64.mul` then `f64.add` are two instructions and stay two" (`SPEC.md` §2). **M3** old values held in locals; the comment says so. **M4** defaults written down: `f64.min`/`f64.max` propagate NaN, Rust's do not; a NaN on carried state is a gate failure.
- **G** a generated fragment starts `;; generated by <crate> <examples/file.rs> (<example>): ...`; never hand-edited.
- **D** a comment-only change is proved by an equal `sha256` of the built kernel (`docproof/strip.mjs`); no comment or blank line inside a span a plant matches (`docproof/plantcheck.mjs`).

SIMD precedent (M1 forbids SIMD):

- COPIES (`SPEC_COPIES.md` §1, frozen 2026-12-13): "core instructions and the baseline `simd128` instructions, each one named in G-C0's census and no other. There is no relaxed SIMD, no fused multiply-add, no bulk memory, no threads and no reference types." "Every lane is the scalar arithmetic ... the referee is written lane by lane in scalar `f64`." `build_copies.sh` validates `--features=-relaxed-simd,-bulk-memory,-threads,-reference-types`; G-C0 is red on any instruction outside the census; plant P-C0 writes one `f64x2.add` as `f64x2.relaxed_madd`.
- Relational SIMD family: no SPEC in `engine/kernel/`. `build_relational_simd.sh` uses the same feature string (`--walkers` keeps threads and expects 1 import, `(import "env" "memory" (memory 160 49152 shared))`), requires `f64x2.mul` and `f32x4.demote_f64x2_zero`, forbids `memory.copy|memory.fill|memory.init|data.drop|relaxed_|atomic.`. No instruction census.

## 4. THE REFEREE

- Crate `engine/crates/holon-kernel-ref/`; `src/lib.rs` declares one module per tier (`pub mod ladder;`, `copies`, `line`, `landscape`).
- `src/ladder.rs` (1,519 lines): "[`Ladder`] owns the tier's whole memory image (`(memory 4 4)`, 262,144 bytes) laid out as the contract's section 2 lays it out, so the kernel's memory and this image are compared region by region. Every export of section 7 is one method here, in the contract's exact operation order". Parts: `pub const` for each header offset (`H_REGIME` to `H_TURNED`) and region; constants by bits (`f64::from_bits`); `pub struct Ladder { mem: Vec<u8> }`, one method per export; `pub mod pins` (`enum Call`, `scripts() -> Vec<Vec<Call>>`, `apply`); `#[cfg(test)] mod tests`, 9 tests named for gates (`g_l3_count_kept` to `g_l7_marks_fields`).
- Pins: `cargo run --release -p holon-kernel-ref --example pin_ladder` writes `engine/kernel/pins_ladder.json` (line 1 `{"format":"pins_ladder/1","spec":"SPEC_LADDER.md","seed":1,"walk":64,"meet":64}`, then one JSON line per script: each call's `fn`, `args`, regions as base64 or `"="` for unchanged, `digest`, `ld_out`, totals; an f64 is 16 hex digits) and `pins_ladder.sha256`. G-L6c's file: `cargo test --release -p holon-kernel-ref --lib ladder::tests::g_l6c -- --nocapture`.
- Digest: FNV-1a 64, `h = 0xcbf29ce484222325`, `h ← (h xor byte) · 0x100000001b3`, over MARKS `[0, mark_count x 52)` then OUT `[0, 256)`; a mark is 52 bytes.
- ABSENT: a Rust referee for the relational SIMD family and for scene 14's `ld_encounter_*` (`grep -rl` of `relational_simd`, `contact_simd`, `walkers_simd`, `collective_simd`, `ld_encounter`, `fd_beat` in `engine/crates` → only `holon-draw-ladder/build-web.sh`). `conformance/unify/RCA_CONTACT_TIER.md:12` names "an independent spin-projector referee" (`RCA_CONTACT_TIER_RESULTS.md:33`: "an independent JS referee"); `RELATIONAL_RETURN_ALGEBRA1_STAKE.md:6` has the SIMD module "cross-checked bit-for-bit against scalar" `kernel_ladder.wasm`.

## 5. CI AND GATES

- `engine/ci-gates.sh` (run from `engine/`): `ok()` `:34` prints `  PASS  <name>`; `no()` `:35` prints `  FAIL  <name>` and sets `fail=1`; both print `  SKIP  <name> (not touched by this PR)` when the `cargo()` wrapper `:12` skipped the call (`CI_AFFECTED`). A gate is a block ending `&& ok "<name>" || no "<name>"`. "a vacuous gate is a failed gate" (`:846`).
- Two entries, verbatim (`:636-638`, `:1076-1081`):

```
cargo test -q -p holon-draw-ladder 2>/dev/null >/dev/null \
  && ok "holon-draw-ladder: rungs tile the range, a pixel spans the same metres on every window, the hadron chain solves and steps" \
  || no "holon-draw-ladder: rungs tile the range, a pixel spans the same metres on every window, the hadron chain solves and steps"
```
```
if command -v node >/dev/null 2>&1 && [ -f ../docs/ladder/holon_draw_ladder.wasm ]; then
  node ../docs/ladder/smoke.mjs >/dev/null 2>&1 \
    && ok "ladder artifact runs (story sentences, counts and fine print agree with the engine)" \
    || { node ../docs/ladder/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "ladder artifact runs (story sentences, counts and fine print agree with the engine)"; }
fi
```

- Kernel block `:483-510`: referee tests, pin examples, `sha256sum -c --quiet` on the pins files, then eight `node gate*.mjs` runs. In no gate script or workflow: `gate_ladder.mjs`, `gate_copies.mjs`, `gate_line.mjs`, `gate_landscape.mjs`, any relational gate; run by hand in `engine/kernel/`.
- Page gates: `node ../docs/ladder/end_smoke.mjs` (`:1087`); the wall gate (`:534`: one directory of `docs/` cites no record and no record names it, this digest included). No gate names `docs/water-cube`.
- Scratch-path gate `:218`: `grep -rln "claude-1000" ../conformance --include="*.py" --include="*.sh" --include="*.rs"` → `no "no session-keyed scratch paths in committed instruments"`. Ratchet `:236`: `MACHINE_KEYED_PIN=43` files matching `/home/[a-z]`.
- `"${VAR:?}"`: stated at `CLAUDE.md:234` only; enforcing gate ABSENT (grep `':?}'` in `engine/ci-gates.sh`, `tools/*.sh`, `Audit/*.py`).
- Audit in CI `:839`: glob `../conformance/*/*_PREREG.md ../conformance/*/*AMENDMENT*.md`; `*_STAKE.md` and `*_AMEND<k>.md` are outside it, audited by hand.
- `engine/ci-affected.sh <base-commit>` prints `ALL`, `NONE` (no crate touched: cargo gates skipped, the others run) or the touched crates with their reverse dependencies.
- Workflows: `verify.yml` (push to `main`, pull request, dispatch `full`); `pages.yml` (push to `main` on `docs/**`, crates `holon-render`, `holon-chem`, `holon-draw`, `holon-draw-atoms`, `holon-draw-ladder`, `engine/kernel/kernel.wasm`, `kernel_ladder.wasm`, `kernel_collective_simd.wasm`; runs `sh engine/crates/holon-draw-ladder/build-web.sh`, `node docs/ladder/smoke.mjs`, deploys `docs/`); `regen.yml`, `m1-replay.yml`, `bakeoff.yml`, `ciris-holon.yml`.

Before a merge, from `engine/` (CLAUDE.md:219-232):

```
python3 ../standard/tools/holonc.py --check --vectors
cargo run -q --release -p holon-draw-ladder --example rungs_dump > rungs.tsv
python3 ../standard/tools/holonc.py --ladder rungs.tsv --vectors --check
node ../docs/ladder/end_smoke.mjs
```

"plus the builds, tests and gates of every crate touched". `holonc` after any root-document edit. "Merge on local checks; do not wait on CI." "Push only on the research lead's word."

## 6. THE RECORD'S WRITING RULES

- Never for the frame: "input", "setting", "counterterm", "put in", "fitted". A measured number is derived (cite the record) or a derivation owed (name the campaign).
- No hedge words: "may", "might", "suggests", "appears", "if correct", "if it was made this way", "toy", "not yet", "still to be", "indicative", "not yet strongly", "partly, by my call", "conditional" as a cost, "argued, not run" as a retreat. "No caveat stacks and no disclosures of what was not read on a page. State the finding and its number; state what is owed as a run, once, in its own place."
- The fair table's five words: derived, partly, measured, assumed, open.
- Strength: forced by the geometry; derived; run. "Use the strongest word the record supports, every time." "No relabelling without a record."
- Pages: "A public page starts with the walk, in simple English: cells, frames, one cell per frame, three frames to a beat. Then what is derived from it." Not first: the wall, the extra direction, the weave. Kept apart: forced by the geometry; results of the unified theory and the wall; campaigns owed. "Captions on the pages are middle-school English."
- "No durations for proposed work; enumerate the tasks." "State the regime with every number."
- "Misses live in git history and the conformance records, not in code, Lean, the site or root documents." A root document is moved whole to `archive/<date>/` and written fresh.
- `LESSONS.md:126`: "An untested negative that leaves your lane must carry the check that would falsify it."
- Water-cube misfits (`conformance/gravity/MISFITS.md:73-83`, 2026-11-29): M-CONTROL-CANNOT-FAIL, M-PINNED-AT-A-CLAMP (64 molecules, 13 % under density, about -3000 atm), M-LEGS-SHARE-A-FOOT, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-NO-HEAD-TO-HEAD.

## 7. WHAT IS THE RESEARCH LEAD'S ALONE

- CLAUDE.md:238: "Freezing or signing the declaration standard, a new family or kind, the Internet-Draft submission, any outward post (issues, pull requests or messages to other projects, registrations), rulings on blind stakes, and publishing to the website." PROCESS.md:131 adds "every word of a root document; every push."
- Show first (CLAUDE.md:12): "A push, a merge, an issue, a page, a change to a root document, a review's verdict: put the exact text in front of the research lead and act on the word given."
- Standing approval of 2026-12-19 (PROCESS.md:133): "You have the approval to autonomously freeze and run the program from here". It covers freezing a stake once §3 and §4 are done on it, and running it. "It does not cover a changed criterion, a bar changed after a look, a ruling on a sealed stake, a DOI, or anything outward."
- Without asking: work in a git worktree; draft a stake or SPEC and commit it alone on its branch; run reviews, the audit, builds, gates, plants; freeze and run under the standing approval; write an amendment that changes no criterion; bank (`tools/bank_worktrees.sh <dir>` → `refs/bank/<date>/<branch>`).
- Also shown first: an amendment that changes a rule, answer, bar, expected value or what a gate counts as caught; the score; dropping or relabelling a claim. A page under `docs/` deploys through `pages.yml` on a push to `main`. Root documents include `CAMPAIGNS.md` and `GANTT.md`.

## 8. CAMPAIGN NUMBERS

- Highest number in use: **148** (`CAMPAIGNS.md:1304`); the next unused integer is 149. Written numbering rule: ABSENT (grep `next number|next free|numbered|new campaign` in `CAMPAIGNS.md`, `PROCESS.md`, `CLAUDE.md`, `GANTT.md`).
- `CAMPAIGNS.md` (1,926 lines): `## Open` `:8` (sections "The kernel and the engine" `:13`, "The speed of light" `:926`, "Water, chemistry and the nucleus" `:1670`, eight others), `## Closed, with their records` `:1842`.
- Entry form: `- **N. Title.** <question and state>. Deliverable: .... Ends it: .... Records so far: ....`, with dated bold notes inside ("**Owed (relational only):**"). "Every campaign names its referee and what would end it before it runs." An entry changes "in the same batch" as the campaign's state. The file is a root document.

Entries near this work:

- 16 (`:1672`): melting by direct coexistence for the mW model against the published 274.6 K; density `0.9985` against `0.997` g/cm3; "melting in `km_world.rs` is a one-point calibration to 274.6 K".
- 27 (`:1678`): the water observatory's open readouts; Stokes-Einstein violation about `5x` at `k = 0.27 A^-1` and whether `eta(k -> 0)` closes it; "each as its own stake on the observatory's carrier".
- 44 (`:975`, notes `:1151-1153`): LORENTZ2; relational record: RCA-GAUGE-CONE-1 `NOT-READ`; `conformance/unify/EFFECTIVE_CONE1_RESULTS.md` `PAIR-B-ROUNDER` (c_eff 0.7545 neutral, 0.7605 charged, L = 6); contact tier `1.44e-17` at `L=6`. Owed: "finite-density (`N/L^3 = const`) effective-cone read on `kernel_relational_simd.wasm`".
- 131 (`:567`, note `:630`): `RELATIONAL_RETURN_ALGEBRA1_RESULTS.md` (L = 6, `dim = 864`), `PAIR_A` fired `PASS-MIX-NO-CP`. Owed: "finite-density ($N = 27 / 729$) multi-walker return-algebra read on `kernel_relational_simd.wasm`".
- 140 (`:928`): WORKLOADS-1, "the water runs spend `89 %` to `99.6 %` in the three-body force".
- No entry holds the word viscosity, the water cube page, H2O, a "world model" or the ladder page (grep `viscos|world model|water-cube|water cube|H2O|ladder page|docs/ladder` in `CAMPAIGNS.md` → none); 27's `eta(k -> 0)` is the nearest.

`GANTT.md` row A14: "there is no one kernel to pin: `kernel.wasm` differs between main and the landing branches, and six pins files name none of them".
