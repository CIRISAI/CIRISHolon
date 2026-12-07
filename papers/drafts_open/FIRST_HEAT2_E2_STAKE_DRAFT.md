# FIRST-HEAT-2 E2 stake (DRAFT): the Dirac flavour structure from the keystone, and the other heavy states' washout of the excess

Campaign 117, candidate E, arm E2 (with campaigns 36 and 118). Drafted 2026-12-07. **DRAFT, reviewed once
(verdict: not ready), review applied; needs a second review; not frozen.** Not committed. No run has been made for this stake. Numbers marked **[arithmetic]** were done by the drafter in
`awk`; the instrument recomputes each.

FIRST-HEAT-2 left E2 owed: "A stated Dirac flavour structure is owed before E2 has a number." KEYSTONE-1
(`origin/unify/keystone1-stake:conformance/unify/KEYSTONE1_STAKE.md`, frozen 2026-12-07) states one: a read
with a place gives the three diagonal copies the class rates `(Gamma, 0, 0)`, a Dirac mass matrix of rank
one. The session lead reports that both of its input runs read as it expected: THREE-FAMILIES-1 outcome T with
C-TRIVIAL-TASTE, and MOVING-READ-1's AS1 with `(Gamma, 0, 0)` on 1296 of 1296 modes at `L = 12`. The drafter
has not opened either run's record. This stake takes the keystone's structure, derives the overlap E2 needs,
and stakes the read.

## The question

The heavy state that makes the excess, `N_1` at `M_1 = T*`, leaves its excess in one lepton direction `l_1`.
A lighter heavy state `N_j` that couples to leptons washes out the part of that excess lying along its own
direction `l_j`. **Under the keystone's rank-one Dirac matrix, what is the overlap `p_1j = |<l_1|l_j>|^2`,
what are the lighter states' couplings, and what fraction of the excess survives?**

## The closed form (the record's own washout, unchanged)

FIRST-HEAT-2 E2: the record's washout `W = (K/4) z^3 K1(z)` integrated over `z` gives `3 pi K / 8`
(`Int_0^inf z^3 K1 dz = 3 pi/2`); the flavoured form projects it on the overlap (Di Bari and Riotto,
arXiv:0809.2285, Eq. 21; Blanchet and Di Bari, arXiv:1211.0512, Eq. 23). For the excess of `N_1`:

```
E2 = Prod_{j : M_j < M_1, y_j != 0} [ (1 - p_1j) + p_1j exp(-(3 pi/8) K_j) ]
K_j = m~_j / m*,   m~_j = |(m_D)_j|^2 / M_j,   m* = 2.2404 meV / 2.864 = 0.78226 meV   [arithmetic]
```

`m*` is the record's own (`K = 2.864` for `m~ = m1 = 2.2404` meV; `22.3923 x 2.864 = 64.13`, the value
FIRST-HEAT-2 amendment 1 prints for the lightest). `m*` is a ratio of the washout and does not depend on the
Dirac coupling: it is `0.78226` meV in both columns below.

**Two columns for every K-dependent number.** The records give two values of the excess-maker's `K_1`:
FRAME-JOIN-1's `K_1 = 2.864` (`m_D = 205.1` GeV, `m~_1 = 2.2404` meV) and KEYSTONE-1's `K_1 = 0.745`
(`m_D = 0.601 x 174 = 104.6` GeV, `m~_1 = 104.6^2 / 1.8767e16 = 0.583` meV) **[arithmetic]**. The draft took
KEYSTONE-1's side on which light state partners the excess-maker and FRAME-JOIN-1's `K` for every number; that
pick is withdrawn from the arithmetic. **Which of the two holds is campaign 130; this stake reads both.** `(m_D)_j` is the column of the Dirac matrix for heavy mass
eigenstate `j`. The product is over states that couple; a state with no Yukawa coupling neither decays nor
inverse-decays and washes nothing.

