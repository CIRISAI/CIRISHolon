# DL2-WASH-1: the response to the pre-freeze review

The review is `REVIEW.md` beside this file, of the draft at `09b6041a`. The research lead's ruling: every finding is accepted, and
the read is restated as the reviewer proposes. Each item is applied in one pass to `../DL2_WASH1_STAKE.md`; below, item by item,
the ruling and where the fix landed. Nothing was built or run.

| # | finding | ruling | where the fix landed |
|---|---|---|---|
| B1 | the primary answers the question by construction and puts the term on the wrong direction | accepted; the lead's ruling: `p = l1`; two primary rows with `perp` along `l2` and along `l3` under the record's one-Dirac-mass structure; S-R1 kept beside as BCST's case-(a) limit, deciding nothing; the lighter states' own on-shell washout added or named as owed | section 0 ("The two directions, embedded in lepton space"; S-O2, S-O3; "Which term washes which direction"); section 2 adds `(m1 / m_j) W(z_j; K_j)` on `perp` (added, with BDP Eq. 132 as the reason); section 3 W-SPLIT; S-R1 and S-1F beside, labelled as limits; section 7 rewritten so no outcome states that `perp` keeps the excess; the forecast and section 8 rewritten to BCST's mapping |
| M1 | the per-sector form not derived | accepted; the lead's ruling: derive the coupled form, or state the uncoupled form as a ruling with the coupled term's size bounded | section 2, "The per-sector form, derived from the record's construction": the record's sectors are copies of the single-matrix equation (`two_sector.rs` lines 13 to 24, modelling choice 1), in which BDP and BCST write the term; the coupled form is the physical densities', which differs only on the sectors' common excess; that common excess is printed with the terms on and off; a walk on the physical densities is owed |
| M2 | the regime of Eq. (130) and the switch-on | accepted; the lead's ruling: the regime with the decaying state the heaviest is stated, and the switch-on follows BDP's own condition on `z_B` | section 2, "The regime of Eq. (130) and the switch-on": `z_on,1 = z_B` (Eq. 59), `z_on,j = max(z_B, 3 m_j / m1)`; G-ZB gates the root with plant P-ZB59; the row at `z_on,1 = 1`, `z_on,j = m_j / m1` beside |
| M3 | `F_susy = 1` chosen for the primary | accepted | section 2, "`F_susy = 3`, counted": the component expansion of `(L H_u)^2`, three vertices of amplitude `2 lambda`, the rate `6` times the Standard Model's in the supersymmetric limit with Boltzmann statistics, the slepton's share doubling `g_l`; the primary reads at `3`, `F_susy = 1` beside |
| M4 | the tail removes the order effect | accepted | section 2, "The tail past `Z1 = 60`, with its order effect": the first-order equation of the order coefficient, `D' = L D + (1/z)[L_R, L_E] y`, carried to `Z_T = 1.97e6` with `e_rest` added to `tol`; G-ODE ties it to the walk's own frames on `[60, 120]`, plant P-ODE-SIGN |
| M5 | G-FORM's tolerance on the read's path | accepted | G-FORM (i) the factor algebra on the closed-form `Delta Om`, within `4u`; (ii) the tables' `Delta Om`, within G-QUAD's bound plus `4u` |
| M6 | no gate reproduces a published limit | accepted; the lead's ruling: a gate that reproduces BCST's two limits by the same code | G-BCST, (a) `l1` untouched by an orthogonal term with the read off, (b) the term on `p` at `X = m3^2 / m1^2`, both EXACT, plant P-SWAP |
| M7 | the error in `tol` named, not defined | accepted | section 2, "The read": `e` written out from `rich_on` with its lines; the ceilings cited by file and line |
| S1 | no joint statement; the look-elsewhere count | accepted | section 3, the line's branch over the two rows (W-SPLIT); section 5, the count: one line read, 26 branch rows shown |
| S2 | G-ARITH has no plant | accepted | P-ARITH |
| S3 | P-DOUBLE can pass G-QUAD | accepted | G-QUAD's reference `c` is the host's own, from `SOURCE.txt` and the staked masses |
| S4 | the factor on absolute `B` | accepted | section 2, "In the walk, exactly": `B -> B + (B - eq)(exp(-om_perp) - 1)`, exact at `om_perp = 0` |
| S5 | W-BAND spends the uncertainty | accepted | W-BAND: the factor printed and carried into the root, not absorbed; every row prints its distance to the nearest edge in units of `tol` |
| S6 | "Seen" omits numbers on the record | accepted | "Seen": `K = 0.745`, the `K = 11.43` and `64.2` rows, M4's orthogonal directions and its `exp(-75.6)`, `exp(-13.5)`, BDP Eq. (203) and page 35; and the reserve on `K = 64.2`, named for the lead |
| S7 | part of the read off the kernel | accepted | section 6: the kernel tier is a fork of lane W with the new EVOLVE on pages of its own, its amendment naming crate 4's file, `wframes` modes and DIGESTS rows as `48e8e67e` did; the tail on the host, with the reason, tied to the kernel's frames by G-ODE |
| S8 | the EGNN citation | accepted | section 8: EGNN for the `Delta L = 1` protection, BCST for the `Delta L = 2` one, in B1's mapping |
| S9 | G-TAIL's ratio undefined where exact | accepted | G-TAIL: green below G-TAIL0's bound, the contraction test above it; `e_T` counted in `tol` under the `0.02` ceiling |
| N1 | the BDP quotations check | no change | |
| N2 | which `g*` the printed `0.186` matches | accepted | section 2: `sqrt(106.75 / g*)` by BDP's stated `g*`; the `108.75` variant beside |
| N3 | the other citations check | no change | |
| N4 | tan beta `50` against `51.9` | accepted | section 2: tan beta `50` from FRAME-JOIN-1's primary |
| N5 | `omega_f`'s content beside it | accepted | "Seen" and section 2 state `g* = 228.75`, tan beta `50`, `F_susy` with each `omega_f` |

