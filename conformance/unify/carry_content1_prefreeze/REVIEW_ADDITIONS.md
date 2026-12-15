# CARRY-CONTENT-1: review of the additions made after the one review (lines Y, T, M and the enumeration)

Stake read: `../CARRY_CONTENT1_STAKE.md` at `55d2c2c9`. Records read on main (`wt-lead`): `TRIPLET_C1_RUN.txt`,
`TRIPLET_C1_STAKE.md`, `TABLE_ROWS2_RESULTS.md`, `table_rows2/top_closure.txt`,
`engine/crates/holon-unify/examples/triplet_c1.rs`, `engine/crates/holon-unify/src/boundary.rs`. Outside source opened:
Kapetanakis, Mondragon and Zoupanos, hep-ph/9210218 (arXiv HTML of v1). Arithmetic: `node -e` one-liners, reproduced
inline below. No build, no run.

## The method check asked for: KMZ model A with the stake's row formula

Row formula (stake section 2, item 3): `sum_tau m_f(tau) z_tau = 12 dim(f) C_2(f)`. For SU(5), `12 dim C_2 = 288 T`:
`5`, `5bar`: `144`; `10`: `432`; `24`: `1440`. Model A's family-diagonal terms are `10_i 10_i H` (`z1`, `m_10 = 2`) and
`10_i 5bar_i Hbar` (`z2`, `m = 1` each). Rows: `5bar_i`: `z2 = 144`; `10_i`: `2 z1 + z2 = 432`, so `z1 = 144`.
Normalisation by the same rule the stake uses for its `240` (`gamma` of one component `= m |C|^2 / (6 dim f)`):
`gamma_H = z1 g^2 / 30 = 3 g_t^2` gives `|C|^2 = 90 g_t^2`, so `g_t^2 = 144/90 g^2 = (8/5) g^2`; `gamma_Hbar = z2 g^2 / 30
= 4 g_b^2` gives `g_b^2 = 144/120 g^2 = (6/5) g^2`. Both are KMZ's Eq. (7). **The row formula with coefficient `12`
reproduces the published solution.** The same rule gives the stake's SO(10) normalisation: one `16 16 10` term has
`gamma_10 = |C|^2/60 = 4 y^2`, so `|C|^2 = 240 y^2` (and `gamma_16 = |C|^2/48 = 5 y^2`, the doublet and triplet
channels together). The `240` is right under the stated convention.

## B: blocking

**B1. Lines Y and T are decided by the traced rows before the read.** Stake, section 5: "Line Y. Not computed ...
No forecast is made of which branch fires." and "Line T. Not computed; no forecast."
*Evidence.* Sum the diagonal rows over every copy of each representation. With `Z1 = sum z(16 16 10)`,
`Z2 = sum z(16bar 16bar 10)`, `Z3 = sum z(16 16bar 45)`, `Z4 = sum z(10 10 45)` (singlet terms are zero), the four
traced rows are
`2 Z1 + Z3 = 1080 N16`, `2 Z2 + Z3 = 1080 N16bar`, `Z1 + Z2 + 2 Z4 = 540 N10`, `Z3 + Z4 = 4320 N45`:
four equations, four unknowns, determined: `Z3 = 180 (N16 + N16bar - N10) + 2880 N45`. Requiring every `Z >= 0` (and
`Z3 = 0` without a 45 or a 16bar, `Z4 = 0` with fewer than two 10s), over the 90 `b = 0` contents
(`N16 = 3 + B`, `N16bar = B + E`, `N10 = 1 + A2 + D`, `N45 = C`):
- **78 of 90 are Y-NONE by hand.** The traced rows are necessary conditions, so no LP can rescue them.
- **12 pass.** Four have `C = 1, B = 0, E = 3, A2 + D = 3`: there `Z1 = 0`, so every `16 16 10` coupling is zero and
  line T reads `[0, 0]`, T-MISSES. Eight have `C = 0`, `(B, E) = (1, 3)` or `(2, 1)`, `A2 + D = 7`, eight `10`s
  (`Z1 = 2160` or `2700`).
- For the eight, the `16_3` row (`2 z(33, A1) + ... = 1080`) gives `z <= 540`, `(y/g)^2 <= 9/4`, and `lo = 0` is reached
  by putting `16_3`'s load on any of the other seven `10`s. The interval spans the band: T-MEETS by construction.
