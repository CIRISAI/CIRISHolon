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

1. **Two senses of tier, and where they meet** (A2, with H4 and E4). The paper's tier `j` is a width of `3^j` cells and a frame of `3^j` frames (Ruling 2.37 (d) and (e), `one_walk.tex:881-885, 891`). The register's `tier` is a closed view with a measured price carried for a named consumer (`standard/HOLON-DECL.md:173, 190-192`). They meet at the stacking theorem: what the tier above inherits is the walk itself, run three times wider, and on the free walk that wider walk is a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8).
2. **The free walk's law, and the limit for any massless walk** (A12, A13, E4). On the free walk the wider walk is the same walk at three times the cell; its gap from the view is third order when the readers begin at a face, second order when they begin inside a frame (G-RD5), first order when looked at inside a frame. In the limit, for any massless walk, every tier pays the same closure price (`RIPPLES1_STAKE.md:275-276`). With the kernel's encounter on, the tier map does not close.
3. **The phase, named with the situation language** (H3, B4, E5). The place is `position { cycle, at }` on the beat of 15 places (`standard/HSL-DRAFT.md:430-433`). A reader has two places: where its readers began (`rd_sync`) and where it looks (the tier's `hop` word).
4. **The register's ladder beside the rail** (B3, C11, C21, C45). Six rows and a sector, each with its own rule, listed and not drawn; water's place counted each way the check lists: three from the fold in `TIERS.md`, from S2, from T0, in the workbench's bands, in the engine's world model and as the cube page's layer label; five on the kernel's ledger from the walk; no count of closed views gives three; no record derives water from the walk.
5. **52 and 61.16, in both senses** (B1). The bond is tier `51.8255` by length, the stretch tier `61.1646` by time; neither is a tier of the register.
6. **The acuity half, in ACUITY-B's regime** (E6, F7). `0.0176` bohr, `76.4%`, 56 transitions, on 64 hydrogen atoms at `T_full` 6,086 K: hydrogen atoms, not water. Acuity on water is a run owed (O11).

**One reader kit: yes** (D1, C3, C1, C2). The model's page and the cube page share one module, `docs/holon-draw/reader.mjs`, over one served kernel and one pin. It is the water cube's host half, moved from `docs/water-cube/cube.mjs` by its owner, with six names this page adds. Today the cube pins the draft's bytes `7d533471...` while the served file is the prototype's `f0658d0d...`; one kit holds one pin.

**Revised against the frozen contract** (A20, C3, C35 to C46, F2, F8). A.4 is rewritten on the 59 exports: K1, K5 and K7 are exports, K3 and K4 are `rd_shift`, K2 and the mixed-tier allocator are the host's; the stack is one instance and its clock the kernel's (G-RD10); each of the six things the contract does not state gets the page's answer; the page's checks name the gate whose bar they use.

**The check's faults, and where each fix lands.**

| fault | fix | where |
|---|---|---|
| F1, F2 | the register's links give no count of three; water is 5 on the kernel's ledger from the walk; no record derives water from the walk | B3 |
| F3 | the fluid element's numbers on the derived model of water, not water | B3 |
| F4 | S5a's water is the scaffold kernel's fragment by its contract; no viscosity on this page | D1 |
| F5 | the required sentence | A2, E4 |
| F6 | the free walk's law for the free walk; the limit for any massless walk | A12, E4 |
| F7 | the other things called a tier; the cube page's "TIER 3" and the ledger's tier 5 | A2, B3 |
| F8, F9, F15, F16 | the numbers, unit, box sizes and campaign attributions at fault are not used by this delta | |
| F10 | each row in its own words | B3 |
| F11 | the width and the frame from their own lines | H4 |
| F12 | 61.16 | B1 |
| F13 | T_full 6,086 K, hydrogen atoms, not water | E6 |
| F14 | `ladder.one_cell` with the tier COPIES | A2 |

#### H1. The sibling design: what D.1 now says

Where: the front matter, the line on the water cube's design (base line 6).
Reason: D.1 is rewritten (change D1): it no longer lists eighteen differences with one choice each; it says the two pages share one reader kit and what each keeps.
Source: change D1; `docs/water-cube/cube.mjs` (untracked, read only)

~~~~old
The sibling design `/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` (the water cube's port) was read whole after it appeared; D.1 lists every place where the two designs name one thing differently, with one choice for each.
~~~~
~~~~new
The sibling design `/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` (the water cube's port) was read whole after it appeared; D.1 says what the two pages share, one reader kit, and what each keeps.
~~~~

#### H2. The revision, named in the front matter

Where: after the line on the sibling design (base line 6).
Reason: A reader of the revised design sees what it was revised against.
Source: `engine/kernel/SPEC_READER.md` (FROZEN 2026-12-21, commit `9c0d833d`); `tiers-and-water.check.md` (STANDS-WITH-FIXES)

~~~~after
The sibling design `/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` (the water cube's port) was read whole after it appeared; D.1 lists every place where the two designs name one thing differently, with one choice for each.
~~~~
~~~~new
Revised on 2026-12-21 against the frozen reader contract `engine/kernel/SPEC_READER.md` ("The kernel, tier READER", FROZEN 2026-12-21, committed at `9c0d833d`, sha256 `e1f4275235c08531016ec6f44429b3e98fc6372867ccd0b77aff098a9e1eb62a`), against `/tmp/claude-0/s/139123152730/scratchpad/design/tiers-and-water.md` with its check (STANDS-WITH-FIXES, 16 faults, every fix taken), and against the paper's lines on the tier (`papers/one_walk/one_walk.tex:787, 881-893, 1972`). The changes are listed in `/tmp/claude-0/s/139123152730/scratchpad/design/world-model-delta.md`.
~~~~

#### H3. The place: the kernel's hop word and the situation language's position

Where: the words used with one meaning, "place" (base line 14).
Reason: The frozen contract has no `rd_phase`; a tier's place is the `hop` word of its record, and `rd_hop` returns tier 0's. A reader has two places, where it began and where it looks. The situation language's position is named with its rule for `at`.
Source: `engine/kernel/SPEC_READER.md` section 2 (the tier record, offset 4), 3.4, 4.4; `standard/HSL-DRAFT.md:270, 430-433`

~~~~old
- **place**: a position in the beat, `0` to `14` in the kernel (`rd_phase()`), `1` to `15` in a declaration's `position.at`. Place `p` means "after `p` completed steps". The faces of the beat are places `0`, `5`, `10`.
~~~~
~~~~new
- **place**: a position in the beat, `0` to `14` in the kernel (a tier's `hop` word, "the tier's place in its own beat, 0 to 14: the hop it takes next", `engine/kernel/SPEC_READER.md` section 2; `rd_hop` and `rd_hop_inv` return tier 0's), `1` to `15` in a declaration's `position.at` (`at = p` for `p` from `1` to `14`, and `at = 15` for `p = 0` after a whole beat; "A place is a whole number from 1 to the cycle's `length`", `standard/HSL-DRAFT.md:270`). Place `p` means "after `p` completed steps". The faces of the beat are places `0`, `5`, `10`. A reader has two places: the place at which it began, tier 0's `hop` when `rd_sync` is called (`SPEC_READER.md` 4.4), and the place at which it looks (B.2).
~~~~

#### H4. The tier: the frame and the width each from its own line

Where: the words used with one meaning, "tier `j`" (base line 15).
Reason: Ruling 2.37 (d) at lines 881-882 gives the frame only. The width comes from part (e) and the steps (lines 884-885, 891), and RIPPLES-1 states both. This is check fault F11. The register's sense is defined apart (A.1a).
Source: `papers/one_walk/one_walk.tex:881-885, 891`; `conformance/omega/RIPPLES1_STAKE.md:47-48`; check F11

~~~~old
- **tier `j`**: a reader whose cell is `3^j` cells and whose frame is `3^j` frames (Ruling 2.37 (d), `papers/one_walk/one_walk.tex:881`).
~~~~
~~~~new
- **tier `j`**: a reader whose cell is `3^j` cells and whose frame is `3^j` frames. The frame is Ruling 2.37 (d): "a frame of tier $j$ is $3^j$ frames" (`papers/one_walk/one_walk.tex:881-882`). The width is in part (e), a named hypothesis on the first frame's horizon, "A scale of $3^s$ cells fits it exactly when $s \le 1$: the cell and the three-cell step, not nine cells" (`:884-885`), and in the steps, "tier one, the three-cell step" (`:891`). RIPPLES-1 states the two together: "C6's tiers, which run `3^j` frames over blocks `3^j` cells wide, so every tier keeps one tier-cell per tier-frame" (`conformance/omega/RIPPLES1_STAKE.md:47-48`). This is the paper's sense of the word, and the only one the page shows. The register's sense, and where the two meet, are in A.1a.
~~~~

#### A1. The model in one paragraph: the place where the reader began

Where: A.1, the one paragraph (base line 28).
Reason: The frozen contract's law depends on where a reader began (`rd_sync`), not only on where it looks.
Source: `engine/kernel/SPEC_READER.md` 4.4 and section 10, "It states", item 3

~~~~old
The page shows one object, the walk of One walk on a box of half-cell sites, and nothing else. A reader looks at it. The reader has a width (its cell is `3^j` cells), a place in the beat at which it looks, and a budget it states. The walk carries its own reader as well, the two-state record of Definition 1.8, which is kept or let go and which reads after the travel or before it. What the page draws is computed by the kernel from the walk's state and from the reader: every block of 27 sites is one site for the reader one tier up, with the norm the block keeps and the norm it drops. The reader's width and place change what is drawn and what is reported as dropped; they change no byte of the walk. The walk's own reader changes the walk, because a read is a meeting. Ten stations follow the ten movements of the paper's afterword; each is a kernel run, with the paper's statement, its mark, and for an identification its test and its Killed by line. Where a reader asks for what the kernel does not hold, the page refuses by name and names the run that would lift the refusal.
~~~~
~~~~new
The page shows one object, the walk of One walk on a box of half-cell sites, and nothing else. A reader looks at it. The reader has a width (its cell is `3^j` cells), a place in the beat at which it began to read, a place at which it looks, and a budget it states. The walk carries its own reader as well, the two-state record of Definition 1.8, which is kept or let go and which reads after the travel or before it. What the page draws is computed by the kernel from the walk's state and from the reader: every block of 27 sites is one site for the reader one tier up, with the norm the block keeps and the norm it drops. The reader's width and place change what is drawn and what is reported as dropped; they change no byte of the walk. The walk's own reader changes the walk, because a read is a meeting. Ten stations follow the ten movements of the paper's afterword; each is a kernel run, with the paper's statement, its mark, and for an identification its test and its Killed by line. Where a reader asks for what the kernel does not hold, the page refuses by name and names the run that would lift the refusal.
~~~~

#### A2. New section A.1a: two senses of tier, and where they meet

Where: after A.1, before "### A.2 The law, exact" (base line 28).
Reason: The lead's question, "The walk defines what is inherited by the tier above", is answered by the stacking theorem. The paper's tier and the register's tier are two things; they meet where the wider walk is the walk again, which is closure, measured, and a priced `tier` owed. This takes check faults F5, F6, F7 and F11.
Source: `papers/one_walk/one_walk.tex:787, 881-893, 1972`; `conformance/omega/RIPPLES1_STAKE.md:47-48, 275-276`; `conformance/omega/RIPPLES1_AMEND1.md:83-86`; `OBJECT.md:29`; `TIERS.md:26-30, 57-58, 94`; `standard/HOLON-DECL.md:173, 190-192`; `lean/CIRISHolon/Tier.lean:38-40`; `lean/CIRISHolon/Tiers.lean:4-11`; `conformance/unify/reader_explore/tier-reader/REPORT.md:11-13, 16, 187`; `engine/kernel/SPEC_READER.md` 4.5, section 8 (G-RD4), section 10; check F5, F6, F7, F11

~~~~after
The page shows one object, the walk of One walk on a box of half-cell sites, and nothing else. A reader looks at it. The reader has a width (its cell is `3^j` cells), a place in the beat at which it looks, and a budget it states. The walk carries its own reader as well, the two-state record of Definition 1.8, which is kept or let go and which reads after the travel or before it. What the page draws is computed by the kernel from the walk's state and from the reader: every block of 27 sites is one site for the reader one tier up, with the norm the block keeps and the norm it drops. The reader's width and place change what is drawn and what is reported as dropped; they change no byte of the walk. The walk's own reader changes the walk, because a read is a meeting. Ten stations follow the ten movements of the paper's afterword; each is a kernel run, with the paper's statement, its mark, and for an identification its test and its Killed by line. Where a reader asks for what the kernel does not hold, the page refuses by name and names the run that would lift the refusal.
~~~~
~~~~new

### A.1a Two senses of tier, and where they meet

The record uses the word "tier" in two senses. They meet at one place, and the page says which sense it shows.

**The paper's tier.** A reader whose frame is `3^j` frames: "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once: by the end of tier $m$'s beat every tier below has ended its own" (Ruling 2.37 (d), `papers/one_walk/one_walk.tex:881-882`). Its width is `3^j` cells: part (e), a named hypothesis on the first frame's horizon, says "A scale of $3^s$ cells fits it exactly when $s \le 1$: the cell and the three-cell step, not nine cells" (`:884-885`), and the steps name "tier one, the three-cell step" (`:891`). RIPPLES-1 states the width and the frame together, "C6's tiers, which run `3^j` frames over blocks `3^j` cells wide, so every tier keeps one tier-cell per tier-frame" (`conformance/omega/RIPPLES1_STAKE.md:47-48`), and the factor is three because an isotropic tier needs a whole number of beats, "and `3` is the smallest" (`conformance/omega/RIPPLES1_AMEND1.md:83-86`). The paper's prose has the word at three places: Ruling 2.37 (`:881-893`), and "tier by tier" of the hand-written kernel against its reference (`:787`, `:1972`), which is the kernel's sense in the table below.

**The register's tier.** "A tier is a Closed view of the tier below that its consumer carries" (`OBJECT.md:29`). Closed and carried are both measured (`TIERS.md:26-30`). The `tier` standing owes "TWO things: a closure certificate, and a `price` that reads carried for the consumer named in `carried_by`" (`standard/HOLON-DECL.md:173`), and one row of the register holds it, the fluid element (`:190-192`). "What is shared across tiers is the procedure, not the law" (`TIERS.md:57`).

**Where they meet: what the tier above inherits.** The stacking theorem: "a tier over a tier is a tier — the coarse tier's fine step must be the fine tier's coarse update, and the composite certificate is `closed_comp`" (`lean/CIRISHolon/Tier.lean:38-40`). The tier above inherits the tier below's coarse update as its own step. On the free walk that update is the walk itself at three times the cell. The 27-to-1 view of a frame driven by whole steps of three is the frame one tier up, "measured `4.4e-17` to `7.9e-17` on random states, L = 6, 12, 18" (`conformance/unify/reader_explore/tier-reader/REPORT.md:11`); on the frozen contract this is gate G-RD4, `ForcedThree.tripled_is_driven` on the kernel (`engine/kernel/SPEC_READER.md` section 8; the prototype's largest distance `4.417e-16` over 18 cases, `0.0073` of its bar). Over the beat, "the coarse reader's walk is the same walk at three times the cell, and nothing else" (`REPORT.md:12`). So the paper's tier above is **a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8).** The closure is measured and the price is not: "the discarded norm is a bound, not the price" (`REPORT.md:13`), and the price "takes both tiers run side by side to read it" (`REPORT.md:187`). The frozen contract holds the instrument, `rd_defect(j)`: `sqrt(res0 / res1)` "is the distance between what the tier sees of the fine walk and what its own walk made of what it saw, per unit of kept norm" (`SPEC_READER.md` 4.5). In the limit the price is one number for every tier: "`eps_j -> eps_infinity + O(3^-j)` for any massless walk: the ladder of closed views has a fixed point, and every tier pays the same closure price in the limit. **Equal price per tier is forced.**" (`RIPPLES1_STAKE.md:275-276`).

**Where they part.** With the kernel's encounter on, the tier map does not close as the encounter stands: "The fd_* encounter does not scale with the tier as it stands" (`REPORT.md:16`). The price over one fine beat, side 18 to 6, is `0.2207` with the coarse pulse at the same angle and `1.203e-2` with it tripled at mix `0.25`; at mix 0 tripled the uniform state closes (`8.167e-16`) and a plane wave pays at first order off the y axis, `d / r` `1.0906` along `(0.36, 0.48, 0.8)` and `0.2957` along x at `r = 0.0125` (`SPEC_READER.md` section 10, "It does not state", item 2: "what law a coarse tier's pulse obeys is campaign work, not this contract"). On the register's ladder of matter the law is different on every tier (`TIERS.md:57-58`). That ladder is listed beside the rail (B.1a) and not drawn on it.

**Other things the record calls a tier.** The page writes "tier" in the paper's sense only, with the width beside it ("Tier {j}: your cell is {cells} cells wide"), because the record uses the word for these as well:

| where | a tier is | source |
|---|---|---|
| the kernel's ledger | the rung's index, S0 to S8: tier 0 the walk on one axis, tier 3 the nucleus, tier 5 water | `engine/kernel/SPEC.md:62, 126`; `engine/kernel/SPEC_S3.md:48`; `engine/kernel/SPEC_S5.md:76, 115` |
| the kernel's builds | a built extension: "the kernel's tier COPIES"; "The kernel, tier READER" | `standard/registry/ladder.one_cell.json:5`; `engine/kernel/SPEC_READER.md:1` |
| Lean | "The eight-tier ladder is `stack` applied seven times" | `lean/CIRISHolon/Tier.lean:40`; `lean/CIRISHolon/Tiers.lean:4-11` |
| `TIERS.md` | a row of six, one of them DECLARED: "The ladder is six tiers" | `TIERS.md:71-76, 94` |
| the first frame's rung | "tier j closes at frame j", a clock other than Ruling 2.37 (d)'s | `standard/registry/ladder.the_first_frame.json:5, 33` |
| the observatory | T0 to T6, "each rung = one commuting square, certified" | `conformance/water_observatory/OBSERVATORY_BRIEF.md:44-54` |
| the situation language | a standing word, with one debt added; `tier_above` is a reader kind | `standard/HSL-DRAFT.md:382-387, 414` |
| the sandbox | one of eight scales, Gauge to Cosmic; its tier 3 is "Sandbox" | `engine/crates/holon-sandbox/src/tier.rs:80-88`; `standard/HOLON-DECL.md:435-436` |
| the mesh | "Single tier": one grain floor for every shard | `engine/MESH_DESIGN.md:61-67` |
| the cube page | a render layer, counted from the top: "TIER 1+2" the Navier-Stokes cube, "TIER 3: LIVE 3D mW H₂O MOLECULES" | `docs/water-cube/index.html:614, 688` |

"Tier 3" names four things: the nucleus on the kernel's ledger, the reader 27 cells wide on this page (`4.84423e-34` m), the cube page's mW molecules, and the sandbox's "Sandbox".
~~~~

#### A3. The reader's tuple gains the begin place

Where: A.2, "The reader" (base line 32).
Reason: The begin place `p0` is part of the page's reader: it decides which law the gap shows (A.2) and changes no byte of tier 0's walk.
Source: `engine/kernel/SPEC_READER.md` 4.4; section 10, "It states", item 3

~~~~old
**The reader.** `rho = (j, p, keep, order)` with a stated budget `(cap, eps, px)`.
~~~~
~~~~new
**The reader.** `rho = (j, p0, p, keep, order)` with a stated budget `(cap, eps, px)`.
~~~~

#### A4. A row for the begin place

Where: A.2, the table of the reader's parts, after the row of `p` (base line 37).
Reason: As for the tuple.
Source: `engine/kernel/SPEC_READER.md` 4.4; G-RD5

~~~~after
| `p` place | `0` to `14` | the page's reader | allocation in time: at which place of its own beat the reader looks |
~~~~
~~~~new
| `p0` begin place | `0` to `14`: tier 0's place when the readers began (`rd_sync`) | the page's reader | which law the gap shows: third order begun at a face, second order begun between faces (A.2); it moves no byte and no clock of tier 0 |
~~~~

#### A5. The budget's largest value, on the frozen contract

Where: A.2, the row of `cap` (base line 40).
Reason: `rd_marks_cap()` is not in the frozen contract. `rd_marks` clips its cap to 2,048, the family's buffer; the box's twelve lines are host records in the same buffer. The water cube's largest budget is the same number.
Source: `engine/kernel/SPEC_READER.md` section 6, rules 1 and 9; `docs/water-cube/cube.mjs:63`

~~~~old
| `cap` | blocks, `1` to the kernel's `rd_marks_cap() - 12` (`2036` on the family's buffer of 2048 records, the box's twelve lines taken off) | the page's reader | how many blocks are drawn; past it the reader is shown a wider tier, and what is cut is reported |
~~~~
~~~~new
| `cap` | blocks, `1` to `2036`: the family's buffer holds 2,048 records (`rd_marks` clips its cap to 2,048, `engine/kernel/SPEC_READER.md` section 6, rule 1), less the box's twelve lines; the water cube's largest budget is the same `2036` (`docs/water-cube/cube.mjs:63`) | the page's reader | how many blocks are drawn; past it the reader is shown a wider tier, and what is cut is reported |
~~~~

#### A6. The reader's frame includes the begin place

Where: A.2, the sentence after the table (base line 44).
Reason: As for the tuple.
Source: `OBJECT.md:303`

~~~~old
`j` and `p` and the budget are the reader's frame in the contract's sense (`OBJECT.md:303`, "the observer's frame ≡ allocation, not thinghood"). `keep` and `order` are not: they select which walk is run. The page says so on the control itself (C.7), and a change of `keep` or `order` restarts the scene from its seed.
~~~~
~~~~new
`j`, `p0`, `p` and the budget are the reader's frame in the contract's sense (`OBJECT.md:303`, "the observer's frame ≡ allocation, not thinghood"). `keep` and `order` are not: they select which walk is run. The page says so on the control itself (C.7), and a change of `keep` or `order` restarts the scene from its seed.
~~~~

#### A7. The clock, as the kernel keeps it

Where: A.2, "The clock" (base line 46).
Reason: The kernel keeps every tier's clock in its record and the gate checks it on bits; the coarse tiers start their own clock when the readers begin (`rd_sync`).
Source: `engine/kernel/SPEC_READER.md` section 2 (tier record), 3.4, 4.4; G-RD10; `papers/one_walk/one_walk.tex:881-882`

~~~~old
**The clock.** Let `n` be the count of steps of the finest walk since the seed. Tier `t` has completed `floor(n / 3^t)` steps of its own beat, its place is `floor(n / 3^t) mod 15`, and its frame index is `floor(n / (5 * 3^t)) mod 3`. Tier `t` takes one step of its own walk exactly when `n` becomes a multiple of `3^t`. This is Ruling 2.37 (d) in steps: "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once".
~~~~
~~~~new
**The clock.** Let `n` be the count of steps of the finest walk since the seed, and `n0` the step at which the readers began (`rd_sync`, `engine/kernel/SPEC_READER.md` 4.4; `n0 = 0` unless the reader presses "Begin here", C.7). Tier 0 has completed `n` steps; its place is `n mod 15` and its whole beats `floor(n / 15)` (header word 8). Tier `t >= 1` has completed `floor((n - n0) / 3^t)` steps of its own beat, its place is `floor((n - n0) / 3^t) mod 15`, and its frame index is `floor((n - n0) / (5 * 3^t)) mod 3`. Tier `t` takes one step of its own walk exactly when `n - n0` becomes a multiple of `3^t`: "tier `j` takes one hop of its own beat for every `3^j` fine hops, on the fine hop that completes the count" (`SPEC_READER.md` 3.4). The kernel keeps these clocks in each tier's record (`hop`, `sub`, `period`), and gate G-RD10 checks them on bits with the readers begun at `n = 0`: `hop_j = floor(n / 3^j) mod 15`, `sub_j = n mod 3^j`, `beats = floor(n / 15)`. This is Ruling 2.37 (d) in steps: "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once".
~~~~

#### A8. The dropped share is not clamped

Where: A.2, "The view", the line of `D_c` (base line 53).
Reason: The frozen contract does not clamp `D_c`: the identity holds on bits, and a clamp is the host's where it draws.
Source: `engine/kernel/SPEC_READER.md` 4.1 and the table of cuts ("a clamp on `D`")

~~~~old
D_c(X,Y,Z) = max(0, W_c - |a_c|^2)                                                    (never negative on paper; rounding can leave -1e-17, so the kernel clamps)
~~~~
~~~~new
D_c(X,Y,Z) = W_c - |a_c|^2                                                            (the rounded difference, not clamped: D_c = W_c - sq(a_c) holds on bits, SPEC_READER 4.1; a block that drops nothing can read a rounding below 0, and the host clamps where it draws)
~~~~

#### A9. The block origin and the whole norm, on the frozen contract

Where: A.2, "Stacked" (base line 56).
Reason: The contract adds `rd_set_origin` and gates an origin as a translation; `fd_norm2` reads the family's own field, which is not the reader's tier 0.
Source: `engine/kernel/SPEC_READER.md` section 2 ("The family's field globals ... are the `fd_` field's alone"), 4.3, 4.5, 5.2; G-RD6(d)

~~~~old
Stacked: tier `t+1`'s `a` is the same sum over tier `t`'s `a`; its `W` is the sum of tier `t`'s `W`. Block origin `(0,0,0)`; children in raster order, x fastest. Summed over the box: `kept_t = sum |a|^2`, `whole = sum W = fd_norm2()`, `dropped_t = whole - kept_t`.
~~~~
~~~~new
Stacked: tier `t+1`'s `a` is the same sum over tier `t`'s `a`; its `W` is the sum of tier `t`'s `W`. Block origin `(0,0,0)`, the kernel's own after `rd_init` (`rd_set_origin(j, ox, oy, oz)` moves tier `j`'s blocks by 0 to 2 sites of the tier below, and an origin is a translation, G-RD6(d); the page keeps origin 0, O4); children in raster order, x fastest. Summed over the box: `kept_t = sum |a|^2`, `whole = sum W` (`res2` of `rd_defect(j)`, or `res0` of `rd_mode(0, 0, 0, 0, 0)`, the density at wave vector zero; the family's `fd_norm2()` reads the family's own field, which is not the reader's tier 0), `dropped_t = whole - kept_t`.
~~~~

#### A10. The object: the allocator is the host's until an amendment

Where: A.2, the lead-in to the allocator (base line 58).
Reason: The frozen contract cut the mixed-tier allocator from the kernel and names the host as its place until an amendment brings it back as `rd_scene`.
Source: `engine/kernel/SPEC_READER.md` section 10, the table of cuts, first row

~~~~old
**The object the reader is shown** at step count `n` is the list of marks the kernel writes from the view at tiers `j` to `T` (`T` the highest tier the box holds), by this allocator (the kernel's `rd_marks`, A.4):
~~~~
~~~~new
**The object the reader is shown** at step count `n` is the list of marks written from the view at tiers `j` to `T` (`T` the highest tier the box holds, header word 4 less one), by this allocator. The frozen contract cut the mixed-tier allocator from the kernel ("it is the pages' own law, and it has not been run in WebAssembly", `engine/kernel/SPEC_READER.md` section 10, the table of cuts); until the amendment that brings it back as `rd_scene`, the host's `allocate()` runs it over the kernel's view records and writes each record into the kernel's mark buffer through the family's `rs_put52` (A.4, K6; C.3):
~~~~

#### A11. The gap's row names the place where the readers began

Where: A.2, the table of the price's three numbers, the row of the gap (base line 73).
Reason: The frozen contract's law has the order at the tier's frame ends depend on the place where the readers began: third begun at a face, second begun between faces. The row said third order at every frame end.
Source: `engine/kernel/SPEC_READER.md` section 10, "It states", item 3; G-RD5

~~~~old
| **gap** (the realised cost) | `|view_j - own_j| / |view_j|`: how far the tier's own walk is from the view of the finest walk | read live while both run. At the tier's own frame ends it is third order in the wave number; at every other place it is first order (numbers below). |
~~~~
~~~~new
| **gap** (the realised cost) | `|view_j - own_j| / |view_j|`: how far the tier's own walk is from the view of the finest walk | read live while both run. At the tier's own frame ends it is third order in the wave number when the readers began at a face (places 0, 5, 10) and second order when they began between faces; at every other place it is first order (numbers below). |
~~~~

#### A12. The law: the free walk's, with the place where the reader began

Where: A.2, the sentence that states the gap law (base line 85).
Reason: The frozen contract states the free walk's law by the place where the reader began: third order begun at a face, second order begun between faces (G-RD5, which syncs at all fifteen places). Looked at between its own frame ends, a tier's walk is first order from the view. The limit is RIPPLES-1's, for any massless walk, and it is stated as such, not as the walk's (check F6).
Source: `engine/kernel/SPEC_READER.md` 4.4, section 8 (G-RD5), section 10, "It states", item 3; `conformance/unify/reader_explore/tier-reader/REPORT.md:7, 14`; `conformance/omega/RIPPLES1_STAKE.md:275-276`; check F6

~~~~old
So the law the page states is: **a tier's own walk agrees with its view at the ends of the tier's own frames, to the third power of the wave number, and exactly along a direction of the grid; between frame ends the view is still exact as a view, and the tier's own walk does not describe it.** The values agree with the tier-reader explorer's `30.9561`, `31.2935`, `35.5`, `32.94` and `853` (its REPORT, same path as above).
~~~~
~~~~new
So the law the page states is the free walk's (theta 0: "the encounter is the identity", `conformance/unify/reader_explore/tier-reader/REPORT.md:7`), in two parts. **Where the reader began.** A tier's readers begin at `rd_sync` ("The readers begin ... A reader's phase is tier 0's `hop` at the call", `engine/kernel/SPEC_READER.md` 4.4). **Begun at a face of the beat (place 0, 5 or 10), a tier's own walk agrees with its view at the end of its own frame to the third power of the wave number, and exactly along a direction of the grid; begun between faces, to the second power** (`SPEC_READER.md` section 10, "It states", item 3; gate G-RD5; regime: side 18 to 6, plane waves, `r` from `0.0125` to `0.4` radians a site). G-RD5's pins at `r = 0.0125`: `d / r^3` begun at place 0 is `0.0000` along `(1,0,0)`, `27.1913` along `(1,1,0)`, `31.2935` along `(1,1,1)`, `23.7702` along `(2,1,-1)` and `30.9561` along `(0.36, 0.48, 0.8)`; along `(0.36, 0.48, 0.8)`, `d / r^2` begun at places 1 to 14 is `3.7683`, `5.8666`, `5.6707`, `4.3053`, `0.3873`, `5.3620`, `4.3558`, `3.7106`, `4.7467`, `0.3858`, `5.6817`, `4.7814`, `5.3219`, `5.8464`, and the two small values at the faces 5 and 10 are `d / r^3` of `30.98` and `30.86`. Its order note, log2 of `d(2r) / d(r)` at `r = 0.0125` and `0.00625`: begun at place 0, `2.998` and `3.000`; at 5, `3.000` and `3.000`; at 10, `2.994` and `2.998`; at 1, `1.903` and `1.951`; at 2, `2.030` and `2.014`; at 7, `2.105` and `2.055`. **Where the reader looks.** Between the ends of its own frames the view is still exact as a view, and the tier's own walk does not describe it: first order, `0.72 r` to `1.31 r` (`REPORT.md:14`), and the table above shows `0.36 r` to `1.8227 r`. **In the limit, for any massless walk,** equal price per tier is forced: "`eps_j -> eps_infinity + O(3^-j)` for any massless walk" (`conformance/omega/RIPPLES1_STAKE.md:275-276`). The page states this law for the free walk and no law for the walk with its encounter (below). The values agree with the tier-reader explorer's `30.9561`, `31.2935`, `35.5`, `32.94` and `853` (its REPORT, same path as above).
~~~~

#### A13. The encounter's numbers, with the contract's words

Where: A.2, the paragraph on the gap with the read or an encounter on (base line 87).
Reason: The frozen contract lists the encounter's tier map among what it does not state, with the mix-0 numbers beside the two the paragraph gives.
Source: `engine/kernel/SPEC_READER.md` section 10, "It does not state", item 2; `conformance/unify/reader_explore/tier-reader/REPORT.md:16`

~~~~old
The gap is defined on the free walk only. With the read on, or with an encounter, the page shows the view and the dropped share and refuses the gap by name (R5 below): the tier-reader explorer ran the present encounter under the tier map and found no choice of angle and mix that closes it off the y axis (`0.2207` at the same angle, `1.203e-2` with the angle tripled at mix `0.25`), and the paper's read under the tier map is run O1 (F.3).
~~~~
~~~~new
The gap is defined on the free walk only. With the read on, or with an encounter, the page shows the view and the dropped share and refuses the gap by name (R5 below): the tier-reader explorer ran the present encounter under the tier map and found no choice of angle and mix that closes it off the y axis (`0.2207` at the same angle, `1.203e-2` with the angle tripled at mix `0.25`; at mix 0 tripled, `8.167e-16` on the uniform state and a first-order price off the y axis, `d / r` `1.0906` along `(0.36, 0.48, 0.8)` and `0.2957` along x at `r = 0.0125`; the frozen contract states none of it as a law: "what law a coarse tier's pulse obeys is campaign work, not this contract", `engine/kernel/SPEC_READER.md` section 10, "It does not state", item 2), and the paper's read under the tier map is run O1 (F.3).
~~~~

#### A14. What stays the same, with the begin place

Where: A.2, "What stays the same" (base line 89).
Reason: `rd_sync` moves no byte of tier 0's field.
Source: `engine/kernel/SPEC_READER.md` 4.4

~~~~old
**What stays the same.** The field's bytes after `n` steps from a seed are the same for every `(j, p, cap, eps, px)`. The page's gate checks this by digest (C.9, G-W7).
~~~~
~~~~new
**What stays the same.** The field's bytes after `n` steps from a seed are the same for every `(j, p0, p, cap, eps, px)`. The page's gate checks this by digest (C.9, G-W7).
~~~~

#### A15. R3's lifts: the kernel half is in the contract; the mesh's rule is its ground

Where: A.3, the row of R3, its last cell (base line 99).
Reason: Side 54 with four tiers is in the frozen contract and gated. What is owed is the gap law over three maps. The refusal rests on the mesh's rule that a certificate does not cross a re-root.
Source: `engine/kernel/SPEC_READER.md` 3.3, G-RD3, G-RD11; `engine/MESH_DESIGN.md:61-67`; `tiers-and-water.md` section 8, item 7

~~~~old
| R3 `outside-the-window` | the reader asks for a tier the box does not hold (above `b + T`, or below the base tier `b`) | the view asked is refused and the page re-seats (B.1). Going wider: "This box holds {tiers} tiers. Re-seated: the same walk, with a cell three times as wide." Going finer: "This box holds nothing finer than its sites. Re-seated: the same walk, with a cell a third as wide." | a box of side 54 with four tiers, and the stacked gap law over three maps (run owed, F.3 O5) |
~~~~
~~~~new
| R3 `outside-the-window` | the reader asks for a tier the box does not hold (above `b + T`, or below the base tier `b`) | the view asked is refused and the page re-seats (B.1). Going wider: "This box holds {tiers} tiers. Re-seated: the same walk, with a cell three times as wide." Going finer: "This box holds nothing finer than its sites. Re-seated: the same walk, with a cell a third as wide." | the stacked gap law over three maps (run owed, F.3 O5); the kernel half, side 54 with four tiers, is in the frozen contract (`rd_init` 3.3, run by G-RD3 and G-RD11). The ground of the refusal: "a certificate earned on one side of a re-root states nothing on the other" (`engine/MESH_DESIGN.md:61-63`) |
~~~~

#### A16. R5's lifts, with the measured reason

Where: A.3, the row of R5, its last cell (base line 101).
Reason: The encounter's tier map is measured open; the numbers stand beside the refusal.
Source: `conformance/unify/reader_explore/tier-reader/REPORT.md:16`; `engine/kernel/SPEC_READER.md` section 10, "It does not state", item 2; `tiers-and-water.md` section 8, item 5

~~~~old
| R5 `no-own-walk` | the gap is asked with the read or an encounter on | "With the read on, the wider reader's own walk against this view is a run owed." | the read under the tier map (run owed, F.3 O1) |
~~~~
~~~~new
| R5 `no-own-walk` | the gap is asked with the read or an encounter on | "With the read on, the wider reader's own walk against this view is a run owed." | the read under the tier map (run owed, F.3 O1). The measured reason for the encounter: one fine beat under the tier map leaves `0.2207` with the coarse pulse at the same angle and `1.203e-2` with it tripled at mix `0.25` (`conformance/unify/reader_explore/tier-reader/REPORT.md:16`; `engine/kernel/SPEC_READER.md` section 10, "It does not state", item 2) |
~~~~

#### A17. R7 fires at boot, on the one ABI

Where: A.3, the row of R7 (base line 103).
Reason: Every station calls names of one `ABI`, which the kit checks whole at boot (the water cube's `missingExport`). A kernel that lacks one name runs nothing. The census of the tier is its gate G-RD0.
Source: `docs/water-cube/cube.mjs:185-192, 217-218`; `engine/kernel/SPEC_READER.md` section 7, G-RD0

~~~~old
| R7 `no-export` | the kernel lacks an export a scene needs | "The kernel on this page does not have {name}. This scene is not shown." | the kernel tier's own gate for that export |
~~~~
~~~~new
| R7 `no-export` | at boot: the pinned kernel lacks a name of the kit's `ABI`, or a name there takes another count of arguments (C.3). Every station calls the one `ABI`, so R7 stops the page, not one station | "The kernel on this page does not have {name}. Nothing is run." | the kernel tier's census, G-RD0: 59 exports in the order of `engine/kernel/SPEC_READER.md` section 7 |
~~~~

#### A18. R9's lifts: the one pin

Where: A.3, the row of R9, its last cell (base line 105).
Reason: The kit holds one pin for both pages (D.1).
Source: change D1; `engine/kernel/SPEC_READER.md` G-RD0

~~~~old
| R9 `digest` | the fetched kernel's size or sha256 is not the pinned one | "The kernel's bytes do not match the pinned digest. Nothing is run." | the served copy made equal to `engine/kernel/kernel_reader_simd.wasm` (G-W0) |
~~~~
~~~~new
| R9 `digest` | the fetched kernel's size or sha256 is not the pinned one | "The kernel's bytes do not match the pinned digest. Nothing is run." | the served copy and the kit's one pin made equal (G-W0); when the tier ships, both are `engine/kernel/kernel_reader_simd.wasm`'s |
~~~~

#### A19. The cube host's refusal names

Where: A.3, the paragraph under the table (base line 110).
Reason: The kit's `Refusal` is the water cube host's, with its three names.
Source: `docs/water-cube/cube.mjs:179-181`

~~~~old
R7 and R9 to R12 are the five conditions the water cube's design names in its A8. R9 and R12 are its words exactly; R7, R10 and R11 name the same conditions in this page's words, because what stays on the page differs (there a table of water's rows, here the paper's record and the reads).
~~~~
~~~~new
R7 and R9 to R12 are the five conditions the water cube's design names in its A8. R9 and R12 are its words exactly; R7, R10 and R11 name the same conditions in this page's words, because what stays on the page differs (there a table of water's rows, here the paper's record and the reads). The kit's `Refusal` carries the cube host's three names, 'digest', 'simd' and 'export' (`docs/water-cube/cube.mjs:179-181`), which this page shows as R9, R10 and R7.
~~~~

#### A20. A.4 replaced: what the page asks of the kernel, on the frozen contract

Where: A.4 whole, from its heading to "Not asked." (base lines 112 to 185).
Reason: The contract is frozen. Its 59 exports carry K1, K3, K4, K5 and K7 as they stand; it cut K2 and the mixed-tier allocator of K6 to the host, by name; it holds the stack and its clocks in one instance, so the plan of several instances is withdrawn; and it lists six things it does not state, each of which the page answers here.
Source: `engine/kernel/SPEC_READER.md:5`, sections 2 to 7, section 8 (G-RD0, G-RD4, G-RD11, G-RD13), section 10 (both lists and the table of cuts); `engine/kernel/SPEC_READER_REVIEW.md`; `docs/water-cube/cube.mjs:270, 332`

Range digest: `befcfb27032bcaf8c190726df9892ed26714201bfec4eb04eac62735f9802ade` (the 74 lines replaced).

~~~~from
### A.4 What the kernel must export
~~~~
~~~~to
**Not asked.** No in-kernel tier clock, no in-kernel branch pair, no zone table. The host's reads (norms, overlaps, the echo, the front, the shares, the gap) are sums over kernel bytes and change nothing; each is listed in C.3 with its formula.
~~~~
~~~~new
### A.4 What the page asks of the kernel, on the frozen contract

The tier is frozen: `engine/kernel/SPEC_READER.md`, "The kernel, tier READER", FROZEN 2026-12-21 after one adversarial review (`engine/kernel/SPEC_READER_REVIEW.md`: FIX-THEN-FREEZE, 0 blockers, 8 faults, 13 notes), committed at `9c0d833d`. It "is committed before any fragment, reference, host or pin of the tier is in the repository" (`SPEC_READER.md:3`). It names the module `engine/kernel/kernel_reader_simd.wasm`, built by `engine/kernel/build_reader_simd.sh` from the relational SIMD family's three fragments and two of its own: 59 exports (the family's 42 and 17 of its own), 549 pages, 35,979,264 bytes, zero imports (G-RD0). It names the reference `engine/kernel/reader_ref.mjs`, "written from this text by a second author who does not read the fragments, bit for bit". Neither file is in the worktree at `a1e2dd82`; putting the tier into the repository is the build's first task (F.4). "A Rust referee (`engine/crates/holon-kernel-ref/src/reader.rs`) is owed and is not part of this contract's freeze; the tier ships after it (G-RD12)" (`SPEC_READER.md:5`). The prototype's bytes are served today, untracked, at `docs/holon-draw/kernel_reader_simd.wasm`: 18,362 bytes, sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`, G-RD0's prototype pin. The contract names this page as one of the two that draw from the tier (`SPEC_READER.md:5`). The page asks for no export beyond the 59.

**One instance holds the stack.** `rd_init(L, T + 1, 0, 1, 0, -1/3, 0)` makes the tiers of sides `L`, `L/3`, ... in one module (`T + 1 = tiersFor(L)`, C.3). No tier takes the pulse (`encmask` 0) and theta is 0, so the walk is free; this is the water cube's start (`docs/water-cube/cube.mjs:270`). The host writes the seed into tier 0's field at `rd_field_ptr(0)` (96 bytes a site, component `c = 3*spin + copy` at offset `16 c`, real then imaginary; `SPEC_READER.md` section 2) and sets the box's twist with the family's `fd_set_twist`, one twist for the module. `rd_sync()` begins the readers: every tier above 0 is set from its view and its clock to place 0, and tier 0 is left as it is (4.4). `rd_hop(n)` and `rd_hop_inv(n)` step every tier on its own clock (3.4; G-RD10). `rd_defect(j)` gives the gap, `sqrt(res0 / res1)`, and the kept share, `res1 / res2` (4.5). The first version of this section ran several instances of one binary, with the clock and the seating in the host; the kernel now holds the clock and the seat, gated, and that plan is withdrawn. The reader's two branches are two instances: "An instance is one branch; the reader's record is host arithmetic over two instances" (`SPEC_READER.md` section 10, "It does not state", item 4). Two instances hold 71,958,528 bytes.

**The seven asks, and what the frozen contract gives for each.** The names K1 to K7 stay, as the names of the asks.

| ask | on the frozen contract | the page's check |
|---|---|---|
| K1 the read, one branch an instance | `rd_read(j, nx, ny, nz, angle)` (5.4): `cos(angle) psi - i sin(angle) (n.sigma) psi` at every site; "the host passes `angle = eps * theta` after the hops it reads at. The cadence and the order of travel and read are the host's." The page passes colour's axis as `(1, 1, 1)`, which the kernel normalises; an axis shorter than `1e-150`, `(0, 0, 0)` among them, is refused with code 2 (G-RD11). Order `tr` is `rd_hop(1)` then `rd_read`; order `rt` is `rd_read` then `rd_hop(1)`; `every = 1` reads at every step, `every = 5` after the frame's last step (`tr`) or before its first (`rt`). G-RD13(d) reads `0.885684 + 0.045337 i` for spin up after fifteen `rd_hop(1)`, each followed by `rd_read(0, 1, 1, 1, eps * pi/60)` on two instances, side 28, with the spreads `1.280761`, `2.088295`, `1.253129` | G-W9 |
| K2 the mirror | cut from the kernel: "the mirror is a byte rule on the field and a negated twist, both reachable"; the host's `(u, d) <- (conj d, -conj u)` on the bytes at `rd_field_ptr(0)`, and `fd_set_twist` negated (section 10, the table of cuts) | G-W10 |
| K3 unit moves | cut: "`rd_shift` is both". `rd_shift(0, a, 1, 0)` is one unit move of tier 0 and moves no clock (3.5). The page shows a double step as two unit moves: it keeps the field's bytes, takes `rd_shift(0, a, 1, 0)` twice with a picture after each, writes the kept bytes back at `rd_field_ptr(0)`, and takes `rd_hop(1)`, so the walk is the clocked walk's bytes | G-W4 |
| K4 whole steps of three | cut, the same row. After `rd_sync`, `rd_shift(0, a_h, 3 w_h, 0)` and `rd_shift(1, a_h, w_h, 0)` for the steps `h` of a frame are gate G-RD4's calls; `rd_defect(1)` is the gap, within `(95 kappa + 41) u` with `kappa = sqrt(res2 / res1)` and `u = 2^-53` | G-W6, part two |
| K5 the view | `rd_view()` (4.2) takes the views of every tier; `rd_view_ptr(j)` (3.6); a view record is 192 bytes, `a_c` at `16 c`, `W_c` at `96 + 8 c`, `D_c` at `144 + 8 c` (section 2); `D_c` is not clamped (4.1); `rd_set_origin` moves a tier's blocks (4.3); the count of tiers is header word 4 | G-W5 |
| K6 marks at the reader's tier | `rd_marks(cap, j, what, scale)` (section 6) writes one tier's marks, heaviest first; a host finds the tier that fits a budget with count-only calls and appends its own records with the family's `rs_put52` before `rs_marks_end()` (rule 9). The mixed-tier allocator of A.2 was cut: "Until then a page's host allocates from the view records of section 4 and appends its marks through the family's `rs_put52`" (the table of cuts). The page's `allocate()` (C.3) does that, between `rs_marks_begin(cap)` and `rs_marks_end()`. Its way back into the kernel is "a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment", whose second branch needs "249 pages more, 798 in all"; that amendment is the lead's choice | G-W8, G-W17 |
| K7 the table and the count | `rd_hopcode(p)` (3.6), the code `4 axis + weight` of the table of 3.2; whole beats are header word 8 | G-W1 |

**What the contract does not state, and what the page does with each** (`SPEC_READER.md` section 10, "It does not state"):

1. "A viscosity, a rent or a return." The page's rent chip (A.2) is a host read of the kept share over a beat of the free walk. It is not the stakes' rent and is not named as one.
2. "That the tier map closes under the present pulse." The page runs the free walk only (`encmask` 0, theta 0) and refuses the gap with the read on (R5).
3. "Water. No export names an atom or a molecule." The page draws no water. The register's rows of matter are listed beside the rail (B.1a) and never drawn.
4. "A kept reader inside the kernel." The reader's record is host arithmetic over two instances (C.3, the branches).
5. "Anything about more than one walker." R6.
6. "A Rust referee, a GPU tier or a native tier." The page ships after the tier, and the tier ships after its Rust referee (F.4).

**Seeds** are host writes at `rd_field_ptr(0)` ("the field is in memory at a stated layout", the table of cuts): one site lit; the uniform pattern; a plane wave of whole mode numbers with the box's twist. The page's pinned seeds use no rounded trigonometry: one site, the uniform pattern, and corner modes whose phases are powers of `i`. **The norm** the page shows is `res0` of `rd_mode(0, 0, 0, 0, 0)` (5.2), as the water cube reads it (`cube.mjs:332`); the family's `fd_norm2` and `fd_set_cell` act on the family's own field, which is not the reader's tier 0 (section 2).

**Not asked.** No in-kernel branch pair, no zone table, no export beyond the 59. The host's reads (norms, overlaps, the echo, the front, the shares) are sums over kernel bytes and change nothing; each is listed in C.3 with its formula.
~~~~

#### B1. A size on the rail is not a tier of the register: the 52 and the 61.16, in both senses

Where: B.1, after the landmarks and the two horizon positions (base line 225).
Reason: The rail marks no matter (line 213 stands). The O-H bond and its stretch fall at different tiers of the paper's sense, and at no tier of the register's; a later marker of matter carries both numbers. This takes check fault F12 (61.16, not 61.17) and the answer's section 8, item 3.
Source: `conformance/omega/FRAME_SUMMARY.txt:27-28`; `engine/crates/holon-chem/tests/water.rs:15`; `conformance/water_observatory/CENSUS_PREREG.md:111-113`; `conformance/water_observatory/RUNG2_RESULTS_A2.md:121-122`; `engine/SCAFFOLD.md:498`; `TIERS.md:74`; `standard/registry/tiers.fluid_element.json:211`; `conformance/water_observatory/RESPONSE1_PREREG.md:79`; `conformance/unify/reader_explore/kinetic/REPORT.md:9, 109`; `conformance/unify/reader_explore/tier-reader/REPORT.md:12`; `docs/water-cube/cube.mjs:171`; the arithmetic `/tmp/claude-0/s/139123152730/scratchpad/work/world-model-delta/units.mjs`; check F12

~~~~after
The last two positions were printed this session from the record's two counts: `127.6062` and `127.7784`, with `(n/N)^2 = 0.685000`. Both lie between the rail's last tier and the refused one.
~~~~
~~~~new

**A size on the rail is not a tier of the register.** The rail counts the paper's tier, a width of `3^j` cells and a frame of `3^j` frames together (A.1a). A size and a time of matter fall at different places on it, so a marker of matter on a later rail carries both numbers, and no number on the rail counts a closed view of the register (B.1a). The O-H bond and its stretch, in both senses (computed from the record's numbers with the cell and the frame of `conformance/omega/FRAME_SUMMARY.txt:27-28`, by the kit's `tierOfLength` and `tierOfTime`, C.3):

| what | the record's number | the paper's sense: its tier | the register's sense |
|---|---|---|---|
| the O-H bond, by length | `0.957` Å (`engine/crates/holon-chem/tests/water.rs:15`: "labelled context and nothing is scored against them") | `51.8255`: `5.3340e24` cells; `3^52` cells is `1.15922e-10` m and `3^51` cells `3.86407e-11` m. The water cube's `52` is this, rounded (`docs/water-cube/cube.mjs:171`) | no tier: the register counts closed views carried, and no count of them gives 52, nor three (B.1a) |
| the O-H stretch, by time | `9.12` fs (`conformance/water_observatory/CENSUS_PREREG.md:111`) | `61.1646`: `1.52389e29` frames; `3^61` frames is `7.61092e-15` s and `3^62` frames `2.28328e-14` s | no tier: "a period belongs to the coupling that measured it, never to nature and never to the engine" (`conformance/water_observatory/RUNG2_RESULTS_A2.md:121-122`) |

The two do not meet in one reader. A reader one bond wide (tier `51.83`) has a frame of `3.19221e-19` s, and the stretch is `28,569.6` of its frames. A reader whose frame is one stretch (tier `61.16`) is `2.7341e-6` m wide. The two tiers are `9.3391` apart. Water's other times sit from tier `59.9866` (the 2.5 fs step of S5, `engine/SCAFFOLD.md:498`) through `61.9195` (the bend, 20.9 fs) and `64.8710` (the free rotation at 300 K, 535 fs; both `CENSUS_PREREG.md:112-113`), `65.2751` and `65.3381` (the census's 834 fs and the 893.8 fs held, `TIERS.md:74`), to `65.4403` (1 ps, `standard/registry/tiers.fluid_element.json:211`). Water's sound, `1,497` m/s (`conformance/water_observatory/RESPONSE1_PREREG.md:79`), is `2.00262e5` under one cell a frame, `11.1116` tiers; at 20 °C, `1,482` m/s (`conformance/unify/reader_explore/kinetic/REPORT.md:109`), `11.1208` tiers. The kinetic explorer says the same of its walker gas: "No tier reads both water's `nu` and water's sound" (`REPORT.md:9`). And the free walk at tier 52 is the walk (`conformance/unify/reader_explore/tier-reader/REPORT.md:12`): a reader there reads the walk at `1.16` Å, not a molecule.
~~~~

#### B2. The window: side 54 in the contract, and the mesh's rule at a re-seat

Where: B.1, "The window and the base" (base line 227).
Reason: The frozen contract takes side 54 with four tiers; no station uses it, and the gap law over three maps is owed (O5). A re-seat carries no certificate across it, by the mesh's rule; this is the ground of R3.
Source: `engine/kernel/SPEC_READER.md` 3.3, G-RD3, G-RD11; `engine/MESH_DESIGN.md:61-67`; `tiers-and-water.md` section 8, item 7

~~~~old
**The window and the base.** A kernel box holds a window of tiers: side 18 holds tiers `b`, `b+1`, `b+2` (sides 18, 6, 2); side 24 holds `b`, `b+1` (24, 8); side 12 holds `b`, `b+1` (12, 4); side 6 holds `b`, `b+1` (6, 2). `b` is the base tier, `0` to `127 - T` (`125` on side 18). Inside the window the coarser picture is a function of the finer one, and a move between tiers is a fade. A move past an end of the window **re-seats** the box. Going wider from the top (`j = b + T`): the base becomes `b + 1` and the reader's tier `j + 1`, the top of the new window. Going finer from the base (`j = b`, `b > 0`): the base becomes `b - 1` and the reader's tier `b - 1`, the bottom of the new window. On the tiers' definition the walk at tier `b` is the walk with a cell `3^b` cells wide, so the same seed run for the same count of steps at the new base is the same bytes: a re-seat changes the labels (cells, metres, seconds) and no byte of the kernel's state, `n` stays, and the picture at that end of the window is the same picture. It is shown with the card of R3 and a line of the ledger, and it is never a fade. Nothing is claimed about a pattern finer than the base tier's sites, and a view more than `T` tiers above a box's base is not shown: that is the refusal in R3, and its run owed is O5.
~~~~
~~~~new
**The window and the base.** A kernel box holds a window of tiers: side 18 holds tiers `b`, `b+1`, `b+2` (sides 18, 6, 2); side 24 holds `b`, `b+1` (24, 8); side 12 holds `b`, `b+1` (12, 4); side 6 holds `b`, `b+1` (6, 2); side 54 holds `b` to `b+3` (54, 18, 6, 2), in the frozen contract (`rd_init` 3.3) and used by no station (O5). `b` is the base tier, `0` to `127 - T` (`125` on side 18). Inside the window the coarser picture is a function of the finer one, and a move between tiers is a fade. A move past an end of the window **re-seats** the box. Going wider from the top (`j = b + T`): the base becomes `b + 1` and the reader's tier `j + 1`, the top of the new window. Going finer from the base (`j = b`, `b > 0`): the base becomes `b - 1` and the reader's tier `b - 1`, the bottom of the new window. On the tiers' definition the walk at tier `b` is the walk with a cell `3^b` cells wide, so the same seed run for the same count of steps at the new base is the same bytes: a re-seat changes the labels (cells, metres, seconds) and no byte of the kernel's state, `n` stays, and the picture at that end of the window is the same picture. It is shown with the card of R3 and a line of the ledger, and it is never a fade. Nothing is claimed about a pattern finer than the base tier's sites, and a view more than `T` tiers above a box's base is not shown: that is the refusal in R3, and its run owed is O5. A re-seat carries no price and no gap across it, by the mesh's rule: "a certificate earned on one side of a re-root states nothing on the other" (`engine/MESH_DESIGN.md:61-63`; its Lean witness `GrainFloor.lean` is not in this worktree's `lean/CIRISHolon/`). The page reads the gap and the kept share again after every re-seat.
~~~~

#### B3. New section B.1a: the second ladder, beside the rail; and B.2 retitled

Where: between B.1 and B.2; the heading of B.2 (base line 231).
Reason: The register's tiers are a second ladder, of matter, with its own rule on every row. The page lists them beside the rail and draws none. Water's place is counted each way the check lists, and the verdict is the check's. This takes check faults F1, F2 and F7 and the check's first table. B.2 is retitled with the situation language's word.
Source: `standard/registry/tiers.*.json` and `standard/registry/sectors.hbond_network.json` (each standing at line 7); `standard/HOLON-DECL.md:176, 190-192, 212, 215`; `TIERS.md:71-76, 94-96`; `engine/kernel/SPEC.md:126`; `engine/kernel/SPEC_S3.md:48`; `engine/kernel/SPEC_S4.md:133`; `engine/kernel/SPEC_S5.md:76, 115`; `engine/SCAFFOLD.md:229-232, 504`; `conformance/water_observatory/OBSERVATORY_BRIEF.md:44-54`; `conformance/water_observatory/WORKBENCH_FSD.md:644-653`; `engine/FSD_WORLD_MODEL.md:98-112`; `docs/water-cube/index.html:614, 688`; `standard/registry/ladder.*.json`; check F1, F2, F7 and "The three checks the task names", 1

~~~~old
### B.2 The phase axis: the place in the beat
~~~~
~~~~new
### B.1a The second ladder: the register's tiers, beside the rail

The rail is one rule, the walk, read by wider and wider readers (A.1a). The register keeps a second ladder: rows of matter, each with its own rule, joined by declared links. The page lists it beside the rail, in a folded panel, and draws nothing of it. The rows, as the register declares them (`standard/registry/`, each file's standing at its line 7):

| row | standing | below it, by | what the link means |
|---|---|---|---|
| `tiers.fold` | `recorded` | nothing | |
| `tiers.nucleus` | `input`, "taken from outside the ladder" (`standard/HOLON-DECL.md:176`) | the fold, `context` | "nothing here is derived from the one below" (`standard/HOLON-DECL.md:215`) |
| `tiers.chemistry` | `recorded` | the nucleus, `context` | the same |
| `tiers.molecule` | `recorded` | chemistry, `function` | "this holon's reading is a function of the one below" (`standard/HOLON-DECL.md:212`) |
| `tiers.fluid_element` | `tier`, the register's only one (`standard/HOLON-DECL.md:190-192`) | the molecule, `function` | the same |
| `tiers.continuum` | `recorded` | the fluid element, `context` | as for the nucleus |
| `sectors.hbond_network` | `sector` | the molecule, `function` | the same; and the network "is a closed sector, not a level" (`TIERS.md:94-96`) |

What the tier above inherits, by these links: the molecule inherits chemistry's reading through one `function` link, and the fluid element, the one certified tier, inherits the molecule's, as the hydrogen-bond sector does. Nothing is inherited across the links from the fold to the nucleus and from the nucleus to chemistry. `TIERS.md` gives each row in its own words: the fold, "MEASURED on 1+1D only" (`TIERS.md:71`); the nucleus, "all declared inputs" and "DECLARED" (`:72`); atom to chemistry, "MEASURED; derived, not fitted" (`:73`); the molecule, "MEASURED on three all-atom walks (`MOLSEARCH1_RESULTS.md`); certified strict on the 12-atom scene (893.8 fs against 834, 0/111 controls; `CENSUS_RESULTS.md`)" (`:74`); the fluid element, "IN THE ENGINE", its driven shear rent "`η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read", its window `(0.0033, 0.039)` (`:75`), both read on "the same derived model of water (not water)" (`standard/registry/tiers.fluid_element.json:147`), "a minimal-basis liquid at imposed density" (`conformance/water_observatory/RESPONSE1_PREREG.md:78`); the continuum, "MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED" (`:76`).

**Water's place, counted each way the record counts it.**

| counted by | water is | source |
|---|---|---|
| `TIERS.md`'s rows, from the fold | the molecule 3, the fluid element 4, the continuum 5 | `TIERS.md:71-76` |
| the register's links | no count of closed views carried gives three: the fold, the nucleus and chemistry are joined by `context`, the nucleus is an `input`, taken from outside the ladder, and one row is a `tier` | the table above; `standard/HOLON-DECL.md:190-192, 212-215` |
| the kernel's ledger, from the walk at tier 0 | the nucleus 3, the atom 4, water 5 | `engine/kernel/SPEC.md:126`; `engine/kernel/SPEC_S3.md:48`; `engine/kernel/SPEC_S4.md:133`; `engine/kernel/SPEC_S5.md:76, 115` |
| the kernel's rungs, from S2 | S5 is three rungs up | `engine/SCAFFOLD.md:229-232` |
| the observatory, from T0 | "nuclear classical dynamics on T2" is T3 | `conformance/water_observatory/OBSERVATORY_BRIEF.md:44-54` |
| the workbench's bands | molecular is three above the fold | `conformance/water_observatory/WORKBENCH_FSD.md:644-653` |
| the engine's world model | the molecule three rungs above "the fold, vacuum" | `engine/FSD_WORLD_MODEL.md:98-112` |
| the committed cube page's source comments, from the top | "TIER 3: LIVE 3D mW H₂O MOLECULES", a render layer under "TIER 1+2", the Navier-Stokes cube | `docs/water-cube/index.html:614, 688` |
| the drawn ladder | `ladder.water` is 14 rungs above `ladder.one_cell`, and no link between them is a `function` | `standard/registry/ladder.*.json`, their links below |
| the paper's reader tier | the O-H bond at `51.83` by length; water's times at `59.99` to `65.44` by time | B.1, "A size on the rail is not a tier of the register" |

"Three" holds from the fold in `TIERS.md`'s rows, from S2 on the kernel, from T0 in the observatory, in the workbench's bands, in the engine's world model, and as the cube page's layer label. It does not hold by the register's links. Counted from the walk on the kernel's ledger water is 5, and that is a count of staked rungs, not a derivation: S3 is DECLARED (`engine/SCAFFOLD.md:230`), and S5's law is "DECLARED law, derived coarse law" (`:504`). No record derives water from the walk.

**On the page.** Under the rail, the folded panel `#ladders` (C.4), with four captions in this order: "The rail is one rule, the walk, seen by wider and wider readers." · "The rows below are different rules, one for each kind of matter." · "No record builds water from the walk." · "Each record counts water's place its own way." Then the two tables above, in HTML. The data is `LADDER2` in `docs/reader/stations.mjs`: each row with its file, its standing, the row below and the link; each count with its file, its line and its words. Gate G-W18 reads every row against its file (C.9). Nothing in the panel is drawn on the canvas, and no row is a station.

### B.2 The phase axis: the reader's position in the beat
~~~~

#### B4. The place named as the situation language's position, and the two places of a reader

Where: B.2, after the paragraph on the ring (base line 233).
Reason: The phase is named with the situation language's `position { cycle, at }` on the 15-place beat; the width enters as the budget, since the language has no tier field and no word "acuity". The frozen contract makes the place where the readers begin part of the law.
Source: `standard/HSL-DRAFT.md:270, 419, 430-433`; `standard/HOLON-DECL.md:237`; `engine/kernel/SPEC_READER.md:7`, section 2, 4.4, G-RD6(d), G-RD10; `conformance/unify/reader_explore/tier-reader/REPORT.md:230`; `tiers-and-water.md` section 8, item 4

~~~~after
Fifteen places, `0` to `14`, in three frames of five. The ring is drawn from the kernel's own table: `rd_hopcode(p)` gives the direction and the size of the step that leaves place `p`. The gate compares the table with the paper's list (Definition 1.7: "the beat's fifteen steps are $(1,1)$, $(2,1)$, $(3,2)$, $(2,1)$, $(1,1)$, $(2,1)$, $(3,1)$, $(1,2)$, $(3,1)$, $(2,1)$, $(3,1)$, $(1,1)$, $(2,2)$, $(1,1)$, $(3,1)$").
~~~~
~~~~new

**The place is the situation language's position.** A place `p` of the kernel is a `position { cycle, at }` of `standard/HSL-DRAFT.md` on the beat: "On the walk the beat is a cycle of 15 places" (`:430-433`), with `at = p` for `p` from `1` to `14` and `at = 15` for `p = 0` after a whole beat ("A place is a whole number from 1 to the cycle's `length`", `:270`). "A position is a time in the cycle. It is not a cell" (`:433`): the place is the reader's phase, and the width is not part of it. The situation language has no tier field and no word "acuity". The width enters through the reader's budget, `{ quantity, bound, unit }` (`:419`); a renderer's budget is in `px` or `level` (`standard/HOLON-DECL.md:237`), and the tier `j` is what that budget resolves (B.1, "From the budget to the tier"). A reader has two places. It begins at one: "The readers begin ... A reader's phase is tier 0's `hop` at the call" (`engine/kernel/SPEC_READER.md` 4.4; and `:7`, "A reader has a place inside the beat (its phase) and a width it reads at (its tier)"). It looks at another: the tier's `hop` word, "the tier's place in its own beat, 0 to 14: the hop it takes next" (section 2), on the clock of G-RD10. The tier-reader explorer counts the phase on the tier map as "three numbers: the hop inside its frame (only hop 0 of 5 is closed), the frame index mod 3 (section 2b), and the block origin (27 places; one run, section 2d)" (`conformance/unify/reader_explore/tier-reader/REPORT.md:230`); the frozen contract gates an origin as a translation (G-RD6(d)), and the page keeps it at `(0, 0, 0)` (O4). The readers begin at place 0 with the seed. The button "Begin here" (C.7) calls `rd_sync` at the place shown, and the gap chip then reads the law of that begin place (A.2).
~~~~

#### B5. The gap chip names the order in words

Where: B.2, the first of the two things that hold at every station (base line 239).
Reason: The frozen contract's law has three orders: third begun at a face, second begun between faces, and first looked at between frame ends. The chip names which one it shows.
Source: `engine/kernel/SPEC_READER.md` section 10, "It states", item 3; G-RD5; `conformance/unify/reader_explore/tier-reader/REPORT.md:14`

~~~~old
- At the faces (places 0, 5, 10) a tier's own walk agrees with its view to third order; elsewhere it does not (A.2). The gap chip is green at a face and amber elsewhere, with its number.
~~~~
~~~~new
- A tier's readers begun at a face (places 0, 5, 10) agree with the view at the tier's frame ends to third order, and begun between faces to second order; looked at between its frame ends, a tier's own walk is first order from the view (A.2). The gap chip says which, in words, beside its number: "third order: begun at a frame's edge", "second order: begun inside a frame", "first order: looked at inside a frame". It is green for the third and amber for the others.
~~~~

#### B6. Every scene on one instance of the tier

Where: B.3, the line before station I (base line 250).
Reason: The page's walk is the tier's free walk on one instance; `fd_init` starts the family's own field, not the reader's tier 0.
Source: `engine/kernel/SPEC_READER.md` section 2, 3.3; `docs/water-cube/cube.mjs:270`

~~~~old
Every scene uses the free walk (`fd_init(L, 1, 0, -1/3, 0)`); the walk's reader, where a station carries one, is K1's.
~~~~
~~~~new
Every scene uses the free walk on one instance of the tier, `rd_init(L, tiersFor(L), 0, 1, 0, -1/3, 0)`: no tier takes the pulse and theta is 0 (A.4). The walk's reader, where a station carries one, is K1's: `rd_read` on two instances.
~~~~

#### B7. Station I: one instance, the seed written, unit moves by `rd_shift`

Where: B.3, station I, "Kernel scene" (base line 258).
Reason: The stack is one instance; the seed is a host write; `rd_half` was cut and `rd_shift` is the unit move; the box's lines are host records.
Source: `engine/kernel/SPEC_READER.md` 3.3, 3.5, 4.4, section 6 rule 9, the table of cuts

~~~~old
**Kernel scene.** A stack of three instances (tiers `b`, `b+1`, `b+2`) on side 18. Seed: one site lit at `(8, 8, 8)`, a corner of a cell (no odd coordinate), spin up, slot 0, amplitude 1. Play: unit moves (`rd_half`), six to a frame, so every place of Theorem 2.2 is a state. Marks: `mode` slot colour with the box. The cell lines of the box are drawn by the kernel's box lines only; the lattice is read from the marks.
~~~~
~~~~new
**Kernel scene.** One instance holding three tiers (`b`, `b+1`, `b+2`) on side 18, `rd_init(18, 3, 0, 1, 0, -1/3, 0)`. Seed, written at `rd_field_ptr(0)` before `rd_sync`: one site lit at `(8, 8, 8)`, a corner of a cell (no odd coordinate), spin up, slot 0, amplitude 1. Play: unit moves (`rd_shift` with `w = 1`, K3), six to a frame, so every place of Theorem 2.2 is a state. Marks: `paint` `'copy'` with the box. The cell lines of the box are drawn by the box's twelve lines only; the lattice is read from the marks.
~~~~

#### B8. Station I: the norm read from tier 0

Where: B.3, station I, "Reads shown" (base line 260).
Reason: `fd_norm2` reads the family's field; tier 0's norm is `res0` of `rd_mode` at wave zero.
Source: `engine/kernel/SPEC_READER.md` 5.2; `docs/water-cube/cube.mjs:332`

~~~~old
**Reads shown.** Steps taken (`n`), the norm (`fd_norm2`, 1 to `1e-15` a step: `wm2_frame.mjs` printed `1.000000000000000` after every one of 15 steps), lit sites (count of sites with `|psi|^2 > 0`: 2, 4, 8, 12, 14 after the five steps of the first frame, 89 after two frames, 324 after the beat, on sides 18 and 24 alike; on side 18, 729 after two beats and after three, an eighth of the box's 5,832 sites; at every one of these steps the count above the floor of A.2 step 3 is the same number, `wm12_join.mjs` part B).
~~~~
~~~~new
**Reads shown.** Steps taken (`n`), the norm (`res0` of `rd_mode(0, 0, 0, 0, 0)`, 1 to `1e-15` a step: `wm2_frame.mjs` printed `1.000000000000000` after every one of 15 steps), lit sites (count of sites with `|psi|^2 > 0`: 2, 4, 8, 12, 14 after the five steps of the first frame, 89 after two frames, 324 after the beat, on sides 18 and 24 alike; on side 18, 729 after two beats and after three, an eighth of the box's 5,832 sites; at every one of these steps the count above the floor of A.2 step 3 is the same number, `wm12_join.mjs` part B).
~~~~

#### B9. Station I: the check of Proposition 1.4 named in the contract's calls

Where: B.3, station I, the check of "two steps along one direction are one longer step" (base line 262).
Reason: The unit step and the double step are both `rd_shift` calls.
Source: `engine/kernel/SPEC_READER.md` 3.5

~~~~old
**Check of "two steps along one direction are one longer step"** (Proposition 1.4): the kernel's unit step taken twice against its double step. On the prototype (`wm9_last.mjs`, `L = 12`, twist `(0.3, -0.7, 1.1)`, random field with entries up to 0.5): 0 differing bytes along z; along x and y the largest difference is `1.11e-16`, one rounding of the projector.
~~~~
~~~~new
**Check of "two steps along one direction are one longer step"** (Proposition 1.4): the kernel's unit step taken twice against its double step (`rd_shift(0, a, 1, 0)` twice against `rd_shift(0, a, 2, 0)`, G-W4). On the prototype (`wm9_last.mjs`, `L = 12`, twist `(0.3, -0.7, 1.1)`, random field with entries up to 0.5): 0 differing bytes along z; along x and y the largest difference is `1.11e-16`, one rounding of the projector.
~~~~

#### B10. Station II: unit moves on the contract, not run here

Where: B.3, station II, the run in whole steps (base line 290).
Reason: Unit moves are in the frozen contract; the fallback to whole steps is withdrawn.
Source: `engine/kernel/SPEC_READER.md` 3.5 and the table of cuts

~~~~old
Run on the prototype in whole steps (`wm2_frame.mjs`, side 24): `p(n) = (1,0,0), (1,1,0), (1,1,2), (1,2,2), (2,2,2)` in the first frame, then `(2,3,2), (2,3,3), (4,3,3), (4,3,4), (4,4,4)`, then `(4,4,5), (5,4,5), (5,6,5), (6,6,5), (6,6,6)`; the weight at the front halves at every step, `5.000000e-1` down to `3.051758e-5` (`2^-15`) at the beat's end; the lit box is 2 sites each way on every direction after one frame, 4 after two, 6 after the beat: one cell a frame. In unit moves the first frame's places are `(1,0,0), (1,1,0), (1,1,1), (1,1,2), (1,2,2), (2,2,2)`: edge, face, centre, face, edge, corner. The unit-move run needs K3 and has not been run; without K3 the page plays whole steps and the record panel says the centre is the middle of the double step.
~~~~
~~~~new
Run on the prototype in whole steps (`wm2_frame.mjs`, side 24): `p(n) = (1,0,0), (1,1,0), (1,1,2), (1,2,2), (2,2,2)` in the first frame, then `(2,3,2), (2,3,3), (4,3,3), (4,3,4), (4,4,4)`, then `(4,4,5), (5,4,5), (5,6,5), (6,6,5), (6,6,6)`; the weight at the front halves at every step, `5.000000e-1` down to `3.051758e-5` (`2^-15`) at the beat's end; the lit box is 2 sites each way on every direction after one frame, 4 after two, 6 after the beat: one cell a frame. In unit moves the first frame's places are `(1,0,0), (1,1,0), (1,1,1), (1,1,2), (1,2,2), (2,2,2)`: edge, face, centre, face, edge, corner. On the frozen contract the unit moves are `rd_shift(0, a, 1, 0)` (A.4, K3); this page has not run them (O9).
~~~~

#### B11. Station V: the mirror as the host's byte rule

Where: B.3, station V, run 3 (base line 380).
Reason: `rd_conj` was cut; the mirror is the host's byte rule at `rd_field_ptr(0)` and the twist negated.
Source: `engine/kernel/SPEC_READER.md` section 10, the table of cuts, the row of `rd_conj`

~~~~old
3. **backward, through the mirror**: the empty box is stepped to place 5; the seed is written; the mirror's inverse is applied (`rd_conj` three times on each branch, since `rd_conj` twice is a change of overall sign; the branches exchanged, and each branch's read sign set to its new role); five steps backward with `order 0`; then the mirror (`rd_conj` once on each branch, the branches exchanged). In operators: `Theta (R T)^-1 Theta^-1`.
~~~~
~~~~new
3. **backward, through the mirror**: the empty box is stepped to place 5; the seed is written; the mirror's inverse is applied (K2's byte rule three times on each branch, with the twist negated, since the rule taken twice is a change of overall sign; the branches exchanged, and each branch's read sign set to its new role); five steps backward with `order 0`; then the mirror (K2's byte rule once on each branch, `fd_set_twist` negated, the branches exchanged). In operators: `Theta (R T)^-1 Theta^-1`.
~~~~

#### B12. Station VI, part two: G-RD4's calls, and the seed's place in its block

Where: B.3, station VI, "Kernel scene, part two" (base line 413).
Reason: The step of three is G-RD4's pair of `rd_shift` calls on one instance with two tiers; the scene no longer waits behind R7. The seed `(9, 9, 9)` is the first site of block `(3, 3, 3)` at origin 0, not its middle site, which is `(10, 10, 10)`; G-RD6(c) lights the same site.
Source: `engine/kernel/SPEC_READER.md` 3.5, 4.3, G-RD4, G-RD6(c); `conformance/unify/reader_explore/tier-reader/REPORT.md:11`; the bar evaluated by `units.mjs`

~~~~old
**Kernel scene, part two: a step of three cells.** A stack on side 18 with `rd_drive(3)` on the base instance and the plain walk on the tier above. Seed: one site lit at `(9, 9, 9)`, the middle site of its block of 27. The driven walk moves it three sites at a step, so it stays on one of the 27 classes of sites, and the reader one tier up is shown a walk of its own that keeps the seed's `1/27` at every step. The gap chip reads the distance between the view of the driven walk and the tier's own walk at every place. The tier-reader explorer's reference program found this map closed to `4.4e-17` to `7.9e-17` for the driven frame; the kernel has no driven step until K4, so on the kernel this is a run owed (F.3 O6) and the scene is behind R7 until then.
~~~~
~~~~new
**Kernel scene, part two: a step of three cells.** One instance with two tiers on side 18 (`rd_init(18, 2, 0, 1, 0, -1/3, 0)`). Seed: one site lit at `(9, 9, 9)`, the first site of its block of 27 (block `(3, 3, 3)` at origin 0, whose middle site is `(10, 10, 10)`); G-RD6(c) lights the same site. The readers begin (`rd_sync`) at the start of each frame, and each step of the frame is G-RD4's pair of calls, `rd_shift(0, a_h, 3 w_h, 0)` on tier 0 and `rd_shift(1, a_h, w_h, 0)` on tier 1 (A.4, K4), so every frame is one case of G-RD4. `rd_shift` moves no clock: the place shown is the kit's count. The driven walk moves the seed by whole blocks, so every piece of it stays on the seed's class of sites, and the reader one tier up is shown a walk of its own that keeps `1/27` of every piece. The gap chip reads `rd_defect(1)` at every step; at each frame's end it is within G-RD4's bar `(95 kappa + 41) u` with `kappa = sqrt(res2 / res1)`, which is `sqrt(27)` for this seed, so the bar is `5.9356e-14`. The tier-reader explorer's reference program found this map closed to `4.4e-17` to `7.9e-17` for the driven frame (`conformance/unify/reader_explore/tier-reader/REPORT.md:11`); on the frozen contract it is gate G-RD4 (largest `4.417e-16` over 18 cases on the prototype); on this page it is run O6.
~~~~

#### B13. Station VIII: the retained view from two instances

Where: B.3, station VIII, "Drawn" (base line 469).
Reason: `rd_aux_ptr` and the mode bit were cut with the allocator; the host's `allocate` reads both branches' view records.
Source: `engine/kernel/SPEC_READER.md` section 10, the table of cuts, first row

~~~~old
Drawn: the retained view (both branches, K6 `mode` bit 3) and the needle.
~~~~
~~~~new
Drawn: the retained view (both branches: `allocate` with `also`, the minus branch, C.3) and the needle.
~~~~

#### B14. Station IX: which clock the page draws

Where: B.3, station IX, "Place" (base line 507).
Reason: The first frame's rung counts another clock with the same word; the page names the one it draws.
Source: `papers/one_walk/one_walk.tex:881-882`; `standard/registry/ladder.the_first_frame.json:5, 33`; `tiers-and-water.md` section 8, item 6

~~~~old
**Place.** By the end of a wider reader's beat every reader below it has ended its own (Ruling 2.37 (d) ‡, proved on the tiers' definition). The ring shows the reader's place and, inside it, the place of the tier below.
~~~~
~~~~new
**Place.** By the end of a wider reader's beat every reader below it has ended its own (Ruling 2.37 (d) ‡, proved on the tiers' definition). The ring shows the reader's place and, inside it, the place of the tier below. This is the paper's clock, a frame of tier `j` being `3^j` frames; the first frame's rung counts another clock under the same word, "tier j closes at frame j" (`standard/registry/ladder.the_first_frame.json:5, 33`). The page draws Ruling 2.37 (d)'s clock and not the first frame's.
~~~~

#### C1. C.2: the kit's row

Where: C.2, the row of `docs/holon-draw/reader.mjs` (base line 563).
Reason: The kit is the water cube's host half, moved, with six names added (D.1).
Source: `docs/water-cube/cube.mjs` (untracked, read only); change D1

~~~~old
| `docs/holon-draw/reader.mjs` | the host module of the reader kernel tier, shared with `docs/water-cube/` (D.1). One import, `./kernel.js`; runs under Node and in a browser. |
~~~~
~~~~new
| `docs/holon-draw/reader.mjs` | the reader kit: the host module of the reader kernel tier, one module for this page and the water cube, extracted from `docs/water-cube/cube.mjs` by its owner with six names added (C.3, D.1). One import, `./kernel.js`; runs under Node and in a browser. |
~~~~

#### C2. C.2: the served kernel's row

Where: C.2, the row of `docs/holon-draw/kernel_reader_simd.wasm` (base line 565).
Reason: The served copy today is the prototype's bytes, which G-RD0 pins; there is no `engine/kernel/kernel_reader_simd.wasm` in the worktree until the tier ships.
Source: `engine/kernel/SPEC_READER.md` G-RD0; `sha256sum docs/holon-draw/kernel_reader_simd.wasm` (read this session: `f0658d0d...`, 18,362 bytes, untracked)

~~~~old
| `docs/holon-draw/kernel_reader_simd.wasm` | the one served copy of `engine/kernel/kernel_reader_simd.wasm`; both gates check the two have one digest. |
~~~~
~~~~new
| `docs/holon-draw/kernel_reader_simd.wasm` | the one served copy of the tier: today the prototype's bytes, 18,362 bytes, sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a` (G-RD0), untracked; when the tier ships, the bytes of `engine/kernel/kernel_reader_simd.wasm`. One pin, `KERNEL` in the kit, and both pages' gates check the served copy against it. |
~~~~

#### C3. C.3 replaced: the reader kit, on the frozen contract

Where: C.3 whole, from its heading to the heading of C.3a (base lines 573 to 703).
Reason: The first C.3 was written to asks the frozen contract answered otherwise (K2, K3, K4 and the allocator cut to the host; one instance holding the stack). The water cube's host already holds the pin, the adapter table, the boot, the header, the fit and the box; the kit is that half with six names added, so the two pages share one module.
Source: `engine/kernel/SPEC_READER.md` sections 2 to 7, 10 (the table of cuts), G-RD0, G-RD4, G-RD8(e), G-RD10; `docs/water-cube/cube.mjs:28-82, 171-221, 270, 320, 332, 339-399` (untracked, read only); `engine/kernel/src_relational_simd/50_marks_simd.wat:119-128` (`rs_marks_begin(cap)`); `engine/kernel/src_relational_simd/20_encounter_simd.wat:666-667` (`fd_set_twist(px, py, pz)`)

Range digest: `26e52b2ab3e74bf422981d7426ace54272a6cb50221954c59c8c4dde0f49b3d1` (the 131 lines replaced).

~~~~from
### C.3 The host module `docs/holon-draw/reader.mjs`
~~~~
~~~~to
### C.3a The station table `docs/reader/stations.mjs`
~~~~
~~~~new
### C.3 The reader kit `docs/holon-draw/reader.mjs`

The water cube's host, `docs/water-cube/cube.mjs` (untracked, another workflow's file, read here and not changed), already holds half of what this page needs: the pin, the adapter table, the boot and its three refusals, the header's offsets, the count-only fit of a budget, the box's twelve lines, the cell and the frame. The kit is that half, moved by the cube's owner into `docs/holon-draw/reader.mjs`, with the six names this page adds. Everything in it runs on the frozen contract, `engine/kernel/SPEC_READER.md`. Every function that changes the walk is a kernel call, except the host's byte writes marked (P): a seed, the mirror's byte rule, the copy of a let-go, and the bytes a unit move puts back.

```js
import { loadKernel } from './kernel.js';

// The pin: one constant, moved in one step when the tier ships (today the prototype's bytes, G-RD0).
export const KERNEL = Object.freeze({ file: 'kernel_reader_simd.wasm',
  sha256: 'f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a', size: 18362 });
export const KERNEL_URL = new URL('./' + KERNEL.file, import.meta.url);   // the one served copy, docs/holon-draw/

// Page name -> [export, parameter count]: the only place an export is named (cube.mjs's ABI and six names).
export const ABI = Object.freeze({
  headerPtr: ['rd_header_ptr', 0], fieldPtr: ['rd_field_ptr', 1], init: ['rd_init', 7],
  hop: ['rd_hop', 1], hopInv: ['rd_hop_inv', 1], view: ['rd_view', 0], defect: ['rd_defect', 1],
  mode: ['rd_mode', 5], kick: ['rd_kick', 7], hopcode: ['rd_hopcode', 1], marks: ['rd_marks', 4],
  put52: ['rs_put52', 16], marksEnd: ['rs_marks_end', 0], marksPtr: ['rs_marks_ptr', 0], markCount: ['rs_mark_count', 0],
  viewPtr: ['rd_view_ptr', 1], shift: ['rd_shift', 4], sync: ['rd_sync', 0], read: ['rd_read', 5],   // this page's six
  marksBegin: ['rs_marks_begin', 1], setTwist: ['fd_set_twist', 3],
});
// The header (SPEC_READER.md section 2): byte offsets from rd_header_ptr(); side to ox are within a tier's record.
export const HEADER = Object.freeze({ tiers: 4, beats: 8, lit: 16, res0: 32, res1: 40, res2: 48, res3: 56,
  tier0: 64, tierStride: 48, side: 0, hop: 4, sub: 8, period: 12, src: 16, view: 24, ox: 28 });
export const SITE_BYTES = 96, VIEW_BYTES = 192, RECORD = 52, MAX_MARKS = 2048, BOX_LINES = 12;
export const BOX_RGBA = 0xFFC7B08F | 0, BOX_WIDTH = 0.004;     // cube.mjs:65; the bytes 8f b0 c7 ff of G-RD8(e)
export const COPY_RGB = [[0x38, 0xbd, 0xf8], [0xf5, 0x9e, 0x0b], [0x34, 0xd3, 0x99]], DROPPED_RGB = [0xf4, 0x3f, 0x5e];   // rule 7
export const CELL_M = 1.794161e-35, FRAME_S = 5.984677e-44;    // conformance/omega/FRAME_SUMMARY.txt:27-28
export const SIMD_PROBE = new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);

export async function sha256hex(bytes)         // the platform's SHA-256, else the one written out (cube.mjs)
export class Refusal extends Error             // .refusal is 'digest', 'simd' or 'export'; .detail (cube.mjs:179-181)
export function missingExport(exports)         // the first ABI name absent or of another parameter count; null when none
export function tiersFor(L)                    // 18 -> 3, 54 -> 4, 6, 12 and 24 -> 2 (cube.mjs:195); header word 4 after rd_init
export async function boot(bytes, { pin = KERNEL, abi = ABI, simdOk = WebAssembly.validate(SIMD_PROBE) } = {})
        // -> an instance. Throws a Refusal: 'digest' (size or sha256 against the pin) before anything is
        //    instantiated, 'simd', or 'export' with the first missing name. These are R9, R10 and R7 of A.3.
export function scale(j)                       // -> { cells: 3**j, metres, seconds, beatSeconds }
export function tierOfLength(m), tierOfTime(s) // log3(m / CELL_M) and log3(s / FRAME_S): the two columns of B.1
export function resolved(jAsked, b, L, boxPx, px)   // the larger of jAsked and the smallest tier whose site is at least px wide
export function viewProj(yaw, pitch, dist, aspect), fit(aspect)   // the camera (C.5)
export const REFUSALS = { R1: {...}, ..., R12: {...} };   // code, text, lifts: A.3 word for word; the cube adds its own
export function refuse(code, vars)             // -> { code, text, lifts }
```

**An instance** is what `boot` returns: one module of 549 pages, 35,979,264 bytes. A page holds at most two.

| member | does |
|---|---|
| `k`, `x` | what `loadKernel` returned (`marks()`, `decode(i)`, `refusal()`, `tile()`, `memory`), and the ABI's functions by page name |
| `hv()`, `res(i)` | a `DataView` over the header's 256 bytes, taken anew at each use; `res(i)` is the f64 at `32 + 8 i` |
| `field(j)`, `view(j)` | `Float64Array`s over tier `j`'s field at `rd_field_ptr(j)` (`12 side_j^3` numbers) and its view records at `rd_view_ptr(j)` (`24 side_j^3`), taken anew after every hop, since a hop exchanges a tier's two buffers |
| `tier(j)` | the tier record's `side`, `hop`, `sub` and `period` |
| `table()` | fifteen `{ axis, sites }` from `rd_hopcode` |
| `beats()` | header word 8 |
| `norm()` | `rd_mode(0, 0, 0, 0, 0)`, then `res(0)` (cube.mjs:332) |

**Seeds** (P) are written at `rd_field_ptr(0)` after `rd_init` and before `begin()`: component `c = 3*spin + copy` of site `x + L*(y + L*z)` is the f64 at `12 * site + 2 * c` (real) and the next (imaginary).

```js
seed.site(inst, x, y, z, spin = 0, copy = 0)         // amplitude 1 at one site
seed.uniform(inst, spinor, copy = 0)                 // spinor = [u_re, u_im, d_re, d_im], normalised; amplitude spinor / sqrt(L^3)
seed.corner(inst, b, spinor, copy = 0)               // b in {0,1}^3; site phase i^(b . x), written exactly; needs L divisible by 4
seed.wave(inst, n, spinor, copy = 0)                 // spinor / sqrt(L^3) times exp(i sum_a (2 pi n_a + twist_a) x_a / L); Math.cos, Math.sin
export const ALONG_COLOUR = normalised [1 + 1/sqrt 3, 0, 1/sqrt 3, 1/sqrt 3]   // the spin along (1,1,1)/sqrt 3
```

**Reads** (sums over kernel bytes; they write nothing):

| function | formula |
|---|---|
| `norm2(f)` | `sum f[i]^2` |
| `inner(f, g)` | `[sum (f_re g_re + f_im g_im), sum (f_re g_im - f_im g_re)]`, that is `<f | g>` |
| `keep(inst)` | a copy of tier 0's field (`Float64Array.from`) |
| `echo(start, inst)` | `inner(start, inst.field(0)) / norm2(start)` |
| `lit(inst)` | the count of sites with `|psi|^2 > 0` (on the pinned one-site seed the count above the floor of A.2 step 3 is the same through 45 steps, B.3 I) |
| `reach(inst, seedSite)` | for each direction the largest forward distance in sites, least image, of a lit site from the seed site |
| `front(inst, seedSite)` | `{ site: seed + reach, odd: number of odd coordinates of that site, word, rho: |psi|^2 there }`; `word` is `corner`, `edge middle`, `face middle`, `body centre` for `odd = 0, 1, 2, 3` |
| `turn(before, inst, copy)` | `0.5 * sum |psi_new - psi_old|^2 / sum |psi_new|^2` over the copy's components, `before` a `keep` taken before the step |
| `kept(inst, j)` | `rd_defect(j)`: `{ kept: res1, whole: res2, dropped: res2 - res1 }` for `j >= 1`; at `j = 0` everything is kept and `whole = norm()` |
| `gap(inst, j)` | `rd_defect(j)`: `sqrt(res0 / res1)`, "the distance between what the tier sees of the fine walk and what its own walk made of what it saw, per unit of kept norm" (4.5) |

**The stack of tiers: one instance.**

```js
export function stack(inst, L, twist = [0, 0, 0], tiers = tiersFor(L))
// -> { inst, L, T, n, n0, begin(), tick(m = 1), back(m = 1), unitMoves(show), drive(h), gap(j), kept(j), place(j) }
```
- `rd_init(L, tiers, 0, 1, 0, -1/3, 0)`, the water cube's start (cube.mjs:270); a code other than 0 is R7 with the code. Then `fd_set_twist(...twist)`, one twist for the module; `T = tiers - 1`; `n = n0 = 0`. The scene then writes its seed (P).
- `begin()`: `rd_sync()`; `n0 = n`. The readers begin at place `n0 mod 15` (4.4).
- `tick(m)`: `rd_hop(m)`; `n += m`. `back(m)`: `rd_hop_inv(m)`; `n -= m`, never below 0. After each the kit checks the clock words against its count, as the water cube does (cube.mjs:320): `hop_0 = n mod 15` and `beats = floor(n / 15)`, and for `j >= 1` G-RD10's clock counted from the sync, `hop_j = floor((n - n0) / 3^j) mod 15` and `sub_j = (n - n0) mod 3^j`, with the floor and a remainder from 0 up, so the clock holds on either side of `n0`. A word that differs stops the scene with R7 named `rd_hop`.
- `place(j)`: `tier(j).hop`, the hop tier `j` takes next.
- `unitMoves(show)`: one hop of tier 0 shown as unit moves. With `(a, w)` the axis and size of hop `n mod 15` from `table()`: keep tier 0's field bytes (P); `w` calls of `rd_shift(0, a, 1, 0)` with `show()` after each; write the kept bytes back at `rd_field_ptr(0)` (P); `tick(1)`. `rd_shift` moves no clock (3.5), and the hop that counts is the clocked walk's, so the unit moves leave no trace in the walk (G-W4).
- `drive(h)`: G-RD4's pair for hop `h` of the beat, `rd_shift(0, a_h, 3 w_h, 0)` and `rd_shift(1, a_h, w_h, 0)`; the kit's count `n` moves and no clock word does. Station VI part two only.
- `gap(j)`, `kept(j)`: the reads above on this instance. `gap` is refused (R5) when a read or an encounter is on.

**The reader's two branches: two instances.**

```js
export function branches(plus, minus, L, twist, { theta, every, order, axis = [1, 1, 1], keep })
// -> { plus, minus, n, joint, step(m), back(m), record(), rayDefect(), letGo(), mirror(inverse) }
```
- Each instance is `rd_init(L, tiersFor(L), 0, 1, 0, -1/3, 0)` with the same twist, and the scene seeds both alike. Their readers of the view are not begun: the branches show their view (`allocate` with `also`), not a wider walk.
- `step(m)`: `m` times, at place `p = n mod 15`: with order `tr`, `rd_hop(1)` on both, then, when `every = 1` or `p mod 5 = 4`, `rd_read(0, ...axis, theta)` on `plus` and `rd_read(0, ...axis, -theta)` on `minus`; with order `rt`, the read first, when `every = 1` or `p mod 5 = 0`, then the hop. `n += 1`. Then, if `keep` is `step`, or `keep` is `frame` and `n mod 5 = 0`: `letGo()`. With `keep` `beat` the reader is let go at `n mod 15 = 0` only when the scene says so (station IV part one starts a new reader each beat; stations V and VIII do not).
- `back(m)`: the same in reverse, with the angles negated; refused (R4's object, with the text "A reader let go cannot be run backward") once a reader has been let go.
- `record()`: `inner(plus.field(0), minus.field(0))` over `sqrt(norm2(plus) * norm2(minus))`: `[re, im]`. `rayDefect()`: `1 - (re^2 + im^2)` of the record.
- `letGo()` (P): if `rayDefect() > 1e-12` it returns the refusal R4 and changes nothing; else `joint *= record()[0]`, `plus`'s field bytes are copied onto `minus`'s, and it returns the count of readers let go. (`joint` starts at 1. The page's "joint record" is `joint * record()[0]`.)
- `mirror(inverse = false)` (P): on each instance K2's byte rule, `(u, d) <- (conj d, -conj u)` at every site and copy at `rd_field_ptr(0)` (three times when `inverse`), and `fd_set_twist` with the twist negated (section 10, the table of cuts); then the two instances exchange roles (`[plus, minus] = [minus, plus]`), and each reads with the sign of its new role.

**Pictures.** Two writers into the family's buffer. Both end with the box's twelve lines and one `rs_marks_end()`.

- `tierPicture(inst, j, budget, what)`: the water cube's `read()` moved whole (cube.mjs:339-399): count-only `rd_marks(0, j, what, 1)` and header `lit` to fit the budget, `rd_marks(1, j, what, 1)` for the heaviest radius, `rd_marks(cap, j, what, scale)`, the twelve lines through `rs_put52`, `rs_marks_end()`, and the drawn share from the tags. One tier, heaviest first (section 6). The cube draws with it.
- `allocate(inst, { cap, j, eps, paint, rhoRef, pxSite, px, also })`: the mixed-tier allocator of A.2, steps 1 to 5, in the host, where the table of cuts puts it until an amendment brings `rd_scene`. It takes `rd_view()` (on `also` too), reads the view records of the tiers above `j` at `rd_view_ptr` and tier 0's field when `j = 0`, then calls `rs_marks_begin(cap + 12)`, one `rs_put52` for each drawn block, the twelve lines, and `rs_marks_end()`. With `also`, every `W`, `abs(a)^2` and `D` it uses is the mean of the two instances', and colours come from `inst`. This page draws with it.

The records of `allocate` are section 6's rule-7 layout: kind 7; `pos` the block's centre by rule 7's formula; `size` `(r, 3^t / L, 0)` with `r` the radius of A.2 step 5; `aux` `(kept, fine, lost)`; `angle` 0; `tag` the block's raster index in its tier plus one; `detail` its tier; `flags` 2 on a block above the resolved tier, and on every block when more than 512 are drawn, else 0; `variant` 0. Colours, bytes R, G, B and `ff`: with `paint` `'copy'`, rule 7's heaviest copy (`COPY_RGB`); with `paint` `'phase'`, the phase hue of the component with the largest `abs(a_c)^2`, a later `c` taking the place of an earlier one only above `1 + 2^-40` times its value. The hue: with `ar = abs(re)`, `ai = abs(im)`: `q = 0` if `ai < ar * 0.2679491924311227`; else `1` if `ai < ar`; else `2` if `ai * 0.2679491924311227 < ar`; else `3`. The sector is `q` for `re >= 0, im >= 0`; `6 - q` for `re < 0, im >= 0`; `6 + q` for `re < 0, im < 0`; `(12 - q) mod 12` for `re >= 0, im < 0`. Bytes for sectors 0 to 11 (printed by `wm12_join.mjs`): `E0 52 52`, `E0 99 52`, `E0 E0 52`, `99 E0 52`, `52 E0 52`, `52 E0 99`, `52 E0 E0`, `52 99 E0`, `52 52 E0`, `99 52 E0`, `E0 52 E0`, `E0 52 99`. Each channel `c` is then mixed toward grey by the share the block drops, `trunc(c + (128 - c) * D / W + 0.5)`; at tier 0 `D = 0`. The box's twelve lines are the water cube's: kind 2, width `0.004`, `BOX_RGBA`, in the cube's order.

`allocate` returns `{ count, info }` or a refusal: R3 for a tier outside the window, and R12 with its index and why when `refusal()` of `kernel.js` is not null. `info` is `{ kept, dropped, rest, whole, count, coarse, cut, splits, tier, top, under, records }`, the host's twelve numbers, with `kept + dropped + rest = whole` within `1e-12 * whole` (G-W5); `records` is what `rs_marks_end()` returned.

**Batches.** `batches(inst, params)`: one batch for each run of records with one kind (`+48`), one coarse bit (bit 1 of `+50`) and one variant (`+51`), views over the kernel's memory, valid until the next write of marks. It is `tile()` of `kernel.js` with a run also ending where the coarse bit or the variant changes (`wm12_join.mjs` part H). The water cube's `batches` (`k.tile`) stays the cube's: its records carry one coarse bit for the whole call. The page passes `PARAMS_NEUTRAL` of `draw.js`; the kit does not import `draw.js`.

**What moved, and what stays.** `parseState` and `formatState` (C.8) are the page's and live in `stations.mjs`. The cube keeps its scenes and `start`, `push` (`rd_kick`), `swing` (`rd_mode`), `proofRuns`, `reads`, `fieldDigest`, `worstFromStart`, `CALC`, `SCENES`, `PUSH`, `MAX_KICKS`, `BOND_M`, `SOUND_MS`, `BUDGETS`, `FILL`, `AT` and the colours it reads from the kernel, and imports the rest from the kit.

### C.3a The station table `docs/reader/stations.mjs`
~~~~

#### C4. C.3a: no list of names

Where: C.3a, the code block, the constant `BASE` (base lines 710 to 711).
Reason: Every name a station calls is in the kit's ABI, which the boot checks whole; a station no longer lists names.
Source: C.3 of this delta (`boot`, `missingExport`); `docs/water-cube/cube.mjs:185-192`

~~~~old
export const BASE = ['hop', 'hopInv', 'phase', 'phaseReset', 'tiers', 'view', 'viewPtr', 'viewSide',
                     'marks', 'marksInfo', 'marksCap', 'hopcode', 'beats'];     // the NAMES keys every station calls
~~~~
~~~~new
// No list of names: every name a station calls is in the kit's ABI, and boot checks the ABI whole (missingExport, C.3).
~~~~

#### C5. C.3a: the station record without `needs` and `wants`

Where: C.3a, the code block, station I's record (base lines 722 to 723).
Reason: As for `BASE`: a kernel that lacks a name is refused at boot.
Source: C.3 of this delta

~~~~old
           place: 'Place {p} of the beat: {p} steps taken, the last along {axis}.' },     // B.3's reader lines
  needs: BASE, wants: ['half', 'halfInv', 'weight'],
~~~~
~~~~new
           place: 'Place {p} of the beat: {p} steps taken, the last along {axis}.' },     // B.3's reader lines
~~~~

#### C6. C.3a: the scene states its paint

Where: C.3a, the code block, station I's `scene` (base line 727).
Reason: The mode bits were the cut allocator's; `allocate` takes a paint.
Source: C.3 of this delta (`allocate`)

~~~~old
  scene: { mode: 4, rhoRef: 1, setup, advance, reads },
~~~~
~~~~new
  scene: { paint: 'copy', also: false, rhoRef: 1, setup, advance, reads },
~~~~

#### C7. C.3a: `setup` on the kit

Where: C.3a, the first of the scene's three functions (base line 733).
Reason: The page boots one instance and boots a second for the branches; the bytes are no longer passed to each station.
Source: C.3 of this delta (`boot`, `stack`, `branches`)

~~~~old
- `async setup({ bytes, state, part, pick, has }) -> kit`. Builds what the row of C.8 names with `stack(bytes, ...)`, `branches(bytes, ...)` or `make(bytes)`, seeds it and seats it. `kit = { draw, n: 0, part, pick, stack?, branches?, one?, start? }`: `draw` is the instance whose marks are drawn (the base of a stack; the plus branch, after `retained()`; the one instance); `start` is a `keep` of the seed where the scene reads an echo. `has(key)` says whether the kernel has a name of `wants`.
~~~~
~~~~new
- `async setup({ inst, more, state, part, pick }) -> kit`. `inst` is the page's instance; `more()` boots a second one, for the reader's two branches. It builds what the row of C.8 names with `stack(inst, ...)` or `branches(inst, await more(), ...)` and seeds it. `kit = { draw, also, begin, L, n: 0, part, pick, stack?, branches?, start? }`: `draw` is the instance whose marks are drawn (the stack's; the plus branch); `also` is the minus branch where the scene draws the retained view, else null; `begin` is the stack's `begin()` (nothing on the branches); `start` is a `keep` of the seed where the scene reads an echo.
~~~~

#### C8. C.3a: `advance` in unit moves

Where: C.3a, the second of the scene's three functions (base line 734).
Reason: K3 is `rd_shift` with `w = 1`, run through `stack.unitMoves`.
Source: C.3 of this delta; `engine/kernel/SPEC_READER.md` 3.5

~~~~old
- `advance(kit, state, count, unit = 'step') -> null | refusal`. `count` base steps, forward when positive and backward when negative; with `unit` `'half'`, `count` unit moves (K3). `kit.n` follows in whole base steps. It returns R4 when a let-go is refused, and the page then stops the play and shows the card.
~~~~
~~~~new
- `advance(kit, state, count, unit = 'step') -> null | refusal`. `count` base steps, forward when positive and backward when negative; with `unit` `'half'`, `count` hops, each shown as unit moves (`stack.unitMoves`, K3). `kit.n` follows in whole base steps. It returns R4 when a let-go is refused, and the page then stops the play and shows the card.
~~~~

#### C9. C.3a: the scene's paint in the parts and picks sentence

Where: C.3a, the third of the scene's three functions, its last sentence (base line 735).
Reason: As for `paint`.
Source: C.3 of this delta

~~~~old
- `reads(kit, state) -> { head, pairs, chips, needle, bars }`. `head` is the line of requirement 14 (section E); `pairs` is `[{ name, value, regime }]` for `#numbers`; `chips` is `[{ id, label, value, tone }]`, `tone` one of `plus`, `minus`, `off`, `face`, `between`; `needle` is `[re, im]` or `null`; `bars` is four numbers or `null`. It changes no state. Where a scene has parts or picks, `scene.mode` and `scene.rhoRef` are functions of `(part, pick)` with the values below.
~~~~
~~~~new
- `reads(kit, state) -> { head, pairs, chips, needle, bars }`. `head` is the line of requirement 14 (section E); `pairs` is `[{ name, value, regime }]` for `#numbers`; `chips` is `[{ id, label, value, tone }]`, `tone` one of `plus`, `minus`, `off`, `face`, `between`; `needle` is `[re, im]` or `null`; `bars` is four numbers or `null`. It changes no state. Where a scene has parts or picks, `scene.paint`, `scene.also` and `scene.rhoRef` are functions of `(part, pick)` with the values below.
~~~~

#### C10. C.3a: what each station draws

Where: C.3a, the paragraph "What each station calls" and its table (base lines 737 to 748).
Reason: Names are checked at boot; what differs between stations is the paint and whether the minus branch is drawn with it. The modes `4`, `5` and `12` of the cut allocator become `'copy'`, `'phase'`, and `'copy'` with the minus branch.
Source: the base's table (base lines 739-748); C.3 of this delta (`allocate`)

Range digest: `ba03b0614d59cc361b0dd88c9bdab40fb8c4c3be0dc4cb4d44ca24d3a9560065` (the 12 lines replaced).

~~~~from
**What each station calls.** A name of `needs` that the kernel lacks is R7 for the station. A name of `wants` that it lacks leaves the scene running without that part, and the record panel says which part is not shown.
~~~~
~~~~to
| X | `reader`, `auxPtr` | | 3: the still corner (side 12); the whole bit (side 6); what three hold together (the card of R6 over the still corner) | 1 | `5`; `12`; `5` | `1/1728`; `1/216`; `1/1728` |
~~~~
~~~~new
**What each station draws.** Every name a station calls is in the kit's ABI (C.3), so a kernel that lacks one is refused at boot (R7) and no station is entered. `paint` is the colour rule of `allocate`; `also` draws the mean of the two branches at the reader's tier.

| station | parts | picks | `paint` | `also` | `rhoRef` |
|---|---|---|---|---|---|
| I, II | 1 | 1 | `'copy'` | | `1` |
| III, IX | 1 | 1 | `'copy'` | | `1` |
| IV | 2: the reader's record; the group of three | 1 | `'copy'`; `'phase'` | the minus branch; none | `1/216`; `1/1728` |
| V | 1 | 2: `0` the run the order control names (run 1 or run 2); `1` run 3 | `'copy'` | the minus branch | `1` |
| VI | 2: the frame's sign at its corners; a step of three cells | 8 in part one: `pick = b1 + 2*b2 + 4*b3`; default `1`, the corner `(pi, 0, 0)` | `'phase'`; `'copy'` | | `1/1728`; `1` |
| VII | 1 | 37: `0` to `35` the wells in the order of `nodeCodes` (`lean/CIRISHolon/BeatNodes.lean`, the ten lists of `orbitCodes` one after another); `36` the mode `n = (1, 2, 5)` that is not a well; default `1`, the record's `(7, 5, 5)`, the well at `(pi/3, 0, 0)` | `'phase'` | | `1/13824` |
| VIII | 1 | 1 | `'copy'` | the minus branch | `1` |
| X | 3: the still corner (side 12); the whole bit (side 6); what three hold together (the card of R6 over the still corner) | 1 | `'phase'`; `'copy'`; `'phase'` | none; the minus branch; none | `1/1728`; `1/216`; `1/1728` |
~~~~

#### C11. C.4: the panel of the second ladder, under the rail

Where: C.4, the markup, the reader's section (base line 770).
Reason: B.1a lists the register's ladder in a folded panel under the rail.
Source: B.1a of this delta

~~~~old
    <div id="rail"></div><p id="tierline"></p>
~~~~
~~~~new
    <div id="rail"></div><p id="tierline"></p>
    <details id="ladders"><summary>Other ladders count water too</summary><div id="ladder2"></div></details>
~~~~

#### C12. C.4: the button that begins the readers

Where: C.4, the markup, the row of play controls (base line 774).
Reason: The begin place is part of the law (A.2); the reader chooses it.
Source: `engine/kernel/SPEC_READER.md` 4.4

~~~~old
    <div id="play"></div>
~~~~
~~~~new
    <div id="play"></div><button id="begin"></button>
~~~~

#### C13. C.5: the fetch, by the kit's URL

Where: C.5, boot, the fetch (base line 798).
Reason: The kit holds the one URL (C.3).
Source: C.3 of this delta; `docs/water-cube/cube.mjs:33`

~~~~old
  bytes = await fetchKernel(new URL('../holon-draw/kernel_reader_simd.wasm', import.meta.url))
~~~~
~~~~new
  bytes = new Uint8Array(await (await fetch(KERNEL_URL)).arrayBuffer())   // the kit's one URL (C.3)
~~~~

#### C14. C.5: the boot, with the kit's three refusals

Where: C.5, boot, from the check to `enter` (base lines 801 to 805).
Reason: The kit's `boot` checks the pin, the engine's SIMD and the ABI whole; the probe instance and the per-station name check are withdrawn.
Source: C.3 of this delta; `docs/water-cube/cube.mjs:179-221`

~~~~old
  r = await check(bytes, { glOk: drawer !== null })
  if r is R9 or R10: show its card; body.dataset.kernel = 'refused'; the telling's sentences and the record panel stay; stop
  if r is R11: show its line in place of the canvas; go on without drawing
  probe = await make(bytes)                           // one instance kept only to ask which names this kernel has
  body.dataset.kernel = 'ready'; state = parseState(location.search); await enter(state.s)
~~~~
~~~~new
  try { inst = await boot(bytes) }                    // the pin, the engine's SIMD, the ABI whole (C.3)
  catch (e) { show the card of R9 ('digest'), R10 ('simd') or R7 ('export', naming e.detail);
              body.dataset.kernel = 'refused'; the telling's sentences and the record panel stay; stop }
  if drawer is null: show R11's line in place of the canvas; go on without drawing
  more = () => boot(bytes)                            // a second instance, for the reader's two branches
  body.dataset.kernel = 'ready'; state = parseState(location.search); await enter(state.s)
~~~~

#### C15. C.5: entering a station, with the begin place

Where: C.5, `enter(station)`, from the name check to the replay (base lines 808 to 813).
Reason: Names are checked at boot. A link replays from the seed to the step where the readers began, begins them, then takes the rest.
Source: C.3 of this delta (`stack.begin`); `engine/kernel/SPEC_READER.md` 4.4

~~~~old
  miss = needs(probe, station.needs)                  // station.needs: the NAMES keys this station calls (C.3a); asked before anything is built
  if miss: show R7's card for this station; keep its record panel; return
  kit = await station.scene.setup({ bytes, state, part: state.part, pick: state.pick,
                                    has: (key) => has(probe, key) })
                                                      // builds the stack or the branches with make(bytes); seeds; seats; kit.n = 0
  if state.n: station.scene.advance(kit, state, state.n)   // a link to an exact state replays from the seed: n base steps, no picture between
~~~~
~~~~new
  kit = await station.scene.setup({ inst, more, state, part: state.part, pick: state.pick })
                                                      // builds the stack or the branches on the kit (C.3); seeds; kit.n = 0
  station.scene.advance(kit, state, state.n0); kit.begin()     // a link replays from the seed, no picture between:
  station.scene.advance(kit, state, state.n - state.n0)        // n0 base steps, the readers begun there, then the rest (back when negative)
~~~~

#### C16. C.5: the picture, by `allocate`

Where: C.5, each animation frame, the marks call (base lines 821 to 822).
Reason: The allocator is the host's (A.4, K6).
Source: C.3 of this delta (`allocate`)

~~~~old
    m = marks(kit.draw, { cap: state.cap, j: state.j - state.b, eps: state.eps, mode: station.scene.mode,
                          rhoRef: station.scene.rhoRef, pxSite: boxPx / kit.draw.L, px: state.px })
~~~~
~~~~new
    m = allocate(kit.draw, { cap: state.cap, j: state.j - state.b, eps: state.eps, paint: station.scene.paint,
                             rhoRef: station.scene.rhoRef, pxSite: boxPx / kit.L, px: state.px, also: kit.also })
~~~~

#### C17. C.5: a move at stations I and II

Where: C.5, the bullet on a move (base line 831).
Reason: Unit moves are in the frozen contract; the condition "with K3 present" is withdrawn.
Source: A.4 of this delta (K3); `engine/kernel/SPEC_READER.md` 3.5

~~~~old
- A **move** is the station's play unit at the reader's tier: one step (`3^(j-b)` base steps) in step play, one frame (five of its steps) in frame play, one beat (fifteen: the strobe of B.2) in beat play. The page turns a move into a count of base steps, `steps(move)`, and calls `advance(kit, state, steps(move))`. At stations I and II, with K3 present and the reader at the base tier, a move is one unit move: `advance(kit, state, 1, 'half')`. The buttons "Step" and "Beat" take one step and one beat of the reader's tier whatever the unit. `n` in the URL counts whole base steps; a state in the middle of a double step is linked as the step before it.
~~~~
~~~~new
- A **move** is the station's play unit at the reader's tier: one step (`3^(j-b)` base steps) in step play, one frame (five of its steps) in frame play, one beat (fifteen: the strobe of B.2) in beat play. The page turns a move into a count of base steps, `steps(move)`, and calls `advance(kit, state, steps(move))`. At stations I and II, with the reader at the base tier, a move is one hop shown as unit moves (K3, A.4): `advance(kit, state, 1, 'half')`. The buttons "Step" and "Beat" take one step and one beat of the reader's tier whatever the unit. `n` in the URL counts whole base steps; a state in the middle of a double step is linked as the step before it.
~~~~

#### C18. C.5: the drawn instance and the minus branch

Where: C.5, the bullet on `kit.draw` (base line 833).
Reason: The retained view is `allocate` with `also`.
Source: C.3 of this delta

~~~~old
- `kit.draw` is the instance whose marks are drawn: the base of a stack, or the plus branch after `retained()`.
~~~~
~~~~new
- `kit.draw` is the instance whose marks are drawn: the stack's instance, or the plus branch; `kit.also` is the minus branch where the scene draws the retained view (C.3a), else null.
~~~~

#### C19. C.6: what a mark is

Where: C.6, "Marks" (base line 859).
Reason: The page's records are written by the family's `rs_put52` from the host's allocator as well as by `rd_marks`.
Source: `engine/kernel/SPEC_READER.md` section 6, rule 9; the table of cuts

~~~~old
**Marks** (the canvas): only bytes the kernel wrote with `rd_marks`: spheres for sites and blocks, twelve lines for the box. Nothing else is ever handed to `createDrawer`.
~~~~
~~~~new
**Marks** (the canvas): only records in the family's mark buffer, written by the kernel's `rd_marks` or by the family's `rs_put52` (the kit's `allocate` and the box's twelve lines, C.3): spheres for sites and blocks, twelve lines for the box. Each sphere stands for a site of the walk or a block of the view the kernel took. Nothing else is ever handed to `createDrawer`.
~~~~

#### C20. C.6: the ring's source

Where: C.6, the row of `#ring` (base line 869).
Reason: One instance holds the stack; the place is the tier record's `hop` word.
Source: C.3 of this delta

~~~~old
| `#ring` | fifteen dots in three groups of five, coloured by direction, the double steps long; the handle at the reader's place; inside it a smaller ring for the tier below | `K.table()`, `stack.place(t)` |
~~~~
~~~~new
| `#ring` | fifteen dots in three groups of five, coloured by direction, the double steps long; the handle at the reader's place; inside it a smaller ring for the tier below | `inst.table()`, `stack.place(j)` |
~~~~

#### C21. C.6: the row of the second ladder

Where: C.6, after the row of `#rail` (base line 870).
Reason: B.1a's panel is a read of the register, shown in HTML.
Source: B.1a of this delta

~~~~after
| `#rail` | the long rail of tiers 0 to 127 with the window lit and the paper's landmarks ticked | `scale(j)`, B.1 |
~~~~
~~~~new
| `#ladders` | a folded panel under the rail: four captions and the two tables of B.1a, in HTML; nothing drawn | `LADDER2` in `stations.mjs`, B.1a |
~~~~

#### C22. C.7: the control that begins the readers

Where: C.7, after the row of `#play` (base line 892).
Reason: The place where the readers begin decides the gap's law (A.2); the reader chooses it, and the ledger records it.
Source: `engine/kernel/SPEC_READER.md` 4.4; G-RD5

~~~~after
| `#play` | "Step", "Beat", "Play" / "Pause", "Back", "Again" | one move; one beat of the reader's tier; run; one move backward (`back`); the seed again |
~~~~
~~~~new
| `#begin` | "Begin here" | the wider readers begin at the place shown: `kit.begin()` (`rd_sync`), `n0 = n`; the place line reads "The wider readers start watching now, at place {p}."; one line of the ledger |
~~~~

#### C23. C.7: the ledger's line for a begin

Where: C.7, the row of `#ledger` (base line 894).
Reason: As for `#begin`.
Source: `engine/kernel/SPEC_READER.md` 4.4

~~~~old
| `#ledger` | each line: "Step {n}: tier {a} to tier {b}. Kept {kept}, not shown {dropped}." or "Step {n}: re-seated at tier {b}." or "Step {n}: a reader let go; its record {re}." | appended by the page at every tier move, re-seat and let-go |
~~~~
~~~~new
| `#ledger` | each line: "Step {n}: tier {a} to tier {b}. Kept {kept}, not shown {dropped}." or "Step {n}: re-seated at tier {b}." or "Step {n}: a reader let go; its record {re}." or "Step {n}: the readers begin at place {p}." | appended by the page at every tier move, re-seat, let-go and begin |
~~~~

#### C24. C.7: the cue `to n`, unit moves on the contract

Where: C.7, the row of the cue `to n` (base line 903).
Reason: Unit moves are in the frozen contract.
Source: A.4 of this delta (K3)

~~~~old
| `to n` | base steps until `n` have been taken since the seed, spread over the sentence's time, a picture after each step of the reader's tier (after each unit move at stations I and II with K3) |
~~~~
~~~~new
| `to n` | base steps until `n` have been taken since the seed, spread over the sentence's time, a picture after each step of the reader's tier (after each unit move at stations I and II, K3) |
~~~~

#### C25. C.7: station I's cues

Where: C.7, the cues of station I (base line 919).
Reason: As for the cue `to n`.
Source: A.4 of this delta (K3)

~~~~old
| I | 1 `seed` · 2 `ask finer` · 3 `to 1` · 4 `to 2` · 5 `to 3` (the double step along z; two unit moves with K3) · 6 `to 5` · 7 `hold` |
~~~~
~~~~new
| I | 1 `seed` · 2 `ask finer` · 3 `to 1` · 4 `to 2` · 5 `to 3` (the double step along z, as two unit moves, K3) · 6 `to 5` · 7 `hold` |
~~~~

#### C26. C.7: station II's cues

Where: C.7, the cues of station II (base line 920).
Reason: As for the cue `to n`.
Source: A.4 of this delta (K3)

~~~~old
| II | 1 `seed, to 5` · 2 `to 10` · 3 `to 15` · 4 `hold` · 5 `seed` · 6 `to 5` (in unit moves with K3) · 7 `panel 3.1` |
~~~~
~~~~new
| II | 1 `seed, to 5` · 2 `to 10` · 3 `to 15` · 4 `hold` · 5 `seed` · 6 `to 5` (in unit moves, K3) · 7 `panel 3.1` |
~~~~

#### C27. C.7: the sentences after the cue table

Where: C.7, the paragraph after the table of cues (base line 930).
Reason: K3 and K4 are in the frozen contract, so the fallbacks are withdrawn.
Source: A.4 of this delta (K3, K4); `engine/kernel/SPEC_READER.md` 3.5, G-RD4

~~~~old
At station II's sixth sentence the six places are six unit moves; without K3 the cue takes the frame's five whole steps and the record panel says the centre is the middle of the double step (B.3 II). At station VI's ninth sentence, without K4, the card of R7 stands for the sentence's time. At station VIII the card of R6 stands from the fourth sentence to the eleventh (B.3 VIII).
~~~~
~~~~new
At station II's sixth sentence the six places are six unit moves (K3). At station VI's ninth sentence the frame's steps are driven steps of three (K4), with the readers begun at each frame's start. At station VIII the card of R6 stands from the fourth sentence to the eleventh (B.3 VIII).
~~~~

#### C28. C.8: the URL carries the begin step

Where: C.8, the sample URL (base line 934).
Reason: A state is not exact without the step at which the readers began.
Source: `engine/kernel/SPEC_READER.md` 4.4

~~~~old
`?s=4&part=1&pick=0&b=0&j=1&p=5&keep=beat&order=tr&cad=step&cap=2036&eps=1e-4&px=6&n=30&play=0&tell=0&dpr=2`
~~~~
~~~~new
`?s=4&part=1&pick=0&b=0&j=1&p=5&keep=beat&order=tr&cad=step&cap=2036&eps=1e-4&px=6&n0=0&n=30&play=0&tell=0&dpr=2`
~~~~

#### C29. C.8: the budget's range

Where: C.8, the row of `cap` (base line 947).
Reason: `rd_marks_cap()` is not in the frozen contract; the buffer is the family's 2,048 records.
Source: `engine/kernel/SPEC_READER.md` section 6, rules 1 and 9; `docs/water-cube/cube.mjs:59-63`

~~~~old
| `cap` | `1` to the kernel's `rd_marks_cap() - 12` (`2036` on the family's buffer) | that largest value |
~~~~
~~~~new
| `cap` | `1` to `2036`: the family's buffer of 2,048 records (section 6, rule 1) less the box's twelve lines | `2036` |
~~~~

#### C30. C.8: the row of `n0`

Where: C.8, after the row of `n` (base line 950).
Reason: As for the URL.
Source: `engine/kernel/SPEC_READER.md` 4.4

~~~~after
| `n` | steps of the base walk since the seed, `0` to `4500` (a link replays from the seed; at the digest's 3.1 ms a beat on side 18 that is under a second) | `0` |
~~~~
~~~~new
| `n0` | the step at which the readers began (`rd_sync`), `0` to `4500`; a link replays from the seed to `n0`, begins the readers, then steps to `n` | `0` |
~~~~

#### C31. C.8: what an instance is in the table of defaults

Where: C.8, the line before the table of station defaults (base line 957).
Reason: The column "instances" names stacks and branches; on the frozen contract a stack is one instance.
Source: A.4 and C.3 of this delta

~~~~old
Station defaults:
~~~~
~~~~new
Station defaults (a stack is one instance holding its tiers; the branches are two instances; C.3):
~~~~

#### C32. C.8: station I's play

Where: C.8, station I's row (base line 961).
Reason: Unit moves are in the frozen contract.
Source: A.4 of this delta (K3)

~~~~old
| I | stack | 18 | 3 tiers | one site at (8,8,8) | none | 0 | step (unit moves with K3) |
~~~~
~~~~new
| I | stack | 18 | 3 tiers | one site at (8,8,8) | none | 0 | step (unit moves, K3) |
~~~~

#### C33. C.8: station VI's row

Where: C.8, station VI's row (base line 966).
Reason: Part two runs one instance with two tiers on side 18, G-RD4's stack, driven (B.3 VI).
Source: `engine/kernel/SPEC_READER.md` G-RD4

~~~~old
| VI | one; stack | 12; 18 | 2; 3 | corner mode; one site at (9,9,9) with K4 | none | 5 | frame |
~~~~
~~~~new
| VI | one; a stack of two tiers | 12; 18 | 2; 2 | corner mode; one site at (9,9,9), driven (K4) | none | 5 | frame |
~~~~

#### C34. C.9: G-W15f's list of files

Where: C.9, G-W15f (base line 985).
Reason: The page shows numbers from the frozen contract, the tier-reader explorer and the files B.1a quotes; a tier the kit computes from a record's number at run time is not a record's number.
Source: B.1, B.1a and A.4 of this delta

~~~~old
| G-W15f numbers | every number in a string the page shows (the members `story`, `lines`, `numbers[].text`, `numbers[].regime`, `refs[].rows` and `status` of `stations.mjs`, the text nodes of `index.html`, the refusal texts of `reader.mjs`; cues, sides, modes and paces are not shown and are not read) (the end pages' rule, `docs/ladder/end_smoke.mjs`: `/(?<![A-Za-z_\d])\d[\d,]*(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_])/g`, commas removed) occurs in one of: the paper, `OBJECT.md`, `conformance/omega/FRAME_SUMMARY.txt`, `lean/CIRISHolon/BeatNodes.lean`, the kernel tier's results file. Statement numbers and station numbers are exempt by class. | a digit changed in the price |
~~~~
~~~~new
| G-W15f numbers | every number in a string the page shows (the members `story`, `lines`, `numbers[].text`, `numbers[].regime`, `refs[].rows` and `status` of `stations.mjs`, the text nodes of `index.html`, the refusal texts of `reader.mjs`; cues, sides, modes and paces are not shown and are not read) (the end pages' rule, `docs/ladder/end_smoke.mjs`: `/(?<![A-Za-z_\d])\d[\d,]*(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_])/g`, commas removed) occurs in one of: the paper, `OBJECT.md`, `conformance/omega/FRAME_SUMMARY.txt`, `lean/CIRISHolon/BeatNodes.lean`, `engine/kernel/SPEC_READER.md`, the kernel tier's results file, `conformance/unify/reader_explore/tier-reader/REPORT.md`, and the files B.1a quotes. A tier the kit computes at run time from a record's number (`tierOfLength`, `tierOfTime`) is shown beside that number and is not looked up. Statement numbers and station numbers are exempt by class. | a digit changed in the price |
~~~~

#### C35. C.9: the kernel checks' preamble

Where: C.9, "Against the kernel" (base line 989).
Reason: The checks call the frozen contract's exports through the kit; the expected values are records, the first version's runs and the contract's gates.
Source: `engine/kernel/SPEC_READER.md` section 8

~~~~old
**Against the kernel** (the served `kernel_reader_simd.wasm`, instantiated by `reader.mjs`). Values are those run this session on the lead's prototype, with the read applied by the script where K1 is needed; the tier's own gates re-derive them on the shipped kernel, and a bar below is the bar of that record when it differs.
~~~~
~~~~new
**Against the kernel** (the served `kernel_reader_simd.wasm`, booted by the kit). Every check calls the frozen contract's exports through the kit (C.3). The column "expected" holds records: the first version's runs on the lead's earlier prototype, and the frozen contract's gates on the prototype it pins. Where a bar is a gate's, the row names the gate. The page's checks are not run (F.2).
~~~~

#### C36. C.9: G-W0 on the pin and the ABI

Where: C.9, G-W0 (base line 993).
Reason: One pin; the ABI is checked whole with its parameter counts; the count of tiers is header word 4.
Source: `engine/kernel/SPEC_READER.md` G-RD0, section 7, 3.3; `docs/water-cube/cube.mjs:185-195`

~~~~old
| G-W0 the kernel | size and sha256 of the served `docs/holon-draw/kernel_reader_simd.wasm` equal those of `engine/kernel/kernel_reader_simd.wasm` and `KERNEL`; every name in `NAMES` is an exported function; 0 imports; `window(L)` equals `rd_tiers()` at sides 6, 12, 18, 24 | | a name in `NAMES` misspelt |
~~~~
~~~~new
| G-W0 the kernel | size and sha256 of the served `docs/holon-draw/kernel_reader_simd.wasm` equal `KERNEL` (when the tier ships, also those of `engine/kernel/kernel_reader_simd.wasm`); `missingExport` is null: every ABI name is an exported function with its parameter count; 0 imports; 59 exports, in section 7's order; header word 4 after `rd_init(L, tiersFor(L), 0, 1, 0, -1/3, 0)` equals `tiersFor(L)` at sides 6, 12, 18, 24 and 54 | 21 ABI names; 59 exports (G-RD0); `2, 2, 3, 2, 4` | the pin with one hex digit changed: the boot refuses with 'digest' |
~~~~

#### C37. C.9: G-W4 on `rd_shift`

Where: C.9, G-W4 (base line 996).
Reason: Unit moves are `rd_shift` with `w = 1`; the bar is the frozen contract's rounding count, and the page's walk keeps the clocked hop's bytes.
Source: `engine/kernel/SPEC_READER.md` section 8, the rounding count; 3.5; `units.mjs` (`6 u = 6.6613e-16`)

~~~~old
| G-W4 unit moves | the six places of the first frame have `odd = 1, 2, 3, 2, 1, 0`; a unit step twice equals the double step: 0 bytes along z, within `3 * 2^-53 * max|psi|` along x and y (one rounding a projector; `1.11e-16` seen at `max = 0.5`) | | the second half taken backward |
~~~~
~~~~new
| G-W4 unit moves | `unitMoves` over the first frame from one site at `(8, 8, 8)`, side 18: the six places have `odd = 1, 2, 3, 2, 1, 0`; from one field, two `rd_shift(0, a, 1, 0)` against one `rd_shift(0, a, 2, 0)`: 0 differing bytes along z with no twist, and within `6 u max|psi|` along x and y (a hop on axes 0 and 1 rounds `2 u`, section 8's count, and three hops are compared); after `unitMoves` the field's bytes equal those of `tick(1)` alone | `1.11e-16` at `max = 0.5` on the lead's earlier prototype (`wm9_last.mjs`) | the second unit move taken backward |
~~~~

#### C38. C.9: G-W5 on the frozen view

Where: C.9, G-W5 (base line 997).
Reason: The view's bars are the frozen contract's; `D_c` is not clamped.
Source: `engine/kernel/SPEC_READER.md` 4.1, G-RD6(a) to (c)

~~~~old
| G-W5 the view | kept shares: uniform `1`; one site `1/27` and `1/729`; a wave equal to `prod ((1 + 2 cos kappa_a)/3)^2` within `1e-12`; `kept + dropped + rest = whole` within `1e-12` | `1.000000`, `0.037037`, `0.001372`, `0.021948`, `0.111111`, `0.829345` | the sum scaled by `1/27` in place of `1/sqrt 27` |
~~~~
~~~~new
| G-W5 the view | through `kept(j)`: uniform `1`; one site of amplitude 1 at `(9, 9, 9)`, `1/27` at tier 1 and `1/729` at tier 2, each within `2 u` (G-RD6(c)); a wave equal to `prod ((1 + 2 cos kappa_a)/3)^2` within `(13 V + 124) u`, `8.431e-12` at `V = 5832` (G-RD6(b)); `D_c` read at `144 + 8 c` is `W_c - sq(a_c)` on bits, unclamped (G-RD6(a)); `kept + dropped + rest = whole` of `allocate` within `1e-12 * whole` | `1.000000`, `0.037037`, `0.001372`, `0.021948`, `0.111111`, `0.829345` | `W_c` read at offset `144` in place of `96` |
~~~~

#### C39. C.9: G-W6 on the begin-phase law and the driven frame

Where: C.9, G-W6 (base line 998).
Reason: The law the frozen contract states is by the place where the readers began; the page's check reads it through the kit with G-RD5's cases and pins, and reads the step of three with G-RD4's bar. The order is checked only at the places G-RD5's note measured.
Source: `engine/kernel/SPEC_READER.md` G-RD4, G-RD5, the fixtures paragraph; the base's `wm3_tiers.mjs` row (A.2)

~~~~old
| G-W6 the clock and the gap | free walk, sides 18, 6, 2, direction `(0.36, 0.48, 0.8)`: the gap of tier 1 at step 15 at `r = 0.05` over the gap at `r = 0.0125` lies between 32 and 128, so that its order in `r`, the logarithm to base 4, rounds to 3; along `(1, 0, 0)` the gap at steps 15, 30, 45 is under `1e-13`; inside a frame the gap is above `0.3 r` | ratio `63.5` (`30.724 r^3` and `30.956 r^3`); `3.3e-16` to `4.0e-16` along the grid; `0.36 r` at step 1 | the coarse walk stepped one step late (first order at the frame's end) |
~~~~
~~~~new
| G-W6 the clock and the gap | Part one, the begin-phase law: G-RD5's 225 cases through the kit, with G-RD5's fixtures (`stack(inst, 18, 18 kappa, 2)`, `tick(p)` on the zero field, the plane wave written, `begin()`, `tick(15)`, `gap(1)`): `d / r^3` at begin place 0 and `d / r^2` at places 1 to 14, at `r = 0.0125`, equal G-RD5's pins to four decimals; the order in `r` on `(0.36, 0.48, 0.8)` (log2 of `d(2r) / d(r)` at `r = 0.0125` and `0.00625`) rounds to 3 at places 0, 5 and 10, and to 2 at places 1, 2 and 7. Looked at inside a frame: begun at 0, after `tick(1)` the gap is above `0.3 r`. Part two, the driven frame: station VI part two's run (side 18, two tiers, one site at `(9, 9, 9)`), `begin()` at each frame's start and the frame's five `drive` steps; `gap(1)` at each frame's end within G-RD4's `(95 kappa + 41) u`, `5.9356e-14` for this seed | G-RD5's pins (A.2); `0.36 r` at step 1 (`wm3_tiers.mjs`); G-RD4's largest `4.417e-16` | the kit begins the readers one hop late (order 2 at place 0) |
~~~~

#### C40. C.9: G-W7 on the frozen walk

Where: C.9, G-W7 (base line 999).
Reason: The walk is the header's clock words and every tier's buffers, as G-RD9 hashes it; the page's draws are `allocate` and `tierPicture`.
Source: `engine/kernel/SPEC_READER.md` G-RD9

~~~~old
| G-W7 the walk does not depend on the reader | sha256 of the field after 45 steps, with `rd_view` and `rd_marks` called after every step at `j` in 0, 1, 2, `cap` in 1, 64, 2036, `eps` in -1, 0, `1e-4`, 1, against the same run with no such call | equal | a draw that writes one byte of the field |
~~~~
~~~~new
| G-W7 the walk does not depend on the reader | a hash of the walk as G-RD9 takes it (header bytes 0 to 15, 20 to 31 and 64 to 255, and both buffers of every tier) after 45 steps, with `rd_view`, `rd_defect(j)`, `allocate` and `tierPicture` called after every step at `j` in 0, 1, 2, `cap` in 1, 64, 2036, `eps` in -1, 0, `1e-4`, 1, against the same run with no such call | equal | a draw that writes one byte of tier 0's field |
~~~~

#### C41. C.9: G-W8, the lines and the count

Where: C.9, G-W8 (base line 1000).
Reason: The box's lines are the host's records in the water cube's order; `rs_marks_end()` returns the count.
Source: `engine/kernel/SPEC_READER.md` section 6, rule 9; G-RD8(e)

~~~~old
| G-W8 marks are well formed | `refusal()` of `kernel.js` is null; every record's kind is 7 or 2; `info.count <= cap`; `flags` is 2 on every block above `info.tier` (on all of them when `info.count > 512`) and 0 otherwise; `detail` is the block's tier; the blocks come from tier `T` down in raster order, then the twelve lines in the order of K6; `batches()` returns every record once, in order, split where the kind, the coarse bit or the variant changes | on the prototype, with records written by the script: `7x7:coarse 7x27 2x12 7x7:coarse:v30` (`wm12_join.mjs` part H) | a flags byte of 4 in record 0 (`refusal()` names it, part E); `cap + 1` blocks |
~~~~
~~~~new
| G-W8 marks are well formed | `refusal()` of `kernel.js` is null; every record's kind is 7 or 2; `info.count <= cap`; `flags` is 2 on every block above `info.tier` (on all of them when `info.count > 512`) and 0 otherwise; `detail` is the block's tier; the blocks come from tier `T` down in raster order, then the twelve lines in the water cube's order (C.3); `info.records` equals the count `rs_marks_end()` returned; `batches()` returns every record once, in order, split where the kind, the coarse bit or the variant changes | on the prototype, with records written by the script: `7x7:coarse 7x27 2x12 7x7:coarse:v30` (`wm12_join.mjs` part H) | a flags byte of 4 in record 0 (`refusal()` names it, part E); `cap + 1` blocks |
~~~~

#### C42. C.9: G-W9 and the tier's gate of the same number

Where: C.9, G-W9 (base line 1002).
Reason: The frozen contract gates the kept reader's record against an independent program.
Source: `engine/kernel/SPEC_READER.md` G-RD13(d)

~~~~old
| G-W9 the reader's record | uniform pattern along colour's axis, side 6: kept `cos(p pi / 30)` at every place within `1e-12` (`0.866025`, `0.5`, `0` at 5, 10, 15); fresh each frame `cos^m(pi/6)`; fresh each step `cos^p(pi/30)`; spin up, fresh each frame: R4 at step 5 with defect `1/6`. One site lit, side 24, kept, `pi/60`: `0.885684 + 0.045337 i` after the beat, to six digits | as listed | the angle doubled |
~~~~
~~~~new
| G-W9 the reader's record | uniform pattern along colour's axis, side 6: kept `cos(p pi / 30)` at every place within `1e-12` (`0.866025`, `0.5`, `0` at 5, 10, 15); fresh each frame `cos^m(pi/6)`; fresh each step `cos^p(pi/30)`; spin up, fresh each frame: R4 at step 5 with defect `1/6`. One site lit, side 24, kept, `pi/60`: `0.885684 + 0.045337 i` after the beat, to six digits (the tier's gate G-RD13(d) reads the same number on side 28 against the read-walk explorer's program, within `5e-7`) | as listed | the angle doubled |
~~~~

#### C43. C.9: G-W10, the mirror in the kit

Where: C.9, G-W10 (base line 1003).
Reason: The mirror is the host's byte rule on the frozen contract.
Source: `engine/kernel/SPEC_READER.md` section 10, the table of cuts, the row of `rd_conj`

~~~~old
| G-W10 the mirror | one frame, random states on both branches: run 3 against run 2 (B.3 V) under `1e-13`, with and without a twist | `1.3e-16`, `1.4e-16` | no exchange of the branches (`0.5176`); the twist not negated (`1.11`) |
~~~~
~~~~new
| G-W10 the mirror | one frame, random states on both branches: run 3 against run 2 (B.3 V) under `1e-13`, with and without a twist; the mirror is K2's byte rule at `rd_field_ptr(0)` and `fd_set_twist` negated, in the kit | `1.3e-16`, `1.4e-16` | no exchange of the branches (`0.5176`); the twist not negated (`1.11`) |
~~~~

#### C44. C.9: G-W14, the refusals at boot

Where: C.9, G-W14 (base line 1006).
Reason: R7, R9 and R10 are the kit's boot refusals; R11 is the page's when it has no drawer.
Source: C.3 of this delta (`boot`); `docs/water-cube/cube.mjs:179-221`

~~~~old
| G-W14 refusals | each of R1 to R7 and R9 to R12 fires on its trigger with its code and its text, and changes no kernel byte (R9: one byte of the kernel flipped in memory before `check`; R10: `simdOk` false; R11: `glOk` false; R12: a flags byte of 4 written into record 0) | | the refusals switched off: the gate must then fail (the fence, inverted) |
~~~~
~~~~new
| G-W14 refusals | each of R1 to R7 and R9 to R12 fires on its trigger with its code and its text, and changes no kernel byte (R7: one ABI name taken out of the exports passed to `missingExport`; R9: one byte of the kernel flipped in memory before `boot`; R10: `simdOk` false; R11: no drawer; R12: a flags byte of 4 written into record 0) | | the refusals switched off: the gate must then fail (the fence, inverted) |
~~~~

#### C45. C.9: G-W18, the second ladder

Where: C.9, after G-W16 (base line 1007).
Reason: B.1a's panel quotes the register; the gate reads every row against its file.
Source: B.1a of this delta

~~~~after
| G-W16 the page | every id the scripts ask for is in the markup; the viewport line is the one of C.4; no `src`, `href` or `fetch` to another origin; `formatState(parseState(q)) = q` on twelve sample states; every station has one cue for each story sentence, and every cue is in the table of C.7; no `toFixed`, `toPrecision` or `toExponential` on a value that is not a kernel read or the unit scale | | an id removed from the markup |
~~~~
~~~~new
| G-W18 the second ladder | every row of `LADDER2` in `stations.mjs`: its file under `standard/registry/` exists, and its standing (line 7) and its link below (`id` and `relation`) equal the file's; every count of water's place quotes its file at its line, word for word; the panel's two tables are those rows in order | as B.1a | `tiers.molecule` given the standing `tier` |
~~~~

#### C46. C.9: the page's checks beside the tier's gates

Where: C.9, after "The gate renders nothing" (base line 1009).
Reason: The frozen contract's gates and the page's checks read several of the same things; each stands on its own program.
Source: `engine/kernel/SPEC_READER.md` section 8; `engine/kernel/reader_ref.mjs` (named at `SPEC_READER.md:5`)

~~~~after
The gate renders nothing: WebGL is not under Node. A browser run of the page is a step of the build, done by hand and shown to the lead (F.3 O7).
~~~~
~~~~new

**The page's checks beside the tier's gates.** Several of the page's checks read what a gate of the frozen contract reads, through the kit's calls: G-W2 and G-RD2 (fifteen hops are one beat), G-W5 and G-RD6 (the view and its ledger), G-W6 and G-RD5 with G-RD4 (the gap's law and the driven frame), G-W7 and G-RD9 (a view, a price and a draw move nothing), G-W8 and G-RD8 (the marks and a host's records), G-W9 and G-RD13(d) (the reader's record); the kit's clock check is G-RD10's clock. The tier's gates stand on the reference, `engine/kernel/reader_ref.mjs`, and do not import the kit; the page's checks stand on the kit and do not replace them.
~~~~

#### C47. C.10: the plant list

Where: C.10, the comment's list of plants (base line 1021).
Reason: The plant of G-W6 is a late begin.
Source: G-W6 of this delta

~~~~old
#   (a word added to a sentence; a mark changed; the beat's table shifted; the coarse walk a step late;
~~~~
~~~~new
#   (a word added to a sentence; a mark changed; the beat's table shifted; the readers begun a hop late;
~~~~

#### D1. D.1 replaced: one reader kit for this page and the water cube

Where: D.1 whole, from its heading to "Where the module lives" (base lines 1060 to 1100).
Reason: The task asks whether the model's pages and the cube page share one reader kit, and how. They do: the frozen contract names both pages, and the cube's host already holds half of the kit. The first D.1 listed eighteen differences between two designs written apart; the frozen contract settled each of them, and this says how. The first D.1 called `docs/holon-draw/` a byte copy of the crate's `web/` for `draw.js`; the copy of `draw.js` is the crate's at `f206a4f`, and the crate's file has changed since.
Source: `engine/kernel/SPEC_READER.md:5`, section 6, section 10, G-RD0, G-RD8(e); `docs/water-cube/cube.mjs:28-82, 176-221, 204-206, 339-399` and `docs/water-cube/smoke.mjs:17-28, 115-127` (both untracked, read only); `sha256sum docs/holon-draw/kernel_reader_simd.wasm`; `engine/kernel/SPEC_S5.md:3-4`; `git show f206a4f:engine/crates/holon-draw/web/draw.js | cmp - docs/holon-draw/draw.js` (the same bytes), `cmp` of `kernel.js` and `text.js` (the same bytes), `git log --no-merges f206a4f..HEAD -- engine/crates/holon-draw/web/draw.js` (eight commits)

Range digest: `1f103d9acb67c41c103bbaba767ec361995813b16f2dcefca25de78ba60eded8` (the 41 lines replaced).

~~~~from
### D.1 What this page and the ported water cube share
~~~~
~~~~to
**Where the module lives.** One copy under `docs/holon-draw/`, because the pages are served from `docs/` and a page cannot import from `engine/`. `docs/holon-draw/` is today a byte copy of `engine/crates/holon-draw/web/` for `draw.js`, `kernel.js` and `text.js`, with no gate on the copy (`engine/ci-gates.sh` names neither directory). `reader.mjs` belongs to the kernel tier and not to the drawing crate, so it has no twin under the crate; the kernel's own Node gates import it from `docs/holon-draw/`.
~~~~
~~~~new
### D.1 One reader kit for this page and the water cube

**Yes: the two pages share one reader kit,** `docs/holon-draw/reader.mjs` (C.3), over one served kernel, `docs/holon-draw/kernel_reader_simd.wasm`, under one pin. The frozen contract names both as the pages that draw from the tier: "Two pages draw from marks this tier writes: the water cube (`docs/water-cube/`) and the reader page (`docs/reader/`)" (`engine/kernel/SPEC_READER.md:5`). The water cube's host, `docs/water-cube/cube.mjs`, already holds half of the kit.

**Why one, and why now.** The cube's host was written to the contract. It holds the pin, the adapter table, the boot with its three refusals, the header's offsets, the count-only fit of a budget and the box's twelve lines (`cube.mjs:28-82, 176-221, 339-399`). Two copies of that half hold two pins, and the two differ today: `cube.mjs` pins `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`, which G-RD0 names as the draft's bytes before the review's N2, and the served file is the prototype's, `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`. Read from the code, and run by neither this delta nor this design: at the served file the cube's boot refuses with 'digest' (`cube.mjs:204-206`), and its gate's W-01 is RED (`docs/water-cube/smoke.mjs:115-127`). One kit holds one pin, moved in one step when the tier ships.

**How.** The cube's owner moves the shared half into `docs/holon-draw/reader.mjs` (C.3, "What moved, and what stays"). This page adds six names to its ABI (`rd_view_ptr`, `rd_shift`, `rd_sync`, `rd_read`, `rs_marks_begin`, `fd_set_twist`), and the stack, the branches, the seeds, the host reads and `allocate`. `cube.mjs` imports `KERNEL`, `KERNEL_URL`, `ABI`, `HEADER`, `RECORD`, `MAX_MARKS`, `BOX_LINES`, `BOX_RGBA`, `BOX_WIDTH`, `CELL_M`, `FRAME_S`, `SIMD_PROBE`, `sha256hex`, `Refusal`, `missingExport`, `tiersFor`, `boot` and `tierPicture`, and keeps the rest. The cube's file is another workflow's; this design changes no byte of it.

| shared, in the kit | this page's own | the water cube's own |
|---|---|---|
| the pin and `KERNEL_URL`; `ABI` with its parameter counts; `HEADER`; the record's 52 bytes and the buffer's 2,048 records; `boot` and its refusals 'digest', 'simd' and 'export'; `tiersFor`; the cell and the frame; the box's twelve lines; `tierPicture`, the picture of one tier by the kernel's `rd_marks`; the camera | the stack (`rd_sync`, `rd_hop`, `rd_defect`, `rd_shift`); the branches (`rd_read`, the mirror's byte rule, the let-go); the seeds; the host reads; `allocate`, the picture of several tiers through `rs_put52`; the stations, `parseState` and `formatState` | its scenes (`stripes`, `packet`, `site`), the push (`rd_kick`), the swing (`rd_mode`), its proof runs and HUD reads, `CALC`, and its water rows: the bond, `0.957` Å, and the sound, `1,497` m/s, both labelled context |

**What stays apart.** The cube's `rd_kick` and `rd_mode`, its water rows and its owed lines are its own; this page has no water, no atom and no viscosity on it, and the frozen contract states no water ("No export names an atom or a molecule", section 10). This page's wider readers, the reader's two branches and the begin place are its own; the cube runs the walk with no read and calls no `rd_sync`. Neither links the other as part of its content. A foot link is the lead's choice.

**What the frozen contract settled of the first version's eighteen rows.** The mark writer (rows 1 to 7, 10 and 13) is `rd_marks(cap, j, what, scale)`: one tier, heaviest first, in the manner of the cube's design, the radius `sqrt(w) * scale`, the tag a site's index plus one, the coarse flag on every mark past 512, the colour by the heaviest copy, and a dropped share drawn in its own colour (section 6). The mixed-tier allocator, its phase hue, its grey mix and its record of twelve numbers are the host's `allocate` (C.3) until an amendment brings `rd_scene`. The buffer (rows 8 and 9): there is no `rd_marks_cap` and no `rd_tiers`; the cap is 2,048 (rule 1) and the count of tiers is header word 4. The box (row 11): the cube's width and colour, written by the host through `rs_put52` (rule 9; G-RD8(e)). Batches (row 12): the kit's `batches` splits on the coarse bit and serves this page; the cube keeps `k.tile`. The served kernel, the host module and the checks (rows 14 to 16): one copy under `docs/holon-draw/`, one kit, and four checks that read one text, `docs/holon-draw/checks/reader_checks.mjs`: the pin and the ABI (`W-01`, `W-02`; G-W0), fifteen hops are one beat (`W-06`; G-W2), a read moves nothing (`W-09`; G-W7), the records are well formed (`W-04`; G-W8). The viewport (row 17): zoom allowed (C.4). A missing export (row 18): the boot refuses with 'export', which is R7 on this page and RED in both gates.

**Where the module lives.** One copy under `docs/holon-draw/`, because the pages are served from `docs/` and a page cannot import from `engine/`. `docs/holon-draw/` holds copies of three files of `engine/crates/holon-draw/web/`. `kernel.js` and `text.js` are the crate's, byte for byte. `draw.js` is the crate's as it stood at `f206a4f`, vendored by `da5bfc35` ("byte copies @ f206a4f"), and the crate's file has changed since in eight commits, the latest `f308fb0c` (`git log --no-merges f206a4f..HEAD -- engine/crates/holon-draw/web/draw.js`); the copy has not. No gate checks the copies (`engine/ci-gates.sh` names neither directory). The pages draw with the copy in `docs/holon-draw/`. The kit belongs to the pages and not to the drawing crate, so it has no twin under the crate. The tier's own gates compare the kernel with its reference, `engine/kernel/reader_ref.mjs`, and do not read the kit (`SPEC_READER.md:5`, section 8). The water of S5a is the scaffold kernel's, a fragment `src/99_water5.wat` by its contract (`engine/kernel/SPEC_S5.md:3-4`), and not the reader tier's; neither page loads it.
~~~~

#### D2. D.2: the rungs of matter, listed and not drawn

Where: D.2, the row of the ladder's rungs above and beside the walk (base line 1109).
Reason: B.1a lists the register's rows of matter beside the rail; none is drawn.
Source: B.1a of this delta

~~~~old
| rungs above and beside the walk: atoms, water, the drop, the sea, Earth and Moon, the solar system, the galaxy, the cosmic web; catalogue, measured, wager and illustration rungs | none of them: only what One walk states |
~~~~
~~~~new
| rungs above and beside the walk: atoms, water, the drop, the sea, Earth and Moon, the solar system, the galaxy, the cosmic web; catalogue, measured, wager and illustration rungs | none of them is drawn: only what One walk states. The register's rows of matter, the six tiers and the hydrogen-bond sector, are listed beside the rail in a folded panel, each with its standing and its link below (B.1a) |
~~~~

#### E1. E.3: the allocator is the kit's

Where: E, requirement 3 (base line 1124).
Reason: The mixed-tier allocator is the host's on the frozen contract.
Source: A.4 (K6) and C.3 of this delta; `engine/kernel/SPEC_READER.md` section 10, the table of cuts

~~~~old
3. **One allocator: fine where the reader resolves, coarse on conserved totals elsewhere, the remainder reported.** `rd_marks` (A.2, K6): blocks split down to the reader's tier where they drop more than `eps`; elsewhere a block is drawn whole on its `W`, which sums to the walk's conserved norm; `rest` is reported; `kept + dropped + rest = whole` is gated (G-W5). Past `cap` the reader is shown a wider tier whole and is told (A.2 step 4; G-W17).
~~~~
~~~~new
3. **One allocator: fine where the reader resolves, coarse on conserved totals elsewhere, the remainder reported.** the kit's `allocate` (A.2; A.4, K6; C.3): blocks split down to the reader's tier where they drop more than `eps`; elsewhere a block is drawn whole on its `W`, which sums to the walk's conserved norm; `rest` is reported; `kept + dropped + rest = whole` is gated (G-W5). Past `cap` the reader is shown a wider tier whole and is told (A.2 step 4; G-W17).
~~~~

#### E2. E.6: the whole norm, from tier 0

Where: E, requirement 6 (base line 1127).
Reason: `fd_norm2` reads the family's own field, not the reader's tier 0.
Source: `engine/kernel/SPEC_READER.md` section 2, 4.5, 5.2; `docs/water-cube/cube.mjs:332`

~~~~old
6. **Whole-only readouts add the bank back.** The norm on the page is always `whole = fd_norm2()`, the same at every tier, beside kept, dropped and rest.
~~~~
~~~~new
6. **Whole-only readouts add the bank back.** The norm on the page is always `whole`, `res0` of `rd_mode(0, 0, 0, 0, 0)` or `res2` of `rd_defect(j)`, the same at every tier, beside kept, dropped and rest.
~~~~

#### E3. E.8: the coarse law on one instance

Where: E, requirement 8 (base line 1129).
Reason: The kernel keeps every tier's clock (3.4), gated on bits (G-RD10).
Source: `engine/kernel/SPEC_READER.md` 3.4, G-RD10

~~~~old
8. **A coarse holon runs its own closed law `h`, jumped over `n` frames.** The stack: tier `t` is the same walk on its own sites, one step for `3^t` steps below (`stack.tick`). The gap chip is its realised cost against the view.
~~~~
~~~~new
8. **A coarse holon runs its own closed law `h`, jumped over `n` frames.** The stack: tier `t` is the same walk on its own sites, one hop of its own beat for every `3^t` fine hops, every tier on one instance (`rd_hop`, `SPEC_READER.md` 3.4; G-RD10). The gap chip is its realised cost against the view.
~~~~

#### E4. E.9: the window by the begin place, and the two senses of tier

Where: E, requirement 9 (base line 1130).
Reason: The frozen contract's law depends on where the readers began. The required sentence of A.1a closes the requirement, with the free walk's law stated for the free walk and the limit for any massless walk (check F5, F6).
Source: `engine/kernel/SPEC_READER.md` G-RD5, section 10; `conformance/unify/reader_explore/tier-reader/REPORT.md:7, 12, 16`; `conformance/omega/RIPPLES1_STAKE.md:275-276`; `TIERS.md:57`; check F5, F6

~~~~old
9. **Each tier states carried, dropped with price, the +1, window; a closed uncarried block is a sector; the procedure repeats, the law does not.** On the tier line's record: carried, the twelve numbers a block; dropped, `D` with its share; the +1, what the finer reader adds, shown by the witness pair of the tier-reader REPORT (two sites of one block, equal views before, `|a1 - a2| = 0.136713` after one beat); window, the tier's frame ends for long waves, third order, with its regime. Owed: the `tier` standing with its price, `carried_by` and measured window in the declaration (F.3 O8); until then `walk.tier` is a `rung` with a closure certificate.
~~~~
~~~~new
9. **Each tier states carried, dropped with price, the +1, window; a closed uncarried block is a sector; the procedure repeats, the law does not.** On the tier line's record: carried, the twelve numbers a block; dropped, `D` with its share; the +1, what the finer reader adds, shown by the witness pair of the tier-reader REPORT (two sites of one block, equal views before, `|a1 - a2| = 0.136713` after one beat); window, the tier's frame ends for long waves: third order when the readers began at a face and second order when they began inside a frame (G-RD5), with its regime. Owed: the `tier` standing with its price, `carried_by` and measured window in the declaration (F.3 O8); until then `walk.tier` is a `rung` with a closure certificate: **a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8)**. On the free walk "the coarse reader's walk is the same walk at three times the cell, and nothing else" (`conformance/unify/reader_explore/tier-reader/REPORT.md:12`), where "Free" means "the encounter is the identity" (`:7`); every tier pays the same closure price in the limit, "for any massless walk" (`conformance/omega/RIPPLES1_STAKE.md:275-276`); with the kernel's encounter on, "The fd_* encounter does not scale with the tier as it stands" (`REPORT.md:16`). "What is shared across tiers is the procedure, not the law" (`TIERS.md:57`) is said of the register's tiers, listed in B.1a.
~~~~

#### E5. E.14: the begin place in the head line, and the situation language's position

Where: E, requirement 14 (base line 1135).
Reason: The reader's phase has two places; the place is the situation language's position.
Source: `engine/kernel/SPEC_READER.md` 4.4; `standard/HSL-DRAFT.md:430-433`

~~~~old
14. **The reader's phase is part of every read.** The head line of `#numbers` at every station: "Step {n}, place {p}, beat {beats}, {keep}, {order}, {cadence}". The pair schedule of the family is not used: the page runs the free walk (theta 0) and says so in the foot.
~~~~
~~~~new
14. **The reader's phase is part of every read.** The head line of `#numbers` at every station: "Step {n}, place {p}, beat {beats}, begun at place {p0}, {keep}, {order}, {cadence}". The place is the situation language's `position { cycle, at }` on the beat of 15 places (B.2). The pair schedule of the family is not used: the page runs the free walk (theta 0) and says so in the foot.
~~~~

#### E6. E.17: the acuity half, in ACUITY-B's regime

Where: E, requirement 17, at its end (base line 1138).
Reason: The acuity half's numbers belong to ACUITY-B's scene, hydrogen atoms at `T_full` 6,086 K, not water; acuity on water is the follow-up ACUITY-B names. The window and the re-seat rest on `TIERS.md` and the mesh's rule. This takes check fault F13 ("T_full 6,086 K, hydrogen atoms, not water").
Source: `conformance/water_observatory/ACUITY_B_RESULTS.md:13-15, 22, 24, 25, 29-32, 41, 45, 52, 93-94`; `engine/SCAFFOLD.md:231`; `TIERS.md:45-49`; `engine/MESH_DESIGN.md:61-64`

~~~~old
17. **The paper supplies the phase half only; the acuity half comes from `OBJECT.md`, SCAFFOLD and ACUITY-B.** The foot says it in one sentence: "The beat, the read and the reader are the paper's. That a wider reader is shown a view with a price is the holon contract's." The tier's clock is Ruling 2.37 (d) ‡; the view, the price and the refusals cite `OBJECT.md:34-45`, `:112`, `:261`, `:303`.
~~~~
~~~~new
17. **The paper supplies the phase half only; the acuity half comes from `OBJECT.md`, SCAFFOLD and ACUITY-B.** The foot says it in one sentence: "The beat, the read and the reader are the paper's. That a wider reader is shown a view with a price is the holon contract's." The tier's clock is Ruling 2.37 (d) ‡; the view, the price and the refusals cite `OBJECT.md:34-45`, `:112`, `:261`, `:303`. The acuity half's one measured run is ACUITY-B's, and its numbers belong to its regime: "the staked 64-atom periodic hydrogen lattice (10 bohr spacing, seeded thermal velocities, 2,048 steps in 32 grain frames)" (`conformance/water_observatory/ACUITY_B_RESULTS.md:13-15`), where "carrying the unobserved region coarse cost the observed thing 0.018 bohr and 4% of a well depth while skipping three quarters of the pair evaluations" (`:29-31`): the observed atoms' rms deviation from the full dynamics is `0.0176` bohr (`:22`), `76.4%` of the pairs are skipped (`:24`), and the scene has 56 transitions (`:25`). "The observer's frame selects FINE ALLOCATION, not thinghood" (`:31-32`). That scene runs at `T_full = 6,086` K at 10 bohr (`:41`): hydrogen atoms, not water. At 6 and 3 bohr the lattice "releases into a hot, dense gas" (`:45`), and "The temperatures are a property of these scenes" (`:52`). S4 of the kernel holds these numbers to the bit (`engine/SCAFFOLD.md:231`). Acuity on water is the follow-up ACUITY-B names, "the certified-water reading (12 atoms, the census protocol, needs the O-O curve generated)" (`:93-94`): run owed O11. A tier's window is "the range of budgets over which its carried set does not change" (`TIERS.md:45-46`). A re-seat is a re-root, and "a certificate earned on one side of a re-root states nothing on the other" (`engine/MESH_DESIGN.md:62-63`); "a multi-tier mesh is uncertified by construction" (`:64`). That is the ground of R3. Its Lean witness, `GrainFloor.lean`, is not in this worktree's `lean/CIRISHolon/`.
~~~~

#### F1. F.1: where the read and the mirror live on the frozen contract

Where: F.1, the paragraph before the table (base line 1146).
Reason: The read is an export of the frozen contract; the mirror stays the host's.
Source: `engine/kernel/SPEC_READER.md` 5.4, section 10, the table of cuts

~~~~old
All under `nice -n 19`, Node 22, one thread, each under two seconds. Scripts in `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/`. They read the lead's `proto.wasm` and the shipped `kernel_relational_simd.wasm` and write no file. Where a check needs the read (K1) or the mirror (K2), the script applies it to the prototype's field; the kernel tier is to do it itself.
~~~~
~~~~new
All under `nice -n 19`, Node 22, one thread, each under two seconds. Scripts in `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/`. They read the lead's `proto.wasm` and the shipped `kernel_relational_simd.wasm` and write no file. Where a check needs the read (K1) or the mirror (K2), the script applies it to the prototype's field; on the frozen contract the read is the kernel's `rd_read` (5.4) and the mirror stays the host's byte rule (section 10, the table of cuts).
~~~~

#### F2. F.2: what is not run, on the frozen contract

Where: F.2, the bullets on K1 to K7 and on the allocator and the view (base lines 1170 to 1171).
Reason: The frozen contract answers every ask; what is not run is this page's own code and checks.
Source: A.4 of this delta; `engine/kernel/SPEC_READER.md:3`, section 8, G-RD5

~~~~old
- K1 to K7 do not exist in a kernel. Unit moves (K3) and the step of three (K4) were not run on a kernel in any form; the read (K1) and the mirror (K2) were run as script arithmetic on kernel fields.
- The allocator (K6) and the view (K5) were not built; the view's numbers come from a script's reduce over kernel fields.
~~~~
~~~~new
- On the frozen contract every ask is answered (A.4): K1, K5 and K7 by exports, K3 and K4 by `rd_shift`, K2 and the mixed-tier allocator by the host. This page's checks of them (C.9) are not run: the kit, the page and the page's gate are not written. The contract's own gates ran on its prototype (section 8, every number marked "prototype").
- The kit's `allocate` is not written. The view it reads is gated by G-RD6 on the prototype. The first version's view numbers came from a script's reduce over kernel fields; its gap at begin place 0, `30.956 r^3` on `(0.36, 0.48, 0.8)` and `31.293 r^3` on `(1, 1, 1)/sqrt 3` at `r = 0.0125`, are G-RD5's pins `30.9561` and `31.2935` to the digits printed.
~~~~

#### F3. O4: the block's origin on the page

Where: F.3, O4 (base line 1181).
Reason: The frozen contract gates an origin as a translation; the page keeps origin 0, and the explorer ran origin 0 only.
Source: `engine/kernel/SPEC_READER.md` 4.3, G-RD6(d); `conformance/unify/reader_explore/tier-reader/REPORT.md:119, 230`

~~~~old
- **O4. The block's origin.** Every view here has its blocks at origin `(0, 0, 0)`; the tier-reader explorer ran no other.
~~~~
~~~~new
- **O4. The block's origin on the page.** The frozen contract gates an origin as a translation (`rd_set_origin`, G-RD6(d)); the tier-reader explorer ran origin 0 only ("no other block origin was run", `conformance/unify/reader_explore/tier-reader/REPORT.md:119`). Every view on this page keeps its blocks at origin `(0, 0, 0)`. Owed: the page's reads at the 27 origins of a block, the third of the reader's "three numbers" (`REPORT.md:230`).
~~~~

#### F4. O5: side 54 is in the contract; the gap law over three maps is owed

Where: F.3, O5 (base line 1182).
Reason: Side 54 with four tiers is built and gated by the frozen contract; what is owed is the law over three maps.
Source: `engine/kernel/SPEC_READER.md` 3.3, G-RD11, section 2

~~~~old
- **O5. A window of four tiers.** Side 54 (54, 18, 6, 2; about 30 MB for two buffers by the tier-reader REPORT) and the gap law over three maps; with it, a posted price for a view three tiers above a base. Widens by one tier the window R3 names.
~~~~
~~~~new
- **O5. A window of four tiers.** Side 54 with four tiers (54, 18, 6, 2) is in the frozen contract (`rd_init` 3.3; G-RD11 builds it; one instance of 549 pages holds it). Owed: the gap law over three maps, read through the kit, and with it a posted price for a view three tiers above a base. Widens by one tier the window R3 names.
~~~~

#### F5. O6: the step of three on the page

Where: F.3, O6 (base line 1183).
Reason: G-RD4 gates the driven frame on the prototype; the page's run is owed.
Source: `engine/kernel/SPEC_READER.md` G-RD4

~~~~old
- **O6. The step of three on the kernel.** K4, then the view of the driven walk against the wider walk at every place (the reference program's `4.4e-17` to `7.9e-17`, on a kernel).
~~~~
~~~~new
- **O6. The step of three on the page.** G-RD4 gates the driven frame on the prototype (largest `4.417e-16`, 0.0073 of its bar). Owed: station VI part two's run through the kit, with G-W6 part two.
~~~~

#### F6. O8: the price's instrument and its staked read

Where: F.3, O8 (base line 1185).
Reason: The instrument is in the frozen contract; the register asks a price for a named consumer, with its standard error and nulls.
Source: `engine/kernel/SPEC_READER.md` 4.5; `standard/HOLON-DECL.md:173`

~~~~old
- **O8. The tier's price.** What a consumer loses when the wider tier's own walk stands in for the view, with a standard error and nulls, so that `walk.tier` can stand as a `tier` in the register.
~~~~
~~~~new
- **O8. The tier's price.** What a consumer loses when the wider tier's own walk stands in for the view, with a standard error and nulls, so that `walk.tier` can stand as a `tier` in the register. The instrument is `rd_defect` (4.5), the price per unit of kept norm. Owed: the staked read, with a consumer named in `carried_by`, its budget, and the price with its standard error and its nulls (`standard/HOLON-DECL.md:173`).
~~~~

#### F7. O9 on `rd_shift`; O10 the begin place; O11 acuity on water

Where: F.3, O9, and two runs owed after it (base line 1186).
Reason: Unit moves are `rd_shift`; the begin place and acuity on water are runs the revision names.
Source: `engine/kernel/SPEC_READER.md` 3.5, section 8's rounding count, G-RD5; `conformance/water_observatory/ACUITY_B_RESULTS.md:93-95`

~~~~old
- **O9. Unit moves on the kernel.** K3, then G-W4 with its derived bar.
~~~~
~~~~new
- **O9. Unit moves on the page.** `rd_shift(0, a, 1, 0)` through `stack.unitMoves`, then G-W4 with its bar from section 8's rounding count (`6 u`).
- **O10. The begin place on the page.** G-RD5 gates the law at all fifteen begin places on the prototype. Owed: the page's run through the kit (`#begin`, G-W6 part one), and the order in `r` at the begin places G-RD5's note does not list (3, 4, 6, 8, 9, and 11 to 14).
- **O11. Acuity on water.** ACUITY-B's regime is hydrogen atoms (E.17). Its named follow-up, "the certified-water reading (12 atoms, the census protocol, needs the O-O curve generated)" (`conformance/water_observatory/ACUITY_B_RESULTS.md:93-94`), is the run that gives the acuity half on water. It is not this page's run: the page draws no water.
~~~~

#### F8. F.4: the tier ships, then the pin moves

Where: F.4, task 2 (base line 1193).
Reason: The frozen contract states the ship rule; the stages by missing export are withdrawn.
Source: `engine/kernel/SPEC_READER.md:3, 5`, G-RD0 to G-RD13

~~~~old
2. The kernel tier ships with K1 to K7 (or the page ships in stages: with the prototype's four exports and K5, K6, K7, stations I, II, III, VI part one, VII and IX run; K1 and K2 add IV, V, VIII and X; K3 and K4 add the body centre and the step of three). A station whose export is missing shows R7.
~~~~
~~~~new
2. The kernel tier ships: its fragments, `engine/kernel/reader_ref.mjs`, the build and the pins go into the repository; gates G-RD0 to G-RD13 pass on the built module; the Rust referee `engine/crates/holon-kernel-ref/src/reader.rs` matches it bit for bit (`SPEC_READER.md:5`, G-RD12). Then the kit's pin moves to the built bytes in one step.
~~~~

#### F9. F.4: the kit, and both pages' shared checks

Where: F.4, task 3 (base line 1194).
Reason: The kit is extracted from the cube's host by its owner; both gates run the shared checks.
Source: D.1 of this delta; `docs/water-cube/smoke.mjs:17-28`

~~~~old
3. Write `docs/holon-draw/reader.mjs` and `docs/holon-draw/checks/reader_checks.mjs`; run G-W0, G-W2, G-W7, G-W8, G-W17. The water cube's `cube.mjs` imports from it (D.1 row 15).
~~~~
~~~~new
3. The kit: the owner of `cube.mjs` moves the shared half into `docs/holon-draw/reader.mjs` (C.3, D.1); this page adds its six names and its members; write `docs/holon-draw/checks/reader_checks.mjs`; run G-W0, G-W2, G-W7, G-W8 and G-W17, and the cube's W-01, W-02, W-04, W-06 and W-09, on the one kit.
~~~~

#### G1. G: five members change

Where: G, the line before the list (base line 1208).
Reason: Item 1 names three declarations, and item 5 is added.
Source: base lines 1429, 1534, 1613, 1692

~~~~old
Four members change when the build writes them into `standard/registry/`:
~~~~
~~~~new
Five members change when the build writes them into `standard/registry/`:
~~~~

#### G2. G: the engine of all three things

Where: G, item 1 (base line 1210).
Reason: `walk.field`, `walk.view` and `walk.tier` each carry the stand-in engine (base lines 1429, 1534, 1613).
Source: base lines 1429, 1534, 1613

~~~~old
1. `walk.field` `step.engine`: the stand-in `engine/kernel/kernel_relational_simd.wasm` becomes `engine/kernel/kernel_reader_simd.wasm`.
~~~~
~~~~new
1. `step.engine` of `walk.field`, `walk.view` and `walk.tier`: the stand-in `engine/kernel/kernel_relational_simd.wasm` becomes `engine/kernel/kernel_reader_simd.wasm` in all three.
~~~~

#### G3. G: the certificate's regime names the begin place

Where: G, after item 4 (base line 1213).
Reason: The law `walk.tier`'s certificate states is third order only when the readers begin at a face.
Source: `engine/kernel/SPEC_READER.md` 4.4, G-RD5; base line 1692

~~~~after
4. Every `stated.quote` and `basis.quote` is checked by the compiler against its file at build time; a quote under 30 characters is refused.
~~~~
~~~~new
5. The `regime` of `walk.tier`'s closure certificate (base line 1692) gains the place where the readers begin: "The readers begin at place 0 (`rd_sync` at tier 0's hop 0)." The law it certifies is third order only when the readers begin at a face (A.2, G-RD5).
~~~~

## Open for the lead

Each is a decision or a run, named once.

1. **The allocator's home.** On the frozen contract the mixed-tier allocator is the host's `allocate` (C3). The way back into the kernel is the contract's own: "a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment", "249 pages more, 798 in all" (`engine/kernel/SPEC_READER.md` section 10, the table of cuts). The amendment is the lead's to call.
2. **The cube's pin.** `docs/water-cube/cube.mjs` pins `7d533471...`, the draft's bytes before the review's N2; the served file is the prototype's `f0658d0d...` (G-RD0). Read from the code, not run: at the served file the cube's boot refuses with 'digest' (`cube.mjs:204-206`) and its W-01 is RED (`smoke.mjs:115-127`). The file is another workflow's; this delta does not change it (D1).
3. **The kit's extraction.** The owner of `cube.mjs` moves the shared half into `docs/holon-draw/reader.mjs`; this page adds six names and its members (C3, D1, F9).
4. **The id prefix and the directory.** The prefix `walk.` in the register and the directory `docs/reader/` are the lead's to accept or rename (C.11, F.4 task 1).
5. **"Begin here" and the URL key `n0`.** A new control and a new key (C12, C22, C30): the reader chooses the place where the wider readers begin, and the gap chip names the order that place gives.
6. **`GrainFloor.lean`.** `engine/MESH_DESIGN.md:61` cites `GrainFloor.lean::cert_does_not_transport_across_reroot` as the witness of the mesh's rule; the file is not in this worktree's `lean/CIRISHolon/`, which holds `Grain.lean` (E6).
7. **O8, the price.** `rd_defect` is the instrument; the staked read (a consumer in `carried_by`, its budget, the price with its standard error and nulls) is what moves `walk.tier` from `rung` to `tier` (F6).
8. **Memory on a phone.** One instance is 549 pages, 35,979,264 bytes; the branches hold two, 71,958,528 bytes (A20, C3). The page in a browser on a phone is run O7.
9. **The Rust referee.** "A Rust referee (`engine/crates/holon-kernel-ref/src/reader.rs`) is owed ...; the tier ships after it" (`SPEC_READER.md:5`). The page ships after the tier (F8).
10. **The order at the other begin places.** G-RD5's note measures the order in `r` at begin places 0, 1, 2, 5, 7 and 10; the order at the other nine is run owed O10 (F7).
11. **The vendored `draw.js`.** `docs/holon-draw/draw.js` is the crate's file as it stood at `f206a4f`; the crate's `engine/crates/holon-draw/web/draw.js` has changed since in eight commits, the latest `f308fb0c`, and the copy has not (D1). Both pages draw with the copy, and the kit splits the records on their bytes 48, 50 and 51 in the host (`batches`, C3). Whether to copy the crate's file again, and with which gate, is the lead's call.
