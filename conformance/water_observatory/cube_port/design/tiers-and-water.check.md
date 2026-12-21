STANDS-WITH-FIXES

# Check of `tiers-and-water.md`

I checked this on 2026-12-21 against the worktree
`/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel` at `b523fe77`, the commit the answer
reads. I only read it. Lines of the answer are written `A:<line>`. Paths use the answer's prefixes: `WO/` for
`conformance/water_observatory/`, `RX/` for `conformance/unify/reader_explore/`, `REG/` for `standard/registry/`. I
recomputed every derived number with
`/tmp/claude-0/s/139123152730/scratchpad/work/tiers/check1/arith.mjs`. I dumped the ladder and the tiers graph with
`.../check1/ladder.mjs`. Both ran under `nice -n 19`.

The check found 16 faults, listed most severe first. After them come the three checks the task names, what holds, and
one note on the live worktree.

## Faults

### F1. §1.1 (A:21-23) and §3.6 item 3 (A:206-207): a count of rows presented as the register's count of closed views

The words at fault:
- "By the record's own definition, 'A tier is a Closed view of the tier below that its consumer carries' (`OBJECT.md:29`), the water molecule is three tiers above the fold below the atom".
- "The register counts closed views carried, and from the fold to the molecule there are three."

What the files say:
- The nucleus row is `input` (`REG/tiers.nucleus.json:7`). `input` means "taken from outside the ladder" (`standard/HOLON-DECL.md:176`).
  - The row itself says "inputs, not derived from the tier below" (`REG/tiers.nucleus.json:5`) and "Nothing here is derived from the fold below it." (`:40`).
  - It sits below the fold by `context` (`:17-18`).
- Chemistry is `recorded` (`REG/tiers.chemistry.json:7`). It sits below the nucleus by `context` (`:16-17`).
- `context` means "nothing here is derived from the one below". `function` means "this holon's reading is a function of the one below" (`standard/HOLON-DECL.md:215, 212`).
- Only two links are `function`: molecule over chemistry (`REG/tiers.molecule.json:16-17`) and fluid element over molecule (`REG/tiers.fluid_element.json:17-18`).
- HOLON-DECL.md:190-192: "`TIERS.md` calls six rows tiers and three rows closed sectors. ONE row has both halves on record in a form this format can check and is declared a `tier` (the fluid element)". A tier is closed AND carried, "both are measured" (`:185`).
- TIERS.md's own nucleus row reads "all declared inputs | none | none | none | DECLARED" (`TIERS.md:72`).

"Three" is therefore TIERS.md's count of table rows (fold, nucleus, atom, molecule; `TIERS.md:71-74, 94`). It is not a count of closed views carried. By the register's relations nothing derived reaches the molecule from the fold. The chain is:
- the nucleus, by `context`;
- chemistry, by `context`;
- the molecule, by `function`;
- the fluid element, the one `tier`, by `function`.

The answer's own §2 table (A:72-76) gives these relations correctly. §1.1 and §3.6 contradict it.

Fix: write "In TIERS.md's table the molecule is the third row above the fold (`TIERS.md:71-74`). In the register the nucleus is an `input`, and the fold, the nucleus and chemistry are joined by `context`. The molecule is a `function` of chemistry. The register's one `tier`, the fluid element, is a `function` of the molecule (`standard/HOLON-DECL.md:190-192, 212-215`). No count of closed views carried gives three." Restate §3.6 item 3 the same way.

### F2. §1.1 (A:24-25): "no record counts water from the walk"

What the files say: the kernel counts from the walk.
- Each ledger row carries `tier` (`engine/kernel/SPEC.md:62`).
- S0, "the walk, one axis" (`engine/SCAFFOLD.md:227`), posts `tier = 0` (`engine/kernel/SPEC.md:126`).
- "S1 adds a second tier" (`engine/kernel/SPEC_S1.md:3`). "S2 adds a third tier" (`engine/kernel/SPEC_S2.md:3-4`).
- S3 posts "tier 3" (`engine/kernel/SPEC_S3.md:48`). That is the nucleus, DECLARED (`engine/SCAFFOLD.md:230`).
- S4 "takes tier-4 rows" (`engine/kernel/SPEC_S4.md:55`) and posts "tier 4" (`:133`).
- S5 is "molecule, fluid element" (`engine/SCAFFOLD.md:232`). "The shared ledger takes tier-5 rows" (`engine/kernel/SPEC_S5.md:76`), and S5 posts "tier 5" (`:115`).

The answer's own §2 counts water from the walk twice: "S5 five rungs up, the sixth" from S0 (A:98), and "`ladder.water` 14 rungs up" from the walk's rung (A:100). The §2 closing line (A:104-105) is right only because there "it" means "three tiers up".

