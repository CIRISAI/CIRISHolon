KEY-BEAT-1, note on draft 1 from the session that wrote the design. Not an independent review: this reader has seen the plan. Each point is to be checked against the files like any reader's, and answered in the mend table.

Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (draft 1, commit `c139480d9`, 598 lines). Checked where cited: `PROCESS.md` sections 3 to 7; `engine/kernel/build.sh` lines 35 to 40; `conformance/unify/hand9_runs/gk0_wasm.txt` line 2; RATCHET at `8e3ae80` (`experiments/kindscope/PREREG_VOCAB1.md` line 19, `PREREG_ORIGIN1.md` line 39, `PREREG_FOLD2.md` line 75). Tools: `cargo search wasm-tools` lists 1.264.0; `wasm-tools` is not on the path; `df -h /` shows 53 GB free; `free -g` 15; `nproc` 4; Node v22.23.5; rustc 1.97.0. The session's copy of the text is 19,447,282 bytes with the staked sha256. No engine was run, nothing was timed, no staked quantity was computed.

## N1. Section 17 and the stake block's task line route process items to the research lead

Where: `KEY_BEAT1_STAKE.md:45` (task line), `:534-541` (section 17).

What: the research lead ruled on 2026-12-21 that the goal is clear and the process is the session's ("What decisions? The benchmarking/goals should be clear"). Five of the six items in section 17 are process, and the stake leaves each unanswered.

Fix: state each position in the stake, and keep in section 17 only the reading of the lead's words, which the lead can overrule:
(a) RATCHET's hold: the campaign writes nothing in RATCHET and runs nothing in RATCHET's checkout. It reads committed files at `8e3ae80` by path and runs a copy of the page engine in the run's scratch. The lead's question of 2026-12-21 names GoldWorm as the model to read. The hold is reported in the results.
(b) The family level 0.01 and the share bar 0.8 are staked as written, with section 6's derivations.
(c) Early positions are read with the rest, `t = 1..254`, as section 6 stakes. There is no separate line.
(d) wasm-tools is installed with `cargo install --locked wasm-tools --version <v>` as the first step of the order, and G5 prints it. The record names two versions: 1.263.0, with which `kernel.wasm` rebuilds byte for byte (`engine/kernel/SPEC_WGSL.md:13`, `engine/kernel/SPEC_WGSL_AMEND2.md:12`), and 1.264.0 (`conformance/unify/hand9_runs/gk0_wasm.txt:2`). The stake names the one with which `gw.wasm` and `kernel.wasm` both rebuild byte for byte in this container, checked before the freeze.
(e) V6Q32Z is printed only, as the last paragraph of section 6 stakes.
(f) `GANTT.md` and `CAMPAIGNS.md` are root documents. Their rows go before the research lead before they are committed (CLAUDE.md, "Show first"). The task line says so.

## N2. The blind author's sheet is not written, and section 10 writes it after the freeze

Where: `:68` (stake block), `:423-433` (section 9), `:437` (section 10, step 0).

What: the sheet fixes the box of quantities, the parameters and the output names that G15 compares (`PROCESS.md` rule 2). Written after the freeze, it is read by no reviewer. A sheet that states a bar or a rule, or names the model, then reaches the blind author unread. GW-INFER-1 wrote its sheet with draft 1, and its reviewers read it.

Fix: write `conformance/omega/KEY_BEAT1_SHEET.md` with the mend and put it before the reads of the mend. The freeze commit records its sha256. G15's sheet is that file, unchanged.

## N3. The text's source is not named

Where: `:212-215` (section 5).

What: the stake gives the size and the sha256 of `TinyStories-valid.txt` and places it "in the run's scratch". It does not say where the file comes from, and scratch is cleared by a reboot.

Fix: name the source. It is the dataset `roneneldan/TinyStories`, file `TinyStories-valid.txt`, the file RATCHET's `PREREG_VOCAB1.md:19` and `PREREG_ORIGIN1.md:39` name by the same sha256. When the file is absent, the host fetches it into the run's scratch. G2 refuses any other bytes.

## N4. Section 18 leaves out two steps

Where: `:543-546`.

What: (i) The research lead approved, on 2026-12-21, a comment on RATCHET issue 43 with KEY-BEAT-1's measured result. (ii) The design files written before draft 1 (three drafts and two judges' reports, section 12 item 5) are in the session's scratch, which a reboot clears.

Fix: add both steps to section 18. (i) After the independent read of the result, the comment is posted on RATCHET issue 43, with its text put before the research lead first. (ii) With the freeze, the design files are copied into `conformance/omega/key_beat1_prefreeze/design/` and committed. Keeping them off the branch until then keeps the readers of the draft blind to the plan (CLAUDE.md, "Banking").

## N5. The return carriers read the rule on carriers that swamp the states

Where: `:404-407` (G12, return carriers, `a` 1,024 times the write's state rms).

What: at `a = 1024` the carried part outweighs the model's own state by three orders, so the case shows that the rule reads a planted return. It does not show what the read sees at the model's own scale. A NO-RETURN on V6D then carries no statement of the smallest return the read resolves.

Fix: keep `a = 1024` as the gate. Beside it, print the same carrier at `a = 32` and `a = 1` on the same writes, deciding nothing. The results then state the smallest amplitude at which the read returns 15.

## N6. The twin's shift is named in section 5 but not in the sheet's box or in G15's list

Where: `:221-222`, `:418-421`, `:426-431`.

What: section 9's box lists "the twin's window shift", and G15 compares "V6D's keys at writes 0, 6, 12 and G12's sets". The twin keys are not named in G15's list, and every 15-answer rests on them.

Fix: G15 compares the twin keys at the same writes as well.
