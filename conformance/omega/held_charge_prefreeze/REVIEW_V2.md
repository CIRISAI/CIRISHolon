# Review of HELD_CHARGE1_STAKE_V2

Read: the stake, held_reads.rs (survey_free, sin_theta, beat_from, substeps, SUBS, gvec, cum, p_places, p_sequential, dtable, richardson, shares), examples held_reads1.rs and held_reads1b.rs, HELD_READS1/1B results and runs. Only scratch check run: one toy mode `k = (0.7, 1.9, 2.6)` (on no lattice), `T = 200, 400, 800`, off the staked point.

## Blockers (8)

**B1. Section 3, HC-1/HC-2/HC-5/HC-9, branches GEO, M-GEOMETRIC, C-MEAN: forced by the carrier, not tests of the world.**
Fault: every flavour turn is about z and the turns commute, so the per-beat map is `R(Theta_k - b) E R(b)` with `Theta_k = delta Phi_k`, `b = delta_t cum_k(p)`. The mode enters only through `Phi_k` and `cum_k(p)`, and `p` only through `b`. So `D_k(p) = cum_k(p) J(Phi_k)`, `F_k(p) = cum_k(p)/Phi_k` is forced, and so are HC-9 (read axis drops out), HC-2 (J depends on `Phi` alone, and `sigma` preserves `Phi`), and HC-5/C-MEAN (first-order linear response in width). Toy check, three-point Richardson: `p=4` 0.203003 against `cum/Phi` 0.203001; `p=9` 0.565929 against 0.565932.
Consequence: the booleans `L`, `Th`, `Ge`, C-ONE, C-FRAME and C-MEAN are functions of `gvec(k)` and the banked lattice `F(p)`, decidable by arithmetic with no walk. A run can only certify the code.
Smallest text fix: in section 3 add "HC-1, HC-2, HC-5, HC-9 follow from the carrier (single-axis commuting turns: the beat map depends on k only through Phi_k and cum_k(p)); a pass certifies the instrument, a failure is an instrument fault (B0), not a result". Move GEO-FAILS and ORB-FAILS (on shareable resolved modes) to B0. Make the table `cum_k(p)/Phi_k` beside `F(p)` a T-ALL column.

**B2. Section 2 against section 4, N1 and HC-5: the normaliser of `N1` is defined two ways.**
Fault: section 4 normalises the comb by "the same total width at place 15", which for `N1` (total width r) gives about `sum F / r`. Section 2 and HC-5 say `N1 = sum_i F_k(p_i)` and `C = N1/r`, which needs the single-width `D_k(15)`. Two coders differ by a factor r.
Fix: in section 4 write "`C_k(S)` and `N1_k(S)` are both normalised by the single-width `D_k(15)`; the place-0 reference carries the comb's own total width."

**B3. Section 2, place weights: `a_i = cos(theta_i)` is not defined by the named code.**
Fault: `sin_theta` returns only a sine. Held means axis parallel or antiparallel, so `cos` is +1 or -1 depending on the quaternion's sign. A mix gives `sum a_j = 0` and HC-6's "derived from the freeness test" fails.
Fix: `a_i = sqrt(1 - sin_theta_i^2)` (that is `|cos|`), and HC-6 reads `w_i = 1/r` to `1e-9`.

**B4. Section 6 G-ORB and plant (xiv): the plant cannot be convicted.**
Fault: G-ORB goes red only if a mode in a size-3 orbit breaks the shift rule. `sigma` applied as a swap yields no size-3 orbits and the gate is vacuously green. Closure is expected: the 1B place-set table is closed under +5 (for example [2], [7], [12]; [1,4,8], [6,9,13], [3,11,14]).
Fix: G-ORB also red if any held mode is in an orbit of size other than 3 or 1, if `sigma^3 != id`, or if the orbit sizes do not sum to 108. Name `sigma(k1,k2,k3) = (k3,k1,k2)`, which gives `g_s(sigma k) = g_{s-5}(k)` and shifts place sets by +5.

**B5. Section 9 plant (xiii): G-DEN cannot fail.**
Fault: it only classifies, so the origin is classified "not shareable" and the gate is green. G-A (109 distinct modes) would convict it.
Fix: name G-A as the convicting check. Add to G-DEN: red if a mode classed shareable has `|D_k(15)| < 1e-12`.

