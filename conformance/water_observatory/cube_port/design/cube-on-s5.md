# cube-on-s5: the water cube page, tier by tier, on the kernel (revised design)

## Changes after the check

The check `/tmp/claude-0/s/139123152730/scratchpad/review/cube-on-s5_check.txt` (STANDS-WITH-FIXES, 17 items) is
applied here in one pass. Each item was first read against the worktree at `d7727bf5`; all 17 hold.

1. Owed (2.7): "Water's viscosity on this kernel" is now "TIP3P's shear rent on this kernel", read by S5A-SHEAR-1.
2. Section 7, row 3 names S5A-SHEAR-1 with its regime (`WO/S5A_SHEAR1_STAKE.md:1, 7, 17, 19, 23, 28, 54, 56, 71-73, 75,
   89`). The drive form is gone. The page shows "a run owed, S5A-SHEAR-1 (draft; campaign number the lead's)". Question
   10 is closed. Section 0, item 3 and 12.1's F4 row follow.
3. The lower page's closure, the continuum card and the ladder's fluid-element and continuum rows name the engine's
   derived model of water (not water, and not this page's TIP3P), and the closure names the face chart. The card opens
   on the top row of the record's tower, its viscosity read once from a driven shear, the cube's own motion fenced.
4. The lede gives water its law (TIP3P, fitted in 1983, declared, not worked out from the walk), "every half cell",
   "Its frame is three of the walk's frames" and "what each one takes from the row below". `#howfar` and section 0,
   item 2 say the rung count is a count of rungs, not a derivation.
5. The S4 row gives ACUITY-B by slot: the placeholder Morse curve (slot 0, DECLARED) and the derived curve (slot 1).
   Section 3.2's S4 card names the slots.
6. "The walk's 5 and 3 are forced" is now "its own": five steps is the least a frame can have (`five_is_least`), and
   three frames make a beat (`beat`, `frame_turn`). Section 5.3 is "The walk's against declared".
7. G-RD5 inside a frame: `d / r²` from `3.7106` (hop 8) to `5.8666` (hop 2), hops 1 to 4, 6 to 9 and 11 to 14.
8. The phase note reads the order in the wave number: a long wave missed by very little, or by much more.
9. "Once walkers meet" is now the kernel's encounter pulse on a uniform state (`SPEC_READER:409`). The lede says "With
   nothing added to the walk".
10. The reader's closure is credited to the explorer's report, its `rung` standing to F5.
11. The fluid element's price is the smallest of three seeds', with its regime and the `0.02` budget.
12. The atom row quotes `TIERS.md:73`'s 2.10 mHa clause whole.
13. The 200 m/s control is shown outside the linear regime (R4′ fires).
14. The owed long-wave viscosity is the derived model's `η(k → 0)`, "at water's relaxation time, and more for this
    model".
15. "Water from the walk itself" rests on campaigns 131, 44 and 28 and on GF2. The explorer's brief and the bound state
    stay off the page, in question 11.
16. The walk row drops the m/s figure. Section 11 keeps its regime (`FRAME_SUMMARY.txt:25`).
17. (a) The chart control reads "Show the flow through the faces". (b) "chemistry takes nothing worked out from it".
    (c) "the same each time you start again and make the same moves". (d) The ring is 239,616 bytes. (e) "A group needs
    at least 2 such molecules" and "The 8, the 2 and the 3 are the kernel's declarations". (f) The 9.12 fs is water's,
    and the kernel holds the bond rigid. (g) "No kernel of the walk gives a viscosity" is a design note, off the page,
    with its regime.

Where the words differ from the check's, and why:
- Item 1 says "the slab is not water" for the check's "film": "slab" is the page's one word for S5a's water and the
  stake's own title word (`WO/S5A_SHEAR1_STAKE.md:1`).
- Items 4, 6, 8, 9 and 17e: a sentence of the lede or a reader note that would pass fifteen words is split, as the port's
  W-14 counts them (`docs/water-cube/smoke.mjs:466-474`). Item 17e shows its number, so "the 2" of the next line has
  its referent. In the lede, "Inside your window it works out" now says "the kernel", since "it" would read as the law.
- Item 10 keeps "On the free walk" before the closed view, as F6 binds.
- Item 14 is also applied to the continuum card's third line, which said "Water's own long-wave value" (water's own
  value is section 7, row 1, measured). Item 3's model and chart are also applied to the ladder table's fluid-element
  and continuum rows, and item 5's slots to section 3.2.
- Item 16's regime, in section 11, is in the record's words: the cell counted in Planck lengths and the frame in as
  many Planck times (`FRAME_SUMMARY.txt:25`). The check's "the frame is set to" is not used: the writing rules bar
  that word for the frame (`CLAUDE.md`, "The maximal").

---

Written 2026-12-21 for the research lead's question: "The walk defines what is inherited by the tier above. Water is 3
tiers up? Look at meshing/acuity and how the object scales to the phase of the reader."

This revises `cube-port.md` (`/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md`). It builds on the verified
answer `tiers-and-water.md` and on its check `tiers-and-water.check.md` (STANDS-WITH-FIXES, 16 faults). Every fix in the
check binds this text; section 12.1 shows where each one lands. The pages workflow's rulings 1 to 7
(`/tmp/claude-0/s/139123152730/scratchpad/wf/pages.js`, "Rulings of the research lead's session") override any design
where they differ. This design follows them.

Nothing in the worktree `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel` was written. This
file holds no page code. The arithmetic is two scratch programs, run under `nice -n 19`:
`/tmp/claude-0/s/139123152730/scratchpad/work/cube-on-s5/units.mjs` and `units2.mjs`.

**Abbreviations.** Paths are relative to the worktree.
- `WO/` = `conformance/water_observatory/`, `RX/` = `conformance/unify/reader_explore/`, `REG/` = `standard/registry/`.
- `SPEC_S5`, `SPEC_READER`, `SPEC`, `DRAW_ABI` are the files of those names under `engine/kernel/`.
- `SCAFFOLD` is `engine/SCAFFOLD.md`.
- **S5a's module is `engine/kernel/kernel_s5.wasm`.** It is built from `engine/kernel/src_s5/` by
  `engine/kernel/build_s5.sh`, and pinned by `engine/kernel/pins5.sha256`, which lists `pins5.json`,
  `src_s5/9a_table5.wat` and `kernel_s5.wasm`. The source is the S5a builder's (task #7) draft Amendment 2, item 1
  (`/tmp/claude-0/s/139123152730/scratchpad/design/s5-amend2.md`), and its plan
  (`/tmp/claude-0/s/139123152730/scratchpad/design/s5-build.md:20, 162, 166, 299-300`). Neither is committed. The same
  item says the later join to `kernel.wasm` "moves no S5 base", so the page's addresses stand after the join.

---

## 0. The result

1. **One page, two rows drawn live, the rest named.** The page opens on the walk. The reader tier
   (`kernel_reader_simd.wasm`) draws it a hop at a time. The reader's tier `j` is its acuity. Its hop, its frame and the
   hop at which it began reading are its phase. A ladder panel beside the stage lists every row from the walk to the
   continuum, each with its relation to the row below, its status and its numbers. Choosing water fetches S5a, which
   draws its 144 rigid TIP3P molecules from its own marks. There the reader's window is S5a's
   `m_set_frame(cx, cy, cz, half)`: each move hands fluid elements up or down, and the page shows every hand-over as a
   row of the kernel's ledger. Over water the page draws a reader of S5a's recorded walk: density in the 36 boxes and
   momentum on the 99 faces. The continuum is a fenced card.
2. **"Three tiers up" is said with its count.** The molecule is the third row above the fold in `TIERS.md`
   (`TIERS.md:71-74`), and S5 is three rungs above S2 (`SCAFFOLD:229-232`). Counted from the walk on the kernel's ledger,
   water is rung 5 (`SPEC_S5:76, 115`), a count of staked rungs, not a derivation (F2). By the register's relations no
   count of closed views carried gives three (`standard/HOLON-DECL.md:190-192, 212-215`). One panel, "How far up is
   water?", gives each count with its record.
3. **The page reads no viscosity.** It shows the record's one read: `η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, spread
   `[3.9, 5.0]`, on the engine's derived model of water (not water, and not this page's TIP3P)
   (`WO/RESPONSE1_RESULTS.md:17`; `REG/tiers.fluid_element.json:147`). It names S5A-SHEAR-1, TIP3P's shear rent on S5a,
   as a run owed (draft 1 at `d7727bf5`; its campaign number is the lead's to give; `WO/S5A_SHEAR1_STAKE.md:1, 7, 17`),
   and the derived model's `η(k → 0)` as campaign 27's, on the observatory's carrier (`WO/SEAM_NS0_REVIEW.md:83-85`;
   `CAMPAIGNS.md:1678-1681`).
4. **What goes.** The unitless Navier-Stokes cube and the mW layer leave the page. `docs/holon-draw/fluid3d.js` stays
   where it is, by ruling 4. The title changes: the old one names the 1 km³ cube, whose dynamics the record fences, and
   the page no longer draws it.
5. **Two asks of other work:**
   - S5a's builder: one export, `m_close()`, with its gate (section 5.2). Without it the page steps water a check at a
     time.
   - The port workflow: move the reader pin in `docs/water-cube/cube.mjs` from the draft's `7d533471…` to the served
     `f0658d0d…` (`SPEC_READER:343`). Until then its gate W-01 is red.

---

## 1. What is kept from `cube-port.md`, and what changes

| `cube-port.md` | here | why |
|---|---|---|
| §0.2, the five kinds of number (`data-live`, `data-src` with `data-find`, water's values, `data-calc`, a run owed) | kept | ruling 6 |
| A1 title, heading, status pill | pill kept; title proposed anew (section 8.3) | the old title names the 1 km³ cube, which the page no longer draws |
| A2 lede | kept, with three paragraphs added after the walk (section 2.2) | the page now climbs to water |
| A3 to A5 captions, legend, reader notes (walk) | kept; one phase note added (section 2.5) | |
| A6, A7 controls and HUD (walk) | kept as `cube.mjs` builds them under rulings 2 and 3. Two rows added, the reader's own hop and the price of its view since it began, and one control, `Begin reading here` (section 3.1) | the frozen contract gives `rd_sync`, `rd_defect` and the tier record (`SPEC_READER:98-112, 210-221`) |
| A8 refusals | kept; six water refusals added (section 9.6) | |
| A9 lower page | replaced by section 2.7: forced, run here, read on the record, owed | water's rows and the viscosity rows |
| B1 files | changed: one served reader copy at `docs/holon-draw/` (ruling 1); the S5a copy beside it; a new `docs/water-cube/water5.mjs` | rulings 1 and 4 |
| B2 to B8 the walk's host | kept as `docs/water-cube/cube.mjs` builds them (the port workflow's file) | ruling 2 for marks; ruling 3 for the phase (header `+68`) |
| B9 camera and layout | kept for the walk; a second fit for the slab; a ladder panel (section 9.5) | |
| B10, B11 fallbacks and budget | kept; water rows added (sections 9.6, 9.7) | |
| C1 water table | the walk's push row kept; the water rows move to sections 6 and 7 | |
| C2 to C4 | kept as written; none of their scratch numbers reaches the page | |
| D4 (delete `fluid3d.js`) | overridden | ruling 4: it stays |
| D6 smoke W-01 to W-14 | kept; W-03, W-13, W-14 changed; W-15 to W-25 added (section 10.2) | |
| D7 the `ci-gates.sh` block; D2, D3 edits outside the page | proposals for the lead only | ruling 4 |
| D8 build tasks | replaced by section 10.4 | |
| `tiers-and-water.md` §7, items 1 to 10 (its delta to `cube-port.md`) | applied with the check's fixes: 61.16, not 61.17 (F12); the quote "about 52 tiers up" dropped; item 10's owed scene is now built here | section 12.1 |

---

## 2. The page's text (for the research lead's word)

Every string below is proposed. The page states a number only in one of the five marked forms of `cube-port.md` §0.2.
Where a sentence below gives a source, the page carries it as `data-src` and `data-find`.

### 2.1 Title, heading, status

- `<title>`: `CIRISHolon · From the walk to water, on the kernel` (section 8.3).
- `<h1>`: `From the walk to water`.
- Status pill: `cube-port.md` A1's four states, plus three for the water kernel:
  - `water kernel checked · {file} · sha256 {8}…{4}`;
  - `water kernel refused · the bytes do not match the pinned digest`;
  - `water kernel not loaded · this device did not give it {32} MB`.

### 2.2 Lede (`#lede`, the walk first)

> Space is cells. Time is frames. A pattern moves at most one cell a frame. That is the speed of light.
>
> A frame is five steps. Three frames make a beat of fifteen steps. On the beat, the three directions get the same steps.
>
> A reader looks at the walk at a width. The finest reader sees every half cell. A reader three times as wide sees blocks. Its frame is three of the walk's frames. With nothing added to the walk, the wider reader sees the same walk. It is three times bigger.
>
> Water sits higher up. Here a kernel runs 144 water molecules. Its law is TIP3P, a model fitted to water in 1983. The kernel declares it; it is not worked out from the walk. Inside your window the kernel works out every atom. Outside it, a group that stays together is carried as one. Every hand-over is written in a ledger.
>
> This page draws two rows of the ladder: the walk, and water. The rows between are named below, with what each one takes from the row below.

Sources the markup carries:
- "five", "three", "fifteen": `SPEC_READER:140-146` (the hop table).
- "every half cell": `SPEC_READER:148` ("A site is half a cell").
- "Its frame is three of the walk's frames": `papers/one_walk/one_walk.tex:881` ("a frame of tier $j$ is $3^j$ frames");
  in fifteen fine hops the coarse tier takes its first five (`SPEC_READER:348`).
- "With nothing added to the walk ... the same walk. It is three times bigger": `RX/tier-reader/REPORT.md:12`, on the
  free walk, where "the encounter is the identity" (`:7`; F6).
