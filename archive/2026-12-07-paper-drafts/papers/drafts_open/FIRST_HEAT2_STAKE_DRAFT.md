# FIRST-HEAT-2 stake (DRAFT, not reviewed, not frozen): what the excess runs from

Campaigns 55, 74 and 80 of `CAMPAIGNS.md`; question 4 of `STEELMAN.md` ("The first heat"). Drafted
2026-12-06, after `FIRST_HEAT1_RESULTS.md` and `FIRST_HEAT1_AMEND1.md`, while FH4 is being read under
amendment 1. The drafter has not opened the FIRST-HEAT-1 tables (`first_heat1/table_*.txt`) or any
FH4 output, and has run no walk. Every number below is either on the record (cited) or is
arithmetic done for this draft (marked **[draft arithmetic]**; seconds of `python3 -P`, to be
redone in Rust by the instrument before any read). Arithmetic on the two-flavour toy's walk and on
textbook cosmology; the walk's size is transferred to the universe no further than FRAME-JOIN-1
already transfers it.

## The question

The research lead's words: "The question is not 'does not run from a bath alone', it is 'what does
it run from?'"

The mechanism makes the excess from heavy states at `M = T*`: `1.8767e16` GeV at one Planck length
per cell, `6.4268e15` GeV at the measured width `3.53` (tan beta 50, `CELL_WIDTH1_RESULTS.md`). It
works when those heavy states are in equilibrium at the start (the record's `z0 = 0.01`,
`N = N_eq`). FIRST-HEAT-1 found that a start from an empty bath at `T_max = 4.8e15` GeV reverses
the sign on the fixed-duration frames (FH2, both rows DEPARTS with a sign flip).

`T_max` is not a measurement of the bath. It is the hottest bath that **instant reheating after
inflation** allows, given `r < 0.036` (BICEP/Keck, arXiv:2110.00483). It rests on four
assumptions, which this stake names so that each can be tested:

- **(i)** tensor modes obey general relativity's vacuum formula at horizon exit,
  `P_t = 2 H^2 / (pi^2 M_red^2)`;
- **(ii)** they start in the vacuum (no excited or thermal tensor state);
- **(iii)** the null energy condition holds, so `H` does not grow between the pivot's exit and
  the bath;
- **(iv)** the pivot scale's tensors are made before the bath exists (an epoch with superhorizon
  growth, inflation or its like, precedes the hot era).

Under (i) to (iv), a bath at temperature `T` implies, **[draft arithmetic]** and as the exact
inverse of the record's `T_max`,

`r >= r_equiv(T) = 0.036 (T / T_max)^4`,

because `H` at exit is at least the radiation `H` at `T`. So the record's `T*/T_max` of `3.91` is
the statement `r_equiv = 8.5`, `237` times the bound; at the measured width it is `0.117`, `3.3`
times the bound. Each candidate below either supplies the heavy states without that bath, or
breaks one of (i) to (iv) and says how.

## The candidates, smallest decisive first

| order | candidate | what decides it | what it costs | can it run now? |
|---|---|---|---|---|
| 0 | **E. The lightest of a hierarchical heavy spectrum** (added after the data; see its disclosure) | one walk cell: `A` at `K = 64.2`, `kappa = 0.802`, `z0 = 0.175`, bath-filled start, against the `A` the fixed point needs there (`0.578`) | one direct cell on `edges_tau`, two starts, rungs 64/128/256 | yes: `first_heat.rs` already builds this cell; its `K = 64.2` tables failed G6, so the cell is rerun directly at higher rungs |
| 1 | **D. The frame spacing** | a ruling from the record's own definition of a frame, plus one zero-start run on the conformal ladder | no new physics; one walk table | yes: the ladders exist (`edges_tau`, `edges_lin`, `edges_geo`) |
| 2 | **C. A non-thermal source** | FH4 (being read now): the sign of `A_1` and `N_req`; then the yield of each named source, in arithmetic | FH4 is already run; the source yields are formulas | partly: FH4 yes; the source needs a stated field, which the record does not have |
| 3 | **A. The walk's own first frames** | arithmetic: the temperature and `z` at the first frame, the heavy-state population there, and the thermal-graviton `Delta N_eff` it predicts | one start-point run on the record's walk; the rest is arithmetic | yes for the abundance; but A is only allowed if B allows a bath above `T_max` |
| reported | **F. Step order against the CP phase** (reported, not staked as a run; one identity, F0, may be staked) | whether any measurable quantity separates the two excesses for the same spectrum | F0 is pencil plus a seconds-long check; the measurable separation is B's arithmetic | F0 yes; the measurable separation adds nothing B does not already need |
| 4 | **B. The frame's epoch in place of inflation (campaign 55, arm b)** | the tensor power the walk's own early epoch puts at the pivot, against `7.56e-11` | a defined early expansion history and a tensor vacuum on the walk; neither exists on the record | **no**: blocked, stated below |

E is first because one walk cell decides it, with a margin of about two orders of magnitude
expected either way, and because it is the only candidate that puts a heavy state below `T_max`
with the record's own inputs. D is next because it decides whether FIRST-HEAT-1's reversal is the
frame's own finding or a property of a ladder the frame does not use; it needs no new physics. C is second because its
decisive number, FH4, is already being read. A and B are one question seen from two ends: A says
the walk's first frame puts the heavy states in equilibrium at `z ~ 0.01` by itself, B says
whether the CMB permits that bath at all. B is the crux and the record cannot yet compute it.

---

## Candidate E: the lightest of a hierarchical heavy spectrum

**Disclosure first.** This candidate was proposed by the session lead after FIRST-HEAT-1's read,
with every FH1 and FH2 number seen (`FIRST_HEAT1_RESULTS.md`), and added to this draft after the
rest of it was written. It is staked here knowing those numbers, and says so.

**Mechanism.** If the three heavy states share one Dirac mass, the seesaw `m_i = m_D^2 / M_i` makes
the heavy spectrum the inverse of the light one, so the heavy state paired with the heaviest light
neutrino is the lightest heavy state, `22.39` times below the one the record uses. In textbook
leptogenesis it is the lightest heavy state that sets the final excess at strong washout, and here
it sits below `T_max`, where a bath at the reheating ceiling fills it.

**Which heavy state the record has used.** The heaviest of the three. FRAME-JOIN-1 R2
(`FRAME_JOIN1_STAKE.md` line 42): the joining relation is a seesaw mass with a unit Dirac Yukawa,
`m1 = v^2 / M*`, it identifies that mass with the lightest light neutrino, and so the heavy state
that sets `M* = T*` has washout `m~ = m1`, `K = 2.864`. With one Dirac mass for all three, the
state paired with `m1` is the heaviest. The `m2` row (`K = 11.43`) was a labelled secondary; the `m3`
row (`K = 64.2`) "is not run" there. The excess, `T*`, the frame count `n*` and the joining relation
are all tied to that one state.