**B6. Section 8, Question 2, Question 1 and the view line: several reads per line with no rule for which one is the branch.**
Fault: M-* is "read per mode, per orbit, and in view D" and C-* "per mode and per orbit", and these can disagree. C-ONE, C-FRAME and C-MEAN have no orbit form except C-MEAN's.
Fix: "The line's branch is the per-mode view-C read. The orbit read and view D print their own branch label with suffix /O and /D; the suffixed labels settle nothing else." Define the orbit forms of C-ONE and C-FRAME or drop them from the orbit read.

**B7. Section 7 HC-8 and section 10 band: tolerances not derived.**
Fault (HC-8): `1e-3` per `(k,a,p)` is the lattice-level C5 bar. The lattice worst deviation is only predicted at 6.7e-4 at `eps = 0.0125`, and a per-mode `chi` near zero makes the ratio unbounded.
Fault (section 10): the plus or minus 10 % band on a ratio deviation is justified by "thirty times the 0.3 % scatter in z". These are different quantities. The deviation is a ratio of two z's whose ladder remainders largely cancel, and the band edges (`6.7e-5`, `1.7e-5` on a ratio near 2) are never compared with that ratio's own ladder disagreement.
Fix: HC-8 bound `max(1e-3, 10 x ladder disagreement of the ratio)`. Read only where `|chi|(0.0125) > 100 x its ladder disagreement`, and count the others as unread. Section 10 band `max(10 % of prediction, 10 x the ratio's disagreement between the T = 512, 1024 and T = 1024, 2048 ladders)`.

**B8. Section 7 HC-7: the read is not defined.**
Fault: "the place nearest the middle of the pattern's held places" is undefined (ties for [1,4] at 2.5; midrange against mean for [1,4,8]). The `eps` of `chi` is not named (section 5 has three). `rho = chi/s` is 0/0 where `s = 0` at the fit place or `G_a(15) = 0`.
Fix: fit place = the smallest held place of the pattern; `chi` at `eps = 0.0125`; a `(k,a)` with `G_a(15) = 0` or `|s(fit)| < 1e-3` is counted as unread.

## Fixables

1. Section 5: "2e-6 is twice the half-unit of the six-figure print" is wrong. The half-unit is 5e-7, so 2e-6 is four times it (as in G1's bar).
2. G-REF: `p_sequential(j, t_n, d, threads) -> f64` is the half-offset lattice mean at integer `j`. It has no per-mode form and no `k` list. Add `p_sequential_modes(ks, j, t_n, d, n)` to section 4.
3. G-VIEW, first clause: "p_modes with `n = chi_axis()` equals the view-C numbers bit for bit" compares the function with itself. Make it "summed in `p_places`'s order, equals `p_places` bit for bit".
4. Plant (x): `DIAL2_Z` components run 0.000511 to 0.003537. "0.0018" matches none of them as the largest gap (largest is 0.0035). It is still far above 2e-6.
5. Plant (xii): if the 0.025 run really used 0.05, the ratio reads 1, not 4.
6. Plant (xi): 0.001811 and -0.001702 are from DIAL-1's E_a ladder (T = 256, 512), while G-D runs on E_b (T = 512, 1024). Against DIAL-2's `z_1 = 0.001764`, a `v0`-only response differs by 4.7e-5. State the ladder. Conviction holds either way.
7. Section 10: the upper band edge for `(0.025, 0.0125)` is `1.1 x 6.68e-4 = 7.35e-4`, not 7.3e-4.
8. G-COMB: "a comb of all 15 places" should read "places 1..15" (read after every sub-step); place 0 and place 15 are distinct reads in `p_places`.
9. Section 4: `zfit_places` (held_reads1.rs:103) takes a lattice `base` and is two-point at T = 512, 1024. Say whether the per-mode `chi` uses the section 5 three-point ladders or `E_b`. G-D keeps `E_b`.

Counts and citations checked and correct:
- 108 modes; 36, 60 and 12 by number of places (the two-place sets sum to 60 and the three-place sets to 12).
- Per-frame counts 0, 12, 20, 20, 12.
- One-place counts 8, 2, 2 at places 2, 3, 4 of each frame.
- Lattice `F` values 0.132209, 0.201126, 0.267230.
- Banked thirds 0.333129/0.666519 and 0.333334/0.666666.
- Plant (i): 0.399437 at place 6.
- Plant (iii): 2.05e-4.
- Plant (iv): 504 modes.
- C5 arithmetic: `beta = 0.712`, 6.68e-4, 1.67e-4.
- The flavour `SUBS` list matches the spinor `substeps` in axis and place for all three frames.
