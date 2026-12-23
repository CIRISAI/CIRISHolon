# WATER-WALK-1: the adversarial review of DRAFT 1

Reviewed: `conformance/water_observatory/WATER_WALK1_PREREG.md`, DRAFT 1, commit `50e78a2e1`, branch
`water/walk-water-1`. One review by a reader who did not write it (`CLAUDE.md`, "How a campaign runs", step 2;
`Audit/PREREVIEW.md`, step 2). The draft was not edited. The reviewer's numerical programs are scratch
(`/private/tmp/claude-501/s/948155736116/scratchpad/water-review/*.mjs`, Node, not banked). Every check below that
reads a table value was taken off the staked wavevector (other box sizes, then a fit in `k^2` evaluated at the staked
`k`), except where the value has an exact closed form, which is evaluated at the staked point and said so.

## The audit tools, last lines

```
python3 Audit/prereview_check.py conformance/water_observatory/WATER_WALK1_PREREG.md
PASSED   WATER_WALK1_PREREG.md  (its own arithmetic is consistent; this is not a review)
    note: branches: 4 outcomes enumerated over 2 readings; the outcome space is the draft's own declaration and was not checked against its prose
python3 Audit/prereg_audit.py conformance/water_observatory/WATER_WALK1_PREREG.md
ADMITTED WATER_WALK1_PREREG.md
```

Both tools pass a draft whose D3Q19 control values (finding 1) and whose G4 plant (finding 2) are wrong: neither reads
the numbers' truth nor whether a plant convicts.

## Findings

### BLOCKERS (the stake cannot freeze as written)

**1. The D3Q19 control's numbers are wrong; G5 fails a correct instrument.** Where: section 3e table (D3Q19 column),
section 5 line C (C-ISO "reads it ... `0.998916`"), section 6 G5 ("equal to `0.166681` ... within `1e-6`"), P-C, the
`prereview` block (C table, ISO `reads [0.998915, 0.998917]`, P-C `lands 0.998916`), and the sentence of "How the
numbers were derived" that puts the uncertainty "below `1e-6` (distinct eigenvalues)". What is wrong: the two
polarisations of D3Q19 along x are exactly degenerate (the lattice is symmetric under `y <-> z`), and the table lists
them split (`0.166634`, `0.166728`; face diagonal `0.166786`, `0.166815`; body diagonal `0.166663`, `0.166672`).
Closed forms, evaluated at the staked `k = 2 pi/64`: along x, `lambda = (2 + cos k)/3` for both polarisations, rate per
`k^2` = `-ln((2 + cos k)/3)/k^2` = `0.16666664`; at `n = 2`, `0.16666621`, so the two-wavevector gap is `0.00026 %`, not
`0.009 %`. Along `(1,1,0)` the `z` polarisation has `lambda = (1 + 2 cos k)/3` on `|k|^2 = 2 k^2`: `0.16680072`, both
in-plane and out-of-plane polarisations alike. `R = 0.16666664/0.16680072 = 0.999196` (a fit in `k^2` through ten
off-point wavevectors, solved by QR iteration, gives `0.999195` at degree 2 and 3). G5's "mean of the polarisations
`0.166681`" is off by `1.4e-5`, fourteen times its own tolerance: a correct referee is convicted by its own gate, so
every line reads VOID. The same method error shows in the walk's body-diagonal pair (`0.666696`, `0.666700`; FRESH
`3.807232`, `3.807240`): the pair is degenerate by the three-fold symmetry about `(1,1,1)` (the QR solver returns
equal pairs at `N = 48, 96, 128, 256`), so the listed splits are method error of `4e-6` and `8e-6`, against the
claimed `1e-6`. Severity: BLOCKER. Fix: recompute the D3Q19 column by a solver that keeps degenerate pairs together
(QR, or the closed forms above); replace `0.166681` by `0.16666664` and the control's `R` by `0.999196`; correct the
ISO row of the table and P-C; state G2's solver. The ISO region (`>= 0.9988`) still holds the corrected value.

