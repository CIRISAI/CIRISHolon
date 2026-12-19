# FIRST-HEAT-2 E2 stake (DRAFT): the Dirac flavour structure from the keystone, and the other heavy states' washout of the excess

Campaign 117, candidate E, arm E2 (with campaigns 36 and 118). Drafted 2026-12-07. Not reviewed, not frozen,
not committed. No run has been made for this stake. Numbers marked **[arithmetic]** were done by the drafter in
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
FIRST-HEAT-2 amendment 1 prints for the lightest). `(m_D)_j` is the column of the Dirac matrix for heavy mass
eigenstate `j`. The product is over states that couple; a state with no Yukawa coupling neither decays nor
inverse-decays and washes nothing.

**The bar for "protected"**, FIRST-HEAT-1's edge: `E2 >= 0.9977`. In the aligned case that is
`Sum_j p_1j K_j <= (8/(3 pi)) (-ln 0.9977) = 1.9545e-3`, that is `Sum p m~ <= 1.529e-3` meV **[arithmetic]**.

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

## C-M, the construction that fixes `M` (stated; a construction, not a read)

The keystone rests on **one read** ("What K rests on": one read, assumed). C-M carries that to the singlet's
Majorana mass: **the read that gives the Dirac mass gives the Majorana mass, on the same class.** With the
origin at the read's place (the class is a label, keystone point 4), a Majorana bilinear on the read's class is
invariant under `F_d`, so the read's class is the self-paired class of the frozen circulant statement
(STAKE_PASS3: an `F`-invariant Majorana matrix pairs `l` with `-l`). In the class basis, with the read on class
`c`:

```
m_D = m e_c e_c^T,   M = M_c e_c e_c^T   (leading order)
```

Then `v = e_c` is a mass eigenstate: `w = (1, 0, 0)`.

**What C-M gives, each in closed form:**

1. **E2 = 1 exactly.** The other two singlets have no Yukawa coupling (`w_2 = w_3 = 0`); they wash nothing.
   The excess is protected by the absence of coupling, not by orthogonality.
2. **One coupled heavy state.** "Heaviest" has no content at leading order: `N_1` is the only state that
   decays to leptons. FIRST-HEAT-2's E1 read (E-SHORT, lightest short by `580`, middle by `10.8`) holds
   trivially: the other two make no excess (`Q_E = 0`).
3. **The join's relation is exact.** The light mass from the read is `m^2 / M_c = m~_1`: the state that makes
   the excess has `m~` equal to the light mass it gives. FRAME-JOIN-1's R2 identifies the two; under C-M the
   identity is exact.
4. **The textbook CP asymmetry is exactly zero.** It needs two coupled heavy states (`Im[(Y^dag Y)_1j^2]`,
   `j != 1`); C-M has one. FIRST-HEAT-2's F0 ("one Dirac mass for all three gives exactly zero") extends to
   rank one with C-M. The step order is the only source of the excess in both leading-order structures.
5. **The other two singlets have no mass and no coupling at leading order.** Their masses and couplings are set
   by whatever breaks rank one (below). Printed beside, deciding no branch: if they stay below 1 eV today and
   were populated at the first frame (FIRST-HEAT-3's S-TH), two decoupled Weyl fermions add
   `Delta N_eff = 2 (11/4)^(4/3)(3.909/228.75)^(4/3) = 0.0339` **[arithmetic]** to the gravitons' `0.0194`.

**The two alternatives to C-M, labelled, each closed form:**

- **R-PAIR** (`M` is `F_d`-invariant from another source, and the read sits on a paired class): `v` falls
  half and half on a degenerate pair of opposite-sign masses, `w = (0, 1/2, 1/2)`; the light mass from the read
  is `m^2 (M^-1)_cc = 0`. FRAME-JOIN-1's relation `m~ = m1` fails at leading order; E2 has no hierarchy to act
  on (the excess-maker and the washer are one pseudo-Dirac pair).
- **R-GENERIC** (`M` with no structure): `p = 1` for every coupled state and
  `E2 = exp(-(3 pi/8) K_1 Sum_{j: M_j < M_1} (w_j/w_1)(M_1/M_j))` with `K_1 = 2.864`.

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
- **G-O3, the C-M identities.** Under `w = (1, 0, 0)`: the light mass `m_D^T M^-1 m_D` equals `m~_1` to
  `1e-14` relative, and the one-loop asymmetry is `0` to `1e-16`. *Plants:* R-PAIR's `M` must give light mass
  `0` against `m~_1 != 0`; `w = (0.9, 0.1, 0)` with a relative phase `pi/4` must give a nonzero asymmetry above
  `1e-3` relative.

## Branches (exactly one, the first that applies)

| branch | condition | what it says |
|---|---|---|
| **E2-NOT-READ** | any gate red or a plant unconvicted; or the per-word matrices not printed at the smallest decisive point. Named | nothing is read |
| **E2-NO-KEYSTONE** | KEYSTONE-1's own table fires anything other than K-RANK-ONE. Named | the structure this stake takes is not there; FIRST-HEAT-2's E2 stays owed as it was |
| **E2-NOT-RANK-ONE** | K-RANK-ONE, but either neutral word's matrix fails rank one (a second singular value above the zero bar) | the neutral sector is not the keystone's; the singular values found are what a successor starts from |
| **E2-WORDS-SPLIT** | both rank one, but on different classes, or one word's rate below the distinct bar | C-M has no single class; E2 under C-M has no number; R-GENERIC's form is printed with `w` unknown |
| **E2-ONE** | both neutral words rank one on the read's class, rates above the distinct bar | under C-M: `p = 1` for the one coupled state, `w = (1, 0, 0)`, **E2 = 1 exactly**; points 1 to 5 hold |
| **E2-NO-ROW** | none of the above. Named | an amendment decides it |

## Predictions, blind, with the expected outcome

- **Expected: E2-ONE.** Reason: the keystone's point 3 puts every word of the heavy family on one class (the
  words are timing labels of one field), and AS1 already reads `(Gamma, 0, 0)` on every mode.
