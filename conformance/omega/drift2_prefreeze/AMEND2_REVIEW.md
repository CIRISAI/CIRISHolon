# Review of DRIFT-2 amendment 2 (draft md5 fc6f6615…, 370 lines, re-read after the W0 section was added)

**Verdict: freeze after these fixes.** Findings 1 to 7 must be applied before the freeze. Finding 1 also bears on the DRIFT-2 run now in progress, so the lead should act on it before reading that run's plant table. Findings 8 to 15 are small.

Scripts are in `open2/drift_a2_review/` (`train.py`, `train2.py`, `text.py`, `text2.py`, `wall.py`, `w0.py`). Each is a 2x2 or textbook-step calculation or a site-map check and runs in seconds. **Disclosure:** `train2.py` ran a long-wave Weyl surrogate (`U = exp(-i 3 k.sigma)` with the drive `k_a -> (1 + eps) k_a`) at the staked kappa and directions. It is not the walk and not the instrument. This review quotes no per-point numbers from it, and the amendment should list it as touched (finding 4).

## PASS

- **Paper figures (item 1).** Each figure in section 2 matches the arXiv v1 text: 13 fs, 8 fs FWHM, "negative and of magnitude exceeding 0.6", Δn ≈ −0.65, ~60 %, "nearly half a cycle", "shorter than 8fs", 2 mm against 0.1 mm, ~10^-7, the 3.25 µm filter (ref. 46: FWHM 500 nm), >97 %, factor ~2, "almost entirely", "strongly blue-shifted", the five features, and the handedness and Fig 2a wording. The arithmetic also checks: x_{10-90} 0.508 to 0.538; the factor 0.770 (= 2.563/(2.3548·√2)); the section 5 table (x and ERF law, every entry); the filter range +0.143 to +0.333; n from 2.6 to 5.2.
- **Sign correction.** `eps = −dn/(n + dn)` with `dn = −|dn|` gives `+|dn|/(n − |dn|)`. The values 1.86, 0.48, 0.28 are correct, and so is the exclusion of n = 0.5. The n table is correct in every cell (`n = |dn|(1+eps)/eps`; mirror `n = 0.65(1−eps)/eps`).
- **SHIFT definition.** `f_walk = omega(k;eps)/omega(k;0) − 1` at fixed k is the right quantity. The reflected part is the other band at the same k, with the same |omega|. Under M1 `f_text = eps` holds exactly, not only to first order (`omega = kc/n`, `n_2/n_1 = 1/(1+eps)`). `f_text(M2) = f_walk` holds by construction. The v_a² list {0, .04, .09, .23, .36, .41, .64, .87} and the anchors 0.35 and 0.52 are correct.
- **Train alternation, at ideal spacing.** The first-order phasor is `sum_j (−1)^j e^{iΩ t_j}`. At Δ = T/4 every term has the same phase, so R_N/R_1 = N² (the surrogate gives 1, 4.00, 15.99, 63.85). At T/2 the terms cancel in pairs: 1, 0, 0, 0 at N = 1, 2, 4, 8. At T/6 the phasor turns by −π/3 per boundary, so `|sum| = 2|sin(Nπ/6)|` and the ratios are 1, 3, 3, 3. All three claims hold at the ideal spacing (see finding 9 for the rounded spacing).
- **T-TRAIN (ii).** The step map is A13's: `d_+' + d_-' = d_+ + d_-` and `d_+' − d_-' = rho_n (d_+ − d_-)`. Since `|d_+|² − |d_-|² = Re[(d_+ + d_-) conj(d_+ − d_-)]`, this quantity is multiplied by rho_n > 0 at every step, and free evolution keeps both moduli. A start in d_+ therefore keeps |d_-| < |d_+| for every N and every spacing, and for ramps too, since a ramp is a product of steps. So R_text < 1/2. The proof is correct. The invariant is the conserved forward-minus-backward photon number (`|d|²/n` per wave), which is the physical reason.
- **TS1.** `U = W_slab W_full` is W² in the bulk (E1b), and W and W² share eigenvectors, so R_N = 0. This is correct for the continuum patterns, where 2ω < π. Label the bands by eigenvector, not by sorted quasi-energy, because at ω = 2π/3, W² folds the labels. The doubled-hop bulk is the beat with k_a → 2k_a, a different eigenbasis, so it does reflect: correct.
- **Citations (item 5).** All five exist and are described accurately.
  - Broome et al.: PRL 104 153602. Six steps; Hadamard coins as HWPs at 22.5°; 27 mm calcite displacers; absorbing boundaries made with beam blocks.
  - Schreiber et al.: PRL 104 050502. 805 nm; 40 ns against 45 ns; HWP coin; five steps realised. The paper says "the properties of the quantum walk can be simulated by using an intense coherent field" and estimates "100 steps" for an optimised loop.
  - Moussa et al.: Nat. Phys. 19 863–868. The capacitance "is homogeneously and abruptly changed via a synchronized array of switches", and the paper realises "the temporal counterpart of a Fabry-Perot cavity".
  - Sansoni et al.: PRL 108 010502.
  - Galiffi et al.: Adv. Photon. 4 014002, ten authors in the stated order.
