# VACUUM-GAP-1 — the "massless" lattice vacuum's gap excess is its hidden mass, and the chain at `μ = −¼` is the truly massless one. PREREGISTRATION (DRAFT 2, Rust instrument, after the adversarial review)

*FROZEN 2026-11-30 by the lead, after two adversarial review passes (the file keeps its draft name because the engine's `gap.rs`, whose bytes the freeze pins, cites it). Draft 1 (`cc5e5bb`) was attacked by an independent reader
(`conformance/crystal/VACUUM_GAP1_REVIEW.md`: FREEZE AFTER its changes; its items and what became of each are in §11). This
draft is written around the engine's own Rust instrument (`engine/crates/q8-mps`, example `vacuum_gap1`); the earlier Python
instrument is abandoned and is not evidence (`conformance/crystal/vacuum_gap1/python_abandoned/README.md`). Its gate and plants are outside the reserved region
and are committed under `conformance/crystal/vacuum_gap1/rust_runs/`. **No gap or field of this model at `1.5 ≤ x ≤ 25` has been
computed for it, except the three banked points of the instrument gate (`x = 4, 9, 16`, `μ = 0`).** Audit: the two house audit tools
(`Audit/prereview_check.py`, `Audit/prereg_audit.py`) are Python; they were run on the text of this draft, as the lead instructed, in a scratch
extract of `origin/main`, and their output is in §9. No analysis code of this campaign is Python: every number below is an engine line.*

## 1. The claim, and what it is not

**The claim, in two sentences.** The lattice Schwinger chain at `μ = 0`, which the record calls massless, carries a hidden staggered mass
`m_h/g = 1/(8√x)`, and the excess of its lowest charge-zero level over `1/√π` at finite coupling is the mass-perturbation-theory response to that mass,
with no fitted parameter in the formula. So the chain at `μ = −¼`, where the hidden term is cancelled, has `M/g = 1/√π`, and the DIFFERENCE between the two
chains at one `x` is the formula's first-order shift `e^γ m_h` plus its second-order term, at couplings nobody here has read.

**The object.** The lowest `Q = 0` level above the ground state of an OPEN chain, extrapolated by the box law `M_∞ + c/N²` (§3). Not "the lattice mass gap".

**What it is not.** Not a discovery, and not a statement about three dimensions, baryons or the real universe; the model is vector-like (no chirality).
**Credit.** The mass shift `m_lat = m − g²a/8` is Dempsey, Klebanov, Pufu and Zan's (arXiv 2206.05308, derived for PERIODIC chains from the discrete chiral
symmetry; §2 says what supports the open chain). The same authors' 2305.04437 runs OPEN-chain DMRG (`N` up to 216) with the shift included, so "shift plus open-chain MPS"
is the published method. Angelides, Funcke, Jansen and Kühn (2211.12169, 2303.11016) determine the staggered shift by MPS. The mass-perturbation formula is textbook
(Coleman, Jackiw and Susskind 1975; its second-order coefficient is Adam's, quoted as Dempsey et al. eq. (6)). The box-length rule `N ≳ 20√x` is Bañuls et al.'s
(JHEP 2013 MPS spectrum of the Schwinger model). Byrnes, Sriganesh, Bursill and Hamer (2002, DMRG massive Schwinger) and Banks, Susskind and Kogut (1976) and Hamer et al.
(strong-coupling series) have the unshifted gap at finite `x` in print, which this draft did NOT search, so the numbers are "blind to us", not unpublished. A pass is therefore a
HIT on the credited shift and formula, plus a reproduction on this instrument with one new arm (`μ = −¼`) and the pairing of the cancelling chain with the gap at these `x`;
whether that pairing is published, nobody here has certified. Searched: this tree, the ANOMALY-1 review, and the two Dempsey et al. papers (read by the independent reviewer).

## 2. What is on the record, and is SPENT as support

**The carrier.** `W = x Σ (σ⁺_n σ⁻_{n+1} + h.c.) + (μ/2) Σ (−1)ⁿ σᶻ_n + Σ_{n<N−1} (L_n + α)²`, open chain, `N` even, `Q = 0` (sector penalty `λQ²`),
`M/g = (E₁ − E₀)/(2√x)` with `E₁` the lowest state orthogonal to the ground state in the same penalised problem. The engine builds the MPO (`Schwinger::with_mu`, `with_alpha`),
tested entry by entry against an independent dense build (`engine/crates/q8-mps/tests/vacuum_gap_identity.rs`, commit `f41fd30`).

**The convention, in three lines.** `H = (g²a/2) W` with `x = 1/(g a)²` gives hop `x` and field term `Σ L²`. A lattice mass term `m_lat Σ (−1)ⁿ χ†χ` is `(m_lat/2) Σ (−1)ⁿ σᶻ`
in the same units, so `μ = 2 m_lat/(g²a)`. With `m_lat = m − g²a/8`: `μ = 2 (m/g)√x − ¼`, so the continuum mass `m = 0` is `μ = −¼`, and `μ = 0` is `m/g = 1/(8√x) = m_h/g`
(the sign is the paper's: a positive `m_h` RAISES the gap, which the plants check, §5).

**The identity** (a test, as matrices): `W(μ = 0) = naive form + (1/8) Σ(−1)ⁿ σᶻ_n` at `N = 6, 8`, `x = 0.7, 49`, worst residual `1.8 × 10⁻¹²` (bar: eight machine epsilons of the largest
entry, `~10⁴` from the penalty at `x = 49`). It holds exactly for the engine's OPEN chain, in the `Q = 0` sector (a `(1/8)σᶻ` boundary-sum term equals `Q/4` and vanishes there for even `N`).
What it does NOT show is that this hidden term is the SAME physics as the continuum mass of the periodic derivation: for the open chain that rests on the paper's own open-chain
check (Sec. IV.E, `N = 10, 16`, no coefficient; its text says open boundaries "violate the lattice translation symmetry") and on 2305.04437, and here on the plants and the
stakes. An open-chain boundary term of order `a` would show as a residual in S2.

**The formula (continuum theory, not a lattice reading).** `M² = M_S² + 2 e^γ m M_S + e^{2γ} m² (A + B) + O(m³)`, `M_S = g/√π`, `A = 1.7277`, `B = −0.6599`
(Dempsey et al. eq. (6) at `θ = 0`, quoting Adam). Expanding the square root: `M/g = 1/√π + e^γ (m/g) + c₂ (m/g)²`, `e^γ = 1.781072`,
`c₂ = e^{2γ}(A + B − 1)/(2 M_S/g) = 0.19061` (recomputed by the independent reader from the printed `A, B`; uncertainty about `3 × 10⁻⁴`); the draft uses `0.1907`.
**Truncation, stated.** The series truncated is in `M²` (in `M` the two differ by `5.6 × 10⁻⁵` at `x = 7`); the omitted term is `O(m³)`. With `u = e^γ m/M_S = 0.149` at `x = 7`, a cubic coefficient of order
one in the `u`-series moves `M` by `M_S u³/2 = 9 × 10⁻⁴` (`0.14 %`; an estimate of order, not a bound). That, the `O(a²)` lattice artefact and the fit-form bias (below) are the budget of the predictions in §6. The example's `formula` mode prints the
formula (`q8_mps::campaign::formula_mass`).

**Retrodiction (labelled one; the banked numbers are SPENT: they may bound the claim and may never support it).** Formula at `m_h` against the banked box-law gaps (`ANOMALY1_REVIEW.md`) and
against this draft's own gate values (§4), by hand (recomputed by the independent reader):

| `x` | `m_h/g` | formula, first order | formula, with `0.1907 m_h²` | banked gap | residual (formula over banked) | gate gap (§4) | residual (over gate) |
|---|---|---|---|---|---|---|---|
| 4 | 0.062500 | 0.675507 | 0.676252 | 0.67305 | +0.476 % | 0.673505 | +0.408 % |
| 9 | 0.041667 | 0.638401 | 0.638732 | 0.63726 | +0.231 % | 0.637595 | +0.178 % |
| 16 | 0.031250 | 0.619847 | 0.620034 | 0.61921 | +0.133 % | 0.619549 | +0.078 % |

With `1/√π = 0.564190` subtracted, the excess times `√x` is `0.2186, 0.2202, 0.2214` at `x = 4, 9, 16` (gate values; `e^γ/8 = 0.2226`). The residuals times `x` are `1.63, 1.61, 1.25` (percent): a relative
lattice-plus-truncation offset of about `−1.6 %/x` of `M(μ = 0)`, the scale used in §6. The gate values sit `0.05 – 0.07 %` above the banked ones, as the fit-form bias predicts: the box law is `1/N²`
and the free chain is exactly `1/(N+1)²` (`free_gap_exact`); pure algebra on the closed form gives a three-size `1/N²` fit bias of `+0.053 %` at `x = 7` (sizes `54, 76, 96`, `M = 0.564`),
`+0.049 %` at `x = 12.25`, `+0.036 %` and `+0.032 %` for `M = 0.65`.

## 3. The instrument and the extrapolation, fixed in advance

**Instrument.** `q8-mps`: `f41fd30` (mass and background), `d8fcd93` (the gap by an orthogonality-penalised second sweep, `free_gap_exact`, the `M_∞ + c/N²` fit with leave-one-out error, the example),
`57b9bed` (a Lanczos with a sweep-scheduled tolerance; the same gap to ten digits at `x = 4, N = 40`), `978d9e1` (the example's `fit`, `formula`, `freefit`), and the commit that adds `q8_mps::campaign`
(the plant verdicts and the staked-run whitelist, tested first in `engine/crates/q8-mps/tests/vacuum_gap_plants.rs`). The campaign runs only from the frozen commit; the executor records `git rev-parse HEAD` and the tree's cleanliness at the head of each log (the instrument's lines do not print a commit). **Byte-identity:** between the commit that carries the gate and plant readings (`978d9e1`) and the frozen head the numerical sources (the gap, schwinger, extrapolate and dmrg modules and the rest of the crate's `src` except the new campaign module and its line in the crate root) are byte-identical, which is what makes those readings evidence for the frozen instrument; only the example, the campaign module, the crate root's one line and the tests changed (`git diff --stat 978d9e1 HEAD -- engine/`).
Gap against exact diagonalisation in the `Q = 0` sector at `N = 8, 10`, 48 configurations: worst `4 × 10⁻¹³`. Every run goes through `grace-sched` and `cargo run --release -p q8-mps --example vacuum_gap1 --`.

**The fixed procedure.**

- **Sizes:** `N_k` = the smallest even integer `≥ k√x`, `k = 20, 28, 36` (the gate used these exactly). At `x = 7`: `54, 76, 96`. At `x = 12.25`: `70, 98, 126`.
- **Bond dimension** `χ = 32`, 14 sweeps at most, stagnation exit `tol = 1e-9`. **The χ check is at the LARGEST size of each stake** (`N = 96` and `126`), where truncation is largest: `χ = 48` must agree with `χ = 32` on `M/g` to `1 × 10⁻⁴`. Source of the bar: the gate's
  `χ` differences at its smallest sizes were `2 × 10⁻⁸, 1.6 × 10⁻⁶, 1.8 × 10⁻⁵` at `x = 4, 9, 16` (growing about tenfold per step) and the `x = 49` plant chain at `N = 98` differs by `3.3 × 10⁻⁴` (`0.63583` against `0.63550`); `10⁻⁴` is five times the `x = 16` value,
  and the `x = 49` figure shows where it would be exceeded; the executor reads the bar as typed.
- **The law:** `gap(N) = M_∞ + c/N²` by least squares on the three sizes (`fit`). **Error = leave-one-out**: the largest `|M_∞(pair) − M_∞(all)|`.
- **Validity of a point** (typed from the fields the instrument already prints): `conv0` and `conv1` both true, `|overlap| < 1 × 10⁻⁵`, `disc1 < 1 × 10⁻⁶`, `last_dE1 < 1 × 10⁻⁹`. Source: the gate and plant lines read `overlap ≤ 2.1 × 10⁻⁶`, `disc1 ≤ 6.5 × 10⁻⁷`, `last_dE1 ≤ 2.5 × 10⁻¹¹`; the pilot's `χ = 16` line at `x = 49` (`conv1 = false`, `overlap = 1.25 × 10⁻⁴`) is the example of a point that must be void.
- **VOID reading.** A reading is VOID if any of its three points is invalid, or its leave-one-out error exceeds `4 × 10⁻⁴` (twice the budget term of SD: so the bar of every graded stake holds on every reading that is graded; the gate reads `≤ 1.5 × 10⁻⁴`, the plants `≤ 2.0 × 10⁻⁴`), or the `χ` check fails, or `c/c_box ∉ [0.6, 1.2]`, `c_box = π² x/(2 M_∞)` (a one-particle box of length `N/√x`; a DIAGNOSTIC, not a physics bound: a boundary state converges exponentially with `c ≈ 0`; the gate reads `0.87 – 0.93`, the plants `0.90`).
  A VOID reading is re-run ONCE at `χ = 48` at all three sizes, and the re-run is the reading. If that is VOID too the outcome is VOID (§8): no reading. **SD reads two arms, so a re-run of either arm re-runs BOTH at one `χ`** (S1 and S2a together), and SD is read from the two fits at that `χ`; otherwise the shared-bias cancellation SD relies on is lost.
- **A killed run is not a reading.** A run with no result line (killed at the scheduler's limit, or dropped) is re-run once with a longer declared limit, the same arguments and the same `χ`; a second failure is VOID. (The plants had one such run, `rc −9` at 600 s, re-run in 165 s; and one point that ran 661 s unconverged, which the validity rule voided.)
- **A BETWEEN reading that contradicts another MET reading** (S2b BETWEEN after S2a MET) is likewise re-run once at `χ = 48`, all three sizes, before any sentence about physics; the re-run is the reading.

## 4. The instrument gate (on the three banked points; breaks no blindness)

`conformance/crystal/vacuum_gap1/rust_runs/gate.log`, `μ = 0`, `α = 0`, `χ = 32`, the fixed procedure; the three fit lines verbatim:

```
vacuum_gap1 mode=fit x=4 sizes=[40, 56, 72] M_inf=0.673505 c=25.4603 c_over_cbox=0.869 loo=0.000145
vacuum_gap1 mode=fit x=9 sizes=[60, 84, 108] M_inf=0.637595 c=63.6158 c_over_cbox=0.913 loo=0.000126
vacuum_gap1 mode=fit x=16 sizes=[80, 112, 144] M_inf=0.619549 c=118.5406 c_over_cbox=0.930 loo=0.000103
```

Targets `0.67305, 0.63726, 0.61921`; deviations `+0.068 %, +0.053 %, +0.055 %`; bar `0.3 %`. **GATE G0: MET.** It is calibrated on banked points and says the procedure is not biased where it was tuned, not at `x = 7`;
`χ`, `k` and `N_k` were chosen with the gate points in view. The banked values are themselves a box-law fit of an older instrument, so the gate checks the agreement of two fits, not truth.
(The pilot, `conformance/crystal/vacuum_gap1/rust_runs/pilot.log`: `x = 0.5`, `χ = 32`, `N = 16, 20, 26`: `M_∞ = 0.895827` at `μ = 0` and `0.584018` at `μ = −¼`, `c/c_box = 0.486, 0.586`; a different regime: the unshifted chain sits ABOVE the formula there, `+1.2 %`, and below it at `x ≥ 4`, so `x = 0.5` fixes no amplitude of the `1/x` artefact.)

## 5. The plants at `x = 49` (outside the reserve), run before the stakes are read

Specification and tolerances were typed and committed BEFORE the scheduled re-runs (`conformance/crystal/vacuum_gap1/rust_runs/PLANTS_SPEC.md`, commit `840501b`; P3 re-specified below, before its runs). Readings: `conformance/crystal/vacuum_gap1/rust_runs/plants_sched.log`
(every line through the scheduler, one at a time; one killed run at the 600 s limit is recorded there and re-run, `conformance/crystal/vacuum_gap1/rust_runs/README.md`). The predecessor's `plants.log` is not read. The verdicts are printed by the engine
(`vacuum_gap1 plants`, `vacuum_gap1 p3`, `q8_mps::campaign`, tested first) into `conformance/crystal/vacuum_gap1/rust_runs/plants_verdict.log`, which the example's guard reads before it opens any staked run.

**Scope, said plainly.** `x = 49`, sizes `N = 98, 120, 140` (`k = 14, 17, 20`), `χ = 32`: the plants test the SIGN, the identity and the slope `e^γ` of the hidden mass, and the machinery; they do NOT test the `1.5 %` bar of S2 (the hidden mass at `x = 7` is `2.6` times larger and the artefact is a different term), and their absolute readings carry a `+0.19 %` fit-form bias the stakes will not
(the differences cancel it, which is why the stake `SD` is a difference). Tolerances were typed after the predecessor's `N = 98, 120` readings at `x = 49` had been seen (disclosed in `PLANTS_SPEC.md`).

**Carrier-sector statement.** The staggered term is `μ/2 = ±0.125` per site against a hop `x = 49` (`0.17 %` of the bandwidth `4x`; the gap moves by `0.032`, about 150 times the leave-one-out error); P3's is `μ = 4` per site; all at `Q = 0`.

- **P1 (the wrong sign moves the gap UP).** Fires iff `M_∞(+¼) − M_∞(−¼)` is within `0.0040` of the paper value `0.063853` AND `M_∞(+¼) > M_∞(0) > M_∞(−¼)`. Silent on a reversed sign or a difference near zero (the `engine/crates/q8-mps/tests/vacuum_gap_plants.rs` tests plant exactly these).
- **P2 (the cancelling mass is the hidden one's negative).** Fires iff `M_∞(0) − M_∞(−¼)` is within `0.0020` of `0.031866` AND `M_∞(−¼)` is within `1.5 %` of `1/√π`. Derivation of `0.0020`: leave-one-out `≤ 2.2 × 10⁻⁴` per fit (two fits: `3.1 × 10⁻⁴`), the `χ` change `3.3 × 10⁻⁴` once per chain (`4.7 × 10⁻⁴` in quadrature), artefact scaled from `x = 0.5` `≈ 10⁻⁴`: `0.9 × 10⁻³` summed, doubled.
- **P2c (S2b's plant):** the same relation, the same readings; it is the statement that the `μ = −¼` chain at `x = 49` sits at `1/√π` within the `S2` bar, the observable `S2b` reads.
- **P3 (the extrapolation recovers a closed form), RE-SPECIFIED twice.** The Coulomb-off chain, `x = 49`, `μ = 4`, closed form `M/g = sqrt(μ² + 4x² sin²(π/(2(N+1))))/√x` (`free_gap_exact`), `χ = 48`, named in advance (the predecessor's `χ = 32` free-chain readings at `N = 98, 120` were `+0.29 %, +0.52 %` off, so `χ = 32` is known to be too small for this chain). First re-specification (typed before any P3 run): sizes `N = 56, 72, 90`. The `N = 56` and `72` readings came back within `0.01 %` of the closed form; the `N = 90` point ran `661 s`, past the 600 s limit, with `conv1 = false` (`last_dE1 = 4.4 × 10⁻⁹`), so by §3's validity rule it is INVALID and is not used. Second re-specification, typed AFTER seeing those three readings (disclosed): sizes `N = 44, 56, 72`, the `N = 44` point fresh. It changes nothing about the verdict: P3 fires on every choice of three of the four valid-or-not sizes, and with the original sizes `56, 72, 90` (the unconverged `N = 90` point kept) the worst size deviation is `1.7 × 10⁻⁴` and the fit deviation `2.5 × 10⁻⁴`, both well within the bar (the independent reader's recomputation); the bar `0.3 %` was never touched. Fires iff each lattice `M/g` is within `0.3 %` of its closed form AND the box-law fit of the lattice values is within `0.3 %` of the box-law fit of the closed-form values at the same sizes (the fit-form bias cancels: the closed-form fit is itself `+2 %` from `|μ|/√x` at these sizes, heavy mass, and that is the point). Why `μ = 4`: the free `M/g ≈ 0.57` is the size of the Schwinger gaps being fitted, so the same machinery applies, and the staggered term is nonzero in the sector. **What P3 does not test:** its bar (`0.3 %`) is the gate's and about fifty times looser than what it read (`6 × 10⁻⁵`, `9 × 10⁻⁵`); it runs at `χ = 48`, sizes `44 – 72` (`k = 6.3 – 10.3`), Coulomb off, so it validates the extrapolation arithmetic and the pipeline on a closed form and says nothing about `χ = 32` at the stakes' sizes (that is the job of the `χ` checks at the largest sizes, §3). In the block it is labelled an extrapolation plant for all stakes. A silent P3 lands in branch `e3` (§8): nothing is read; the remedy is a named larger `χ`, never a looser bar.

**Readings (all `χ = 32`, `N = 98, 120, 140` unless stated; `conformance/crystal/vacuum_gap1/rust_runs/plants_sched.log`, engine lines `mode=gap`).** `M/g` at `μ = −¼`: `0.60633495, 0.59294917, 0.58574632`; at `μ = 0`: `0.63583277, 0.62319803, 0.61640067`; at `μ = +¼`: `0.66569095, 0.65372370, 0.64728808`. The fit and the verdicts, printed by the engine (`conformance/crystal/vacuum_gap1/rust_runs/plants_fits.log`, `conformance/crystal/vacuum_gap1/rust_runs/plants_verdict.log`):

```
vacuum_gap1 mode=plants x=49 sizes=[98, 120, 140] M_inf(-1/4)=0.566002 loo=0.000202 M_inf(0)=0.597765 loo=0.000187 M_inf(+1/4)=0.629638 loo=0.000172
vacuum_gap1 mode=plants P2: M(0)-M(-1/4)=0.031763 paper=0.031866 window=+-0.002 massless_over_inv_sqrt_pi=1.00321 bar=+-0.015 -> FIRES
vacuum_gap1 mode=plants P1: M(+1/4)-M(-1/4)=0.063636 paper=0.063853 window=+-0.004 ordering=true -> FIRES
vacuum_gap1 mode=p3 x=49 mu=4 sizes=[44, 56, 72] exact=[0.75183355, 0.68945051, 0.64596233] worst_size_deviation=0.00006 fit_lattice=0.584019 fit_exact=0.583966 fit_deviation=0.00009 bar=0.003 -> FIRES
```

The P3 lattice values at `χ = 48` were `0.75183627, 0.68946130, 0.64600100` at `N = 44, 56, 72` (`conformance/crystal/vacuum_gap1/rust_runs/plants_sched.log`). **P1 FIRES, P2 FIRES, P2c FIRES (the `μ = −¼` chain at `x = 49` is `+0.32 %` over `1/√π`, inside `1.5 %`, with the `+0.19 %` fit-form bias of the short sizes in it), P3 FIRES.** The difference `M(0) − M(−¼)` is `0.031763` against `0.031866` (`0.3 %`): the cancellation of the shared bias that SD relies on. Longest run of the plants: `661 s` (the invalid `N = 90` P3 point, above); longest valid: `450 s` (`N = 56`, `χ = 48`, a loaded box); longest scheduler wait: about `6 h`, and one job was dropped by the scheduler at that point (rc 75) and not re-run (its fits are now an engine mode).

## 6. Stakes (numbers typed before anything in the reserve is read)

Every reading uses §3's fixed procedure at `α = 0`, `Q = 0`, `μ = 0` (arm A) or `μ = −¼` (arm B). Bars are never on a table cell edge (checked in the block, §9).

- **G0 (gate): MET** (§4).
- **S1 (the unshifted chain at a fresh coupling; bookkeeping, NOT the sharp stake).** `x = 7`, `μ = 0`: formula at `m_h = 1/(8√7) = 0.0472456`:
  `1/√π + e^γ m_h + 0.1907 m_h² = 0.5641896 + 0.0841477 + 0.0004257 = 0.648763`. Stake: `M_∞/g` within `1.0 %`: `0.64227 ≤ M_∞/g ≤ 0.65525`. **Said plainly: a smooth interpolation of the three spent gate points already reads `0.64723` at `x = 7` and would pass S1.**
  S1 excludes the record's retired linear-fit values (`0.6372`) and a factor-two normalisation error, nothing else. *Unstaked expectation* (gate residuals scaled `−1.6 %/x`): the lattice value sits `0.2 – 0.5 %` BELOW the formula, `0.6455 – 0.6475`. NOT graded.
- **S2 (arm B, the truly massless chain; never computed on this record).** `x = 7` (S2a) and `x = 12.25` (S2b), `μ = −¼`: `M_∞/g = 0.564190` within `1.5 %`: `0.55573 ≤ M_∞/g ≤ 0.57265`. **Where the bar comes from:** it is deliberately WIDE and uninformative about artefacts: the rival (the shift is not the whole story) sits at `0.649` and `0.628`, `13 %` and `11 %` away, and `1.5 %` is the part of that distance not credited to the instrument. The gate scaling predicts the chain `≈ 0.23 %` below `1/√π` at `x = 7` (`0.13 %` at `12.25`): unstaked. The `x = 0.5` pilot (`+3.5 %`) is a different regime (§4) and fixes nothing here. A `1.5 %` bar is `10 %` of the excess `M − 1/√π = 0.0846` at `x = 7`.
- **SD (the sharp stake: the arm difference).** `x = 7`: `D = M_∞(μ = 0) − M_∞(μ = −¼)`, read from the S1 and S2a fits. Prediction `D = e^γ m_h + 0.1907 m_h² = 0.0841477 + 0.0004257 = 0.0845734`. The box-law bias, the `χ` error and the `O(a²)` artefact are shared by the two arms and largely cancel (the `x = 49` plants show it: §5). **Bar `±0.0025`, from a stated budget:** two leave-one-out errors `4 × 10⁻⁴` (`≤ 2 × 10⁻⁴` each), two `χ` errors `6 × 10⁻⁴` (`3 × 10⁻⁴` each, the `x = 49` value, an upper bound at `x = 7`), and the gate-scaled lattice-plus-truncation allowance `1.5 × 10⁻³` (`0.23 % × 0.649`, which already contains the `O(m³)` term, the artefact and the fit-form bias): sum `2.5 × 10⁻³`, `3.0 %` of `D`. `0.082073 ≤ D ≤ 0.087073`. **Provenance of the budget (no read at the staked point):** the leave-one-out and `χ` terms are the largest values measured at the `x = 49` plants and the gate (`2 × 10⁻⁴`, `3.3 × 10⁻⁴`), taken as upper bounds at `x = 7`; the `1.5 × 10⁻³` allowance is the spent gate residuals scaled as `1/x`, which contain the formula's truncation (`O(m³)`, of order `9 × 10⁻⁴`: an order-one-coefficient estimate, not a bound) and the box-law bias. **Calibration:** the `x = 49` plants P1 and P2 are SD's calibration: the same difference of the same two chains read `0.031763` against the formula's `0.031866` (`0.3 %`, `1 × 10⁻⁴` absolute). **The assumptions of the budget are validity conditions** (§3): each arm's leave-one-out error `≤ 4 × 10⁻⁴` and `χ` difference `≤ 1 × 10⁻⁴`; a reading between `2 × 10⁻⁴` and `4 × 10⁻⁴` per arm can add at most `4 × 10⁻⁴` (`0.5 %` of `D`) beyond the budget, which the bar absorbs. **The bar is conservative, not tight:** the same budget at `x = 49` (observed leave-one-out `3.9 × 10⁻⁴` against `4 × 10⁻⁴` budgeted, `χ` `3.3 × 10⁻⁴` once, allowance `1.6 %/49` of `0.596 = 1.9 × 10⁻⁴`) gives about `1.2 × 10⁻³`, twelve times the observed miss (`1 × 10⁻⁴`); it still excludes a `10 %` slope error (`0.0761`, `0.0930`). About `2.5` times tighter than S1 (`1 %` of `M` is `7.7 %` of the excess) and immune to a common bias. SD is also the only place the first-order slope `e^γ` is tested at `x = 7`; the second-order term (`0.5 %` of `D`) is NOT separated from it.
- **S3 (screening by the centre-field response): DEFERRED to a later amendment, not in this freeze.** Why: no Rust response pilot exists, no S3 plant has been run (a plant would need `response` runs at `x = 49`, `χ` checks and a denominator guard), and the independent review found S3 as drafted equals S2 restated at first order
  (the response of the massive chain is `w₀ = 2√π e^γ (m/g)`, `0.298` at `x = 7`, so the ratio is `[M(−¼) − 1/√π]/[M(0) − 1/√π]`; it adds information only if the response and the gap disagree), with an assumed bar `0.15`, a table cell from the abandoned Python instrument (deleted here), and a floor with no source. `field_response` stays in the engine, tested, unread. This freeze therefore licenses nothing about screening.
- **KILLS.** A reading in no `MET` region is `BETWEEN`, and `BETWEEN` is the kill of that stake (after the re-run rules of §3).

**Tables** (what each reading reads under each hypothesis; margins are the distance a bar must keep from every cell; checked in the block, §9):

| stake | hypothesis | reads | lands |
|---|---|---|---|
| S1 | the shift is the whole story, lattice `0 – 0.5 %` below the formula | `0.6455 – 0.6488` | MET |
| S1 | smooth quadratic interpolation (in `1/√x`) of the three gate values: `0.64723` | `0.6465 – 0.6480` | MET (not separated: stated above) |
| S1 | the record's old linear-in-`1/N` values interpolated (`0.6372`): a retired number kept as a bookkeeping row, not a rival | `0.634 – 0.640` | BETWEEN |
| S2a/b | the shift is the whole story | `0.5600 – 0.5680` | MET |
| S2a | not the whole story: `μ = −¼` stays near the unshifted chain | `0.640 – 0.652` | BETWEEN |
| S2b | same at `x = 12.25` | `0.620 – 0.634` | BETWEEN |
| SD | the shift is the whole story | `0.0833 – 0.0859` | MET |
| SD | the shift is half as large (a normalisation slip) | `0.040 – 0.046` | BETWEEN |
| SD | the shift is twice as large | `0.165 – 0.173` | BETWEEN |
| SD | no hidden shift: the two arms agree | `0.000 – 0.010` | BETWEEN |

## 7. Run specification for S1, S2, SD (someone else executes it without choices)

The executor sets `VG1_STAKED_RUN=1` and `VG1_PLANTS_VERDICT=<rust_runs/plants_verdict.log>`; the example then admits ONLY the runs below (`q8_mps::campaign::staked_run_allowed`, tested) and only if that file holds `P12 FIRE` and `P3 FIRE`. Each line is one

**The guard, said plainly.** `q8_mps::campaign::guard_admits(env_flag, verdict_text, run)` is a pure function, unit-tested for every combination (flag unset or not `1`, verdict file missing, one plant line missing or `SILENT`, an unlisted `N`, `x`, `μ`, `α`, `χ`, Coulomb switch, mode or SWEEPS: the run list pins `sweeps = 14`), and one process-level test executes the built example on a refused point (`x = 3`, no flag) and asserts exit code 3, the stderr text, empty stdout and an instant return (`engine/crates/q8-mps/tests/vacuum_gap_guard.rs`; build with `--examples`). **The verdict file is honour-based:** it is text, anyone can write the two lines (the committed plants verdict file already holds both), so the guard protects the executor from an accident, not from a shortcut. **The banked gate points `x = 4, 9, 16` at `μ = 0` bypass the guard for any `N`, `χ` and sweeps:** the intended calibration allowance, spent in the gate.

**The verdict is an engine line.** After each stake's `gap` lines, `vacuum_gap1 verdict <plants_verdict.log> <rerun_done 0|1> <S1 arm> <S2a arm> <S2b arm>` takes each arm's three points as `N:M:conv:overlap:disc1:last_dE1,...@chi_diff` (`chi_diff` = `|M(χ = 32) − M(χ = 48)|` at the largest size) and prints each arm's fit, validity, S1, S2a, S2b and SD (`Void`/`Met`/`Between`), the re-run it demands and the branch id (`q8_mps::campaign::verdict`, tested against every cell of the §6 table, the validity rules, every branch and the plants' own readings: `engine/crates/q8-mps/tests/vacuum_gap_verdict.rs`). No stake is graded by hand.
`grace-sched run ... cargo run --release -p q8-mps --example vacuum_gap1 -- <args>` (the form in `conformance/crystal/vacuum_gap1/rust_runs/README.md`), one at a time. `gap` arguments: `N x mu alpha chi coulomb` (14 sweeps).

| id | arguments | purpose |
|---|---|---|
| S1.1 – S1.3 | `gap 54 7 0 0 32 1`, `gap 76 7 0 0 32 1`, `gap 96 7 0 0 32 1` | S1; then `fit 7 54:<M> 76:<M> 96:<M>` |
| S1.chi | `gap 96 7 0 0 48 1` | `χ` check at the largest size |
| S2a.1 – S2a.3 | `gap 54 7 -0.25 0 32 1`, `gap 76 7 -0.25 0 32 1`, `gap 96 7 -0.25 0 32 1` | S2a; then `fit 7 ...` |
| S2a.chi | `gap 96 7 -0.25 0 48 1` | `χ` check |
| S2b.1 – S2b.3 | `gap 70 12.25 -0.25 0 32 1`, `gap 98 12.25 -0.25 0 32 1`, `gap 126 12.25 -0.25 0 32 1` | S2b; then `fit 12.25 ...` |
| S2b.chi | `gap 126 12.25 -0.25 0 48 1` | `χ` check |
| re-runs | the same arguments with `chi = 48`, all three sizes | only under §3's VOID and contradiction rules, once; a re-run of one arm of SD re-runs BOTH arms at one `χ` |

`SD = M_∞(S1) − M_∞(S2a)`, by hand from the two `fit` lines. Nine runs, three `χ` checks, and the re-runs only when a rule calls them. No run at `x = 12.25, μ = 0`, no other point, no other `χ`, no `response` is made.

## 8. Branches, and what each licenses

Outcomes: G0 (pass, fail); P12 (fire, silent); P3 (fire, silent); S1, S2a, S2b, SD (MET, BETWEEN, VOID). First match in this order, one branch per outcome:

- **(e1)** G0 fails: nothing is read; do NOT loosen the stakes: propose a better procedure and a new gate.
- **(e2)** P12 silent (P1 or P2): the identity, sign or slope is not reproduced by the instrument at `x = 49`; nothing is read.
- **(e3)** P3 silent: the extrapolation is not validated against a closed form at the named `χ`; nothing is read; the remedy is a named larger `χ`, never a looser bar.
- **(v1 – v4)** After the `χ = 48` re-run: S1 VOID (v1), S2a VOID (v2), S2b VOID (v3), SD VOID with both arms individually valid (v4; unreachable while the arm rules stand, kept so the declared space is covered). SD is VOID whenever S1 or S2a is, so v1 and v2 each also void SD. No reading for a VOID stake; it licenses nothing and is not counted as a miss. **Under every v branch the other stakes are reported as read, individually** (an S2b BETWEEN beside an S2a VOID is reported as BETWEEN, not swallowed).
- **(r7)** S2a BETWEEN: the shift is not the whole excess at `x = 7`, or the open-chain boundary or lattice artefact of the `μ = −¼` chain exceeds `1.5 %` there. Licenses: nothing about the formula.
- **(r12)** S2a MET and S2b BETWEEN, after the `χ = 48` re-run of §3: only then a physics sentence: the statement holds at `x = 7` and not at `12.25`; the larger chain is more likely an instrument limit than a larger artefact, and the reading is not repeated without a new draft.
- **(d)** S2a, S2b MET and SD BETWEEN: the massless chain is `1/√π` but the shift is not the formula's size at `x = 7` within `3 %`: the first-order slope or the second-order term is wrong. Licenses: the `μ = −¼` identity, not the formula.
- **(s)** S2a, S2b, SD MET and S1 BETWEEN: the difference is as predicted but the unshifted chain's absolute value misses the formula by more than `1 %`: the artefact is common to both arms and large. Licenses: the difference, not the absolute value.
- **(a)** S1, S2a, S2b, SD all MET. Licenses, in one sentence: on this open chain at `x = 7` and `12.25` the `μ = 0` chain's excess over the `μ = −¼` chain's is, to `3 %` of the excess, the mass-perturbation response to the hidden mass `1/(8√x)`, and the `μ = −¼` chain sits at `1/√π` to `1.5 %` (`10 %` of the excess).
  **What a pass does NOT license:** nothing in three dimensions, nothing about baryons or the real universe, nothing about chirality (vector-like), nothing about screening (S3 is deferred), no claim that the second-order term was tested separately from the first (`0.5 %` of `D`), and no discovery (the shift is the published one).

## 9. The audit output and the `prereview` block

Both house tools (Python; run on the lead's instruction, as they are, on this text placed at its real path in a scratch extract of `origin/main`, with `VACUUM_GAP1_REVIEW.md` and the ANOMALY-1 files beside it): `python3 -I Audit/prereview_check.py` prints `PASSED` and `python3 -I Audit/prereg_audit.py` prints `ADMITTED` on the text as committed. Neither tool is a review. No analysis code of the campaign is Python. Their raw output on the committed text is `conformance/crystal/vacuum_gap1/rust_runs/audit_output.txt`.

```prereview
[
 {"kind": "reserve", "id": "vacuum-gap-1", "region": {"x": {"lo": 1.5, "hi": 25, "except": [4.0, 9.0, 16.0, 7.0, 12.25]}},
  "meaning": {"x": "bare"}, "shifts": {}, "no_shift_reason": "x is the coupling 1/(g a)^2; the identity shifts the mass, not x. The staked points x = 7 and 12.25 are declared campaign points (not reserved against this campaign); the mass is not reserved separately: every mass at these x is reserved except the gate's mu = 0 at x = 4, 9, 16 and the staked runs of section 7.",
  "known_inside": "mass perturbation theory fixes the vector mass to second order in m/g, and the identity fixes the hidden mass; the blind content is the lattice value of the stakes at fresh x, not the formula."},
 {"kind": "points", "of": "gate", "label": "banked, mu = 0 only", "points": [{"x": 4.0}, {"x": 9.0}, {"x": 16.0}]},
 {"kind": "points", "of": "campaign", "label": "staked, NOT RUN in this draft", "points": [{"x": 7.0}, {"x": 12.25}]},
 {"kind": "points", "of": "pilots and plants", "label": "outside the reserve", "points": [{"x": 0.5}, {"x": 49.0}]},
 {"kind": "stake", "id": "S1", "quantity": "M_inf/g at x = 7, mu = 0", "margin": 0.0015,
  "margin_reason": "three times the gate's worst deviation (0.00046) plus its leave-one-out error",
  "regions": [{"name": "MET", "lo": 0.64227, "hi": 0.65525}],
  "separates": [["shift_whole", "old_linear_fit"]],
  "table": [{"hypothesis": "shift_whole", "label": "formula at m_h, minus 0 to 0.5 %", "reads": [0.6455, 0.6488], "expect": "MET"},
            {"hypothesis": "interpolation", "label": "quadratic interpolation of the gate points", "reads": [0.6465, 0.6480], "expect": "MET"},
            {"hypothesis": "old_linear_fit", "label": "the record's linear-in-1/N values interpolated", "reads": [0.634, 0.640], "expect": "BETWEEN"}]},
 {"kind": "stake", "id": "S2a", "quantity": "M_inf/g at x = 7, mu = -1/4", "margin": 0.003,
  "margin_reason": "about six times the gate's worst deviation; the bar is deliberately wide (the rival sits 0.08 away)",
  "regions": [{"name": "MET", "lo": 0.55573, "hi": 0.57265}],
  "separates": [["shift_whole", "not_whole_story"]],
  "table": [{"hypothesis": "shift_whole", "label": "1/sqrt(pi) plus a lattice residual", "reads": [0.5600, 0.5680], "expect": "MET"},
            {"hypothesis": "not_whole_story", "label": "mu = -1/4 chain stays near the unshifted gap", "reads": [0.640, 0.652], "expect": "BETWEEN"}]},
 {"kind": "stake", "id": "S2b", "quantity": "M_inf/g at x = 12.25, mu = -1/4", "margin": 0.003,
  "margin_reason": "as S2a",
  "regions": [{"name": "MET", "lo": 0.55573, "hi": 0.57265}],
  "separates": [["shift_whole", "not_whole_story"]],
  "table": [{"hypothesis": "shift_whole", "label": "1/sqrt(pi) plus a lattice residual", "reads": [0.5600, 0.5680], "expect": "MET"},
            {"hypothesis": "not_whole_story", "label": "mu = -1/4 chain stays near the unshifted gap", "reads": [0.620, 0.634], "expect": "BETWEEN"}]},
 {"kind": "stake", "id": "SD", "quantity": "M_inf(mu = 0) - M_inf(mu = -1/4) at x = 7", "margin": 0.001,
  "margin_reason": "the budget's two leave-one-out errors and two chi errors (1e-3), the allowance of 1.5e-3 sits within the bar",
  "regions": [{"name": "MET", "lo": 0.082073, "hi": 0.087073}],
  "separates": [["shift_whole", "half_shift"], ["shift_whole", "double_shift"], ["shift_whole", "no_shift"]],
  "table": [{"hypothesis": "shift_whole", "label": "formula e^gamma m_h + 0.1907 m_h^2 = 0.08457", "reads": [0.0833, 0.0859], "expect": "MET"},
            {"hypothesis": "half_shift", "label": "a normalisation slip of two", "reads": [0.040, 0.046], "expect": "BETWEEN"},
            {"hypothesis": "double_shift", "label": "twice the shift", "reads": [0.165, 0.173], "expect": "BETWEEN"},
            {"hypothesis": "no_shift", "label": "the two arms agree", "reads": [0.000, 0.010], "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P1", "stake": "S2a", "lands": 0.628043, "must": {"lo": 0.60, "hi": 0.66}},
 {"kind": "plant", "id": "P2m", "stake": "S2a", "lands": 0.564190, "must": "MET"},
 {"kind": "plant", "id": "P2c", "stake": "S2b", "lands": 0.564190, "must": "MET"},
 {"kind": "plant", "id": "P2d-calibration-of-SD", "stake": "SD", "lands": 0.031866, "must": {"lo": 0.02987, "hi": 0.03387}},
 {"kind": "plant", "id": "P3-extrapolation-all-stakes", "stake": "S1", "lands": 0.583966, "must": {"lo": 0.58222, "hi": 0.58572}},
 {"kind": "branches", "first_match": true,
  "outcomes": {"G0": ["pass", "fail"], "P12": ["fire", "silent"], "P3": ["fire", "silent"], "S1": ["MET", "BETWEEN", "VOID"], "S2a": ["MET", "BETWEEN", "VOID"], "S2b": ["MET", "BETWEEN", "VOID"], "SD": ["MET", "BETWEEN", "VOID"]},
  "branches": [{"id": "e1", "when": {"G0": ["fail"]}},
               {"id": "e2", "when": {"P12": ["silent"]}},
               {"id": "e3", "when": {"P3": ["silent"]}},
               {"id": "v1", "when": {"S1": ["VOID"]}},
               {"id": "v2", "when": {"S2a": ["VOID"]}},
               {"id": "v3", "when": {"S2b": ["VOID"]}},
               {"id": "v4", "when": {"SD": ["VOID"]}},
               {"id": "r7", "when": {"S2a": ["BETWEEN"]}},
               {"id": "r12", "when": {"S2b": ["BETWEEN"]}},
               {"id": "d", "when": {"SD": ["BETWEEN"]}},
               {"id": "s", "when": {"S1": ["BETWEEN"]}},
               {"id": "a", "when": {"S1": ["MET"], "S2a": ["MET"], "S2b": ["MET"], "SD": ["MET"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "0.67305", "source": "conformance/crystal/ANOMALY1_REVIEW.md"},
   {"value": "0.63726", "source": "conformance/crystal/ANOMALY1_REVIEW.md"},
   {"value": "0.61921", "source": "conformance/crystal/ANOMALY1_REVIEW.md"},
   {"value": "0.673505", "source": "conformance/crystal/vacuum_gap1/rust_runs/gate.log"},
   {"value": "0.637595", "source": "conformance/crystal/vacuum_gap1/rust_runs/gate.log"},
   {"value": "0.619549", "source": "conformance/crystal/vacuum_gap1/rust_runs/gate.log"}]},
 {"kind": "new_files", "paths": [
   "conformance/crystal/VACUUM_GAP1_REVIEW.md",
   "conformance/crystal/vacuum_gap1/python_abandoned/README.md", "engine/crates/q8-mps/tests/vacuum_gap_identity.rs", "engine/crates/q8-mps/tests/vacuum_gap_plants.rs", "engine/crates/q8-mps/tests/vacuum_gap_guard.rs", "engine/crates/q8-mps/tests/vacuum_gap_verdict.rs", "conformance/crystal/vacuum_gap1/rust_runs/audit_output.txt", "conformance/crystal/vacuum_gap1/rust_runs/verdict_smoke.log", "conformance/crystal/vacuum_gap1/rust_runs/sched_cargo_test_guard_verdict.log",
   "conformance/crystal/vacuum_gap1/rust_runs/README.md", "conformance/crystal/vacuum_gap1/rust_runs/PLANTS_SPEC.md",
   "conformance/crystal/vacuum_gap1/rust_runs/plants_sched.log", "conformance/crystal/vacuum_gap1/rust_runs/plants_verdict.log", "conformance/crystal/vacuum_gap1/rust_runs/plants_fits.log", "conformance/crystal/vacuum_gap1/rust_runs/sched_cargo_test_campaign.log", "conformance/crystal/vacuum_gap1/rust_runs/sched_cargo_test.log"]}
]
```

## 10. Open to the reviewer (the three weakest points, after the first review)

1. **SD's budget leans on one scaling.** The `1.5 × 10⁻³` allowance is the gate residuals scaled as `1/x` (`−1.6 %/x`), from three points at `x = 4, 9, 16` that were themselves used to choose `χ`, `k` and `N_k`. If the artefact of the two arms does not cancel at `x = 7` the bar could still be too tight and SD would read BETWEEN for a reason that is the allowance, not the hypothesis; the `x = 49` plants point the other way (the bar is twelve times the observed miss there, §6), so the risk is a bar too wide to be sharp rather than too tight.
2. **The open-chain identity is shown, the open-chain physics is not.** The identity is exact for the engine's chain in `Q = 0`; that the hidden term is the same physics as the periodic derivation's rests on one paper's `N = 10, 16` check and on the plants at `x = 49`, which test sign and slope, not the artefact at `x = 7`. S2 is the stake that would show a boundary term, and its bar is wide on purpose.
3. **S3 is not in this freeze,** so the screening content of the original claim is absent: the claim is now the gap and its shift. The first-order response `w₀ = 2√π e^γ m/g` and the "S3 is S2 restated" point are the amendment's starting material and have no reading.

Also: (i) the plants' sizes and `χ` differ from the stakes'; (ii) `χ = 32`, `k` and `N_k` were chosen with the gate points in view; (iii) tolerances were typed after the predecessor's `N = 98, 120` plant readings; (iv) the `c/c_box` window is violated by the `x = 0.5` pilot (`0.486, 0.586`) and is a diagnostic only; (v) the second-order coefficient is from eq. (6) of one paper, recomputed by the reviewer, not read at Adam's own text; (vi) timings are on a loaded shared box and are not staked.

## 11. The review's items and what became of them

Review: `conformance/crystal/VACUUM_GAP1_REVIEW.md`. D = done as asked; C = changed differently (why).

| item | status |
|---|---|
| B1 (i) the `<<PLANTS>>` token | D: §5 holds the plant definitions and the engine's readings |
| B1 (ii) a Rust `plants` mode with fits, differences, ordering, verdicts | D: `vacuum_gap1 plants` and `p3` (`q8_mps::campaign`, tests first in `engine/crates/q8-mps/tests/vacuum_gap_plants.rs`); verdicts in `conformance/crystal/vacuum_gap1/rust_runs/plants_verdict.log` |
| B1 (iii) P3 re-specified, silent case branched | D: `χ = 48`, sizes `56, 72, 90`, fire rule typed before its runs; silent lands in branch `e3` |
| B1 (iv) P2b, P2c, P4-* defined or removed | C: P2b removed (it graded nothing S1 grades); P2c, P2d defined (§5, block); P4-* removed with S3 |
| B1 (v) S3 plants run, or S3 deferred | C: S3 DEFERRED to a later amendment (§6): no Rust response pilot, no plants, assumed bar; this was cheaper than running response plants and keeps the freeze to what is planted |
| B2 VOID outcome and validity rule | D: §3 validity of a point, VOID reading, one `χ = 48` re-run; branches `v1 – v4` |
| B3 audit statement and commit message agree | D: the audit tools were run on the final text; output in §9; the commit message says the same |
| M1 licence in units of the excess; name the object | D: §1 "the object", §6 (`10 %`, `7.7 %`), branch (a) in `3 %` of the excess |
| M2 the arm difference stake | D: SD, §6, with its budget; S1 stated plainly as passable by interpolation |
| M3 truncation and the verifiable coefficient | D: §2 (eq. (6) derivation, series in `M²`, `O(m³)` of `9 × 10⁻⁴`) |
| M4 periodic derivation, open-chain evidence | D: §1 credit and §2 paragraph; §10 point 2 |
| M5 the convention's derivation | D: §2 three lines |
| M6 S2's bar source | D: §6: kept at `1.5 %` and said to be wide and uninformative, rival `13 %` away; the wrong `0.5 %` claim removed; the `x = 0.5` pilot named a different regime |
| M7 S3's prediction, guard, bar, floor, Python cell | C: S3 deferred; the prediction `w₀ = 2√π e^γ m/g` and "S3 is S2 restated" kept as the amendment's starting material; the Python cell deleted |
| M8 `χ` check at the largest size; sources for bars | D: §3 and §7 (`N = 96, 126`), source of `10⁻⁴` given; the void window's source given |
| M9 whitelisting guard, verdict file | D: `staked_run_allowed` (tested) and `VG1_PLANTS_VERDICT` in the example |
| M10 branch wording | D: r7 no longer says "a fit"; r12 routes to the `χ = 48` re-run first; (a) per M1 |
| M11 credits | D: §1 |
| N1 fit-form bias budget | D: §2 |
| N2 plants' scope | D: §5 "scope, said plainly" |
| N3 killed run disclosed | D: `conformance/crystal/vacuum_gap1/rust_runs/README.md` |
| N4 provenance | C: the instrument's lines still print no commit; the executor records `git rev-parse HEAD` and a clean-tree flag at the head of each log, and the campaign runs from the frozen commit (§3). The "[typed]" lines of `pilot.log` are disclosed in the README and are not read by any stake |
| N5 `response-ratio`, S1/S2 band tests as engine lines | C: `response-ratio` goes with S3 (deferred); the band tests are by hand from `fit` lines, a residual non-Rust step, named in §7 |
| N6 the `c/c_box` window as a diagnostic | D: §3 |
| N7 the retired row | D: §6 table |
| N8 "no fitted parameter in the formula" | D: §1 |
| N9 the staked points in the reserve block | D: stated in the block's `no_shift_reason` |

### The second pass (draft 2, head `430b875`): six changes, all applied

| change | status |
|---|---|
| 1 the guard: sweeps pinned; `guard_admits` a tested pure function; one process-level refusal test; verdict file honour-based; killed-run rule | D: §7 "the guard, said plainly", §3 killed-run rule, `campaign::guard_admits`, `engine/crates/q8-mps/tests/vacuum_gap_guard.rs` (every combination; the process test runs on `x = 3`, off every staked point) |
| 2 SD: leave-one-out and `χ` assumptions as validity conditions (`4 × 10⁻⁴`, `1 × 10⁻⁴`); both arms re-run at one `χ`; "of order" for `O(m³)`; the bar is conservative | D: §3, §6, §10 point 1 (turned the right way round) |
| 3 branches: v3, v4 corrected; the other stakes reported as read | D: §8 v1 = S1, v2 = S2a, v3 = S2b, v4 = SD with valid arms; block updated |
| 4 P3: contradictory timing sentence removed; the either-specification fact; what P3 does not test; block labels; one number for P2's paper value | D: §5, block ids `P3-extrapolation-all-stakes`, `P2d-calibration-of-SD`; `0.031866` throughout (the engine's) |
| 5 a `verdict` engine mode with tests | D: `vacuum_gap1 verdict`, `campaign::verdict`, `engine/crates/q8-mps/tests/vacuum_gap_verdict.rs` (every cell of the §6 table, the validity rules, each branch, the plants' readings); a parsing smoke test is in `conformance/crystal/vacuum_gap1/rust_runs/verdict_smoke.log` |
| 6 the audit tools' raw output committed; the byte-identity sentence | D: `conformance/crystal/vacuum_gap1/rust_runs/audit_output.txt`; §3 |

---
witness: none (every stake and plant here is measured; the identity is checked as matrices, not proved in Lean)
**misfits:** M-NAMED-POINT-SHIFTED, M-RESERVE-BREACHED, M-RETRODICTION-AS-PREDICTION, M-REFEREE-FIT-FORM, M-VOLUME-SCALE, M-PLANT-OBS, M-PLANT-SECTOR, M-EXIT-DISCRIMINATOR, M-SCREEN-SCOPE-UNSTATED, M-STALE-INSTRUMENT, M-TRUNCATION-AS-ERRORBAR, M-IDLE-CALIBRATED-TIMEOUT, M-PLACEMENT-LOTTERY, M-WORD-NAMES-THE-WRONG-QUANTITY, M-NORMALISATION-OPEN, M-INSTRUMENT-NOT-THE-STATEMENT, M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-REVIEW-AFTER-THE-MERGE, M-SOLVED-THEN-PREDICTED. These are the registered ids this text contacts.
