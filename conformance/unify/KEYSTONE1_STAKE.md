# KEYSTONE-1 stake (FROZEN 2026-12-07, before either run is read): the two expected negatives, read together, are the families at leading order

Drafted 2026-12-06, frozen 2026-12-07 (reviewed draft sha256 57c71f42…; this header changed only). No code, no run, no instrument. The title and the fair-count option await the research lead's ruling; neither changes a branch. Reviewed once
(`open2/keystone_review/KEYSTONE1_REVIEW.md`, verdict "freeze after these fixes"); every finding is applied here in
one pass and listed in "What the review changed". The draft as reviewed is kept at
`open2/keystone_review/KEYSTONE1_STAKE_DRAFT_as_reviewed.md`. To be committed alone before any output of
THREE-FAMILIES-1 or MOVING-READ-1 is read against it.

**Two points are with the research lead and are not settled here.** The title and the word "family" (finding A2:
the reviewer proposes "... give one read class and two unread: a candidate for the families at leading order"), and
the fair-count score (finding A7). The title above is the draft's, left as it was until they rule. The facts behind
both are stated in the body.

**What the drafter has and has not seen.** Read: the two frozen stakes and their rulings on `origin/main`
(`conformance/unify/THREE_FAMILIES1_STAKE.md`, `THREE_FAMILIES1_AMEND1.md`,
`three_families_prefreeze/STAKE_PASS3.md` (governs), `THREE_FAMILIES1_RULINGS.md`;
`conformance/omega/MOVING_READ1_STAKE.md`, `MOVING_READ1_RULINGS.md`), `STEELMAN.md`, `CLAUDE.md`,
`NU_GAPS1_STAKE.md`, `NU_DERIVE1_RESULTS.md`, `nu_derive1/ATTEMPT_2.md` (E6), `MASSES1_RESULTS.md`, and lines of
`FIRST_HEAT2_STAKE.md` and `JOIN_INPUTS1_RESULTS.md` found by search. Not opened: any file under
`conformance/unify/three_families1/` or `conformance/omega/moving_read1/`, either run's worktree, or either
instrument report. The measured masses and mixings below are public and were known to the drafter before writing;
every comparison with them is a retrodiction and earns no hit.

The reading is the research lead's, in their words: "we have the answer just sitting there in the two results".

## The reading, in one piece

Two frozen stakes each expect a negative.

- **THREE-FAMILIES-1 expects T** (arm C, C-TRIVIAL-TASTE). On the designed beat `U(3k)`, whose sub-steps move
  three half-cells, there are 27 exact translations of the zone. The diagonal ones, by
  `delta = (2 pi/3)(1,1,1)`, give three copies of every word that keep its `Q`, `T3` and `Y` (F4) and are blind
  to colour (CS3). The frozen stake calls this "a relabelling of a coarser lattice, not yet families".
- **MOVING-READ-1 expects MR-ONE-AND-NO-SPEED-LAW** (line A1, A1-ONE). Under one assumption, A1 (a read has a
  place), its theorems T1 and T2 put the read on one of three interleaved classes of sites and never on the other
  two, at any order. The class rates are `(Gamma, 0, 0)`.

