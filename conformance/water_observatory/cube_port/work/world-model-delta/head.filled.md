# The world model, revised: changes to `world-model.md`

2026-12-21. Every change below is an exact old text and its new text, or a new section's full text, with its reason and its source, in the order of the base.

**The base.** `/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md`: sha256 `2ea2ac32dec0f73b7f34d07ef1ea8a2151a711274adbcc73bdccdbaec37bf136`, 1,694 lines, 157,821 bytes.

**Read against.** The record's answer `/tmp/claude-0/s/139123152730/scratchpad/design/tiers-and-water.md` and its check `tiers-and-water.check.md` in the same folder (STANDS-WITH-FIXES, faults F1 to F16; every fix is binding, and the table at the end of this preamble says where each one lands). The frozen contract `engine/kernel/SPEC_READER.md`: FROZEN 2026-12-21, commit `9c0d833d`, sha256 `e1f4275235c08531016ec6f44429b3e98fc6372867ccd0b77aff098a9e1eb62a`, 565 lines, unchanged at HEAD `a1e2dd82`; its gates G-RD0 to G-RD13, its list "It states", its list "It does not state" and its table of cuts. The paper `papers/one_walk/one_walk.tex` (sha256 `c03e506b418896c4bf87da7ba2d4011e01f2011877feaa8825eb6cd26b6a9a7e`, last changed at `a1a74f72`) at the lines the answer cites: 787, 879-893 and 1972. Worktree `.claude/worktrees/water-cube-relational-kernel`. Nothing in the worktree was changed.

## The walk, in simple English

Space is cells and time is frames. A pattern moves at most one cell a frame: that is the speed of light. A frame is five steps, and three frames with the directions turned make a beat of fifteen steps. A reader is whoever looks at the walk. A reader has a width, how many cells it sees as one (its tier `j`: `3^j` cells), and a place in the beat, the step it is looking at (its phase). A reader three times as wide sees 27 sites as one block and pays for what it cannot see. The page this document designs shows the walk to such a reader, on the kernel, and says what each reader keeps and what it pays.

## How to apply

Each change has an ID (`H` the front matter, then `A` to `G` by section), a line saying where, why, and from which source, and one of three forms:

- `~~~~old` and `~~~~new`: the old text occurs exactly once in the base; it is replaced by the new text.
- `~~~~after` and `~~~~new`: the anchor, whole lines, occurs exactly once; the new text is put on the lines after it.
- A range: `Range digest`, `~~~~from`, `~~~~to` and `~~~~new`. The lines from the `from` line to the `to` line, both included, are replaced by the new text. Each of the two lines occurs once in the base, and the sha256 of the replaced lines, joined by newlines, is the digest.

The verifier `/tmp/claude-0/s/139123152730/scratchpad/work/world-model-delta/apply.mjs` applies every change to the base and checks each rule above, that no two changes touch one line, and the words of the writing rules in every new text: `node apply.mjs <world-model.md> <world-model-delta.md> <out.md>`. Its last run: `changes 105 applied 105 faults 0`; the base `2ea2ac32dec0f73b7f34d07ef1ea8a2151a711274adbcc73bdccdbaec37bf136` (1,694 lines) becomes `3fd6f75061226195f20469f4364b6a6cef3448e425d96fadd15d9088174ec738` (1,702 lines). It flags three words, all in B3 and all of the allowed kinds: the register's `input` with its definition "taken from outside the ladder", twice, and the record's own "derived, not fitted", quoted. The applied file is `/tmp/claude-0/s/139123152730/scratchpad/work/world-model-delta/world-model.applied.md`. This file was written by `make-delta.mjs` in the same folder, from the change specs `spec-a.txt`, `spec-a4.txt`, `spec-b.txt`, `spec-c.txt` and `spec-d.txt`, which take every old text from the base by its line numbers.

**The numbers.** Every number in a new text is a record's number with its file and line, or arithmetic on records' numbers by `/tmp/claude-0/s/139123152730/scratchpad/work/world-model-delta/units.mjs` (the cell `1.794161e-35` m and the frame `5.984677e-44` s of `conformance/omega/FRAME_SUMMARY.txt:27-28`; `u = 2^-53`). This delta ran no kernel and no page, and states no number of its own.

## The answer, in brief