- **Nothing in PB1 is tuned after a result.** Its windows are P14's, copied unchanged, and no BENCH output exists. See finding 6 for what PB1 is.
- **Lean names exist** on origin/main: `slab_perm`, `slab_front_twice`, `m_tick_slab_perm`, `reverse_slab_undoes` (scope caveat in finding 12).

## Findings, by severity

**1 (blocking; also affects the running run). Plant 28 is not convicted by the sudden value, at either sign.**
- The sudden textbook value `(1 − rho)²/(2(1 + rho²))` is exactly invariant under rho → 1/rho. Plant 28 swaps rho_n = 1/(1+eps) for 1 + eps, which is exactly that reciprocal. At −0.4 both give 0.0588235; at +0.4 both give 0.0270270 (`text.py`).
- G-TEXT's other clauses (first-order law, energy sum) are also blind to the swap.
- The stake's B0 reads "any plant not convicted by its named check", so as frozen, the running instrument's plant 28 should survive. The amendment's "Plant 28 is read at +0.4 as well as −0.4" doubles the defect.
- What does convict plant 28 is the colour. Under the plant the textbook's frequency after an on-step is `omega_0/(1+eps)`, a red shift where the correct answer is a blue shift.
- Fix:
  - Add **G-SHIFT (d)**: "the textbook solver's phase rate of d_+ after a sudden step at M1 equals `omega_0 (1 + eps)` to 1e-12 relative, at every bench strength". Under the plant it gives `−eps/(1+eps)`, red at every eps ≠ 0.
  - Name G-SHIFT (d) as plant 28's convicting check, stated as a correction in the form of amendment 1 section 11, by the research lead's ruling. This changes a frozen plant's check column, so it cannot be done silently.
  - Delete "Plant 28 is read at +0.4 as well as −0.4", or keep it with the new check.
  - The lead should check how the running instrument coded plant 28, and what its G-TEXT printed for it, before that run's plant table is read.
  - Add one sentence for bench item 3: "the sudden R_text is exactly even in ln rho_n, so the sign of dn is not visible in R(0); it is visible in the colour and the chirp."

**2 (major). G-SHIFT and G-TRAIN-S2T have no plant that turns them red. Plant 72 is amendment 1's plant 56 and lies outside the train read.**
- Plant 72 (`W_full W_slab` in place of `W_slab W_full`, start one cell from a wall) is exactly amendment 1's plant 56, convicted by amendment 1's G-U2-SAME.
- In the bulk the two orders are identical, so G-TRAIN-S2T cannot see it.
- Fix:
  - Add plant 28 under G-SHIFT (d), as in finding 1.
  - Add **plant 75**: `band_shift` returns the textbook value eps in place of the walk's band. G-SHIFT (a) convicts it wherever v_a² < 1, because the phase rate gives ≈ eps·v_a².
  - Replace plant 72 with: "the toggled region's on-tick built as the driven beat `W(eps_sw)` once in place of W twice". Then R_1 is the sudden R(0) > 1e-13 on every pair with 0 < v_a² < 1, so G-TRAIN-S2T convicts it. Fix eps_sw at 0.1 for the plant only.
  - Either list plant 56 as "re-read" or drop it from this amendment's count.