- "144": `SCAFFOLD:498`.
- "TIP3P, a model fitted to water in 1983. The kernel declares it": `SCAFFOLD:504` ("TIP3P is a fitted model, Jorgensen
  et al. 1983, and not the engine's derived law"); "not worked out from the walk": `WO/S5A_SHEAR1_STAKE.md:5`.

### 2.3 Stage captions (`#caption`, one line each)

- The walk: `cube-port.md` A3, by scene.
- Water: `144 water molecules, run by the kernel in your browser. Red is oxygen. White is hydrogen.`
- Water, second line: `Inside your window, every atom. Outside, a group that stayed together is one big ball.`
- Chart, this check: `Numbers count the molecules in each box. Sticks show molecules crossing a face. One check's crossings are mostly noise.`
- Chart, averaged: `Averaged over the last 32 checks: how full each box is, and the net crossings.`
- The continuum: `Water as a smooth flow is not drawn here. See the card below.`

### 2.4 Legends (`#legend`)

- The walk: `cube-port.md` A4. Colours come from the records' bytes (`SPEC_READER:281`).
- Water:

> Red ball: oxygen. Small white ball: hydrogen. Big white ball: a group carried as one. Faint bubble: a group drawn in full.
> The water law here is TIP3P, a model fitted to water in 1983. The kernel declares it; it does not derive it. Every ball carries that mark.

The swatches are filled from the record bytes: oxygen `(204, 58, 50)`, hydrogen `(236, 236, 232)`, group
`(255, 255, 255)` (`SPEC_S5:228-234`). The page holds none of them as a literal.

### 2.5 Reader notes (`#reader-note`)

**The walk.** `cube-port.md` A5 stands. One phase note is added:

> Start reading when a frame starts. Then the reader misses a long wave by very little. Start inside a frame, and it misses by much more.

Its source is `SPEC_READER:401`. A reader that begins at a frame boundary pays at third order in the wave number; one
that begins inside a frame pays at second order. The order is in the wave number, over one beat (G-RD5 reads the price
after `rd_hop(15)`, `SPEC_READER:348`); nothing in it grows with time. Regime: the free walk, side 18 to 6, plane waves,
`r` from 0.0125 to 0.4 radians a site. The pinned decimals are `SPEC_READER:348`.

**Water, acuity:**

> Your window is where the kernel works out every atom. Move it or resize it, and groups are handed down to full detail, or up to one ball.
>
> A group is handed over whole, or not at all. If your window cuts a group, the kernel refuses and counts it.
>
> A move takes effect at the kernel's next step.
>
> The walk's reader changes only the picture. Your window changes the motion outside it: a carried group moves as one.

Sources: `SPEC_S5:175, 184, 181`; `SCAFFOLD:487, 498`.

**Water, phase:**

> The kernel takes 8 steps, then checks which box each molecule is in. A molecule can join a group after 3 checks in a row in one box. A group needs at least 2 such molecules.
>
> The 8, the 2 and the 3 are the kernel's declarations. The walk's 5 and 3 are its own. Five steps is the least a frame can have (proved). Three frames make a beat.

Sources: `SPEC_S5:192, 200-201, 205` (`GMIN5 = 2`, `DWELL5 = 3`, `FSUB5 = 8`, DECLARED); `SCAFFOLD:577`; the five,
`StraightLine.five_is_least` (`lean/CIRISHolon/StraightLine.lean:2484`; "every frame and every cut needs five", `:86-90`);
the beat, `StraightLine.beat` and `frame_turn` (`:162, 435`). No record line calls the five forced: ours is "the
coarsest cut, five steps to a frame" (`CLAUDE.md:114`), and what picks it is campaign 113's.

### 2.6 "How far up is water?" (`#howfar`, lower page)

> **How far up is water?** It depends on what you count. Each count below is on the record.
>
> - **Rows of the record's tower.** Fold, nucleus, atom, molecule. The molecule is the third row above the fold.
> - **The kernel's rungs.** The walk is rung 0. Water is rung 5: the kernel writes 5 in its ledger's tier column for every water row. That is a count of rungs, not a derivation. Counted from rung 2, the fold's, water is three rungs up.
> - **What is carried.** The register certifies one tier, the fluid element, and it is read from the molecule. Nothing derived reaches the molecule from the fold: the nucleus is declared, and chemistry takes nothing worked out from it.
> - **Size, in the walk's own reader.** One bond is 3^51.8 cells across. A reader that wide reads frames of 3.2 × 10⁻¹⁹ s. The bond's fastest motion takes 9.12 fs, 3^61.2 frames, in water; the kernel holds the bond rigid. No one reader holds both.
> - **The drawn ladder.** Water is 14 rungs above the walk. No link between them is a function.
>
> So "three up" is right when you count the tower's rows from the fold, or the kernel's rungs from the fold's rung. Counted from the walk, water is rung 5.

The sources the markup carries, item by item:
- Rows: `TIERS.md:71-74`.
- Rungs: `engine/kernel/SPEC.md:62, 126`; `SPEC_S5:76, 115`; `SCAFFOLD:229-232`. The kernel's tier 3 is the nucleus
  (`engine/kernel/SPEC_S3.md:48`).
- Carried:
  - `standard/HOLON-DECL.md:176, 190-192, 212, 215`;
  - the nucleus `REG/tiers.nucleus.json:7, 17-18`; chemistry `REG/tiers.chemistry.json:7, 16-17`;
  - the molecule `REG/tiers.molecule.json:16-17`; the fluid element `REG/tiers.fluid_element.json:7, 17-18`.
- Size:
  - `data-calc` from `conformance/omega/FRAME_SUMMARY.txt:27-28`;
  - the bond `0.957` Å from `engine/crates/holon-chem/tests/water.rs:521-522`, which labels it context;
  - the stretch `9.12` fs from `WO/CENSUS_PREREG.md:111`, water's O-H stretch at 3657 cm⁻¹; S5a holds the bond rigid,
    "leapfrog with SHAKE holding the three distances" (`SCAFFOLD:498`).
- "a count of rungs, not a derivation": F2 (`tiers-and-water.check.md:56`; `SCAFFOLD:504`).
- "chemistry takes nothing worked out from it": `context`, "nothing here is derived from the one below"
  (`standard/HOLON-DECL.md:215`; `REG/tiers.chemistry.json:16-17`).
- The drawn ladder: `REG/ladder.*.json`, as the check dumped it (`tiers-and-water.check.md:256`).

This is the check's wording (F1, F2) in middle-school English. The words "tier 3" and "three tiers up" appear on the page
only in this panel (W-14).

### 2.7 The lower page: four kinds of statement, kept apart

**`Forced by the geometry`** (`cube-port.md` A9, kept):

> One cell a frame is the top speed. On the beat the three directions are alike.

**`Run on this page`:**
- `cube-port.md` C1's push row (the walk's push swings and comes back whole).
- Then:

> The water kernel runs TIP3P, a model fitted to water (Jorgensen and others, 1983). The kernel declares that law. It derives the carried law: outside your window, a group moves as one, and its inner motion is banked until the window comes back.

  Sources: `SCAFFOLD:498, 504`; `SPEC_S5:39`.

**`Read on the record, not on this page`:** the viscosity rows of section 7, and the fluid element's closure.

> On the engine's derived model of water (not water, and not this page's TIP3P), a fluid element's view on its faces closes: its error is 0.180, give or take 0.058, under a 200 m/s push.

Sources: `WO/RESPONSE1_RESULTS.md:13` (R1″, the face chart, `h = 0.25` Å; the cell chart is "branch (b): OPEN under
drive", `:12`); `REG/tiers.fluid_element.json:147` ("the same derived model of water (not water)");
`WO/RESPONSE1_PREREG.md:78` ("a minimal-basis liquid at imposed density").

**`Owed`**, each a run:
- **TIP3P's shear rent on this kernel.** S5A-SHEAR-1 reads it from S5a's own motion with the bath off, at two wave
  numbers. TIP3P is a model the kernel declares; the slab is not water (section 7, row 3;
  `WO/S5A_SHEAR1_STAKE.md:1, 19, 23, 54, 56`).
- **The derived model's long-wave viscosity, `η(k → 0)`.** It needs 8,000 to 67,000 molecules at water's relaxation
  time, and more for this model; campaign 27, on the observatory's carrier (`WO/SEAM_NS0_REVIEW.md:83-85`;
  `CAMPAIGNS.md:1678-1681`).
- **How long the carried law holds.** That is S5b's horizon reading, M5b (`SCAFFOLD:591`).
- **Water from the walk itself.** The runs the record names:
  - campaign 131, what breaks rank one: the light families' masses (`CAMPAIGNS.md:567`);
  - campaign 44, the electron's term (`CAMPAIGNS.md:975`; `CLAUDE.md:126`);
  - campaign 28, the nucleus as a derived quantity (`CAMPAIGNS.md:1682-1685`);
  - GF2, the hadron box (`TIERS.md:296`).

  The triple-cell explorer's brief also names the atom's bound state (`RX/triple-cell/REPORT.md:101`, "(BRIEF, facts
  of record)"). That clause is not on the page; it stays with the lead as section 12.3, question 11.

**`The continuum`** (`#continuum`, a fenced card, no drawing):

> Water as a smooth flow is the top row of the record's tower. Its viscosity was read once, from a driven shear. The cube's own motion is fenced, not measured.
>
> The one viscosity read is 4.4 × 10⁻⁴ Pa s, at one wave number, on the engine's derived model of water (not water, and not this page's TIP3P).
>
> The derived model's long-wave value needs 8,000 to 67,000 molecules at water's relaxation time, and more for this model. That run is owed.

Sources: `TIERS.md:71-76, 94` (the six rows; the continuum is the top one); `TIERS.md:76`; `REG/tiers.continuum.json:5`
("Its viscosity was read once from a driven shear; the cube's own dynamics are fenced, not measured");
`WO/RESPONSE1_RESULTS.md:17`; `REG/tiers.fluid_element.json:147`; `WO/SEAM_NS0_REVIEW.md:83-85`;
`CAMPAIGNS.md:1678-1681`.

**Footer `#source`:**

> Every ball is a 52-byte mark a kernel wrote. The box lines, your window and the chart are the page's own lines.

The marks carry `data-src` and `data-find` on `INSTANCE_BYTES = 52` in `docs/holon-draw/draw.js`.

---

## 3. What the page draws at each tier, bottom up

One canvas shows one row at a time. The ladder panel (section 6) is the selector. "Climb to water" and "Down to the
walk" sit in the dock.

### 3.1 The walk: the reader tier

**Module.** `docs/holon-draw/kernel_reader_simd.wasm`, one served copy (ruling 1).
- It is pinned in `docs/water-cube/cube.mjs` `KERNEL`.
- 549 pages, 35,979,264 bytes (`SPEC_READER:79`); 59 exports (`SPEC_READER:28`); no imports.
- Fixed-width SIMD (`SPEC_READER:20-30`).

**Start.** As `cube-port.md` B4 and `cube.mjs` build it:
- the free walk (`encmask 0`) at side 18;
- scenes `stripes`, `packet`, `site`;
- new here: `rd_sync()` at hop 0, so the readers begin at a frame boundary (`SPEC_READER:210`); `cube.mjs` does not
  call it today.

**One hop at a time.**
- `rd_hop(1)` and `rd_hop_inv(1)`; each returns tier 0's place (`SPEC_READER:168`).
- The place in the beat is the i32 at header `+68` (ruling 3): tier 0's record at `0x300040`, `hop` at `+4`
  (`SPEC_READER:98, 103`). Whole beats are at header `+8` (`SPEC_READER:91`).

**The reader's width.** The page asks the kernel which tier fits a budget of balls (ruling 2; `SPEC_READER:292`):
- count-only calls `rd_marks(0, j, what, scale)`, then header `lit` (`+16`, `SPEC_READER:93`);
- the first `j` with `lit ≤ budget` is drawn with `rd_marks(budget + 12, j, what, scale)`;
- then the box's twelve lines through `rs_put52`, and one `rs_marks_end()` (`SPEC_READER:290`).

At tier `j` the reader's cell is `3^j` cells and its frame `3^j` frames (`papers/one_walk/one_walk.tex:881-885, 891`;
`conformance/omega/RIPPLES1_STAKE.md:47-48`). Each ball it draws is one of its sites: `3^j` of the walk's sites, which
is `3^j / 2` cells, since a site is half a cell (`SPEC_READER:148`). At side 18 the page offers tiers 0 to 2. At side 54
it adds tier 3, whose cell is 27 cells, `4.844 × 10⁻³⁴` m (computed, `units.mjs`).

**Its place in the beat.** Three HUD rows (`cube-port.md` A7's `h-step`, then two new rows):

| id | label | template | source |
|---|---|---|---|
| `h-step` | `Step` | `{p+1} of 15 · frame {f} of 3 · beat {n}` | `p` = header `+68`; `f = floor(p/5) + 1`; `n` = header `+8` |
| `h-own` (new) | `Reader's own step` | `{hop_j+1} of 15 · {sub_j} of {3^j} fine steps into it` | tier `j`'s record: `hop` at `+4`, `sub` at `+8`, `period` at `+12` (`SPEC_READER:103-105`); `—` at `j = 0` |
| `h-price` (new) | `Price of its view` | `{d} since it began at step {p0+1} ({at a frame's start / inside a frame})` | `rd_defect(j)`, then `d = sqrt(res0 / res1)` from header `+32`, `+40` (`SPEC_READER:212-221`); `p0` is `p` at the page's last `rd_sync`; `—` at `j = 0`, and `—` until the first `Begin reading here` (until then a reader's own field is the zero `rd_init` wrote, `SPEC_READER:166`) |

**One new control:** `Begin reading here` (`b-sync`). It calls `rd_sync()`, which starts the readers from the view at
the present hop and sets every reader's own hop and sub to 0 (`SPEC_READER:210`). The page stores `p0`.
`rd_hop_inv` walks every reader back exactly, clocks included (`SPEC_READER:173-175`). A step back past `p0` clears it,
and `h-price` shows `—` until the next `Begin reading here`. A push after reading began shows in the price: the
reader's own walk did not take it.

`rd_defect` and `rd_marks` move no field and no clock (G-RD9, `SPEC_READER:352`), so reading the price after every hop
changes nothing the walk does.

**What it claims, with its regime.**
- On the free walk the wider reader's walk is "the same walk at three times the cell" (`RX/tier-reader/REPORT.md:12`).
- The tier map is closed to rounding for the driven frame: `4.4e-17` to `7.9e-17`, random states, L = 6, 12, 18
  (`RX/tier-reader/REPORT.md:11`).
