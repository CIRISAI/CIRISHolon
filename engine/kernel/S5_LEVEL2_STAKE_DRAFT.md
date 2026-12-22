# DRAFT. A stake for the element of elements: the second coarsening level of S5

*A draft for the research lead, 2026-12-22. It is not a stake: nothing is frozen, no fragment, referee
or pin exists, and `SCAFFOLD.md` is not touched. Its name, its section number and its campaign row
are the lead's. Written as `SCAFFOLD.md` §15.4 and §15.5 are written, so that on the lead's word it
moves into §15 with its contract committed alone.*

**The question.** S5a hands molecules up as a fluid element at one level. The 1 km question
(`conformance/water_observatory/CUBE_KM_VIABILITY_AMEND1_DRAFT.md`) needs the same hand-over one level
up, and the first measured ratio of the coarse law's price at level 2 to its price at level 1.

**The three folds (`OBJECT.md`, "The fold below the atom"), each one clause of this stake.**
- *Fold I, the seam.* A parent is a closed record: it is handed up whole or not at all, and a parent
  cut by a face stays at level 1 with the refusal counted, as §15.3's rule reads for the element.
- *Fold II, the far field is free.* The molecules are neutral and the law is cut at 6 Å, so no pair
  is visited beyond `R_MOL`. Pairs are found through the cells the layer already keeps (`E = L/9` here,
  6.2103 Å, under `R_MOL` = 7.9144 Å: a cell's molecules meet only those of the 5 × 5 columns around
  it), in the order `i < j`, so the arithmetic of §3 is unchanged and the work is linear in `n`.
- *Fold III, its own grain.* A parent's state is its centre, its velocity and its children's
  velocities relative to it; a child element's state is unchanged from S5a. Nothing at level 2 names a
  site.

**Why the scene is not the slab.** The slab holds 3 × 3 cells across with periodic x and y. A parent
of 3 × 3 cells is the box, its own neighbour. The scene is the slab tiled 3 × 3: 1,296 molecules, side
55.892949 Å, 9 × 9 × 4 cells, and 9 parents of 3 × 3 × 4 cells, 144 molecules a parent. Tiled copies
are equal in exact arithmetic and the stake does not lean on their parting: each copy's velocities are
those of the banked record at a different declared step of its NVE run (the nine steps are declared
in the contract, not chosen after a run).

**What it adds to the kernel.** New regions above page 489 sized for 1,296 (no S5a base moves, no S5a
pin changes); the cell walk of Fold II; a parent table of 9 rows; `RELV2`, one relative velocity an
element; a second half-width `half2 = 3·half` for the frame, so that inside `half` molecules are fine,
between `half` and `half2` elements are coarse at level 1, and beyond `half2` parents are coarse at
level 2. Birth, as the element's: a parent is born when at least 2 of its cells hold a coarse element
that has lived 3 closes. The partition, the floor of 2, the dwell of 3 and `half2 = 3·half` are
DECLARED.

**The parent's law.** One velocity on the parent's centre of mass; each child element's velocity
relative to it banked in `RELV2`; the children's members keep their own banked relative velocities
from level 1. A coarse parent is kicked by the sum of its sites' forces over its mass, as
`$m_kick_elem` kicks an element. The hand-over posts `de`, and the pair energy of the pairs that stop
or resume, as dir-3 rows with the count as price.

**Gates** (S5a's and S5b's stay in force and are re-run unchanged):

| gate | HIT iff |
|---|---|
| L0 the referee | on the tiled scene the kernel equals `Mirror` by bits and `Mirror` equals `WaterMd::from_sites` of the same 1,296 molecules by bits, at every step of the scripts, positions, velocities, forces and energy |
| L1 the cell walk | the pairs the kernel visits at every force pass are exactly the pairs the all-pairs test takes, in the same order (the referee's shadow asserts 0 missing and 0 out of order at every pass) |
| L2 closure at level 2 | a two-element parent at the second fence: `|q1 + q2|` within the closure bound of M6's form; the dir-3 quantities equal the pinned ledger by bits |
| L3 whole or not at all | a parent cut by the `half2` face is born at level 1, refused at every refresh while cut, and counted; no child of a level-2 parent is fine |
| L4 the parent's momentum | a coarse parent's momentum changes by exactly the impulse of its kicks, within `m_mom_bound`'s form restated for 1,296 |
| L5 the price one level up | the framed run at 16 frames, the molecules wholly inside `half` at the start: rms displacement against the unframed run, for three runs: no coarsening, level 1 alone, levels 1 and 2. HIT iff level 1 + 2 is at most the "doing nothing" comparator of M5. The three numbers are pinned by bits, and the ratio (level 1 + 2)/(level 1 alone) is REPORTED: it is the first read of how the price compounds |
| L5b the horizon | as M5b at 32, 64 and 128 frames, for level 1 alone and level 1 + 2, each ratio pinned |
| L9, L10 | as M9 and M10, with this level's bytes reported separately; L10 also reports the step with and without the cell walk |

**Plants**, each with its first-named gate: a cell left out of the walk's 5 × 5 (L1; also L0); the walk
visiting `j < i` (L1; also L0); `RELV2` restored without being cleared (L2); the parent's `de` not
posted (L2); a cut parent coarsened (L3); a child left fine under a coarse parent (L3); the parent's
kick over the first child's mass (L4; also L0); `half2` read as `half` (L3; also L5); the parent's
dwell of 2 (L2; also L0). Each list is completed from the gates' own rows before the first run, as
SPEC_S5 Amendments 3, 5 and 8 ruled.

**Branches** (first match applies):
(a) L0 to L5b and L9 green: level 2 stands in the kernel on kept members; the three L5 numbers and the
compounding ratio are banked; the memberless composite may be staked.
(b) L0 or L1 red: a fault of the scene or the cell walk; nothing above them is read.
(c) L2, L3 or L4 red with L0 and L1 green: a fault of that gate's kind in the parent's law; fix, rerun,
amended after the run; not banked until green.
(d) L5 a MISS with the rest green: banked as a finding. The parent's law on kept members is worse than
doing nothing at 16 frames on this scene, and the 1 km amendment's item 3 reads it as it stands.
(e) an S5a or S5b pin changed: the change is reverted to the last green state and redone.

**Not claimed.** A composite without its members: a parent's molecules stay in memory and are moved
every step, so this level saves pair work and kick work, not memory. Anything at 1 km. A coarse
composite stepped in its own frame. That the compounding ratio at levels 1 and 2 holds at level 3.
That TIP3P is derived.

**What is owed before this is a stake.** The lead's word on the name and the row; the scratch counts
(parents born, refusals, the two fences' geometry) from a mirror kept outside the repository; the nine
declared steps; S5b green, since L5 is M5 one level up; and the cell walk landed on S5a first, under
its own amendment, where the all-pairs order pins it.