**The bar for "protected"**, FIRST-HEAT-1's edge: `E2 >= 0.9977`. In the aligned case, with `p = 1`:
`Sum_j K_j <= (8/(3 pi)) (-ln 0.9977) = 1.9545e-3`, that is `Sum_j m~_j <= 1.529e-3` meV **[arithmetic]**.
For one washer with `p < 1` the factor is `(1 - p) + p exp(-(3 pi/8) K_j)` exactly, and protection needs
`p (1 - exp(-(3 pi/8) K_j)) <= 0.0023`.

## The overlap under rank one (derived; no run needed)

Rank one is `m_D = m u v^T`: `u` a unit vector in the lepton-doublet space, `v` a unit vector in the singlet
space. Let `U` diagonalise the heavy Majorana matrix `M` (`U^T M U = diag(M_j)`). In the heavy mass basis the
column for `N_j` is `m (U^T v)_j u`. **Every heavy state that couples at all couples to the same lepton
direction `u`.** So

```
p_1j = 1   for every pair of coupled states, whatever M is;
w_j  = |(U^T v)_j|^2,   K_j = (m^2 / m*) w_j / M_j,   Sum_j w_j = 1.
```

Rank one fixes the overlap at its aligned limit, the opposite of FIRST-HEAT-2's one-Dirac-mass structure (rank
three, orthogonal directions, `p = 0`). What it leaves open is how the Dirac vector `v` falls on the heavy mass
eigenstates, `w_j`, which is set by `M`.

## P-CM, the premise that fixes `M` (a premise, not a read)

KEYSTONE-1 line N states that the read's class relative to the self-paired class of the frozen circulant
statement (STAKE_PASS3: an `F`-invariant Majorana matrix pairs `l` with `-l`) "is a physical two-way choice, not
a label", and that "a Majorana term local in position is not covariant under `F_d` at all". The draft's C-M
argued that choice away by treating the class as a label; that argument is withdrawn. The choice is taken as a
premise, and its other side is staked beside it (P-PAIR, below).

**Premise P-CM:** the Majorana mass sits on the read's class, KEYSTONE-1's self-paired case, chosen; the two
other singlets are massless. No gate tests it; its test is owed.

**Open item, stops the freeze:** an operational definition of a read that produces a Majorana (`Delta L = 2`)
mass does not exist on the record. Staking it is owed before E2 can be frozen.

In the class basis, with the read on class `c`:

```
m_D = m e_c e_c^T,   M = M_c e_c e_c^T   (leading order)
```

Then `v = e_c` is a mass eigenstate: `w = (1, 0, 0)`.

**What P-CM gives, each in closed form:**

1. **E2 = 1 exactly.** The other two singlets have no Yukawa coupling (`w_2 = w_3 = 0`); they wash nothing.
   The excess is protected by the absence of coupling, not by orthogonality. E2 = 1 follows from P-CM by
   construction; it is not a hit.
2. **One coupled heavy state.** "Heaviest" has no content at leading order: `N_1` is the only state that
   decays to leptons. FIRST-HEAT-2's E1 read (E-SHORT, lightest short by `580`, middle by `10.8`) holds
   trivially: the other two make no excess (`Q_E = 0`).
3. **The join's relation is exact.** The light mass from the read is `m^2 / M_c = m~_1`: the state that makes
   the excess has `m~` equal to the light mass it gives. FRAME-JOIN-1's R2 identifies the two; under P-CM the
   identity is exact at the heavy scale. **The keystone's `0.667` meV against `m_D^2/M = 0.583` meV, accounted
   for:** `0.667` is `MASSES1_RESULTS.md`'s seesaw at `M* = 1.35e16` GeV (not `1.8767e16`) with the
   Weinberg-operator running `R_kappa = 0.824` to low energy: `104.6^2 x 0.824 / 1.35e16 = 0.668` meV
   **[arithmetic]**. The ratio `0.667/0.583 = 1.145` is `(1.8767/1.35) x 0.824 = 1.145`. At one heavy mass and
   one scale the two are identical under P-CM, as they must be: `m~_1 = 0.583` meV at `M_1 = 1.8767e16`, and
   the light mass it gives today is `0.583 x 0.824 = 0.480` meV. The open inconsistency is the heavy mass:
   MASSES1 places the heavy state at `1.35e16`, FIRST-HEAT-2 at `T* = 1.8767e16`; both are "the epoch".