- The price is third order at frame boundaries and second order inside a frame (`SPEC_READER:401`).
- With the kernel's encounter pulse on, the map is open. On a uniform state, side 18 to 6, it leaves `0.2207` with the
  coarse pulse at the same angle, and `1.203e-2` with the angle tripled at mix 0.25 (`SPEC_READER:409`;
  `RX/tier-reader/REPORT.md:16`). The field is one walker's amplitude (`SPEC_READER:412`): in none of these reads do two
  walkers meet.

On the free walk this reader is a closed view whose law is the paper's walk again (`RX/tier-reader/REPORT.md:11-12`).
In the register it is a `rung` until its price is measured as a staked read (F5). That standing is the world model's
draft declaration ("declared a `rung` with a closure certificate until that price is measured", `world-model.md:1050`);
no `REG/` entry holds the reader at `d7727bf5` (grep). A `rung` is "a scale shown or used with no closure claim"
(`standard/HOLON-DECL.md:175`). The page's
`h-price` is a live read, not a staked one. "The discarded norm is a bound, not the price"
(`RX/tier-reader/REPORT.md:13`). The price "takes both tiers run side by side" (`RX/tier-reader/REPORT.md:187`), which
is what `rd_defect` does.

**Marks.**
- `SPEC_READER` §6: kind 7, colour by the heaviest copy (`:281`), `flags` 2 when more than 512 are written (`:284`).
- `kernel.js` `refusal()` and `tile()` apply as they stand; the reader's flags never set a bit above bit 1.

### 3.2 The rows between: S2, S3, S4

These are listed in the ladder panel, each with a card. They are not drawn on this page.
- **The fold (S2):** charge and the links on the walk; MEASURED on 1+1D only (`TIERS.md:71`; `SCAFFOLD:229`).
- **The nucleus (S3):** declared on ten measured rows (`CAMPAIGNS.md:1684-1685`); DECLARED (`TIERS.md:72`;
  `SCAFFOLD:230`).
- **The atom (S4):** exact cores and the derived force law on declared nuclei (`TIERS.md:73`; `SCAFFOLD:231`). On the
  kernel, "slot 0 the placeholder Morse curve, DECLARED; slot 1 (STO-3G FCI) derived" (`SCAFFOLD:231`;
  `engine/kernel/S4_RESULTS.md:9`).

S5a's module carries S0 to S4 as well. Its builder builds the sixteen fragments of commit `65e35171`, the S4 kernel of
105,253 bytes (`SCAFFOLD:231`), with S5's 3 pages added (`SPEC_S5:44`; draft Amendment 2, item 1). Drawing S2 to S4
from it is a page task beyond this design (section 12.3, question 12).

### 3.3 S5a: the molecule and the fluid element

**Module.** `docs/holon-draw/kernel_s5.wasm` is a byte copy of `engine/kernel/kernel_s5.wasm`, pinned in
`docs/water-cube/water5.mjs` `KERNEL5`.
- 489 pages, 32,047,104 bytes (`SPEC_S5:44`).
- No imports. Core WebAssembly with no SIMD: M9 checks the validator flags (`SCAFFOLD:521`).
- It runs where the walk's SIMD kernel does not.
- The page fetches it the first time the reader climbs to water.

**Boot and start** (`water5.mjs` `boot5` and `start`):
1. The size and sha256 of the fetched bytes equal `KERNEL5`, or the page refuses with `digest`. Nothing is instantiated
   before this check.
2. `loadKernel(bytes, LAYOUT5)`, with `LAYOUT5 = { marksPtr: 0x1E87000, countPtr: 824 }`: MARKS5 is at `SPEC_S5:70`,
   and `mark_count5` at header 824 (`SPEC_S5:49`). A `RangeError` gives the refusal `memory`.
3. Every name in `ABI5` is a function with its parameter count, or the page refuses with `export`.
4. `m_boot()` (`SPEC_S5:152`).
5. `m_init(1, FNV1)` must return 1 (`SPEC_S5:154`). `FNV1` is the FNV-1a 64 of SCENE1's 17,312 bytes, from the
   referee's `pins5.json` (`SPEC_S5:239`). A 0 gives the refusal `scene`.
   - `m_init` loads the shipped slab. Its header is `18.630983 -10.815491 12.000000 144` (`SPEC_S5:27`).
   - `m_init` turns the bath on: 300 K, 0.5 ps (`SPEC_S5:160-161`).
6. `cz` is the f64 mean of the 144 oxygen `z`, left to right, divided by 144.0, as framed5 forms it (`SPEC_S5:258`).
   The oxygen `z` is the third f64 of each `m_rigid(m)` row (`SPEC_S5:141-144`).
7. `m_set_frame(0, 0, cz, 0.25 · side)`. The window is set, and the bath goes off: a framed run is constant energy
   (`SPEC_S5:171`).
8. `m_frame(0)` writes the marks and takes no step (`SPEC_S5:210`). The page draws.

The default window's centre is `(0, 0)`, not framed5's `(side/2, side/2)`. The reason: S5a draws x and y about 0
(`SPEC_S5:227-228`), and a window at `side/2` would sit on the drawn seam, cut into four corners. W-17 replays framed5
itself.

**Marks** (`SPEC_S5:225-235`):
- First, every FINE molecule in ascending order, three site marks each:
  - kind 7; x and y reduced about 0 with `$m_round`; z raw;
  - radius 0.5 Å for the oxygen and 0.3 Å for a hydrogen;
  - `aux` = the site's velocity;
  - rgba `(204,58,50,255)` and `(236,236,232,255)`; tag 0; flags 4, the DECLARED bit.
- Then ONE mark per composite (a lone molecule, or an element), by its lowest member:
  - kind 7, at its centre of mass; size `rg`; `aux = (g, 0, 0)`; white;
  - tag `1 + m`; flags `1 | coarse << 1 | 4`.
- At most 576 records.
- A lone molecule's composite mark has `rg = 0.3134` Å, and its centre lies `0.0656` Å from the oxygen (computed,
  `units.mjs`). It sits inside the 0.5 Å oxygen ball.

This is the brief's picture. Every fine molecule, inside the window or a lone one outside it (a lone molecule is never
handed up, `SPEC_S5:175, 186`), has three site marks. Every fluid element outside the window has one tagged mark and no
site marks (M7, `SCAFFOLD:520`). Every mark carries the DECLARED bit.

**Batches** (`water5.mjs` `batches5`). The page builds them over `k.marks().bytes`: views into the kernel's memory, no
copy.

| batch | records | drawer fields |
|---|---|---|
| sites | `[0, s)`, `s` the index of the first tagged record (`s = 3 ×` fine molecules) | kind 7, opaque |
| carried groups | each maximal run in `[s, n)` whose records set bit 1 | `coarse: true` (the coarse sphere mesh), opaque |
| groups drawn in full | each maximal run in `[s, n)` whose records clear bit 1 | `blend: 'add'` (no depth write, no shadow, `draw.js:309-320`), `params` with FADE (slot 3, `draw.js:439`) at 0.18, the rest `PARAMS_NEUTRAL` (`draw.js:461`) |
| page lines | the host overlay below | kinds 2 and 8 only |

The additive runs are drawn last. The page does not call `k.tile()` on S5a's marks: it splits runs by kind only, and
every S5a mark is kind 7 (`docs/holon-draw/kernel.js:139-158`).

**The page's own refusal** (`water5.mjs` `refusal5`). It returns `null`, or `{ index, why }` for the first record that
breaks one of these rules:
- every record is kind 7;
- an untagged record's flags are 4, and a tagged record's are 5 or 7 (`SPEC_S5:230, 234`): bit 0 is the drawer's pin
  bit (`DRAW_ABI:19`), bit 1 coarse, bit 2 DECLARED;
- the ten floats are finite;
- untagged records come before tagged ones, and tags rise;
- the count is at most 576.

The page does not call `k.refusal()` on S5a's marks. It refuses any flag above bit 1 (`kernel.js:114`). `DRAW_ABI:19`
gives bits 2 and up to the tier, and S3 and S4 already set bit 2 (`DRAW_ABI:189-190`). See section 12.3, question 5.

**Host overlay** (the page's own records, in a host buffer, drawn after the kernel's batches; never kind 7, so no page
record can be taken for a molecule):
- **The slab's 12 edges.** Kind 2. `x, y ∈ [−side/2, side/2]`, `z ∈ [floor5, ceil5]`, from header 648, 656, 664
  (`SPEC_S5:46`).
- **Your window's 12 edges.** Kind 2, from the header's `fcx, fcy, fcz, fhalf` at 696 to 720 (`SPEC_S5:46-48`). The box
  is drawn where the kernel holds it, not where a slider says. It is not drawn for the whole slab or for closed.
- **The chart.** 75 grid lines (kind 2) and up to 99 face rods (kind 8), section 3.4.

That is at most 198 records, 10,296 bytes (`units2.mjs`).

**HUD rows** (`#hud5`, a `<dl>`):

| id | label | template | source |
|---|---|---|---|
| `h5-kernel` | `Water kernel` | `{file} · {bytes} bytes · sha256 {8}…{4} · checked` | `KERNEL5` against the fetched bytes |
| `h5-slab` | `Slab` | `{n} molecules · {side} Å across · walls at {floor} and {ceil} Å` | `m_n`, `m_side`, header 656, 664 |
| `h5-law` | `Law` | `TIP3P, declared (fitted; Jorgensen et al. 1983) · cut at 6 Å, no Ewald sum · 2.5 fs a step · no bath while your window is set` | `data-src`: `SCAFFOLD:498, 504, 508`; `SPEC_S5:171` |
| `h5-step` | `Step` | `{s} of 8 since check {c} · {t} fs run` | `s = m_steps − 8·m_closes`; `c = m_closes`; `t = 2.5 × m_steps` |
| `h5-dwell` | `Waiting to group` | `1 check: {a} · 2 checks: {b} · 3 or more: {c} · no box yet: {d}` | MOL5 `dwell` at `+20` and `cell` at `+16`, base `0x1E7C000`, stride 32 (`SPEC_S5:63`) |
| `h5-window` | `Your window` | `centre ({cx}, {cy}, {cz}) Å · half-width {h} Å`, or `the whole slab`, or `closed` | header 696 to 720 |
| `h5-shown` | `Drawn in full` | `{f} molecules` | site marks ÷ 3 |
| `h5-carried` | `Carried as one` | `{g} groups holding {m} molecules` | composites with bit 1 set; `m` = their `aux.x` summed |
| `h5-groups` | `Groups` | `{live} alive · {across} born across your window's face` | `m_live`, `m_across` |
| `h5-refused` | `Refused` | `{r} times your window cut a group` | `m_refusals` |
| `h5-handed` | `Handed over` | `{tr} molecules in all` | `m_transitions` |
| `h5-pairs` | `Pairs skipped` | `{skip} of {fine + skip} pair passes` | `m_skip`, `m_fine` |
| `h5-books` | `The books` | `energy {e} · moved by hand-overs {w} · off by at most {x} kJ/mol` | `m_energy`, `m_work`, `m_wander` (`SPEC_S5:131-132`) |
| `h5-ledger` | `Ledger` | `{lc} rows · room for {256 − lc}` | `ledger_count` at 60 (`SPEC:50`) |
| `h5-digest` | `Fingerprints` | `state {hex} · marks {hex} · the same each time you start again and make the same moves` | `m_state_digest`, `m_marks_digest` (`SPEC_S5:222`): the state digest is over the state, so it repeats for the same steps and the same window moves |

Temperature is not shown. A carried group's inner motion is banked out of `ekin5` (`SPEC_S5:187, 189`). So `m_temp`, which
is `2·ekin / (K_B·6·n)` (`SPEC_S5:119`), falls as groups are carried, and it is not the liquid's temperature.

### 3.4 The fluid element's carried view: the page's reader of S5a's recorded walk

**What the register's tier carries.** "the conserved densities with fluxes on the FACES: density in cells, momentum on
the faces within `0.25 Å` (the staggered chart)" (`TIERS.md:75`). The face momentum is "the x-velocity sum of molecules
within +/-h of the face, over 2h" (`REG/tiers.fluid_element.json:21`). The record's reader (`WO/r1_closure_test.py`)
takes the rigid walk's positions and velocities, one row a molecule, printed as oxygens (`:20-29`), and forms
`F = Σ v_x / (2h)` over the molecules within `h` of a face (`:36-40`). The page uses each molecule's oxygen and its
centre-of-mass velocity `cv`.

**What S5a carries.** An element "carries the cell chart's variables (`n̄_c` is `count`, `p̄_c` the element's
momentum) and S5 claims nothing about the chart". The staggered chart "is a reader of recorded walks and not a kernel
step" (`SCAFFOLD:575`). The page's chart is that reader. It is the page's, not the kernel's, and it reads no closure.

**The recorded walk.** At each check the page records, for `m = 0..143`:
- `m_cell(m)`, the kernel's box at that check (−1 before the first check, `SPEC_S5:196`);
- from `m_rigid(m)`, the oxygen `(x, y, z)` and `cv` (`SPEC_S5:141-144`).

It keeps the last 32 checks: 144 × 6 f64 and 144 i32 a check, 239,616 bytes (221,184 for the f64, `units2.mjs`, and
18,432 for the i32, computed: 144 × 4 × 32).

**Density in boxes.** The count of molecules with `m_cell(m) = c`, for `c = 0..35`. It is shown in an HTML grid
(`#chart5`): four layers of 3 × 3, bottom layer first. Its caption gives the box edge `E = side/3 = 6.2103` Å
(`SCAFFOLD:498`).

**Momentum on the faces.** There are 99 faces: 36 across x, 36 across y, 27 across z (`units2.mjs`).
- The face planes:
  - across x at `ux = 0, E, 2E`, drawn at `x = 0, 6.2103, −6.2103` Å;
  - across y likewise;
  - across z at `floor5 + E, + 2E, + 3E` = `−4.6052, 1.6052, 7.8155` Å.
  - The walls are not faces.
- A molecule counts on a face when both hold:
  - its oxygen lies within `h = 0.25` Å of the face plane, minimum image in x and y, z raw;
  - its other two box indices, from its oxygen as `SPEC_S5:194-195` forms them, are the face's.