**2. G4's plant is not convicted.** Where: section 6, G4 ("a start of amplitude `2^-1` cells a beat"). What: the
occupation is `f_c = W_c (rho + c . j/cs2)` with `|c_x| <= 3`, `cs2 = 7/4`, so the smallest `f_c/W_c` on a start of
amplitude `a` in one component of `j` is `1 - 3a/(7/4)`. At `a = 1/2` that is `1 - 6/7 = 1/7 > 0`: no occupation goes
negative, and the plant is "nonzero in the occupations' sign" only above `a = 7/12 = 0.5833`. By section 6's own rule
("a gate FAILS if ... its plant is not convicted") G4 fails and every line reads VOID. Severity: BLOCKER. Fix: plant
amplitude `2^0` (smallest `f_c/W_c = -5/7`), and state that the staked `u0 = 2^-10` keeps `f_c/W_c >= 1 - 3 2^-10/(7/4) > 0.99`.

**3. The M-LONE-READ-FOR-A-JOINT discharge is contradicted by the carrier it describes.** Where: section 10 (first
row), section 5 line B, the P-B plant, section 9's rows for `LocalState`. What: WW-B's update is linear in the
occupations: the site read writes `f_c = W_c (rho + c . j/cs2)` with `rho = sum f`, `j = sum c f`. A lone walker whose
next displacement has the weights `W_c (1 + c . c0/cs2)` given its last displacement `c0` (a signed kernel; it is
positive only when `|c . c0| <= cs2`) produces the same mean fields by superposition. So lines A to E, all linear
response at `u0 = 2^-10`, are held by one thing alone, which is the row's own test ("show that one thing alone can
hold the quantity staked, or stake the set"). The spine says the same from the other side: Proposition 2.31
(`walker_walk_is_lone`) is "the per-walker beat is the lone walker's, repeated"; what a set holds beyond that is
Theorem 2.29 (`site_walk_not_lone`: shared readers leave the set's quantum state different) and Theorem 2.30
(`site_joint_triple_sees`: three occupants hold a parity that every pair misses). The carrier holds no reader and no
coherence ("the population carrier holds no reader bit"), so it sits on the Proposition 2.31 side of the spine. The
draft concedes the joint's one classical signature, the convective term `rho u u` (sections 4, 10, 13), is not read.
Line B's LONE hypothesis is not a lone walker of the same kernel: it is the projection of `j` onto `(1,1,1)/sqrt 3`,
which treats `j` as `Read.lean`'s flavour vector `v` (the file's own header: "a thing's flavour vector"); no
theorem identifies `j` with a flavour vector, and `read_subspace` is owed (section 9, row 6). B-SITE is an identity
(`sum c W_c c . j/cs2 = j` because the second moment is `cs2 delta`), so line B audits binary64 and cannot read
anything about readers. Severity: BLOCKER, because a required relational row is answered by a statement the stake's
own definition refutes. Fix: state that the staked lines are the linear response, which a lone walker's linear map
holds; stake what the set adds (a line on the quadratic term `rho u u`, or on the shared-versus-private difference
Theorem 2.29 names, which needs the reader bit the carrier lacks) or name both as owed with the campaign that carries
them (WATER-WALK-2); cite Proposition 2.31 and Theorems 2.29 and 2.30 as they read; relabel line B as the instrument's
momentum audit.

### MENDS (fix before the freeze)

**4. The arm named KEPT is not the kept reader's travel (question (i), (ii)).** Where: stake block ("arms: KEPT"),
sections 3b, 4, 10, 14 item 2. What: the kept reader keeps coherence across the beat; taking each frame's places
independently is a dephasing in the position basis after every frame, a read of its own. The kept reader's beat is the
coherent beat, which I rebuilt from the two-by-two amplitude matrices of the five hops (`(1/8)(1 - s_a sigma_a)` at the
eight corners, `-(s_b/4) sigma_b` at the four edge middles, `-(s_c/2) sigma_c` at the two face middles; axes `(r, r+1,
r+2)` for frame `r`; later frames on the left): 336 places, home share `0`, total `1`, second moments `327/256`,
`67/32`, `5/4`, off-diagonals `0`, the same for the spin states `z+`, `z-`, `x+`, `y+`. The draft's coherent numbers are
right. The two carriers differ by `0.485` in total variation, and the coherent beat's pressure is anisotropic by
`67/32` against `5/4` (`1.67`), so "sound alike in every direction" holds only because of the dephasing. The draft
registers the cost (sections 3b, 10) but measures it only as two substituted weight tables (P-D, P-E2). The tensor
equilibrium those plants need (`f_c = W_c (rho + sum_i c_i j_i/S_ii)`, `S = diag(327/256, 67/32, 5/4)`) is not in
section 4, which gives a scalar `cs2` (with it, P-D lands `1.1307080`, confirmed). Severity: MEND. Fix: rename the
arm (the independent-frames arm), add the coherent beat as a staked arm of the same instrument (its weights are
computed; lines C and D on three axes), define its equilibrium tensor in section 4, and grade the cost of
independence as a difference between two staked arms.

