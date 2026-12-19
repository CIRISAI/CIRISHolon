# RANK-JOIN-1 stake (DRAFT, not reviewed, not frozen): rank one against the join, one coupling, one crossing

Campaign 130 (with 117, 118 and 129). Drafted 2026-12-07. **DRAFT: not reviewed, not frozen, not committed.** No
walk has been run for this stake. Numbers marked **[arithmetic]** were done by the drafter in Node
(`scratchpad/rj1_arith.mjs`); the instrument recomputes each.

**Written after KEYSTONE-1 was read** (`KEYSTONE1_READ.md`: K-RANK-ONE, under `KEYSTONE1_AMEND1.md`), with every
number below in view: `104.6`, `0.745`, `205.1`, `2.864`, `172.4`, `243.8`, `1.35e16`, `1.8767e16`, `0.667`,
`14.78`, and the drafter's own scaling estimate of the run's outcome (stated under "Predictions"). Every
comparison with a number already on the record is arithmetic and counts zero.

## The question

KEYSTONE-1 and FRAME-JOIN-1 each give the Dirac coupling of the heavy state that makes the matter excess. They
disagree by a factor `1.961`. Which statement moves, by how much, and what run reads it?

## The two statements, with their sources

**S-K, rank one** (`KEYSTONE1_STAKE.md` line N, "K's one rate also contradicts the join's own state", stake lines
362 to 365; `KEYSTONE1_READ.md` "Printed beside"). The read's one rate is the record's unified Yukawa,
`y_U = 0.601` at `M_U = 1.494e16` GeV (`MASSES1_RESULTS.md` line 24: fixed by the measured `m_tau` at tan beta 50).
Under K point 3 every word of the heavy family, the neutral ones included, takes that rate up to `1/(1 - 3f)`.
So the excess-maker's Dirac mass is

```
m_D(K) = 0.601 x 174 = 104.574 GeV                                   [arithmetic]
m~_1 = m_D^2 / M_1 = 104.574^2 / 1.8767e16 = 0.5827 meV
K_1 = m~_1 / m* = 0.5827 / 0.78226 = 0.7449                          [arithmetic]
```

`m* = 2.2404 / 2.864 = 0.78226` meV is the record's ratio (`FRAME_JOIN1_STAKE.md` R1: `0.7825 sin^2 beta`
gives `0.78219`; the difference is in the fifth figure and moves no number here).

**S-J, the join** (`FRAME_JOIN1_STAKE.md` R2, line 42: `m~ = m1`, `K = 2.864`, line 38; the walk's root
`FRAME_JOIN1_RUN.txt` line 11: `n* = 1.68561e4`, `T* = M = 1.8767e16` GeV, `r = 1.92861`;
`JOIN_INPUTS1_RESULTS.md` line 13 and `JOIN_INPUTS1_STAKE.md` line 35: the band;
`FIRST_HEAT2_STAKE.md` line 223: `m_D = (m1 M1)^(1/2) = 205.1` GeV; `first_heat2/RUN.txt` line 49:
`205.050206`). The joining relation is `N n* = 0.34549 (M_Pl/m_D)^4 / h`, and `r` goes as `m_D^-4` at fixed
`n*`:

```
r = 1:            m_D = 174 x 1.92861^(1/4)       = 205.050 GeV  = (m1 M_1)^(1/2), the same number   [arithmetic]
band r in [1/2,2]: m_D = 174 x (1.92861/2)^(1/4) = 172.426 GeV
                   m_D = 174 x (2 x 1.92861)^(1/4) = 243.847 GeV
m~_1 = m1 = 2.2404 meV,  K_1 = 2.864
```

**The one quantity they disagree on: the excess-maker's Dirac coupling at the epoch, `y_1 = m_D/v`.** S-K says
`0.601`; S-J says `1.1785` (band `0.991` to `1.401`). Factor `1.961` in coupling, `3.845` in `m~_1` and in
`K_1`. Everything else in the tension (the two `K` values, the two light masses `0.583` and `2.2404` meV) is
this one number squared.