- `F = Σ cv_n / (2h)`, the normal component, in molecules a picosecond: `cv` is in Å/ps (`SPEC_S5:11`).
  Times `mt = 18.0154` amu it is the face's momentum.
- The face's rod is kind 8, along the normal, from the face's centre. Its length is `F × 0.1` Å·ps, capped at `E/2`,
  with one scale for every face, which the legend states.
- `h = 0.25` Å is the record's face chart (`WO/RESPONSE1_RESULTS.md:13`).

**Noise, said once on the page.** At 300 K one molecule's speed along a line is 3.72 Å/ps (computed from `K_B`, 18.015
amu, `ACCEL`; `SPEC_S5:81`, the "3.7 Å/ps" of `SPEC_S5:175`). One molecule in a face's window gives `F = 7.44` per ps
(`units2.mjs`), and most windows hold none or one. The record's closure, `D = 0.180`, is read over 36 driven cycles on
the observatory's derived model (`WO/RESPONSE1_RESULTS.md:13`). The page reads no `D`.

**Modes:** `off`, `this check`, `the last 32 checks` (the mean of the counts and of `F` over the ring).

**The drawn split.** In the drawn picture (x about 0) box 1 in x spans `[6.2103, 9.3155)` and `[−9.3155, −6.2103)`: it
wraps across the slab's drawn edge. The grid shows that. Its 75 lines are 5 positions on each of the three axes taken
in pairs (`units2.mjs`).

### 3.5 The continuum

A fenced card (section 2.7). No drawing, no control. Its numbers are section 7's.

---

## 4. Acuity

### 4.1 The walk: the reader tier `j`

`cube-port.md` A5, A6 and B7 stand under rulings 2 and 3. The budget of balls picks the finest tier that fits. The
choice changes the picture, never the physics: `h-bytes`, the field digest, is the same at every tier and budget
(`cube-port.md` A7). The one acuity law: "One allocator spends that budget on which holons run fine and which are
carried coarse" (`SCAFFOLD:10-13`).

### 4.2 S5a: your window is `m_set_frame`

**Presets** (`sel-window`, label `Your window`):

| option | `half` | edge | what the kernel does at the next step |
|---|---|---|---|
| `the whole slab` | `+∞` | the slab | every atom fine; nothing carried (fence5 uses `+∞`, `SPEC_S5:270`) |
| `half the slab across` (default) | `0.25 · side` = 4.6577 Å | 9.3155 Å | framed5's size (`SPEC_S5:258`); SCAFFOLD's "quarter-box" (`SCAFFOLD:508`) |
| `one box across` | `side/6` = 3.1052 Å | 6.2103 Å, one box | groups outside it carried |
| `nothing (closed)` | 0 | none | every group carried; lone molecules stay fine (`SPEC_S5:175, 186`) |

**Moves.** Six buttons and keys move the centre by 1 Å along ±x, ±y, ±z. On desktop, Shift-drag on the canvas moves it
across the slab's floor plane. The page clamps the centre so the window stays whole in the drawn slab:
- `|cx|, |cy| ≤ side/2 − half`: 4.6577 Å for the default, 6.2103 Å for one box (`units2.mjs`);
- `cz` in `[floor5, ceil5]`.

The kernel's window wraps in x and y (`$m_in`, minimum image, `SPEC_S5:172-173`). The clamp is the page's, so the drawn
box is always one box. Moves are off for the whole slab and for closed.

**A move, step by step:**
1. `m_set_frame` stores the new box at once (`SPEC_S5:171`). The page redraws the window's edges from the header at once,
   paused or playing.
2. At the next step's refresh (`SPEC_S5:181-190`), for each composite:
   - a fine group with none of its atoms inside is carried: COARSEN;
   - a carried group with any atom inside returns to full detail: REFINE;
   - a group partly inside is refused, and `refusals5` rises by 1;
   - a lone molecule is never handed up.
3. When molecules move, the refresh posts one ledger row: dir 1 for only up, 2 for only down, 4 for both. Its
   quantity is the energy moved, and its price is the molecules moved (`SPEC_S5:190`).
4. In the same step's force pass, pairs whose two molecules became carried stop being worked out ("Out"), and pairs
   that regained a fine molecule start again ("In"). One row, dir 3: quantity `pe_in − pe_out`, price the number of such
   pairs (`SPEC_S5:100-103, 115`).

**The ledger panel** (`#ledger5`, a `<details>`, newest row first). It decodes the kernel's rows from `LEDGER`:
- base `0x10000`, 256 rows of 32 bytes; `t` i64 at 0, `tier` i32 at 8, `dir` i32 at 12, `quantity` f64 at 16, `price`
  f64 at 24 (`engine/kernel/SPEC.md:62`);
- the count at header 60 (`SPEC.md:50`).

| dir | words on the page |
|---|---|
| 1 | `step {t}: handed up {price} molecules · energy moved {q} kJ/mol` |
| 2 | `step {t}: handed down {price} molecules · energy moved {q} kJ/mol` |
| 4 | `step {t}: handed up and down {price} molecules · energy moved {q} kJ/mol` |
| 3 | `step {t}: {price} pairs stopped or started · energy {q} kJ/mol` |

`t` is printed as the kernel posts it. A refresh row carries the step count before the step, and a force-pass row the
count after it (`SPEC_S5:130`). Every row's tier is 5, and the panel's header says so: "the kernel's water rung".

**The guard.** A post at `ledger_count = 256` executes `unreachable` (`SPEC_S5:76-77`). A step posts at most two rows,
one at the refresh and one in the force pass (`SPEC_S5:115, 190`); a check posts none (`SPEC_S5:192-206`). framed5's
16 checks stay inside the 256 rows (the referee asserts no script reaches the trap, `SPEC_S5:76-77`), and its ledger
bytes are in `pins5.json`; W-21 prints how many rows a check the page's default run posts. The page takes `k` steps
only when `256 − ledger_count ≥ 2k`. When that fails, the page stops and writes:

> The kernel's ledger has room for {r} more rows. The kernel stops any run that would overflow it. Start again to clear it.

`Start again` runs `m_init(1, FNV1)` again, which zeroes the ledger (`SPEC_S5:156`). Section 12.3, question 4, asks for
a drain.

**Words, one to a thing.**
- "your window" is the observer's frame (`m_set_frame`);
- "box" is one of S5a's 36 cells;
- "check" is S5a's close;
- "group" is a composite of two or more molecules;
- "cell" and "frame" are the walk's only.

### 4.3 What is alike, and what is not

| | the walk | water |
|---|---|---|
| the reader's acuity | the tier `j`, from a budget of balls | the window `(cx, cy, cz, half)` |
| what it changes | the picture only (`cube-port.md` A5) | the motion outside the window: a carried group moves as one; its inner pairs, and its pairs with other carried groups, are not worked out (`SCAFFOLD:498`) |
| what a coarser reader takes from the finer | the free walk again, at three times the cell (`RX/tier-reader/REPORT.md:12`) | a group's totals: "one velocity on its centre of mass; internal geometry frozen", every member's relative motion banked (`SCAFFOLD:487`) |
| how a hand-over is booked | `h-ledger`: the tier moved, the lit blocks that did not fit (`cube-port.md` A7) | the kernel's own ledger rows, dir 1 to 4 |
| its accuracy | the price `d` of section 3.1 (`SPEC_READER:212-221`) | against doing nothing, S5b's M5; how long it holds, S5b's M5b (`SCAFFOLD:590-591`), owed |

"A holon is simulated as finely as its reader resolves" (`OBJECT.md:112`). "The observer's frame ≡ allocation, not
thinghood" (`OBJECT.md:303`). On the walk the allocation changes what is drawn. On water it changes what is computed
outside the window.

---

## 5. Phase

### 5.1 The walk

- **The hop within the frame and the frame within the beat:** `p` = header `+68`, `f = floor(p/5) + 1`. The strip is
  `cube-port.md` A6's: 15 ticks in three groups.
- **The reader's own phase:** tier `j`'s `hop` and `sub` (`SPEC_READER:103-104`). A tier's frame holds whole beats of
  every tier below (`one_walk.tex:881-885`).
- **Where it began:** `p0` at `rd_sync`.
- **The price as a function of `p0`:** with the regime of `SPEC_READER:401` and its pinned decimals at `r = 0.0125` on
  `(0.36, 0.48, 0.8)` (`SPEC_READER:348`):
  - `d / r³ = 30.9561` for a reader that begins at hop 0;
  - `d / r²` from `3.7106` (hop 8) to `5.8666` (hop 2) for one that begins inside a frame (hops 1 to 4, 6 to 9 and 11
    to 14);
  - at the frame boundaries 5 and 10, `d / r²` is `0.3873` and `0.3858`, which is third order again.
- **What the page lets the reader try:** `Begin reading here` at any hop, then watch `h-price` at the reader's own frame
  ends. Thirds on the kernel: a read at places 5 and 10 holds `0.333120` and `0.666510` of the read at 15
  (`engine/kernel/S1R_RESULTS.md:10, 14`).

### 5.2 Water

- **The step within the check, and the checks.**
  - `s = m_steps − 8·m_closes`, 0 to 7, and `c = m_closes`.
  - The strip `#strip5` has 8 ticks and a check mark, display only.
  - FSUB5 = 8 is "the ladder scene's drawing cap `MAX_STEPS`, a reason of convenience and not a derivation"
    (`SCAFFOLD:577`; `SPEC_S5:192`).
- **The dwell.** A molecule's `dwell` counts the checks in a row at which it sat in the same box. Births need at least
  2 molecules in a box, each with `dwell ≥ 3` and no group (`SPEC_S5:196, 200-201`). The dwell belongs to each
  molecule. It is not a cycle of the slab. `h5-dwell` shows how many molecules wait at 1, at 2, and at 3 or more checks.
- **Timing.**
  - A window move acts at the next step's refresh.
  - A group forms only at a check.
  - A group born across the window's face is born fine and whole, and the next refresh refuses the face until the face
    no longer cuts it (`SPEC_S5:203`).
  - Births read the `ins` stored by the last refresh (`SPEC_S5:315`, Amendment 1 item 6).
  - So the same move, made before or after a check, hands up different groups.
- **Stepping, and the one ask.** The contract's exports give `m_advance(n)`, which takes n steps with no check and no
  marks, and `m_frame(nf)`, which takes nf × (8 steps and a check) and then writes the marks (`SPEC_S5:210, 216`).
  Neither takes a lone check. **The ask of S5a's builder (task #7): one export, `m_close() → i32`.**
  - It returns 0 when `n5 = 0`. Else it runs `$m_close` once and returns 1. It writes no marks.
  - Its gate: on framed5's script (`SPEC_S5:257-260`), replace each `m_frame(1)` by eight `m_advance(1)`, one
    `m_close()` and one `m_frame(0)`. After every check the state digest, the marks digest, the marks count and the
    ledger bytes equal framed5's pins, and `m_closes` equals the checks made.
  - Its plant: `m_close` that runs `$m_close` twice. `m_closes` reads 2 at the first check, and births come a check
    early, so `live` and the marks digest differ by the second.
  - Committed alone, as an amendment to `SPEC_S5`, before its code.
- **With `m_close`:**
  - `step ▶` takes `m_advance(1)` and, at the eighth, `m_close()`;
  - a whole check takes `m_frame(1)`;
  - after either, `m_frame(0)` writes the marks.
- **Without it:**
  - the page steps whole checks only (`m_frame(1)`);
  - `step ▶` and the `1 step a second` speed are disabled;
  - the strip lights all 8 ticks at once;
  - `h5-step` says `steps go 8 at a time: this kernel has no separate check`.
- **No step back.** The water kernel has no inverse step. The page says `Water does not run backward here.`

### 5.3 The walk's against declared

| | the walk | S5a |
|---|---|---|
| steps a frame or a check | 5, the least (`StraightLine.five_is_least`, `lean/CIRISHolon/StraightLine.lean:2484`; the hop table, `SPEC_READER:140-148`) | 8, DECLARED (`SCAFFOLD:577`) |
| frames a beat, or checks a dwell | 3 (`StraightLine.beat`, `:162`; `frame_turn`, `:435`) | 3, DECLARED (`SCAFFOLD:577`) |
| the reader's block | 27 sites to 1: 3 a side, the smallest factor that keeps a tier a whole number of beats, derived from the beat (`conformance/omega/RIPPLES1_AMEND1.md:83-86`) | the 3 × 3 × 4 partition, DECLARED (`SCAFFOLD:577`) |
| the floor of a group | none | 2, DECLARED (`SPEC_S5:200, 205`) |

---

## 6. The tier ladder panel (`#ladder`)

On desktop it sits at the stage's right, `max-width: 280px`. On a phone it is a `<details>` under the stage, closed at
load. Each row is a button. The two drawn rows switch the stage; the others open their card. The full table is repeated
in the lower page as `#ladder-table`.

Statuses use the brief's words: forced, derived, run, measured, declared, owed. Each `TIERS.md` row is quoted in its
own words (F10).

