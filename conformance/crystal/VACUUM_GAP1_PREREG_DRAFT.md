# VACUUM-GAP-1 — the "massless" lattice vacuum's gap excess is its hidden mass, and the chain at `μ = −¼` is the truly massless one. PREREGISTRATION (DRAFT, Rust instrument)

*DRAFT of 2026-11-29. NOT FROZEN, and not to be frozen before an adversarial reader has attacked it
(`Audit/PREREVIEW.md`, gate 2). It is written around the engine's own Rust instrument (`engine/crates/q8-mps`, example
`vacuum_gap1`); the earlier Python instrument is abandoned and is not evidence
(`conformance/crystal/vacuum_gap1/python_abandoned/README.md`). Its pilot, gate and plants are all outside the reserved
region and are committed under `conformance/crystal/vacuum_gap1/rust_runs/`. **No gap, field or response of this model at
`1.5 ≤ x ≤ 25` has been computed for it, except the three banked points of the instrument gate (`x = 4, 9, 16`, `μ = 0`).**
No Python was run in producing this draft, so the two audit tools (`Audit/prereview_check.py`, `Audit/prereg_audit.py`) are
OWED and have not been run on it (§9).*

## 1. The claim, and what it is not

**The claim, in two sentences.** The lattice Schwinger chain at `μ = 0`, which the record calls massless, carries a hidden
staggered mass `m_h/g = 1/(8√x)`, and the whole excess of its vector-meson gap over `1/√π` at finite coupling is the
mass-perturbation-theory response to that mass, with no free parameter. So a blind chain at `μ = −¼`, where the hidden term is
cancelled, has `M/g = 1/√π` and a background screened to within `15 %` of the unshifted chain's response (S3; not "completely": the stake is a ratio bar at `N = 96`), and the chain at `μ = 0` has the formula's gap, at couplings
nobody has read.

**What it is not.** Not a discovery, and not a statement about three dimensions, baryons or the real universe; the model is
vector-like (no chirality). **Credit (§2):** the mass shift is Dempsey, Klebanov, Pufu and Zan's (arXiv 2206.05308,
`m_lat = m − e²a/8`), already on the record (`ANOMALY1_REVIEW.md`); the first-order mass-perturbation formula is textbook
(Coleman, Jackiw and Susskind 1975); the second-order coefficient is attributed to C. Adam (1997; the lead's memory, UNVERIFIED
here: no network was used for this draft). A pass is a HIT on both, credited, plus BLIND lattice numbers at fresh couplings
(`x = 7, 12.25`) and the reading that the excess is ALL of it. Searched: this tree and the review; not searched beyond that.

## 2. What is on the record, and is SPENT as support

**The carrier.** `W = x Σ (σ⁺_n σ⁻_{n+1} + h.c.) + (μ/2) Σ (−1)ⁿ σᶻ_n + Σ_{n<N−1} (L_n + α)²`, `μ = 2 (m/g)√x`, open chain, `N`
even, charge sector `Q = 0` (sector penalty `λQ²`), `M/g = (E₁ − E₀)/(2√x)` with `E₁` the lowest state orthogonal to the ground
state in the same penalised problem. The engine builds the MPO (`Schwinger::with_mu`, `with_alpha`), tested entry by entry
against an independent dense build (`engine/crates/q8-mps/tests/vacuum_gap_identity.rs`, commit `f41fd30`).

**The identity** (a test, as matrices, commit `f41fd30`): `W(μ = 0) = naive form + (1/8) Σ(−1)ⁿ σᶻ_n` at `N = 6, 8`, `x = 0.7, 49`,
worst residual `1.8 × 10⁻¹²` (bar: eight machine epsilons of the largest entry, which is `~10⁴` from the penalty at `x = 49`). The
hidden term is `(μ_h/2) Σ(−1)ⁿ σᶻ` with `μ_h = +¼`, so `m_h/g = 1/(8√x)` and the cancelling chain is `μ = −¼`. The wrong sign
`μ = +¼` doubles the term instead of cancelling it.