**5. Lines A, B, D, E and C2 hold by the carrier's definition; the campaign's reading overreaches (question (i)).**
Where: section 5, "The campaign's reading"; section 1 (the question); WHY THIS WORK. What: D reads
`sqrt(cs2)` with `cs2 = sum W c_x^2` fixed in 3b and checked by G1; E reads `1/cs2`; B reads `sum c f = j`, written
into `f`; A reads `sum W = 1`. The sentence "A-KEPT, B-SITE, D-MET and E-MET ...: the walk's set keeps water's mass,
momentum, sound and weight" credits the walk with what the stake's equilibrium form and a chosen `cs2` give by
arithmetic; nothing in the spine says the read writes `W_c (rho + c . j/cs2)` (it is the lattice Boltzmann linear
equilibrium; the read "keeps mass and momentum" has no theorem). What the run adds beyond G1 and G2 is the lattice's
dispersion and the anisotropy of line C. Also, the question asks for "sound alike in every direction" and no line
grades it: D grades x only, and the printed fd and bd speeds (`1.325172`, `1.326068`) differ from x mainly by
dispersion, because the boxes carry `|k| = sqrt 2` and `sqrt 3` times `2 pi/64` (at equal `|k|` the three speeds agree
to `1.4e-4` relative by my fit). Severity: MEND. Fix: reword the reading as "the instrument reproduces the carrier's
derived values", keep the physical finding as C-ANISO, and add a graded direction line (long-wave speeds from two
wavevectors per direction).

**6. The FRESH arm is one read with the product keep, not a fresh reader each frame.** Where: stake block, section 4
("read"), section 10, line C2. What: a fresh read after each frame is the frame-step reading 3d kills. WW-B applies one
read at the beat's end with keep `3 sqrt 3/8` on the stress (`(cos pi/6)^3`, `fresh_three_thirds`). The reads do not
commute with the travel, so the lump is not the three interleaved reads. C2 (`5.1142`, my fit; `4.706` at long waves)
is set by `e` and by the reconstruction chosen (the Gram projection on six functions; I reproduced `5.1142` from
section 4's words, and `1.381283` for FRESH's sound). Severity: MEND. Fix: name the arm for what it is (a stress carry
of keep `3 sqrt 3/8` once a beat) and say in section 10 that the interleaved fresh reads are the killed 3d carrier.

**7. The margins are typed, not derived; the estimator is undefined.** Where: section 5, `prereview` blocks C, C2, D, E.
What: the stated reasons are `1e-9` (D), `1e-12` (E), `1e-6` (C, C2) and the margins are `1e-4`, `1e-6`, `1e-4`,
`2e-3`, justified by "the window choice". No window exists in the definitions: the carrier is an exact linear map and
the staked quantity is an eigenvalue of it. The quantity's estimator is not given: "the hydrodynamic transfer of the
plane-wave runs over beats 1 to 256" is a closed 4 by 4 map for KEPT (four starts, one beat) and is not closed for
FRESH (10 numbers a site, `Pi = 0` at the start). The region edges are not the cell widened by the margin either:
C-ANISO's cell `[0.597301, 0.597303]` and margin `1e-4` give `[0.597201, 0.597403]`, the block has
`[0.59718, 0.59742]`; D's edges are `1.14e-4` from the cell on a margin of `1e-4`; E's are `1.02e-6` and `1.05e-6` on
`1e-6`. `CLAUDE.md` step 4: "Tolerances are derived, never widened by hand." Severity: MEND. Fix: define the
estimator (for KEPT the beat-to-beat 4 by 4 map; for FRESH the ratio of the shear amplitude between two beats after
the settling), derive the margin from its error, set each edge at cell edge plus margin.

