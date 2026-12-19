# THREE-FAMILIES-1 stake (DRAFT): where three families of matter come from in the walk

DRAFT, written 2026-12-06 before any instrument exists. Not reviewed, not frozen, not committed. Campaign 36 of
`CAMPAIGNS.md` ("the step order of a walk on a lattice whose symmetry group has an element of order 3, staked
before it is built"); the keystone under campaigns 117 and 118, NU-GAPS-1 and NU-DERIVE-1. The only arithmetic
done is in `open2/fam/` (`groups.py`, `pointgroups.py`, outputs `groups.out`, `pointgroups.out`; `python3 -P`,
seconds); every number it gave is in "What was already seen". The instruments named below are Rust in
`engine/crates/holon-unify` (beside `generations.rs`) and are described, not written.

## The question, in one piece

Step 6 of the straight line: matter comes in one fixed set of particles, repeated. The walk gives the set: sixteen
five-bit words under one parity, with colour read as which frame the beat starts on (paper 3, paper 5,
`FRAME_SIXTEEN1_RESULTS.md`). It does not give the repeat. GENERATIONS1 showed the single frame's 8 doublers group
in twos (exact group `Z_2^6`, order 64, no element of order 3). The neutrino masses, whether the three generations
share one Dirac mass or one heavy mass, and so what the matter excess runs from all wait on this.

**What "three families" means here (the definition every candidate is judged by).** A family map is a map `F` on
the carrier of the sixteen words such that:

1. **F1, exact.** `F` is a symmetry of the walk in the sense of GENERATIONS1, extended to the carrier with the start
   frame: an affine map of the zone, a constant spin rotation `W`, a sign `eta`, a time relation `tau`, a start
   shift `s -> s + j`, and (for candidates that add one) a map of a named new register.
2. **F2, order three.** `F^3 = 1` and `F != 1`.
3. **F3, colour-blind.** `F` commutes with the colour map `K`. `K` is the axis cycle `rho(k0,k1,k2) = (k2,k0,k1)`
   with the spin rotation `V = (1 - i(s1 + s2 + s3))/2` and one start shift; it is exact on the three-start
   carrier (`groups.py`, section 3: `beat(rho k, s - 1) = V beat(k, s) V^-1` for `s = 0, 1, 2`). `F` is not a
   power of `K`.
4. **F4, same charges.** `F` maps each word to a word with the same `Q`, `T3` and `Y`.

A map that meets F1, F2 and F4 but not F3 is colour, not a family. A map that meets F2 to F4 but is not exact
is a labelling, not a family. Three copies that meet F1 to F4 are **families**.

## What was already seen (disclosure; every item here counts as zero if a later run lands on it)

From the records:

- **GENERATIONS1.**
  - 8 Weyl nodes at `{0, pi}^3`, 4 of each chirality; exact group of order 64, `Z_2^6`.
  - Orbits: `G0` 8 of 1; `G_{chi,eps}` 4 of 2; `G_chi` 2 of 4; `G_full` 1 of 8. None of size 3.
  - The symmetric Cayley step has all 384 elements exact and orbits `1, 3, 3, 1`.
  - Quotient by the unitary pi-shifts: `8 / 4 = 2` nodes, one Dirac species (Kogut-Susskind analogue).
  - Anomalies hold for `k = 1..8` copies. Kobayashi-Maskawa's first phase is at `n = 3`.
- **NODES.md** (the beat).
  - 36 nodes: `T_d` orbits `1, 6, 6, 3, 3, 1, 4, 4, 4, 4`. 28 doubly soft (torsion) and 8 not.
  - `sin theta = 1/phi`, `cos 2 theta = sqrt 5 - 2 = phi^-3`.
  - Signed-permutation symmetries of the half-trace: 24. No pi-translations.
  - The control list's "66 nodes" is a grid artifact (curves).
- **CELL1.** The single frame's cut entropies by axis are `0.19387, 0.38874, 0.72030` nat per cell, ratios
  `1 : 2.005 : 3.715`. The naive row is isotropic. The time-reversal-broken walk gives exactly `ln 2`.
- **NU-GAPS-1.**
  - The rule gives `1 : 4 : 22.3923` and ratio `33.3610`.
  - The square roots of the masses stand as `1 : 2.0005 : 4.7317`.
  - `m1 = 2.2404` meV (identity value), `1.61` meV (walk value, not used).
- **NU-DERIVE-1.**
  - Zeno rates `1 : 2.0005 : 4.74`.
  - One-10 seesaw `m2/m3 = 5.7e-6` against the measured `0.178`.
  - The Dirac Yukawa `0.601` (SO(10)) against the `1.10` the frame's `2.2404` meV needs.
- **MASSES1.**
  - `m_s/m_d = 23.44` against `19.89`: Georgi-Jarlskog misses.
  - The holonomy ladder gives no ratio between generations.
- **HELD-READS-1, 1B; HELD-CHARGE-1.**
  - 108 held patterns in 36 cyclic orbits of three (colour). 54 have period 3 and 54 period 6.
  - Held at one place: 36; at two: 60; at three: 12.
  - A read along one axis holds 504 patterns. A read along the diagonal holds 108.
- **Return census on the 32-grid** (`OFFSET1_STAKE.md`, G3). `p = 1, 2, 3, 4, 6, 8, 16, 32` for
  `4, 4, 48, 5768, 48, 48, 96, 192` modes.
- **GROUP1.** The 27 of E6 is `16 + 10 + 1`, 11 states beyond the sixteen.

From `fam/groups.py` and `fam/pointgroups.py` (this draft; exact facts checked in floating point at random
momenta, the group facts by enumeration):

- **The record's beat.** Paper 3's half-trace formula agrees with the built beat (`walk3::beat_p_s` order) to
  `5.6e-16` at 200 points. The signed permutations that keep it are exactly the 24 of `T_d` (permutations times
  even sign changes). Of the beat's 36 nodes, 14 have `beat = +1` and 22 have `beat = -1`.
- **The centralizer of colour.**
  - In `T_d`, the centralizer of `rho` has **order 3**: it is `<rho>` itself.
  - In `O_h` it has order 6 (`<-rho>`), and its only order-3 elements are `rho` and `rho^2`.
  - `T_d`'s rotation subgroup has order 12 with 8 order-3 elements: the tetrahedral group `T ~ A4`. Its
    order-3 elements rotate about the four body diagonals and do not commute with one another.
- **Colour is exact only with the start shift.** `beat(rho k, s - 1) = V beat(k, s) V^-1` holds to `3.4e-16`
  for all three starts. With the start held fixed, the difference is `1.03`.
- **No translation symmetry.** None of the 26 nonzero translations by `(2 pi/3) n`, `n in Z_3^3`, keeps the
  half-trace, even up to sign, and none of the 7 nonzero pi-translations does.
- **Orbits of the 36 nodes.**
  - Under colour `<rho>`: **6 fixed plus 10 triples**. Under `T` and under `T_d`: `1, 1, 3, 3, 4, 4, 4, 4, 6, 6`.
  - Every orbit of size 3 or 6 is made of colour triples. Every orbit of size 4 is `1 + 3` under colour.
- **On the axes.** 16 of the 36 nodes lie on the axes, `1 + 3 x 5` under colour. One generation is
  `4 + 3 x 4` (4 colour singlets, 4 colour triplets). Three generations are `12 + 3 x 12 = 48`.
- **Point groups.** No crystallographic point group contains `Z_3 x Z_3`. The check is on `O_h` (8 order-3
  elements) and `D_6h` (2), which contain them all. The plant `<rho> x <rho>` on `R^6` is found.
- **A third beat.** Making the beat bit run over three beats (`b in Z_3`) shifts `Q = t - 1` by a whole unit
  per beat. Copies over beats are not same-charge copies, so this option fails F4 on paper.

Patterns noticed, before any run (each counts zero):

- (a) The beat's rotation group is the tetrahedral group `A4`, the group of the Ma-Rajasekaran and
  Altarelli-Feruglio family models. Here its 3 is the three axes, which colour already uses.
- (b) 16 nodes lie on the axes; a generation has 16 words. The colour patterns differ (`1 + 3x5` against
  `4 + 3x4`).
- (c) 48 modes return after 3 frames on the 32-grid; three generations have 48 states.
- (d) CELL1's second ratio `2.005`, the Zeno `2.0005` and NU-GAPS's `2.0005` all lie near 2. CELL1's `3.715`
  is not near `4.73`.
- (e) Paper 5's `1, 3, 3, 1` and the symmetric step's `1, 3, 3, 1` are the same binomial count; GENERATIONS1
  already says the split order removes the second.

## The obstruction, stated once

The walk has one threefold: the three axes, cycled by the beat. Colour spends it (paper 3; paper 5). A family map
must commute with colour (F3). In the walk's point symmetries the centralizer of colour is colour itself, and no
point group holds two independent commuting threefolds. So a family threefold, if the walk has one, is not a point
symmetry. It must be one of these:

- a translation of the zone along `(1, 1, 1)` (the only translations colour fixes);
- a map in time (the start, the beat count, a cube root of the beat);
- a map of the read or of a new register.

Each candidate below is a way through one of these doors, or a test that the door is shut.

## Candidates, smallest decisive first

### D. The 36 nodes of the beat (decidable from records; this draft's arithmetic already decides it)

- **Mechanism.** The beat's 36 exact nodes might fall into threes that pair with generations. Every threefold
  among them is a colour orbit (`groups.py`, section 5), so any family threefold would have to be a second
  structure on the same points.
- **Object.** The node list of `NODES.md`. The check: orbit sizes under `<rho>`, `T` and `T_d`, and a search for
  any order-3 permutation of the 36 that preserves `U = +-1`, the doubly-soft label and the `T_d` orbit
  structure, and that commutes with colour. In Rust this is a test in `holon-unify` over the closed forms
  (`Q(sqrt5, sqrt((sqrt5-1)/2))` for the 8, rationals of pi for the 28).
- **Gates.**
  - **GD1.** The orbit census reproduces NODES.md: 10 orbits under `T_d`, sizes `1,1,3,3,4,4,4,4,6,6`.
    *Plant:* drop the sign condition (all 8 sign patterns at `theta`); the census must then fail (16 off-axis
    points, not 8).
  - **GD2.** The colour orbits are 6 fixed and 10 triples. *Plant:* `rho` replaced by a transposition must give
    orbit sizes 1 and 2 only.
- **Stake DS1.** No permutation of the 36 that preserves the labels above, commutes with colour, and is a node map
  of an exact symmetry has order 3 outside `<rho>`. Bar: an exact count. Staked count of such elements outside
  `<rho>`: **0**.
- **Branches** (the first that applies):

  | branch | condition |
  |---|---|
  | NOT READ | GD1 or GD2 fails |
  | D-COLOUR-ONLY | DS1 holds: the nodes' threes are colour's |
  | D-FAMILY | DS1 fails: a commuting order-3 node map exists. It is then carried to candidate A as a seed for an exact symmetry |
- **Expected.** D-COLOUR-ONLY.
- **What it would deliver to the keystone.** Nothing: no relation among couplings.

### A. A second order-3 structure in the beat, commuting with colour (one small exact computation)

- **Mechanism.** Colour is the cycle of axes with the start frame shifted. A family needs another exact order-3
  map that commutes with it, found in the beat or in a beat of beats. Point maps cannot supply it (above), so
  the search must take in translations, the start, the time relation and a constant spin rotation together, on the
  three-start carrier.
- **Object.**
  - An extension of `generations.rs`'s exact-symmetry finder to the carrier `(s, k)`, `s in Z_3`, with the
    candidate elements below:
    - `(P, n, eta, tau, W, j)`: `P` among the 48 signed permutations;
    - translations `n` in `(pi/3) Z^3 / 2 pi` (216);
    - `eta = +-1`, `tau = +-1`;
    - the start shift `j in Z_3`;
    - `W` solved exactly from the vector parts, as in GENERATIONS1.
  - Exact arithmetic in `Q(sqrt 3, i)`. Rational points with rational `cos` and `sin` stay in that field under
    a shift by `pi/3`.
  - The output: the exact group `G_beat`, its order, the centralizer of `K`, and that centralizer's order-3
    elements.
  - **Arm A2, the beat of beats.** The same finder on the nine-frame products in which beat `j` starts on frame
    `j` (`P_0 P_1 P_2` and its cyclic shifts) and on `P^3`. This is the only "something else turned" that
    commutes with colour, since `rho`'s centralizer in `O_h` is `<-rho>`.
  - **Arm A3, the cube root.** Whether `P`'s three cube roots built from frames are distinguished by any exact
    map. This is the Floquet replica threefold: frame-level quasi-energies `w`, `w + 2 pi/3` and `w + 4 pi/3` all
    fold to one beat quasi-energy.
- **What it would show.** Whether the beat (A), a beat of beats (A2), or the beat's time folding (A3) holds an
  exact colour-blind threefold.
- **Gates.**
  - **GA1, the record reproduced.**
    - (a) On the single frame with the start shift trivial, the finder returns GENERATIONS1's 64 exact elements.
    - (b) On the symmetric Cayley step it returns 384.
    - *Plant:* `tau` fixed at `+1` must give 32 on the frame, not 64.
  - **GA2, colour found.** `K` is in `G_beat`, with `W = V` and `j = -1`. *Plant:* `V` replaced by `V^-1` must
    fail at every test point.
  - **GA3, a family is visible when it is there.** On the clocked beat `P (x) X`, where `X` is the 3-cycle on a
    three-state register, the finder must return a commuting order-3 element outside `<K>`, namely `1 (x) X`.
    *Plant:* the register held still (`P (x) 1`) must then show only `<K>` times the register's own symmetry.
    This is a check that the finder reports the register's `S_3` as stated, not a family.
  - **GA4, exactness.** Every reported element holds at 40 points exactly. *Plant:* one element with `eta`
    flipped must be rejected.
- **Stakes.**
  - **AS1.** `G_beat` contains `K`. Its centralizer of `K` has order-3 elements only in `<K>`. Staked count of
    order-3 elements in the centralizer outside `<K>`: **0**.
  - **AS2 (A2).** The same count on the beat of beats: **0**.
  - **AS3 (A3).** No exact map in the finder's class relates the three cube-root branches. Staked: **0** such
    elements. A3's branches are Floquet labels: in Sambe space they are gauge copies, not states.
  - Reported, not staked: `|G_beat|`, and the orbit census of the 36 nodes under it.
- **Branches** (one per arm, the first that applies):

  | branch | condition |
  |---|---|
  | NOT READ | a gate fails |
  | A-NONE | the count is 0 |
  | A-FAMILY | the count is above 0, and the element preserves the words' charges when carried to the read (F4 checked on paper 5's words) |
  | A-LABEL | the count is above 0 and F4 fails: an exact colour-blind threefold that changes charge (the third-beat case is the paper instance) |
