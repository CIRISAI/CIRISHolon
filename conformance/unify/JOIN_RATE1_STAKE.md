# JOIN-RATE-1: the join's reader rate, its half and its couplings

**DRAFT, 2026-12-13, committed alone for one adversarial review.** It is not frozen. No code for this stake exists, and
no value of `F_half`, `F_coup` or `X` has been computed for it beyond what "Seen when this was written" quotes.
Campaign 136, with 130 and 38. Records will be `conformance/unify/join_rate1_runs/`.

## Seen when this was written

The lead's brief asks for two items to be stated word for word. They are:

- The survey `conformance/kernel_spike/SURVEY_SUSY_COEFFICIENT.md` (branch `kernel/final-spike`, `c1909170`).
- "the lead's pilot arithmetic of this hour, off the record: Eq. (97) at `g2 = 0.734`, `g1^2 = (3/5) 0.734^2` and
  `h_t^2 = 0.30` gives about `7.8e-3`, about `1.6` times `4.83e-3`, so that with a half the content factor a cell of one
  needs is about `1.65`, and without it about `0.83`. The thresholds above are the record's (`1`, `3`, the located
  `m_a`); none was placed from the pilot."

The drafter's own arithmetic, done in drafting, is as follows. It uses the paper's printed coefficients and the
pilot's couplings, and every item of it counts zero.

- **The survey's reading of Eq. (21).** With the not-tau Yukawa at zero, the off-diagonal element of `q_l` relaxes at
  `(gamma / 2) h_tau^2` and the `q_R` term does not reach it. That reading makes H-HALF the forecast of line H.
- **Eq. (97)'s `g1^2` coefficients.** The coefficient `4.74e-3` is the sum of the paper's components: fit (60) at
  `G = 2 g1^2` for the exchange of `R` gives `7.44e-3` and `-1.662e-3 ln 2`, and the vertex (80) gives `-1.544e-3`.
  The sum is `4.744e-3`.
- **The logarithmic coefficient.** The same sum gives `1.662e-3` for the coefficient Eq. (97) prints as `1.67e-3`.
- **The join's `G` at the pilot's couplings.** For the exchange of `l`, `G = (3/2) g2^2 + (1/2) g1^2` is about `0.97`.
  For the exchange of `R`, `G = 2 g1^2` is about `0.65`. Both lie above the fit's upper edge `0.6`.

The pilot's couplings are not the couplings this stake rules (section 3). The pilot used `1/alpha = 23.297`, which is
the record's meeting with the partners at `M_Z`, and `h_t^2 = 0.30`. The stake rules the join's own partner point.

## 0. The spine and the record, read first

- **The spine.** `CIRISHolon.StraightLine.step5_no_change_no_matter` (`lean/CIRISHolon/StraightLine.lean`, step 5)
  proves two things. A read that keeps the count and does not change from frame to frame leaves the matter and
  antimatter sectors with the same count at every frame. With changing reads, the two sectors are the same walk with
  the reads one frame apart.
  - The theorem's hypotheses are about the read: it keeps the count, it keeps the empty state, and the two sectors'
    reads are shifted by one frame.
  - This stake constructs none of these hypotheses. It reads the strength of the read that the theorem's second clause
    takes as given: the reader's rate `kappa`, the damping of the tau's flavour coherence.
- **The reader.** `conformance/omega/FRAME_JOIN1_STAKE.md` defines it.
  - R1 (line 22): every quantity that depends on the particle content is taken at its supersymmetric value.
  - R3 (line 44): `kappa(M) = Gamma_tau / (H z) = c y_tau^2 M_Pl / (h M)`, with `c = 4.83e-3`, "the Standard Model
    coefficient; the supersymmetric coefficient is not retrieved and is expected to be larger by 1 to 3".
  - So `Gamma_tau = c y^2 T`.