**8. G2 cannot be written from section 4 alone.** Where: section 6 G2 ("written by an author who has not read section
3"), section 4. What: G2 checks the frame-step growth `1.026634`, and the frame-step carrier is defined only in 3d
(its equilibrium on the frame's fourteen places needs the frame's stress `diag(1/4, 1/2, 1)` with the axes turned;
I reproduced `1.026634` along an axis at `k = 2 pi 13/64`, with maximum `1.029287` at `k = 1.2959`, from that
definition). Section 4 also omits the five hops, the spin rule and the axis order `(r, r+1, r+2)` that produce the
shares (they sit in `StraightLine.frame` and `CubeWalk`). Handedness does not move any staked value (the order
`0,2,1` returns the same x-axis pair). Severity: MEND. Fix: put the frame-step carrier, the hops and the spin rule
into section 4.

**9. G4's rounding count and the bounds that rest on it.** Where: sections 5 (A, B), 6 (G4). What: "the read and travel
round at most `2^11` times a site a beat (printed from the instrument's operation list)". The operation list of
section 4's instrument is about `5.1e3` per site per beat (343 equilibria at 8 operations: 2,744; the gather for `rho`:
342; for `j`: 3 times 685: 2,055; total `5.1e3`). If the count is operations, G4 is red on the instrument section 4 defines. If the
count is the length of the longest dependency chain (about 350), the bounds `2^-42` and `3 2^-32` hold with room; the
text needs the second meaning. Severity: MEND. Fix: say "depth of the longest rounding chain", bound it with the
standard `n u / (1 - n u)` form.

**10. Line E's cell depends on the wall layer; the region is safe, its reason is not stated.** Where: section 5 line E,
`prereview` E. What: the steady column has slope `g/cs2 = 4/7 g` at long waves, and the fitted slope carries a remnant
of the wall's evanescent layer inside the window. Off the staked point (`L = 80`, `g = 2^-12`, `[10, 69]`) the offset
from `4/7` is `+6.5e-9`; (`L = 96`, `[8, 87]`) `+2.6e-8`; (`L = 80`, `[3, 76]`) `+5.1e-6`. The draft's `+6.4e-8` at
window start 8 is of the same size; the bar (`+-1e-6` of `4/7`) holds it. I could not confirm `0.5714286349`,
`0.8000002165` or `1.1428572753` at the staked point (kept off it). Severity: MEND. Fix: state the window's reason (the
layer decays by a factor four per two cells) and derive the margin from it.