**3 (major). Line TRAIN, as worded, lets a bench read stronger than it is.**
- T-TRAIN (ii) is proved for a lossless, nondispersive Maxwell medium. That is exactly the physics of the switched line in 8(d), with charge and flux continuous at the switch, and of the textbook film. So no such bench can show a reflected fraction above 1/2: its outcome is fixed by its own physics.
- What a bench actually measures is reflected power over incident power (the film's 1e-7 is that ratio). In the textbook this grows like sinh²; in the walk the band weight is bounded like sin². The two agree at first order (N²·R_1) and part at order one. That is still a model-against-model statement.
- Fix:
  - TRAIN-ABOVE-HALF should read: "the dictionary's 'reflected fraction ↔ power fraction' row fails for trains at these points. A lossless nondispersive bench reads the textbook's side (T-TRAIN (ii)). The only bench that reads the walk's side is a platform that implements the walk (section 7)."
  - Delete "The points, N and strengths are the bench proposal."
  - In 8(d), replace "A reflected power above half … is where line TRAIN's two models part" with "the line reads the textbook's growth; it tests the line's loss and dispersion against T-TRAIN (ii), not the walk".
  - Say once in 8(b) that "differ in kind" is SU(2) against SU(1,1): the walk conserves |c_+|² + |c_-|², the textbook conserves |d_+|² − |d_-|² (per n).

**4 (major). TRAIN has no prediction, is close to decided by arithmetic, and is internally inconsistent.**
- At a tuned resonance an SU(2) drive flops: the amplitude is `sin(N·Δθ/2)`, with Δθ = |eps|·v_a·√(1 − v_a²) (A11's angle). So R_N > 1/2 at `N_half ≈ π/(2Δθ)`, which is ≤ 64 whenever Δθ ≥ 0.0245. At the bench strengths that covers most continuum points.
- Detuning matters. The on-intervals run at ω(1 + f), f ≈ eps·v_a², which shifts the phase by about π·f per pair against a coupling of about Δθ. The untuned T/4 train therefore flops only where v_a² ≲ 0.3. The tuned train is what decides the line.
- Inconsistency: the tuned spacing is "printed only" in the spacing list but is read by line TRAIN.
- Fix:
  - Decide whether tuned spacing is read or printed. If read, it is the decisive spacing.
  - Either label TRAIN a check decided by this arithmetic (as the stake labels P13), or stake a prediction from it: TRAIN-ABOVE-HALF at the tuned spacing, with the points where N_half ≤ 64 listed from A11's Δθ before the run.
  - Add a disclosure line that this review's surrogate touched the staked κ and directions (above).

**5 (major). Section 7's bench mappings of the wall rule and of the drive are wrong. W0 is misdescribed.**
- (a) A polarisation flip on the block's edge positions does not implement `slab_perm`'s rule.
  - The rule is `(b−1,+) ↦ (b−2,−)` and `(a,−) ↦ (a+1,+)`, while the other spin component at those same sites moves by the plain inside rule.
  - A flip acts on both components at a site. Combined with the doubled displacer, an edge flip before or after the shift, at the origin sites or at the landing sites, is not even a bijection (`wall.py`: all four variants fail).
  - Fix: in both tables, the wall-rule row should read "a polarisation-selective reroute of one component at one site per wall per sub-step (not a flip of the site); unbuilt; A". Do the same for the `U_{−1}` row, whose S2T mirror (`(2x_1 − 1 − (y+z), −)`) is also component-selective.
- (b) The drive at bench strength is not a change of waveplate or coin settings.
  - The drive is the N family: the axis hop (1 + eps) times as long, `exp(−iβ k_a)` in the σ_a basis. On a discrete-site lattice that is the full sinc row, so it is nonlocal.
  - Bulk optics can do it only as displacers (1 + eps) as long, read with wide beams at fixed transverse momentum, which loses the site grid. A fibre loop can do it only as a fractional extra delay.
  - Fix: the "time wall" row should say this, with status A.
- (c) Inside the S2 block the size-2 sub-step needs a 4-unit hop. The fibre build needs steppers of 1, 2 and 4 units, or two passes. The beat's displacer order is 1, 1, 2, 1, 1, not "1, 1, 1, 1, 2".
- (d) **W0, ruling on the flip's placement (lead's request). Put it on the ORIGIN sites, before the hop, not on the landing sites after it.** (`w0.py`, z = 1 and 2.)
  - Both placements are legal steps. An on-site X is unitary and a bijection of the states `(y, s)`, and the plain shift is a bijection. So any placement, before or after the hop, gives a unitary bijection.
  - Only one placement reproduces `slab_perm`'s case table. Lean's table maps `(a, false) ↦ (a+1, true)` and `(b−1, true) ↦ (b−2, false)`. That is exactly X at `a` (or `b−1`) followed by the plain hop 1. For general z, X on `[x0, x0+z)` and `[x1−z, x1)` before the sub-step's shift sends `(x0+j, −) ↦ (x0+z+j, +)` and `(x1−z+j, +) ↦ (x1−2z+j, −)`, which are the stake's S2 PLAIN-rule images.
  - The drafted placement (X after the shift, on `[x0+z, x0+2z)` and `[x1−2z, x1−z)`) reproduces none of them. Neither does X after the shift on the origin sites, which is plant 74 as drafted, nor X before the shift on the landing sites.
  - What stays different: an on-site X also flips the component the rule does not move. For example `(a, +) ↦ (a−1, −)`, where `slab_perm` has `(a, true) ↦ (a+2, true)` because its interior hop is 2. So W0 matches the rule on the reassigned states only.
  - Fix:
    - Definition: "before each sub-step's shift on the line axis of size z, X on `[x0, x0+z)` and `[x1−z, x1)`".
    - "Assumed": "W0 keeps `slab_perm`'s images of the reassigned states (Lean's two wall cases) with the interior hop 1; the on-site X also flips the unmoved component at those sites, which the rule does not".
    - Plant 74: the drafted placement (X after the shift on the landing sites). G-W0 (b)'s dense build, which places X before the shift on the origin sites, convicts it, because the two operators differ at both walls.
    - Plant 73 and G-W0 (a) and (c) are unchanged.
    - Delete "The difference is what the doubled hop adds over the walls alone". The two walls still differ on the unmoved component, so no decomposition holds. Print the two values side by side.

**6 (major). PB1: the sign is recorded, the bet is P14's own calibration sign, and +0.1 is staked twice.**
- (a) Assumption 10.5 is wrong. `drift2_prefreeze/REVIEW_V1.md` (lines 126 and 142) records the review's V2 run at "eps = 0.002 to 0.6" and the dip ratio "at +0.1".
  - Fix: cite it. P14's windows were calibrated at positive strength, at kappa = 0.03 and one off-stake direction.
  - PB1 is therefore P14 at its calibration sign, at untouched kappa and directions. It is a blind bet on the same footing, not a second independent one. If both hold, report one bet met on both signs.
- (b) P14 (i) and (ii) at |eps| = 0.1 already include the frozen +0.1. Fix: state that PB1 at +0.1 is the same read, scored once, under P14.
- (c) Fix: say that line BENCH reads exactly the six frozen strengths. Otherwise "all strengths up to |eps| = 0.6" silently takes in +0.4 and +0.6.

**7 (moderate). The S2 train cannot carry G-TRAIN (b), and "adds as in (b)" is false there.**
- Switching S2's bulk is the integer drive λ = 1 (the stake's D_2). It has no small-strength member, so G-TRAIN (b) (at eps = 0.0125) has nothing to read.
- At that strength first-order addition fails, and T/4 is far off resonance: at long wave ω_on/ω_off = √(1 + 3v_a²), up to 2.
- The S2T and S2 toggles have no strength axis, but the text says the toggles are read "at the bench strengths".
- Fix:
  - Read G-TRAIN (a) and (d) only on S2.
  - Use the tuned spacing from ω_on and ω_off.
  - Print R_N with no first-order claim.
  - State that the toggle grid is spacing × N × pattern.

