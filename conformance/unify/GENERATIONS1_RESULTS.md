# GENERATIONS1 results: the doublers of the walk, and whether they come in threes

Stake: `GENERATIONS1_STAKE.md` (with its CORRECTION of 2026-11-30, committed before any code ran). Module
`engine/crates/holon-unify/src/generations.rs`, tests `engine/crates/holon-unify/tests/generations.rs` (16 tests,
all pass; the rest of `holon-unify` still passes). Everything is exact: integers at the zone corners, rationals
elsewhere, dual numbers for the Jacobian. Reproduce: `cargo test --release -p holon-unify --test generations -- --nocapture`.

## The result

**The walk has 8 Weyl nodes, 4 of each chirality (4 Dirac species). They fall into 2 orbits of 4 under the exact
symmetries that keep the chirality (the two chiralities), and into 4 pairs under the ones that keep chirality and
quasi-energy. They do not group in threes: no exact symmetry of the walk has an orbit of size 3, because the exact group
is a 2-group of order 64. The three axes give a factor `2^3` (three independent doublings), not a multiplet of three.**
A triple of size 3 appears only when the three axes enter symmetrically; that step has orbits 1, 3, 3, 1. The split order of
the walk is what removes it.

N1 met. N2 met (2 orbits of 4 under `G_chi`, and every other count as staked). N3 met (no family of size 3; the
symmetric step does group in threes). The CORRECTION to the stake was found on paper before the first run; no number
here was changed to fit.

## N1: the nodes (walk of the record, order 1, 2, 3)

| corner (q1,q2,q3) | quasi-energy | chirality | speed |
|---|---|---|---|
| (0,0,0) | 0 | +1 | 1 |
| (pi,pi,0) | 0 | -1 | 1 |
| (pi,0,pi) | 0 | +1 | 1 |
| (0,pi,pi) | 0 | -1 | 1 |
| (pi,0,0) | pi | +1 | 1 |
| (0,pi,0) | pi | -1 | 1 |
| (0,0,pi) | pi | +1 | 1 |
| (pi,pi,pi) | pi | -1 | 1 |

8 nodes, 4 + and 4 -, sum 0 (Nielsen-Ninomiya); 4 at quasi-energy 0 (two +, two -) and 4 at pi (two +, two -). There are
no other nodes: a node needs `|c_1 c_2 c_3| = 1`, which is every `|cos q_j| = 1` (checked exactly on a rational grid for
all six orders). `J^T J = 1` at all 8: speed one cell per frame in every direction, and `cos omega = c_1 c_2 c_3` is the same
at all 8. **The chirality of a node is the sign of `cos q_2`**, the axis stepped second, for every one of the six orders
(it is `sign cos q_b` for order `(a,b,c)`). The signs in `LOOP.md` (taken from `det J` of `v`) agree with the effective
chirality on the four quasi-energy-0 corners and are opposite on the four quasi-energy-pi corners; this table uses the
effective one (the handedness of `H = eps + s v.sigma`).

Plants: the naive lattice fermion has **8 doublers in 3D** (4 +, 4 -) and **16 in 4D** (8 +, 8 -; by number of pi's
1, 4, 6, 4, 1), found by the same node finder. The walk's 8 is the 3D count: one doubling per axis.

## N2: orbits of the 8 corners under the exact symmetries

An element is exact when `U(Pq + pi n) = eta V U(q)^tau V^-1` for one constant spin rotation `V` (tested on 40 rational
points, `R` solved exactly and required orthogonal, determinant +1). Of the 48 x 8 x 2 x 2 candidate elements, **exactly 64
are exact** for the walk: the 8 sign flips `q_j -> -q_j` times the 8 pi-shifts, no permutation. The shifts are
`U(q + pi e_1) = -s_1 U s_1`, `U(q + pi e_3) = -U`, `U(q + pi e_2) = -s_3 U^-1 s_3` (each confirmed). Each element
multiplies a node's chirality by `tau det P` and shifts its quasi-energy by `pi` iff `eta = -1` (checked on all 64 x 8).

| group | orbits on 8 corners | sizes |
|---|---|---|
| `G0` (fix the walk) | 8 | 1 each |
| `G_{chi,eps}` (same chirality and quasi-energy) | 4 | 2, 2, 2, 2: {000, pi0pi}, {pi00, 00pi}, {0pi0, pipipi}, {pipi0, 0pipi} |
| `G_chi` (same chirality) | **2** | 4, 4: the corners with `q_2 = 0` and with `q_2 = pi` |
| `G_full` (every exact element) | 1 | 8 |