| row (bottom up) | kernel rung (ledger `tier`) | register standing | below it, by | status | numbers, with regime and source | drawn here |
|---|---|---|---|---|---|---|
| **the walk** (S0, S1, S1R; reader tiers `j` = 0 to 3) | 0, 1 (`SPEC.md:126`; `SPEC_S1.md:3`) | none. `ladder.one_cell` is a `rung` (`REG/ladder.one_cell.json:7`) that draws the walk on the kernel's tier COPIES (`:5`), not S0 | the bottom | forced by the geometry; derived; run | one cell a frame (`StraightLine` step 1); thirds `0.333120`, `0.666510` (`S1R_RESULTS.md:10, 14`); tier map closed for the driven frame to `7.9e-17` (`RX/tier-reader/REPORT.md:11`); the reader tier's contract FROZEN (`SPEC_READER:3`) | yes: the walk view |
| **the fold** (S2; `tiers.fold`) | 2 (`SPEC_S2.md:3-4`) | recorded (`REG/tiers.fold.json:7`) | nothing in the register; on the kernel, "the gauge links on the walk" (`SCAFFOLD:229`) | derived on a chain; run; "MEASURED on 1+1D only" (`TIERS.md:71`); the three-dimensional hadron box owed (GF2, `TIERS.md:296`) | built, 8 gates, 72,539 bytes; LINKS-1: confinement, exact singlets (`SCAFFOLD:229`) | no; a card |
| **the nucleus** (S3; `tiers.nucleus`) | 3 (`SPEC_S3.md:48`) | `input`, which the declaration defines as "taken from outside the ladder" (`REG/tiers.nucleus.json:7`; `standard/HOLON-DECL.md:176`); the page writes the definition | the fold, by context (`REG/tiers.nucleus.json:17-18`): "Nothing here is derived from the fold below it" (`:40`) | DECLARED (`TIERS.md:72`): `Z`, `N`, mass, spin and charge radius, each declared; the derived nucleus owed (campaign 28, "the nucleus as a derived quantity", `CAMPAIGNS.md:1682-1685`) | declared on ten measured rows (`CAMPAIGNS.md:1684-1685`); built, 7 gates, 74,243 bytes (`SCAFFOLD:230`) | no; a card |
| **atom → chemistry** (S4; `tiers.chemistry`) | 4 (`SPEC_S4.md:55, 133`) | recorded (`REG/tiers.chemistry.json:7`) | the nucleus, by context (`:16-17`) | derived on declared nuclei; measured; run. "exact FCI cores; the derived force law" (`TIERS.md:73`); on the kernel "slot 0 the placeholder Morse curve, DECLARED; slot 1 (STO-3G FCI) derived" (`SCAFFOLD:231`) | "`2.10` mHa RMS against the exact answer of its own minimal-basis Hamiltonian, in sample on the sixty-five geometries it was built from, which is not an accuracy claim" (`TIERS.md:73`); ACUITY-B on S4. On the placeholder Morse curve (slot 0, DECLARED), 0.0176 bohr off the full dynamics, on 64 hydrogen atoms at 10 bohr, T_full 6,086 K, not water. On the derived curve (slot 1), the same scene, the same pair counts (76.4 % skipped) and 56 transitions, drift 2.636e-10 (`engine/kernel/S4_RESULTS.md:7, 9`; `SCAFFOLD:231, 395`; `WO/ACUITY_B_RESULTS.md:22, 24, 25, 41`) | no; a card |
| **the molecule** (S5a; `tiers.molecule`) | 5 (`SPEC_S5:76, 115`) | recorded (`REG/tiers.molecule.json:7`) | chemistry, by function (`REG/tiers.molecule.json:16-17`) | on the engine measured: "certified strict on the 12-atom scene" (`TIERS.md:74`); on the kernel "DECLARED law, derived coarse law" (`SCAFFOLD:504`); built by task #7 | 893.8 fs held against the staked 834 fs, 0 of 111 controls (`WO/CENSUS_RESULTS.md:23, 27`; `TIERS.md:74`); on the kernel 144 rigid TIP3P molecules, a slab 18.631 Å across, cut at 6 Å, no Ewald sum, 2.5 fs (`SCAFFOLD:498, 508`) | yes: the water view |
| **the fluid element** (`tiers.fluid_element`) | 5, the same rung (`SCAFFOLD:232`) | `tier`, the register's only one (`REG/tiers.fluid_element.json:7`; `standard/HOLON-DECL.md:190-192`) | the molecule, by function (`REG/tiers.fluid_element.json:17-18`) | measured on the engine's derived model of water (not water) (`:147`): "IN THE ENGINE" (`TIERS.md:75`); on the kernel S5a carries a box's molecules on the cell chart, its partition, floor of 2, dwell of 3 and 8 steps a check DECLARED (`SCAFFOLD:498, 577`) | closure `D = 0.180`, SE `0.058`, on the face chart (`h = 0.25` Å), at 200 m/s, 36 cycles pooled, 8 cells (`WO/RESPONSE1_RESULTS.md:13`); price `0.039 ± 0.0073`, the smallest of three seeds' (`0.0622`, `0.0390`, `0.1039`), at 293 K in equilibrium, lag 1 ps, ordered admission; budget `0.02` (`REG/tiers.fluid_element.json:147, 209, 219-220`); window `(0.0033, 0.039)` (`TIERS.md:75`) | the page's chart over water (section 3.4) |
| **the continuum** (`tiers.continuum`) | none | recorded (`REG/tiers.continuum.json:7`) | the fluid element, by context (`:16-17`) | "MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED" (`TIERS.md:76`); the crossover owed as a measurement (`TIERS.md:300`) | `η(0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, `[3.9, 5.0]`, on the engine's derived model of water (not water, and not this page's TIP3P) (section 7, row 2) | no; the fenced card |

Each button shows its status as a chip. Each card carries one line, "What the row above takes from it", in the
record's words:
- the walk: the walk at three times the cell, on the free walk (`RX/tier-reader/REPORT.md:12`);
- S2: "a transition posts only a closed record", on the gauge rungs "a colour singlet" (`SCAFFOLD:252-255`);
- S3: an atom's `a_init` "is refused unless S3's table holds `(Z, A)`" (`SCAFFOLD:391`);
- S4: "a composite is handed up WHOLE or the request is refused" (`SCAFFOLD:391`);
- S5a: "the observer's frame hands a FLUID ELEMENT up whole or the request is refused" (`SCAFFOLD:498`);
- the fluid element: "Nothing here is derived from the fluid element by a checked relation"
  (`REG/tiers.continuum.json:40`).

---

## 7. The viscosity rows (`#viscosity`, lower page, under "Read on the record")

| row | number | regime, in the record's words | source | on the page as |
|---|---|---|---|---|
| 1. water, measured | `η = 1.00` mPa·s; `1.002` mPa s | 293 K (Kestin, Sokolov and Wakeham 1978); 20 °C, the drop rung's Stokes-Einstein constant | `conformance/mesh/FLUID0_PREREG.md:103-104`; `REG/ladder.drop.json:5` | `data-src` |
| 2. the record's read | `η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, spread `[3.9, 5.0]`; per seed `5.0`, `3.9`, `4.4`; the control at 200 m/s, outside the linear regime (R4′ fires): `5.8 × 10⁻⁴` | the engine's derived model of water (not water), "a minimal-basis liquid at imposed density"; the rigid operator's 432-water box, `L = 44.39` bohr; a 50 m/s transverse drive, `Δv_y = v_d sin(2π x_com / L)`, in cycles of a kick and 3.14 ps of NVE; a 293 K target; three seeds; overdamped on every seed; branch (a), equal to the equilibrium read. The 200 m/s control: "R4′ FIRES on the 200 m/s transverse control", and "the control is nonlinear by two independent signs" (`:18`); "the second nonlinearity at 200 m/s" (`:42`) | `WO/RESPONSE1_RESULTS.md:17, 18, 35-38, 42, 67`; `WO/RESPONSE1_PREREG.md:7, 27, 39-40, 51, 78`; `WO/RESPONSE1_AMENDMENT_6.md:40`; `REG/tiers.fluid_element.json:147` | `data-src` |
| 2a. its trend | equilibrium `1.4` to `1.9 × 10⁻⁴` at `k = 0.40`; `4.4` to `5.8 × 10⁻⁴` at `0.27`: "η rises as k falls" | 128 flexible and 128 rigid waters at 0.40, 432 rigid at 0.27, three seeds each | `WO/VIEW_SEARCH_RESULTS.md:13, 35-37` | `data-src` |
| 2b. the ratio | water's `1.002` mPa s is `2.28` times the read | one wave number against the long-wave value | computed (`units.mjs`: `2.277273`) | `data-calc` |
| 3. TIP3P on S5a | owed | S5A-SHEAR-1, "TIP3P's shear rent on the kernel's S5a slab", draft 1, not frozen, not reviewed (`WO/S5A_SHEAR1_STAKE.md:1, 17`; commit `d7727bf5`); "Campaign: none ... The number is the research lead's to give" (`:7`). The form: "VIEW-SEARCH-1's equilibrium form, `η = ρ Γ_s / k²`, on S5a's walk with the bath off at `k = 2π / 18.631` Å along x and along y, taken as an integral of the correlation instead of an exponential matched to it. No amendment of S5a is owed" (`:56`); S5a's scripts apply no shear drive (`SPEC_S5:248-272`; the stake's reason 1). The quantity: `ν̃(k) = C(k,0) / (k² ∫C)`, `C` the slab's transverse-current autocorrelation, on "the 800 bath-off segments of one walk of S5a from SCENE1, k1 = 2 pi / 18.630983 A = 0.337244 A^-1; TIP3P with S5a's 6 A shifted-force cut, 144 molecules, 300 K" (`:19`); SLOPE adds `2k1 = 0.674488` Å⁻¹ (`:23`). The walk W is 2,319,600 steps (`:28`): slab5(0), then 799 cycles of 400 steps with the bath on and 2,500 with it off (`:71-73`), so slab5(0) is its first read segment, not the whole walk; W is unframed (`:75`). `η̃ = ρ̄ ν̃` is printed at the density the stake reads and at `10³` kg/m³ (`:89`). It reads TIP3P, a declared, fitted model cut at 6 Å by the shifted force with no Ewald sum (`SCAFFOLD:508, 577`): "the slab is not water and not the observatory's derived model" (`:1`), and "Neither line reads water's viscosity, and neither reads `η(k → 0)`" (`:54`). | `WO/S5A_SHEAR1_STAKE.md:1, 7, 17, 19, 23, 28, 54, 56, 71-73, 75, 89`; `SPEC_S5:248-272`; `SCAFFOLD:508, 577` | a run owed, S5A-SHEAR-1 (draft; campaign number the lead's) |
| 4. `η(k → 0)` | owed | 8,000 to 67,000 waters "at water's relaxation time, and more for this model", 56 to 465 times S5a's 144 (computed); campaign 27, "each as its own stake on the observatory's carrier" | `WO/SEAM_NS0_REVIEW.md:83-85`; `CAMPAIGNS.md:1678-1681`; `units.mjs` | a run owed, campaign 27 |
| 5. the old page's fluid | removed | `float visc = 0.015 + 0.42 * intactIce;`, blended by `mix(uNew, uLap, clamp(visc, 0.0, 0.55))`: a per-step Laplacian weight with no unit | `docs/holon-draw/fluid3d.js:272-273` | not on the page (section 8.1) |

**Sound.** The page gives no sound speed for the model. If the lead keeps `cube-port.md` C1's sound row, it carries the
correction's words:
- "the model's speed at `k = 0.27 Å⁻¹` is `2,800–3,300` m/s, and that is about what water does at that wavevector"
  (`WO/RESPONSE1_RESULTS.md:221-238`);
- VIEW-SEARCH-1's "1,470 m/s" is "superseded" (`:123-124`);
- the 128-water "~780 m/s" comes from the same first-zero method, with "one seed crosses within 500 fs"
  (`WO/VIEW_SEARCH_RESULTS.md:35`).

Section 12.2 states the conflict with F8.

**What the walk's kernels give** (a design note; none of it is on the page). On the explorers' uniform walker gas no
kernel of the walk gives a viscosity: "No conserved momentum, so no viscosity to match" (`RX/kinetic/REPORT.md:118`;
`:9`). On the one-body field the tier view gives no rate and no viscosity (`RX/tier-reader/REPORT.md:294`).
TAGGED-RETURN-1 (campaign 148 (e); draft 3 at `74b4d690`, not frozen) reads a rent on the walker gas. The explorers
behind it ran boxes of 3 to 24 sites a side, as each report states (F15: `RX/shear-exact/REPORT.md:13, 158`;
`RX/collective-kubo/REPORT.md:13`; `RX/kinetic/REPORT.md:7, 21`). It says of itself "No viscosity of water"
(`conformance/unify/TAGGED_RETURN1_STAKE.md:254`). The page names it only as a run owed, by campaign number (ruling 5).

---

## 8. What is removed, what is kept, and the title

### 8.1 Removed

