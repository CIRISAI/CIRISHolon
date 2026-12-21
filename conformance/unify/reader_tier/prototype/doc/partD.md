# D. Where each file goes, and the text proposed for shared and root files

Nothing below was written. Every block of text is shown for the research lead's word.

## D.1 New files, in commit order

Each numbered line is one commit, alone where it says so. No file is pushed.

| # | commit | files | note |
|---|---|---|---|
| 1 | the explorers' reports, banked | `conformance/unify/reader_explore/collective-kubo/REPORT.md`, `kinetic/REPORT.md`, `read-walk/REPORT.md`, `shear-exact/REPORT.md`, `tier-reader/REPORT.md`, `triple-cell/REPORT.md`, with the Node programs each report names | D.3 |
| 2 | the tier's contract, alone | `engine/kernel/SPEC_READER.md` | part A and Appendix R |
| 3 | the reference | `engine/kernel/reader_ref.mjs` | second author; B.5 |
| 4 | the tier | `engine/kernel/src_reader_simd/60_reader_simd.wat`, `engine/kernel/src_reader_simd/70_reader_marks_simd.wat`, `engine/kernel/build_reader_simd.sh`, `engine/kernel/kernel_reader_simd.wasm` | B.1, B.2 |
| 5 | the hosts | `engine/kernel/gate_reader_simd.mjs`, `engine/kernel/plants_reader_simd.mjs` | B.4 |
| 6 | the pins and the record | `engine/kernel/pins_reader_simd.json`, `engine/kernel/pins_reader_simd.sha256`, `engine/kernel/READER_RESULTS.md`; the CI block of D.2; the `CAMPAIGNS.md` and `GANTT.md` text of D.4 and D.5 as ruled | after ALL GREEN and every plant caught |
| 7 | stake, alone | `conformance/unify/TRIPLE_CELL1_STAKE.md` | C.7; reviewed once, fixed in one pass, frozen |
| 8 | stake, alone | `conformance/unify/TAGGED_RETURN1_STAKE.md` | C.6; the tier's digest written in; reviewed once, frozen |
| 9 | instruments | `conformance/unify/triple_cell1/triple_cell.mjs`, `conformance/unify/triple_cell1/triple_cell_second.mjs`; `conformance/unify/tagged_return1/tagged_return.mjs`, `conformance/unify/tagged_return1/tagged_return_second.mjs` | Node hosts over `engine/kernel/walkers.mjs` and the committed walker kernel; each `_second` by a second author from sections 2 to 6 of its stake alone |
| 10 | gates, then plants, then reads | `conformance/unify/triple_cell1/out/`, `conformance/unify/tagged_return1/out/` (run outputs); `conformance/unify/TRIPLE_CELL1_RESULTS.md`, `conformance/unify/TAGGED_RETURN1_RESULTS.md` | a red gate means no staked read; every branch that fired is recorded |
| owed | the Rust referee | `engine/crates/holon-kernel-ref/src/reader.rs`, an example `pin_reader`, and its line in the kernel-pins block of `engine/ci-gates.sh` | after the tier ships; not part of this campaign |

No Python is added. No file under `docs/` is in this design: the two pages and the served copy of the kernel are the page designs' (`/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md`, `/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md`).

## D.2 `engine/ci-gates.sh` (shared; one block)

Placed after the end pages' block (`engine/ci-gates.sh:1086-1093` at commit `0aa4577b`) and before the two pages' blocks, which load this tier. The form is the script's own node-gate form (as at its lines 1064 to 1071). The messages hold no double quote and no dollar sign.