Of the candidate counts 1, 2, 3, 4: 1, 2 and 4 are realised by a named group; **3 is realised by none**. All six orders and
the symmetric step give the same counts under `G_chi` (2 orbits of 4), so N2 alone does not separate the walk from the
symmetric step; N3 does.

## N3: a family of size 3?

**No, for the walk.** The exact group is `Z_2^6` (every element has identity permutation: `is_two_group`), so every orbit has
1, 2, 4 or 8 corners; an orbit of 3 cannot occur. The `1 + 3 + 3 + 1` structure (corners by number of pi's) exists only in
the spectrum, where `S_3` acts. In the walk the weight-1 triple `{(pi,0,0), (0,pi,0), (0,0,pi)}` has chiralities (+, -, +)
and quasi-energy pi; the weight-2 triple `{(pi,pi,0), (pi,0,pi), (0,pi,pi)}` has (-, +, -) and quasi-energy 0. The nodes of a
triple differ in chirality, and no exact map relates them.

**Plant (symmetric order): grouped in threes.** The single-exponent Cayley step `(1 - i h.sigma/2)/(1 + i h.sigma/2)`,
`h = (sin q_1, sin q_2, sin q_3)`, has all 48 x 8 = 384 signed-permutation-and-shift elements exact (the transpositions with
the time relation), 8 nodes all at quasi-energy 0, and `G0` orbit sizes **1, 3, 3, 1**, with chirality constant on each
triple (the weight-1 triple is all -, the weight-2 triple all +). So making the three axes enter symmetrically produces
exactly the prediction; the split order is what destroys it. Plant (six orders): each of the six splits has the same 64
exact elements, `G0` orbits `1^8`, `G_chi` orbits 4 + 4: the order only chooses which axis carries the chirality.

## What this says about the number of generations

- **From the doublers: no.** The walk has 4 Dirac doublers, which the frame already has to remove or decouple (as in
  `LOOP.md` and `FORCES.md`); they are copies related by the exact pi-shifts (`G_full` has one orbit), they do not form
  3 families, and the exact group admits no order-3 element. The factor `2^3` is the number of axes as an exponent.
  Karsten-Smit (the doubler count `2^d`) and Nielsen-Ninomiya (zero total chirality) are reproduced, and the staggered
  analogue (Kogut-Susskind: 16 doublers in 4D reduce to 4 tastes): quotienting the walk by its unitary orientation-
  preserving pi-shifts (axes 1 and 3, order 4 on the corners) leaves 8 / 4 = 2 nodes, one of each chirality, one Dirac
  species. Convergent findings, credited.
- **Anomaly cancellation: no.** One generation (15 Weyl states, `charges::STANDARD_MODEL`) satisfies all six conditions
  of CHARGES1, the conditions are linear in the number of copies, and `k = 1..8` copies all vanish (the Witten count is
  4 doublets per generation, even). Anomalies alone do not force three.
- **Kobayashi-Maskawa: yes, for the observed CP violation.** An `n`-generation mixing matrix has `n(n-1)/2` angles and
  `(n-1)(n-2)/2` physical phases: (angles, phases) = (0,0), (1,0), (3,1), (6,3), (10,6), (15,10) for `n = 1..6`; the first
  phase is at `n = 3` (exact integers). **The frame's matter excess needs no CP phase: it comes from the step order**
  (`FRAME.md`; the two orders agree exactly when the reads do not change). The consequence for KM: the frame removes the
  cosmological motive for a quark-mixing phase, but the laboratory CP violation (kaons, B mesons) is the one phase of the
  three-generation matrix and is untouched, so KM's `n >= 3` stands for the observed quark sector and the frame neither
  adds to it nor weakens it. Credit: Kobayashi and Maskawa (1973), convergent.

## Where this leaves "why three"

The walk's own structure does not give three: the count it gives is 8 Weyl nodes = `2^3`, with orbits 2 and 4 and none of
size 3. Of the three standard routes, the doubler route and the anomaly route are negative here, and the CP route gives
`n >= 3` as a lower bound for the observed quark mixing, not `n = 3`. Nothing in the walk bounds `n` from above. The
open piece is a source of a Z_3: nothing in the exact group has one, and the symmetric step shows what would be needed
(an exact cyclic permutation of the three axes, which the split order forbids).