- **What the reader does in the walk.** `conformance/omega/READ1_STAKE.md`, row R5 (line 74): "the off-diagonal of the
  flavour density matrix times `exp(-kappa h_tick)`, trace kept (Lindblad `-kappa [I_tau, [I_tau, N]]`)".
  - The engine implements this in `holon-baryo/src/two_sector.rs` (lines 12, 21, 31, 123).
  - It is also in `walk.rs` (line 230, the `rop` closure, pinned by its declaration), and in the sector Jacobian
    `holon-baryo/src/lib.rs` (lines 579 to 581: "`-kappa offdiag(N)`: the off-diagonal entry is damped at the rate
    kappa").
  - Lane W's referee carries the same read as `Ts::read_y`, kind 0 (`holon-kernel-ref/src/two_sector.rs` on
    `unify/third-join1`). Its kernel is `488faa8a` (`kernel/lane-w`, `SPEC_S1X_AMEND8.md`).
  - The read multiplies the tau-basis off-diagonal `c = 0.5 s2 (y0 - y1) + c2 y2` by `e = exp(-kappa w)` along the
    vector `(s2, -s2, c2)`, and keeps the trace and the tau-basis diagonal.
- **The record this stake divides.** `conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md`, lines 17 to 21. At tan beta
  `49.26` and the reader's coupling `y_H = 1/sqrt 3`, the closed loop lands on the measured horizon at these points of
  the curve:

  | cell `a` | coefficient `m_a`, in units of `4.83e-3` |
  |---|---|
  | `1.26919 +- 2.41e-4` | `1` |
  | `1.23667` | `1.03155 +- 2.15e-4` |
  | `1.08333` | `1.21224 +- 2.63e-4` |
  | `1` | `1.34026 +- 2.98e-4` |
  | `0.9559` | `1.41992 +- 3.21e-4` |

  The instrument (`engine/kernel/third_join1.mjs` line 54) puts `m` on `c y^2` alone. Gate G-MY there shows it.

This stake proves no part of the spine and reads no spine theorem's conclusion.

## 1. The question

The physical reader rate at the join is

```
Gamma_tau = (4.83e-3 F_half F_coup F_cont) y^2 T
```

- **`F_half`** is the paper's off-diagonal damping against the damping the record's reader applies, at equal `c y^2`
  (line H).
- **`F_coup`** is the paper's Standard Model rate, Eq. (97), at the join's couplings, over `4.83e-3` (line C).
- **`F_cont`** is the supersymmetric content: the second doublet, the superpartners, and the bottom and tau terms of
  `H_d`. It is not read here.

The loop closes at a cell of one when `F_half F_coup F_cont = 1.34026`. So this stake reads `F_half` and `F_coup` and
states the content factor a cell of one asks for:

```
X_1 = 1.34026 / (F_half F_coup)
```

The source is B. Garbrecht, F. Glowna and P. Schwaller, "Scattering Rates For Leptogenesis: Damping of Lepton Flavour
Coherence and Production of Singlet Neutrinos", arXiv:1303.5498, Nucl. Phys. B 877 (2013) 1. Equation numbers are those
of the arXiv PDF (v1, 43 pages). Every equation is opened again at the PDF before the instrument transcribes it.

## 2. Line H, the half

**Eq. (21), verbatim.** It is in Section 2.4, "Flavour Equilibration Rate", page 10:

```
  dq_l/dt = -Gamma^fl_l = -[ (gamma^{fl delta l} / 2) (h^dagger h q_l + h.c.) + (gamma^{fl delta R} / 2) (h^dagger q_R h + h.c.) ]   (21)
```

The text that follows it reads: "where we have defined the reduced scattering rates `gamma^{fl delta l,R}`. Due to lepton
number conservation of the interactions mediated by `h` in combination with flavour-blind gauge interactions, we expect
that `gamma^{fl delta l} = -gamma^{fl delta R}`, what we explicitly verify in the calculations."

The record's `c` is the paper's `gamma^{fl delta l} / T`. The paper's abstract figure `4.83e-3 T at T = 1e13 GeV` is
`gamma^fl` of Eq. (97).

**The object.** The walk's flavour matrix is one sector's deviation from equilibrium, `N_s - N^eq` (`two_sector.rs`
line 21), for `s` the leptons or the antileptons. In the paper's terms this is the doublet's matrix-valued deviation
`delta n^{+/-}_l`.

- The paper's `q_l` is `delta n^+_l - delta n^-_l`. It writes (after Eq. 21): "Fast gauge interactions ensure that
  `delta n^+ = -delta n^-` such that `Gamma^fl_lab` can be obtained from the collision term".
- Eq. (21) is linear in `q_l`, so each sector's off-diagonal element relaxes at the rate of `q_l`'s off-diagonal
  element. The two reads are compared on the off-diagonal element in the tau basis.