**The formula (continuum theory, not a lattice reading).** `M/g = 1/√π + e^γ (m/g) + 0.1907 (m/g)²`, `e^γ = 1.781072`, at
`m/g = 1/(8√x) + μ/(2√x)`. The example's `formula` mode prints it. The `0.1907` is UNVERIFIED at a primary source (the lead's memory;
an earlier session's derivation of `0.1906` from a squared formula is in the abandoned draft's history and is not relied on).
Its effect is small: at `x = 7` it contributes `0.00043` of `0.64876`, so a wrong second-order coefficient by a factor two moves S1 by
`0.07 %`.

**Retrodiction (labelled one; the banked numbers are SPENT: they may bound the claim and may never support it).** Formula at
`m_h` against the banked box-law gaps (`ANOMALY1_REVIEW.md`) and against this draft's own gate values (§4), by hand:

| `x` | `m_h/g` | formula first order | formula with `0.1907 m_h²` | banked gap | residual (formula over banked) | gate gap (§4) | residual (over gate) |
|---|---|---|---|---|---|---|---|
| 4 | 0.062500 | 0.675507 | 0.676252 | 0.67305 | +0.476 % | 0.673505 | +0.408 % |
| 9 | 0.041667 | 0.638401 | 0.638732 | 0.63726 | +0.231 % | 0.637595 | +0.178 % |
| 16 | 0.031250 | 0.619847 | 0.620034 | 0.61921 | +0.133 % | 0.619549 | +0.078 % |

The gate values sit `0.05 – 0.07 %` above the banked ones (§4). With `1/√π = 0.564190` subtracted, the excess times `√x` is
`0.2186, 0.2202, 0.2214` at `x = 4, 9, 16` (gate values): nearly constant, as a `1/√x` shift requires, and rising slowly (a lattice
artefact falling like `1/x` would do that).

## 3. The instrument and the extrapolation, fixed in advance

**Instrument.** `q8-mps`, repository commits `f41fd30` (mass and background), `d8fcd93` (the gap by an orthogonality-penalised
second sweep, the centre field and its response, `free_gap_exact`, the `M_∞ + c/N²` fit with leave-one-out error, the example) and
`57b9bed` (a Lanczos with a sweep-scheduled tolerance, same gap to ten digits at `x = 4`, `N = 40`: `2.7576205687`, in 10.7 s against
17.4 s); the example's `fit`, `formula` and `freefit` modes are the next commit. Gap against exact diagonalisation in the `Q = 0`
sector at `N = 8, 10` over 48 configurations: worst difference `4 × 10⁻¹³`. Every run goes through `grace-sched` and `cargo run
--release -p q8-mps --example vacuum_gap1 --`, one thread, `nice 19`.

**The fixed procedure.**

- **Sizes:** `N_k` = the smallest even integer `≥ k√x`, `k = 20, 28, 36` (the gate used these exactly: `40, 56, 72` at `x = 4`; `60, 84, 108`
  at `x = 9`; `80, 112, 144` at `x = 16`). At `x = 7`: `54, 76, 96`. At `x = 12.25`: `70, 98, 126`.
- **Bond dimension** `χ = 32`, `sweeps = 14` maximum, stagnation exit `tol = 1e-9`; the gate's `χ = 48` checks at the smallest size agree to
  `10⁻⁷` (`x = 4`), `1.6 × 10⁻⁶` (`x = 9`) and `1.8 × 10⁻⁵` at `N = 80` (`x = 16`, `0.63806167` against `0.63804358`).
- **The law:** `gap(N) = M_∞ + c/N²` (the open-box law), least squares on the three sizes (`fit` mode). **Error = leave-one-out**: refit on
  each pair of the three sizes, take the largest `|M_∞(pair) − M_∞(all)|`. A reading with leave-one-out error above `0.002` is VOID.