**A fact the record already holds, made explicit.** The walk's root depends on `K`, the reader (`y_tau`, `c`) and
the width, and not on `m_D` (`FRAME_JOIN1_RESULTS.md`, rows). With one heavy state at `M_1 = T*`,
`K = m_D^2 / (T* m*)` and `r = (T* / T_need)^2` with `T_need = m_D^2 / m1`, so

```
r = (2.864 / K)^2                                                    [algebra]
```

FRAME-JOIN-1 held `K = 2.864` by rule while its unit Yukawa gives `174^2 / 1.8767e16 = 1.613` meV, not `2.2404`
(its "lightest the run implies"). The two are one heavy state's numbers only at `r = 1`, that is at `205.05`
GeV. This is not a change to FRAME-JOIN-1's frozen `r`; it is why this stake reads a new quantity beside it.

## Definitions fixed before any run

- **The crossing.** For a given `m_D`, `g(K) = K T*(K) - m_D^2 / m*`, with `T*(K)` the walk's self-consistent root
  at the record's reader (tan beta 50, `y_tau = 0.535`, `c = 4.83e-3`, supersymmetric content, `a = 1`, `d =
  8.92e-3`: `FRAME_JOIN1_STAKE.md` R1 to R3, unchanged). `K_x` is the root of `g`; `r_x = (2.864 / K_x)^2`.
- **The coupling read:** `m_D = 104.574` GeV (S-K, as printed). `m_D^2 / m* = 1.39796e16` GeV **[arithmetic]**.
- **The bar:** FRAME-JOIN-1's own J1 band, `r_x in [1/2, 2]`, that is `K_x in [2.0252, 4.0503]`. Taken from the
  frozen stake; not chosen here.
- **Premise P-ONE:** one coupled heavy state makes the excess (the sibling draft's P-CM, its point 2). Under
  P-PAIR (a degenerate coupled pair, `K_+- = 0.373`) this run does not apply; that case is owed with P-PAIR's test.
- **Inputs, by the frame's own definitions** (`OBJECT.md` item 8: three inputs, a frame, a step, an action):
  `m1 = 2.2404` meV is counted from the measured horizon (`rho_Lambda^(1/4)`); `m_tau`, `v = 174` GeV and
  `eta` are observed; `y_U = 0.601` follows from `m_tau` by the engine's running. The unit Yukawa is the joining
  relation's own statement (`DERIVE_N_NOTE.md` chain 2, `m = v^2/M*`). None is a setting of this stake.

## The ways the tension can resolve, each with its number and its reader

| | resolution | predicted number | read by | status |
|---|---|---|---|---|
| **R1** | The join's coupling moves to S-K's, `K` held at `2.864` (FRAME-JOIN-1's rule) | `r = 1.92861 (174/104.574)^4 = 14.78` at the record's root; to reach `r = 1` the walk would need `n* = 2.492e5`; its own upper bound at `K = 2.864` is `8.03e4` (`FRAME_JOIN1_RUN.txt`, line 10), so at most `0.32` of the observed excess | arithmetic on banked lines | closed on paper: misses |
| **R2** | The same, solved self-consistently (`K` moves with `m_D`) | `K_x`, `r_x`; MET needs `n*(2.025) >= 1.2459e5`, `T*(2.025) <= 6.903e15` GeV | **this stake's run** | open |
| **R3** | The words' rates split (K point 3): the neutral word's rate exceeds the tau's | at most `x 1/(1 - 3f)`: `139.4` GeV at `L = 6`, `119.5` at `L = 12`, `104.6` as `f -> 0` | arithmetic on K's own bound | closed: below `172.4` |
| **R4** | Rank one is broken at the size line Q allows | `eps^2 <= 0.0129` (K's convention): `<= 105.9` GeV; first order with no convention, `eps <= 0.1134`: `<= 116.4`. `172.4` needs a factor `1.649` | arithmetic; KEYSTONE-2 / campaign 131 for the actual breaking | closed at line Q's sizes |
| **R5** | The heavy mass differs (`1.35e16` against `1.8767e16`) | at `1.35e16` the join's `m_D` is `174.00` and K's is `104.57`: factor `1.664`, not closed; `K_1(K)` becomes `1.036` | arithmetic | does not close; see "The heavy mass" |
| **R6** | Different scales, running connects them (`y_U` at `M_U = 1.494e16`; the join at `M_1`) | `ln(1.8767/1.494) = 0.228` e-folds; one-loop `|beta_y/y| <~ 0.05` per e-fold gives `<~ 1 %`. The Weinberg-operator running (`R_kappa = 0.824`, `MASSES1_RESULTS.md` line 36) applied to the join's identification raises its need to `225.9` GeV: wrong direction | arithmetic now; `masses.rs` running, printed by amendment | closed: `1.961` is not a running effect |
| **R7** | The reader moves `y_U` (tan beta 45 to 55) | drafter's scaling `0.601 x 0.732/0.535 = 0.822` at tan beta 55: `m_D ~ 143` GeV; `0.991` needs tan beta above the reader's range | `masses.rs` `y_U(tan beta)` printed at 45, 50, 55 | owed; expected short |
| **R8** | The partner differs: the excess-maker's light state is K's `0.583` meV (`0.480` today), not `m1` | the frame's lightest identification moves by `3.845`; the joining relation, derived from `rho_Lambda = m^4`, then has no seesaw link | campaign 118's light spectrum | owed; not this run |
| **R9** | P-PAIR: the excess-maker is a degenerate pair | light mass from the read `0`, `K_+- = 0.373`; S-J's `m~ = m1` fails at leading order | sibling E2 draft's G-O4 and P-PAIR's test | owed; not this run |

**Where each bar comes from.** `[1/2, 2]` and its edges: FRAME-JOIN-1 J1 (frozen). `172.426`, `243.847`:
JOIN-INPUTS-1. `1/(1 - 3f)`: KEYSTONE-1 point 3. `0.0129`, `0.1134`: KEYSTONE-1's line Q convention and bar.
`R_kappa = 0.824`: MASSES1. `8.03e4`: FRAME-JOIN-1's printed upper bound. The `0.05` per e-fold in R6 and the
scaling in R7 are the drafter's, and decide no branch.

## The smallest decisive computation

On paper, R1, R3, R4, R5 and R6 all leave `m_D` below `172.4`. The one live route by which S-K's coupling could
keep the join is R2. MET needs `g(K) <= 0` somewhere on `[2.0252, 4.0503]`. `g(2.864) = 5.375e16 - 1.398e16 > 0`
is known. If `T*(K)` does not fall as `K` rises on that interval (gate G-MONO), `K T*` is increasing and the
minimum is at the lower edge. **So one walk root decides: at `K = 2.0252`, is `n* >= 1.2459e5`?** The grid that
locates `K_x` follows it.

## Carrier, instrument and kernel tier

- **The walk's roots: S1X lane W**, the baryo lane FIRST-HEAT-3 names (a fifth lane of S1X, added by an
  amendment committed alone before its build), GPU-native, `holon-baryo` `walk.rs` and `two_sector.rs`
  (`TauLadder`, `fixed_points`) as the bit referee. No kernel tier carries it today; whichever of FIRST-HEAT-3 and
  this stake binds lane W first, the other uses it unchanged.
- **The closed forms** (every **[arithmetic]** line, `g`, the bisection): the lane's host and the referee; both
  agree to every printed figure.
- Every build and run through the scheduler:
  `grace-sched run ... cargo run --release -p <crate> --example <name> -- <arg>`.

## Gates (run before any read)

- **G-PIN.** Lane W reproduces FRAME-JOIN-1's primary root at `K = 2.864` (`n* = 1.68561e4`,
  `kappa = 3.58211e-2`, `T* = 1.8767e16`) and FIRST-HEAT-3's G-A cell bit for bit against the referee.
  *Plant:* `K = 64.2` where `2.864` is asked must miss (FIRST-HEAT-2's `e1-k64`).
- **G-READER.** The tan beta 45 and 55 rows and the `2c` row reproduce `T* = 2.8506e16`, `1.2099e16`, `1.17e16`
  (`FRAME_JOIN1_RESULTS.md`; `CELL_WIDTH1_RESULTS.md`). *Plant:* `c` halved must move `T*` up.
- **G-IDENT.** At `m_D = 205.050` the crossing is `K_x = 2.864` within the bisection error and `r_x = 1`.
  *Plant:* `m_D = 174` must give `K_x != 2.864` and `r_x != 1.92861` (the two readings differ, as stated above).
- **G-MONO.** `T*(K)` printed at `K = 2.0252, 2.4, 2.864, 3.4, 4.0503`; non-decreasing in `K`. If red, the full
  grid is run before any read and G-MONO decides nothing further.
- **G-ARITH.** Host and referee print `104.574`, `0.7449`, `205.050`, `172.426`, `243.847`, `14.78`, `1.3514e16`,
  `4.8811e15`, `1.39796e16` to the figures shown. *Plant:* the Standard Model `h = 17.1511` in place of `25.1067`
  must move `T(n* = 4.76e4)` to `1.3512e16` and `T(1.68561e4)` off `1.8767e16`.

## Branches (exactly one, the first that applies)

| branch | condition | which statement moves, and by how much |
|---|---|---|
| **RJ-NOT-READ** | any gate red or plant unconvicted; or `T*(2.0252)` not printed. Named | nothing is read |
| **RJ-NO-ROOT** | the walk has no root at `K = 2.0252` | S-K's coupling cannot make the excess at the band's edge: S-J's coupling stands against S-K by at least `1.649` |
| **RJ-JOIN-HOLDS** | a crossing with `K_x in [2.0252, 4.0503]` | **the join's `205.1` moves to `104.6`** with the join intact; `r_x` printed; FRAME-JOIN-1's R2 identification `m~ = m1` is the statement that moves (to `m~ = m_D^2/T*`) |
| **RJ-MISS-HIGH** | every crossing has `K_x < 2.0252` (or none on `[0.25, 4.0503]` with `g > 0` throughout) | at S-K's coupling the horizon comes out `r_x` times the measured one; keeping the join instead needs the coupling raised by `>= 1.649`, which R3 to R6 cannot supply |
| **RJ-MISS-LOW** | every crossing has `K_x > 4.0503` | the horizon comes out `r_x < 1/2` of the measured one |
| **RJ-NO-ROW** | anything else (for example crossings on both sides of the band). Named | an amendment decides it |

## Predictions, blind, with the expected outcome

- **Expected: RJ-MISS-HIGH, `r_x` near `3.8` or above.** Drafter's scaling, not a banked number: with
  FRAME-JOIN-1's `A ~ kappa^0.85`, `kappa ~ n^(1/2)` and a strong-washout efficiency `~ K^-1.16`,
  `T* ~ K`, so `K_x = 2.864 x 104.574/205.050 = 1.461` and `r_x = (205.050/104.574)^2 = 3.845`. The efficiency
  saturates toward `K ~ 1`, which pushes `r_x` up. At the decisive point the same scaling gives
  `n*(2.0252) ~ 3.4e4`, short of `1.2459e5` by `3.7`.
- **Not a hit.** RJ-MISS-HIGH is the expected negative and follows from arithmetic already in view; only its `r_x`
  is new. RJ-JOIN-HOLDS is the one branch that would count, as a HIT for K: the join closing at the keystone's
  coupling, solved self-consistently.

## The heavy mass: `1.35e16` against `1.8767e16`, resolved by definition

- **`1.35e16`**: `DERIVE_N_NOTE.md` line 28 (2026-11-29, commit 467cd9f1): "Exact at `n* = 4.76e4`
  (`T* = 1.35e16` GeV)". It is the epoch the joining relation needs at `r = 1` with unit Yukawa:
  `n* = 4.883e65 / N_meas = 4.759e4`, `T = M_Pl / sqrt(17.1511 x 4.759e4) = 1.3512e16`. It does not depend on the
  content (`h n*` is fixed): with `3.336e65` and `h = 25.1067`, `n* = 3.251e4` and `T = 1.3513e16`, which is
  `(m1 v^2)^(1/2)`'s `T_need(174) = 1.3514e16` **[arithmetic]**. Used by `MASSES1_RESULTS.md` lines 17 and 36
  (2026-11-30 19:25, commit 04934ca5), with the epoch range `[1.25e16, 1.85e16]` of the first run
  (`UNCERT_TABLE1_RUN.txt` line 73), and quoted in `OBJECT.md`, `README.md` line 109, `TIERS.md` line 260.
- **`1.8767e16`**: `FRAME_JOIN1_RUN.txt` line 11 (2026-11-30 01:44, commit d37bc2cd): the walk's own root at the
  record's reader. Used by `FIRST_HEAT2_STAKE.md` lines 18 and 223 (2026-12-06), `CELL_WIDTH1_RESULTS.md` line
  19, `UNCERT_TABLE1_RUN.txt` line 71.
- **Neither supersedes the other.** No CORRECTION on `origin/main` touches either. MASSES1 is the later file and
  chose `1.35e16` with FRAME-JOIN-1 already banked; FIRST-HEAT-2 is the newest and uses `1.8767e16`. They are two
  quantities: `(1.8767/1.3514)^2 = 1.9286 = r`. They coincide only where the join closes.
- **This stake uses neither as an input.** In R2 the heavy mass is the walk's `T*(K_x)`, printed. Both are
  printed beside it.

## Prior art (credited; depth stated)

- **The democratic, rank-one mass matrix.** CONVERGENT FINDING: Harari, Haut and Weyers, Phys. Lett. B 78, 459
  (1978) (as read and credited in KEYSTONE-1).
- **The seesaw.** Minkowski (1977); Yanagida (1979); Gell-Mann, Ramond and Slansky (1979). From memory.
- **The washout `K = m~/m*`.** Buchmüller, Di Bari and Plümacher, hep-ph/0401240. From memory; opened before freeze.
- **SO(10)'s up-type Dirac coupling too small for a heavy state near `1e16` GeV to make the excess.**
  CONVERGENT FINDING if R2 misses: Branco, Gonzalez Felipe, Joaquim and Rebelo, hep-ph/0202030; Akhmedov,
  Frigerio and Smirnov, hep-ph/0305322. Cited from memory, to be read.

## What this stake does not claim

- That FRAME-JOIN-1's `r = 1.929` is wrong. Its frozen reading stands; `r_x` is a different quantity.
- That P-ONE is derived, or anything under P-PAIR.
- Any light-neutrino mass, or that R7 and R8 are closed.

## Order of work (tasks, not durations)

1. One adversarial review by a fresh agent, numerical checks off the staked point; fixes in one pass; freeze;
   commit alone.
2. Open the four prior-art items; amend if a number moves.
3. Lane W bound (FIRST-HEAT-3's amendment, or this stake's, committed alone).
4. Gates G-PIN, G-READER, G-IDENT, G-ARITH with plants; G-MONO.
5. The decisive root at `K = 2.0252`; then the grid on `[0.25, 4.0503]` and the bisection for `K_x`.
6. Results file; the branch; FIRST-HEAT-2's one-line amendment on E and the E2 draft's column, from the read.
