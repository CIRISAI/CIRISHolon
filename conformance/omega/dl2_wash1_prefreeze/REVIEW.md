# DL2-WASH-1: the pre-freeze review

One adversarial review of `conformance/omega/DL2_WASH1_STAKE.md` at `09b6041a` (branch `omega/first-frame-rates`), read
end to end twice. Read with it: `CLAUDE.md` (step 5, "How a campaign runs", "The maximal", "Writing", "Building and
running"); `CAMPAIGNS.md` entries 117 to 122; `engine/crates/holon-baryo/src/two_sector.rs` lines 1 to 140;
`FRAME_JOIN1_STAKE.md` lines 25 to 60 (R1, R2 and its table, the band); `STEELMAN.md` lines 60 to 78 and 660 to 670;
`conformance/ERRATA_2026-12-07.md` row 1; `first_heat_prefreeze/NOTES.md` lines 125 to 140;
`first_heat2_prefreeze/REVIEW.md` item M4 in full; `FIRST_HEAT2_RESULTS.md` E1; `StraightLine.lean` (`one_frame_apart`
line 898, `step5_no_change_no_matter` line 1082); `Locks.lean` line 242. The four published sources were opened as PDFs
fetched by arXiv number alone and read as text: Buchmüller, Di Bari and Plümacher, hep-ph/0401240 (BDP); Barbieri,
Creminelli, Strumia and Tetradis, hep-ph/9911315 (BCST); Giudice, Notari, Raidal, Riotto and Strumia, hep-ph/0310123;
Engelhard, Grossman, Nardi and Nir, hep-ph/0612187 (EGNN). No sealed record was opened; the stake depends on none.

Every number of mine below is either a record's number restated, a ratio of the record's neutrino masses, or arithmetic at
a point off the staked cells. Nothing here is a value of `R2`.

Counts: **B 1, M 7, S 9, N 5.**

---

## B (blocking: the read cannot be trusted as staked)

**B1. The primary structure answers the campaign's question by construction, and it puts the term on the wrong
direction by the record's own spectrum and by the stake's own prior art.**

The stake, section 0: "The light mass matrix it gives is `m1 |p><p|`, so the term washes `p` alone, at strength `m1^2`.
The never-washed direction stays never washed. That is the structure **S-R1**, this stake's primary." Campaign 121's
question (`CAMPAIGNS.md` line 1000): "the excess stands if the never-washed direction also evades it."

1. *By construction.* With `Q = P` the term never touches `perp` (section 2, "`B` untouched"). Whether the never-washed
   direction evades the `Delta L = 2` washout is then fixed by the choice of `Q`, not read. No run under S-R1 can return
   an answer to the campaign's question other than "it evades", and section 7 states that answer as a finding of every
   non-failing branch ("the never-washed direction keeps the excess").
2. *The record's spectrum is full rank.* The record derives three nonzero light masses, `2.24`, `8.94` (`8.96` in
   `CLAUDE.md`) and `50.18` meV (`FRAME_JOIN1_STAKE.md` R2). For a full-rank light mass matrix, every lepton direction
   `e` has `<e| m m^dagger |e> >= m1^2 > 0`: no direction of lepton space is free of the off-shell `Delta L = 2` rate.
   BDP page 35 says what the rate is: "This term originates from the `Delta L = 2` processes ... with the heavy neutrinos
   `N1`, `N2` and `N3` in s- and t-channel", Eq. (132) `W = W0(z; m~1) + Delta W(z; M1 m-bar^2)`: at `s << M_j^2` it is
   the light-neutrino mass operator, all three masses, whatever generates them. "What gives `m2` and `m3` is campaign
   131's" does not remove them from the operator once the temperature is below their heavy states.