**The unitless Navier-Stokes cube** (`docs/water-cube/index.html:614`, "TIER 1+2: 64³ GPU 3D NAVIER-STOKES +
VOLUMETRIC RAYMARCHED 1 km³ CUBE!"; `fluid3d.js` imported at `:166`). Removed for three reasons:
1. Its viscosity is a weight per step with no unit and no record behind it (`fluid3d.js:272-273`).
2. The record fences the continuum's dynamics (`TIERS.md:76`).
3. It is no kernel's mark: "There is no renderer beside the simulation" (`SCAFFOLD:10-13`).

**The mW layer** (`index.html:688`, "TIER 3: LIVE 3D mW H₂O MOLECULES"; `holon_render.wasm` fetched at `:182`).
Removed because:
1. It is no kernel's mark.
2. The record holds no mW viscosity and no mW read the page could cite (`tiers-and-water.check.md:313`).
3. S5a now draws molecules from the kernel.

**The old controls** go with them: temperature, pressure, the phase buttons, the slosh.

### 8.2 Kept

- `docs/holon-draw/fluid3d.js`, by ruling 4. After this page it has no importer (grep: only
  `docs/water-cube/index.html:166` imports it). Its removal is the lead's.
- `docs/workbench/holon_render.wasm`, for the workbench.
- The directory `docs/water-cube/`. Links name it: `docs/index.html:29`, `README.md:44, 247, 283`, `STANCE.md:144`.

### 8.3 The title

Proposed: `CIRISHolon · From the walk to water, on the kernel`, with the heading `From the walk to water`. Ruling 7's
`CIRISHolon · The water cube, on the kernel` stands until the lead rules.

The concern, once: the old title names the 1 km³ cube (`index.html:6`), and its pill "500 Mt H₂O" (`index.html:86`) is
the mass ledger of the engine's `km_world` (`engine/crates/holon-render/src/km_world.rs:103, 3262`). The record fences
that cube's dynamics (`TIERS.md:76`; `WO/WORKBENCH_FSD.md:646`), and this page does not draw it. The kernel's water is
144 molecules in a slab 18.631 Å across (`SCAFFOLD:498`).

---

## 9. Architecture

### 9.1 Files

| path | role | whose |
|---|---|---|
| `docs/water-cube/index.html` | markup, CSS, DOM wiring, the WebGL context, two cameras, the frame loop. Imports only `./cube.mjs`, `./water5.mjs`, `../holon-draw/draw.js`, `../holon-draw/kernel.js` | this page's build |
| `docs/water-cube/cube.mjs` | the walk's host, as the port builds it; deltas in section 10.4, task 7 | the port workflow (#3) |
| `docs/water-cube/water5.mjs` (new) | the water host: the pin, boot, stepping, marks, batches, overlay, ledger, chart, reads. No DOM, no GL, so the smoke imports it under Node | this page's build |
| `docs/water-cube/smoke.mjs` | the gate, Node only | the port workflow, extended here |
| `docs/holon-draw/kernel_reader_simd.wasm` | the one served copy of the reader tier (ruling 1) | task #9 |
| `docs/holon-draw/kernel_s5.wasm` (new) | the one served copy of S5a, beside the reader | this page's build, from task #7's bytes |

### 9.2 `water5.mjs`: what it exports

The module holds the pin, the adapter table and the layout. It is the only place an S5a export name, an address or an
offset is written.

```
KERNEL5   { file: 'kernel_s5.wasm', sha256: <64 hex>, size: <bytes> }   from engine/kernel/pins5.sha256 (the pins4.sha256 pattern)
FNV1      BigInt, pins5.json's fnv1: FNV-1a 64 of SCENE1's 17,312 bytes (SPEC_S5:154-155, 239)
ABI5      page name -> [export, parameter count]:
          boot m_boot 0, init m_init 2, setFrame m_set_frame 4, advance m_advance 1, frame m_frame 1,
          close m_close 0 (optional: hasClose), rigid m_rigid 1, cell m_cell 1, grp m_grp 1, coarse m_coarse 1,
          n m_n 0, side m_side 0, fhalf m_fhalf 0, live m_live 0, across m_across 0, refusals m_refusals 0,
          initRefusals m_init_refusals 0, transitions m_transitions 0, fine m_fine 0, skip m_skip 0,
          steps m_steps 0, closes m_closes 0, energy m_energy 0, work m_work 0, wander m_wander 0,
          stateDigest m_state_digest 0, marksDigest m_marks_digest 0;
          for the smoke's replays: setBath m_set_bath 3, ekin m_e_kin 0, epot m_e_pot 0, maxdeg m_maxdeg 0
          (SPEC_S5:214-222)
LAYOUT5   { marksPtr: 0x1E87000, countPtr: 824 }                    SPEC_S5:70, 49
HEADER5   n 640, side 648, floor 656, ceil 664, steps 672 (i64), closes 680 (i64), framed 688, mode 692,
          fcx 696, fcy 704, fcz 712, fhalf 720, bathOn 728, work 768, refusals 808, across 816, live 820,
          markCount 824, asum 896, bsum 904, wander 912, ledgerCount 60      SPEC_S5:46-52; SPEC:50
MOL5      { base: 0x1E7C000, stride: 32, coarse: 0, grp: 8, ins: 12, cell: 16, dwell: 20 }   SPEC_S5:63
LEDGER    { base: 0x10000, rows: 256, stride: 32, t: 0, tier: 8, dir: 12, quantity: 16, price: 24 }   SPEC:62
STEPS_PER_CHECK 8, DT_FS 2.5, H_FACE 0.25, RING 32, MAX_MARKS 576
WINDOWS   whole +Infinity, half 0.25 x side, box side / 6, closed 0
DIR_WORDS { 1: 'handed up', 2: 'handed down', 3: 'pairs stopped or started', 4: 'handed up and down' }

boot5(bytes, loadKernel) -> water        throws Refusal('digest' | 'memory' | 'export' | 'scene')
water.start()                            m_boot; m_init(1, FNV1); cz; setWindow(0, 0, cz, 0.25 side); m_frame(0)
water.setWindow(cx, cy, cz, half)        clamps (section 4.2), calls m_set_frame, returns what the header holds
water.window()                           { cx, cy, cz, half } read from the header
water.room()                             256 - ledger_count
water.step(n)                            n steps on the cadence of section 5.2; at most one check a call to m_frame;
                                         takes none and returns 0 when room() < 2 x the steps of the next call;
                                         records each check into the ring; returns the steps taken
water.marks()                            m_frame(0); returns { count, sites, refusal: refusal5() }
water.refusal5()                         null or { index, why } (section 3.3)
water.batches(params)                    the drawer's batches over the kernel's bytes, then the overlay's
water.overlay({ chart })                 the page's records: slab, window, chart grid and rods
water.ledger(from)                       decoded rows from index `from`: { t, tier, dir, words, quantity, price }
water.chart(mode)                        { counts[36], faces[99]: { axis, i, j, k, centre, F } }, this check or the ring's mean
water.reads()                            every HUD number of section 3.3
fmt5(x, digits)                          the water rows' one number formatter (or cube.mjs's fmt, imported)
```

`index.html` formats no number. W-03 checks that.

### 9.3 The water frame loop

```
on requestAnimationFrame(t), when the stage shows water:
  1. due = playing ? floor(acc += (t - last) * rate / 1000) : 0;  acc -= due;  due = min(due, 240)
     // rate = steps a second from sel5-speed; wall time decides only how many whole steps are ordered
  2. if due > 0: taken = water.step(due); if taken < due and water.room() < 16: stop; show the ledger message
  3. if taken > 0 or the window moved or the chart mode changed:
       m = water.marks(); if m.refusal: stop; show the refusal (section 9.6)
       batches = water.batches(PARAMS_NEUTRAL); clear; drawer.draw(batches, vp5, { viewport })
  4. HUD: only rows whose text changed; the ledger panel appends new rows; #chart5 on each check
```

A window move made while paused redraws the window's edges at once (step 3) and takes no step.

### 9.4 Controls

**The walk:** `cube-port.md` A6 and B7, plus `Begin reading here` (`b-sync`, section 3.1).

**Water** (new):

| control | id | label | options, action |
|---|---|---|---|
| climb | `b-climb` | `Climb to water` | fetches and boots S5a the first time; shows the water view |
| down | `b-down` | `Down to the walk` | shows the walk view; the water run is kept as it stands |
| window | `sel-window` | `Your window` | `the whole slab`, `half the slab across` (default), `one box across`, `nothing (closed)` |
| move | `b-wx-`, `b-wx+`, `b-wy-`, `b-wy+`, `b-wz-`, `b-wz+` | `← x`, `x →`, `← y`, `y →`, `down`, `up` | 1 Å each, clamped (section 4.2); disabled for the whole slab and for closed |
| one step | `b5-step` | `step ▶` | `water.step(1)`; disabled without `m_close` |
| one check | `b5-check` | `check ▶` | steps to the next check |
| play | `b5-play` | `Play` / `Pause` | |
| speed | `sel5-speed` | `Speed` | `1 step a second` (1), `1 check a second` (8), `8 checks a second` (64, default), `30 checks a second` (240, desktop only) |
| chart | `sel-chart` | `Show the flow through the faces` | `off` (default), `this check`, `the last 32 checks`. S5a's element carries the cell chart (`SCAFFOLD:575`); this chart is the page's own reader of the record's face chart (section 3.4) |
| start again | `b5-reset` | `Start again` | `water.start()`; clears the ledger panel and the ring |
| strip | `strip5` | aria-label `Step before the next check` | 8 ticks and a check mark, display only |

**Desktop:**
- keys: arrows move the window in x and y, PageUp and PageDown in z, Space plays and pauses, `.` takes one step;
- Shift-drag on the canvas moves the window across the floor plane;
- a plain drag turns the view; the wheel zooms.

**Phone** (under 720 px wide; `cube-port.md` B9's rules):
- stage `62svh`; the dock is a two-column grid with buttons at least 44 px tall;
- the six move buttons form a 3 × 2 grid;
- `30 checks a second` is not offered;
- `#hud5`, `#ledger5` and the ladder panel start closed;
- `#chart5` sits under the stage when the chart is on;
- drag turns the view and pinch zooms;
- the viewport meta allows zoom (`width=device-width, initial-scale=1`), against the old page's
  `maximum-scale=1, user-scalable=no` (`index.html:5`).

### 9.5 Cameras

- **The walk:** `cube-port.md` B9, `fit` for the unit box, radius `sqrt(3)/2`.
- **Water:** the same `viewProj`, looking at `(0, 0, 0.5923)` Å, the slab's middle in z (computed from `SPEC_S5:27`).
  `fit` uses the slab's bounding sphere, radius `17.4268` Å (`units.mjs`), with the same margin of 1.12. Start at yaw
  0.6 and pitch 0.42. The near and far planes scale with the fit distance.
- Each view keeps its own camera across switches.

### 9.6 Refusals and fallbacks

| missing or wrong | detection | what the page does |
|---|---|---|
| water kernel's bytes | size or sha256 against `KERNEL5` | `The water kernel's bytes do not match the pinned digest. Nothing is run.` The walk is untouched |
| memory for S5a | `RangeError` from instantiation | `This device could not give the water kernel its 32 MB. The walk still runs.` |
| an S5a export | `ABI5` check | `This water kernel does not give this read: {export}.` W-16 is red on the same condition, so this never ships |
| the scene | `m_init(1, FNV1)` returns 0 | `The water kernel refused its start: the scene's digest does not match. Nothing is run.` |
| a mark | `refusal5()` not null | `The water kernel wrote a mark this page refuses: record {i}, {why}. The picture is stopped.` |
| ledger room | `room() < 2k` | section 4.2's message; `Start again` |
| `m_close` | `hasClose` false | whole checks only (section 5.2); `h5-step` says so |
| SIMD | `cube-port.md` B10 | the walk is refused; water still runs: S5a is core WebAssembly |
| WebGL | `cube-port.md` B10 | both kernels step and read; the HUDs, the ledger and `#chart5` work; no picture |

### 9.7 Budget

- **S5a, estimated, not run.** About 0.5 ms a step and about 4 ms a check of 8 steps (`SCAFFOLD:508`, scaled from S4's
  measured pair cost). So 8 checks a second costs about 32 ms of kernel time a second, and 30 checks a second about
  120 ms. M10 reports the measured µs per step (`SCAFFOLD:523`). The page states speeds and measures nothing for its
  budget.
- **Each redraw:**
  - marks up to 576 × 52 = 29,952 bytes, the page's records up to 10,296 bytes (`units2.mjs`);
  - 144 `m_rigid` calls and 144 `m_cell` calls a check for the ring and the chart.
- **Memory:** the reader's 35,979,264 bytes and S5a's 32,047,104 bytes, 68,026,368 in all (`units2.mjs`). S5a is
  fetched only on the first climb.

---

## 10. Delivery and checks

### 10.1 The served files and their pins

| served copy | equals | pinned in | pin now | pin when the module ships |
|---|---|---|---|---|
| `docs/holon-draw/kernel_reader_simd.wasm` (one copy, ruling 1) | `engine/kernel/kernel_reader_simd.wasm`, once task #9 commits it | `docs/water-cube/cube.mjs` `KERNEL` | the served file is `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`, 18,362 bytes, G-RD0's prototype after the review (`SPEC_READER:343`); `cube.mjs` pins the draft's `7d533471…`, so W-01 is red | the line of `engine/kernel/pins_reader_simd.sha256` (`SPEC_READER:343`) |
| `docs/holon-draw/kernel_s5.wasm` (one copy, beside it) | `engine/kernel/kernel_s5.wasm` | `docs/water-cube/water5.mjs` `KERNEL5`, and `FNV1` from `pins5.json` | none: the module is being built (task #7) | the line of its `pins5.sha256`, as `pins4.sha256` pins `kernel.wasm` |

Both copies are committed beside the drawer, as `docs/ladder/kernel_relational_simd.wasm` is a committed copy of the
engine's (`cube-port.md` E1). `pages.yml` deploys `docs/**` as it stands (`.github/workflows/pages.yml:21-22`).
Nothing in `pages.yml` changes (ruling 4).

### 10.2 The smoke gate (`docs/water-cube/smoke.mjs`, Node, no browser)

W-01 to W-14 stand as `cube-port.md` D6 and the port's `smoke.mjs` hold them. Three change:
- **W-03, wiring.** The page imports only `./cube.mjs`, `./water5.mjs`, `../holon-draw/draw.js` and
  `../holon-draw/kernel.js`. No S5a export name or address is written in `index.html`.
- **W-13, numbers.** Every new `data-src` row's string is found in its file. Every new `data-calc` recomputes:
  - `bond_tier = 51.83`, shown `51.8`;
  - `bond_frame_s = 3.1922e-19`;
  - `stretch_tier = 61.16`, shown `61.2`;
  - `k_slab = 0.3372`;
  - `waters_ratio = 56` to `465`;
  - `drop_over_model = 2.28`.
  - `cube.mjs`'s `bond_zooms` (rounded to 52) is replaced by `bond_tier`.
- **W-14, words.**
  - "fitted" only in a sentence that names TIP3P;
  - none of "input", "setting", "put in", "counterterm", "1 km", "500 Mt", "Navier", "mW";
  - "tier 3" and "three tiers up" only inside `#howfar`;
  - the hedge list of `CLAUDE.md`;
  - no sentence over fifteen words in the lede and the captions.

Eleven new checks. Each has a planted fault that must turn it red.

| id | checks | plant (must turn it red) |
|---|---|---|
| W-15 the pin | `docs/holon-draw/kernel_s5.wasm` and `engine/kernel/kernel_s5.wasm` have `KERNEL5`'s size and sha256, and `pins5.sha256` holds that line; `boot5` refuses one flipped byte with `digest` | byte 50,000 flipped: refused `digest` |
| W-16 the ABI and the layout | no imports; memory 489 pages; every `ABI5` name with its parameter count (`m_close` optional, reported); every address of `LAYOUT5`, `HEADER5`, `MOL5` and `LEDGER` found as a string in `SPEC_S5.md` or `SPEC.md` (`\| 0x1E87000 \|`, `` `mark_count5` ``, `824`, `\| 0x1E7C000 \|`, `\| 0x10000 \| 256 × 32 \|`) | `countPtr` 828: the string check names it, and the marks count reads `maxdeg5` |
| W-17 framed5 replayed | `water5.mjs`'s calls, on the served bytes, run framed5 as `SPEC_S5:257-260` writes it. After every frame the state digest, `ekin`, `epot`, `work`, `elf`, `wander`, `fine`, `skip`, `transitions`, `refusals`, `across`, `live`, `maxdeg`, marks digest and count equal `pins5.json`; at the end, the ledger bytes, `asum` and `bsum` | `m_set_frame` skipped in the framed half: the bath stays on (`SPEC_S5:161, 171`), so `ekin` and `fine` differ at the first frame |
| W-18 the check | with `m_close`: on framed5, eight `m_advance(1)`, `m_close()`, `m_frame(0)` equals `m_frame(1)` after every check, by the state digest, the marks digest and count, the 144 `m_cell` values, `m_closes` and the ledger bytes. Without it: `water.step(8)` equals `m_frame(1)` and `hasClose` is false | `water.step` calls `m_close()` twice at the eighth step: `m_closes` reads 2 at the first check |
| W-19 the marks | after every check of a 32-check run from the page's default start, with the window moved each 4 checks through the four presets: `refusal5()` is null; one tagged mark per composite, tags `1 + lowest member` ascending, after every untagged mark; three untagged marks per fine molecule, none for a carried one; `Σ aux.x` over tagged marks = 144; every record's flags have bit 2; oxygen radius 0.5, hydrogen 0.3, colours as `SPEC_S5:228-234`; count ≤ 576 (M7, `SCAFFOLD:520`, from the page's side) | bit 2 cleared on one record: `refusal5` names it |
| W-20 the batches | the kernel batches cover `[0, count)` once each, in the kernel's order; the sites batch is exactly the untagged prefix; a run is `coarse` exactly when its records set bit 1; the fine-group runs are additive; the page's records are kinds 2 and 8 only and lie outside the kernel's buffer | a page record of kind 7 (a sphere) added to the overlay: convicted |
| W-21 the window and the ledger | 8 checks from the default start (groups are born from the third check, `SPEC_S5:200`); then closed and one step: every group of two or more is carried, every lone molecule is fine, and the step's refresh row is dir 1 with its price the molecules carried; then the whole slab and one step: no group is carried, and the row is dir 2. Every row decodes with tier 5 and dir in {1, 2, 3, 4}; `Σ quantity` in row order from 0.0 equals `m_work` by bits; the words follow `DIR_WORDS` | `DIR_WORDS` shifted by one: the dir-1 row reads "handed down" |
| W-22 the guard | after 8 checks, the window toggled whole and closed at every step, guard on: the run stops with `room() ≥ 2` and never traps | the guard off: the run traps (`RuntimeError: unreachable`) before the ledger is read |
| W-23 the chart, a second author | the smoke computes the counts and the 99 face values its own way from the same `m_cell` and `m_rigid` rows (its own face loop, its own minimum image) and they equal `water.chart('check')`: the counts exactly, `F` to `1e-12` relative; the ring's mean likewise over 32 checks | `H_FACE` 0.5: the face values differ |
| W-24 the window box | after every move and preset of W-19's run, the window's 12 page lines run between the corners `(fcx ± fhalf, fcy ± fhalf, fcz ± fhalf)` read from the header; with the whole slab and closed, none are drawn | the box drawn from the window before the last move: convicted after the first move |
| W-25 boot and fallbacks | `boot5` refuses `digest` (flipped byte), `export` (an `ABI5` name removed from the adapter's view), `scene` (`FNV1 ^ 1n`, after which `m_init_refusals` reads 1); with `hasClose` forced false, `water.step(3)` takes 0 steps and `water.step(8)` takes 8 | the `scene` refusal skipped: the page draws from a refused init, and the check sees `m_n` = 0 |

Runtime: framed5 is 256 steps; W-19 and W-21 to W-25 add a few hundred. At `SCAFFOLD:508`'s estimate of 0.5 ms a step,
that is under a second of kernel time.

### 10.3 The screenshots owed

The pages workflow's procedure:
- Playwright with `--enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader --ignore-gpu-blocklist --enable-webgl`;
- 1280 × 800 at device scale factor 2, and `devices['Pixel 7']`;
- saved under `/tmp/claude-0/s/139123152730/scratchpad/shots/water-cube/`;
- the page loads with no console error, no page error, no failed request, a WebGL2 context, both refusals `null`, and at
  least one draw call.

| name | what it shows |
|---|---|
| `walk-load` | the walk at load: stripes, tier by a budget of 2,048, the ladder panel |
| `walk-tier1-budget8` | the stripes read as blocks of 3 sites |
| `walk-price-midframe` | the reader begun at step 3, after two of its frames: `h-price` and its note |
| `water-load` | the slab at load, the default window, the legend |
| `water-4checks` | after 4 checks: carried groups outside the window, faint bubbles inside |
| `water-whole` | the whole slab: no group carried |
| `water-closed` | closed: every group carried |
| `water-move` | after two moves: the window's edges and the newest ledger rows |
| `water-chart-check` | the chart on, this check: counts and face sticks |
| `water-chart-mean32` | the chart on, the last 32 checks |
| `water-ledger-full` | the guard's message, reached by toggling the window |
| `water-refused` | served with one flipped byte: the digest refusal; the walk still runs |
| `continuum-card` | the fenced card and the viscosity rows |
| `howfar` | the "How far up is water?" panel |
| `phone-ladder` | Pixel 7: the ladder panel open under the stage |
| `phone-water` | Pixel 7: water with the move grid |
| `no-webgl` | WebGL disabled: the HUDs and the ledger without a picture |

Each shot is opened with the Read tool. Whatever looks wrong is fixed: an empty canvas, clipped text, overlapping
controls, contrast too low to read.

### 10.4 Build tasks, in order

1. **S5a ships (task #7).** `engine/kernel/kernel_s5.wasm`, `pins5.json`, `pins5.sha256`, M0 to M10 green.
2. **The `m_close` amendment** (section 5.2), asked of task #7's builder. It is committed alone, then its export, gate and
   plant. If the lead declines it, the page takes the fallback.
3. **The reader tier ships (task #9).** `engine/kernel/kernel_reader_simd.wasm` and `pins_reader_simd.sha256`. The served
   copy equals it, and `cube.mjs`'s `KERNEL` moves to that line. Until then the pin is `f0658d0d…`, not `7d533471…`.
4. **Copy S5a's bytes** to `docs/holon-draw/kernel_s5.wasm`. Write `KERNEL5` and `FNV1` from its pins.
5. **Write `docs/water-cube/water5.mjs`** (section 9.2).
6. **Extend `smoke.mjs`:** W-15 to W-25 with their plants; change W-03, W-13 and W-14 (section 10.2). Run it until it is
   green and every plant turns its check red.
7. **The walk's deltas in `cube.mjs`** (the port's file):
   - `Begin reading here` (`rd_sync`);
   - `h-own` and `h-price` (`rd_defect`);
   - `bond_tier` in place of `bond_zooms`;
   - the pin of task 3.
8. **Rewrite `docs/water-cube/index.html`:**
   - the ladder panel, the two views, the water controls;
   - `#hud5`, `#ledger5`, `#chart5`;
   - the lower page: `#howfar`, `#ladder-table`, `#viscosity`, `#continuum`, `#owed`;
   - the text of section 2.
9. **The screenshots** of section 10.3. Look at each and fix what is wrong.
10. **The proposals file for the lead** (scratch, `/tmp/claude-0/s/139123152730/scratchpad/work/pages/water-cube-proposals.md`):
    - in `.github/workflows/pages.yml`: `engine/kernel/kernel_s5.wasm` and `engine/kernel/kernel_reader_simd.wasm` under
      `paths` (`:21-31`), and a step `node docs/water-cube/smoke.mjs` beside the ladder's (`:64-65`);
    - an `engine/ci-gates.sh` block (`cube-port.md` D7, with W-15 to W-25);
    - the `docs/index.html:29-30` entry (it names the 1 km³ cube and 500 Mt, which the page no longer draws);
    - `docs/sitemap.xml`;
    - `README.md:44, 247, 283`;
    - `STANCE.md:144`;
    - the orphaned `fluid3d.js`.
11. **One adversarial review** of the page against this design and the rulings. Fix once. Show the lead before any push.

---

## 11. Sources: every number, with its line

**The walk:**

| number | source |
|---|---|
| cell `1.794161e-35` m; frame `5.984677e-44` s | `conformance/omega/FRAME_SUMMARY.txt:27-28` |
| one cell a frame, with no m/s figure on the page: the record counts the cell in Planck lengths and the frame in the same number of Planck times ("the cell is 4 sqrt(ln 2) / 3 Planck lengths ..., a frame the same number of Planck times"), so the cell over the frame is c by that count: a unit identity, not a measured number | `conformance/omega/FRAME_SUMMARY.txt:25`; `StraightLine` step 1 |
| 5 hops a frame, 15 a beat; a site is half a cell | `SPEC_READER:140-148` |
| tiers' sides `L`, `L/3`, `L/9`, `L/27` | `SPEC_READER:7` |
| 549 pages, 35,979,264 bytes; 59 exports | `SPEC_READER:79, 28` |
| header `0x300000`; `lit` at 16; tier record `0x300040 + 48j`, `hop` +4, `sub` +8, `period` +12 | `SPEC_READER:85, 93, 98, 103-105` |
| marks cap 2,048; colours; `flags` 2 above 512; host records; count-only calls | `SPEC_READER:266, 281, 284, 290, 292` |
| 18,362 bytes; `f0658d0d…`; the draft's `7d533471…` | `SPEC_READER:343` |
| `d/r³ = 30.9561`; `d/r²` from `3.7106` (hop 8) to `5.8666` (hop 2) inside a frame (hops 1 to 4, 6 to 9, 11 to 14); `0.3873`, `0.3858` at the frame boundaries 5 and 10 | `SPEC_READER:348` |
| five steps the least a frame can have; the beat; `frame_turn` | `lean/CIRISHolon/StraightLine.lean:2484, 162, 435` (`five_is_least`, `beat`, `frame_turn`) |
| third order at frame boundaries, second inside | `SPEC_READER:401` |
| `4.4e-17` to `7.9e-17`; the same walk at three times the cell; a bound, not the price; `0.72 r` to `1.31 r`; `0.2207`, `1.203e-2` | `RX/tier-reader/REPORT.md:11, 12, 13, 14, 16` |
| `0.333120`, `0.666510` | `engine/kernel/S1R_RESULTS.md:10, 14` |
| 27 cells = `4.844 × 10⁻³⁴` m; 9 cells = `1.6147 × 10⁻³⁴` m | computed, `units.mjs` |

**S5a:**

| number | source |
|---|---|
| 144 molecules; slab 18.631 Å; cut 6 Å; 300 K, 0.5 ps; 2.5 fs; 3 × 3 × 4; edge 6.2103 Å | `SCAFFOLD:498`; `SPEC_S5:5` |
| `18.630983 -10.815491 12.000000 144` | `SPEC_S5:27` |
| O `−0.834`, H `0.417`, DECLARED, TIP3P, Jorgensen et al. 1983 | `SPEC_S5:39` |
| COULOMB `1389.354576`, RC `6.0`, σ `3.15061`, ε `0.6364`, K_WALL `40.0`, BATH `300.0`, `0.5` | `SPEC_S5:40` |
| `R_MOL = 7.9144` | `SPEC_S5:42` |
| 489 pages | `SPEC_S5:44` |
| header offsets 640 to 920; `ledger_count` at 60 | `SPEC_S5:46-52` |
| MOL5 `0x1E7C000`, ROW5 `0x1E85000`, MARKS5 `0x1E87000`, 640 × 52 | `SPEC_S5:63, 68, 70` |
| ledger: tier-5 rows; `unreachable` at 256 | `SPEC_S5:76-77` |
| `OH = 0.9572`, `HOH_DEG = 104.52`, `ACCEL = 100.0`, `MASS`, `mt` | `SPEC_S5:81` |
| at most two ledger rows a step; the step's order | `SPEC_S5:115, 123-136, 190` |
| Out and In; dir 3: quantity `pe_in − pe_out`, price the pairs | `SPEC_S5:100-103, 115` |
| `wander5` | `SPEC_S5:132` |
| `m_boot`; `m_init` and its refusals; the bath turned on | `SPEC_S5:152, 154-162` |
| `m_set_frame`; `$m_in` | `SPEC_S5:171-173` |
| the hand-over unit; 3.7 Å/ps | `SPEC_S5:175` |
| the refresh, its refusal, dir 1, 2, 4 | `SPEC_S5:181-190` |
| FSUB5 = 8; the boxes; GMIN5 = 2; DWELL5 = 3; born fine across the face; DECLARED | `SPEC_S5:192, 194-195, 200, 203, 205` |
| `m_frame`; `m_run` | `SPEC_S5:210-212` |
| the exports | `SPEC_S5:214-222` |
| the marks; radii 0.5 and 0.3 Å; flags 4; at most 576 | `SPEC_S5:225-235` |
| slab5(0): 2,500 steps; framed5; fence5 | `SPEC_S5:252, 257-260, 268-270` |
| Amendment 1, item 6 | `SPEC_S5:298, 315` |
| "DECLARED law, derived coarse law"; TIP3P fitted | `SCAFFOLD:504` |
| about 0.5 ms a step, about 4 ms a frame (estimates) | `SCAFFOLD:508` |
| the declarations: partition, floor 2, dwell 3, 8 steps | `SCAFFOLD:577` |
| M7; M9; M10; M5; M5b | `SCAFFOLD:520, 521, 523, 590, 591` |
| the element's carried totals | `SCAFFOLD:487` |
| E `6.210328` Å; halves `4.657746`, `3.105164` Å; `k_slab = 0.3372439` Å⁻¹; bounding sphere `17.4268` Å; z middle `0.5923` Å; one molecule's `rg` `0.31342` Å, centre `0.065563` Å from O | computed, `units.mjs` |
| faces at `−4.6052, 1.6052, 7.8155` Å; `±6.2103`, 0; 99 faces; 75 grid lines; 3.721 Å/ps; `F = 7.44` per ps; ring 239,616 bytes (221,184 f64 from `units2.mjs`, 18,432 i32 computed); 68,026,368 bytes; 29,952 and 10,296 bytes; clamps 4.6577 and 6.2103 Å; `mt = 18.0154` amu | computed, `units2.mjs` |

**The tiers and the register:**

| number or words | source |
|---|---|
| the six rows, each in its own words | `TIERS.md:71-76` |
| GF2 owed; the crossover owed as a measurement | `TIERS.md:296, 300` |
| standings and relations | `REG/tiers.*.json` lines of section 6; `standard/HOLON-DECL.md:173, 176, 185, 190-192, 212, 215` |
| the face quote; the regime; the window; the price, the smallest of three seeds' (`0.0622`, `0.0390`, `0.1039`), budget `0.02` | `REG/tiers.fluid_element.json:21, 147, 148-151, 209, 219-220` |
| "A tier is a Closed view ..."; "simulated as finely as its reader resolves"; "allocation, not thinghood" | `OBJECT.md:29, 112, 303` |
| rung 5, rung 3, rung 4 on the ledger | `SPEC_S5:76, 115`; `SPEC_S3.md:48`; `SPEC_S4.md:55, 133`; `engine/kernel/SPEC.md:62, 126` |
| the kernel's rungs S0 to S5 | `SCAFFOLD:227-232` |
| T0 to T6; "nuclear classical dynamics on T2" is T3 | `WO/OBSERVATORY_BRIEF.md:44-54` |
| the workbench's bands | `WO/WORKBENCH_FSD.md:644-653` |
| the old page's "TIER 1+2" and "TIER 3" | `docs/water-cube/index.html:614, 688` |
| 14 rungs, no function link | `REG/ladder.*.json` (`tiers-and-water.check.md:256`) |
| bond `0.957` Å | `engine/crates/holon-chem/tests/water.rs:521-522` |
| 9.12 fs, water's O-H stretch at 3657 cm⁻¹; S5a holds the bond rigid | `WO/CENSUS_PREREG.md:111`; `SCAFFOLD:498` |
| 5.3340 × 10²⁴ cells, tier 51.83; frame 3.1922 × 10⁻¹⁹ s; stretch 1.52389 × 10²⁹ frames, tier 61.16; step 59.99; check 61.88; 1 ps 65.44; light over 1,497 m/s 200,262, 11.11 tiers | computed, `units.mjs`, `units2.mjs`; 1,497 m/s from `WO/RESPONSE1_PREREG.md:79` |
| 893.8 fs, 834 fs, 0 of 111 | `WO/CENSUS_RESULTS.md:23, 27`; `TIERS.md:74` |
| 2.10 mHa RMS, "in sample on the sixty-five geometries it was built from, which is not an accuracy claim" | `TIERS.md:73` |
| ACUITY-B: 0.0176 bohr; 3,153,920 of 4,128,768, 76.4 %; 56; T_full 6,086 K | `WO/ACUITY_B_RESULTS.md:22, 24, 25, 41` |
| S4's slots: slot 0 the placeholder Morse curve, DECLARED, which reprints the record (0.0176 bohr); slot 1 the derived STO-3G FCI curve: the same scene, pair counts and 56 transitions, drift `2.636e-10` | `engine/kernel/S4_RESULTS.md:7, 9`; `SCAFFOLD:231, 395` |
| S2: built, 8 gates, 72,539 bytes | `SCAFFOLD:229` |
| 74,243 bytes; 105,253 bytes | `SCAFFOLD:230, 231` |

**Viscosity:** the rows of section 7 carry their own lines. The added ones:

| number | source |
|---|---|
| R1: `0.622` against the floor `0.492`, OPEN under drive | `WO/RESPONSE1_RESULTS.md:12` |
| R1″: `D = 0.180`, SE `0.058`, on the face chart, `h = 0.25` Å | `WO/RESPONSE1_RESULTS.md:13` |
| R4′ fires on the 200 m/s control; its `η = 5.8 × 10⁻⁴` | `WO/RESPONSE1_RESULTS.md:18, 42` |
| S5A-SHEAR-1: its title, campaign, status, quantity, `k1 = 0.337244` and `2k1 = 0.674488` Å⁻¹, the walk W of 2,319,600 steps, the two lines' limits, the form, the density | `WO/S5A_SHEAR1_STAKE.md:1, 7, 17, 19, 23, 28, 54, 56, 71-73, 75, 89` (commit `d7727bf5`) |
| `Γ_s = 3.18 × 10¹²` /s, seed spread 25 % | `WO/RESPONSE1_RESULTS.md:67` |
| the correction | `WO/RESPONSE1_RESULTS.md:221-238` |
| campaigns 27, 28, 131, 44; the electron's term | `CAMPAIGNS.md:1678-1681, 1682-1685, 567, 975`; `CLAUDE.md:126` |

---

## 12. The check's fixes, the record's conflicts, the open questions

### 12.1 Where each fix of `tiers-and-water.check.md` lands

| fix | where it lands here |
|---|---|
| F1: "three" is a count of rows, not of closed views carried | section 2.6, the "rows" and "what is carried" items; section 6's relations column; nowhere does this text say the register counts three |
| F2: counted from the walk, water is tier 5 on the kernel's ledger; 14 rungs on the drawn ladder | section 2.6, "the kernel's rungs" and "the drawn ladder"; section 0 item 2 |
| F3: the derived model, not "fitted" | section 7 row 2; section 2.7; section 0 item 3. "Fitted" is written only of TIP3P |
| F4: S5a has no drive; two forms; TIP3P either way; campaign 27's carrier; the declarations; `:575` only for the chart | section 7 row 3 names S5A-SHEAR-1, which took the second form (the equilibrium one, on S5a's walk with the bath off) and owes no amendment of S5a, since S5a's scripts apply no drive (`WO/S5A_SHEAR1_STAKE.md:56`); it reads TIP3P, not the observatory's derived model (`:1`); campaign 27 stays on the observatory's carrier (section 7, row 4; section 2.7, `Owed`); sections 3.3 and 5.3 mark the declarations; section 3.4 cites `SCAFFOLD:575` for the chart only |
| F5: the reader tier is a closed view, a `rung` until its price is measured | section 3.1, "What it claims", in F5's words, credited to the explorer's report and not to the register |
| F6: the free-walk qualifier | section 2.2 ("With nothing added to the walk"); sections 3.1 ("On the free walk") and 6 |
| F7: the other uses of "tier" | section 12.4 |
| F8: the old page's weight; 780 m/s; 1,470 superseded; "about twice water's" | section 7 row 5 and "Sound"; the last item conflicts with the record's correction (12.2, item 1) |
| F9: the unit of TAGGED-RETURN-1's `ν` | the page carries no `ν`, so it states no unit |
| F10: each `TIERS.md` row in its own words | section 6 quotes rows 71 to 76 separately. The nucleus row's own words are "all declared inputs"; the page shows its status word, DECLARED, and its five quantities, because W-14 keeps "input" off the page |
| F11: the width and frame at `one_walk.tex:881-885, 891` and `RIPPLES1_STAKE.md:47-48`; three places | section 3.1; the paper uses "tier" in prose at three places (`one_walk.tex:787, 881-893, 1972`) |
| F12: 61.16 | sections 2.6 and 10.2, the sources table |
| F13: ACUITY-B's regime | section 6, the S4 row: 64 hydrogen atoms at 10 bohr, T_full 6,086 K, not water, beside slot 0's numbers (the placeholder Morse curve, DECLARED) |
| F14: line numbers | `WO/RESPONSE1_RESULTS.md:67` for `Γ_s`; `ladder.one_cell` is a `rung` at `:7` on tier COPIES (`:5`), not S0. FHP-I (`FLUID0_RESULTS.md:47`) and `0.2112` (`FLUID1_RESULTS.md:25`) are not on this page |
| F15: boxes of 3 to 24 sites a side | section 7, "What the walk's kernels give", with the three reports' lines |
| F16: the campaigns | section 2.7: 131 as "the light families' masses" (`CAMPAIGNS.md:567`); 44 as LORENTZ2 and the electron's term (`CAMPAIGNS.md:975`; `CLAUDE.md:126`). A11's "campaign 44" is not on this page |

### 12.2 Where the record disagrees with itself, and what this design follows

1. **"About twice water's."** The check's F8 asks to add it (`WO/RESPONSE1_RESULTS.md:121`). The record's correction of
   2026-11-23 withdraws that sentence as worded: "the model's speed at `k = 0.27 Å⁻¹` is `2,800–3,300` m/s, and that is
   about what water does at that wavevector" (`WO/RESPONSE1_RESULTS.md:221-238`). This design follows the correction.
2. **The cell chart's closure.** `TIERS.md:75` gives "D = 0.180 ± 0.058 against the cell chart's 0.31".
   `WO/RESPONSE1_RESULTS.md:12` gives the cell chart's graded `0.622` against a floor of `0.492`, and `SCAFFOLD:575`
   says `0.622`. The page cites `RESPONSE1_RESULTS.md` and states no cell-chart number. The lead rules on `TIERS.md`.
3. **The reader pin.** `docs/water-cube/cube.mjs:30` pins `7d533471…` (the draft's bytes). The served
   `docs/holon-draw/kernel_reader_simd.wasm` is `f0658d0d…` (`SPEC_READER:343`). W-01 is red as the files stand.
4. **Bit 2 of a mark's flags.** `kernel.js:114` refuses it (and its twin `kernel.rs`). `DRAW_ABI:19` gives bits 2 and up
   to the tier, and S3 and S4 set it (`DRAW_ABI:189-190`). The page uses its own refusal for S5a (section 3.3).
5. **A molecule's centre of mass, for task #7.** `SPEC_S5:262` puts it `0.0654` Å above the oxygen. TIP3P's geometry
   (`OH = 0.9572`, `HOH_DEG = 104.52`, the masses of `SPEC_S5:81`) gives `0.065563` Å (`units.mjs`). wall5's gate
   reads the kernel's own centre of mass (`SPEC_S5:264`), so no gate moves; the page draws the kernel's value.

### 12.3 Open questions for the lead

1. **The title:** `From the walk to water, on the kernel`, or ruling 7's `The water cube, on the kernel`.
2. **`m_close()`:** S5a's builder adds it (section 5.2) as one amendment with its gate and plant, on the lead's word.
3. **S5a's module:** `kernel_s5.wasm` stands on the builder's draft Amendment 2, item 1, which also says the later
   join to `kernel.wasm` moves no S5 base. The page takes the name and the pin when that amendment is committed; W-16
   checks every address against the committed contract.
4. **The ledger's 256 rows:** a drain export (the host copies the rows, then `m_ledger_reset()` zeroes the count), or
   stop and start again as designed here.
5. **`kernel.js` and `kernel.rs`:** a `flagsMask` in the layout, against `DRAW_ABI:19`. `kernel.js` is locked by ruling
   4.
6. **The reader pin** (12.2, item 3): the port workflow moves it to `f0658d0d…` now, and to the engine's pin line when
   task #9 ships.
7. **F8 against the correction** (12.2, item 1).
8. **`TIERS.md:75`'s 0.31 against 0.622** (12.2, item 2).
9. **Ownership:** `cube.mjs` and `smoke.mjs` belong to the port workflow (#3). Who adds W-15 to W-25 and the walk's
   deltas?
10. **The viscosity stake (#8): closed.** S5A-SHEAR-1 (draft 1, commit `d7727bf5`) takes the equilibrium form on S5a's
    walk with the bath off: "No amendment of S5a is owed" (`WO/S5A_SHEAR1_STAKE.md:56`). Row 3 of section 7 names it.
    What stays with the lead is its campaign number ("The number is the research lead's to give", `:7`).
11. **The atom's bound state from the walk** has no campaign. The triple-cell explorer's brief names it: "the chain walk
    to atom is owed at the electron's mass and term, the low-energy coupling and the bound state"
    (`RX/triple-cell/REPORT.md:101`, where the clause ends "(BRIEF, facts of record)"). It is the explorer's, and it is
    not on the page (section 2.7, `Owed`).
12. **S2 to S4:** draw them from S5a's module, which carries them (section 3.2)?
13. **Phones:** 68,026,368 bytes of WebAssembly memory with both modules. Release the walk's module while water shows?
14. **`fluid3d.js`:** it has no importer after this page; its removal is the lead's (ruling 4).
15. **The default window centre:** `(0, 0, cz)` against framed5's `(side/2, side/2, cz)` (section 3.3).

### 12.4 The word "tier" on this page, against the record's uses (F7)

| the record's use | source | on this page |
|---|---|---|
| the paper's reader tier `j`: a frame of `3^j` frames, cells `3^j` wide | `one_walk.tex:881-885, 891`; `RIPPLES1_STAKE.md:47-48` | "reader tier", the walk only |
| the register's `tier`, closed and carried | `standard/HOLON-DECL.md:173, 185` | "the register certifies one tier" (`#howfar`); the fluid element's row |
| `TIERS.md`'s six rows | `TIERS.md:71-76, 94` | "rows of the record's tower" |
| the kernel's rungs S0 to S8; the ledger's `tier` column = the S-index | `SCAFFOLD:227-235`; `SPEC.md:62, 126` | "rung"; "the ledger's tier column" (`#howfar` only) |
| the kernel's named tiers, COPIES and READER | `REG/ladder.one_cell.json:5`; `SPEC_READER:1` | the file name only |
| Lean's eight-tier `stack` | `lean/CIRISHolon/Tier.lean:40`; `Tiers.lean:4-11` | not on the page |
| the observatory's T0 to T6 | `WO/OBSERVATORY_BRIEF.md:44-54` | not on the page; section 11's sources |
| the first frame's "tier j closes at frame j" | `REG/ladder.the_first_frame.json:5, 33` | not on the page |
| the sandbox's eight scales, Gauge to Cosmic | `engine/crates/holon-sandbox/src/tier.rs:80-88` | not on the page |
| the situation language's `tier` standing; `tier_above` | `standard/HSL-DRAFT.md:382-387, 414` | not on the page |
| the mesh's single tier, one grain floor | `engine/MESH_DESIGN.md:61-67` | not on the page |
| the old cube page's render layers, "TIER 1+2" and "TIER 3" | `docs/water-cube/index.html:614, 688` | removed with the page |

---

## Not applied

None. All 17 items of `cube-on-s5_check.txt` hold against the worktree at `d7727bf5` and are applied above; where the words differ from the check's, "Changes after the check" says why.