- **Which state:** the lowest `Q = 0` excitation. A boundary-bound state would converge exponentially with `c ≈ 0`; each reading prints
  `c/c_box`, `c_box = π² x/(2 M_∞)` (a one-particle box of length `N/√x`), and a reading with `c/c_box` outside `[0.6, 1.2]` is VOID
  (the gate reads `0.869, 0.913, 0.930`; see §10, point 4, for what the pilot's `0.486` and `0.586` at `x = 0.5` do to this rule).

## 4. The pilot and the instrument gate

**Pilot** (`rust_runs/pilot.log`; `x = 0.5` and `x = 49` are outside the reserve). `x = 0.5`, `χ = 32`, `N = 16, 20, 26`:
`μ = 0`: `M_∞ = 0.895827`, leave-one-out `1.5 × 10⁻⁴`, `c/c_box = 0.486`; `μ = −¼`: `M_∞ = 0.584018`, leave-one-out `2.2 × 10⁻⁴`,
`c/c_box = 0.586`. (These are `1.2 %` above the formula's `0.8851` at `μ = 0` and `3.5 %` above `1/√π` at `μ = −¼`: a lattice artefact
at `x = 0.5`, the reason for the reserve's `x ≥ 1.5` sizes.) Cost at `x = 49`, `N = 98`, `χ = 16, 32, 48`: `37 s` (not converged), `133 s`,
`200 s`, `M/g = 0.66197, 0.63583, 0.63550`.

**Gate** (`rust_runs/gate.log`, three banked points, `μ = 0`, `α = 0`, `χ = 32`, the fixed procedure; the three fit lines verbatim):

```
vacuum_gap1 mode=fit x=4 sizes=[40, 56, 72] M_inf=0.673505 c=25.4603 c_over_cbox=0.869 loo=0.000145
vacuum_gap1 mode=fit x=9 sizes=[60, 84, 108] M_inf=0.637595 c=63.6158 c_over_cbox=0.913 loo=0.000126
vacuum_gap1 mode=fit x=16 sizes=[80, 112, 144] M_inf=0.619549 c=118.5406 c_over_cbox=0.930 loo=0.000103
```

| `x` | target (banked) | procedure | deviation | leave-one-out | longest run |
|---|---|---|---|---|---|
| 4 | 0.67305 | 0.673505 | +0.068 % | 0.000145 | 24 s |
| 9 | 0.63726 | 0.637595 | +0.053 % | 0.000126 | 60 s |
| 16 | 0.61921 | 0.619549 | +0.055 % | 0.000103 | 107 s |

**GATE G0: MET** (bar `0.3 %`, worst `0.068 %`). The gate is calibrated on banked points: it says the procedure is not biased where it was
tuned, not that it is unbiased at `x = 7`; `χ`, `k` and `N_k` were chosen with the gate points in view.

## 5. The plants at `x = 49` (outside the reserve), run before the stakes are read

Specification and tolerances were typed and committed BEFORE the scheduled re-runs (`rust_runs/PLANTS_SPEC.md`, commit `840501b`).
Readings: `rust_runs/plants_sched.log`, every line through `grace-sched` and cargo, one at a time. The predecessor's `rust_runs/plants.log`
is NOT read (part of it was launched outside the scheduler). Sizes `N = 98, 120, 140` (`k = 14, 17, 20`), `χ = 32`: below the campaign's
`k = 20, 28, 36` for cost (three sizes to `k = 36` at `x = 49` exceed the 600 s run limit on this loaded box), the SAME sizes for every plant, so
a common finite-size bias cancels in the differences P1 and P2 test, but the absolute readings carry the bias of a shorter box.

**Carrier-sector statement.** The sector each plant acts on is nonzero in its carrier: the staggered term is `μ/2 = ±0.125` per site against a hop
`x = 49` (the hidden term is `0.17 %` of the bandwidth `4x` and moves the gap by `0.032`, about seventy times the leave-one-out error);
P3's staggered term is `μ = 4` per site; all at `Q = 0`.

<<PLANTS>>

## 6. Stakes (numbers typed before anything in the reserve is read)

Every reading uses §3's fixed procedure at `α = 0`, `Q = 0`, `μ = 0` (arm A) or `μ = −¼` (arm B). Bars are never on a table cell edge (the
`prereview` block checks it).

- **G0 (gate): MET** (§4).
- **S1 (the unshifted chain at a fresh coupling).** `x = 7`, `μ = 0`: the formula at `m_h = 1/(8√7) = 0.0472456`:
  `1/√π + e^γ m_h + 0.1907 m_h² = 0.5641896 + 0.0841477 + 0.0004257 = 0.648763`. Stake: `M_∞/g` within `1.0 %` of `0.64876`, i.e.
  `0.64227 ≤ M_∞/g ≤ 0.65525` (`0.64876 × 0.99 = 0.642272`, `× 1.01 = 0.655248`). *Unstaked expectation* (the three residuals above fall
  roughly as `1/x`; `0.41, 0.18, 0.08 %` against the gate values interpolate to `0.2 – 0.3 %` at `x = 7`, `0.2 – 0.5 %` allowing for the
  banked-target spread): the lattice value sits BELOW the formula by `0.2 – 0.5 %`, `0.6455 – 0.6475`. NOT graded.
- **S2 (arm B, the truly massless chain; never computed on this record).** `x = 7` (S2a) and `x = 12.25` (S2b), `μ = −¼`: `M_∞/g = 0.564190`
  (`1/√π`) within `1.5 %`: `0.55573 ≤ M_∞/g ≤ 0.57265`, at each (`× 0.985 = 0.555727`, `× 1.015 = 0.572652`). The rival (the shift is not the whole
  story, so cancelling it removes only part of the excess) leaves it near `0.649` (S2a) and `0.628` (S2b), where the unshifted chain sits.
- **S3 (screening, the anomaly's own quantity).** `x = 7`. The centre-field response `w₀ = [E_c(+δ) − E_c(−δ)]/(2δ)`, `δ = 0.02`,
  where `E_c = ½(⟨L_c⟩ + ⟨L_{c+1}⟩) + α` is the two-link mean of the electric field at the centre links `c = N/2 − 1, c + 1`, computed by the engine's
  `Schwinger::field_response` (`w0_centre` in the example's `response` mode; the odd part at `±δ`, so the open chain's `α = 0` offset drops out). It is
  the centre-link version of `conformance/crystal/ANOMALY1_PREREG_DRAFT.md` §4's `w₀` (there the mean over all links; the all-links mean carries an `O(1/(ML))`
  boundary layer, and the engine returns both, `w0_mean`). Clause (i): `w₀(μ = −¼) ≤ 0.15 × w₀(μ = 0)` at `N = 96`. Clause (ii): `w₀(μ = −¼)` is
  non-increasing across `N = 54, 76, 96` to a resolution floor `0.003` (so the clause cannot fire on arithmetic once the value has converged).
- **KILLS.** A reading in no `MET` region is `BETWEEN`, and `BETWEEN` is the kill; a VOID reading (§3) is no reading and is re-run only at a
  different `χ` named in advance (`χ = 48`), once.

**Tables** (what each reading reads under each hypothesis; margins are the distance a bar must keep from every cell; checked in the block in §9):

| stake | hypothesis | reads | lands |
|---|---|---|---|
| S1 | the shift is the whole story, lattice `0 – 0.5 %` below the formula | `0.6455 – 0.6488` | MET |
| S1 | smooth quadratic interpolation (in `1/√x`) of the three gate values: `0.64725` | `0.6465 – 0.6480` | MET (not separated from the first: §10, point 1) |
| S1 | the record's old linear-in-`1/N` values, interpolated (`0.6372`) | `0.634 – 0.640` | BETWEEN (kill) |
| S2a/b | the shift is the whole story | `0.5600 – 0.5680` | MET |
| S2a | not the whole story: `μ = −¼` stays near the unshifted chain | `0.640 – 0.652` | BETWEEN (kill) |
| S2b | same at `x = 12.25` | `0.620 – 0.634` | BETWEEN (kill) |
| S3 | screened (continuum massless) | ratio `0.00 – 0.10` | MET |
| S3 | a residual lattice response (the abandoned instrument's `x = 0.5` ratio, `0.215`, is NOT evidence; kept as the number to beat) | `0.20 – 0.30` | BETWEEN (kill) |
| S3 | the shift does not cancel the background response | `0.8 – 1.1` | BETWEEN (kill) |

## 7. Run specification for S1 to S3 (someone else executes it without choices)

Environment `VG1_STAKED_RUN=1` lifts the example's reserve guard; only the executor sets it, and only after the plants have fired. Each line is one
`grace-sched run ... cargo run --release -p q8-mps --example vacuum_gap1 -- <args>` (the form in `rust_runs/README.md`), one at a time. `gap`
arguments: `N x mu alpha chi coulomb` (default `sweeps = 14`); `response`: `N x mu alpha chi coulomb sweeps delta`.

| id | mode | arguments | purpose |
|---|---|---|---|
| S1.1 – S1.3 | gap | `54 7 0 0 32 1`, `76 7 0 0 32 1`, `96 7 0 0 32 1` | S1: then `fit 7 54:<M> 76:<M> 96:<M>` |
| S1.chi | gap | `54 7 0 0 48 1` | `χ` check: agrees to `10⁻⁴` or the S1 reading is VOID |
| S2a.1 – S2a.3 | gap | `54 7 -0.25 0 32 1`, `76 7 -0.25 0 32 1`, `96 7 -0.25 0 32 1` | S2a: then `fit 7 ...` |
| S2a.chi | gap | `54 7 -0.25 0 48 1` | `χ` check |
| S2b.1 – S2b.3 | gap | `70 12.25 -0.25 0 32 1`, `98 12.25 -0.25 0 32 1`, `126 12.25 -0.25 0 32 1` | S2b: then `fit 12.25 ...` |
| S2b.chi | gap | `70 12.25 -0.25 0 48 1` | `χ` check |
| S3.A1 – A3 | response | `54 7 0 0 32 1 14 0.02`, `76 7 0 0 32 1 14 0.02`, `96 7 0 0 32 1 14 0.02` | `w0_centre` at `μ = 0` |
| S3.B1 – B3 | response | `54 7 -0.25 0 32 1 14 0.02`, `76 7 -0.25 0 32 1 14 0.02`, `96 7 -0.25 0 32 1 14 0.02` | `w0_centre` at `μ = −¼` |

Fifteen runs plus three `χ` checks. The gate's longest run at `N = 144` was `107 s` on one core; the largest campaign size is `N = 126`.
No run at `x = 12.25, μ = 0`, no other point, no other `χ` is read.

## 8. Branches, and what each licenses

Outcomes: G0 (pass, fail); plants (all fire, any silent or not run); S1, S2a, S2b, S3 (MET, BETWEEN). First match in this order, one
branch per outcome:

- **(e1)** G0 fails: nothing is read; do NOT loosen the stakes: propose a better procedure and a new gate.
- **(e2)** any plant silent or not run: the instrument is void for the stake that plant guards; nothing is read. (S2 met while a plant is silent lands here.)
- **(r7)** S2a BETWEEN, or **(r12)** S2b BETWEEN: the shift is not the whole story, or the `μ = −¼` chain has a lattice artefact beyond `1.5 %` at that
  coupling (the `x = 0.5` pilot shows `3.5 %` there); the retrodiction does not extend. Licenses: the retrodiction was a fit. Nothing about screening.
- **(s)** S1 BETWEEN with S2a, S2b MET: the massless chain is `1/√π` but the formula at `m_h` misses the unshifted chain by more than `1 %`: the
  second-order term (or the lattice dressing of the hidden mass) is wrong. Licenses: the `μ = −¼` identity, not the formula.
- **(m)** S3 BETWEEN with S1, S2a, S2b MET: the gap is the massless gap but the vacuum is not completely screened on the lattice. Licenses: the gap
  statement; the screening sentence is withdrawn.
- **(a)** S1, S2a, S2b, S3 MET. Licenses, in one sentence: on this lattice at `x = 7` and `12.25` the "massless" chain's gap excess over `1/√π` is, to `1 %`,
  its hidden mass `1/(8√x)` through the mass-perturbation formula, the chain at `μ = −¼` has the continuum massless gap to `1.5 %` and screens a small
  background to `15 %`. **What a pass does NOT license:** nothing in three dimensions, nothing about baryons or the real universe, nothing about chirality
  (vector-like), no claim that the second-order term was tested separately from the first (`0.07 %` of S1), and no discovery (the shift is the published one).

## 9. The `prereview` block, and the audit tools owed

The two audit tools are Python (`Audit/prereview_check.py`, `Audit/prereg_audit.py`) and were NOT run: OWED, to be run by the lead before any freeze.
The block follows `Audit/PREREVIEW.md`; its plants carry the paper values of §5. The S3 plants (P4) are NOT YET RUN and are typed here so the
check has a plant for the stake; until they are run S3 is not licensed (branch e2).

```prereview
[
 {"kind": "reserve", "id": "vacuum-gap-1", "region": {"x": {"lo": 1.5, "hi": 25, "except": [4.0, 9.0, 16.0, 7.0, 12.25]}},
  "meaning": {"x": "bare"}, "shifts": {}, "no_shift_reason": "x is the coupling 1/(g a)^2; the identity shifts the mass, not x. The mass is not reserved separately: every mass at these x is reserved except the gate's mu = 0 at x = 4, 9, 16 and the staked mu = 0 and mu = -1/4 at x = 7, 12.25.",
  "known_inside": "mass perturbation theory fixes the vector mass to second order in m/g, and the identity fixes the hidden mass; the blind content is the lattice value of the three stakes at fresh x, not the formula."},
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
  "margin_reason": "about six times the gate's worst deviation, for a lighter meson whose box law is less tested",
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
 {"kind": "stake", "id": "S3", "quantity": "w0(mu = -1/4) / w0(mu = 0) at x = 7, N = 96", "margin": 0.03,
  "margin_reason": "an assumed three percent of the ratio; NO Rust response pilot exists, so this margin is unmeasured (section 10, point 3)",
  "regions": [{"name": "MET", "hi": 0.15}],
  "separates": [["screened", "unscreened"], ["screened", "artefact"]],
  "table": [{"hypothesis": "screened", "label": "continuum massless sentence", "reads": [0.0, 0.10], "expect": "MET"},
            {"hypothesis": "artefact", "label": "residual lattice response", "reads": [0.20, 0.30], "expect": "BETWEEN"},
            {"hypothesis": "unscreened", "label": "the shift does not cancel the response", "reads": [0.8, 1.1], "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P1", "stake": "S2a", "lands": 0.628043, "must": {"lo": 0.60, "hi": 0.66}},
 {"kind": "plant", "id": "P2", "stake": "S2a", "lands": 0.564190, "must": "MET"},
{"kind": "plant", "id": "P2c", "stake": "S2b", "lands": 0.564190, "must": "MET"},
 {"kind": "plant", "id": "P2b", "stake": "S1", "lands": 0.596055, "must": {"lo": 0.5900, "hi": 0.6020}},
 {"kind": "plant", "id": "P3", "stake": "S1", "lands": 0.572455, "must": {"lo": 0.57074, "hi": 0.57417}},
 {"kind": "plant", "id": "P4-heavy", "stake": "S3", "lands": 0.95, "must": {"lo": 0.85, "hi": 1.05}},
 {"kind": "plant", "id": "P4-screened", "stake": "S3", "lands": 0.095, "must": "MET"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"G0": ["pass", "fail"], "plants": ["fire", "silent"], "S1": ["MET", "BETWEEN"], "S2a": ["MET", "BETWEEN"], "S2b": ["MET", "BETWEEN"], "S3": ["MET", "BETWEEN"]},
  "branches": [{"id": "e1", "when": {"G0": ["fail"]}},
               {"id": "e2", "when": {"G0": ["pass"], "plants": ["silent"]}},
               {"id": "r7", "when": {"G0": ["pass"], "plants": ["fire"], "S2a": ["BETWEEN"]}},
               {"id": "r12", "when": {"G0": ["pass"], "plants": ["fire"], "S2a": ["MET"], "S2b": ["BETWEEN"]}},
               {"id": "s", "when": {"G0": ["pass"], "plants": ["fire"], "S2a": ["MET"], "S2b": ["MET"], "S1": ["BETWEEN"]}},
               {"id": "m", "when": {"G0": ["pass"], "plants": ["fire"], "S2a": ["MET"], "S2b": ["MET"], "S1": ["MET"], "S3": ["BETWEEN"]}},
               {"id": "a", "when": {"G0": ["pass"], "plants": ["fire"], "S2a": ["MET"], "S2b": ["MET"], "S1": ["MET"], "S3": ["MET"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "0.67305", "source": "conformance/crystal/ANOMALY1_REVIEW.md"},
   {"value": "0.63726", "source": "conformance/crystal/ANOMALY1_REVIEW.md"},
   {"value": "0.61921", "source": "conformance/crystal/ANOMALY1_REVIEW.md"},
   {"value": "0.673505", "source": "conformance/crystal/vacuum_gap1/rust_runs/gate.log"},
   {"value": "0.637595", "source": "conformance/crystal/vacuum_gap1/rust_runs/gate.log"},
   {"value": "0.619549", "source": "conformance/crystal/vacuum_gap1/rust_runs/gate.log"}]},
 {"kind": "new_files", "paths": [
   "conformance/crystal/vacuum_gap1/python_abandoned/README.md", "engine/crates/q8-mps/tests/vacuum_gap_identity.rs", "conformance/crystal/vacuum_gap1/rust_runs/README.md", "conformance/crystal/vacuum_gap1/rust_runs/PLANTS_SPEC.md",
   "conformance/crystal/vacuum_gap1/rust_runs/plants_sched.log", "conformance/crystal/vacuum_gap1/rust_runs/sched_cargo_test.log"]}
]
```

## 10. Open to the reviewer (the three weakest points)

1. **S1 is nearly vacuous.** Its bar (`1.0 %`) is ten times the gate's worst deviation (`0.068 %`), and a smooth interpolation of the three gate
   values already reads `0.64725` at `x = 7`, within the bar. S1 separates the shift from the record's OLD linear-fit values (`0.6372`) and from
   nothing else. The sharp content is the unstaked `0.2 – 0.5 %` expectation, which the reviewer may want staked at `0.4 %`; and S2 (a `1.5 %` bar
   on a value `13 %` below the unshifted chain) is the stake that actually separates the hypotheses.
2. **S2's lattice artefact is unmeasured where it matters.** The only truly-massless chains read are `x = 0.5` (`0.5840`, `3.5 %` above `1/√π`, which
   would FAIL S2's `1.5 %`) and `x = 49` (plants, at short sizes). Whether the artefact has fallen below `1.5 %` by `x = 7` is the stake, not
   something a plant shows; the artefact scales like `1/x`, which predicts about `0.5 %` at `x = 7` from the `x = 0.5` figure, and the plants' absolute
   residual at `x = 49` (§5) is the one check. The leave-one-out error of a three-point fit is the only error bar.
3. **S3 has no plant that has been run, no pilot on the Rust instrument, and an assumed margin.** The abandoned instrument's response pilots are
   not evidence; the engine's `field_response` passes its tests (the sum rule `E₀″ = 2(N−1) w₀_mean`) but has not been read at any `x`. The bar `0.15`
   assumes the artefact has fallen by `x = 7`; the `0.20 – 0.30` cell is the abandoned instrument's `x = 0.5` ratio and is a guess at `x = 7`. Plants P4
   (a heavy-mass chain at `x = 49` whose field should follow the background, `w₀ ≈ 1`, and the `μ = −¼` chain at `x = 49`, where the ratio should be
   small) are typed in the block and OWED; the S3 clause (ii) is a floor test, not a trend.

Also: (i) the plants use `k = 14, 17, 20`, below the campaign's `k = 20, 28, 36`, so P1 and P2 test the shift relation, not the campaign's exact
sizes; (ii) `χ = 32`, `k` and `N_k` were chosen with the gate points in view; (iii) the plants' tolerances were typed after the predecessor's `N = 98`
and `120` readings at `x = 49` (and the fact of the abandoned instrument's `x = 49` files) were seen, which `PLANTS_SPEC.md` states; (iv) the VOID rule
`c/c_box ∈ [0.6, 1.2]` is violated by the `x = 0.5` pilot (`0.486`, `0.586`): a chain with a smaller `c` at `x = 7` than the rule allows would be VOID
for a reason that may be a lattice artefact and not a boundary state, and the reviewer should decide whether the window is right; (v) the gate
values sit `0.05 – 0.07 %` above the review's three numbers, probably the review's own three-size refit (a transcription slip is suspected at `x = 4`:
the misfit record `M-REFEREE-FIT-FORM` has `0.673505`); the gate passes against `0.67305` either way; (vi) the second-order coefficient is
unverified at a source (§2); (vii) every number here is for this lattice at these sizes, not a continuum statement beyond the `N → ∞` of the box law;
(viii) timings are on a loaded shared box and are not staked.

---
witness: none (every stake and plant here is measured; the identity is checked as matrices, not proved in Lean)
**misfits:** M-NAMED-POINT-SHIFTED, M-RESERVE-BREACHED, M-RETRODICTION-AS-PREDICTION, M-REFEREE-FIT-FORM, M-VOLUME-SCALE, M-PLANT-OBS, M-PLANT-SECTOR, M-FLOOR-UNSTAKED, M-EXIT-DISCRIMINATOR, M-SCREEN-SCOPE-UNSTATED, M-STALE-INSTRUMENT, M-TRUNCATION-AS-ERRORBAR, M-IDLE-CALIBRATED-TIMEOUT, M-PLACEMENT-LOTTERY. These are the registered ids this text contacts.