## Addendum: the additions review and the research lead's ruling on `K = 64.2`

The additions review is `REVIEW_ADDITIONS.md` beside this file, of the stake at `553093b2` (B 0, M 6, S 4, N 7). The lead's ruling:
every finding accepted. The research lead's ruling of 2026-12-13 ("Of course"): the stake may use `K = 64.2` as the lightest heavy
state's own washout of the orthogonal direction. Both are applied in one pass to `../DL2_WASH1_STAKE.md`. Nothing was built or run.

| # | finding | ruling | where the fix landed |
|---|---|---|---|
| ruling | `K = 64.2` and the reserve | the research lead's ruling | "Seen", "The reserve", and the M-RESERVE-BREACHED note: the ruling, its date, and that the blind crossing was read before this use |
| M1 | `F_susy = 3` holds only with Boltzmann statistics | accepted; the lead's ruling: the primary is `F_susy = 2`, the divisor matching the record's quantum-statistics normalisation (`N_l^eq = 3/4`, BDP Eq. 20); `3` and `1` beside; the record's `K` carrying the same slepton share cited; the factor `6` kept with the reviewer's argument; Plümacher's D.7, D.8 cross-check owed | section 2, "`F_susy = 2`, counted": the totally symmetric fourth derivative and `3a + 6b = 6 (a/2 + b)`; the divisor; `FRAME_JOIN1_STAKE.md` line 29 for the doubled width, its `SUSY.md` row 9 not in this repository and owed; the cross-check owed; "Seen" and section 5 at `F_susy = 2` with `3` and `1` beside; section 7 |
| M2 | the on-shell term is not Eq. (132) | accepted | section 2: BDP's `W_ID` (Eq. 21) for state `j` in its own variable, the stake's construction, EGNN credited; Eq. (132) cited for what it holds |
| M3 | the switch-on on `perp` is chosen | accepted; the lead's ruling: derive it from `s << M_j^2` with the thermal mean of `s`, or make each candidate its own line | section 2: `<s> = 18 T^2` gives `z_j >> 4.24`, a strong inequality with no edge, so not derived; three lines L-zB, L-1, L-3, each with its own branch (section 3), the count printed (section 5), section 7 "the read brackets the term"; the reviewer's integrals `414`, `73.2`, `24.4` and `13.1`, `13.0`, `4.35` in "Seen"; `z_on,1 = z_B` kept as BDP's own with `z_Delta = 8.24 > 3.96` |
| M4 | `y` must be the excess | accepted | section 2's tail equations in `n = y - eq`, with the one-line derivation from the walk's step; `f = Tr D` with `D` read as `(A, B, X)` |
| M5 | G-ODE's strength search | accepted | G-ODE: the window of `k` derived from `2^k I exp(-2^k I)`, the commutator's part printed at every `k`, red if no `k` clears `10` tolerances |
| M6 | S-O3's washout lies in the host's tail | accepted | section 6, "Which washout lies where", with each row's and line's kernel and tail shares; G-ODE's `k = 0` row printed on the staked structure |
| S1 | P-PROJ's failing number | accepted | P-PROJ: from the first frame at which `B != eq` and `om_p > 0` |
| S2 | G-GEN's exactness rests on `$a_exp`'s row 0 | accepted | section 2 states the condition; G-GEN prints `$a_exp(-0.0)` and `$a_exp(0.0)` on the kernel and in both referee modes |
| S3 | no closed-form gate for the on-shell term | accepted | G-ONSHELL against `3 pi K_j / 8` with the remainders and the trapezoid bound, plant P-ONSHELL (the factor `m1 / m_j` dropped) |
| S4 | G-BCST are code-path identities | accepted | renamed G-PATH; S-1F with the read off against BDP Eq. (136) printed beside, not a gate |
| N2 | `c_3 = 1640.53` | accepted | "Seen" quotes `1640.53` at `F_susy = 3`; the primary's `c_j` at `F_susy = 2` from the unrounded `omega_f` |
| N6 | `K_j`'s formula | accepted | section 2: `K_j = K m_j / m1`, `11.4312` and `64.1629` at the cell, the walk's; G-REC reads `11.43` and `64.2` against them to their printed figures |
| N1, N3, N4, N5, N7 | checks that hold | no change | |