4. **The textbook CP asymmetry is exactly zero.** It needs two coupled heavy states (`Im[(Y^dag Y)_1j^2]`,
   `j != 1`); P-CM has one. FIRST-HEAT-2's F0 ("one Dirac mass for all three gives exactly zero") extends to
   rank one with P-CM. The step order is the only source of the excess in both leading-order structures.
5. **The other two singlets have no mass and no coupling at leading order.** Their masses and couplings are set
   by whatever breaks rank one (below). Printed beside, deciding no branch: if they stay below 1 eV today and
   were populated at the first frame (FIRST-HEAT-3's S-TH), two decoupled Weyl fermions add
   `Delta N_eff = 2 (11/4)^(4/3)(3.909/228.75)^(4/3) = 0.0339` **[arithmetic]** to the gravitons' `0.0194`.

**The other side of the two-way choice, staked as its own premise:**

- **Premise P-PAIR:** the Majorana mass respects `F_d` and the read sits on a paired class (KEYSTONE-1's "read on
  a paired class"). No gate tests it; its test is owed. Then `M` pairs the read's class `c` with its partner
  `c'`, `M_cc' = M_P`; its eigenstates `(e_c +- e_c')/sqrt 2` have masses `+- M_P`, and `v = e_c` falls half
  and half on them: `w = (1/2, 1/2, 0)` on the pair, nothing on the self-paired state. **[arithmetic]**, with
  `M_P = T* = 1.8767e16` GeV:
  - `p = 1` for both coupled states (rank one);
  - each has `m~_+- = m^2 / (2 M_P)`: `1.120` meV, `K_+- = 1.432` (FRAME-JOIN-1 column); `0.2915` meV,
    `K_+- = 0.373` (KEYSTONE-1 column);
  - the light mass from the read is `m^2 (M^-1)_cc = 0`: FRAME-JOIN-1's relation `m~ = m1` fails at leading
    order;
  - no coupled state is lighter than the other, so E2's product is empty: **E2 = 1, formally**, with nothing
    below to wash; but the excess-maker is a degenerate pair of opposite-sign masses, one Dirac fermion, which
    conserves lepton number at leading order. Whether the record's step-order excess survives a
    lepton-number-conserving pair is not stated on the record; it is owed with P-PAIR's test.
- **R-GENERIC** (`M` with no structure, outside `F_d`): `p = 1` for every coupled state and
  `E2 = exp(-(3 pi/8) K_1 Sum_{j: M_j < M_1} (w_j/w_1)(M_1/M_j))`, that is
  `exp(-3.374 S)` with `K_1 = 2.864` and `exp(-0.8777 S)` with `K_1 = 0.745`, where
  `S = Sum_{j: M_j < M_1} (w_j/w_1)(M_1/M_j)` **[arithmetic]**. Protection (`E2 >= 0.9977`) needs
  `S <= 6.82e-4` and `S <= 2.62e-3` respectively.

## Carrier, instrument and kernel tier

The overlap, `E2`, and points 1 to 5 are **closed-form arithmetic** once the class of each neutral word is
read. The one thing a run decides is whether **both neutral words of the sixteen** (the doublet's neutral member
and the singlet) take the read's rates `(Gamma, 0, 0)` on **one** class. The keystone prints the spread of the
first-order rate over words beside K-RANK-ONE and decides no branch on it (its point 3); E2 decides on it for
these two words.

- **The run: S1X lane R**, the block lane (a density block on the momenta a plane read couples;
  `SPEC_S1X.md` appendix A, not yet a contract), GPU-native, bound by an amendment committed alone before E2's
  build. Bit referee: MOVING-READ-1's Rust instrument (referee-only under S1X section 0). It prints, per word,
  the 3-by-3 class-basis rate matrix, its singular values and its leading singular vector, at MOVING-READ-1's
  smallest decisive point (`L = 6`, place 0, `d = +3`) and at `L = 12`.
- **The closed forms** (the overlap identity, `E2`, the join identity, the CP identity, `Delta N_eff`): computed
  by the lane's host and by the referee; the two agree to every printed figure.
- Every build and run through the machine's scheduler:
  `grace-sched run ... cargo run --release -p <crate> --example <name> -- <arg>`.

## Gates (run before any read)

- **G-W1, the walk is MOVING-READ-1's.** Lane R reproduces AS1's class rates at `L = 6`, place 0, `d = +3`
  bit for bit against the referee, and AS1 (iii) at `L = 12` on every mode. *Plant:* a plane that drifts one
  fine cell per beat (MOVING-READ-1's G4 plant) must give three equal rates and fail AS1 (iii).
- **G-W2, per-word classes.** The per-word matrices sum to the all-word matrix AS1 reads, to the zero bar
  `100 phi`. *Plant:* the singlet's plane shifted by one fine cell must put the singlet on a different class
  from the doublet and must be reported as such.
- **G-O1, the overlap identity.** On 1,000 random complex symmetric `M` (eigenvalues spread over three
  decades) and random unit `u`, `v`: `|1 - p_1j| <= 1e-13` for every pair of coupled states, and
  `Sum w_j = 1` to `1e-14`. *Plant:* `m_D + 0.1 e_2 e_2^T` (rank two) must give a largest `|1 - p_1j|` over
  the 1,000 above `1e-3`, and must fail the `1e-13` bar.
- **G-O2, the washout integral.** `Int_0^inf z^3 K1(z) dz = 3 pi/2` to `1e-10`, and FIRST-HEAT-2's exponents
  `75.63` (`K = 64.2`) and `13.47` (`K = 11.43`) reproduced. *Plant:* `z^2 K1` in its place must give `2` and
  fail.
- **G-O3, the P-CM identities.** Under `w = (1, 0, 0)`: the light mass `m_D^T M^-1 m_D` equals `m~_1` to
  `1e-14` relative, and the one-loop asymmetry is `0` to `1e-16`. *Plants:* P-PAIR's `M` must give light mass
  `0` against `m~_1 != 0`; `w = (0.9, 0.1, 0)` with a relative phase `pi/4` must give a nonzero asymmetry above
  `1e-3` relative.
- **G-O4, the P-PAIR identities.** Under `M_cc' = M_P`: `w = (1/2, 1/2, 0)` to `1e-14`, the two masses equal
  and opposite to `1e-14` relative, the light mass from the read `0` to `1e-16` of `m^2/M_P`, and
  `m~_+- = m^2/(2 M_P)` in both columns. *Plant:* a diagonal entry `M_cc = 0.1 M_P` must split the pair and
  give a nonzero light mass above `1e-3` of `m^2/M_P`.

## Branches (exactly one, the first that applies)

The run reads one row. Each row prints what it says under each side of KEYSTONE-1's two-way choice; the choice
is a premise and the run does not decide it.

| branch | condition | under P-CM | under P-PAIR |
|---|---|---|---|
| **E2-NOT-READ** | any gate red or a plant unconvicted; or the per-word matrices not printed at the smallest decisive point. Named | nothing is read | nothing is read |
| **E2-NO-KEYSTONE** | KEYSTONE-1's own table fires anything other than K-RANK-ONE. Named | the structure this stake takes is not there; FIRST-HEAT-2's E2 stays owed as it was | the same |
| **E2-NOT-RANK-ONE** | K-RANK-ONE, but either neutral word's matrix fails rank one (a second singular value above the zero bar) | the neutral sector is not the keystone's; the singular values found are what a successor starts from | the same |
| **E2-WORDS-SPLIT** | both rank one, but on different classes, or one word's rate below the distinct bar | P-CM has no single class; E2 under P-CM has no number; R-GENERIC's form is printed with `w` unknown | the pair is not defined on one class; no number |
| **E2-ONE** | both neutral words rank one on the read's class, rates above the distinct bar | `p = 1` for the one coupled state, `w = (1, 0, 0)`, **E2 = 1 exactly**; points 1 to 5 hold; `K_1 = 2.864` or `0.745` (campaign 130) | `p = 1` for a degenerate coupled pair, `w = (1/2, 1/2, 0)`, `K_+- = 1.432` or `0.373`; E2's product empty (E2 = 1 formally); light mass from the read `0`; FRAME-JOIN-1's `m~ = m1` fails at leading order; the excess from a lepton-number-conserving pair owed |
| **E2-NO-ROW** | none of the above. Named | an amendment decides it | the same |

## Predictions, blind, with the expected outcome

- **Expected: E2-ONE.** Reason: the keystone's point 3 puts every word of the heavy family on one class (the
  words are timing labels of one field), and AS1 already reads `(Gamma, 0, 0)` on every mode.
- **Under E2-ONE and P-CM:** E2 = 1; the join relation `m~_1 = m_light` exact at the heavy scale; the textbook
  CP asymmetry zero; two singlets with no mass and no coupling at leading order. **E2 = 1 follows from P-CM by
  construction; it is not a hit. The run decides only whether the two neutral words share one class.**
- **Under E2-ONE and P-PAIR:** E2 = 1 formally, light mass from the read `0`, `K_+- = 1.432` (FRAME-JOIN-1) or
  `0.373` (KEYSTONE-1).
- **A derived constraint on the measured light masses' other source.** The keystone (line N) shows the read's
  rank-one Dirac matrix gives one massive light neutrino; the measured two gaps need another source. If that
  source is a type-I seesaw through singlets lighter than `M_1`, they couple with some overlap `p` to `u`, and
  `K_j = m_j/m*` for the light mass `m_j` they carry: `64.1` for `50.16` meV, `11.47` for `8.97` meV
  **[arithmetic]** (these use `m*` only and are the same in both columns). Each washer's factor is
  `(1 - p) + p exp(-(3 pi/8) K_j)`, with `exp(-75.5) = 1.6e-33` and `exp(-13.5) = 1.35e-6`, so each washes out
  the fraction `p` of the excess almost completely. Protection needs `p <= 2.30e-3` for either state
  **[arithmetic]**. At an overlap of one half, each leaves `E2 = 0.50`, and the two together `0.25`. **So the
  stake predicts: the source of the measured gaps is either not a type-I seesaw through singlets below `T*`, or
  its singlets lie above `M_1`, or they couple to lepton directions within `p <= 2.3e-3` of orthogonal to the
  read's.** The constraint is on the overlap, not a near-total washout: an order-one overlap removes about that
  fraction of the excess, not all of it.

## What changes when rank one is broken (KEYSTONE-1's B1 to B9; none preferred; printed, not staked)

Breaking enters E2 through two numbers: whether a lighter singlet gains a coupling (`w_j > 0`), and whether
that coupling lies along `u` (`p > 0`). K-T (the keystone's no-mixing statement) decides the second: a dose
keeps the Dirac matrix diagonal in the classes.

| candidate | coupling of the other singlets | overlap with `u` | E2 |
|---|---|---|---|
| B1 (the read's other places), B7 (a drifting plane), B8 (a second read), B9 (a spin-dependent channel) | yes, by dose | `0` while `M` stays diagonal in the classes (K-T) | `1`: protected by orthogonality above `1e12` GeV (Engelhard, Grossman, Nardi and Nir, hep-ph/0612187, Eq. 13) |
| B2 (the screw, the reversal), B3 (second order) | none on the exact object | | `1` |
| B4 (the `0.0205` counterterm) | only through an additive mass term, diagonal in the classes | `0` | `1` |
| **B6 (an inexact tripling), and B5 with B6 inside its loop** | yes, off-diagonal, size `delta` of the mismatch | nonzero | `~ exp(-(3 pi/8) delta^2 K_1 M_1/M_j)` |
| a Majorana matrix not diagonal in the classes (a second Majorana source) | spread over eigenstates | `1` (rank one holds) | R-GENERIC |

**Only a breaking of `F_d` (B6, alone or in B5's loop), or a second Majorana source, moves E2 off 1.**
**[arithmetic]** with `p = 1`, in both columns (`K_1 = 2.864`, FRAME-JOIN-1; `K_1 = 0.745`, KEYSTONE-1). Which of
the two holds is campaign 130; this stake reads both. Readings at the keystone's measured sizes of the breaking of
`F_d` (K-T: every quark mixing angle is one), `delta = |V_ub| = 3.82e-3`, `|V_cb| = 0.0411`, `|V_us| = 0.22431`:

| `M_1/M_j` | largest `delta` for `E2 >= 0.9977`, `K_1 = 2.864` | the same, `K_1 = 0.745` | E2 at `V_ub`, `V_cb`, `V_us`, `K_1 = 2.864` | the same, `K_1 = 0.745` |
|---|---|---|---|---|
| `22.39` (E's ratio) | `5.52e-3` | `1.08e-2` | `0.9989`, `0.880`, `0.022` | `0.9997`, `0.967`, `0.372` |
| `4` | `1.31e-2` | `2.56e-2` | `0.9998`, `0.977`, `0.507` | `0.9999`, `0.994`, `0.838` |
| `1` | `2.61e-2` | `5.12e-2` | `1.0000`, `0.994`, `0.844` | `1.0000`, `0.9985`, `0.957` |

These are readings on a spectrum no stake has fixed.

## What was already seen (disclosure)

- KEYSTONE-1 in full (frozen text); its lines Q, M, N and every measured value in them; its B1 to B9 table.
- `FIRST_HEAT2_STAKE.md` in full; `FIRST_HEAT2_RESULTS.md` (E1: E-SHORT, `580` and `10.8`);
  `FIRST_HEAT2_AMEND1.md`; from `first_heat2/RUN.txt` the G-E1, G-E2, G-E4 lines only.
- The session lead's report of the two keystone input runs (outcome T with C-TRIVIAL-TASTE; AS1 `(Gamma, 0,
  0)` on 1296 of 1296 modes at `L = 12`). Not opened.
- **[arithmetic], drafter's awk:** `m*`, the bar `1.9545e-3`, the exponents `75.63`, `13.47`, `75.55`; the
  breaking table; `p` limits; `Delta N_eff = 0.0339`; `m_D = 104.57` GeV and `m~ = 0.583` meV at
  `M = 1.8767e16` from the keystone's coupling `0.601`; `205.1^2/1.8767e16 = 2.2415` meV.
- At review: `MASSES1_RESULTS.md` lines 17 and 36 (the `0.667` meV seesaw row and its method), opened by the
  editor to account for `0.667` against `0.583`; KEYSTONE-1 line N re-read for the two-way choice.

## The records against each other (named; this stake resolves none)

- **The coupling.** FRAME-JOIN-1 and FIRST-HEAT-2's E table: `m_D = 205.1` GeV (coupling `1.179`), `m~_1 = m1 =
  2.2404` meV, `K_1 = 2.864`. KEYSTONE-1 line N: one rate `y_U = 0.601`, `m_D = 104.6` GeV, light piece `0.667`
  meV, which at `M_1 = 1.8767e16` gives `m~_1 = 0.583` meV, `K_1 = 0.745`. E2 = 1 under P-CM on either side; the
  excess the one coupled state makes does not (its `K` moves by a factor `3.8`). Which gives way is campaign 130
  (KEYSTONE-1 open item 3); this stake reads both columns.
- **Which light state the excess-maker gives.** FRAME-JOIN-1 R2: the lightest measured mass, `m1`. KEYSTONE-1:
  the read's one light state is the tau's partner, `0.667` meV (at `M* = 1.35e16` with `R_kappa = 0.824`; point 3), and
  the measured gaps come from another source.
  Under P-CM the excess-maker's light state is the read's.
- **FIRST-HEAT-2's E** rests on one Dirac mass for all three (rank three), which the keystone does not share.
  FIRST-HEAT-2 owes a one-line amendment saying so (KEYSTONE-1: "E is defined by a choice K does not share;
  E1's conclusion holds under K"); this stake supplies the reason E1's conclusion holds (point 2).

## Prior art (credited; depth stated)

- **The democratic, rank-one mass matrix.** CONVERGENT: Harari, Haut and Weyers, Phys. Lett. B 78, 459 (1978);
  Fritzsch and Xing, hep-ph/9509389 and hep-ph/9912358 (as read and credited in KEYSTONE-1).
- **A rank-one Dirac matrix and one light neutrino.** CONVERGENT: King, hep-ph/9806440 (as in KEYSTONE-1).
- **The aligned washout and its flavoured projection.** Blanchet and Di Bari, arXiv:1211.0512, Eq. 23; Di Bari
  and Riotto, arXiv:0809.2285, Eq. 21 (as cited in FIRST-HEAT-2). The overlap `p_1j = |<l_1|l_j>|^2` is
  their projector; rank one giving `p = 1` is a line of algebra on it.
- **Protection by orthogonality.** Engelhard, Grossman, Nardi and Nir, hep-ph/0612187, Eqs. 13 and 16.
- **`Delta L = 2` along one direction.** Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315, Sec. 4,
  case (a). Under P-CM the `Delta L = 2` washout of the excess along `u` is set by the read's light mass alone;
  named, not staked here (FIRST-HEAT-2, "Outside this stake").
- **The CP asymmetry needs two coupled states.** Covi, Roulet and Vissani, hep-ph/9605319 (form from memory,
  as in FIRST-HEAT-2 F0). Opened before freeze.
- **Flavour effects in leptogenesis, the projection on lepton directions.** CONVERGENT FINDINGS: Nardi, Nir,
  Roulet and Racker, hep-ph/0601084; Abada, Davidson, Josse-Michaux, Losada and Riotto, hep-ph/0601083;
  Vives, hep-ph/0512160. Cited from memory, to be read.

## What this stake does not claim

- That P-CM or P-PAIR is derived. Each is one side of KEYSTONE-1 line N's two-way choice, taken as a premise;
  R-GENERIC is printed beside them.
- Any light neutrino mass, gap, or mixing; any heavy mass other than `M_1 = T*`.
- That `Delta L = 2` and `Delta L = 1` washouts are included; every E2 value is in the decays-and-inverse-decays
  model.
- That the breaking table is a prediction: it is a set of readings until a KEYSTONE-2 stake fixes `delta` and
  the spectrum.

## Order of work (tasks, not durations)

1. Review once by a fresh agent, numerical checks off the staked point; fixes in one pass; freeze; commit alone.
2. Read KEYSTONE-1's own table from the two runs' records (its NOT READ to K-NO-ROW).
3. Amendment binding lane R's per-word print, committed alone; gates G-W1, G-W2, G-O1 to G-O3 with plants.
4. The read; the branch; the results file; FIRST-HEAT-2's one-line amendment on E.

## What the review changed

One adversarial review, verdict **not ready**. The pre-review text is kept beside this file as
`FIRST_HEAT2_E2_STAKE_DRAFT.as_reviewed.md`. Every number below was recomputed by the editor in `awk`.

1. **The `p` limits (draft lines 158 to 161).** The draft's own formula gives `E2 = (1 - p) + p exp(-x)`; the
   limits `3.05e-5` and `1.70e-4` came from linearising `exp(-p x)`. Recomputed: protection needs
   `p <= 2.30e-3` for either state (`exp(-75.5) = 1.6e-33`, `exp(-13.5) = 1.35e-6`); at overlap one half each
   leaves `E2 = 0.50`, both together `0.25`, not `4e-17`. Reproduced. The prediction is reworded to an overlap
   bound of `2.3e-3`.
2. **"Sum p K" (draft line 39)** holds only at `p = 1`; rewritten "with `p = 1`: `Sum K_j <= 1.9545e-3`", and
   the exact single-washer condition stated beside it.
3. **C-M against KEYSTONE-1 line N.** Confirmed on the frozen text: line N calls the read's class relative to the
   self-paired class "a physical two-way choice, not a label", and says a Majorana term local in position "is
   not covariant under `F_d` at all". C-M replaced by **Premise P-CM**; the other side staked as **Premise
   P-PAIR** with its own arithmetic (`w = (1/2, 1/2, 0)`, `K_+- = 1.432` / `0.373`, light mass `0`), its own
   gate G-O4, and its own column in the branch table, so exactly one row still fires per result. Open item
   added: no operational definition of a read that produces a `Delta L = 2` mass exists on the record.
4. **E2 = 1 by construction** under P-CM, stated as not a hit; the run decides only whether the two neutral
   words share one class.
5. **The silent pick of `K`.** A second column with `K_1 = 0.745` (`m_D = 104.6` GeV, `m~_1 = 0.583` meV)
   now sits beside R-GENERIC (`exp(-3.374 S)` / `exp(-0.8777 S)`), P-PAIR, and the breaking table (largest
   `delta` `1.08e-2`, `2.56e-2`, `5.12e-2`; readings `0.9997, 0.967, 0.372` at ratio `22.39`). Stated: which
   holds is campaign 130; this stake reads both. **Differs from the reviewer:** `m*` is not K-dependent. It is
   the washout's ratio, `0.78226` meV in both columns, and the `K_j` of the gaps' washers (`64.1`, `11.47`) are
   the same in both; only `K_1` moves.
6. **`0.667` against `0.583` meV, accounted for.** `0.667` is MASSES1's seesaw at `M* = 1.35e16` GeV with
   `R_kappa = 0.824`: `104.6^2 x 0.824 / 1.35e16 = 0.668` meV; the ratio `1.145 = (1.8767/1.35) x 0.824`. At one
   heavy mass and one scale P-CM makes them identical. The open inconsistency that remains is the heavy mass
   itself: `1.35e16` (MASSES1) against `T* = 1.8767e16` (FIRST-HEAT-2).
7. **Prior art** added as convergent findings, cited from memory, to be read: Nardi, Nir, Roulet and Racker,
   hep-ph/0601084; Abada et al., hep-ph/0601083; Vives, hep-ph/0512160. Harari, Haut and Weyers was already
   credited (as read in KEYSTONE-1); left as it was.
8. **Header** set to "DRAFT, reviewed once (verdict: not ready), review applied; needs a second review; not
   frozen".
9. **Editor's own correction:** the draft's `V_us` readings used `0.22431` while printing `0.224`; the table now
   prints `0.22431`.

**Open items that still stop a freeze:** an operational definition of a read that gives a Majorana
(`Delta L = 2`) mass, staked; P-CM's and P-PAIR's tests, owed; under P-PAIR, whether the record's step-order
excess survives a lepton-number-conserving pair; the heavy mass at the epoch (`1.35e16` against `1.8767e16`);
a second review.
