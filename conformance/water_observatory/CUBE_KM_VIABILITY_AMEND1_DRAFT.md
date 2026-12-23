# DRAFT. Amendment 1 to the 1 km answer: the count is the mesh's, not the cells'

*A draft for the research lead, 2026-12-22. Nothing in `CUBE_KM_VIABILITY.md` is changed by this file;
on the lead's word its first paragraph is replaced by the one below and this text is appended to it.*

**The lead's objection (2026-12-22):** "With this result and acuity mesh, it should be" viable. It
stands against three of the answer's four senses. Senses (a) and (c), and the cost in (b), count the
scene at full acuity everywhere: 3.1 × 10⁷⁵ cells on a face, 3.34 × 10³⁷ molecules in the cube, a
tier-73 frame stepped hop by hop. `OBJECT.md` item 16 and `SCAFFOLD.md` §0 say no reader does that: a
holon is simulated as finely as its reader's frame resolves and no finer. The answer priced a scene
that the rule forbids.

**The paragraph proposed for the head of the answer.**

> **Not viable cell by cell; viable on the acuity mesh once four runs are read, and none of the four
> is read.** On a mesh that refines by three toward the reader's focus, 1 km of water above the
> kernel's fluid element is 26 levels, not 3.34 × 10³⁷ molecules. S5a certifies the first of those
> levels in the kernel, with its hand-over gated at the fence. The kernel holds every member of a
> coarse element in memory and moves it every step, so its coarse element is a level of pair work and
> not a level of the mesh. What is owed: a composite carried without its members; an element of
> elements; the coarse law's price at each level; and a coarse composite stepped once in its own
> frame. The water is the declared TIP3P model, with no checked relation from the walk, and the page
> draws nothing at 1 km: both stand as written.

## What S5a certifies (branch (g), `engine/kernel/S5_RESULTS.md`)

- 144 rigid molecules stepped in the kernel bit for bit with the Rust referee, the banked slab
  regenerated from a declared start over 19,000 steps.
- One coarsening level: the molecules of a cell of edge 6.2103 Å handed up whole as a fluid element,
  one velocity on the centre of mass, every site's relative velocity banked.
- The hand-over closes at the fence: `|q1 + q2|` = 5.57 × 10⁻¹⁴ kJ/mol against a bound of
  1.47 × 10⁻¹¹ (M6), on a two-molecule element. A composite cut by the frame's face stays whole and
  fine, and the refusal is counted.
- 35 of 35 planted faults caught.

It does not certify the coarse law's accuracy at any horizon. `SCAFFOLD.md` §15.4 says so, and
S5b's M5b is the read.

## The mesh's count (arithmetic on a declared shape; nothing here is a read)

- **Levels.** From the element's edge to 1 km is 25.58 coarsenings by three
  (`KM/km.out:250-251`): 26 levels.
- **Composites.** Declare the shape: at every level the 3 × 3 × 3 block around the focus, its centre
  refined into the level below. That is 27 elements at the finest level and 26 composites at each of
  the 26 levels above: 703 composites, of which the 27 finest hold 216 molecules at 8 an element.
- **Steps.** With a tier-`j` frame of 3^j frames (`papers/one_walk/one_walk.tex:881-882`), a level-`j`
  composite steps once in 3^j finest steps. The 26 composites of each level above the finest sum to
  26·(1/3 + 1/9 + …) = 13 composite steps a finest step, beside the finest block's own.
- **Against the answer's count.** 703 composites against 3.34 × 10³⁷ molecules; one simulated second
  is still 4 × 10¹⁴ finest steps at 2.5 fs, which is 8,300 years at the kernel's step of 0.654 ms
  (`engine/kernel/s5_runs/gate5_run4.log`). The mesh removes the count in space. It does not shorten
  the finest clock: a reader who holds the molecular level open pays the molecular step.

## What is owed, in the order each needs the one before

1. **A composite carried without its members (Fold III, `OBJECT.md`: the only priced object is one
   composite in its own grain).** Today a coarse element's molecules keep their 448 bytes each and
   are moved and constrained every step (`SPEC_S5.md` §3, step 3; `CUBE_KM_VIABILITY.md`, "Coarsening
   saves pair work, not memory"). A mesh level holds totals alone: mass, momentum, centre, count,
   banked energy. Handing down then creates members, and the bank becomes a distribution and not a
   list of velocities, so the closure certificate is a statistic with a stated floor and not a ledger
   row equal to the bit. This is the item the 1 km question turns on, and it has no stake.
2. **An element of elements.** `SCAFFOLD.md` §15.3's largest composite is the fluid element. The draft
   stake is `engine/kernel/S5_LEVEL2_STAKE_DRAFT.md`. The 144-molecule slab holds 3 × 3 cells across,
   so a parent of 3 × 3 cells is the periodic box itself; the stake needs a scene of 1,296 molecules.
3. **The coarse law's price at each level.** The register's one read is 0.039 ± 0.0073 for a fluid
   element (`tiers.fluid_element.json:219-220`). S5b's M5b reads the element law's horizon; the draft
   stake reads the same quantity one level up. The rule by which a price compounds over 26 levels is
   on no page of the record, and two levels give its first measured ratio.
4. **A coarse composite stepped once in its own frame**, and on the walk's side the encounter's
   closure, which reads 0.2207 a tier frame today (`SPEC_READER.md:409`).

## What does not change

- The kernel's water is TIP3P, a declared fitted model; 0 checked relations run from the walk to
  water (`KM/km.out:337-345`).
- The long-wave viscosity has no read on this model; S5A-SHEAR-1 is its stake.
- The ported page draws nothing at 1 km. ρgh = 9.79 MPa stays the one LIVE figure there.
- Senses (a), (b) and (c) stand as counts at full acuity. They are true and they are not the
  mesh's cost.