- **Y-ISOLATED cannot fire.** Every feasible content has more unknowns than independent rows (the four `C = 1` contents:
  nine `z(16_i 16bar_k 45)` on six rows of rank five; the eight: dozens of `16_i 16_j 10_a`).

*Fix.* Move this into "Seen" under M-SOLVED-THEN-PREDICTED, with the 78 / 4 / 8 split. Line Y's open content is only
the sufficiency of the transport system on the 12 and the off-diagonal conditions; stake that, or record Y as solved.
Line T as written tests nothing (see also M3).

**B2. No finite candidate holds three chiral families.** Stake, section 7: "A Y-ISOLATED content is the candidate for
all-order finiteness"; "With a solution ... `1/alpha_U (M*) = 8 pi` ... by construction."
*Evidence.* Net families are `N16 - N16bar = 3 - E` (B pairs cancel). The 12 contents of B1 have `E = 3` (net `0`:
`(7,1,0,0,3)`'s four 16 and four 16bar, and all four `C = 1` contents) or `(B, E) = (2, 1)` (net `2`). Every
three-family content (`E = 0`, 30 of the 90) is Y-NONE by the traced rows. With `C = 0` the rows force
`N10 = N16 + N16bar`, so `N16 + N16bar = 8` and the net count is even: KMZ section 4, verbatim, "eight 10, n 16 and
(8-n) 16bar (with 5<=n<=8) ... can accommodate an even number of fermion families". `n = 4` (`B = 1, E = 3`) lies below
KMZ's range: it is vectorlike.
*Fix.* Print `N16 - N16bar` for every content and state a three-family condition in section 6. The finding as it
stands, by hand: no `b = 0` content of the record's pieces with three net families satisfies one-loop finiteness.
That is a result for the lead, not a branch to wait for. Section 7's "candidate" and "by construction" sentences
must not attach to a net-0 or net-2 content.

**B3. Line M is decided before the read, and its bar is not derived.** Stake, section 6: "MS-INSIDE | `8 pi` lies between
the smallest and the largest `1/alpha (M_s)` over the survivors with a root".
*Evidence.*
- The column is the 1-2 crossing at `M_s` (`triplet_c1.rs:91` prints `t.unif.inv_g`; `boundary.rs:466-497`), so it is
  the four-dimensional coupling at the cutoff, as the stake says.
- The record has it at three representatives: `26.774` (x `1.2765`), `27.027` (x `1.7553`), `28.162` (x `3.5128`)
  (`TRIPLET_C1_RUN.txt` lines 7-11): it rises with `x`.
- The solve has `x > 1` (`X_LO = 1 + 1e-9`), and the `x -> 1` limit is the plain four-dimensional meeting, `26.34` at
  the nearby T5 row (`TRIPLET_C1_STAKE.md` line 100). `8 pi = 25.133` needs a survivor about `1.2` below that.
  MS-OUTSIDE is the stake's own forecast, and the record nearly fixes it.
- Min to max over 3,649 scan survivors is set by the scan's edges, not by an error. The printed `0.0076` is HALF-1's
  meeting-scale error at `M*`, with another spectrum and another instrument.
- The identification itself was made with the record in view. "The coupling the whole fixes is the four-dimensional
  zero-mode coupling" (section 1) is a choice. The other natural choice, the five-dimensional dimensionless
  `g_5^2 M_s = 1/2`, gives `1/alpha_4 = 4 pi^2 x = 50.39` at the median.
*Fix (the honest line).* Either (a) record line M as seen ("in regime 5 the record's `1/alpha (M_s)` is `26.3` to `28.2`,
not `8 pi`") and send the regime question to the lead as a ruling, with no staked branch; or (b) stake a prediction:
impose `1/alpha (M_s) = 8 pi` as a third condition in TRIPLET-C1's solve, free `alpha_s (M_Z)`, and read
`alpha_s (M_Z)` (with `M_c` and `tau_p` beside) against `0.1180 +- 0.0009`. The bar comes from the measurement, and the
outcome is not on the record. Either way the identification of the fixed coupling is a ruling committed before the read.

## M: major

**M1. The quoted condition and its coefficient disagree.** Stake, section 2: "Kapetanakis, Mondragon and Zoupanos,
Eq. 3, `C^{ikl} C_{jkl} = 2 delta^i_j g^2 C_2(R_i)`" and then "`= 12 dim(f) C_2(f) = 540 T(f)`".
*Evidence.* KMZ prints Eq. (3) exactly so, with `W = (1/6) C_ijk phi phi phi`. Traced over field `f` with the stake's
`C_2 = T dim G / dim R`, it gives `sum m z = 6 dim C_2 = 270 T`. The stake's `540 T` is the condition
`(1/2) C C = 2 g^2 C_2`, from `gamma^(1) = (1/2) Y Y^dagger - 2 g^2 C_2` (the Jones, Mezincescu and Yao / Martin and
Vaughn form). That is the form that reproduces KMZ's `8/5` and `6/5` above with MSSM-normalised `gamma_H = 3 g_t^2`. KMZ's
printed `2` therefore sits on a normalisation of its own. The factor leaves line Y's branches unchanged (it scales
every row), but it halves line T's `(y/g)^2`.
*Fix.* State `gamma^(1)` with its source and normalisation, write the condition as `(1/2) C^{ikl} C_{jkl} = 2 g^2 C_2`,
and note KMZ's Eq. (3) as the same condition in KMZ's normalisation.

**M2. The `240` and the method are ungated.** G-MSSM gates the row formula on one MSSM term. Nothing gates the SO(10)
normalisation or a published finite solution.
*Fix.* Add G-KMZ-A: model A's family-diagonal rows give `z1 = z2 = 144`, `g_t^2 = (8/5) g^2`, `g_b^2 = (6/5) g^2`
(plant: `m_10 = 1` for `10 10 H` gives `z1 = 288`, `16/5`). Add G-SO10Y: one `16 16 10` at `|C|^2 = 240` gives
`gamma_10 = 4`, `gamma_16 = 5` (plant: `|C|^2 = 120`).

**M3. Line T's term is not the top Yukawa.** Stake, section 2: "`(y / g)^2 = z / 240` for the term `16_i 16_i 10_A1`".
*Evidence.* Every C = 0 finite content has eight `10`s. The light `H_u` is a combination of their eight doublets, set by
mass terms the stake does not fix, so `y_t = sum_a U_a y_{33a}`. `z(33, A1)` is `y_t^2` only if `H_u` lies in `10_A1`.
TRIPLET-1's reader being one `10` does not place the light doublet there in a content with seven more.
*Fix.* Read `sum_a z(33, a) / 240`, the upper envelope of `y_t^2` by Cauchy-Schwarz, and name the doublet mixing as
owed; or drop line T (B1 already decides it).

**M4. The band is a scan range and one of three record values.** Stake, section 6: "the record's band
`[0.6315, 0.6765]` (`top_closure.txt`'s `y_U` at the partner scales `500` and `5000` GeV, with `g_U^2 = 1/2`)".
*Evidence.*
- `500` to `5000` GeV is `top_closure.rs`'s scan (`TABLE_ROWS2_RESULTS.md` line 47: "For the partner scale `m_S` from
  500 GeV to 5 TeV"). The partner scale is owed (88, 131), so the edges are not derived.
- The record holds three values in these units: `0.631`-`0.676` (top fitted), `0.7193` (HALF-1's `0.59970`), and
  `0.8943` (the loop closed on the horizon at `y = 0.6687`, same file, line 58). The stake bars on the first and only
  prints the second.
- `g_U^2 = 1/2` is holonomics' value. The record's own `g_U` at the meeting, where `y_U` was read, is
  `4 pi / 25.2511 = 0.49766`, which moves the band to `[0.6344, 0.6797]`.
- The band cannot be tuned to change the outcome, since the interval is `[0, 9/4]` or `[0, 0]` (B1).
*Fix.* Name the edges as the scan's range, state which `g_U` and why, and print all three record values. Better, fold
line T into the B1 disclosure.

**M5. Dropping the off-diagonal conditions; section 7 overstates.**
*Evidence.*
- The traced rows are necessary, so Y-NONE is final. Adding the off-diagonal conditions can move a Y-FAMILY content to
  Y-NONE or shrink it, never the reverse. So the omission can change which branch fires, in one direction.
- Parkes and West's two-loop vanishing needs the full matrix `gamma = 0`, so section 7's "With a solution the running is
  zero to two loops ... by construction" does not follow from the diagonal rows alone.
- An isolated point in `z` is not an isolated point in the couplings (phases, rotations among copies).
- KMZ reach an isolated solution only after `Z_7 x Z_3` and Q-parity restrict `W`. The stake admits every invariant,
  family-mixing included. The record's own `Z_4^R` (TRIPLET-C1: 16 at 1, 10 at 0) restricts the terms and is not used.
*Fix.* Make section 7 conditional on the off-diagonal conditions, read as owed. Apply the record's `Z_4^R` to the list
of terms, or say why not.

## S: smaller

**S1. Regime 5's relation.** `1/g_4^2 = (pi R/2)/g_5^2` matches the record's interval (`y` in `[0, pi R/2]`,
`M_c = 1/R`, `TRIPLET_C1_STAKE.md` line 15) at tree level, bulk only. At the median `x = 1.28` the bulk volume factor is
`M_s pi R / 2 = pi x / 2 = 2.0`, which does not suppress brane kinetic terms on the Pati-Salam wall. So "fixes the
four-dimensional zero-mode coupling" through `g_5` alone is not exact there. The column line M reads is the
four-dimensional crossing, which already includes whatever the instrument models, so the line is consistent. The
sentence in section 1 should say "tree level, bulk only".

**S2. G-KMZ2 checks an identity.** At `b = 0` the gauge part of `b2` is `4 sum T C_2(R)`, and the Yukawa term under
`gamma = 0` is `4 sum dim C_2^2 / dim G = 4 sum T C_2`: equal for every content. The gate checks the arithmetic, not
the finiteness physics. Keep it, but call it that. G-KMZ-A (M2) is the physics check.

**S3. "Seen" quotes four `y_U` values for "`500` to `5000` GeV"** and skips the `3000` GeV row (`0.57697`). Quote all
five, or say "at 500, 1000, 2000, 5000".

## N: notes

**N1.** Lower band edge: `2 x 0.56187^2 = 0.63140`, so `0.6314`, not `0.6315` (lines 41 and 215). The upper edge
`0.67649` is right.

**N2. The enumeration reproduces exactly.** Over `A2` 0-17, `B` 0-4, `C` 0-2, `D` 0-3, `E` 0-3 with
`A2 + 4B + 8C + D + 2E = 17`: `4320` contents, `90` at `b = 0`, `30` with `E = 0`, `60` with `C = 0`, `18` with both.
The two eight-10 contents check (`7 + 4 + 6 = 17`, `7 + 8 + 2 = 17`), and they are the only ones with `A2 = 7`,
`C = D = 0`. Plants: P-COUNT (E index 3) gives `78`, red; P-SO10 (`T(16) = 3/2`) gives `0`, red. G-KMZ2's `1088/5` and
its plant's `208.9` check, as do G-MSSM's `3, 1, 2` and P-MSSM's `9, 3, 6`. The caps on A2, B and C are budget caps and
never bind at `b = 0`; the caps on D and E (one per family) are the only ones that shape the space.

**N3. Credit KMZ as a convergent finding.** The traced rows force every C = 0 finite content into KMZ's section 4
shape (`N10 = 8`, `N16 + N16bar = 8`). That is a convergent finding to credit by name, not "the shape of two of line B's
contents".

**N4. Sources.** KMZ was opened (Eq. (1), (3), (7), (15), section 4 quoted above). Parkes and West, and Jones,
Mezincescu and Yao, were cited for the standard `gamma^(1)` form and not re-opened here. The `8/5` check above is the
operative test of the normalisation.

## Verdict

The additions do not stand as staked. The arithmetic of the restatement checks: the `240`, the enumeration's
`4320 / 90 / 30 / 60 / 18`, the gates' numbers, and the row formula, which reproduces KMZ's `8/5` and `6/5`. But all
three new lines are decided before the read.
- Line Y is decided by the four traced rows: 78 of 90 contents are infeasible by hand, 12 pass, and none can be
  isolated.
- Line T is decided by the same rows: `[0, 0]` on four contents, `[0, 9/4]` spanning any band on eight.
- Line M is decided by the record's own representatives and the `x > 1` floor, against an undrawn min/max bar.
- The finite survivors all have zero or two net chiral families, never three (KMZ's "even number of families").
That is the actual finding. It belongs in "Seen", in front of the lead, before anything is frozen. A line worth staking
is line M's prediction form (B3, b): impose `1/alpha (M_s) = 8 pi` on TRIPLET-C1's solve and read `alpha_s (M_Z)`
against its measurement. Freeze only after B1 to B3 are answered and M1 to M5 applied.