```sh
# The reader tier (engine/kernel/kernel_reader_simd.wasm): the relational SIMD family's field walk taken
# a hop at a time, the 27-to-1 view stacked over tiers, the price of a view, the mode read, the kick,
# the read on one branch, and the marks of one tier. Its contract is engine/kernel/SPEC_READER.md. The
# pins name the binary, its two fragments, the family's three fragments read in place, the family's
# binary and the reference. The gate compares the kernel with the reference bit for bit and with the
# family's fd_beat; its bars are rounding counts written in the contract.
#   DEMONSTRATED FAILING CASES: engine/kernel/plants_reader_simd.mjs builds 22 copies, each with one
#   exact replacement in a fragment, and each turns its gate red (the pulse read a hop late; the view's
#   scale taken as a division; a bare hop always of weight 1; the twist turned the wrong way past the
#   box edge; the lightest ranked first; a side of 56 accepted). The unplanted copy is the control.
#   G-RD12, the cost, is a quiet-machine run and is left out here (--no-cost).
if command -v node >/dev/null 2>&1; then
  (cd kernel && sha256sum -c --quiet pins_reader_simd.sha256 >/dev/null 2>&1 && node gate_reader_simd.mjs --no-cost >/dev/null 2>&1) \
    && ok "the reader tier: kernel_reader_simd.wasm meets its pins and its gates G-RD0 to G-RD13 (fifteen hops are one beat on bits; the reference bit for bit; the cost gate is a quiet-machine run)" \
    || { (cd kernel && sha256sum -c pins_reader_simd.sha256 2>&1 | sed 's/^/    /'; node gate_reader_simd.mjs --no-cost 2>&1 | sed 's/^/    /'); \
         no "the reader tier: kernel_reader_simd.wasm meets its pins and its gates (cd engine/kernel; sha256sum -c pins_reader_simd.sha256; node gate_reader_simd.mjs --no-cost)"; }
else
  no "the reader tier's gate needs node, which is not on PATH (NOT skipped)"
fi
```

The plants host is not run in CI (it builds 23 modules with `wasm-tools`, which CI hosts do not all carry); it is run by hand before a pin is taken and its lines are in `READER_RESULTS.md`. The two stakes add no CI block: their gates are run by their own hosts and recorded in their results files.

## D.3 Banking the explorers' reports

Both stakes cite the six reports as the source of every number seen. They are in session scratch and a reboot clears it. Before the first stake commits, each is copied whole to `conformance/unify/reader_explore/<name>/REPORT.md` with the Node programs it names beside it. sha256 of the reports as cited (`sha256sum`, this session):

| report | bytes | sha256 |
|---|---|---|
| `explore/collective-kubo/REPORT.md` | 27,318 | `ae1daab9e2c2e8a2bb83b20da080dedaf7bb0d458c6a205ee6436b6e0df31a53` |
| `explore/kinetic/REPORT.md` | 19,610 | `76e6e2b2dae5aeb3475e8142a26ddc116ff9e5f3ca1f390c0e79c69936723620` |
| `explore/read-walk/REPORT.md` | 30,367 | `b9bfe3c60074ff65a575c42ceab90f83367067c73a72692ada1604c2f491f57a` |
| `explore/shear-exact/REPORT.md` | 21,873 | `e3f37bb3fd7354dae630aef5e28c567893e673ee9eb650f4d04d0d06956231e8` |
| `explore/tier-reader/REPORT.md` | 31,848 | `745e2340c620666685db88d9436799a94d6a4d18b5166b7a24cb05a0185ae864` |
| `explore/triple-cell/REPORT.md` | 21,373 | `0fe5a6df24904814a8f407ed81266bb35362c53a77af8b0a70245a7807c177de` |

(paths under `/tmp/claude-0/s/139123152730/scratchpad/`.) The reports hold 8 mentions of the scratch path in all. The CI gate forbids a session scratch path in committed `*.py`, `*.sh` and `*.rs` under `conformance/`; a Markdown report and a Node program pass it. A shell file among an explorer's programs (`explore/shear-exact/batch1.sh`, `batch2.sh`) is banked only with its scratch path replaced by a path relative to its own directory.