- The normalisation of `q` (Eq. 19, `delta f = 6 beta^3 e^{beta k0} / (e^{beta k0} + 1)^2 q`) drops out of a rate.
- The conversion `kappa = Gamma / (H z)` (R3) is the same on both sides and drops out at equal `c y^2`.

**The two-flavour system.**
- Take `h = diag(h_tau, h_o)` in the tau basis, `gamma^{fl delta R} = -gamma`, and `gamma = gamma^{fl delta l}`.
- The off-diagonal element `x = (q_l)_{tau o}` obeys

  ```
  dx/dt = -(gamma / 2) (h_tau^2 + h_o^2) x + gamma h_tau h_o (q_R)_{tau o}
  ```

  because `h^dagger q_R h` is hermitian for hermitian `q_R`, so its `+ h.c.` doubles it.
- **The primary: `h_o = 0`.** The `q_R` term carries `h_tau h_o` and is zero, so `x` relaxes at `r_paper = (gamma / 2)
  h_tau^2`. A start with only `x` nonzero keeps the diagonal of `q_l` and all of `q_R` at zero, because
  `(h^dagger h q_l)_{tau tau}` and `(h^dagger q_R h)_{tau tau}` carry no off-diagonal element.
- **The printed secondary: `h_o = h_tau (m_e / m_tau)`.** Here `m_e / m_tau` is the ratio of the PDG 2024 masses
  `0.51099895` MeV and `1776.86` MeV, opened at the PDG lepton listings before the read.
  - The paper gives `Gamma^fl_R` only as the left side of Eq. (16b), `dq_R/dt = -Gamma^fl_R`, with no form for it. The
    secondary therefore holds `(q_R)_{tau o}` at zero and prints `(gamma / 2)(h_tau^2 + h_o^2)` against
    `(gamma / 2) h_tau^2`.
  - It also prints the coefficient of the dropped feedback, `gamma h_tau h_o`, over `(gamma / 2) h_tau^2`, which is
    `2 m_e / m_tau`. That is the size, relative to the rate, of the one term the paper's text does not fix.
- **The record's reader** damps the same element at `r_eng = c y^2 T` (in `z`: `kappa`).
- **`F_half = r_paper / r_eng`** at `gamma / T = c` and `h_tau = y`.

**Gates of line H** (a red gate means line H takes no read and line C is NOT-READ):

| gate | what it reads | green when |
|---|---|---|
| G-INT | Eq. (21)'s two-flavour system integrated by classical fourth-order Runge-Kutta, `q_l` and `q_R` as real symmetric 2 by 2 matrices, at `gamma h_tau^2 = 1`, `h_o = 0`, from `x(0) = 1` with every other entry zero; `1024` steps of `delta = 1/64` (`r delta <= 1/64`); the rate fitted as `-ln(x(t_end)) / t_end` | the fitted rate equals the closed form `(gamma / 2)(h_tau^2 + h_o^2)` to relative `1e-9`. Derivation: the scheme's growth factor per step differs from `exp(-z)` by `z^5 / 120` relatively, so the rate's relative error is `z^4 / 120 <= (1/64)^4 / 120 = 4.97e-10`; `1e-9` is that bound doubled to hold the rounding of 1024 steps, `1024 x 8 x 2^-53 = 9.1e-13`. The same gate at `h_o = h_tau m_e / m_tau` prints the secondary |
| G-ENG-T | the instrument's transcription `read0(y, s2, c2, e)` of `Ts::read_y` kind 0, in its operation order | bit for bit equal to every `(before, e, after)` record that `Ts.reads` logs over one full walk at `p = 0.5`, `kappa = 7.765403e-2` (the located point's, `LOCM.txt` line 32), on the ladder's `n_M = 32` table at `K = 2.8647238` |
| G-ENG-N | `read0` applied `n` times with `w = 1` at `p = 0.5`, `kappa = 7.765403e-2`, for `n = 1` to `1024`, from `(A, B, X) = (0.3, 0.1, 0.2)` | the tau-basis off-diagonal after `n` reads equals `exp(-kappa n)` times its start to relative `16 n 2^-52`, and the tau-basis diagonal and the trace each move by at most `16 n 2^-52` times `max |y|`. Derivation: one read is eight rounded operations on values of the start's size, each within one unit of `2^-52`, and the doubling holds the cancellation in `c`; `exp(-kappa n)` is one library call against `n` products of `e`, each within `2^-52` |
| G-ENG-K | lane W's certified kernel `488faa8a`, through the walk G-ENG-T reads | the kernel's `OUT` records equal the kernel-mode referee's bit for bit, as THIRD-JOIN-1's G-KREF reads them |

