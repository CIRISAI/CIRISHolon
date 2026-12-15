# CARRY-WALL-1: one adversarial review before the freeze

Stake `conformance/unify/CARRY_WALL1_STAKE.md` at `1657d893` (branch `unify/carry-content`). One review, reading and
hand arithmetic only. No build and no run. Read: the stake; `CLAUDE.md` ("How a campaign runs", "The maximal");
`CARRY_CONTENT_NOTE.md`; `FORCE_WHOLE_CARRY.md`; `HALF1_RESULTS.md`; `TRIPLET_C1_RUN.txt`;
`engine/crates/holon-unify/src/boundary.rs` (sections 2, 3, 5), `src/triplet.rs` (`Unif`, `unify`),
`examples/triplet_c1.rs`, `src/units.rs`.

Verdict: **fix, then freeze.** The line is not decided before the read. But the stake reads it through the wrong
quantity (the gap at TRIPLET-C1's root, where it should read the gap at the floor). Two of its plants cannot convict as
written. Counts: B 3, M 6, S 5, N 4.

## The first question: is the line decided before the read?

**At the three representatives, yes. Over the survivors, no. One evaluation per survivor decides it.**

### What the staked condition depends on

Take the engine's convention, `1/alpha_i(mu) = 1/alpha_i(M) - b_i/(2 pi) ln(mu/M)`. Each level is a threshold at
`k M_c` (`boundary.rs` `level_delta`):
- An odd level carries `vec_odd = [-16, -12, -10]` plus two triplet pairs, `(0.8, 0, 2)`. That is `Db = [-15.2, -12, -8]`.
- An even level carries `vec_even = [0, -4, -6]` plus two doublet pairs, `(1.2, 2, 0)`. That is `Db = [1.2, -2, -6]`.

Write `O(x) = sum over odd k < x of ln(x/k)` and `E(x) = sum over even k < x of ln(x/k)`, so `S_sharp = O - E`. At
`M_s = x M_c` the tower adds `delta_i = -(1/2 pi) sum_k Db_i ln(x/k)`. That depends on `x` alone, not on `M_c`. At one
loop, with the MSSM's `b_1 - b_2 = 28/5` and `b_2 = 1`, this gives three results:

1. **Where the crossing sits.** Condition 1 puts the 1-2 crossing at `ln(M_s / M_12^0) = (4/7) S_sharp(x)`.
2. **The coupling there.** At that crossing,
   `1/alpha(M_s) = F + (1/2 pi) [ (80/7) O(x) + (18/7) E(x) ]`.
   - `F` is the survivor's floor: the plain 1-2 crossing with no tower.
   - **`alpha_s` does not appear.** Conditions 1 and 3 involve only `alpha_1` and `alpha_2`, so they are fixed by
     `alpha_em`, `sin^2 theta_W` and the survivor's spectrum.
   - The bracket is strictly increasing in `x`: `d/d ln x = (1/2 pi)[(80/7) N_odd + (18/7) N_even] > 0`, with slope
     `1.819` per unit of `ln x` on the first level.
   - Freeing `alpha_s` moves `1/alpha(M_s)` only through the two-loop terms `b_13` and `b_23`. By hand that is about
     `0.02` to `0.05` per `0.01` in `alpha_s`.
3. **The strong coupling.** Condition 2 then fixes it:
   `1/alpha_s(M_Z) = 1/alpha_s,C1 + (12/7)(1/2 pi) [ S_sharp(x) - S_sharp(x_C1) ]`.
   - Check against C2b at the median: this gives `0.1137` at `x = 10` and `0.1098` at `x = 100`. The record has
     `0.1133` and `0.1087`. The difference is the two-loop terms.

**So a survivor has a wall root exactly when its floor `F` lies below `8 pi`.** The function is monotone, so the root
is unique, and it lies at an `x*` below the survivor's own C1 root `x_C1`.

### The floors at the representatives

The record prints `F` only at the median (`26.34`, the T5 row). Backed out of each representative's C1 root by the
formula in item 2:

| representative | `x_C1` | `1/alpha_C1` | tower part | `F` | `F - 8 pi` | `alpha_s` at the floor |
|---|---|---|---|---|---|---|
| median | `1.2765` | `26.774` | `0.444` | `26.330` (record `26.34`) | `1.197` | `0.1188` |
| lowest `T_SUSY` | `1.7553` | `27.027` | `1.023` | `26.004` | `0.871` | `0.1201` |
| shortest lifetime | `3.5128` | `28.162` | `2.803` | `25.359` | `0.226` | `0.1212` |

### What this decides

- **At the three representatives,** WALL-NO-ROOT holds. The narrowest margin is `0.226`, at the shortest-lifetime
  representative, against a two-loop slack of a few hundredths. That margin is about one sixth of the `1.21` the
  stake's "Seen" implies.
- **Over the survivors, the line is open.** Read across these three, the floor falls as `S_sharp(x_C1)` rises:
  `26.33`, `26.00`, `25.36`. It falls faster at the top, and it crosses `8 pi` near `S ~ 0.95`.
- **Survivors with a longer tower than the shortest-lifetime representative can have a root.** The C3 line puts
  `M_s` up to `3.311e16` against that representative's `3.248e16`, so such survivors are plausible. The record does not
  print `F` per survivor.
- **Where a root exists, the strong coupling lands high.** It is `alpha_s > alpha_s,C1 = 0.1179`, because the tower is
  shorter. So WALL-LOW is unreachable at one loop.
  - WALL-MET needs `S_sharp(x_C1) - S_sharp(x*) < 0.570`, which is `Delta(1/alpha_s) > -0.1554`.
  - A survivor whose floor sits just below `8 pi` near `S ~ 0.95` gives `alpha_s ~ 0.1215`. That is WALL-HIGH.

**What a run decides:**
1. The floor at `x = X_LO` for each survivor, two loops with `alpha_s` freed. This is one `alpha_s_at_fixed_x` call per
   survivor, and it is the line's root test.
2. For the survivors with `F < 8 pi`, `x*` and `alpha_s`. The forecast for these is WALL-HIGH at about `0.121` to
   `0.122`.

## B: blocking

**B1. The forecast and "Seen" read the gap at the wrong place.**
- Stake: "`8 pi = 25.1327` lies `1.21` to `3.03` below these" and "The limit `x -> 1` ... is `26.34`"; section 5:
  "Freeing `alpha_s` moves the 1-2 crossing only through two-loop terms. Forecast: WALL-NO-ROOT ... No forecast is made
  over the survivors."
- Evidence:
  - `1.21` to `3.03` is the gap at each representative's C1 root, `x_C1`. A root exists exactly when the gap at
    `x -> 1` is negative, and that gap differs by survivor: `1.197`, `0.871`, `0.226` (the table above).
  - `26.34` is the median's floor, not the survivors'.
  - The arithmetic above gives a forecast over the survivors: no root unless `F < 8 pi`; WALL-LOW unreachable; a root
    near `S ~ 0.95` is WALL-HIGH.
- Fix:
  - Restate "Seen" and section 5 with the floor formula, the three floors and the conditional `alpha_s` formula.
  - Forecast over the survivors: WALL-NO-ROOT at most of them, and WALL-HIGH where `F < 8 pi`.
  - Print `F` for every survivor beside the line.

**B2. P-REPLAY cannot turn G-REPLAY red.**
- Stake: "the median survivor's `T_SUSY` moved by one part in `1e6` | G-REPLAY | the median row's string differs".
- Evidence: the row prints `T_SUSY` at `{:.1}` (`714.1` either way), `x` at four decimals, `1/alpha` at three, and the
  masses and lifetimes at four significant figures. A relative change of `1e-6` in `m_S` moves `1/alpha` by about
  `1e-6`, and `ln M_s` likewise. None of those print. The "failing number" is a sentence, not a number.
- Fix: move `T_SUSY` by `1 %`. State the printed column that fails and its expected value. One loop moves the floor
  by about `(b/2 pi) * 0.01`, so print `1/alpha` to six places in a gate-only column if that is what it takes.

**B3. G-ROOT and P-ROOT read nothing under the stake's own forecast.**
- Stake: G-ROOT reads "every reported root"; "P-ROOT | the bisection stopped after 4 halvings".
- Evidence: if WALL-NO-ROOT fires everywhere, as forecast, no root is reported. Then G-ROOT is vacuously green and
  P-ROOT cannot convict. The plant must be nonzero in what its gate reads.
- Fix: add a control target with a known root, and run G-ROOT and P-ROOT on it whatever the line returns. For example,
  impose `1/alpha(M_s) = 27.0` at the median: one loop puts the root at `ln x = (27.0 - 26.33)/1.819 = 0.368`, so
  `x ~ 1.445`. Four halvings over `ln x` in `(0, 8.006]` leave a bracket of `0.50`, which is a residual of about `0.9`
  in `1/alpha`. That is the failing number.

## M: major

**M1. The identification is asserted, not argued, and the alternatives are disposed of only in part.**
- Stake: "the coupling the whole fixes is the four-dimensional crossing at `M_s` ... The research lead rules it before
  the freeze."
- Evidence:
  - Leaving it to the lead's ruling is the record's process, and that stands. But the stake gives the lead no
    argument.
  - `b_zero` needs the whole to hold on one multiplet across an interval. Above `M_s` the record has no field theory,
    so the theorem's hypothesis is not met there. The "no running above `M_s`" is the identification itself, not a
    consequence.
  - The note says the bulk volume factor `pi x / 2 = 2.0` "does not suppress brane kinetic terms on the Pati-Salam
    wall". Those terms are non-universal. They shift both the crossing and `D`, and the stake does not say whether
    `8 pi` is the bulk part or the total.
  - The disposal of `g_5^2 M_s = 1/2` is stated at the representatives only. It holds at every `x` and `alpha_s`: the
    crossing is `F + 1.819 ln x` on the first level and grows about `1.11 x` for large `x`, against `4 pi^2 x >= 39.48`.
- Fix:
  - One paragraph for the ruling: the zero mode at `M_s` (staked), the bulk part without brane terms, the coupling at
    `M_c`, and the five-dimensional one.
  - Give the disposal of the last for all `x`.
  - Say that the sharp rule is used and the zeta rule is not (TRIPLET-C1 staked sharp and reported zeta).

**M2. The bisection's bracket and the "no root" definition mix two things.**
- Stake: "bisection on `ln x` over `(1 + 1e-9, X_CAP = 3000]` ... no root when that difference has one sign at both
  ends, or when any `x` on the path is refused."
- Evidence:
  - The function is monotone, and at `x_C1` its value `1/alpha_C1 - 8 pi > 0` is already on the record. Any root
    therefore lies in `(1, x_C1)`.
  - Running to `3000` adds refusals at large `x` (the `alpha_s` bracket, `ABOVE_PLANCK`). Each of those would wrongly
    label a survivor whose floor lies below `8 pi` as WALL-NO-ROOT.
- Fix:
  - Bracket on `[X_LO, x_C1]`. WALL-NO-ROOT is then exactly `F(X_LO) >= 8 pi`.
  - A refusal on the path gets its own branch, `WALL-REFUSED`, or else G-ERR, and is not WALL-NO-ROOT.
  - Add a C-MONO check, `1/alpha(M_s)` monotone in `x` on each bracket, with a plant, as HALF-1 did.

**M3. The tolerance of G-ROOT is not derived.**
- Stake: "`abs (1/alpha (M_s) - 8 pi) <= 1e-9`".
- Evidence:
  - The inner `solve_fixed_x` stops at `1e-9` in `ln M_c`. That is about `1e-9 * b/(2 pi)` in `1/alpha`, the same
    order as the gate's tolerance.
  - The `alpha_s` loop stops at `|D| <= 1e-10`, and the integrator's step is `cfg.step`.
  - An honest root can fail at `1e-9`. The house rule is that tolerances are derived, never set by hand.
- Fix: derive the tolerance from the inner tolerances and the slope. It comes to about `1e-8`. Or state it as the
  `1e-6` of `D_TOL`, with the derivation.

**M4. The 202 survivors are left out without a reason.**
- Stake: "One line for each of TRIPLET-C1's 3,649 survivors with a root".
- Evidence: the 202 were refused "no tower: M_HC > M_G" with `alpha_s` held at its measured value. With `alpha_s`
  freed, the staked solve is defined for them. At `x -> 1` one loop gives `alpha_s ~ 0.1175` for the longest-lifetime
  representative (`S_req = -0.1187`).
- Fix: include them, which makes 3,851 lines. Or give the reason they are out, in the stake.

**M5. G-ERR names two refusals; the engine has more.**
- Stake: "no `Err` other than the two named refusals".
- Evidence: `solve_fixed_x` returns `Err("no crossing above the cutoff at the lowest compactification scale")` and
  `Err("x = M_s/M_c must exceed 1")`. `alpha_s_at_fixed_x` maps a `None` to `ABOVE_PLANCK`. A legitimate physical
  refusal that is not on the list turns the whole line red.
- Fix: list every refusal string of `boundary.rs` that the path can reach, and give each the branch it routes to
  (see M2).

**M6. The scheme of `8 pi` is comparable to the nearest margin.**
- Stake: "Owed beside every outcome: ... the walk's matching constant to the DR-bar coupling."
- Evidence: HALF-1 prints the half read in MS-bar as `25.2654` (SU(5)) or `25.3449` (SO(10)), a shift of `0.133` to
  `0.212`. The shortest-lifetime representative's floor is `25.359`, which is `0.226` above `8 pi` and `0.014` above
  the SO(10) MS-bar reading. Over the survivors the scheme moves the root count.
- Fix: print line WALL at `25.2654` and `25.3449` beside the staked DR-bar `8 pi`, deciding no branch, as HALF-1 did.

## S: should fix

**S1. The survivors' outcomes do not combine into one statement for the line.**
- Stake, section 7: "WALL-NO-ROOT everywhere"; "WALL-MET at some survivors"; "WALL-HIGH or WALL-LOW at every root".
- The three cases are not a partition as written, and "at some survivors" is an existence claim over 3,649 lines,
  which is look-elsewhere.
- Fix:
  - Make the rule ordered and exhaustive. First, no root at all. Second, any root with the median of the roots'
    `alpha_s` met. Third, every other case with a root.
  - Base the campaign statement on the fraction of roots met and the median, not on existence.

**S2. "Survivor with a root" means two things.** It means a C1 root (the 3,649) and a wall root (line WALL). Fix: call
them "C1-rooted" and "wall root".

**S3. The measured value.** The stake reads against `0.1180 +- 0.0009` (PDG 2024). The engine's `PDG24_ALPHA_S_MZ` is
`0.1179` (`units.rs:37`). TRIPLET-C1 solved at `0.1179` and printed its sigmas against it. Fix: name one value for the
bar, and say that the C1 roots and the G-C2B strings are at `0.1179`.

**S4. The bar in numbers.** MASSES-1's `1 %` budget is borrowed through HALF-1. Print its window, `[0.11594, 0.12010]`
(about `+-2.3` of the measurement's sigma), and say it is HALF-1's precedent, not derived for `alpha_s` here.

**S5. P-C2B's failing number.** One loop gives `x = 9` at about `0.1137`, against `0.1133` at `x = 10`. Fix: state the
failing string.

## N: notes

**N1. The line reads the spectrum, not `alpha_s`.** Conditions 1 and 3 are set by `alpha_em`, `sin^2 theta_W` and
the survivor's partner spectrum. At a common partner scale of `796.6` GeV, HALF-1 meets `8 pi` with both measured
couplings close. The median's floor of `26.33` comes from the split spectra of TRIPLET-1's survivors. Choosing which of
the three couplings to free is a look-elsewhere choice. Freeing `sin^2 theta_W` instead would change which survivors
root. Print it beside.

**N2. Prior art to add.**
- The tower's thresholds as faster running: Dienes, Dudas and Gherghetta (1998), the power-law running.
- Brane kinetic terms and strong coupling at the cutoff, as the size of the non-universal term at `M_s`: Hall and
  Nomura's naive dimensional analysis.

**N3. Line PROTON is sound.** At a wall root, `tau` scales as `(1/alpha)^2` at fixed `M_c`: `(25.13 / 26.77)^2 = 0.88`
at the median's scale, before `M_c` moves. The partition of PROTON is complete.

**N4. Wording is clean.** None of "input", "setting", "fitted", "put in", "counterterm", or the listed hedge words
appear. The witnesses are named, and the misfits are declared.