**11. Line C and its table mix wavevector regimes without saying so.** Where: section 3e table header ("At the staked
`k = 2 pi/64`"), section 5 line C. What: the face-diagonal and body-diagonal rows are at the box wavevectors
`(2 pi/64)(1,1,0)` and `(2 pi/64)(1,1,1)`, `|k| = sqrt 2` and `sqrt 3` times `2 pi/64`. I matched the table's `0.544536`,
`0.911492`, `0.666700`, `1.325172`, `1.326068` with that reading and the 64-cell `|k|` reading gives other values
(`0.544590`, `1.324022`). `R` is therefore a ratio across three `|k|`. Severity: MEND (M-REGIME). Fix: print
the wavevector vector in every row.

**12. The M-JOINT-NOT-MEASURED discharge cites a proof the record does not hold, and the record holds a contrary one.**
Where: section 10, third row. What: "On KEPT a proof shows two are enough ... the read writes the whole bit, so the
occupation there is the equilibrium of `(rho, j)` exactly". That is the carrier's definition, not a proof about the
walk. Theorem 2.30 (`LocalState.site_joint_triple_sees`) proves the opposite for the walk: three occupants hold a
parity every pair misses. The three reads "taken" (three directions, two readers) are lines of one linear map.
Severity: MEND. Fix: cite Theorem 2.30, say the carrier discards the three-body parity by definition, and keep the
"measured by nobody" sentence for it.

**13. Section 3f's regime.** Where: section 3f. What: the Lamb damping `2 nu k^2 = 4.389e-3` a beat is used where the
damping parameter `2 nu k^2/omega` is `1.87` and the viscous layer `sqrt(2 nu/omega)` is `27.9` cells in a depth of 32:
Lamb's weak-damping law (`nu k^2 << omega`) is out of its regime, the lesson M-IDLE-CALIBRATED-TIMEOUT the draft
registers. The conclusion that the mode does not oscillate stands (ratio above one); the cited number does not apply.
My recomputation: `omega = 2.3443e-3` (Airy, `g = 2^-13`, `kh = pi/2`), period ratio `1.3087` (confirmed, `28.557` s
against `37.372` s), `nu = 1.592e4` m^2/s (confirmed), beat `0.013966` s (confirmed). The gravity mapping is `1.2246e-4`
against `2^-13`: `0.32 %` with `g = 9.81`, not "within `0.3 %`". The conclusion holds at water's sound speed; a damping ratio of `0.1` needs a lattice `g` of `0.043`, which raises the
density by `119 %` over the 32-cell depth. Severity:
MEND. Fix: say "overdamped" with the ratio `1.87`, cite the regime, correct `0.3 %` to `0.32 %` (the `numbers` block).

**14. The draft contradicts its own M-NO-HEAD-TO-HEAD row.** Where: section 5 line A ("The contrast: the generic solver
WW-B replaces loses about a third ..."), section 3h (last sentence), against section 11 ("no comparison with
`fluid3d.js` is made or claimed") and section 13. What: a periodic box without a free surface or ice, run in binary64,
set against a free-surface solver in 16-bit storage is a head-to-head of unlike objects. Item 2.7's numbers are
confirmed at their source (`3964d74fc`, `CUBE_WEBGPU_2026-12-20.md` lines 28 to 31: `131,231` to `88,766` and `88,703`,
`32.4 %`, `30.4 %`, `12.7 %`; `README.md` line 283 on main says "mass-conserving"). Severity: MEND. Fix: delete the
contrast from line A and the last sentence of 3h; keep item 2.7 as a measured fact about the cube and replace
"relayed ... read at its source before use" by the statement that it was read at `3964d74fc`.

### NOTES

**15. Credits (question 5).** Checked against Crossref and correct as written: Succi and Benzi, Physica D 69, 327
(1993); McNamara and Zanetti, PRL 61, 2332 (1988); Higuera and Jimenez, Europhys. Lett. 9, 663 (1989); He and Luo,
PRE 56, 6811 (1997); Shan, Yuan and Chen, JFM 550, 413 (2006); Latt and Chopard, Math. Comput. Simul. 72, 165 (2006);
Dellar, Lapitski, Palpacelli and Succi, PRE 83, 046706 (2011); Bialynicki-Birula, PRD 49, 6920 (1994). `PRIOR_ART.md`
holds Meyer (J. Stat. Phys. 85, 551, 1996), Rau, Scarani and co-authors, Dellar and co-authors, Bialynicki-Birula,
Cedzich and co-authors. The lookups for the other entries (Frisch, Hasslacher and Pomeau; Wolfram; Hardy, Pomeau and de
Pazzis; d'Humieres, Lallemand and Frisch; Qian, d'Humieres and Lallemand; Avron; Guo, Zheng and Shi; Koerner and
co-authors; Scarani and co-authors) returned no record; the year, volume and page of each stand as the draft gives them
and were not confirmed here. Two convergent findings are missing from section 12: Yepez, "Quantum lattice-gas model
for computational fluid dynamics", Phys. Rev. E 63, 046702 (2001) (a unitary stream and collide lattice gas for
fluids), and Succi, Fillion-Gourdeau and Palpacelli, "Quantum lattice Boltzmann is a quantum walk", EPJ Quantum
Technology 2, 12 (2015) (the walk and the lattice Boltzmann scheme as one; Fillion-Gourdeau is already credited in
`PRIOR_ART.md` row C2). Both belong in section 12 and `PRIOR_ART.md`. The sentence "Bibliographic details are from
memory and were not re-read" is a disclosure of what was not read (`CLAUDE.md`, "No hedge words"); replace it with the
checked list above.

**16. Hedge words and unsupported claims (question 6).** No "may", "might", "appears", "suggests", "if correct",
"not yet" in the draft. Two statements the record does not support: 3d "The cause is a parametric resonance"
(computed instability, no control that removes the stress asymmetry; either run the control or write "grows by
`1.026634`" without the cause) and 3e "largest growth `0.975` a beat" (the spectral radius tends to `1` at `k -> 0`,
the number is the maximum of the 160 sampled points; my 684 solved samples give `0.9974` at `k = 0.031`; KEPT: no `|lambda|`
above `1 + 1.3e-15` over 3,000 random and 2,197 offset-grid wavevectors).

**17. Question (v), the viscosity floor.** The floor goes to the lead as a note, and the stake does not wait for a
ruling. `Read.lean` defines the class as `0 <= e <= 1` (header, `read_contracts`, `read_never_undone`); `ReadWidth`
makes the forced read's width zero, one bit; `ReadStack.kept_three_thirds` puts the kept reader at keep `0` exactly.
So `51/56` is the forced reader's viscosity on WW-B, and the floor follows within the class. `read_mixture` holds at
every angle; a read past the quarter turn writes more than the one bit a cell holds (`ReadWidth`, step 11). The
extension of the class to keeps below zero is the lead's alone; the stake needs no part of it. Write 3f as derived on
the class and put the one-sentence extension question under 15.

## Answers to section 15

(i) WW-B is the reading of a read once a beat on an independent-frames travel; it is not the kept reader's travel
(finding 4), and it is the one-body side of the spine (finding 3). The frame-step reading is correctly killed for the
carrier 3d defines; "killed" holds for that equilibrium, and section 4 must define it (finding 8).
(ii) The independence is not justified by the spine and its cost is not measured on the walk: total variation `0.485`
against the coherent beat, second moments `1.75` against `327/256`, `67/32`, `5/4`.
(iii) The regularized carry reproduces from section 4's words (`1.381283`, `5.1142`); its keep is the lumped product
(finding 6).
(iv) Recomputed; the list follows.
(v) Finding 17.

## Derived numbers

Confirmed, exact rational arithmetic: the fourteen places and shares (`1/4`, `1/16`, `1/32`; sum `1`); the frame's
second and fourth moments; the 343 product places (2,744 triples, sum `2^15/2^15`, home `7/512`, denominators up to
`2^15`); beat moments `7/4`, `7`, `51/16`, `27/2`, `213/16`; invariance under sign flips and cyclic turn, not under a
swap; the coherent beat's 336 places, home `0`, `327/256`, `67/32`, `5/4`.
Confirmed, closed form at the staked `k`: sound x `1.3241152`, shear x `0.9116154` and `0.9116585`, gap `0.3065 %`;
D3Q19 sound x `0.5774277`; long-wave `sqrt 7/2`, `51/56`, `61/102`, `112/153` (the face-diagonal slow rate `61/112 = 0.54464` and the body-diagonal rate `2/3` are the exact limits; QR at
`N = 128, 256` approaches them).
Confirmed, off the staked point and interpolated in `k^2`: KEPT `R = 0.597303` (draft `0.597302`); fd and bd rates and
speeds at the box wavevectors (`0.544536`, `0.911492`, `1.325172`, `1.326068`); FRESH sound `1.381283`; C2 `5.1143`
(fits at degree 4 and 5: `5.11448`, `5.11426`); `(1+e)/(1-e) = 4.706444` at long waves; frame-step growth `1.026634`
(axis, `13/64`), maximum `1.029287` at `1.2959`, per-frame sound `sqrt(7/12)`, shear rates `0.3334`, `0.3750`, `0.0729`,
`0.3542`, odd viscosity `0.0722`; KEPT and FRESH stable over the samples above; column model (image method equals
specular reflection; slope `4/7` at long waves; sound-damping rate `0.0013553`, the draft's `0.998645563` a beat
agrees with `0.5625 (pi/64)^2 = 0.0013554` to `3e-8`); units: cell, beat, `nu`, `omega`, Airy and shallow periods.
Not confirmed: D3Q19 table values and the walk's body-diagonal pairs (wrong, finding 1); `0.5714286349`, `0.8000002165`,
`1.1428572753` at the staked point; FRESH's `40.7 %` gap (my solver does not converge at `N = 32`); the Lean statements
(not rebuilt; `LocalState.lean`'s header marks them "not reviewed").

## Verdict: FREEZE AFTER MEND

Every derived claim of sections 3a to 3d and 3f survived recomputation (places, moments, the 343 shares, the coherent
beat, the frame-step instability, sound, the `51/56`, `61/102`, `112/153` viscosities, the units), and the KEPT
anisotropy `R = 0.5973` is correct to `1e-6`. The defects are in the control's numbers (finding 1), a plant that does
not convict its gate (finding 2), a relational row answered against the carrier's own linearity (finding 3), claims
that name the kept reader and the walk's set for what the independent-frames carrier does (findings 4, 5, 6), and
bars, estimators and counts left undefined (findings 7 to 11). Each is repaired in one pass by changing numbers,
definitions or wording and by promoting the coherent beat, whose weights the draft already computed, from a plant to a
staked arm; no staked line has to be dropped and no derivation reversed. The stake that results reads what it can read:
the linear response of an independent-frames lattice Boltzmann carrier on the walk's shares, with C-ANISO as its
physical finding and the coherent arm as the measured price of the independence.