**Plants of line H.** Each is nonzero in the sector the plant acts on, and its gate fails if the plant passes:

| plant | fault | gate | failing number |
|---|---|---|---|
| P-INT-HALF | the integrator's factor `1/2` removed from Eq. (21)'s first term | G-INT | the fitted rate is `2` times the closed form, off by relative `1.0`, against `1e-9` |
| P-ENG-KAP2 | `read0` with `kappa / 2` | G-ENG-N | after `n = 1024` the off-diagonal is `exp(-kappa n / 2)` times its start, against `exp(-kappa n)`: off by the factor `exp(kappa n / 2)` |
| P-ENG-T | the transcription's `c` with `(y0 + y1)` in place of `(y0 - y1)` | G-ENG-T | the first record with `y0 != -y1` differs in its `after` bits |
| P-ENG-K | the kernel's last `OUT` word replaced by its next `f64` in the comparison | G-ENG-K | one word differs |

**Branches of line H.** `tol_H = 1e-9 + 16 x 1024 x 2^-52 = 1.0000036e-9`, the sum of G-INT's and G-ENG-N's tolerances.
Exactly one fires once the gates are green, because `tol_H` is far below the gaps between `1`, `1/2` and every other
factor printed:

| branch | condition |
|---|---|
| H-NOT-READ | a gate of line H red |
| H-FULL | `|F_half - 1| <= tol_H` |
| H-HALF | `|F_half - 1/2| <= tol_H` |
| H-OTHER | neither, printed with `F_half` to 17 figures and its nearest `p / q`, `q <= 8` |

The forecast is H-HALF, from the survey's reading quoted at the top.

## 3. Line C, the couplings

**The object.** It is Eq. (97) over `T`, unchanged, as a function of `(g1, g2, h_t)` with `g1` in the Standard Model's
normalisation. Section 6.1, page 31, verbatim in form:

```
gamma^fl / T = 1.32e-3 h_t^2 + 3.72e-3 G + 8.31e-4 G ln(1/G) + 4.74e-3 g1^2 + 1.67e-3 g1^2 ln(g1^-2) + 1.7e-3 G,
G = (1/2)(3 g2^2 + g1^2)                                                                                           (97)
```

The paper's text says: "From Section 3.3 we have used the numerical fit (60)". The paper's logarithm is natural. Eq.
(59) gives the coefficient of `G T log G` in closed form as `(3 / (2^10 pi)) T = 9.33e-4 T`, which matches only for the
natural logarithm.

**The definition.**

```
F_coup = (gamma^fl / T)(join's couplings) / 4.83e-3
```

The denominator is the record's string `4.83e-3` (`FRAME_JOIN1_STAKE.md` line 44).

**Ruled, each with the record's file and line.** The join's regime is THIRD-JOIN-1's staked point: partners at
`1000` GeV, the unified coupling `y_H`, and tan beta from the tau.

| quantity | the value used | record |
|---|---|---|
| `1/alpha_U` | `25.179` | `RUNNING1_RESULTS.md` line 17, the row of partners at `1 TeV` |
| `M_U` | `1.4938e16` GeV | the same line |
| `g2` | `g_U = sqrt(4 pi / 25.179)` | from `1/alpha_U` |
| `g1` | `sqrt(3/5) g_U`, the Standard Model normalisation Eq. (97) uses (Appendix A: `alpha_1 = (5/3) g1^2 / (4 pi)`) | from `1/alpha_U` |
| `h_t` at `M_U` | `y_H = 0.5773502691896258` | `THIRD_JOIN1_STAKE.md` line 58 (`y_H`) and line 43 (`[y; 3]` at `M_U`, `solve_yu`); `SPECTRUM1_STAKE.md` line 7 (`y_t = y_b = y_tau = y_U` at `M_U`) |
| `T*` at the cell of one | `M_Pl / sqrt(h n')`, `M_Pl = 1.220890e19`, `h = 1.66 sqrt(228.75)` (`third_join1.mjs` lines 26 and 29) | `n' = 3.251073e4`, the located bracket's last point at `a = 1`, `m = 1.340352744` (`third_join1_runs/LOCM.txt` line 32) |
| the three `T*` of THIRD-JOIN-1 | `1.77904e16`, `1.60671e16`, `1.38755e16` GeV | `THIRD_JOIN1_RESULTS.md` lines 30 to 32 |
| the renormalisation scale | `mu = 2 pi T*`, as the paper has it (caption of Fig. 9: "renormalised at the scale `2 pi T`") | |
| the scale band | `mu = pi T*` and `mu = 4 pi T*` | |