Read together: three copies, alike in every charge and blind to colour, of which a single read gives exactly one a
rate. With the rate taken as a Dirac mass (MOVING-READ-1's own relation, R-ONE), that is one massive family and two
massless. A mass matrix with one nonzero eigenvalue is rank one. **One heavy family and two light is the measured
pattern at leading order**, and it is what the record already uses: one Yukawa coupling, fixed by the tau mass,
carried to the top and the bottom (`STEELMAN.md`, floor 7; `MASSES1_RESULTS.md`).

In the copy basis the same matrix has every entry of equal size: `Gamma/3` times the phases `w^(l(a-b))`,
`w = e^(2 pi i/3)`, for the read's class `l`. For `l = 0` it is the all-ones matrix. That is the "democratic" mass
matrix of Harari, Haut and Weyers, Fritzsch, and Koide (see "Prior art"). The pattern is theirs. What is new here is
where it comes from.

## The claim, exactly

**K.** On `U(3k)`, under A1 with MOVING-READ-1's choices C1 to C4, and one read only:

1. **Copies.** The three diagonal cosets `{k, k + delta, k + 2 delta}` carry the same sixteen words with the same
   `Q`, `T3` and `Y`, and the map between them, `F_d`, commutes with colour.
2. **Rank one.** The read's rate matrix on the three is rank one. Its eigenvectors are the three classes of sites
   `l = 2(x1 + x2 + x3) mod 3` (the eigenspaces of `F_d`), with rates `(Gamma, 0, 0)` at every order in `h`.
3. **One class for every word, and one rate up to the box.** The words are timing labels of one field, so the
   up-type, down-type and charged-lepton members of the heavy family share one class. They share one rate up to a
   relative `3f cos^2 theta`: for a state on one class the plane's occupancy is `3f`, so T3' reads
   `(1 - e^-h) 3f (1 - 3f cos^2 theta)`. Two words' rates can differ by at most `1/(1 - 3f)`: `1.33` at `L = 6`
   and `1.14` at `L = 12`. The split and the rate are both set by the box (T5). So the record's
   `y_t = y_b = y_tau = y_U` holds exactly only in the limit where the rate itself goes to zero.
4. **Which family is heavy is where the read sits.** The class is the plane's offset `c`, which MOVING-READ-1
   calls a label: a one-cell shift is an exact symmetry of the walk and moves it. No number chooses it.

**A family, in K, is a class of sites.** The heavy family is the class the read sits on.

**This is K's use of the word.** Under THREE-FAMILIES-1's definition these are not families:

- C-FAMILY is not met, and MOVING-READ-1 says of itself that it does not meet it. The frozen text calls outcome T
  "not yet families".
- `F_d` fails F0' on the bare walk. The even sign flips are exact symmetries there (STAKE_PASS3, "What F0' asks"),
  and they send `delta = (1,1,1)` to `(2,2,1)`, `(2,1,2)` and `(1,2,2)`, none on the diagonal. The read removes
  the flips from the symmetry group, so AS2's F0' can hold on walk plus read, but only because the read has broken
  them.
- The split between heavy and light is the fine shift, an exact symmetry of the walk, broken by the read's place.
  That stake puts copies related by a "spontaneously broken" symmetry out of scope, as positing families and not
  deriving them. **The out-of-scope sentence reaches a read's place.** STAKE_PASS3 states that arm C alone gives
  R-EQUAL for that reason.

### What is convention, what is the read's shape, and what is physical

- **Convention:** which class is heavy. The fine shift relates all three exactly.
- **From the read's shape (C2, C3), not from the walk:** that it is one of three.
  - a point read gives 1 of 27 (MOVING-READ-1's variant A1');
  - the record's read with no place gives all 27 alike;
  - a plane across another axis gives 9 of 27 and breaks colour;
  - a drifting plane gives three equal (G4's plant).
  The count "one heavy, two light" is C2 and C3 on the tripled lattice.
- **Physical:**
  - the spectrum `(Gamma, 0, 0)`, given C2 and C3;
  - that every word of the heavy family shares one class (one read);
  - the relative class of any two objects with a place: two reads, or a read and the class a Majorana mass pairs
    with itself (line N).
- **Also assumed:** one read only. A1 does not exclude a second read on another class, which would give a second
  mass and no mixing (candidate B8).

### What K rests on

| it rests on | where it is stated | its status |
|---|---|---|
| **A1**, a read has a place in space | MOVING-READ-1, Part 1 | assumed. It fails NU-DERIVE-1's criterion 1 and answers `CAMPAIGNS.md` item 75 by assumption |
| **C1 to C4**: the channel, a plane across colour's axis, the walk's front as its speed, once per beat | MOVING-READ-1, Part 1 | choices, each named there; only the direction is forced (by colour) |
| **C2 and C3 set the count 1 of 3** | above | a point gives 1 of 27; no place gives 27 alike. The count is the read's shape |
| **One read** | above | assumed. A second read on another class is not excluded by A1 |
| **The tripled lattice.** The copies are on `U(3k)`, not on the record's beat | THREE-FAMILIES-1, CS2 and CS3 | the record's beat has 0 exact translations by `(2 pi/3) n`. The world's cells must be three times finer than the walk's step. The factor three is chosen: a lattice `n` times finer gives a diagonal `Z_n` |
| **The ninefold.** `27 = 3 x 9` | MOVING-READ-1, test (a), AS3 | the read couples only the three cosets inside each diagonal triple; nine identical triples remain. Owed, below |
| **R-ONE**, a read's rate is a Dirac mass | MOVING-READ-1, "The coupling relation" | a relation used by both NU-DERIVE-1 attempts, not derived |
| **The box.** `Gamma` is proportional to `1/(2L)` | MOVING-READ-1, T5 | at first order the rate goes to zero on an infinite lattice. K reads the rank and the directions, which do not depend on `L`; it reads no absolute mass. Point 3's one rate holds only up to `3f` |

**The record's standing statement about our world**, quoted from `CLAUDE.md`, step 12: "Ours is the coarsest cut,
five steps to a frame, read from the frame's own start." and "The other worlds are finer readings of our own beat."
That statement is about cuts of the beat in time. K needs a statement about cells in space: that the lattice under
the read is three times finer than the walk's step. Whether these are one statement is owed, and is not assumed
here.

### The ninefold, and what would remove it

Each family in K comes nine times over: nine identical diagonal triples, at the nine transverse offsets
`(2 pi/3) n` modulo the diagonal. Nine heavy families and eighteen light ones are not the world.

**A paper obstruction (K-OBS), checked by the reviewer's enumeration and to be gated.** Colour's axis turn `rho`
acts on the 27 translations (`Z_3^3`) as a single Jordan block, because `(rho - 1)^3 = rho^3 - 1 = 0` and
`(rho - 1)^2 = rho^2 + rho + 1 != 0` over `Z_3`. `Z_3^3` has 28 subgroups (1, 13, 13, 1). Exactly 4 are invariant
under `rho`, of orders 1, 3, 9 and 27. Of the 13 of order 9, 9 miss the diagonal, and none of those 9 is invariant.
The one invariant subgroup of order 9 is `{n : n1 + n2 + n3 = 0}`, and it contains the diagonal. So:

- identifying the nine by the invariant subgroup of order 9 also identifies the three copies: no families;
- identifying by a subgroup of order 9 that misses the diagonal (for example `<(1,0,0), (0,1,0)>`) keeps the three
  and breaks colour's turn;
- **no identification by a subgroup of the 27 translations removes the ninefold and keeps both the three and
  colour.**

**K-OBS covers plain subgroup identifications only.** It does not cover a lift, a wall or Wilson lines.

What would do it, each a candidate to be staked, none preferred:

- **N-a, a lift.** A hop transverse to the diagonal keeps the class and breaks the transverse translations; the sum
  over the three such hops is invariant under `rho`. It gives the eight nonzero transverse offsets a mass at the
  cell scale, the way a Wilson term lifts doublers. THREE-FAMILIES-1 names LINKS-1's links as a candidate object.
- **N-b, a different fine lattice.** A walk in which only the diagonal translation is exact. It is not the record's
  walk at `3k` (CS2), so it would be a new walk, with its own census.
- **N-c, a wall.** The record's wall across the fifth direction removes states by position, not by a subgroup. Not
  examined here.
- **N-d, background fields that tell the fixed places apart.** The string orbifold's remedy for the same
  `27 -> 3` problem (Ibanez, Kim, Nilles and Quevedo 1987; see "Prior art"). Not examined here.

Until one is staked and met, **K holds nine times too many families**, and that is a cost in the fair count.

## What each run must print for K to stand, fixed before either is read

K uses only quantities the two frozen stakes already print. It relabels no frozen branch: THREE-FAMILIES-1's outcome
stays whatever its table fires, and so does MOVING-READ-1's. K has its own table.

**Read from THREE-FAMILIES-1** (arm C and one control of arm A):

- gates **GC1**, **GC2** (with its plant convicted), and **GA3**;
- **CS2**: the record's beat has 0 exact translations by `(2 pi/3) n`, `n != 0`;
- **CS3**: `U(3k)` has 27 exact translations and 972 fine-zone nodes; its colour-blind subgroup is the diagonal
  `Z_3`; the 27 fall into 3 fixed plus 8 colour triples;
- **F4 for the copies**: GA3's in-class control returns the diagonal translation `(2 pi/3)(1,1,1)` on the
  three-start carrier as a commuting element of order three with start shift `j = 0`. By ruling 4, reading (a),
  `j = 0` is F4. If `j` is not printed for the control, F4 is read from MOVING-READ-1's AS2; if neither exists,
  NOT READ;
- **CS1** (no point group of a three-dimensional lattice holds `Z_3 x Z_3`) is printed beside as context. It is
  not a premise of K.

**Read from MOVING-READ-1** (line A1):

- gates **G0 to G5** green, with their plants convicted (G1 is T1 and T3'; G2 is colour with the read; G4 is T2;
  G5 is the reduction);
- **AS1** on V-C at each `(L, d, place)` the run prints, and at least at the smallest decisive run's point
  (`L = 6`, place 0, `d = +3`):
  - (i) walk plus read is covariant under `F_d` within the zero bar (`100 phi`);
  - (ii) the read's matrix in the copy basis has off-diagonal entries above the distinct bar (`> 100 phi`);
  - (iii) the class rates are `(Gamma, 0, 0)`: one above the distinct bar, two below the zero bar and equal within
    it;
- **AS2**, if it is printed (ruling 6 (b) reads line A1 on AS1 and reports AS2 when it exists): F0' and F1 to F5
  for `F_d` on walk plus read;
- **AS3**, if it is printed: the taste multiplicity (expected 9);
- **for point 3, printed beside and deciding no branch:** from G1 and test (b), item 1, the spread of the
  first-order rate over words.

The bars are the frozen stakes' own. KEYSTONE-1 adds none to these reads.

**Branches of K (first that applies; exactly one fires):**

| branch | condition | what it says |
|---|---|---|
| **NOT READ** | GC1 or GC2 is red or unconvicted; or GA3 is red for any reason other than the `U(3k)` control; or any of G0 to G5 is red; or AS1 is not printed at the smallest decisive point; or F4 can be read from neither the control's `j` nor AS2. Named | nothing is read |
| **K-NO-COPIES** | CS3 fails, or the `U(3k)` control fails (the diagonal translation is not returned, or `j != 0`), or AS2 is printed and its F4 fails | the three copies are not there, or do not keep their charges. The reading ends |
| **K-NOT-ONE** | the copies hold, and AS1 (i), (ii) or (iii) fails at any printed point: three distinct rates (A1-THREE), a pair (A1-PAIR), no rate, or covariance broken. The failing part and the rates are named | the read does not give rank one. The reading ends as stated; the rates found are what any successor must start from |
| **K-MAP-FAILS** | the copies hold, AS1 holds in full, and AS2 is printed with any of F0', F1, F2, F3 or F5 failing. Named | the rank one is there, but the map between the copies fails the frozen stake's own test on walk plus read |
| **K-RANK-ONE** | GC1, GC2 and GA3 green; CS2 and CS3 hold; F4 holds; G0 to G5 green; AS1 (i) to (iii) hold at every printed point; AS2, if printed, holds in full | points 1, 2 and 4 of K stand in the runs' own arithmetic. Point 3's spread, AS3, and lines Q, M and N are printed beside it |
| **K-NO-ROW** | none of the above (for example CS2 fails while CS3 holds). Named | an amendment decides it |

**K-RANK-ONE checks points 1, 2 and 4.** Point 3 is read from MOVING-READ-1's G1 and test (b), item 1, and is
printed beside it as the spread of the rate over words; no branch of K depends on it.

**K need not wait for AS2.** F3 on walk plus read holds on paper: `K'` is `K` times a shift by `(1,1,1)` cells,
and `F_d` on that shift is the phase `3 x 2 pi/3 = 2 pi`. G2 gates `K'`.

**Expected: K-RANK-ONE**, because the two frozen stakes expect C-TRIVIAL-TASTE and A1-ONE, each decided on paper
there. K-RANK-ONE is then a check of four statements already argued (CS3, F4, T1, T2). **It is not a hit.**
Nothing in this stake is a prediction against measurement. Its predictions are the owed counts (K-OBS: 4 invariant
subgroups; classes moved by `L`: 0 of 3) and the successor stakes.

Printed beside whatever fires: AS3's multiplicity; whether AS2 was run; THREE-FAMILIES-1's and MOVING-READ-1's own
outcomes, unrelabelled.

## Consequences set beside measurement

**Lines Q and M are descriptions, not tests.** Every value in them was known before writing.

**The convention, and the bar.** `Gamma` is defined to include the breaking's heavy-heavy entry. Then a breaking of
relative size `eps` moves the heavy eigenvalue by `eps^2` and its direction by the angle `eps`, an overlap deficit
of `eps^2`. Without that convention a generic breaking moves the heavy eigenvalue at first order. The bar used
below is `eps^2 <= 0.0129` (`eps <= 0.1134`): `0.0129` is the record's own difference on the top mass, `174.79`
against `172.57` GeV (`MASSES1_RESULTS.md`). It is the record's miss, not a precision. **The bar was chosen after
the values were seen.** Every bar from `3.47e-3` to `0.0300` gives the same verdicts; at the measurement's own
precision, `0.29/172.57 = 1.7e-3`, the charged leptons would be Q-LARGE.

### Line Q. Rank one: the second and first masses are zero at this order

**Stated.** In each charged sector `m_2/m_3 = m_1/m_3 = 0` at leading order. The measured ratios are the sizes of
whatever breaks rank one.

**Measured, at a common scale.** Yukawa couplings in the MS-bar scheme from Antusch, Hinze and Saad,
arXiv:2510.01312v2, Eq. (4) (at `M_Z`) and Table 2 (at `1e16` GeV, Standard Model running), both from PDG 2024
inputs. Ratios of Yukawa couplings are ratios of masses at that scale. The neutrino rows are ratios of the light
masses themselves, at no running scale.

| sector | `m_2/m_3` at `M_Z` | at `1e16` GeV | `m_1/m_3` at `M_Z` | at `1e16` GeV | `(m_2/m_3)^2` | order of the first family, `ln(m_1/m_3)/ln(m_2/m_3)` |
|---|---|---|---|---|---|---|
| up (`c/t`, `u/t`) | `3.68e-3` | `3.26e-3` | `7.28e-6` | `6.44e-6` | `1.36e-5` | `2.11` |
| down (`s/b`, `d/b`) | `1.877e-2` | `2.13e-2` | `9.45e-4` | `1.07e-3` | `3.52e-4` | `1.75` |
| charged leptons (`mu/tau`, `e/tau`) | `5.887e-2` | `5.887e-2` | `2.795e-4` | `2.794e-4` | `3.47e-3` | `2.89` |
| neutrinos, normal ordering, `m_1 = 2.2404` meV (the record's) | `0.1787` | | `0.0447` | | `0.0320` | `1.80` |
| neutrinos, `m_1 = 0` | `0.1733` | | `0` | | `0.0300` | |

The inputs behind the first three rows: `y_u, y_d, y_s, y_c, y_b, y_t` =
`7.04e-6, 1.54e-5, 3.06e-4, 3.56e-3, 1.630e-2, 0.967` and `y_e, y_mu, y_tau` =
`2.77713e-6, 5.85042e-4, 0.99378e-2` at `M_Z`; `2.87e-6, 0.65e-5, 1.29e-4, 1.45e-3, 0.606e-2, 0.4454` and
`2.6935e-6, 5.6745e-4, 0.9639e-2` at `1e16` GeV. PDG 2024 itself (summary tables, opened): `m_u = 2.16 +- 0.07`
MeV, `m_d = 4.70 +- 0.07` MeV, `m_s = 93.5 +- 0.8` MeV at 2 GeV; `m_c(m_c) = 1.2730 +- 0.0046` GeV;
`m_b(m_b) = 4.183 +- 0.007` GeV (all PDG's 90 % intervals; `MASSES1_RESULTS.md` carries `4.183 +- 0.004`, the
one-sigma form); `m_t = 172.57 +- 0.29` GeV (direct); `m_e = 0.51099895`, `m_mu = 105.6583755`,
`m_tau = 1776.93 +- 0.09` MeV.

**Neutrino inputs.** The gaps are the record's, as NU-GAPS-1 uses them: `Dm2_21 = 7.537e-5` and
`Dm2_31 = 2.511e-3` eV^2, giving `8.97` and `50.16` meV at `m_1 = 2.2404` meV. The mixing ranges in line N are
NuFit-6.0's (arXiv:2410.05380, JHEP 12 (2024) 216, "IC24 with SK-atm"), the version whose `|U|` ranges were opened;
its gaps (`7.49e-5`, `2.513e-3`) move the ratios above in the fourth digit (`0.1782` against `0.1787`).

**The regime.** The charged ratios are Standard Model running. The record's own content has partners at 1 to 3 TeV
and tan beta near 49, which moves second-to-third ratios at `M_U` by the third family's Yukawa terms. The engine's
own ratios at the record's point are owed (see "Kernel tier") and are added by amendment before the freeze, not
from memory.

**What order of breaking each needs.**

- **Second family: first order, and a different size in each sector.** `3.7e-3` (up), `1.9e-2` (down), `5.9e-2`
  (charged leptons): a spread of 16 between sectors. A single breaking of one size for every word does not give
  this. Either the breaking differs by sector, or it enters the down-type and lepton words with a factor the
  up-type words lack.
- **First family: about second order for quarks, third for leptons.** If the second family is first order in
  `eps`, the first family sits at `eps^2.1` (up), `eps^1.8` (down) and `eps^2.9` (charged leptons). The quarks are
  within a factor 3 of `eps^2`; the electron is 12 times below `eps^2` and within a factor 1.4 of `eps^3`.
- **Neutrinos are not rank one.** `(m_2/m_3)^2 = 0.030` to `0.032`, above the bar. See line N.

**As described:** all three charged sectors are Q-SMALL under the bar (`1.4e-5`, `3.5e-4` to `4.5e-4`,
`3.5e-3`). Zero as hits.

### Line M. Quark mixing: one read on one class aligns the heavy directions

**Stated.**

- If up-type and down-type masses come from the same read on the same class, their heavy directions are the same
  vector. Then `|V_tb| = 1` and `|V_cb| = |V_ub| = |V_ts| = |V_td| = 0` at leading order.
- **K-T, the no-mixing statement.** With `F_d` exact, every Dirac mass matrix is diagonal in the classes, so the
  quark mixing matrix is a permutation, and the identity when up and down share one read. Quark mixing needs a hop
  that changes `x1 + x2 + x3` by a number of half-cells that is not a multiple of three. No read with a place, on
  any set, through any channel diagonal in position, gives it (T1), and neither does a wall or a gauge vertex
  diagonal in position. **Every measured quark mixing angle is therefore a size of the breaking of `F_d` itself**,
  not of the read's dose.
- **For a Majorana mass the frozen circulant statement holds instead** (STAKE_PASS3: "any `F`-invariant Majorana
  matrix pairs `l` with `-l`", "Mixing occurs only within the `l = +-1` pair"): `l` pairs with `-l`, the pair is
  degenerate, and mixing is confined to it. A Majorana term local in position is not covariant under `F_d` at all:
  T1 is a statement about channels and Dirac bilinears.
- With only rank one assumed (not `F_d`), the third row and column are fixed as above and the light two-by-two
  block is open: its two masses are both zero, so any small breaking sets its angle at order one. A Cabibbo angle
  much larger than `|V_cb|` is what a degenerate light pair gives.

**Measured** (PDG 2024, "CKM Quark-Mixing Matrix", revised April 2024 by Ceccucci, Ligeti and Sakai; Eqs. 12.8,
12.11, 12.12, 12.13, opened):

| element | measured | read as |
|---|---|---|
| `\|V_us\|` | `0.22431 +- 0.00085` | the angle inside the light pair: order one in the breaking, not suppressed |
| `\|V_cb\|` | `(41.1 +- 1.2)e-3` | first order: the misalignment of the heavy direction between up and down |
| `\|V_ub\|` | `(3.82 +- 0.20)e-3` | between first and second order (`\|V_ub\|/\|V_cb\| = 0.093`) |
| `\|V_ts\|`, `\|V_td\|` | `(41.5 +- 0.9)e-3`, `(8.6 +- 0.2)e-3` | the same heavy direction, seen from the up side |

**Sizes.** `|V_cb|^2 + |V_ub|^2 = 1.70e-3`, and `|V_ts|^2 + |V_td|^2 = 1.80e-3`, against the bar `0.0129`.
`|V_cb|` over the larger second-family ratio, `m_s/m_b`, is `2.19` at `M_Z`: a first-order breaking gives a
coefficient of order one, and which coefficient is the business of the breaking, staked next.

**As described:** M-ALIGNED under the bar. Zero as a hit.

### Line N. Leptons: what the same argument says, and what it does not

**Stated.**

- **Charged leptons** are words of the same sixteen, so they take the same class: line Q's third row.
- **Neutrinos.** The same read gives the neutrino's Dirac matrix rank one, along the same class as the tau. The
  light matrix is `m_D^T M^-1 m_D`. With `m_D` of rank one it is rank one **whatever the heavy matrix `M` is**, and
  its one massive state is the tau's partner. So the read gives one light neutrino mass and two zeros, and no
  lepton mixing: a unit third row and column.
- **Its size is on the record.** With the one rate `y_U = 0.601` and the heavy state at the epoch, the seesaw gives
  `0.667` meV, band `[0.346, 1.050]` (`MASSES1_RESULTS.md`).
- **If the rest of the light masses come from a Majorana matrix that respects `F_d`**, the frozen statement gives
  one unpaired state (`l = 0`) and a degenerate pair (`l = +-1`), and the read's class relative to the unpaired one
  is a physical two-way choice, not a label:
  - **read on the self-paired class:** the tau's partner is the unpaired state and does not mix; the other two are
    a degenerate, maximally mixed pair;
  - **read on a paired class:** the tau's partner lies inside the degenerate pair, with weight one half on each of
    its two states and none on the third.

**Measured** (mixing from NuFit-6.0, "IC24 with SK-atm", normal ordering; masses from the record's gaps): two gaps,
so at least two massive states and no degenerate pair, at `8.97` and `50.16` meV for `m_1 = 2.2404` meV;
`sin^2 theta_23 = 0.470 (+0.017, -0.013)`, three-sigma range `0.435` to `0.585`; the tau's row at three sigma is
`0.276` to `0.518`, `0.485` to `0.673`, `0.637` to `0.743`, so `1 - |U_tau 3|^2` is `0.45` to `0.59`.

**What that says, plainly.**

- **The read's piece is not the leading order for neutrinos.** `0.667` meV is `1.3 %` of the heaviest measured mass
  and `7.4 %` of the second. The seesaw divides the read's piece by a heavy mass at `1e16` GeV; whatever gives the
  measured `8.97` and `50.16` meV is another source, and it is not aligned with the read's class. MOVING-READ-1
  already says it: "Two nonzero gaps would need another source for the other two classes."
- **Neither Majorana case is the measured pattern.** The first has the tau unmixed, against
  `1 - |U_tau 3|^2 = 0.45` to `0.59`. The second has a tau row of `(0.707, 0.707, 0)` in some order, with one of the
  three inside its measured range, and needs two equal masses where two gaps are measured. Both were known before
  writing and count zero.
- **K does not derive large lepton mixing, and does not claim it.**
- **The most the frame's two bases could give.** The walk is diagonal in the copies; a read with a place is
  diagonal in the classes; the two bases differ by the three-point Fourier matrix, every entry of size
  `3^(-1/2) = 0.577`. If the neutrinos' masses were diagonal in the copies, the tau's row would be
  `(0.577, 0.577, 0.577)`. One of the three measured ranges contains `0.577`; the other two miss by `0.06`. Nothing
  on the record tells the copies apart, which this would need. The row is Cabibbo's and Wolfenstein's (1978), and
  the leading order of Fritzsch and Xing's lepton scheme. **It is recorded, not claimed.**

**The tension on the neutrino side, at full width.** It is a contradiction if both sides are called the read's
Dirac matrix.

- **Candidate E's side: rank three, coupling `1.179`.** The record's three heavy masses, `1.877e16`, `4.69e15` and
  `8.38e14` GeV, come from one Dirac mass, `205.1` GeV, for all three light states (`205.1^2 / m_i`). Dependents:
  `FIRST_HEAT2_STAKE.md`'s E table and arm E1's expected E-SHORT; `nu_derive1/ATTEMPT_2.md`, E6 (A). That stake
  calls giving all three the same Dirac mass "this stake's choice, made to define E; nothing on the record requires
  it".
- **K's side: rank one, coupling `0.601`.** Dependents: top and bottom from tau; `MASSES1_RESULTS.md`'s seesaw row
  (`0.667` meV).
- **K's one rate also contradicts the join's own state.** `0.601` at `v = 174` GeV is a Dirac mass of `104.6` GeV,
  outside JOIN-INPUTS-1's band of `172.4` to `243.8` GeV (couplings `0.991` to `1.401`). That is MASSES1's recorded
  factor `3.4` in mass, and under K it becomes K's own. The fair-count row "lightest derived from the horizon"
  rests on the `1.179` side.
- **What survives on both sides:** FIRST-HEAT-2's headline, that the heaviest state makes the excess. Under K the
  other two heavy states have no Dirac coupling at all.
- **NU-GAPS-1's three masses cannot come from the read's Dirac matrix by a type-I seesaw**: a rank-one Dirac
  matrix gives one massive light state whatever `M` is.

FIRST-HEAT-2 needs one line for this ("E is defined by a choice K does not share; E1's conclusion holds under K"),
by its own amendment, not here.

**As described:** N-NOT-THE-READ, on both counts (`(m_2/m_3)^2 > 0.0129`; `1 - |U_tau 3|^2 > 0.0129`).

### What K inherits

- K needs one class and, in the limit, one rate for every word of the heavy family, so it inherits the record's own
  kill: "The frame needs a tau Yukawa at unification of about `0.5673` or above, the value the engine's running
  gives at tan beta of about 49. A measured value that excludes it ends the closed loop." (`STEELMAN.md`). If that
  ends, K ends with it.
- The bottom mass under the same one coupling is `4.867` GeV against `4.183` at tree level, `16 %` high and
  threshold-allowed (`MASSES1_RESULTS.md`). K changes nothing there and inherits it.

## What breaks rank one inside the frame: candidates for the next stake, none preferred

T2 holds "at any order in `h`", and T1 holds for every channel diagonal in position. So **on the exact object
(exact `U(3k)`, one plane read under C1 to C4) the breaking is exactly zero**: the second and first families are
massless and nothing mixes. Every candidate below therefore changes the object. Each is stated with what it would
give, before anything is computed. Each is to be staked on its own (KEYSTONE-2) and read against line Q's and line
M's tables, which this stake has already disclosed.

| candidate | on paper | what it would give | what it cannot give |
|---|---|---|---|
| **B1, the read's other places in the beat** | on `U(3k)` the plane stays in one class at every place (T2). On a front that advances by the fine lattice's step, the five places fall in classes `0, 1, 2, 1, 2` (MOVING-READ-1, "What was already seen") | a read acting at all five places with equal weight doses the classes `1 : 2 : 2`: two equal heavy families and one lighter. Unequal weights give three masses in the ratio of the doses | mixing (K-T) |
| **B2, the screw `L`, and the reversal** | `L` turns the axes and steps one frame. It fixes `delta` and it fixes `x1 + x2 + x3`, so it keeps both the copy and the class. The maps that do move classes are the shift by one fine cell (all three) and, if it is exact, the reversal `k -> -k`, which takes `l` to `-l` (STAKE_PASS3) and so swaps two classes about the third | nothing from `L`. To be gated by counts: classes moved by `L`, expected 0 of 3; by the reversal, expected 2 of 3 | a breaking of rank one from `L` |
| **B3, second-order terms** | zero on the exact object (T2: the other two classes are never touched, at any order in `h`) | nothing on the exact object. On a box, terms in `f = 1/(2L)` change the heavy rate only | a mass for the untouched classes |
| **B4, the `0.0205` counterterm** | the interacting walk's slowing, `X_F = 0.02051` per unit coupling, is a change of speed, alike for every class. The walk with light is still invariant under the 27 translations, and a gauge vertex diagonal in position gives no mixing (K-T) | a common slowing. A mass for a massless class only if the interacting walk has an additive mass term, as a Wilson fermion does and a chirally protected one does not. Which it is, is the computation | a mass ratio by itself; mixing |
| **B5, B6 at loop level** | a massless class can take a mass from a loop only through a vertex that changes the class, which is B6 inside the loop | a second family down by one loop factor, a first by two (Weinberg 1972; Barr and Zee; Balakrishna; Weinberg 2020): `alpha_U/(4 pi) = 3.06e-3` per loop at the record's `1/alpha_U = 26.03`, times a coefficient the walk fixes. That number was written after pattern (b) below was seen | the spread of 16 between sectors, unless the coefficient carries tan beta or the charge |
| **B6, an inexact tripling** | if the cells are not exactly three to a step, `F_d` is not exact (GC2's plant leaves 9 of 27 translations). This is the hop K-T asks for | the only source of quark mixing here, at tree level or inside B5's loop. Its size is the size of the mismatch | a hierarchy by itself |
| **B7, a plane that drifts** | a plane advancing by one fine cell per beat touches all three classes in three beats (G4's plant) | equal doses: three equal masses, R-EQUAL. A drift once per many beats gives a heavy class and two equal light ones | a split of the light pair; mixing |
| **B8, a second read** | A1 does not exclude a second read, on another class | a second mass, set by the second read's dose | mixing (K-T); a third mass |
| **B9, channel (b), or any read that depends on spin** | T3' is the one place a dependence on the word enters: through the spin angle. Channel (b) "treats the two spin signs differently" (MOVING-READ-1, C1; named there and not run) | rates that differ by word, which the spread of 16 between sectors needs | mixing (K-T) |

Two statements follow on paper and bound every candidate:

1. **Hierarchy and mixing have different sources.** Doses (B1, B7, B8, B9) give masses and no quark mixing. Only a
   breaking of `F_d` (B6, alone or inside B5's loop) gives quark mixing. This is K-T.
2. **The measured hierarchy is not one size for all words** (line Q: `3.7e-3`, `1.9e-2`, `5.9e-2`). A candidate
   that treats every word alike is ended by that spread before it is run.

## What was already seen (disclosure; every item counts as zero if a later run lands on it)

- Every measured value in lines Q, M and N, and the descriptions printed there. The bar was chosen after they were
  seen.
- **Patterns noticed while tabulating, each counting zero.**
  - (a) `m_s/m_b = 0.0188` (`M_Z`) and `0.0213` (`1e16` GeV) stand near `X_F = 0.0205`.
  - (b) `m_c/m_t = 3.26e-3` at `1e16` GeV stands near `alpha_U/(4 pi) = 3.06e-3`.
  - (c) `(m_d/m_s)^(1/2) = 0.2243` at `M_Z` against `|V_us| = 0.22431`. This is the relation of Gatto, Sartori and
    Tonin, Phys. Lett. B 28, 128 (1968) (INSPIRE record read), and of Froggatt and Nielsen's abstract.
  - (d) Fritzsch and Xing's democratic forms give `|V_cb|` as `2^(-1/2)` or `2^(1/2)` times
    `(m_s/m_b - m_c/m_t)`: `0.0107` or `0.0213` at `M_Z`, against `0.0411`.
  - (e) The tau row `(0.577, 0.577, 0.577)` and the two Majorana cases against NuFit-6.0, as in line N.
  - (f) A tripled lattice has two cell sizes, and the record has two cell estimates (`2` Planck lengths, and `3.25`
    to `3.71` from CELL1). Their ratio is `1.6` to `1.9`, not 3.
  - (g) The read's neutrino piece, `0.667` meV, against the record's lightest mass `2.2404` meV: the recorded miss
    of MASSES1 (a factor `3.4`).
- **Paper statements made in this draft.** K-OBS (checked by the reviewer's enumeration; a gate is owed); K-T for
  Dirac masses, and the frozen circulant statement for Majorana ones; B2 (`L` moves 0 of 3 classes; checked on
  paper by the reviewer); the Fourier relation between the copy and class bases (checked by the reviewer for
  `l = 0, 1, 2`).
- The reviewer's arithmetic: `open2/keystone_review/checks.py` and `checks.out`.
- From the two frozen stakes: their whole disclosures, by reference.

## Prior art (credited; what was read, and at what depth)

**The rank-one ("democratic") mass matrix. CONVERGENT: the pattern is theirs.**

- Harari, Haut and Weyers, "Quark masses and Cabibbo angles", Phys. Lett. B 78, 459 (1978). INSPIRE record and
  abstract read. The abstract states a Cabibbo relation and a top mass near 14 GeV from a symmetric Higgs pattern;
  the later literature credits it as the first of the flavour-democracy line (Fritzsch and Xing 1996, ref. [1]).
  The paper itself was not opened.
- Fritzsch, "Weak-interaction mixing in the six-quark theory", Phys. Lett. B 73, 317 (1978); "Quark masses and
  flavor mixing", Nucl. Phys. B 155, 189 (1979). Catalogue records only.
- Fritzsch and Plankl, "Flavor democracy and the lepton-quark hierarchy", Phys. Lett. B 237, 451 (1990). INSPIRE
  abstract read: the hierarchy as a coherent-state phenomenon; "the violations of flavour democracy are relatively
  large".
- Koide, Phys. Rev. D 39, 1391 (1989) and Z. Phys. C 45, 39 (1989), as cited by Fritzsch and Xing; "A fermion-boson
  composite model of quarks and leptons", Phys. Lett. B 120, 161 (1983). Citations confirmed through reference
  lists; not opened.
- Kaus and Meshkov, Mod. Phys. Lett. A 3, 1251 (1988); Tanimoto, Phys. Rev. D 41, 1586 (1990); Branco,
  Silva-Marcos and Rebelo, Phys. Lett. B 237, 446 (1990). As cited by Fritzsch and Xing; not opened.
- Fritzsch and Xing, "Lepton mass hierarchy and neutrino oscillations", Phys. Lett. B 372, 265 (1996),
  hep-ph/9509389. **Full text read** (ar5iv). "In the 'democratic limit' only the third family of quarks and
  leptons" has mass. Charged leptons: `m_tau/3` times the all-ones matrix. Their leading mixing matrix `U` has
  third row `(1/sqrt 3, 1/sqrt 3, 1/sqrt 3)`, with `sin^2 2 theta = 1` (solar) and `8/9` (atmospheric). The
  neutrinos' democratic term is set to zero by hand, which the paper says avoids a "very unnatural" ratio.
- Fritzsch and Xing, "Mass and flavor mixing schemes of quarks and leptons", Prog. Part. Nucl. Phys. 45, 1 (2000),
  hep-ph/9912358. Sections 1 to 4.5 read (ar5iv): Eq. 4.44 (the democratic matrix), "of rank one", Eqs. 4.47 to
  4.51 (breaking, and `|V_cb|` from mass ratios). Section 5.2 and the reference list could not be reached.

**The row `(1,1,1)/sqrt 3`. Earlier than Fritzsch and Xing.**

- Cabibbo, "Time reversal violation in neutrino oscillation", Phys. Lett. B 72, 333 (1978). INSPIRE record read.
- Wolfenstein, "Oscillations among three neutrino types and CP violation", Phys. Rev. D 18, 958 (1978). INSPIRE
  abstract read: equal mixing of all three flavours.
- Harrison, Perkins and Scott, "Tri-bimaximal mixing and the neutrino oscillation data", Phys. Lett. B 530, 167
  (2002), hep-ph/0202074. arXiv record read.

**Three places and a `27 -> 3` problem: the string orbifold. CONVERGENT.**

- Dixon, Harvey, Vafa and Witten, "Strings on orbifolds", Nucl. Phys. B 261, 678 (1985), and part 2, Nucl. Phys. B
  274, 285 (1986). INSPIRE records and abstracts read.
- Ibanez, Kim, Nilles and Quevedo, "Orbifold compactifications with three families of SU(3) x SU(2) x U(1)^n",
  Phys. Lett. B 191, 282 (1987). INSPIRE abstract read: three generations from an orbifold with constant gauge
  background fields (Wilson lines). The `Z_3` orbifold's 27 fixed points cut to three is from the reviewer's
  memory; the abstract does not give the count. Their remedy is candidate N-d.
- Kobayashi, Nilles, Ploger, Raby and Ratz, "Stringy origin of non-Abelian discrete flavor symmetries", Nucl. Phys.
  B 768, 135 (2007), hep-ph/0611020. INSPIRE abstract read: flavour symmetries, `Delta(54)` among them, from the
  geometry of equivalent fixed places.
- Branco, Gerard and Grimus, "Geometrical T violation", Phys. Lett. B 136, 383 (1984). INSPIRE abstract read. De
  Medeiros Varzielas, King and Ross, "Neutrino tri-bi-maximal mixing from a non-Abelian discrete family symmetry",
  Phys. Lett. B 648, 201 (2007), hep-ph/0607045. arXiv abstract read: `Delta(27)`.
- **What this says about K.** `F_d` and the fine shift are the clock and shift matrices of three places. With the
  reversal they generate the `Delta(27)` and `Delta(54)` of that literature (the reviewer's statement; the group
  identification is not checked here and is owed as a count).

**Hierarchy as powers of one small breaking** (line Q's exponents). Froggatt and Nielsen, "Hierarchy of quark
masses, Cabibbo angles and CP violation", Nucl. Phys. B 147, 277 (1979). INSPIRE abstract read.

**A rank-one Dirac matrix and one light neutrino.** King, "Atmospheric and solar neutrinos with a heavy singlet",
Phys. Lett. B 439, 350 (1998), hep-ph/9806440. arXiv abstract read: a single heavy singlet with a seesaw mass of
about `0.05` eV for the atmospheric data. Line N's first statement is that mechanism; here its size is `0.667`
meV, not `0.05` eV.

**Mass set by where a fermion sits.** Arkani-Hamed and Schmaltz, "Hierarchies without symmetries from extra
dimensions", Phys. Rev. D 61, 033005 (2000), hep-ph/9903417. arXiv abstract read.

**What is convergent.** One massive family and two massless at leading order from a matrix with all entries equal;
the same matrix for up and down, so no mixing at that order; the second family and the mixing from its breaking;
the first family from a second breaking; a flavour symmetry that is the geometry of three equivalent places; a
count of 27 that must be cut to three. All of that is theirs. K arrives at it; it is credited to them.

**What is new here.** In the democracy programme the matrix is imposed: a permutation symmetry `S(3)_L x S(3)_R`
among three families that are put in. Here the flavour symmetry is the lattice's own: the three are copies the walk
has on a tripled lattice; the matrix is rank one because one read sits on one class of sites; the heavy family is
where the read sits; and up and down align because it is the same read. New also: K-T, that no read with a place
gives quark mixing, and K-OBS. The price is A1, one read, the tripled lattice and the ninefold.

**Radiative fermion masses. Credited for B5.**

- Weinberg, "Electromagnetic and weak masses", Phys. Rev. Lett. 29, 388 (1972). INSPIRE abstract read: masses that
  vanish at zeroth order and are finite higher-order effects.
- Georgi and Glashow, "Attempts to calculate the electron mass", Phys. Rev. D 7, 2457 (1973). Search summary only.
- Barr and Zee, "A new approach to the electron-muon mass ratio", Phys. Rev. D 15, 2652 (1977). INSPIRE abstract
  read. "Calculating the electron mass in terms of measured quantities", Phys. Rev. D 17, 1854 (1978). Search
  summary only.
- Balakrishna, "Fermion mass hierarchy from radiative corrections", Phys. Rev. Lett. 60, 1602 (1988). INSPIRE
  abstract read: generations take masses one at a time, with no horizontal symmetry.
- Dobrescu and Fox, "Quark and lepton masses from top loops", JHEP 0808:100 (2008), arXiv:0805.0822. arXiv abstract
  read: masses induced by top loops; no symmetry needed to tell the generations apart.
- Weinberg, "Models of lepton and quark masses", Phys. Rev. D 101, 035020 (2020), arXiv:2001.06582. Abstract read:
  only the third generation has mass at tree level; "masses for the second and first generations are produced
  respectively by one-loop and two-loop radiative corrections"; "So far, for various reasons, these models are not
  realistic."

**Lattice copies as generations, and why that programme stalled.**

- Kogut and Susskind's staggered fermions; Banks, Dothan and Horn, "Geometric fermions", Phys. Lett. B 117, 413
  (1982). INSPIRE abstract read: the Kähler-Dirac equation "may lead to a solution of the generation puzzle".
- Butt, Catterall, Pradhan and Toga, arXiv:2101.01026. Abstract read: four-fermion terms "require multiples of two
  flavors of KD field", that is eight Dirac or sixteen Majorana fermions in four dimensions.
- Golterman, "Staggered fermions", arXiv:2406.02906 (lecture notes; abstract read). Kronfeld, arXiv:0711.0699
  (title only). Taste breaking: search summaries of hep-lat/0406021 and the review literature.
- Schmelzer, hep-lat/0311009. Abstract read here; it does not mention generations. THREE-FAMILIES-1 quotes its
  full text.
- **Why it stalled, as read:** (1) the count is four, not three (a staggered field carries four tastes; a
  Kähler-Dirac field four Dirac spinors); (2) the tastes are exactly alike in the continuum, and what splits them
  is a lattice artifact of order `a^2` that vanishes there; (3) anomaly conditions ask for multiples the Standard
  Model does not have.
- **Where K stands against each.** (1) K's three is the diagonal `Z_3` of a tripled cubic lattice, the three is
  chosen with the tripling, and it comes with its own excess, the ninefold. (2) K's splitter is also an operator
  local in position (MOVING-READ-1 credits the convergence with taste breaking), and it has the same disease in
  the record's own words: T5, the rate goes to zero on an infinite lattice. (3) Each copy is a whole sixteen,
  anomaly-free by itself (GENERATIONS1).

**Measured values.** PDG 2024 (Navas et al., Phys. Rev. D 110, 030001): the CKM review and the quark and lepton
summary tables, opened as PDF text. Antusch, Hinze and Saad, arXiv:2510.01312v2: Eq. (4) and Table 2. NuFit-6.0,
arXiv:2410.05380: Table 1 and the `|U|` ranges. The last two were read through a fetch agent and again by the
reviewer.

**Owed before freeze:** rows in `PRIOR_ART.md` for each line above, each source opened before its row goes in, and
a line-by-line check of this section against it.

## The fair count (per `STEELMAN.md`, "counted fairly")

**The score is the research lead's to rule. It is not moved here.** Both options, with the argument:

- **Option 1 (the reviewer's): K-RANK-ONE does not change the score.** The row "three families" stays open until
  the ninefold is removed and the factor three is not put in. The argument: K does not give the count of three. It
  gives 27 states, 9 read and 18 not, and the 3 comes from choosing to triple (a lattice `n` times finer gives a
  diagonal `Z_n`).
- **Option 2 (the draft's): the row moves from open to partly**, by the table's rule that a candidate or a
  conditional result scores one half; `11.5` becomes `12.0` of 18. The argument: K is a candidate with a stated
  price. **If this is ruled, the smooth GUT's row moves by the same rule**: flavour democracy (one imposed
  symmetry, no ninefold) or a `Z_3` orbifold is a candidate of the same standing, so its `6.5` becomes `7.0`.

What does not change under either option:

| row | now | with K-RANK-ONE | why |
|---|---|---|---|
| top and bottom from tau | derived | derived, with a reason offered: one read, one class | the bottom's tree-level miss stands; the one rate holds only up to `3f` |
| other fermion masses, quark mixing, Higgs | input | input | the breaking is not derived. K says only that these are small, and that mixing needs a breaking of `F_d` |
| neutrino mass values | lightest derived; gap ratio frozen | unchanged | line N: the read's piece is not the leading order there, and K's coupling is outside the join's band |

**Costs, counted against the frame's column:**

- A1 and the choices C1 to C4 (assumed, not derived);
- one read (assumed);
- the tripled lattice (the copies are not on the record's own beat), and the factor three is chosen;
- the ninefold, with K-OBS standing against the simplest way of removing it;
- R-ONE (a rate read as a mass) and T5 (the rate vanishes on an infinite lattice);
- K's one rate gives the join's state `104.6` GeV against the band `172.4` to `243.8`;
- the tension with candidate E's single Dirac mass;
- large lepton mixing not derived.

**Shared confirmations count for all.** The heavy third family, the near-identity quark mixing and the size of the
second family are what the Standard Model takes as input and what flavour democracy fits. They confirm K no more
than they confirm those. K is separated from them only by a test of its own objects: the two runs, the ninefold,
and the breaking stakes.

## Kernel tier

Nothing in K's own table is a new computation: it reads the two runs. Every new computation named here runs on
**S1X, the driven and read walk** (contract being drafted at `open2/SPEC_S1X_DRAFT.md`; not present when this was
written), with Rust as the bit referee. No standalone instrument, and no script.

Owed to S1X, each to be staked first:

- K-OBS as a count (the `rho`-invariant subgroups of the 27 translations: expected 4, of orders 1, 3, 9, 27);
- the counts behind B2 (classes moved by `L`: expected 0 of 3; by the reversal: expected 2 of 3);
- the group generated by `F_d`, the fine shift and the reversal (the reviewer's `Delta(27)` and `Delta(54)`);
- the breaking candidates B1 to B9, on V-C with a placed read;
- the ninefold candidates N-a to N-d.

Owed to the engine's existing running (`holon-unify`, `masses.rs`): line Q's ratios at the record's own point
(`M_U`, tan beta near 49, partners at 1 to 3 TeV), printed by amendment before the freeze.

## What this stake does not claim

- That A1 is derived, or that `U(3k)` is the world's beat. MOVING-READ-1 says the same of itself.
- That K's classes are families in THREE-FAMILIES-1's sense. They are not, and no frozen row is touched.
- That the count of three is derived. It comes with the tripling and the read's shape.
- That the second and first families, the quark mixing angles, or any neutrino quantity are derived.
- That large lepton mixing is derived.
- That K-RANK-ONE is a hit. It is a check of premises; the pattern it explains was known.
- Any absolute mass.

## Open, and whose it is

**The research lead's to rule:**

1. **The title and the word "family"** (A2). The reviewer's title: "... read together, give one read class and two
   unread: a candidate for the families at leading order". The body already states that K's classes are not
   THREE-FAMILIES-1's families.
2. **The fair count** (A7): option 1 or option 2 above.
3. **Candidate E.** K's rank-one Dirac matrix against the record's single Dirac mass for all three, and K's
   `104.6` GeV against the join's band: which gives way. FIRST-HEAT-2's one line goes in its own amendment.
4. **The spatial reading of "coarsest".** Is the tripled lattice a cut the census (campaign 113) already counts?

**Answered by the review, and applied:** whether a class is a family (no, in the frozen sense); whether the screw
permutes the classes (it does not; the brief was wrong); whether T3' gives one rate for every word (only up to
`3f`); whether K should wait for AS2 (no; F3 holds on paper and G2 gates `K'`); the no-mixing statement (true for
Dirac masses, replaced by the frozen circulant statement for Majorana ones).

## What the review changed

- **A1.** "Every mixing angle is zero, in every sector, at every order" is replaced by K-T for Dirac masses and the
  frozen circulant statement for Majorana ones, in line M, the disclosure list and the open questions. Line N
  gains the two Majorana cases, both counted zero. "With `m_D` of rank one the light matrix is rank one whatever
  `M` is" is kept.
- **A2.** The body states that K's use of "family" is not THREE-FAMILIES-1's: C-FAMILY unmet, `F_d` failing F0' on
  the bare walk, and the out-of-scope sentence reaching a read's place. **The title is unchanged, pending the
  research lead's ruling.**
- **A3.** A section on what is convention, what is the read's shape and what is physical. "One read" and "C2 and C3
  set the count 1 of 3" are rows of "What K rests on".
- **A4.** The bar's convention is stated; a generic breaking moves the heavy eigenvalue at first order. The bar is
  said to be chosen after the values were seen, with the range over which no verdict changes. Lines Q and M are
  descriptions. "Would end K" is deleted, and the Q, M and N branch rows with it.
- **A5.** Point 3 carries the occupancy `3f` and the factors `1.33` and `1.14`. K-RANK-ONE checks points 1, 2 and
  4; point 3 is printed beside it and decides no branch.
- **A6.** The neutrino tension is stated at full width: candidate E's dependents, K's dependents, `104.6` GeV
  against JOIN-INPUTS-1's band, what survives on both sides, and NU-GAPS-1's three masses. The `104.6` GeV line is
  in the costs.
- **A7.** The score is not moved. Both options are written with the reviewer's argument. The costs gain "the factor
  three is chosen" and "one read".
- **B1.** NOT READ gains GA3 and the missing-`j` case. K-MAP-FAILS covers F0', F1, F2, F3 and F5. F3 on walk plus
  read is argued on paper. CS1 is context, not a premise.
- **B2.** B5 is "B6 at loop level", and says its number was written after pattern (b). K-T is a numbered statement.
  B8 (a second read) and B9 (channel (b)) are added.
- **B3.** Prior art added, each record opened through INSPIRE or arXiv: the string orbifold and Wilson lines;
  `Delta(27)` and `Delta(54)`; Cabibbo and Wolfenstein (1978) and Harrison, Perkins and Scott; Froggatt and Nielsen;
  King; Balakrishna; Dobrescu and Fox; Arkani-Hamed and Schmaltz; Gatto, Sartori and Tonin. "No flavour symmetry is
  imposed" now reads "the flavour symmetry is the lattice's own". K-OBS is said to cover subgroup identifications
  only, and N-d is added.
- **B4.** The neutrino masses use the record's gaps (NU-GAPS-1's `7.537e-5` and `2.511e-3`); the mixing ranges are
  NuFit-6.0's, and the difference is stated. The neutrino rows move to `0.1787`, `0.0447`, `0.0320`, `0.1733`,
  `0.0300`; the bar's no-change range therefore ends at `0.0300`, where the review, on NuFit-6.0's gaps, wrote
  `0.0298`.
- **B5.** The reversal is in B2, with its count.
- **B6.** The table header no longer puts the neutrino rows at `M_Z`. PDG's 90 % interval on `m_b` is distinguished
  from MASSES1's `+- 0.004`.