Regime: the kernel's count is a count of staked rungs, not a derivation. S3's table is DECLARED. S5's law is "DECLARED law, derived coarse law" (`engine/SCAFFOLD.md:504`). S5 is staked and not built.

Fix: write "Counted from the walk on the kernel's own ledger (tier 0 = S0), water is tier 5 (`engine/kernel/SPEC_S5.md:76, 115`) and tier 3 is the nucleus (`engine/kernel/SPEC_S3.md:48`). On the drawn ladder water is 14 rungs up, with no `function` link. No record counts three from the walk, and no record derives water from it."

### F3. §1.4 (A:44) and §5.1 (A:360-361): the derived model called fitted

The words at fault: "Water's viscosity is in the record only on a fitted model of water", and "read on a fitted model by the engine".

What the files say:
- The register: "Two readings on two carriers of the same derived model of water (not water)" (`REG/tiers.fluid_element.json:147`).
- The carrier is "a minimal-basis liquid at imposed density" (`WO/RESPONSE1_PREREG.md:78`; `WO/FLUID_ELEMENT_RESPONSE.md:141`).
- The force law of the tier below is "derived, not fitted" (`TIERS.md:73`).
- The only water model the record calls fitted is TIP3P: "TIP3P is a fitted model, Jorgensen et al. 1983" (`engine/SCAFFOLD.md:504`; also `:577` and `engine/kernel/SPEC_S5.md:230`). The record holds no TIP3P viscosity (grep).
- In RESPONSE-1's records "fitted" names the curve fit to the density mode (`WO/RESPONSE1_AMENDMENT_1.md:71`; `WO/RESPONSE1_AMENDMENT_3.md:1`), not the model.

Fix: write "only on the engine's derived model of water (not water), a minimal-basis liquid at imposed density (`REG/tiers.fluid_element.json:147`; `WO/RESPONSE1_PREREG.md:78`)".

### F4. §1.5 (A:54-55), §6 A.9 (A:416-419), §7 item 5 (A:470-471): a run the kernel cannot make as it stands

The words at fault:
- "the viscosity is then a run owed, RESPONSE-1's driven transverse read made on S5's recorded walks, as RESPONSE-1's staggered chart is 'a reader of recorded walks and not a kernel step' (`:575`)".
- "`η` on the kernel's carrier: RESPONSE-1's driven transverse read of S5's recorded walks ... Owed; campaign 27".
- "its viscosity is RESPONSE-1's driven read of its recorded walks".

What the files say:
- **S5 has no code.** `engine/kernel/src/99_water5.wat` appears in no commit (git log). The contract's 489-page layout was not carried onto main's 500-page kernel (merge `b6bc48ad`).
- **S5's staked scripts do not drive.** The scripts are slab5(0), slab5(1), framed5, wall5, wall5b, rows5, fence5 and alloc5 (`engine/kernel/SPEC_S5.md:252-268, 292`). None of them applies a drive.
  - S5's "Kick" is the leapfrog's velocity step (`:125`).
  - slab5(0) is "the record's NVE test": 2,500 steps with the bath off (`:252`).
  - The default runs hold a Berendsen bath at 300 K and 0.5 ps (`:161, 211`).
- **RESPONSE-1 reads driven cycles.** "The kick is a pure velocity increment on the rigid bodies' momenta" (`WO/RESPONSE1_PREREG.md:45`). "Cycles: kick, `3.14` ps of NVE ..., kick again with the sign flipped" (`:51-54`). The instrument is `replace0 scout --kick` (`:6`). A walk recorded without a kick holds no driven read.
- **The quote is about something else.** `engine/SCAFFOLD.md:575`, item (3), is about the staggered chart, R1's face-momentum closure defect `D` ("`0.180` at 200 m/s on the face chart against `0.622` on the cell chart"). It is not about R3's `η`.
- **Campaign 27 is on another carrier.** Its deliverable is "each as its own stake on the observatory's carrier" (`CAMPAIGNS.md:1681`). The answer uses these very words to rule out the walker kernel (§9.2 item 1, A:541-543). S5's TIP3P is not the observatory's carrier either.
- **A.9 compares two models without saying so.**
  - S5 is TIP3P with a 300 K bath in a slab "periodic across, walled above and below", cut at 6 Å with no Ewald sum (`engine/kernel/SPEC_S5.md:5`; `engine/SCAFFOLD.md:498, 577`).
  - The reads it falls "between", at `k = 0.40` and `0.27` Å⁻¹, are on the observatory's derived model: 128 flexible, 128 rigid and 432 rigid waters (`WO/VIEW_SEARCH_RESULTS.md:35-37`).
  - The answer's `0.337` Å⁻¹ = 2π / 18.631 Å checks (`0.337244`).