The prototype of this design (B.6) is banked the same way if the lead wants its provenance kept: `conformance/unify/reader_explore/tier-and-stake/` with the two fragments, the build script, the two hosts, the twins and the two saved outputs. It is provenance for part A's numbers and is not the tier.

## D.4 `CAMPAIGNS.md` (root document; shown, not edited)

Item 148, as it stands at line 1304 (commit `0aa4577b`), ends:

```
  staked before it is made:
  ...
  (e) A run: only the tagged walker reversed on the two-walker kernel, with both reversed as control.
  Records so far: none.
```

Proposed, three changes in the one item. First line of the list: "Five deliverables (GANTT G5–G9)" becomes "Six deliverables (GANTT G5–G10)". Then the end of the item becomes:

```
  (e) A run: only the tagged walker reversed on the two-walker kernel, with both reversed as control.
  (f) A run: three walkers started at one cell on the walker kernel, read in the mirror sector, all three spins down
  along the contact's axis: the weight left at one cell after a beat with the contact off as control, and the sign of
  the contact's shift against the all-up sector. It serves A9b's term at occupancy three.
  Records so far: (e) is staked as TAGGED-RETURN-1 (`conformance/unify/TAGGED_RETURN1_STAKE.md`), its run owed; (f) is
  staked as TRIPLE-CELL-1 (`conformance/unify/TRIPLE_CELL1_STAKE.md`), its run owed. The six explorer reports both
  stakes cite are in `conformance/unify/reader_explore/`. Branch: `worktree-water-cube-relational-kernel`.
```

Items 27 and 44: no change of text proposed. Both stakes name them under "Serves"; neither stake reads `eta(k -> 0)` of water or the electron's term. When a staked read is taken, the results file's first line and the branch that fired go into item 148's "Records so far" in the same batch.

If the kernel tier is to have a line of its own in `CAMPAIGNS.md` (the lead's choice; the brief places the work under existing items), the text proposed is one sentence appended to item 148's records: "The reader tier `engine/kernel/kernel_reader_simd.wasm` (contract `engine/kernel/SPEC_READER.md`, record `engine/kernel/READER_RESULTS.md`) is gate G-TR6's second kernel and the kernel of `docs/water-cube/` and `docs/reader/`."

## D.5 `GANTT.md` (root document, rewritten and not appended to; shown, not edited)

Rows as they stand (lines 247 to 251) end with G9:

```
| G9 | 148, for 112 | — | Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control. |
```

Proposed rows, G9 changed in its third and fourth columns and two rows added after it:

```
| G9 | 148, for 112 | G11 | Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control. Staked as TAGGED-RETURN-1; its gate G-TR6 reads one walker's free curve on the reader tier as a second kernel. |
| G10 | 148, for A9b and 27 | — | Start three walkers at one cell on the walker kernel and read the mirror sector, all three spins down along the contact's axis: the weight left at one cell after a beat with the contact off as control, and the sign of the contact's shift against the all-up sector. Staked as TRIPLE-CELL-1. |
| G11 | 148, 27 | — | Ship the reader tier `kernel_reader_simd.wasm` against `engine/kernel/SPEC_READER.md`: the family's field walk a hop at a time, the 27-to-1 view stacked over tiers with what it keeps and drops, the mode read, the kick, the read on one branch, and the marks of one tier; a reference by a second author, pins, fourteen gates and a plant for every gate. |
```

No change is proposed to A9b, A11 or A14. The tier pins the family's three fragments and its binary by digest for its own build; it fixes no `U_RCA` and states nothing about a stationary state.

## D.6 `conformance/gravity/MISFITS.md` (shared)

No new misfit is proposed. Two faults of this design session were caught before the document was written, and each is covered by a registered id the drafts already name: gate bars first written by hand in the prototype's host and then replaced by rounding counts (M-BAR-FROM-THE-READ's remedy: no bar from the read), and a mode read first compared with a family total whose sum is grouped differently (a comparison with a bar, not EXACT; A.8 G-RD7 (c)). A third, the mark record's `flags` byte first carrying the kind of weight where the drawer reads its pin and its lighter sphere, is a fault of a record format against its consumer's header; it was found by reading `engine/crates/holon-draw/web/draw.js` lines 10 to 15 and is fixed in the prototype (A.6, plant P-RD8e). If the lead wants it registered, the text proposed is: "M-RECORD-BYTE-REUSED: a field of a shared record written with a meaning its consumer does not read. Remedy: every byte of a record a tier writes is stated against the consumer's own header, and a gate compares it."