- **Under E2-ONE and C-M:** E2 = 1; the join relation `m~_1 = m_light` exact; the textbook CP asymmetry zero;
  two singlets with no mass and no coupling at leading order.
- **A derived constraint on the measured light masses' other source.** The keystone (line N) shows the read's
  rank-one Dirac matrix gives one massive light neutrino; the measured two gaps need another source. If that
  source is a type-I seesaw through singlets lighter than `M_1`, they couple with some overlap `p` to `u`, and
  `K_j = m_j/m*` for the light mass `m_j` they carry: `64.1` for `50.16` meV, `11.47` for `8.97` meV
  **[arithmetic]**. Protection needs `p <= 3.05e-5` and `p <= 1.70e-4` respectively. At an overlap of one half,
  the heavier of the two leaves `E2 = exp(-37.8) = 4e-17`. **So the stake predicts: the source of the measured
  gaps is either not a type-I seesaw through singlets below `T*`, or its singlets lie above `M_1`, or they
  couple to lepton directions orthogonal to the read's to `3e-5`.** This is the sharpest consequence of E2 and
  the one a reviewer should attack first.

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
**[arithmetic]** with `p = 1` and `K_1 = 2.864`: the largest `delta` that keeps E2 above `0.9977` is
`5.52e-3` at `M_1/M_j = 22.39` (E's ratio), `1.31e-2` at `4`, `2.61e-2` at `1`. Readings at the keystone's
measured sizes of the breaking of `F_d` (K-T: every quark mixing angle is one), at `M_1/M_j = 22.39`:
`delta = |V_ub| = 3.82e-3` gives `0.9989`; `|V_cb| = 0.0411` gives `0.880`; `|V_us| = 0.224` gives `0.022`. At
`M_1/M_j = 4`: `0.9998`, `0.977`, `0.507`. These are readings on a spectrum no stake has fixed.

## What was already seen (disclosure)

- KEYSTONE-1 in full (frozen text); its lines Q, M, N and every measured value in them; its B1 to B9 table.
- `FIRST_HEAT2_STAKE.md` in full; `FIRST_HEAT2_RESULTS.md` (E1: E-SHORT, `580` and `10.8`);
  `FIRST_HEAT2_AMEND1.md`; from `first_heat2/RUN.txt` the G-E1, G-E2, G-E4 lines only.
- The session lead's report of the two keystone input runs (outcome T with C-TRIVIAL-TASTE; AS1 `(Gamma, 0,
  0)` on 1296 of 1296 modes at `L = 12`). Not opened.
- **[arithmetic], drafter's awk:** `m*`, the bar `1.9545e-3`, the exponents `75.63`, `13.47`, `75.55`; the
  breaking table; `p` limits; `Delta N_eff = 0.0339`; `m_D = 104.57` GeV and `m~ = 0.583` meV at
  `M = 1.8767e16` from the keystone's coupling `0.601`; `205.1^2/1.8767e16 = 2.2415` meV.

## The records against each other (named; this stake resolves none)

- **The coupling.** FRAME-JOIN-1 and FIRST-HEAT-2's E table: `m_D = 205.1` GeV (coupling `1.179`), `m~_1 = m1 =
  2.2404` meV, `K_1 = 2.864`. KEYSTONE-1 line N: one rate `y_U = 0.601`, `m_D = 104.6` GeV, light piece `0.667`
  meV, which at `M_1 = 1.8767e16` gives `m~_1 = 0.583` meV, `K_1 = 0.745`. E2 = 1 under C-M on either side; the
  excess the one coupled state makes does not (its `K` moves by a factor `3.8`). Which gives way is the research
  lead's (KEYSTONE-1 open item 3).
- **Which light state the excess-maker gives.** FRAME-JOIN-1 R2: the lightest measured mass, `m1`. KEYSTONE-1:
  the read's one light state is the tau's partner, `0.667` meV, and the measured gaps come from another source.
  Under C-M the excess-maker's light state is the read's.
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
  case (a). Under C-M the `Delta L = 2` washout of the excess along `u` is set by the read's light mass alone;
  named, not staked here (FIRST-HEAT-2, "Outside this stake").
- **The CP asymmetry needs two coupled states.** Covi, Roulet and Vissani, hep-ph/9605319 (form from memory,
  as in FIRST-HEAT-2 F0). Opened before freeze.

## What this stake does not claim

- That C-M is derived. One read giving the Majorana mass on its own class is the keystone's "one read"
  carried one step; R-PAIR and R-GENERIC are its alternatives, each printed.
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
