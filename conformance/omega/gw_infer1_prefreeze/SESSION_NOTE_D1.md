GW-INFER-1, note on draft 1 from the session that wrote the design. Not an independent review: this reader has seen the plan. Each point is to be checked against the files like any reader's, and answered in the mend table.

Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 1, 867 lines), `conformance/omega/GW_INFER1_SHEET.md` (274 lines), the four reviews of draft 1, `engine/vendor/trace_engine/src/lib.rs` (194 lines), `engine/crates/holon-kernel-ref/src/goldworm.rs:160-250`, `engine/crates/holon-unify/src/splitmix.rs:15-18`, `engine/kernel/SPEC_GOLDWORM.md:263-268, 348-367`, RATCHET `experiments/kindscope/PREREG_ABG1.md` and `HOLD.md` at HEAD `8e3ae80b` (by `git show`; no sealed range, no scoring text). No engine was run, nothing was timed, no two outputs were compared.

## N1. The stake has no rule for how the instrument is developed before the gates are green

Where: sections 8, 9, 10 and 18 of the stake; a search of the draft for "develop" finds nothing.

What: sections 5 and 6 of the process put the instrument and its gates after the freeze and before the read. The draft does not say what an author of the instrument can run while writing it. A host that times K-S against R-W "to see that the harness works", or runs the kernel on a GI core "to see that the loader works", takes a staked read before the gates and lets the instrument be shaped by what it showed (which processor, which warm-up, which window). The gates G7 and G10 do read staked cells by design; that is their job and it is after the instrument is fixed.

Fix (a section of its own, and a row of section 14): (1) no code before the freeze commit; (2) from the freeze to the instrument commit, an engine runs only the lane's four pinned cores on T1 to T4 for equality (on the lane's record already, section 12), and the timing harness is exercised only on a neutral module that is no arm (the Read step's add and xor loop) and on A against A' of one module; no time of two different engines is taken, printed or logged; (3) the instrument commit (every host, page, generator, comparer and `run.sh`, by sha256) precedes the first run of any arm on any core outside the pinned four and the first A against B time; (4) a change to the instrument after that commit is committed alone with what had been seen, and one that touches a timed path voids the sessions already taken; (5) the results list under "seen during development" every staked quantity that any development run printed, with its cell. A gate G0 can hold (3): the instrument's digests at each session's start equal the instrument commit's.

## N2. The reviewer's hole on ABG-1 (relational H1) names the wrong instrument for S1 and S2; the region still needs its citation

Where: `REVIEW_RELATIONAL_D1.md` H1 ("Its traced arm runs on the trace engine"); the stake `:551`, `:575`.

What the file says: ABG-1's arms all run on one Rust decoder, `phone_engine/src/gw.rs` with runner `src/bin/abg.rs` (`PREREG_ABG1.md:17-19`); `traced_q` is an arm of that decoder (the arms table). The trace engine is "a second engine" (`:33`), read by gate G4 (its WebAssembly and native builds bit-identical on the first 4,096 bytes of the scoring text, `:57`) and by line W (its native build within 1e-3 of the NumPy reference, `:69`). Time per byte is the decoder's, native on an x86 laptop, WARM on sequences 41 to 200 and COLD on sequences 1 to 40 with 96 MB written before every byte (`:46-48`); S1 and S2 are cold lines (`:66-67`). ABG-1's own frozen text already lists as seen "cold, live_32 took 0.66 of dense's time per byte, traced_32 1.17" (`:82-83`).

So the composite this stake's results would hold (R-W over KS, WebAssembly in Chromium, warm, a scalar engine against a SIMD window engine with no cache) shares neither engine of S2's pair, nor its regime, nor its platform. It is a neighbour in kind (a traced engine against a dense engine at q = 32), and M-RESERVE-BREACHED is the row to cite with that region named; "no text is read" at `:551` is the wrong scope, as the reviewer says. The nearer neighbour is ABG-1's G4: R-N against R-W in bits. This stake reads that pair on cores written by rule and on no scoring text; the lane's record holds it at 20 of 20 runs already (section 12).

Also on file, and it bears on what the research lead asked: RATCHET's `HOLD.md:14` carries the row "kindscope page engine swap | not started; asked of Eric whether to wait for ABG-1 | Eric's answer". The research lead's words for this experiment name "another in browser option"; rule 4 (the kernel against the page engine) is that comparison.

Fix: replace `:551`'s dismissal by a citation of M-RESERVE-BREACHED that names ABG-1's S1, S2, G4 and W as the region, with the facts above and their file lines; keep rule 4; put the composite to the research lead in section 17 as an open item (named: R-W over KS at q = 16, 32, 64, warm, Chromium), listed for ABG-1's scorer as seen; say that this stake answers no ABG-1 line and changes no ABG-1 criterion. Dropping rule 4 or sealing its medians are the two other courses the reviewer names; either is the research lead's to choose and neither is needed for the freeze if the region is cited as it is.

## N3. The sheet: two places where the blind author has to guess

- `GW_INFER1_SHEET.md:92-98`: the drawn value is named `v`, and one of the tensors it scales is named `v` (`:83`, `:96`). Rename the drawn value (for example `u`).
- `GW_INFER1_SHEET.md:20-23`: `gen.mjs` has no stated command line, though it needs an output folder and, for the `K` cores, the skeleton file (`:120`). State it (for example `node gen.mjs --out <dir> [--skeleton <file>]`, the six `K` cores written only when the skeleton is given, `gen.sha256` listing what was written).

## N4. Checked and found equal (no change asked)

The sheet's sections 1, 2, 3, 4 (draw rule) and 6 against `lib.rs:38-172`, `goldworm.rs:166-198, 228-246` and `splitmix.rs:16-18`, line by line by eye: `DOT`, the hash and `at(key, 1)` for `splitmix(key)`, the layout order and tensor index, the four draw scales, the three sequences' rules, `LN` (sums from `+0.0`, `((x - m) r) w + b`), `EXP` (constants by bits, `k`, `r`, Horner order, the exponent writes), `TANH`, `GELU` (`(0.5 a)`, `((GA a) a) a`), `CODE`, the step's order of operations, the key and value rows, `(E_t / z) * v`, the 13 states, and the refusal rule against `SPEC_GOLDWORM.md:263-268, 358-361`. The sheet's "if `x` is NaN return `x`" differs from `lib.rs` only in which NaN is returned; every NaN reaches the logits and the step is refused, so no written logit depends on it.

RATCHET's sibling branch `claude/wizardly-volta-t7aw8t` is at `37c3fe90` at 04:47 UTC, unchanged since the Read step.