- **Declarations are not marked.** §6 A.6 (A:407-408) gives the 3 × 3 × 4 partition and the three-close dwell without saying they are "this stake's declarations" (`engine/SCAFFOLD.md:577`).

Fix:
- Name what S5 would need: an amendment that adds a drive (a velocity increment between `m_advance` calls) with its gate. Or name the run S5 can make as staked: VIEW-SEARCH-1's equilibrium form `η = ρ Γ_s / k²` on slab5(0)'s NVE walk, at `k = 2π / 18.631` Å along x or y.
- Say that either run reads TIP3P, a declared, fitted model, not the observatory's derived model.
- Drop "campaign 27" from A.9, or say that campaign 27's carrier is the observatory's.
- Mark the partition, the dwell and the 8 steps a frame as declarations (`engine/SCAFFOLD.md:577`).
- Cite `:575` only for the staggered chart.

### F5. §3.3 (A:147-149) and the §8 preamble (A:492-494): a closed view called a tier in the register's sense

The words at fault: "That is a tier in the register's sense whose law is the paper's walk again", and "On the walk the two senses of tier name one object".

What the files say:
- A `tier` owes "a closure certificate, and a `price` that reads carried for the consumer named in `carried_by`" (`standard/HOLON-DECL.md:173`). Both are measured (`:185`).
- The tier-reader report shows the closure half only. "The discarded norm is a bound, not the price" (`RX/tier-reader/REPORT.md:13`). The price "takes both tiers run side by side to read it" (`:187`).
- The world model's draft declares "the walk's wider tier ... a `rung` with a closure certificate until that price is measured (run owed, F.3 O8)" (`world-model.md:1050`; O8 at `:1185`).
- The answer says the same itself eight lines later (A:155-156).

Fix: write "a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8)".

### F6. §1.2 (A:33-34) and §8 item 1 (A:497-500): the free walk's law given for the walk

The words at fault: "so the walk's reader tiers repeat one law", and "On the walk the procedure and the law both repeat ... and equal price per tier is forced".

What the files say:
- "the coarse reader's walk is the same walk at three times the cell" (`RX/tier-reader/REPORT.md:12`) is measured on the free walk. "'Free' means ... the encounter is the identity" (`:7`).
- With the kernel's encounter: "The fd_* encounter does not scale with the tier as it stands" (`:16`). "what law a coarse tier's pulse obeys is campaign work, not this contract" (`engine/kernel/SPEC_READER.md:400` at `b523fe77`).
- The price: "`eps_j -> eps_infinity + O(3^-j)` for any massless walk ... every tier pays the same closure price in the limit" (`conformance/omega/RIPPLES1_STAKE.md:275-276`).

Fix: write "On the free walk (theta 0, the page's walk, `world-model.md:1135`) ...; in the limit, for any massless walk, equal price per tier is forced".

### F7. §3.5, §3.7 and the §2 table of water's place (A:93-102, 167-176, 213): uses of "tier" left out

The answer lists:
- the paper;
- the register;
- the kernel's rungs;
- the Lean stack;
- TIERS.md's six;
- the observatory's T0 to T6;
- the first frame's clock;
- the mesh's grain floor.

It leaves out these:
- **The cube page.** The page being ported counts tiers from the top down. "TIER 1+2: 64³ GPU 3D NAVIER-STOKES + VOLUMETRIC RAYMARCHED 1 km³ CUBE!" (`docs/water-cube/index.html:614`). "TIER 3: LIVE 3D mW H₂O MOLECULES" (`:688`). On that page water's molecules are tier 3, a render layer.
- **The kernel ledger's `tier` field.** It equals the S-index (`engine/kernel/SPEC.md:62, 126`).
- **The kernel's named tiers.** "the kernel's tier COPIES" (`REG/ladder.one_cell.json:5`). "The kernel, tier READER" (`engine/kernel/SPEC_READER.md:1`).
- **The sandbox's eight tiers.** Gauge, Crystal, Grain, Sandbox, Landscape, Planet, Galactic, Cosmic (`engine/crates/holon-sandbox/src/tier.rs:80-88`; registered at `standard/HOLON-DECL.md:435-436`). None of them is water.
  - This is the only eight-tier list the register declares.
  - The answer pairs Tier.lean:40's "eight-tier ladder" only with TIERS.md's six. Tiers.lean:4-11 says that ladder is the stacking theorem "the engine uses ... seven times".