1. **Two senses of tier, and where they meet** ({{a1a}}, with {{tierdef}} and {{e9}}). The paper's tier `j` is a width of `3^j` cells and a frame of `3^j` frames (Ruling 2.37 (d) and (e), `one_walk.tex:881-885, 891`). The register's `tier` is a closed view with a measured price carried for a named consumer (`standard/HOLON-DECL.md:173, 190-192`). They meet at the stacking theorem: what the tier above inherits is the walk itself, run three times wider, and on the free walk that wider walk is a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8).
2. **The free walk's law, and the limit for any massless walk** ({{law}}, {{enc}}, {{e9}}). On the free walk the wider walk is the same walk at three times the cell; its gap from the view is third order when the readers begin at a face, second order when they begin inside a frame (G-RD5), first order when looked at inside a frame. In the limit, for any massless walk, every tier pays the same closure price (`RIPPLES1_STAKE.md:275-276`). With the kernel's encounter on, the tier map does not close.
3. **The phase, named with the situation language** ({{place}}, {{hsl}}, {{e14}}). The place is `position { cycle, at }` on the beat of 15 places (`standard/HSL-DRAFT.md:430-433`). A reader has two places: where its readers began (`rd_sync`) and where it looks (the tier's `hop` word).
4. **The register's ladder beside the rail** ({{b1a}}, {{ladders}}, {{ladder2row}}, {{gw18}}). Six rows and a sector, each with its own rule, listed and not drawn; water's place counted each way the check lists: three from the fold in `TIERS.md`, from S2, from T0, in the workbench's bands, in the engine's world model and as the cube page's layer label; five on the kernel's ledger from the walk; no count of closed views gives three; no record derives water from the walk.
5. **52 and 61.16, in both senses** ({{sizes}}). The bond is tier `51.8255` by length, the stretch tier `61.1646` by time; neither is a tier of the register.
6. **The acuity half, in ACUITY-B's regime** ({{e17}}, {{o9}}). `0.0176` bohr, `76.4%`, 56 transitions, on 64 hydrogen atoms at `T_full` 6,086 K: hydrogen atoms, not water. Acuity on water is a run owed (O11).

**One reader kit: yes** ({{d1}}, {{c3}}, {{c2kit}}, {{c2wasm}}). The model's page and the cube page share one module, `docs/holon-draw/reader.mjs`, over one served kernel and one pin. It is the water cube's host half, moved from `docs/water-cube/cube.mjs` by its owner, with six names this page adds. Today the cube pins the draft's bytes `7d533471...` while the served file is the prototype's `f0658d0d...`; one kit holds one pin.

**Revised against the frozen contract** ({{a4}}, {{c3}}, {{intro}} to {{gatemap}}, {{f2}}, {{f4i2}}). A.4 is rewritten on the 59 exports: K1, K5 and K7 are exports, K3 and K4 are `rd_shift`, K2 and the mixed-tier allocator are the host's; the stack is one instance and its clock the kernel's (G-RD10); each of the six things the contract does not state gets the page's answer; the page's checks name the gate whose bar they use.

**The check's faults, and where each fix lands.**

| fault | fix | where |
|---|---|---|
| F1, F2 | the register's links give no count of three; water is 5 on the kernel's ledger from the walk; no record derives water from the walk | {{b1a}} |
| F3 | the fluid element's numbers on the derived model of water, not water | {{b1a}} |
| F4 | S5a's water is the scaffold kernel's fragment by its contract; no viscosity on this page | {{d1}} |
| F5 | the required sentence | {{a1a}}, {{e9}} |
| F6 | the free walk's law for the free walk; the limit for any massless walk | {{law}}, {{e9}} |
| F7 | the other things called a tier; the cube page's "TIER 3" and the ledger's tier 5 | {{a1a}}, {{b1a}} |
| F8, F9, F15, F16 | the numbers, unit, box sizes and campaign attributions at fault are not used by this delta | |
| F10 | each row in its own words | {{b1a}} |
| F11 | the width and the frame from their own lines | {{tierdef}} |
| F12 | 61.16 | {{sizes}} |
| F13 | T_full 6,086 K, hydrogen atoms, not water | {{e17}} |
| F14 | `ladder.one_cell` with the tier COPIES | {{a1a}} |