**8 (moderate). Procedure.**
- Stake section 19 asks the research lead to rule on whether the paper replaces the report's figures. Record that ruling, as amendment 1 section 11 did.
- Section 17 says it is revised "before any run that uses a number from it". The run started under the frozen figures, so say "before any read of the run", which the header already says.
- List what of the running run has been seen, if anything. Gate output at the bench strengths counts.
- Update the header: it now has two reads (SHIFT, W0), and "adds a second bench target" contradicts the title's "targets 4 and 5".

**9 (minor). The rounded spacings move the anchors.**
- T = 104.72 and 52.36, so T/4 → 26 and 13 beats, and T/6 → 17 and 9.
- At T = 52.36 and Δ = 9, the first-order phasor gives 1, 3.1, 3.9, 2.2, not 1, 3, 3, 3.
- At T = 104.72 and Δ = 26, the phase error is 0.03 rad per boundary, about 1.9 rad over 64 boundaries.
- Fix: print the phasor anchor at the rounded Δ; give 1, 3, 3, 3 and N² as ideal values only.

**10 (minor). G-TRAIN wording and bars.**
- (a) "Bit for bit" with R(0) holds only if the first boundary is at t = 0, with no free evolution before it. State that, or use a 1e-15 bar.
- (b) The bar is an amplitude bar. Compare amplitudes (complex, or |c_-|), as G-RAMP1 does, not R_N against R_1·|sum|².
- (c) The textbook amplification reaches about 2e2 by N = 8. It would reach about 1e19 at N = 64 at the tuned −0.6 point, where R_text rounds to 1/2 and an absolute 1e-12 fails on correct code. Restrict (c) to N ≤ 8, or make the bars relative to `|d_+|² + |d_-|²`.
- Plant 71 is convicted at the tuned spacing at |eps| ≥ 0.4 under M1 by N = 8 (true fraction above 1/3). At the T/4 spacing it is convicted only at −0.6, and only just (0.514), because there the textbook is detuned by its own colour. Name the tuned conviction point.