- **Expected.** A-NONE on all three arms.
- **What it would deliver to the keystone.**
  - If A-FAMILY, the three copies are related by an exact map. Couplings in the family basis are then circulant,
    `Y = a + b C + c C^2` with `C` the cyclic shift, eigenvalues `a + b w^j + c w^(2j)`, `w = e^(2 pi i/3)`.
  - Unbroken, the symmetry makes all three equal: one Dirac mass and one heavy mass, and three equal light
    masses, which the measured gaps refuse.
  - So A-FAMILY must also say what breaks it, staked before any mass is compared.

### C. Campaign 36 as written: doublers on a lattice with an order-3 element (exact theorem now; one designed walk to build)

- **Mechanism.** A lattice whose point group has an order-3 rotation gives a walk whose doublers or nodes can
  group in threes. By the point-group check above, any such threefold is either colour's or not colour-blind.
  The one colour-blind door is a translation of the zone along `(1, 1, 1)` by `2 pi/3`. That is a Z_3 taste: the
  walk splits into three interpenetrating sublattices, the Z_3 analogue of the Kogut-Susskind reduction that
  GENERATIONS1 credits.
- **Object.**
  - **C1, a theorem written out.** Finite subgroups of `O(3)` hold no `Z_3 x Z_3`. The point groups are
    checked exactly in `fam/pointgroups.py`; the proof goes through the abelian finite subgroups of `SO(3)`,
    which are cyclic or the Klein four-group.
  - **C2, the shifted-phase test.** Multiplication by `w^(x1 + x2 + x3)` shifts momentum by `q = (2 pi/3)(1,1,1)`
    and commutes with colour. Two tests:
    - on the record's beat, whether `U(k + q)` is conjugate to `U(k)`. `groups.py` already says no, since the
      half-trace changes.
    - on a designed beat whose sub-steps move three half-cells, so that every exponent `n_s k_a/2` shifts by a
      multiple of `pi`, an exact `U(k + q) = +-U(k)`.
  - The designed beat is the record's beat on a lattice three times coarser. Its three copies are three
    decoupled sublattices with identical dispersion.
  - The question this arm decides: whether anything in the walk couples or distinguishes the sublattices.
    Candidates are the read placed at a point (NU-DERIVE-1's owed object) and the gauge links of LINKS-1.
- **What it would show.** C1 shows that campaign 36's deliverable, read literally, gives colour and not families.
  C2 shows whether the only colour-blind translation threefold is a trivial tripling of the lattice.
- **Gates.**
  - **GC1.** The enumeration reproduces `|O_h| = 48` and `|D_6h| = 24` with 8 and 2 order-3 elements. *Plant:*
    `<rho> x <rho>` on `R^6` must be found to hold `Z_3 x Z_3` (it is: order 9).
  - **GC2.** The designed beat on the coarse lattice equals the record's beat at `3k` exactly. *Plant:* one
    sub-step left at its original size must break `U(k + q) = +-U(k)`.
- **Stakes.**
  - **CS1.** No point group of a three-dimensional lattice holds `Z_3 x Z_3`. Exact: 0 found.
  - **CS2.** On the record's beat no `Z_3` translation is exact. The count of exact translations by
    `(2 pi/3) n`, `n != 0`, is 0 (this draft already saw 0 at random points; the stake is the exact rerun).
  - **CS3.** On the designed beat the three copies have identical dispersion at every momentum (exact). The
    count of nodes is 3 times the coarse count: 108 = 3 x 36 in the fine zone.
- **Branches** (the first that applies):

  | branch | condition |
  |---|---|
  | NOT READ | GC1 or GC2 fails |
  | C-COLOUR-ONLY | CS1 holds and CS2 holds: the order-3 element of campaign 36 is colour's. Families need the translation door |
  | C-TRIVIAL-TASTE | additionally CS3 holds and no object on main couples the sublattices: three identical copies, a relabelling of the lattice, not yet families (F1 to F4 met, but the copies are decoupled walks) |
  | C-FAMILY | an object on main (staked by name before the run) couples the three sublattices and leaves the copies exact images of one another |
- **Expected.** C-TRIVIAL-TASTE.
- **What it would deliver to the keystone.**
  - Equal couplings at the lattice level: three exact copies, one Dirac mass, one heavy mass.
  - The hierarchy then has to come from what couples the sublattices. The arm states that coupling's form before
    any mass is compared.

### B. The three axis cuts (one medium computation, then a map that is new theory)

- **Mechanism.** On the three-start carrier, the cut entropy of the filled band, `E(s, a)` for start `s` and cut
  axis `a`, obeys `E(s, a) = E(s - 1, a + 1)` exactly (colour), so the nine values fall into three classes by
  `d = a - s mod 3`. `d` is colour-blind: a threefold that commutes with colour by construction. If the three
  classes differ, they are three inequivalent readings with a built-in order. The open question is whether `d`
  labels a particle at all. A cut belongs to a boundary, not to a state; and on the beat the three directions
  are alike to seven figures at low energy (step 2), so a low-energy family label `d` would be invisible.
- **Object.**
  - CELL1's correlation-matrix instrument (`holon-unify/src/cell.rs`) applied to the beat's filled band for each
    `(s, a)`: 9 runs at `G = 64, 128, 256`, `Lfac = 16`, `Lcap = 96`.
  - Then, as new theory staked separately, a map from `d` to a property of a state. Two named options:
    - the axis of a read relative to the start frame (HELD-READS-1's one-axis read);
    - the propagation axis of a held pattern.
- **What it would show.** Three numbers `E_0, E_1, E_2`, colour-blind, possibly ordered: a hierarchy with no
  free parameter, compared with nothing until a map from `E` to a coupling is staked.
- **Gates.**
  - **GB1.** At `s = 0` with the beat replaced by the frame, the run reproduces CELL1's `0.19387, 0.38874,
    0.72030` within CELL1's recorded `1e-4` relative. *Plant:* CELL1's P4, the time-reversal-broken walk, must
    give `ln 2` to `1e-5`.
  - **GB2, colour equivariance.** `|E(s, a) - E(s - 1, a + 1)| <= 2e-4` relative, twice the last grid change.
    *Plant:* swap two axes in place of the cycle; the pairs must then disagree above the bar at least once,
    since the single frame's cuts already differ by a factor `3.7`.
- **Stakes.**
  - **BS1.** The three classes are distinct: `min |E_d - E_d'| > 10 x` the grid error.
  - **BS2.** None is reported as a mass ratio. A hierarchy reading needs the map, staked first.
- **Branches.**

  | branch | condition |
  |---|---|
  | NOT READ | GB1 or GB2 fails |
  | B-EQUAL | BS1 fails: the beat's three classes agree, and the three readings collapse to one |
  | B-THREE-UNMAPPED | BS1 holds; the three values and their ratios are recorded; families wait on the map |
- **Expected.** Not staked. The single frame's split is large (`1 : 2.005 : 3.715`), but the beat is a different
  carrier and nothing on main predicts its classes.
- **What it would deliver to the keystone.**
  - If a map is staked and gives couplings `y_d` ordered by `E_d`, the Dirac couplings differ and one heavy mass
    is the natural pairing. This is NU-DERIVE-1's Zeno direction: Dirac ratio `1 : 2 : 4.732` (`sqrt` of
    `1 : 4 : 22.3923`) with one heavy mass.
  - It points away from campaign 117's candidate F (one Dirac mass).

### E. The 27 of E6 (only after new theory)

- **Mechanism.** In the five-bit language the 27 under `SO(10)` is `16 + 10 + 1`. The 16 is the even-parity
  words. The 10 is the vector, which in bits is the words of weight 1 and of weight 4 (`C^5 + C^5*`). The 1 is a
  singlet. So the 27 mixes parities and has no single-parity reading.
- **Three copies in the literature.** These are triality's three 8s in the exceptional Jordan algebra's 27
  (`1 + 1 + 1 + 8 + 8 + 8` under `Spin(8)`; Dubois-Violette and Todorov, Boyle), or the trinification cycle of
  `SU(3)^3`. The trinification cycle permutes colour with the two weak groups, so it is not colour-blind. The walk
  has no `Spin(8)` and no triality on record.
- **Object.** None buildable on main. A staked definition is needed first: which walk object carries an
  octonion, or a sixth bit (Hamilton and McMaken's `Spin(11,1)`). Three copies of 16 would be 48 of the 64 that
  six bits give (Furey's 64 of `Cl(6)` splits likewise into three generations' colour content plus the rest).
- **Branch.** E-OWED until that definition is staked. It cannot fire otherwise.
- **What it would deliver to the keystone.** At the triality-symmetric point the three generations are equal. The
  literature's mass-ratio claims from the Jordan algebra's eigenvalues were not opened and are not used.

## Overall outcome (exactly one fires)

The arms are run in the order D, A (A, A2, A3), C, B. E fires only if its definition has been staked.

| outcome | condition |
|---|---|
| **NOT READ** | a gate of the arm that would decide fails. Named, with its arm |
| **F, three families** | some arm fires a FAMILY branch (D-FAMILY carried through A, A-FAMILY, C-FAMILY). The map is named, F1 to F4 are each shown, and the coupling relation that arm owes is staked before any mass comparison |
| **T, three identical sublattices** | no FAMILY branch; C-TRIVIAL-TASTE fires. The walk can carry three exact copies only by tripling its lattice. Whether the cell is a third of the step is then the question |
| **U, three unmapped readings** | no FAMILY and no TRIVIAL-TASTE; B-THREE-UNMAPPED fires |
| **N, no candidate gives three** | D-COLOUR-ONLY, A-NONE on all arms, C-COLOUR-ONLY, and B-EQUAL or not run. The finding: the walk's one threefold is colour; the exact symmetry of the beat on the three-start carrier, with translations by `pi/3`, holds no other; a family threefold must come from an object the walk does not yet have (a read that moves, a register, or a sixth bit) |

## What three families must then deliver

A count of three is not the keystone. The keystone is a **relation among the three generations' couplings**,
stated before any measured mass is read. It must decide which of these holds:

- **R-EQUAL.** One Dirac mass and one heavy mass, with three equal light masses (refused by the measured gaps), and
  the breaking named.
- **R-HEAVY.** One Dirac mass and a heavy hierarchy. Light `m_i` scale as `1/M_i`, so NU-GAPS's `1 : 4 : 22.3923`
  needs `M` in `1 : 0.25 : 0.04466`. Campaign 117's candidate F (one Dirac mass) and its "lightest of a
  hierarchical heavy spectrum" are in this column.
- **R-DIRAC.** A Dirac hierarchy and one heavy mass. Light `m_i` scale as `y_i^2`, so the target needs `y` in
  `1 : 2 : 4.732`. NU-DERIVE-1's Zeno route is in this column.

How each candidate answers, before any comparison:

- A and C, if they fire, give R-EQUAL at the symmetric point and must stake the breaking.
- B, mapped, gives R-DIRAC with ratios fixed by `E_d`.
- D gives nothing.
- E gives R-EQUAL at the triality point.

The numbers in R-HEAVY and R-DIRAC are the NU-GAPS rule's, which counts zero (NU-GAPS-1, "What was already
seen"). They are the targets the relation will be read against, not predictions.

## What outcome N would and would not say

It would say that the walk, as built (frame, beat, the start shift, translations by `pi/3`, constant spin
rotations, the time relation), has exactly one exact threefold, and it is colour. Three families are then not forced by the geometry on record. It would name the three doors left: a
translation threefold, which needs a coarser lattice or a coupling of sublattices; a map in time or of the read;
and a new register or bit.

It would not say that the walk cannot have three families, or that three is wrong. It would not touch the sixteen
(step 6), the thirds (step 3) or colour.

## Prior art (read, and what was not opened)

- **Doublers and tastes.**
  - Nielsen and Ninomiya, Karsten and Smit, and Kogut and Susskind are credited in GENERATIONS1; not reopened.
  - Doublers as generations: a speculative single-author line exists. Schmelzer (hep-lat/0311009, full text
    read) writes "The vector index describes the three fermion generations". It does not cite Banks, Dothan and
    Horn (1982, Dirac-Kähler species as families), which was not opened.
- **Discrete family groups.**
  - Ma and Rajasekaran, hep-ph/0106291 (abstract read): `A4` with irreps `1, 1', 1'', 3`, broken softly for
    nearly degenerate neutrinos.
  - Altarelli and Feruglio, hep-ph/0504165 (abstract read): "The discrete symmetry A_4 is a suitable symmetry
    group" for tri-bimaximal mixing.
  - de Medeiros Varzielas, King and Ross, hep-ph/0607045 (abstract read): `Delta(27)`, "a subgroup of SU(3)".
  - The beat's `T ~ A4` is a convergent structure (pattern (a)). In those models the `A4` triplet is the
    families; here it is the axes.
- **Triality and algebra.**
  - Dubois-Violette and Todorov, arXiv:1808.08110 (abstract read): `J_3(O)` for "the internal space of the 3
    generations".
  - Boyle, arXiv:2006.16265 (abstract read): three generations related to `SO(8)` triality.
  - Furey, arXiv:1405.4601 (abstract read): `Cl(6)` "mirrors the chromodynamic structure of exactly three
    generations".
  - Furey and Hughes, arXiv:2409.17948 (abstract read): two generations from the triality triple, the third by
    a "Cartan Factorization".
  - Gresnigt, arXiv:2609.10569 (abstract read): an `S3` family action, "distinct from standard Spin(8)
    triality".
  - Baez's triality notes: not opened.
- **Braids.** Bilson-Thompson, hep-ph/0503213 (abstract read): braids of `B3` for quarks, leptons and bosons. The
  abstract does not address generations.
- **Spinors.** Wilczek and Zee, "Families from spinors" (1982): cited in paper 5 by title; text not opened. Its
  title is the E-arm's question.
- **Mass matrices.** Circulant and democratic mass matrices for a `Z_3` family symmetry: standard, from memory,
  not opened (Harari, Haut and Weyers 1978).
- **Trinification:** from memory, not opened.

## Reproduce this draft's arithmetic

`python3 -P open2/fam/groups.py` and `python3 -P open2/fam/pointgroups.py`. The outputs are `groups.out` and
`pointgroups.out`; seconds each.