## D.7 `.github/workflows/pages.yml` (shared; the served copy is the page designs')

The tier's binary is added to the paths that start a deploy, after line 30:

```yaml
      - "engine/kernel/kernel_reader_simd.wasm"
```

Where the pages fetch the binary from is row 14 of the reader page design's table D.1 (one copy at `docs/holon-draw/kernel_reader_simd.wasm`) against the water cube design's `docs/water-cube/kernel_reader_simd.wasm`: the lead's ruling. Two precedents are in the tree: `docs/ladder/kernel_relational_simd.wasm` is a committed copy (`git ls-files`), and `docs/holon-draw/checks/kernel.wasm` is put beside its page by a step of this workflow ("Put the kernel next to its page"). Under a ruling for a committed copy, one more line in `engine/kernel/pins_reader_simd.sha256` makes the tier's CI block refuse a served copy that is not the gated binary:

```
<sha256 of kernel_reader_simd.wasm>  ../../docs/holon-draw/kernel_reader_simd.wasm
```

Under a ruling for a copy made by the workflow, the step proposed, after "Put the kernel next to its page":

```yaml
      # docs/water-cube/ and docs/reader/ draw the reader tier's own marks. The tier is the committed
      # engine/kernel/kernel_reader_simd.wasm (pinned in engine/kernel/pins_reader_simd.sha256); the
      # site serves docs/ only, so the same bytes are put where both pages fetch them.
      - name: Put the reader tier next to its pages
        run: |
          cp engine/kernel/kernel_reader_simd.wasm docs/holon-draw/kernel_reader_simd.wasm
          sha256sum docs/holon-draw/kernel_reader_simd.wasm
```

## D.8 The build, as a list of tasks

1. The lead rules on the open questions of section 0.5.
2. Bank the six explorer reports (D.3). Commit.
3. Write `engine/kernel/SPEC_READER.md` from part A and Appendix R. Commit alone.
4. A fresh agent, given that file alone, writes `engine/kernel/reader_ref.mjs` and re-derives the rounding counts. Commit.
5. The builder writes the two fragments (from the contract; the prototype is at hand), the build script, and builds. Commit with the binary.
6. The builder writes the gate host against the reference and the plants host. Run the gates: every gate GREEN. Run the plants: the control GREEN and 22 of 22 caught. A gate that is red is fixed in the fragment or, where the contract is at fault, by an amendment to the contract committed alone before the rerun, saying what was seen.
7. Write the pins, `READER_RESULTS.md` and the CI block. Run `engine/ci-gates.sh`'s new block. Commit.
8. One adversarial review of the tier by a fresh agent (contract against reference against fragments), fixes in one pass.
9. Freeze TRIPLE-CELL-1 (review once, fix once). Write its two hosts. Gates, plants, then the staked run. Record every branch that fired.
10. Freeze TAGGED-RETURN-1 with the tier's digest (review once, fix once). Write its two hosts. Gates, plants, then the four staked runs. Record every branch that fired.
11. Change `CAMPAIGNS.md` item 148 and `GANTT.md` in the batch that changes the campaign's state, on the lead's word.
12. The Rust referee `holon-kernel-ref/src/reader.rs`: owed, after the tier ships.
13. The page designs' builds (`cube-port.md` D8, `world-model.md` F.4) begin after task 7; the scene writer of section 0.4 is task 1's ruling.