**The one-Dirac-mass assumption, stated as a choice.** The record fixes one Dirac mass only for
the state the join reads (`m_D = v` with unit Yukawa; JOIN-INPUTS-1 allows `m_D` from `172.4` to
`243.8` GeV for that state). Giving the other two states the same `m_D` is a choice this stake
makes to define E; nothing on the record requires it. With hierarchical Dirac masses (as for the
up quarks in SO(10)) the heavy spectrum is different and E as stated does not arise. The light-mass
ratios used are NU-GAPS-1's frozen rule, `1 : 4.002 : 22.3923` (`NU_GAPS1_STAKE.md`, R1, with
`m1 = 2.2404` meV), not yet tested against a measurement.

**The spectrum. [draft arithmetic]** With `M1 = 1.8767e16` GeV (the record's `T*`, `a = 1`):
`m_D = (m1 M1)^(1/2) = 205.1` GeV, inside JOIN-INPUTS-1's band. Then:

| state | light partner | `K` | `M` (GeV) | `M / T_max` | `n'` at `T = M` | `kappa` | `A` the fixed point needs, `n' eta / (a d)` |
|---|---|---|---|---|---|---|---|
| heaviest (the record's) | `m1` | `2.864` | `1.877e16` | `3.910` | `1.686e4` | `0.0358` | `1.153e-3` (the record's root) |
| middle | `m2` | `11.43` | `4.689e15` | `0.977` | `2.700e5` | `0.143` | `1.846e-2` |
| lightest | `m3` | `64.2` | `8.381e14` | `0.175` | `8.452e6` | `0.802` | `0.578` |

At the measured width (`M1 = 6.4268e15`), `m_D = 120.0` GeV, **outside** JOIN-INPUTS-1's band; the
lightest is `2.870e14` GeV (`z0 = 0.060`), `kappa = 2.34`, and it needs `A = 1.40`. E is staked at
`a = 1`; the `a = 3.53` row is reported as a labelled reading.

**What changes if the lightest makes the excess.** Three things, each a number:

1. **The size.** The frame's excess is first order in one over the frame count:
   `eta = a d |A| / n'`, and `n' = M_Pl^2 / (h M^2)` grows as `1/M^2`. Moving the excess from
   `1.877e16` to `8.381e14` GeV multiplies the frames per Hubble time by `501`, so the walk must
   return an `A` `501` times larger (`0.578`) at `kappa = 0.802` (the reader rate `kappa` grows as
   `1/M`). The largest `|A|` on the record anywhere is of order `1e-2` (the thermal maxima are
   `5.49e-3` at `K = 2.864`, `3.53e-3` at `K = 10`, `1.62e-3` at `K = 46`; empty starts reach about
   `15` times the thermal value at `K = 55`, unread). **Expected: E falls short by about two orders
   of magnitude, whatever the start.**
2. **The joining relation.** The join reads `M* = v^2/m1`, the heaviest state. If the lightest makes
   the excess, `n*` in `N n* = sqrt(3/8 pi) (M_Pl/v)^4 / h` is taken at a different state from the
   `M*` in the same relation, and the identity `M* = T*` (`FRAME_JOIN1_STAKE.md` line 8) no longer
   holds. E1 reads the excess only; the join under E is owed and named, not computed here.
3. **The fixed point moved onto the lightest state (E-a, a labelled reading).** If instead the
   fixed point is solved for the state that makes the excess, it puts that state near `T*` again.
   **[draft arithmetic, a proxy on the K = 46 table of `CONST_TAU_WALK.md` with `A ~ kappa^0.85`,
   not the walk at `K = 64.2`]**: `M3 ~ 3.4e16` GeV (`7.1` times `T_max`), `M1 = 22.39 M3 ~ 7.6e17`
   GeV, `m_D ~ 1.3e3` GeV, outside the band. E-a is expected to make the temperature problem worse,
   not better.

**And what E does to the record's own mechanism (E2, named, not runnable now).** If three heavy
states with one Dirac mass exist, the lightest one (`K = 64.2`) is in the bath below the heaviest,
and its inverse decays wash out what the heaviest made. In the one-flavour textbook this factor is
`exp(-3 pi K / 8) = exp(-75.6)` at `K = 64.2` (**from memory**; the formula is the "N2-dominated"
washout, Di Bari, hep-ph/0502082, not opened for this draft). Flavour can protect a component the
lightest does not wash (Engelhard, Grossman, Nardi and Nir, hep-ph/0612187; Bertuzzo, Di Bari and
Marzola, arXiv:1007.1641; cited by the paper-6 reviewer, not opened here), and the toy's flavour mix
`p` is such a direction. So the one-Dirac-mass spectrum puts a question to the **thermal** result
too: does the record's excess survive the lightest state's washout? The instrument has one heavy
state; a two-stage source is owed before E2 can run.

**The quantity (E1).** `Q_E = a (d / eta) s A(K = 64.2, kappa, z0) / n'` at the lightest state,
with two starts:

- **bath-filled:** `N_i = N_eq(z_s)` at `z0 = 0.175` (the lead's reading: "a bath at the reheating
  ceiling fills it");
- **empty:** `N_i = 0` at `z0 = 0.175`. Note: FH1's `K = 64.2` row already scanned this cell, since
  FH1 ties `z0 = M/T_max` along its `n'` curve, and reported a matter-sign maximum at or below
  `0.0026` on every row (NOT READ under the original rule; read under amendment 1). The empty start
  is therefore reported, not staked again.

**The bar.** `Q_E >= 0.9977` (FH1's edge). At the primary inputs that is `s A >= 0.5767`. The record's
band (`FIRST_HEAT1_STAKE.md`): `y_tau` +-15 % moves `kappa` by +-30 % and `d` +-15 % moves `Q_E` by
+-15 %; the labelled readings (tan beta 45/55, `c` in `{2c, 3c}`) move `kappa` up to `0.802 x 3 x
1.87 = 4.5`. Every corner and reading is a direct cell, so there is no interpolation rule.

**Branches, exactly one, on the bath-filled start.**

| branch | condition |
|---|---|
| **NOT READ** | a cell fails G-E2 (convergence). The cell is named |
| **E-RUNS** (decays and inverse decays only; `Delta L = 2` omitted; E2's washout not applied) | `Q_E >= 0.9977` at the primary inputs |
| **E-BAND** | `Q_E < 0.9977` at the primary inputs and `>= 0.9977` at one of the nine band corners |
| **E-LABELLED** | below at all nine corners, `>= 0.9977` at a labelled reading (named) |
| **E-SHORT** | below at every corner and reading. The shortfall `1 / Q_E` at the most favourable corner is reported if `Q_E > 0`; if `Q_E <= 0` everywhere, the finding is "the lightest state leaves no matter-sign excess at its own mass" |

Reported beside the branch: the middle state (`K = 11.43`, `z0 = 0.977`, needs `1.846e-2`) as a
labelled reading; the `a = 3.53` row; the empty start; E-a's thermal fixed point at `K = 64.2` from
the walk (if the FIRST-HEAT-1 run's FH3 roots are used, they are cited, not recomputed).

**Gates and plants.**

- **G-E1, the cell is the record's cell.** The direct E cell at `K = 2.864`, `kappa = 0.03582`,
  `z0 = 3.910` reproduces FH2's `A_late = -1.899e-5` and, with the thermal start at `Z0`,
  `A_th = +1.153e-3`, to the digits printed. *Plant:* `K = 64.2` passed where `2.864` is asked must
  miss.
- **G-E2, convergence at strong washout.** FIRST-HEAT-1's `K = 64.2` columns failed G6 at
  `n_M = 32, 64, 128`. The E cell runs at `n_M = 64, 128, 256` and must meet G6's rule (order in
  `[0.98, 1.05]`, `|R(256) - R(128)| / |A| <= 0.01`); the order range stays the record's, padded by
  hand, not derived, as G6 says. *Plant:* a ladder labelled `64, 128, 256` but built at
  `64, 128, 512` must fail. If G-E2 still fails, the cell is NOT READ, and a decision by margin is
  not taken: the bar is two orders away, but a failed gate is a failed gate.
- **G-E3, the seesaw arithmetic.** The instrument recomputes `m_D`, the three masses, `z0`, `n'` and
  `kappa` from `m1`, the ratio rule and `M1`, and reproduces the table above to four figures.
  *Plant:* the ratio `22.3923` replaced by the measured `Dm2_31 / Dm2_21` (`33.36`) must move `M3`.

**Owed before it runs.** Nothing new for E1: the cell is built by `first_heat.rs`'s public pieces
(late-start builder, `edges_tau`, Richardson) with a `cell` argument at chosen rungs. E2 needs a
second heavy state in the walk (two sources, two washouts), which no instrument has.

**Honest note.** E1 is the cheapest decisive run in this stake and its expected outcome is
E-SHORT by about a factor 100, because the frame's excess falls as `M^2` and the lightest state is
`22.4` times lighter. What E does show without any run is that the record's mechanism, read with one
Dirac mass for all three states, owes E2: the washout of the heaviest state's excess by the
lightest, which the record has never computed.

---

## Candidate F (reported, not staked): what separates the step-order excess from the CP-phase excess

**Disclosure.** Added at the session lead's request after E, with the same numbers seen. Reported,
not staked as a run: the search below found one clean identity (F0) and no measurable quantity that
separates the two mechanisms beyond what candidate B already has to compute.

**The two mechanisms in two sentences each.**

- **Step order (the frame).** No CP phase: `epsilon = 0`. The excess is the first-order difference
  between read-then-evolve and evolve-then-read, `eta = a d |A(K, kappa, z0)| / n'`; it needs a
  changing read (a reader rate `kappa` of `0.03` to `0.5` of the expansion rate, from the tau Yukawa
  at large tan beta) and one heavy state is enough.
- **CP phase (Fukugita and Yanagida; the textbook).** The excess is `eta ~ d epsilon kappa_f(K)`, with
  `epsilon` from the interference of tree and one-loop decays, which needs at least two heavy states
  and a complex `(Y^dag Y)_ij` with `i != j`. For hierarchical masses `|epsilon_1| <= (3 / 16 pi)
  M_1 (m3 - m1) / v_u^2` (Davidson and Ibarra, hep-ph/0202239, cited in `PRIOR_ART.md` line 108;
  the bound's form is from memory, not opened for this draft).

**For the same spectrum, what each predicts.**

| spectrum | step order (the frame) | CP phase (textbook) |
|---|---|---|
| **E's spectrum, one Dirac mass for all three** (`1.877e16`, `4.689e15`, `8.381e14` GeV) | the heaviest state with a thermal start gives the measured excess (FRAME-JOIN-1); the lightest is expected to fall short by about 100 (E1); the lightest state's washout of the heaviest's excess is owed (E2) | **exactly zero.** Equal singular values of the Dirac matrix make `Y^dag Y` proportional to the identity, so every one-loop interference term `Im[Y*_ai Y_aj (Y^dag Y)_ij]` and `Im[Y*_ai Y_aj (Y^dag Y)_ji]`, `i != j`, vanishes, flavoured and unflavoured. **[draft arithmetic]** checked with a random unitary times `1.18`: largest term `5.2e-16`; with singular values `1, 0.5, 0.1`: `2.5e-2` |
| a generic hierarchical Dirac matrix, the excess made by the lightest state (`8.381e14` GeV, `K = 64.2`) | needs `A = 0.578` there (E1); expected short | needs `epsilon ~ 1.9e-5` (**[draft arithmetic]** with the BDP efficiency `kappa_f = 3.6e-3` at `K = 64.2` and the record's `d`), `2.4e-4` of the Davidson-Ibarra maximum `0.079`. A bath down to `M3 / z_i^max = 1.25e14` GeV forgets its start (BDP Eq. 127, `z_i^max = 6.70`) |
| the record's single state at `1.877e16` GeV | the measured excess at the thermal start; reversed at the empty start from `T_max` (FIRST-HEAT-1) | the Davidson-Ibarra maximum is `1.77` there (it exceeds 1: no bound), so a generic phase overshoots by orders; the measured excess needs the high-energy phases near zero |

**Is there a measurable quantity that separates them?**

1. **The low-energy CP phases (the Dirac phase `delta` at DUNE and Hyper-Kamiokande, the Majorana
   phases in neutrinoless double beta decay): no.** In general the high-energy phases that set
   `epsilon` are not fixed by the low-energy ones (they enter through the Casas-Ibarra matrix `R`); a
   CP-conserving `delta` does not exclude CP-phase leptogenesis, and a CP-violating `delta` does not
   confirm it. Under one Dirac mass (`R` trivial) they do not enter `epsilon` at all. The frame
   predicts no value of `delta` on the record.
2. **The minimum bath temperature, read through `r`: yes, but only for the thermal versions and only
   under assumptions (i) to (iv), so it is candidate B's arithmetic, not a new test.** Step order
   with a thermal start needs a bath at `T*`, so `r >= 0.037` (`a = 3.71`, tan beta 55) to `45.5`
   (`a = 1`, tan beta 45). CP phase at the lightest state needs a bath of about `1.25e14` GeV, so
   `r >= 1.7e-8`, below any planned reach. The present `r < 0.036` already lies between the two at
   every row but the `a = 3.71`, tan beta 55 edge. A future detection of `r` (if (i) to (iv) hold)
   pins the maximum bath temperature and decides between the thermal versions; it does not touch
   a frame epoch that breaks (i) to (iv).
3. **The reader: one-sided.** The step-order excess goes to zero with the reader rate
   (`A ~ kappa^0.85`, `CONST_TAU_WALK.md` table (b)) and the frame's fixed point needs a tau Yukawa
   near `0.5673` (tan beta about 49; `STEELMAN.md`, "The reader"). CP-phase leptogenesis at
   `1e16` GeV does not care about tan beta. A measured tan beta well below the record's range (from
   heavy-Higgs searches or `B_s -> mu mu`) would move the frame's `T*` and its horizon join off their
   band (`CELL_WIDTH1_RESULTS.md`: tan beta 45 gives horizon ratio `4.45` at `a = 1`) and say nothing
   about the CP-phase excess. A measured tan beta inside the range confirms neither.
4. **The heavy spectrum itself: not measurable at `1e15` to `1e16` GeV.** Lepton-flavour violation
   in the supersymmetric seesaw (`mu -> e gamma`) carries the heavy masses through logarithms and
   could test E's one-Dirac-mass spectrum, but it tests the spectrum, not which mechanism makes the
   excess; not computed here.

**F0, the one clean statement (may be staked as an identity, not a run).** "With one Dirac mass for
all three heavy states, the one-loop CP asymmetry is exactly zero, flavoured and unflavoured; so under
that spectrum any excess is not the textbook one." Gate: the instrument evaluates the
flavoured one-loop asymmetry (Covi, Roulet and Vissani's form, hep-ph/9605319, from memory, to be
opened) on 1,000 random unitary matrices times `m_D` and returns `|epsilon_ia| <= 1e-13` relative.
*Plant:* singular values `1, 0.5, 0.1` must give `|epsilon| > 1e-3`. This separates the mechanisms in
the model, not in the sky.

**Honest note.** The question's suggestion, a different dependence on the heavy spectrum, holds
in the model: for one Dirac mass the CP-phase excess is identically zero and the step-order one is
not; for a generic spectrum the CP-phase excess is made easily by the lightest state below `T_max`
while the step-order excess is not. Neither difference reaches a measurement today except through
the bath temperature, which is B.

---

## Candidate D: which frame spacing the walk fixes

**Mechanism.** The order excess is `D = sum_k delta_k rho_k`, first order in how fast the frame
width changes in `z` (`CONST_TAU_WALK.md` S1 to S3, `OBJECT.md` item 4). The ladder is therefore
not a numerical choice: the sign and the size of the excess are set by how the frame's duration
maps to `z`.

**The three ladders on the record** (`CONST_TAU_STAKE.md`):

| ladder | frame width | `delta_k` | first-order excess | what it would mean physically |
|---|---|---|---|---|
| `edges_tau` | fixed in cosmic (proper) time; `n(z) = n_M z^2` in a radiation era | `-1/n(z)` | `-Int rho z^-2`, positive net with lepton = ER | a cell of fixed physical size (`a` Planck lengths), a frame of `a` Planck times |
| `edges_lin` | fixed in `z`; in a radiation era `z ~ T^-1 ~ a(t) ~ eta` (conformal time) | `0` | **exactly zero** at first order (S2: `D = 0.0` at every rung, 12 of 12 cells) | a comoving cell (one that grows with the universe), light one comoving cell per frame |
| `edges_geo` | fixed per e-fold of `z` | `+1/n` | `c/n`, negative net with lepton = ER | no frame statement on the record; a numerical ladder |

**What the record says.** `OBJECT.md` item 1: "One frame is the Planck time `5.39e-44` s, one cell
the Planck length". `CELL_WIDTH1_STAKE.md` line 14: "A cell is `a` Planck lengths and a frame is `a`
Planck times; light moves one cell per frame." `n'` counts Planck times per Hubble time, and the
horizon `N` is counted in cells of fixed physical size. `CONST_TAU_WALK.md` is titled "the
Planck-time walk". Every number the record carries from the walk to the world (`n*`, `T*`, `N`)
uses fixed proper duration. On the record, the frame fixes `edges_tau`.

**Why it must still be ruled, not assumed.**

- The reviewer of paper 6 (`review_paper6/REVIEW.md`, major 3) found that on `edges_geo` the zero
  start can keep the thermal sign (`+6.69` at `K = 55.24`, `kappa = 0.5`, `p = 0.3`; `+0.72` at
  `K = 10`). If the frame's spacing were open, FIRST-HEAT-1's reversal would be a ladder choice.
- A comoving lattice is a reading some will take: "light moves one cell per frame" in a growing
  universe is either a fixed physical cell (new cells appear) or a comoving cell (cells stretch).
  The second gives `edges_lin` and **no first-order excess at any start**, thermal or empty.
- `n(z) = n_M z^2` holds only in a radiation era (`CONST_TAU_WALK.md`, "What I could not verify").
  If candidate B gives the walk a different early history, `n(z)` changes with it, and so does
  `delta_k`.

**D0, the ruling (before any run).** One sentence, committed alone, from the record's own
definitions: the frame is a fixed proper duration of `a` Planck times and the cell a fixed physical
length, so the walk's ladder in a radiation era is `edges_tau`. Branches, exactly one:

| branch | condition |
|---|---|
| **D-TAU** | the record's definitions (`OBJECT.md` item 1, `CELL_WIDTH1_STAKE.md` line 14, the horizon counted in fixed cells) are consistent with fixed proper duration and with no other spacing. FIRST-HEAT-1's reversal is then the frame's own finding; the geometric-ladder numbers are about a ladder the frame does not use, and say so |
| **D-LIN** | a record statement requires comoving cells. Then the walk's excess is zero at first order on every start, and the mechanism itself, not only the first heat, owes a second-order account |
| **D-OPEN** | the record is silent or contradicts itself on proper against comoving. Then the spacing is a choice, and the research lead decides it before any run of this stake; every staked number below is computed on `edges_tau` and on `edges_geo` side by side and reported in two columns, neither one read as the verdict until the ruling |

**D1, the zero-start control on `edges_lin` (one table).** At FH2's two cells (`K = 2.864`;
`kappa = 0.03582`, `z0 = 3.910`; `kappa = 0.10460`, `z0 = 1.339`) and at `z0 = 0.01`, with the
thermal and the empty start, the net on `edges_lin(n_L)` with `n_L = 32, 64, 128`. Expected: zero at
first order on both starts; `|n_L x net|` falls with `n_L` (no first-order coefficient). Branches:
**FLAT** (the Richardson coefficient of `n_L x net` is below `1e-3` of the `edges_tau` coefficient at
the same cell, both starts) or **NOT FLAT** (reported with its number). The bar is the record's
S2: `D = 0.0` exactly with the thermal source, so any non-zero coefficient on the empty start
names a new effect (the truncated last frame is the only first-order term S2 found).

**Gates.** G-D1: `edges_lin` with the thermal start reproduces S2's `D = 0.0` exactly at the 12
recorded cells. *Plant:* `edges_lin` with its last-frame truncation replaced by a full frame past
`Z1` must change the net (S2 names that frame as the only difference). G-D2: `edges_tau` at FH2's
cells reproduces FIRST-HEAT-1's `A_late` and `A_th` to the digits printed. *Plant:* `edges_geo` in
its place must miss them.

**Owed before it runs.** Nothing but the ruling and the `edges_lin` table in the existing example
(`first_heat.rs` takes a ladder argument, or a sibling example does).

**Honest note.** The record already answers D0 as D-TAU in four places; the review's geometric
counterexamples do not touch the frame's own ladder. What the record does not yet say is why
fixed physical cells and not comoving ones; D0 should cite the horizon-in-cells count as the
reason, since a comoving lattice would not count `N = 1.026e61` cells at the horizon.

---

## Candidate C: a non-thermal source of heavy states

**Mechanism.** Something other than the bath puts heavy states in at or before `T_max`; the walk
then washes out what it must. FIRST-HEAT-1 showed `A(N_i) = A_0 + N_i A_1` exactly (G5), so the
injected abundance that restores the measured excess is one number per row, `N_req`.

**The quantity.** FH4's `N_req`, `f_peak`, and the sign of `s A_1` at each B3 row (read now under
amendment 1). This stake adds only what FH4 does not: whether any named source can supply
`N_req` at the injected energy fraction, with the sign FH4 requires.

**A point the record already makes** (`FIRST_HEAT1_RESULTS.md`, owed item 2): "a source that puts
heavy states in at equilibrium is what the thermal start already assumes." The live question is
whether a source can give `N_req` **at `T <= T_max`**, and the FH4 branch decides it:

| FH4 branch (FIRST-HEAT-1) | consequence for C |
|---|---|
| N3 (`s A_1 <= 0`) | C is closed: injected heavy states push toward antimatter or nowhere. No source helps on the frame's ladder |
| N2 (`f_peak > 0.030`) | C needs a source outside the walk's radiation-era regime; the walk's `n(z) = n_M z^2` no longer holds and the walk itself must be rerun with the source's `H(z)` (ties to D and B) |
| N1 | C is open; the requirement is `N_req` at `f_peak`, and C1 to C3 below price each source |

**The sources, each with its yield (read only on an N1 row).**

- **C1, perturbative decay of a field that ends the early epoch.** Asaka, Hamaguchi, Kawasaki and
  Yanagida (hep-ph/9906366, read in full for FIRST-HEAT-1): needs `m_phi > 2M`, that is `3.75e16`
  GeV at `a = 1`, above `V^{1/4} = 1.41e16` GeV allowed by the same `r` bound. Yield per decay
  `n_N/s ~ (3/2) B_r T_RH / m_phi`. The bar: that yield, in units of `N_eq(0)` (`Y = 1.8207e-3` per
  species), reaches `N_req` at `T_RH <= T_max` with `m_phi` at or below `V^{1/4}` of the bound;
  **C1-OPEN** if so, **C1-CLOSED** if it needs `m_phi > V^{1/4}`. Stated before any run: at `a = 1`
  the condition `m_phi > 2M` already exceeds `V^{1/4}` by `2.7`, so C1 is expected CLOSED at `a = 1`
  and must be computed at `a = 3.53` (`2M = 1.29e16 < 1.41e16`).
- **C2, gravitational production at the end of the epoch.** Chung, Kolb and Riotto (hep-ph/9802238,
  abstract and search snippets only; body UNREAD) find efficient production for
  `0.04 <~ M/H <~ 2`. **[draft arithmetic]** `H_inf <= 4.70e13` GeV at the bound, so
  `M/H_inf >= 399` (`a = 1`) and `137` (`a = 3.53`), far outside that window. Expected CLOSED; the
  falloff above `M/H ~ 2` was not found in the sources opened and must be read before C2 is
  stated as closed.
- **C3, preheating.** Giudice, Peloso, Riotto and Tkachev (hep-ph/9905242, read in part):
  fermions up to `1e17` to `1e18` GeV, `rho_X/rho ~ g^2/(3 pi^2)`; `f ~ 8e-3` needs `g ~ 0.5`. No
  mass floor. This is the only named source with no expected closure; its sign and spectrum (which
  heavy states, at which momenta) are not computed anywhere on the record.

**Branches for C, exactly one per row.** **C-NONE** (FH4 is N3 on the row, or every source C1 to
C3 is CLOSED); **C-OUT** (FH4 is N2); **C-OPEN(source)** (FH4 is N1 and at least one source is OPEN;
the source is named with its required coupling or mass). C-OPEN means "a stated source can supply
the required number in the decays-and-inverse-decays model", not that the source exists in the
frame.

**Gates and plants.** FH4's own (G5, linearity; G6, convergence). New: G-C1, the source yield in
`N_eq(0)` units reproduces the textbook number at one published point of each cited paper. *Plant:*
the sneutrino counted at boson number (`5.664e-3`, `+17 %`, `FIRST_HEAT1_STAKE.md`) in place of the
record's equal-number convention must move the result by that factor.

**Owed before it runs.** FH4's read. For C3, a stated coupling between the epoch's field and the
heavy states, which the frame does not give. **What in the tower could be the source** is not on
the record: the frame names no field whose decay ends a fast epoch, and no fast epoch (see B).

---

## Candidate A: the walk's own first frames

**Mechanism.** If the walk starts at its first frame with every mode of the bath populated alike,
the heavy states (`M << T` there) start at the relativistic equilibrium number, which is the
record's `N_eq(0) = 1`. The record's thermal start would then not be an assumption but the walk's
start, and no production is needed.

**The quantities.**

1. **The temperature and `z` at the first frame.** **[draft arithmetic]** In a radiation era with
   `g* = 228.75`, `t = 1/(2H)` and `H = 1.66 sqrt(g*) T^2/M_Pl`, the bath at `t = a t_Pl` has
   `T = 1.72e18` GeV at `a = 1`, so `z = M/T = 0.0109`; at `a = 3.53`, `T = 9.17e17` GeV and
   `z = 0.0070` with `M = 6.43e15`. The record's start `Z0 = 0.01` sits at the first frame within
   9 % in `z` at `a = 1`. The radiation formula at `t ~ t_Pl` is outside the regime where it was
   derived; this is stated as a price in a regime, not a result.
2. **The walk from that start.** The record's walk with `z_s = 0.0109` (and `0.0070`) and
   `N_i = N_eq(z_s)`, against the record's `Z0 = 0.01`. Expected: equal within the Richardson error,
   since `N_eq` changes by under `1e-4` between those points.
3. **What "every mode alike" also predicts.** If gravitons are among the modes populated alike,
   they start thermal and decouple at once (`Gamma/H ~ (T/M_Pl)^3`, `3.6e-9` at `T*`). **[draft
   arithmetic]** They carry `Delta N_eff = (8/7)(11/4)^(4/3)(3.909/g*s)^(4/3)`: `0.0194` at
   `g*s = 228.75`, `0.0182` with three heavy neutrino superfields added (`240`), and less if the
   unified theory's heavy fields count at `1.7e18` GeV. A thermal-graviton background at about
   `0.70` K today.

**The bar.** Item 2: `|A(z_s)/A(Z0) - 1| <= e(A(z_s)) + e(A(Z0))`, the measured Richardson errors.
Item 3 is a prediction, `Delta N_eff <= 0.0194`, read against a measurement only when a bound with
a stated uncertainty is opened (the Planck `N_eff` is not in `SOURCES1.md`).

**Branches, exactly one.**

| branch | condition |
|---|---|
| **A-STANDS** | item 2 holds at both widths, and B is B-ESCAPE or B-HOT (a bath above `T_max` is allowed). The thermal start is the walk's own first frame |
| **A-BLOCKED** | item 2 holds, and B is B-BOUND or B-BLOCKED: the first frame gives the right start but the CMB, as far as the record can compute, does not allow that bath |
| **A-DIFFERS** | item 2 fails: the start at the first frame does not reproduce the record's thermal walk (reported with its number) |

**Gates and plants.** G-A1: the first-frame `T` reproduces the textbook `t(T)` at one other `g*`
(`106.75`). *Plant:* `t = 1/H` in place of `1/(2H)` must move `z` by `sqrt 2`. G-A2: the walk at
`z_s = Z0` reproduces the record's thermal `A_th` bit for bit. *Plant:* `N_i = 0` must not.

**Owed before it runs.** The meaning of "every mode populated alike" on the walk, stated as an
initial state of the carrier (on a lattice with a Planck cutoff, equal occupation per mode is an
infinite-temperature state; it reduces to `N_eq(0)` per degree of freedom only in the relativistic
limit). The pre-frame rulings allow the ladder to start at the Planck cell; they do not give the
initial state.

**Honest note.** A is nearly free and is expected to stand on its own terms. It answers "where do
the heavy states come from" only if B allows the bath. On its own, A is the non-inflationary hot
big bang, and that is exactly what B must test.

---

## Candidate B: the frame's epoch in place of inflation (campaign 55, arm b)

**Mechanism.** If the early universe is the walk's own epoch and not inflation, the `r` bound
reaches the bath only through the tensor amplitude that epoch puts at the pivot scale. The bound
applies to the tensor power at `k* = 0.05 Mpc^-1`, not to the temperature.

**The quantity.** `P_t,frame(k*)`, the tensor power the frame's epoch leaves at the pivot, against
**[draft arithmetic]** `P_t,max = 0.036 x A_s = 7.56e-11` (`ln(1e10 A_s) = 3.044`, Planck 2018,
arXiv:1807.06211, pivot `0.05 Mpc^-1`; the value is from the FIRST-HEAT-1 stake and was not in
`SOURCES1.md`; to be opened at the primary table before freeze). Because the bound is on `r` with
the measured `A_s`, the frame's own scalar spectrum is not needed to apply it.

**What breaking each assumption would take** (exactly what must be computed):

| assumption | what the frame's epoch must show to escape | the suppression needed, **[draft arithmetic]** `S_req = (T_max/T*)^4` |
|---|---|---|
| (i) GR's tensor vacuum | a walk tensor mode whose vacuum power at exit is below GR's by `S_req`; e.g. a tensor speed `c_T` with `P_t ~ H^2/c_T` | `4.2e-3` at `a = 1` (a factor `237`); `0.31` at `a = 3.53` (a factor `3.3`); `0.97` at `a = 3.71`, tan beta 55 |
| (ii) vacuum start | an initial tensor state below the vacuum (not possible for a Gaussian state: the vacuum is the floor), so (ii) cannot be broken downward | none available |
| (iii) the null energy condition | `H` rising from the pivot's exit to the bath (a bounce or genesis phase) | as for (i) |
| (iv) superhorizon epoch before the bath | **no such epoch**: the walk starts hot at its first frame (candidate A), and the pivot's tensors are whatever the initial state holds | a thermal-graviton start gives a pivot power of order `k T/M_Pl^2` at the first frame, of order `1e-28` **[draft arithmetic, order of magnitude only]**: the bound does not bind |

**The lattice correction is not an escape.** **[draft arithmetic]** At `T*` the Hubble time is
`n' = 1.69e4` frames (`H/M_Pl = 5.9e-5`, `CELL_WIDTH1_RESULTS.md`). Published estimates of
short-distance corrections to the tensor spectrum run from order `H/M` (Easther, Greene, Kinney and
Shiu, hep-th/0204129) to order `(H/M)^3` (Kaloper and coauthors, hep-th/0206149); both from
abstracts and snippets, bodies UNREAD. Neither approaches a factor `237` or `3.3`. So (i) is broken
only if the walk's graviton is not GR's at Hubble scales, which no record says.

**The cost of route (iv).** A hot start with no superhorizon epoch makes `r ~ 0` and lets the bath
stand, but then the measured `A_s = 2.1e-9` and `n_s = 0.9649` at the pivot are not made by any
causal process after the first frame. The CMB's TE anticorrelation at `l ~ 30` to `150` is the
standard evidence that the scalar fluctuations are superhorizon (Spergel and Zaldarriaga,
astro-ph/9705182, abstract and WMAP citing text; body UNREAD). So (iv) moves the question from the
tensors to the scalars: the frame must put adiabatic, nearly scale-invariant scalar fluctuations at
superhorizon scales in its initial state, with no tensors at `7.56e-11`. That is campaign 58's
"frame's perturbations", and it is not on the record.

**Branches, exactly one per width (`a = 1`, `a = 3.53`).**

| branch | condition |
|---|---|
| **B-BLOCKED** | the record gives no expansion history before the radiation era and no tensor vacuum on the walk. B is not computed. **Expected today** |
| **B-BOUND** | a stated epoch obeys (i) to (iv): `P_t,frame(k*) >= P_t,max`, and the bath at `T*` is excluded at that width |
| **B-ESCAPE(route)** | a stated epoch gives `P_t,frame(k*) <= P_t,max` through route (i) or (iii), with its suppression computed on the walk; the bath at `T*` stands |
| **B-HOT** | the walk has no superhorizon epoch (route iv): the bound does not bind; the stake then records that `A_s`, `n_s` and the TE anticorrelation are owed by the frame (campaign 58) and are not yet made |

**The bar.** `P_t,frame(k*) <= 7.56e-11`, with `A_s`'s uncertainty carried: at `ln(1e10 A_s) =
3.044 +- 0.014`, `T_max` runs `4.765e15` to `4.799e15` GeV **[draft arithmetic]**, a `0.35 %`
band; `S_req` moves by `1.4 %`. The reader band of the record moves `T*/T_max` from `1.007`
(`a = 3.71`, tan beta 55) to `5.96` (`a = 1`, tan beta 45), so `S_req` runs from `0.97` to
`7.9e-4`. B is read at the two verdict widths and reported across those rows.

**Gates and plants.** G-B1: the instrument's tensor power for a de Sitter epoch reproduces
`2 H^2/(pi^2 M_red^2)` and returns `T_max = 4.78e15` GeV at `r = 0.036`, `g* = 228.75`. *Plant:*
`M_Pl` in place of `M_red` must miss by `8 pi`. G-B2: the pivot's horizon exit is placed by the
stated history; *plant:* a history with the bath before the pivot's exit must be flagged as route
(iv), not scored under (i).

**What is missing in the record to compute B (stated plainly).** The walk has no defined expansion
history before the radiation era. The only expansion laws on the record are the radiation era the
walk assumes (`n(z) = n_M z^2`, `CONST_TAU_WALK.md`) and `n/N = tanh(3t/2N)` for the late matter
plus Lambda universe (`OBJECT.md` item 3; a convergent finding with the standard solution,
`PRIOR_ART.md` line 102). FRAME.md's "growing so fast that every read was different from the last"
is the radiation era, not a fast-growth epoch. There is no tensor mode on the walk and no vacuum
state for one. Campaign 55's arm (b) asks for "the frame's fast-growth epoch, stated so its tensor
amplitude can be computed"; the record does not contain that statement, so **B cannot run until
it is written**, and writing it is theory, not a run.

---

## Inputs, each with its source

| input | value | source |
|---|---|---|
| `r` bound | `< 0.036` at 95 %, `k* = 0.05 Mpc^-1` | BICEP/Keck, arXiv:2110.00483 (`CAMPAIGNS.md` 55) |
| `A_s`, `n_s` | `ln(1e10 A_s) = 3.044 +- 0.014`; `n_s = 0.9649 +- 0.0042` | Planck 2018, arXiv:1807.06211; `n_s` confirmed in search snippets, `A_s` from the FIRST-HEAT-1 stake; **to be opened at the primary table before freeze** |
| `T_max` | `4.78e15` GeV (record rounds to `4.8e15`) | `FIRST_HEAT1_STAKE.md`; recomputed here |
| `T*`, `n'`, `kappa`, `z0` | the 15 rows of `CELL_WIDTH1_RESULTS.md` | record |
| `g*`, `h`, `M_Pl` | `228.75`, `25.1067`, `1.220890e19` GeV | FRAME-JOIN-1 |
| `K`, `p`, `c`, `y_tau`, `d`, `eta_obs` and the band | as in `FIRST_HEAT1_STAKE.md` | record |
| `g*s` today | `3.909` | textbook (from memory; to be opened) |

## What was already seen (disclosure, every number that bears on a candidate)

**On E (proposed after the data).**

- The proposal came from the session lead after `FIRST_HEAT1_RESULTS.md` was written; the drafter
  had seen every FH1 and FH2 number listed under C and A below before writing E.
- FH1's `K = 64.2` row, which contains E's empty-start cell on its `n'` curve: matter-sign maximum
  at or below `0.0026` on every row; antimatter `0.086` to `0.579` (the row-by-row split was not
  looked up). FH3 at `K = 55.24` and `64.2`: every column NOT READ by G6 or the tolerance cap.
- `FRAME_JOIN1_STAKE.md` R2: `K = 2.864` (`m1`), `11.43` (`m2`), `64.2` (`m3`, not run), `m* = 0.782`
  meV; the rule that the join's seesaw mass is the lightest light neutrino.
- `NU_GAPS1_STAKE.md` R1: `1 : 4.002 : 22.3923`, `m1 = 2.2404` meV (frozen, untested).
- `JOIN_INPUTS1_RESULTS.md`: `m_D` from `172.4` to `243.8` GeV.
- The `|A|` scale: `5.49e-3` (FRAME-JOIN-1 maximum, `K = 2.864`); `3.53e-3`, `1.62e-3` (tau-ladder
  maxima, `K = 10`, `46`); `-15.6` times thermal for the empty start at `K = 55.24`, `z0 = 0.01`
  (NOT READ).
- **[draft arithmetic]** the E table (`m_D = 205.1` GeV; `M = 1.877e16`, `4.689e15`, `8.381e14`;
  `z0 = 3.910`, `0.977`, `0.175`; `n' = 1.686e4`, `2.700e5`, `8.452e6`; `kappa = 0.0358`, `0.143`,
  `0.802`; needed `A = 1.153e-3`, `1.846e-2`, `0.578`); at `a = 3.53`, `m_D = 120.0` GeV and needed
  `A = 1.40`; E-a proxy `M3 ~ 3.4e16`, `m_D ~ 1.3e3` GeV; `exp(-3 pi 64.2 / 8) = exp(-75.6)`.
- No `K = 64.2` table value was opened.

**On F (added after E).** **[draft arithmetic]** `kappa_f = 3.62e-3`, `z_B = 8.61`,
`z_i^max = 6.70` at `K = 64.2` (BDP Eqs. 59 and 127 as used in `FIRST_HEAT1_STAKE.md`); needed
`epsilon = 1.89e-5`; Davidson-Ibarra maxima `0.079` (`8.381e14` GeV), `0.027` (`2.870e14`), `1.77`
(`1.877e16`); CP-phase minimum bath `1.25e14` GeV, `r_equiv = 1.7e-8`; the one-Dirac-mass identity
check, `5.2e-16` against `2.5e-2` for unequal singular values.

**On D.**

- `CONST_TAU_WALK.md`: S2 `D = 0.0` exactly on `edges_lin` at every rung, 12 of 12 cells; S3a order
  `1.003` to `1.024` on `edges_tau`, sign opposite to `edges_geo` at every `kappa <= 0.2812` cell;
  S3b coefficient `-Int rho z^-2` within `0.1` to `1.0 %`; `A_max` on `edges_tau` `+3.53e-3`
  (`K = 10`) and `+1.62e-3` (`K = 46`) against `-9.89e-3` and `-1.84e-3` on `edges_geo`; the swap
  flips exactly (P2).
- `review_paper6/REVIEW.md`, major 3: zero-start over thermal at `z0 = 0.01`, fixed-duration
  against geometric: `-2.359` / not run (`K = 2.864`); `-15.58` / `-1.13` (`K = 55.24`,
  `kappa = 0.03582`, `p = 0.5`); `-14.6` / `+6.69` (`K = 55.24`, `kappa = 0.5`, `p = 0.3`; `6.66`,
  `6.69`, `6.70` at `n = 64, 128, 256`); `-4.28` / `+0.72` (`K = 10`, `kappa = 0.5`, `p = 0.3`).
  Major 2: the sign is a convention twice (sector assignment and ladder).
- `OBJECT.md` item 1, `CELL_WIDTH1_STAKE.md` line 14 (frame = `a` Planck times).

**On C.**

- `FIRST_HEAT1_RESULTS.md`: FH1 matter-sign `Q_max <= 0.0026` on every row; antimatter-sign
  `Q_anti` `0.086` to `0.579` (so swapping the sector assignment does not reach the measured excess
  either); FH4 not read in that results file.
- `FIRST_HEAT1_STAKE.md` proxy (literature equations, unread, one sector, sign assumed):
  `N_req = 0.428` (`f = 8.1e-3`) at `a = 1`, `0.95` (`f = 6.2e-3`) at `a = 3.53`; `U = 1.91` and
  `0.36`; cap `f_peak <= 0.030`; sneutrino at boson number `+17 %`.
- `FIRST_HEAT1_AMEND1.md`: FH4 is read on rows now B3. **The drafter has not seen any FH4 number.**
- **[draft arithmetic]** `H_inf <= 4.70e13` GeV; `M/H_inf = 399` and `137`; `V^{1/4} = 1.41e16`;
  `2M = 3.75e16` at `a = 1`.

**On A.**

- `FIRST_HEAT1_RESULTS.md`: thermal `A_th = +1.153e-3` (`a = 1`) and `+2.784e-3` (`a = 3.53`); zero
  start at `z0 = 0.01` gives `-2.36` times thermal at `K = 2.864`, about `-15.6` at `K = 55.24`
  (NOT READ by G6; the reviewer's independent build gives `-15.58`, stable for `z0 = 0.001` to `0.1`).
  The frame's excess does not forget its start, even at strong washout, on `edges_tau`; prior art
  for start dependence through a weakly washed flavour direction: Engelhard, Grossman, Nardi and
  Nir, hep-ph/0612187; Nardi, Nir, Roulet and Racker, hep-ph/0601084 (cited by the reviewer; not
  opened by this drafter). This is a convergent finding to be credited, not a new one.
- **[draft arithmetic]** first-frame `T = 1.72e18` GeV, `z = 0.0109` (`a = 1`); `9.17e17` GeV,
  `z = 0.0070` (`a = 3.53`); thermal-graviton `Delta N_eff = 0.0194` (`g*s = 228.75`), `0.0182`
  (`240`), `T_grav = 0.70` K.

**On B.**

- `CAMPAIGNS.md` 55: `T* = 1.88e16` against `T_max = 4.8e15`, factor `3.9`; arm (a) `T*` from
  `1.21e16` to `2.85e16` over tan beta 45 to 55; `CELL_WIDTH1_RESULTS.md`, `1.339` at `a = 3.53`.
- `CELL_WIDTH1_RESULTS.md` W4: no width and no reader puts both the temperature under `T_max` and
  the horizon ratio within a factor 2 (`r_hor = 1.9286 (T*/1.8767e16)^2`); campaigns 56 and 72
  named as the routes.
- **[draft arithmetic]** `r_equiv = 0.036 (T*/T_max)^4`: `8.54` (`a = 1`, tan beta 50), `0.152`
  (`3.25`), `0.117` (`3.53`), `0.101` (`3.71`); `45.5` (`a = 1`, tan beta 45); `1.48` (`a = 1`, tan
  beta 55); `0.042` (`3.53`, 55); `0.037` (`3.71`, 55). `P_t,max = 7.56e-11`. `H(T*) = 7.24e14` GeV
  at `a = 1`.
- `OBJECT.md` item 3 and `PRIOR_ART.md` line 102: the only expansion law on the record besides the
  radiation era is the late matter plus Lambda curve.

**Across all candidates.** `Delta L = 2` washout multiplies the textbook efficiency by `exp(-79)` to
`exp(-229)` at these masses (`FIRST_HEAT1_STAKE.md`, BDP Eq. 136); the reviewer of paper 6 calls it
the controlling caveat. `PRIOR_ART.md` line 108 owes a targeted search "before any statement of
viability at `1e16` GeV". **Every "runs" in this stake means runs in the decays-and-inverse-decays
model, `Delta L = 2` omitted.** No candidate here answers it.

## Outside this stake, named

- `Delta L = 2` washout at `1e16` GeV (`PRIOR_ART.md` line 108's search), and `Delta L = 1`
  scatterings: a separate campaign that bears on every candidate equally.
- Non-instant reheating (campaign 56): **[stated from the literature, not computed]** the peak
  temperature during reheating can exceed `T_RH` (Giudice, Kolb and Riotto, hep-ph/0005123,
  abstract and citing text; body UNREAD), but the bath's energy cannot exceed the epoch's `V`, so
  under (i) to (iv) no reheating history beats the instant `T_max`. It does not rescue a bath at
  `T*`; it could matter for C (a transient peak above `T_RH` with `T_MAX <= T_max`).
- The thermal-plasma gravitational-wave background as a bound on the maximum temperature
  (Ringwald, Schutte-Engel and Tamarit, arXiv:2011.04731; Ghiglieri, Jackson, Laine and Zhu,
  arXiv:2004.11392, which quotes `T_max <~ 2e17` GeV for `Delta N_eff <= 1e-3`; both from abstracts
  and snippets, bodies UNREAD). It is not the `r` bound and does not exclude `T*`; it is named so
  that A's `Delta N_eff` is not double-counted with it.
- The scalar perturbations (campaign 58), owed by route (iv).

## Instrument (described, not written)

- **D1 and A2:** the existing `engine/crates/holon-baryo/examples/first_heat.rs` with a ladder
  argument (`tau`, `lin`, `geo`) and a start-point argument; or a sibling example `first_heat2.rs`
  built on the same public functions. `walk.rs` and `two_sector.rs` stay untouched.
- **A1, A3, B's arithmetic, C1 and C2 yields:** one Rust example (`holon-baryo/examples/
  first_heat2_cosmo.rs`, std only) that computes `T_max`, `r_equiv`, `S_req`, the first-frame `T`
  and `z`, `Delta N_eff`, and the source yields, each with its gate and plant. No Python in the
  repository.
- **B:** no instrument until the epoch is stated.
- Every job through `grace-sched run ... cargo run --release -p holon-baryo --example <name> -- <arg>`.

## Order of work

1. This draft reviewed once by a fresh agent (numerical checks off the staked points), fixes in one
   pass, then frozen and committed alone.
2. **E1**, one direct cell (two starts, rungs 64/128/256, the nine corners and the labelled
   readings as direct cells), gates G-E1 to G-E3 first. E2 (the lightest state's washout of the
   heaviest state's excess) is written as its own stake once a two-source instrument exists.
3. **D0, the ruling**, committed alone. If D-OPEN, the research lead decides the spacing before
   the next step.
4. FH4's read lands (FIRST-HEAT-1, already in flight); C's branch follows from it and the C1 to C3
   arithmetic.
5. D1 and A2 (two small walk tables) and the cosmology example (A1, A3, B's arithmetic), gates first.
6. B stays B-BLOCKED until the frame's early epoch is written as a stated history with a tensor
   sector; that statement is its own stake.