- **The situation language.** `tier` is one of its seven standing words, with one debt added (`standard/HSL-DRAFT.md:382-387`). `tier_above` is a reader kind (`:414`), the consumer that carries what is handed up.
- **A third use in the paper.** `papers/one_walk/one_walk.tex:1972` ("tier by tier", KBENCH1). The paper uses the word in prose at three places, not the "two places" of A:111.

Fix: add these rows to §3.5 and §3.7. Add the cube page's "TIER 3" row and the kernel ledger's tier 5 to the table of water's place.

### F8. §5.1, "Every number in the record" (A:329-354): two omissions and a superseded number

- **Omitted: the cube page's fluid viscosity.** `float visc = 0.015 + 0.42 * intactIce;` is blended as `uNew = mix(uNew, uLap, clamp(visc, 0.0, 0.55));` (`docs/holon-draw/fluid3d.js:272-273`). It is a per-step Laplacian weight with no unit, and it is the number the port replaces.
- **Omitted: VIEW-SEARCH-1's 128-water sound.** "`~500` fs → `~2.0` ps → `~780` m/s (one seed crosses within 500 fs)" (`WO/VIEW_SEARCH_RESULTS.md:35`).
- **Listed without the record's ruling: "~1470 m/s" (A:344).** The record says: "The model's sound speed is about twice water's ... VIEW-SEARCH-1's equilibrium '1,470 m/s' came from a first zero crossing at 100 fs lag resolution and is superseded" (`WO/RESPONSE1_RESULTS.md:121-124`).

Fix: add the two rows with their regimes. Mark 1,470 "superseded" (`WO/RESPONSE1_RESULTS.md:123-124`), and add "about twice water's" (`:121`).

### F9. §9.2 item 2 (A:544): a unit the stake does not state

The words at fault: "It reads `ν = R(y1) / (T k²)` in half-cell² per beat".

What the file says:
- The mode is read "on the class grid, `k = 0` (mode q0) and `k = (0, 2 pi / S, 0)` (mode y1)" (`conformance/unify/TAGGED_RETURN1_STAKE.md:65`).
- The box is "of side L half-cells (class side S = L/2 ...)" (`:61`), so class sites are 2 half-cells apart.
- VISCOUS reads `ν` "at `k = 2 pi / S`" (`:102`). The stake states no unit.
- With `k` taken per class site, `ν` comes out in class sites² per beat, four times the answer's unit.

Fix: write "in class sites² per beat (`k = 2π/S` on the class grid, `:61, 65, 102`)", or drop the unit.

### F10. §1.4 (A:47-48): one row's words given to two rows

The words at fault: "which `TIERS.md` enters at the fluid-element and continuum rows as 'MEASURED once ... the cube's dynamics FENCED' (`TIERS.md:75-76`)".

What the file says: those are the continuum row's words (`TIERS.md:76`). The fluid element row reads "IN THE ENGINE (...); driven shear rent `η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read" (`:75`). §5.1 (A:358-360) gets this right.

Fix: quote each row in its own words, as §5.1 does.

### F11. §1.1 (A:27), §2 (A:70) and §3.1 (A:111): the paper's cell width cited to the wrong lines

The words at fault: "a reader `3^j` cells wide and `3^j` frames long (`papers/one_walk/one_walk.tex:881-882`)", and "The paper uses the word at two places".

What the files say:
- one_walk.tex:881-882 gives only the frame: "a frame of tier $j$ is $3^j$ frames".
- The width comes from part (e): "A scale of $3^s$ cells fits it exactly when $s \le 1$" (`:884-885`), and "tier one, the three-cell step" (`:891`).
- RIPPLES-1 gives both: "run `3^j` frames over blocks `3^j` cells wide" (`conformance/omega/RIPPLES1_STAKE.md:47-48`).
- The word "tier" is also at `:1972`, and in Lean names at `:867` and `:1746`.

Fix: cite `:881-885, 891` and RIPPLES1_STAKE.md:47-48 for the width and the frame. Say "three places" for the prose uses.

### F12. §3.6 item 1 (A:199), §7 item 2 (A:462), §8 item 3 (A:505): 61.17 should be 61.16

The value is `log_3` of 9.12 fs counted in frames of `5.984677e-44 s` (`conformance/omega/FRAME_SUMMARY.txt:28`; period from `WO/CENSUS_PREREG.md:111-113`). It comes to `61.1646`, so 61.16, not 61.17. "shown 61.2" stands.

Every other tier number in §3.6 reproduces:
- by time: `59.9866`, `61.9195`, `64.8710`, `65.2751`, `65.4403`;
- by length: `51.8255`, `52.0315` and `52.4005`, `53.6061`, `52.8954`, `51.7133` and `52.7140`;
- sound against one cell a frame: `11.1116`.