**The content above `M_U`.** Every `mu` of the band lies above `M_U`. At the lowest `T*` used, `1.38755e16`, the band's
lowest scale `pi T*` is about `4.36e16` GeV, above `1.4938e16`.

- **The primary row: the unified coupling held flat above `M_U`.** In it `g1`, `g2` and `h_t` are the table's values
  at every `mu`. `F_coup` is therefore the same at every `T*`, and its scale band is zero by construction.
- **The labelled secondary row: the MSSM's one-loop running continued above `M_U`.**
  - It starts at `M_U` from `1/alpha_i = 25.179` for `i = 1, 2, 3` (unified normalisation) and `y_t = y_b = y_tau =
    y_H`.
  - The gauge couplings run by the record's `running::run_one_loop` with `running::MSSM` (`holon-unify/src/running.rs`
    lines 16 and 25; `b = (33/5, 1, -3)`).
  - The Yukawa couplings run by the one-loop part of `masses::yuk_beta_parts` (`holon-unify/src/masses.rs` line 60,
    Martin and Vaughn, as `RUNNING1_RESULTS.md` line 62 records). The integration is classical fourth-order Runge-Kutta
    in `ln mu`, 4096 steps from `M_U` to `mu`.
  - The row is printed at `T*_1` and at the three `T*`, each at `mu = pi T*`, `2 pi T*` and `4 pi T*`.

**What this line does not do.** The top term of Eq. (97) is the top loop in the self-energy of the Standard Model
Higgs. Replacing it by the bottom and tau terms of `H_d`, and adding the higgsinos, the sleptons and the gauginos,
belongs to `F_cont`, not to this line. Line C keeps Eq. (97)'s Standard Model diagrams with the join's couplings.

**The fit's range, and the band `e_C`.**