**11 (minor). G-SHIFT.**
- (a) 64·ω reaches about 12 rad. Unwrap the phase beat by beat.
- "Under M1 the walk's shift is v_a² times the textbook's" should say "to first order". The long-wave exact value is `√(1 + ((1+eps)² − 1) v_a²) − 1`, which equals eps only at v_a² = 1. At eps = 0.6 and v_a² = 0.36 it is 0.250 against 0.216.

**12 (minor). The film's x and the Lean scope.**
- Section 2 places the film at x = 0.51 to 0.54 (digitised from Fig 3a). Section 5 normalises at 0.47 (converted from the 8 fs FWHM). Print both and say which is used.
- `slab_perm` is the z = 1 support map only (S2's z = 2 sub-step is not in Lean). `slab_front_twice` is a support bound, and attainment of exactly 2N is A1's. `m_tick_slab_perm` has one hop z per tick. Change "covers" to "proves the support bijection for".

**13 (minor). Section 7 reach.**
- A one-axis platform reads one transverse momentum per configuration. P15's front is the transverse sum, the mean over line runs. A single line's front is 2N only where the extreme path's amplitude is nonzero at that momentum.
- Mode-level reads need a wide array of sites, not only rows.
- "105 round trips … at the edge" of Schreiber's estimate: say "just beyond the 100 steps".
- "No platform needs a fast switch" contradicts the fibre build's fast EOM. Say "no platform needs a femtosecond switch".

**14 (minor). Item 6 scan.** No frozen definition, gate, bar, prediction or branch is edited, apart from the explicitly flagged corrections to section 17 sentences, which section 17 itself provides for. Finding 1 is the one place where an edit is required, and it must be made by a ruling, not silently.

**15 (minor). SHIFT beside the paper.** The filter edges are FWHM points of a 500 nm filter, and the factor-2 loss says the spectrum is not entirely inside. Keep "no bar". State that the range is FWHM-edge arithmetic.