Fix: write 61.16 at all three places, including the calc row proposed for cube-port.md.

### F13. §1.3 (A:38-39) and §4.2 (A:251-253): ACUITY-B's regime is short

The numbers are:
- `0.0176` bohr (`WO/ACUITY_B_RESULTS.md:22`);
- `3,153,920 of 4,128,768 = 76.4%` (`:24`);
- 56 transitions (`:25`).

They come from a hydrogen-atom scene whose T_full is `6,086` K at 10 bohr (`:41`). At 6 and 3 bohr "the lattice's stored potential releases into a hot, dense gas" (`:45`). "The temperatures are a property of these scenes" (`:52`). The answer gives the atoms, the spacing and the steps, but not the temperature.

Fix: add "T_full 6,086 K, hydrogen atoms, not water" beside the numbers.

### F14. Citation lines and one wrong pairing

- **FHP-I `ν = 0.528` and `D = 4.88` (A:349).** These are at `conformance/mesh/FLUID0_RESULTS.md:47`: gate G0, "`ν(k=1)/ν(k=2)` 0.528/0.539 ... `D` 4.88/5.13", on the probe, one chirality. They are not at `:15-22, 55-56`. "L = 256, two seeds" (A:311, 349) is at `:34-35`.
- **`E₀/kT_lat = 0.2112` (A:350).** This is at `conformance/mesh/FLUID1_RESULTS.md:25`, not `:79, 86`.
- **`Γ_s = 3.18 × 10¹²` /s (A:338).** This is at `WO/RESPONSE1_RESULTS.md:67`. Line `:107` is about the off-diagonal stress of a 432-molecule configuration, not Γ_s.
- **S0 row (A:68).** ladder.one_cell's `rung` standing is at `:7`; the answer cites `:10`, which is `unit_log10_m`. That rung also draws "the walk in its own three directions on the kernel's tier COPIES (kernel_copies.wasm), the base kernel's 3D walk" (`REG/ladder.one_cell.json:5`). That is not S0's "walk, one axis" (`engine/SCAFFOLD.md:227`).

Fix: correct the line numbers. Pair ladder.one_cell with tier COPIES, not with S0.

### F15. §5.2 (A:383): box sizes are uncited and wrong

The words at fault: "on boxes of 8 to 24 half-cell sites a side".

What the files say:
- shear-exact runs from L = 4 (`RX/shear-exact/REPORT.md:13, 34, 57`) to L = 24 (`:158`).
- collective-kubo runs "L = 3 to 12" (`RX/collective-kubo/REPORT.md:13`).
- kinetic runs from L = 3 (`RX/kinetic/REPORT.md:21`) to L = 24 (`:7`).
- The answer's own §5.1 says "L = 3 to 12" (A:353).

Fix: write "boxes of 3 to 24 sites a side, as each report states".

### F16. §1.5 (A:57) and §6 B.13 and B.14 (A:433-435): campaign attributions

- **The electron's campaigns.** The answer writes "the electron (campaigns 131, 44)" and "The electron's mass and term. Owed; campaigns 131 and 44 (`cube-port.md:179`)". Its only source is the scratch page. The record says:
  - Campaign 131: "What breaks rank one. The two light families get their masses from whatever breaks rank one inside the frame" (`CAMPAIGNS.md:567-568`). It does not name the electron.
  - Campaign 44: "LORENTZ2: the term that sets `kappa = 0` ... the electron and the photon one limiting speed" (`CAMPAIGNS.md:975-976`).
  - CLAUDE.md:126: "the electron's term (44)".
  - A grep of CAMPAIGNS.md, STEELMAN.md and CLAUDE.md found no line that puts the electron's mass under 131.
- **B.13, "Owed; A11, campaign 44".** This rests only on `RX/kinetic/REPORT.md:138` ("a finite-density stationary state is owed on the record (A11, campaign 44)"). A11, the stationary reference state, names no campaign (`GANTT.md:137`). Campaign 44's text names no stationary state (`CAMPAIGNS.md:975-982`).

Fix: cite `CAMPAIGNS.md:567`, `:975` and `CLAUDE.md:126`. Give 131 in its own words, "the light families' masses". Mark "campaign 44" for A11 as the kinetic explorer's attribution.

## The three checks the task names

### 1. The count to water by the register's own relations