3. *The record's flavour structure puts `m2` and `m3` on `perp`.* `first_heat2_prefreeze/REVIEW.md` M4, third bullet:
   one Dirac mass for the three heavy states means they "couple to mutually orthogonal lepton directions", and the
   heaviest state's excess is "in the `m1` direction". The walk's `p` is that direction (`two_sector.rs` line 9,
   `E = |p><p| eps1`). Any direction orthogonal to it lies in the span of the `m2` and `m3` directions. So the walk's
   `perp` carries between `m2^2 / m-bar^2 = 0.0307` and `m3^2 / m-bar^2 = 0.967` of the single-flavour exponent once
   the temperature is below the lighter heavy states, and above it those states are on shell and wash `perp` by their own
   inverse decays at `K = 11.43` and `64.2` (the R2 table; M4 gives `exp(-13.5)` and `exp(-3 pi K / 8) = exp(-75.6)`).
   The two-flavour walk carries neither.
4. *The stake's own prior art says the opposite.* BCST section 3, Eq. (3.10): `rho' = S(P1 + ...) - gamma {P1, rho}/2 -
   gamma_DL2 {P3, rho}/2`, the dominant `Delta L = 2` term on `l3`, the heaviest light state's direction. Section 4,
   case (a), "`l1` and `l3` have orthogonal flavours": "the dominant `Delta L = 2` interactions cannot wash out the
   leptonic asymmetry in `l1`", and `l1` is "the lepton doublet to which `N1` couples" (Eq. 3.6). The protected direction
   in BCST is the one the decaying state couples to, the walk's `p`; the washed one is orthogonal to it, inside the walk's
   `perp`. EGNN Eq. (13) and the text after it say the same for `Delta L = 1`: the direction orthogonal to the washing
   state is protected from that state. Here the washing states are the lighter two, so it is `p` they spare. Section 8
   credits both for the reverse mapping.
5. *"Rank one" is not the cell run.* The record's rank one gives `K = 0.745` ("The one coupled copy washes out at
   `K = 0.745` where the record used `2.864`", `STEELMAN.md` line 73); the cells run at `K = 2.864`, the join's
   `m~ = m1`. S-R1 takes rank one's structure and the join's mass. At strict rank one there is no `m2` or `m3`, and the
   record's own derived masses are contradicted.
6. *The reader carries it to `p`.* The record's reader (`kappa` constant per unit `z`, R3) damps coherence in the tau basis
   at `p = 0.5` and keeps moving the excess between `p` and `perp` (section 0 says so). With `perp` washed, the reader
   drains `p` through it while it acts. So no direction of the two-flavour walk is protected while the reader runs, and
   which branch fires depends on the `perp` term the primary sets to zero.

*Fix (restate the read).* Fix the embedding of `(p, perp)` in three-flavour space from the record before the run: `p =
l1` (the heaviest state's direction, `m~ = m1`), `perp` in the span of `l2, l3` under the one-Dirac-mass structure. Stake
two primary rows, fixed now and both read: **S-O2** (`perp = l2`) and **S-O3** (`perp = l3`), each with `Q = (m1^2 P +
m_j^2 (I - P)) / m_Q^2` and the term applied where it is in its regime (M2). Add the lighter heavy states' inverse-decay
washout on `perp` while they are on shell, with the record's `W0` form at `K = 11.43` and `64.2` and `z_j = M_j / T`,
or state that window as owed and start the `perp` term only below it, printing which. The line's branch is the one both
rows fire; where they differ, a branch W-SPLIT prints both. Keep S-R1 beside as the BCST case-(a) limit on `p` alone,
labelled as a limit. Rewrite section 7 so no outcome states that `perp` keeps the excess unless a row with a nonzero
`perp` term reads it, and rewrite the forecast and section 8 to the BCST mapping.

---

## M (major)

**M1. The term's form per sector is not derived, and the spine's premise depends on it.** Section 2: "Each sector's
excess gains, in the travel, `- (Delta W / 2) {Q, n_s}`". BDP page 35 names the processes: `phi l <-> phi-bar l-bar` and
`phi phi <-> l-bar l-bar`. They turn leptons into antileptons, so the term couples the two sectors (a loss in one is a
gain in the other), where the record's `Delta L = 1` washout relaxes each sector to its own equilibrium. BDP and BCST
write the term on the net matrix `rho` only (BCST: `rho` is "the difference of the density matrices of leptons and
anti-leptons"). Two sector forms give the same net diagonal rate: the independent form (stake) and the converting form
`-a {Q, n}/2 + b Q n-bar Q` with `a = b`. For `Q = P` they differ by a factor `2` in the net's coherence damping and in
how the sum of the sectors evolves, and the walk's net is made from the two sectors' order. Also,
`StraightLine.one_frame_apart` takes the travel `E` per sector; a converting term is outside that form. *Fix:* derive
the per-sector form from the process list before freeze and stake it, citing the line of `one_frame_apart` it satisfies,
or read both forms with a branch stated only where both fire it.

**M2. The regime of Eq. (130) is not the walk's, and `z_lo = 3` misreads BDP.** BDP derive (130) and (202) for `s <<
M_j^2` with `N1` the *lightest* heavy state; (203) is the window `M1^2 << s << M2,3^2`. Here the decaying state is the
heaviest, and the one-Dirac-mass hierarchy puts the lighter two at `M m1 / m_j`, down by `m3 / m1 = 22.4` and
`m2 / m1 = 3.99` (ratios of the record's masses). The full-operator form holds only for `T` below them; the
own-exchange part on `l1` holds at `s << M^2`. BDP's "For `z_B >~ 3` we can use the low temperature limit (130)" is a
condition on `z_B`, with the factor integrated from `z_B` (Eq. 135); it does not switch the rate off below `z = 3`. By the
stake's own disclosed coefficient (`c_1` of order one at both cells), the term at `1 <= z <= 3` is comparable to the
record's `W0` there, where the excess is still being made. *Fix:* for the own-exchange term on `p`, use the `m~1^2` lines
of BDP Eq. (215) (the `N1`-alone part, valid with the RIS subtraction for `T < M1`, BDP page 49) from `z = 1`, and the
low-temperature form beyond; read the line at `z_lo = 1` and `z_lo = 3` both and state a branch only where they agree
(else W-SPLIT). For `perp`, see B1.

**M3. `F_susy = 1` is a value chosen for the primary.** Section 2: "The MSSM's further `Delta L = 2` channels ... are not
in (131): owed as `F_susy`". The primary reads at `F_susy = 1` with `g_l = 2`. In the MSSM the operator is `(L H_u)^2`,
whose components scatter leptons, sleptons, Higgs and higgsinos, and the asymmetry is shared with the sleptons; the
record's `K` already doubles for the same reason (`FRAME_JOIN1_STAKE.md`, the `m*` row). The factor enters `c` linearly,
and the stake's own integrals put the term at a fraction of an e-fold on `p`, so a factor of order two moves the read
across the `1/1.15` edge. *Fix:* count `F_susy` (and the slepton share in `g_l`) from the component expansion of the
superpotential operator before freeze, state it with its derivation, and read the primary there; keep `F_susy = 1`
beside.

**M4. The tail removes the order effect that step 5 says is there.** Section 2: "Both sectors take the same tail map, so
the tail adds no order effect of its own." Past `Z1 = 60` the walk's frames keep a changing read (`h` grows with `z` on
`edges_tau`) and a washout on `P` that does not commute with the tau-basis read at `p = 0.5`; by `one_frame_apart` the
two sectors then keep differing, and the record scales the net by `n_M`, so an `O(h)` order defect is `O(1)` in `A`. The
tail's term is, by the stake's disclosed integrals, `0.0200` and `0.00683` e-folds on `p`, the size of the `tol`
ceiling (`0.02`). The ruling that the tail on the walk's own frames is owed leaves an unbounded piece inside the
quantity `tol` is compared with. *Fix:* bound the tail's order defect before freeze (the commutator of the read and
the term times the tail's integral, per sector) and add it to `tol`, or extend the walk on its own frames until the
remaining integral times that bound is below a stated fraction of `tol`.

**M5. G-FORM's tolerance cannot be met by a correct instrument on the path the read uses.** G-FORM: `A - eq`, `B - eq` and
`X` each equal their start times `exp(-(1/3 - 1/6))` "within `4u` relative". On the module's path the frame's `Delta Om`
is the term's trapezoid on the record's grid, whose relative error G-QUAD itself bounds by `cosh(rho) - 1`; for a log
grid of `8000` points on `[0.01, 60]` (`rho = ln(6000)/7999 = 1.09e-3`) that is about `5.9e-7`, nine orders above `4u`.
Either G-FORM is red on a correct instrument, or it uses a closed-form `Delta Om` the read does not use. *Fix:* take
`Delta Om` from the module's tables and set the tolerance to G-QUAD's bound plus `4u`, or label G-FORM as a check of the
factor algebra on a closed-form `Delta Om` and add a row on the tables' `Delta Om`.

**M6. No gate reproduces a published washout with the same code.** G-ERRATA restates the errata's arithmetic, and no gate
runs the module against a published efficiency or a published flavour limit. *Fix:* add G-PUB: the general path,
single flavour (`Q = I`, read off, source on), at one published point of BDP section 4 (`kappa-bar_f / kappa_f` of Eq.
136 at a stated `(M1, m~1, m-bar)`, with the walk's own `z_B` printed), within a tolerance derived from the grid; and
G-BCST, the two-flavour general path reproducing BCST's two limits, case (a) (`Tr(P1 P3) = 0`: `l1` untouched by the
`P3` term) and case (b) (`P1 = P3`: the rate `X = m3^2 / m~1^2` times stronger), each with a plant (the projector
swapped).

**M7. The error in `tol` is named, not defined.** Section 2: "`e(.)` the measured Richardson errors". The definition
(which rungs, which difference, relative to what) is in the record's G6 (`FIRST_HEAT2_STAKE.md` line 112 refers to
"G6's measured Richardson error on `edges_tau`"), and the `0.02` ceiling is "the sum of the record's two G6 ceilings"
with no file and line. *Fix:* write `e(.)` out in the stake as a formula on `f(32), f(64), f(128)` and cite the G6
ceilings by file and line.

---

## S (should fix)

**S1. Two lines, no joint statement; the look-elsewhere count is not printed.** "Line W, per width": the widths can fire
different branches, and section 7 has no statement for that case. Section 5 prints "the branch it would fire" for about
ten beside variants (`z_lo = 1`, `z_s`, `omega` as printed, the first-frame start, S-1F, at two widths). *Fix:* state
the joint reading (a statement of the line needs both widths; otherwise W-SPLIT with both printed) and print the count
of lines and beside branches read.

**S2. G-ARITH has no plant.** The plants table covers every gate but G-ARITH, while M-CONTROL-CANNOT-FAIL says every gate
has one. *Fix:* add P-ARITH (one closed form's last bit flipped in the host).

**S3. P-DOUBLE can pass G-QUAD.** If the closed-form reference `c (1/z[i_lo] - 1/Z1)` uses the module's own `c`, doubling
`c` doubles both sides. *Fix:* compute the reference `c` in the host from `SOURCE.txt`'s symbols and the staked masses,
independently of the module.

**S4. Section 6 writes the extra factor on absolute `B`.** "`B` by `exp(-q_perp Delta Om)`" would wash the equilibrium.
G-FORM convicts it, but the stake should say `B -> eq + (B - eq) exp(-q_perp Delta Om)`.

**S5. W-BAND spends the record's uncertainty as an allowance.** `FRAME_JOIN1_STAKE.md`'s `+-15 %` is the stated
uncertainty of `d`; `d` and `A` enter the root as a product, so the edge is the same size, but "it stands within the
record's band" turns an uncertainty into a budget. The edges at `1/1.15` and `0` carry no tolerance. *Fix:* W-BAND states
the factor and that `n*` moves by it through the root (carried, not absorbed), and every branch prints `R2`'s distance
to its nearest edge in units of `tol`.

**S6. "Seen when this was written" omits numbers on the record that bear on the structure.** `K = 0.745` at rank one
(`STEELMAN.md` line 73); the R2 table's `K = 11.43` and `64.2` for the `m2` and `m3` states; M4's third bullet (orthogonal
directions) and its `exp(-75.6)` and `exp(-13.5)`; BDP Eq. (203) and page 35's "`N1`, `N2` and `N3`". *Fix:* add them.

**S7. The kernel tier carries part of the read off the kernel.** The tail is in `A_on` and is "host arithmetic with the
Rust referee"; lane W has its device letter (`CAMPAIGNS.md` line 434) and the stake says "No graphics card". *Fix:* put
the tail on lane W's kernel (it is the read and the exact washout, both in lane W's operation set), or state why the host
carries a part of the primary read; and name the amendment's mode and digest rows as FIRST-HEAT-3's A2 did
(`48e8e67e`: crate 4's file, its `wframes` modes, its DIGESTS rows).

**S8. The EGNN citation is for the other washout.** Section 8 cites EGNN Eq. (13) for "an excess protected from the
`Delta L = 2` washout"; EGNN Eq. (13) and the text after it are about protection from `N1` washouts (inverse decays).
*Fix:* cite it for the `Delta L = 1` protection, with B1's mapping.

**S9. G-TAIL's contraction ratio is undefined where the split is exact.** With `Q = I` (S-1F, beside) the term commutes
with the read, the Strang error is zero, and `|t_32 - t_16| / |t_64 - t_32|` is `0/0` at rounding; the same holds on any
rung where the read's factor has underflowed. The `2^-10` ceiling on `e_T` is chosen, not derived. *Fix:* green when
`|t_64 - t_32|` is below G-TAIL0's rounding bound, the ratio test above it; derive the `e_T` ceiling from `tol`'s budget
(M4).

---

## N (notes)

**N1. The BDP quotations check.** Eq. (130) (with `m` "the absolute neutrino mass scale"), Eq. (131) `≃ 0.186`, Eq.
(136), Eq. (139) `m^2 = 3 m1^2 + Delta m^2_atm + 2 Delta m^2_sol` (equal to the sum of the three squares, as the stake
writes), `g* = g_SM = 106.75` (page 3), `v = 174` GeV and `g_N1 = g_l = 2` (page 7), page 30's "For values of
`M1 << 1e14` GeV ... neglecting the `Delta L = 2` washout term", Eqs. (202) and (203) with `m~1^2 + m^2 - 2 m1^2`, and
the RIS subtraction derived "in the case of non-relativistic heavy neutrinos, i.e. `T < M1`" (pages 49 and 50): each is
in the PDF as the stake quotes it. My evaluation of (131) from its symbols at `M_p = 1.22e19` GeV, `g* = 106.75`:
`0.1877`, as the stake's.

**N2. Which `g*` the printed `0.186` matches.** The stake's own arithmetic gives `0.1877` at `106.75` and `0.1860` at
`108.75`. If the printed figure is the `108.75` one, the ratio should be `sqrt(108.75 / g*)`; the difference is `0.9 %`,
below every edge. State the choice.

**N3. The other citations check.** Giudice et al., hep-ph/0310123: "(and almost only on `m~1` if `m_N1 << 1e14` GeV i.e.
when `Delta L = 2` scatterings mediated by ...", as the stake has it. BCST case (a)'s sentence is verbatim; its sense is
B1's.

**N4. `tan beta = 50` against the closed loop's `51.9`.** `(v / v_u)^4` is `1.00080` at 50 and `1.00074` at 51.9; nothing
moves, but say which record fixes 50 (FRAME-JOIN-1's primary).

**N5. Wording.** No hedge word and none of the forbidden words for the frame; no durations. Each number carries its
regime except `omega_f = 0.12716`, whose content (`g* = 228.75`, `tan beta = 50`, `F_susy = 1`) should sit beside it.

---

## Verdict

Restate the read. The gates, plants and branches are close to freezable after M5 to M7 and S1 to S9, but the primary
structure S-R1 sets the `Delta L = 2` term on `perp` to zero, and that is the quantity the campaign asks about. The
record's own three nonzero masses, its one-Dirac-mass orthogonal structure (M4), BDP's page 35 and BCST's case (a) all
put the dominant term on the direction orthogonal to the one the heavy state couples to, which is the walk's `perp`, and
spare `p`. Restated with `p = l1` and `perp` bracketed by `l2` and `l3` (B1), the per-sector form derived (M1), the
term in its regime from `z = 1` (M2), `F_susy` counted (M3) and the tail's order defect bounded (M4), the line reads the
question campaign 121 poses, and then it can be frozen.