- **Eq. (60):** `gamma^{fl(R,l) delta l} = 3.72e-3 G T - 8.31e-4 G T log G`, "valid for a range of G between `G =
  0.01` and `G = 0.6`" (page 19).
  - `G = (3/2) g2^2 + (1/2) g1^2` for the exchange of `l`, and `G = 2 g1^2` for the exchange of `R` (text after Eq.
    58).
  - The instrument prints both `G` at the join. The drafter's pilot arithmetic puts both above `0.6`.
- **Eq. (58)**, the semi-analytic form: `4.40e-3 G T - 9.33e-4 G T log G` (page 19).
  - Its stated limit is "The independence of the result (39) on `G` and `k*` is valid up to order `G log G`. The
    next-to leading expressions are of order `G^2 log G`".
  - It is a closed form at every `G`, so the paper's text gives enough to evaluate it at the join. The stake uses it
    beside the fit: `gamma58 / T` is Eq. (97) with the two t-channel terms moved from (60) to (58):

    ```
    gamma58 / T = gamma^fl / T + sum over G in {G_l, G_R = 2 g1^2} of [ (4.40e-3 - 3.72e-3) G - (9.33e-4 - 8.31e-4) G ln G ]
    ```

  - `d58 = |gamma58 - gamma^fl| / gamma^fl` at the row's couplings. The paper names this difference as its estimate of
    higher orders: "If we were taking the discrepancy between the semi-analytical expression (58) for the t-channel
    scattering rate and the numerical fit (60) as an indication of the theoretical uncertainty, we would estimate it as
    15%" (page 32).
- **The collinear term**, `1.7e-3 G T` (Eq. 96).
  - It is Eq. (95), `9.9e-4 T` at the couplings of Table 1 at `1e9` GeV, expressed as a fit "similar to relation (91)".
  - Relation (91) is fitted over Fig. 7, whose horizontal axis is `(g~1^2 + 3 g~2^2) / (g1^2 + 3 g2^2)`, ticked
    `0.5` to `4.0`.
  - The instrument prints the join's value of that ratio against the Standard Model's at `1e9` GeV (Table 1).
  - The paper prints `15 %` as the uncertainty of the approximation (93) behind the term: "we can estimate the
    relative uncertainty due to inaccurately neglecting the U(1) weak hypercharge interactions by 15%".
  - So `d12 = 0.15 x (1.7e-3 G) / (gamma^fl / T)`.
- **The scale term.** `dmu = max(|gamma(pi T*) / gamma(2 pi T*) - 1|, |gamma(4 pi T*) / gamma(2 pi T*) - 1|)` in the
  secondary row at `T*_1`. The primary's own scale band is zero by its ruling, so the content above `M_U` enters the
  primary's band through the continued running.
- **The band:** `e_C = sqrt(d58^2 + d12^2 + dmu^2)`. Nothing in it is set by hand. The located error of `m_1` enters
  the band on `X`:

  ```
  e = X_1 sqrt(e_C^2 + (2.98e-4 / 1.34026)^2)
  ```

  `F_half` is exact on line H's branches and adds nothing.

**Gates of line C.** A red gate means line C takes no read.

| gate | what it reads | green when |
|---|---|---|
| G-SM-PIN | Eq. (97) at the paper's own Standard Model running at `mu = 2 pi T`. The running is Eq. (104), one loop, `b = (41/10, -19/6, -7)`; Eq. (105) for `h_t` as printed, with its `17/54`, `1/2` and `16/9`; the inputs `alpha_1(M_Z) = 0.0169`, `alpha_2(M_Z) = 0.0338`, `alpha_3(M_Z) = 0.1184`, `h_t(M_Z) = 0.998`, `M_Z = 91.1876` GeV (Appendix A) | `gamma^fl / T` is within `0.005e-3` of `5.19e-3` at `T = 1e7` GeV and of `4.83e-3` at `T = 1e13` GeV (abstract; page 32), half a unit in the third figure |
| G-TABLE | the same running at `mu = 1e9` and `1e12` GeV | `g1, g2, g3, h_t` within `0.0005` of Table 1's `0.394, 0.577, 0.689, 0.600` and `0.414, 0.552, 0.606, 0.526`, half a unit in the printed third decimal; `lambda` enters Eq. (97) at no place and is not read |
| G-ARITH | the host's closed forms against the Rust referee: Eq. (97), `gamma58`, `d12`, `G`, `T*`, the running of the two rows, line H's closed form and `X` | each value agrees to relative `64 x 2^-52` for a closed form, and to `64 x 2^-52` times its step count for an integrated value. Derivation: under 40 rounded operations and two library calls per closed form, each within one unit, with the same operation order in both |
| G-REC | each record number this stake uses, read by the host from its file and line | each equals the stake's string: `4.83e-3`, `25.179`, `1.4938e16`, `0.5773502691896258`, `3.251073e4`, `1.77904e16`, `1.60671e16`, `1.38755e16`, `1.03155`, `1.21224`, `1.34026`, `1.41992`, `1.26919`, `2.15e-4`, `2.63e-4`, `2.98e-4`, `3.21e-4`, `2.41e-4`, `26.025`, `23.297`, `0.610` |

**Plants of line C.** One per gate, each nonzero in the sector the plant acts on; its gate fails if the plant passes:

| plant | fault | gate | failing number |
|---|---|---|---|
| P-G1 | `g1` in the unified normalisation | G-TABLE | `g1` at `1e9` prints near `0.51` against `0.394` |
| P-MU | `mu = T` in place of `2 pi T` | G-SM-PIN | `gamma^fl / T` at one of the two temperatures leaves its window; the printed value names the shift |
| P-LOG10 | `log10` in place of the natural logarithm in the host's Eq. (97) | G-ARITH | the host differs from the referee by the logarithmic terms' factor `ln 10`, far above `64 x 2^-52` |
| P-REC | `25.178` in place of `25.179` | G-REC | the strings differ |

If a plant passes its gate, the gate is not admitted. The amendment that answers it is committed alone before any
read.

**Branches of line C.** They read `X_1 = 1.34026 / (F_half F_coup)` in the primary row, with `F_half` the value of line
H's fired branch (`1` or `1/2`) and `e` the band above:

| branch | condition | what it states |
|---|---|---|
| C-NOT-READ | H-NOT-READ, H-OTHER, or a gate of line C red | no read |
| C-UNDER | `X_1 + e < 1` | the content has to lower the rate for a cell of one |
| C-NONE | `|X_1 - 1| <= e` | the half and the couplings alone close a cell of one; the content factor is one within the band |
| C-RANGE | `1 + e < X_1 <= 3` | the content factor a cell of one asks for lies within R3's own "1 to 3" |
| C-OVER | `X_1 > 3` | it lies above R3's range |

Exactly one fires once the values are finite. The thresholds `1` and `3` are the record's: no content, and the top of
R3's range. `1.34026` is the located `m_1`. None was placed from the pilot.

**Printed beside, deciding no branch:**

- `X_a = m_a / (F_half F_coup)` at the record's other points, each with its located error carried into its band in the
  same way: `a = 1.08333` (`m = 1.21224`), `1.23667` (`1.03155`), `1.26919` (`1`), `0.9559` (`1.41992`).
- `X_1`, its band, and the branch it would fire in the secondary row, and in three further rows: `1/alpha_U = 26.025`
  (`RUNNING1_RESULTS.md` line 18, partners at 3 TeV), `23.297` (line 27, partners at `M_Z`, the pilot's), and `h_t =
  0.610` (line 21, the engine's top at `M_U` at 3 TeV).
- The Standard Model's content carried to `T*`: Eq. (97) at G-SM-PIN's running at `mu = 2 pi T*` for each `T*`. This
  row separates the factor of the couplings from that of the content above `M_U`.
- `G_l`, `G_R`, the collinear ratio of Fig. 7, `d58`, `d12` and `dmu`, each with 17 figures.
- Line H's secondary: `(h_tau^2 + h_o^2) / h_tau^2` and the feedback coefficient `2 m_e / m_tau`.
- What `F_cont` is asked for in each of C's outcomes, stated as `F_cont = X_1` with its band.

## 4. Instrument, named here and built only after the freeze

- **The host** is a Node host, `engine/kernel/join_rate1.mjs`. It carries the closed forms, the two integrations
  (G-INT and the secondary row's running), G-REC's reads of the record's files, and the branches.
- **The referee** is a Rust module, `engine/crates/holon-unify/src/join_rate1.rs`, with the example
  `examples/join_rate1_ref.rs`. G-ARITH compares the host against it.
  - It calls `running::run_one_loop`, `running::MSSM` and `masses::yuk_beta_parts` where the secondary row needs them.
  - It carries `read0`, transcribed from `Ts::read_y` kind 0.
- **The kernel tier** is lane W's certified kernel `488faa8a`, for the engine's damping step, called as
  `third_join1.mjs` calls it. Its referee is `holon-kernel-ref`'s `Ts` in kernel mode. The instrument is built on a
  branch that carries lane W (`kernel/lane-w`), as THIRD-JOIN-1's is.
- No Python enters the repository.

**The run.** Every build and run goes through the machine's job scheduler, `grace-sched`, with owner `holon`, low priority, `nice -n 19`, and its measured peak declared, as the lead's brief gives the command. The measured peak is declared, there are at most two build jobs, and nothing heavy runs on the processor. The read is
made twice, in order, on the certified kernel, and the bytes are compared.

## 5. What each outcome states, and what is owed beside it

- **H-HALF.** The record's reader damps the tau's flavour coherence at twice the rate the paper's Eq. (21) gives for
  the same `c y^2`. The physical reader is `F_half = 1/2` of the record's at fixed coefficient.
- **H-FULL.** The record's reader is the paper's off-diagonal damping.
- **H-OTHER.** The factor is printed, and line C is not read until an amendment states the object.
- **C-UNDER, C-NONE, C-RANGE, C-OVER.** The content factor a cell of one Planck length asks of the MSSM plasma is `X_1`,
  with its band, at the join's couplings and with the paper's Standard Model diagrams.
- **Owed beside every outcome: `F_cont` (campaign 136).** It is the MSSM evaluation of `gamma^{fl delta l}` at `T*`.
  - It has `H_d` in place of the Standard Model Higgs, so the top term becomes the bottom (three colours) and tau terms.
  - It adds the higgsino, slepton and gaugino exchanges, and the F-term quartics.
  - It needs the supermultiplet susceptibility, by the Kubo form of Bödeker and Schröder (arXiv:1902.07220, Eqs. 2.7
    and 2.21).
  - It carries the `y_tau^2` and `y_b^2` terms, which at `y_H = 0.577` against `g_U = 0.707` are not small.
  - Its read is one number against this stake's `X_1`. Its first gate is this stake's G-SM-PIN, made by the same code
    with the superpartners removed.
- **Owed beside H-HALF:** the reader's convention in the walk's records that use `c` (FRAME-JOIN-1, CELL-WIDTH-1,
  RANK-JOIN-1, THIRD-JOIN-1). A met H-HALF is a statement about the convention. It is carried to those records by an
  amendment of each, not by a quiet change of `c`.

## 6. Prior art

- The reader's rate and every coefficient of line C are Garbrecht, Glowna and Schwaller (arXiv:1303.5498). Reproducing
  their two numbers is a convergent finding, credited to them.
- The scaling of the tau's Yukawa rate with `(1 + tan^2 beta)` in supersymmetric leptogenesis is in Antusch, King and
  Riotto (hep-ph/0609038, Sec. 2.1) and in Fong, Gonzalez-Garcia, Nardi and Racker (arXiv:1009.0003, Eq. 2.10).
- A supersymmetric value of the coefficient was searched for in thirteen searches and the sources of the survey, and
  was not found. `PRIOR_ART.md` and the citations of arXiv:1303.5498 and arXiv:1902.07220 are searched again before
  any page calls a value new.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR,
M-OPTIMUM-AS-VALUE, M-LOOP-BLIND, M-COND-PROBE, M-JOINT-PASS-REGION, M-BARE-CHARGE

- **M-SOLVED-THEN-PREDICTED.** `m_1 = 1.34026` was solved on the record before this stake. This stake predicts
  nothing from it. It divides it by two factors read from a paper and the engine, and states the remainder `X_1` as
  what the content is asked for.
  - The pilot and the drafter's arithmetic are listed at the top, word for word.
  - The forecast H-HALF comes from the survey's reading of Eq. (21) and is stated.
- **M-BAR-FROM-THE-READ.** Line C's thresholds are `1`, `3` and the located `m_a`, all on the record before this stake
  (`FRAME_JOIN1_STAKE.md` R3, `THIRD_JOIN1_AMEND_RESULTS.md`).
  - The band `e` is derived from the paper's printed forms and figures and the record's located error. No term of it is
    taken from the read.
  - Line H's tolerance is the sum of two derived bounds.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS.** Every gate has a plant with its failing number (sections 2 and 3).
  - Each line can fail. Line H fires H-FULL or H-OTHER if the integrator or the engine says so. Line C fires C-UNDER or
    C-OVER on its printed `X_1`.
- **M-PLANT-SECTOR.** Each plant acts in the sector its gate reads:
  - P-INT-HALF in the integrator's rate;
  - P-ENG-KAP2 and P-ENG-T in the engine's read step;
  - P-ENG-K in the kernel's records;
  - P-G1 and P-MU in the running;
  - P-LOG10 in the host's closed form;
  - P-REC in the record's strings.

  Each is nonzero there by its failing number.
- **M-OPTIMUM-AS-VALUE.** No maximum is read. The coefficient divided is a located root of the closed loop
  (`LOCM.txt` line 36), not an extremum over `kappa`.
- **M-LOOP-BLIND.** "One loop" and "two loops" name the order of the running and of the paper's diagrams. "The closed
  loop" is the record's name for the join's iteration. No loop marginal of a circuit is read.
- **M-COND-PROBE.** Line C is read only when line H fires H-FULL or H-HALF, and it takes `F_half` from that branch.
  That conditioning is staked here, and no other read is conditioned. "Inside the" in this text names an interval, not
  an operator.
- **M-JOINT-PASS-REGION.** The two lines read different objects. Line C's branches take one number from line H, so
  there is no joint pass region to exhibit: every pair of a green line H and a finite `X_1` falls in exactly one of
  C's branches.
- **M-BARE-CHARGE.** The word "singlet" stands only in the paper's title, quoted verbatim. No charge of a state, bare or with its cloud, is read.
- **The regime, stated with every number.** It is tan beta `49.26` from the tau at partners of `1000` GeV, the reader
  at `y_H = 1/sqrt 3`, the unified coupling `1/alpha_U = 25.179` at `M_U = 1.4938e16` GeV held flat above it (the
  primary) or run at one loop in the MSSM (the secondary), the paper's Standard Model diagrams at `mu = 2 pi T*`, and
  the join's `T*` from the located root at a cell of one.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