| row | standing | below it, by | file:line |
|---|---|---|---|
| `tiers.fold` | `recorded` | nothing | `REG/tiers.fold.json:7` |
| `tiers.nucleus` | `input`, "taken from outside the ladder" | the fold, `context` | `REG/tiers.nucleus.json:7, 17-18`; `standard/HOLON-DECL.md:176` |
| `tiers.chemistry` | `recorded` | the nucleus, `context` | `REG/tiers.chemistry.json:7, 16-17` |
| `tiers.molecule` | `recorded` | chemistry, `function` | `REG/tiers.molecule.json:7, 16-17` |
| `tiers.fluid_element` | `tier`, the only one | the molecule, `function` | `REG/tiers.fluid_element.json:7, 17-18` |
| `tiers.continuum` | `recorded` | the fluid element, `context` | `REG/tiers.continuum.json:7, 16-17` |

Under the register's relations, what the molecule inherits comes from chemistry (one `function` link), and the fluid element, the one certified tier, inherits from the molecule. Nothing is inherited across the fold→nucleus and nucleus→chemistry links. On the drawn ladder, `ladder.water` is 14 rungs above `ladder.one_cell`, and every link between them is `context`, `shared_edge` or `theory_change`; none is `function` (ladder.mjs over `REG/ladder.*.json`).

Water's place, counted by each record:
- TIERS.md's rows from the fold: molecule 3, fluid element 4, continuum 5 (`TIERS.md:71-76`).
- The register: no count of closed views gives three (above).
- The kernel's ledger from the walk at tier 0: nucleus 3, atom 4, water 5 (`engine/kernel/SPEC.md:126`; `engine/kernel/SPEC_S3.md:48`; `engine/kernel/SPEC_S4.md:133`; `engine/kernel/SPEC_S5.md:76, 115`).
- The kernel counted from S2: S5 is three rungs up (`engine/SCAFFOLD.md:229-232`).
- The observatory from T0: "nuclear classical dynamics on T2" is T3 (`WO/OBSERVATORY_BRIEF.md:44-54`).
- The workbench's bands: molecular is 3 above the fold (`WO/WORKBENCH_FSD.md:644-653`).
- The cube page, counted from the top: "TIER 3: LIVE 3D mW H₂O MOLECULES" (`docs/water-cube/index.html:688`).
- `engine/FSD_WORLD_MODEL.md:98-112` counts from "the fold, vacuum" and puts the molecule three rungs up. The answer does not cite it; it agrees with the answer.
- The paper's reader tier: the O-H bond is `51.83` by length, and water's times are `59.99` to `65.44` by time.

"Three" holds from the fold (TIERS.md's rows), from S2, from T0, in the workbench's bands, and as the cube page's layer label. It does not hold by the register's relations, and it does not hold counted from the walk.

### 2. The definition of a tier in each record that uses the word

| record | a tier is | file:line |
|---|---|---|
| OBJECT.md; TIERS.md §0 | "a Closed view of the tier below that its consumer carries"; closed and carried are both measured | `OBJECT.md:29`; `TIERS.md:26-30` |
| HOLON-DECL.md | the `tier` standing: "a closed view that a consumer carries", owing "a closure certificate, and a `price`" | `standard/HOLON-DECL.md:173, 185` |
| HSL-DRAFT.md | the same standing word, with one debt added; `tier_above` is a reader kind | `standard/HSL-DRAFT.md:382-387, 414` |
| Tier.lean | a view with a fine step, a coarse rate and the commuting square; `stack` requires `hi.step = lo.rate` | `lean/CIRISHolon/Tier.lean:13-21, 38-40` |
| Tiers.lean | an "eight-tier ladder"; the stacking theorem, which "the engine uses ... seven times" | `lean/CIRISHolon/Tiers.lean:4-11` |
| one_walk.tex, Ruling 2.37 (d) | "a frame of tier $j$ is $3^j$ frames" | `papers/one_walk/one_walk.tex:881` |
| RipplesWrite.lean | "tier `j` runs frames of `3^j` frames" | `lean/CIRISHolon/RipplesWrite.lean:11-12` |
| RIPPLES-1 C6 | "Tier `j` blocks space by `b_j = 3^j` cells and runs `3^j` frames" | `conformance/omega/RIPPLES1_STAKE.md:268-269, 47-48` |
| ladder.the_first_frame | "tier j at frame j"; "tier j closes at frame j" | `REG/ladder.the_first_frame.json:5, 33` |
| kernel SPECs | a rung of the kernel; the ledger's `tier` is the S-index | `engine/kernel/SPEC.md:62, 126`; `SPEC_S1.md:3`; `SPEC_S2.md:3-4` |
| kernel named tiers | a built extension: "tier COPIES", "tier READER" | `REG/ladder.one_cell.json:5`; `engine/kernel/SPEC_READER.md:1` |
| SPEC_READER.md | "a width it reads at (its tier)" | `engine/kernel/SPEC_READER.md:7` |
| OBSERVATORY_BRIEF.md | T0 to T6, "each rung = one commuting square, certified" | `WO/OBSERVATORY_BRIEF.md:44-54` |
| WORKBENCH_FSD.md | a band of the tier selector | `WO/WORKBENCH_FSD.md:640-653` |
| holon-sandbox | one of eight scales, from Gauge to Cosmic | `engine/crates/holon-sandbox/src/tier.rs:80-88` |
| the cube page | a render layer: TIER 1+2 is the NS cube, TIER 3 the mW molecules | `docs/water-cube/index.html:614, 688` |
| MESH_DESIGN.md | "Single tier": one grain floor | `engine/MESH_DESIGN.md:61-67` |

Where two records use one word for different things:
- **The register's tier and TIERS.md's "six tiers".** The register's tier is closed and carried, and one row holds it. TIERS.md's six tiers are rows, one of them DECLARED. HOLON-DECL.md:190-192 says this itself.
- **The paper's tier `j` and the first frame's tier `j`.** In the paper, a frame of tier `j` is `3^j` frames. In the first frame's rung, tier `j` closes at frame `j` (`one_walk.tex:881`; `REG/ladder.the_first_frame.json:5, 33`).
- **"Tier 3" names four different things:**
  - in the kernel, the nucleus (`engine/kernel/SPEC_S3.md:48`);
  - in SPEC_READER, the walk read 27 cells wide (`engine/kernel/SPEC_READER.md:7`);
  - on the cube page, the mW molecules (`docs/water-cube/index.html:688`);
  - in the sandbox, "Sandbox" (`tier.rs:84`).
- **Lean's eight tiers and TIERS.md's six.** Lean's "eight-tier ladder" (`Tiers.lean:4`) and TIERS.md's "six tiers" (`TIERS.md:94`) are different lists.

### 3. Every viscosity number

I opened the line behind each row of §5.1. Number and regime match, except for these faults:
- F3: the regime word for the model;
- F8: two omissions and one superseded number;
- F14: wrong lines for FHP-I, 0.2112 and Γ_s.

Other checks:
- The answer's ratio `2.28` checks: `1.002e-3 / 4.4e-4 = 2.27727`. The first is water at 20 °C (`REG/ladder.drop.json:5`). The second is the model's driven read at `k = 0.27` Å⁻¹ (`WO/RESPONSE1_RESULTS.md:17`).
- The engine uses the same `1.002e-3` Pa s at 293.15 K for Stokes-Einstein (`engine/crates/ciris-sim-core/src/ambient.rs:243`).
- No TIP3P or mW viscosity read is anywhere in the record (grep).

## What holds

- **Arithmetic.** Every recomputed number matches except F12. The regime is the cell `1.794161e-35 m` and the frame `5.984677e-44 s` (`conformance/omega/FRAME_SUMMARY.txt:27-28`).
  - One cell a frame is `2.99792e8` m/s.
  - The bond's frame is `3.19221e-19` s, and `3^52` cells is `1.15922e-10` m.
  - The stretch is `1.52389e29` frames.
  - Other values: `52004.0`; `0.337244` Å⁻¹; `55.56` and `465.28`; 27 cells = `4.84423e-34` m.
- **The §2 table, row by row.**
  - `engine/SCAFFOLD.md:163-168, 179, 227-232, 252-258, 273, 322, 391, 498, 504`;
  - `engine/kernel/SPEC.md:123, 129-133`; `engine/kernel/S1R_RESULTS.md:8-14`;
  - `TIERS.md:71-76, 83, 94-96, 296, 300, 330, 374`;
  - every `tiers.*.json` standing and `below`;
  - `WO/CENSUS_RESULTS.md:19-29`; `WO/RESPONSE1_RESULTS.md:13`;
  - `REG/tiers.fluid_element.json:147, 185, 211-212, 219-220`.
- **Git.**
  - Commits `a148983e`, `4b735994` and `65e35171`.
  - The merge `b6bc48ad` says "all kept at main's 500-page layout; the branch's 489-page versions are origin/scaffold/s5:<path>".
  - No commit touches `engine/kernel/src/99_water5.wat`.
  - `refs/bank` holds 0 refs; `CAMPAIGNS.md:1833` checks.
- **Lean.** `Tier.lean:13-21, 38-40`; `Tiers.lean:4, 36-45`; `RipplesWrite.lean:11-12, 44-60`; `StraightLine.lean:356`; `ForcedThree.lean:60`.
- **The 52.** `cube-port.md:549, 575-576, 596-597, 635` check. The phrase "about 52 tiers up" is in neither `RX/triple-cell/REPORT.md` nor the scratch copy of the explorers' reports.
- **§4.**
  - `engine/SCAFFOLD.md:10-13, 82-84, 121-124, 129-135, 486, 498`; `OBJECT.md:112-113, 303`;
  - `WO/ACUITY_B_RESULTS.md:12-25, 31-32, 41-46, 90-96`;
  - `standard/HOLON-DECL.md:632-635, 693-694`; `standard/HSL-DRAFT.md:168-170, 417, 419-421, 430-433`; `TIERS.md:45-49`;
  - `engine/MESH_DESIGN.md:19-29, 61-67` (and `GrainFloor.lean` is indeed absent);
  - `conformance/mesh/LG_PREREG.md:22-24, 32-42, 133-139`; `LG_RESULTS.md:8-16`;
  - `FLUID0_RESULTS.md:15-22, 56, 76-77`; `FLUID1_RESULTS.md:18, 39, 78-79, 101-102`; `FLUID1_PREREG.md:148-150`;
  - `WO/WORKBENCH_FSD.md:518, 522-526, 640-653`; `WO/CENSUS_PREREG.md:111-113`; `WO/RUNG2_RESULTS_A2.md:117, 121-122`.
- **§4.4's difference holds at `b523fe77`.** Item 3 of `engine/kernel/SPEC_READER.md` (`:392`) does not match G-RD5 (`:343`), which runs `rd_sync()` then `rd_hop(15)`.
- **The §5.1 rows not named in the faults.**
  - `conformance/mesh/FLUID0_PREREG.md:103-106`; `FLUID0_RESULTS.md:56`; `REG/ladder.drop.json:5`;
  - `RX/kinetic/REPORT.md:9, 109, 111, 113, 115, 118`;
  - `WO/RESPONSE1_PREREG.md:79`; `WO/RESPONSE1_RESULTS.md:17, 35-38, 42, 67-70, 121-122, 151-153`;
  - `WO/VIEW_SEARCH_RESULTS.md:13, 35-37, 43`; `WO/TSCAN_HBOND_SEARCH_RESULTS.md:8-21`;
  - `WO/SEAM_NS0_PREREG_DRAFT.md:3, 115-116`; `WO/SEAM_NS0_REVIEW.md:1, 10, 83-85`;
  - `WO/RESPONSE1_AMENDMENT_6.md:40` (the 293 K target) and `:93-97`;
  - `CAMPAIGNS.md:1678-1681`;
  - `RX/shear-exact/REPORT.md:10-13`; `RX/collective-kubo/REPORT.md:12-14`;
  - `TAGGED_RETURN1_STAKE.md:96, 128` (`w = 0.4996` reproduces).
- **§6 B, §9.1 (at `b523fe77`), §9.2 items 1, 3 and 4, and §9.3.**
  - `conformance/unify/TAGGED_RETURN1_STAKE.md:1-3, 8, 13, 21-23, 51, 57, 71, 85, 96, 102, 128, 165`;
  - `conformance/unify/TRIPLE_CELL1_STAKE.md:1-3, 5, 11, 69-70, 88, 127`;
  - `RX/triple-cell/REPORT.md:92, 99, 101`;
  - `engine/kernel/SPEC_READER.md` (at `b523fe77`) `:3, 7, 13, 195-200, 341-343, 391-392, 399-403`;
  - the untracked `docs/holon-draw/kernel_reader_simd.wasm` (18,362 bytes);
  - no `kernel_reader_simd.wasm` and no `pins_reader_simd.sha256` in `engine/kernel/`.

## Note: the live worktree has moved on (not a fault)

The answer reads `b523fe77`. Since then `engine/kernel/SPEC_READER.md` has changed in the working tree. The change is uncommitted, with mtime 15:57 against the answer's 15:41.
- It now opens "FROZEN 2026-12-21 after one adversarial review (`SPEC_READER_REVIEW.md`: FIX-THEN-FREEZE; ...)" (live `:3`).
- `engine/kernel/SPEC_READER_REVIEW.md` is now present, untracked.
- Item 3 now cites "G-RD5, which syncs at all fifteen phases, and its pinned decimals: `d / r^3` at phase 0, `d / r^2` at phases 1 to 14" (live `:401`).
- G-RD5 now also runs readers that begin after hops 1 to 14 (live `:348`).

§9.1 item 2 was right at `b523fe77`, and the working file addresses it. "Before the freeze" is out of date. Line numbers in the live file differ from those at `b523fe77`, so re-read the file before acting on §9.1.
