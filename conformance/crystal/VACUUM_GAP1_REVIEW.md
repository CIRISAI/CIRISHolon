# VACUUM-GAP-1 draft (cc5e5bb, branch vacuum-gap-shift): adversarial review before the freeze

Reader: not the author. Reading and algebra only; nothing built or run; nothing edited in the worktree.
Blinding kept: no gap, field or response at 1.5 <= x <= 25 was read, estimated or looked up, except the banked gate
points (x = 4, 9, 16 at mu = 0). Logs opened: `rust_runs/gate.log`, `pilot.log` (x = 0.5, 49 and the x = 4 line),
`plants_sched.log` (x = 49 only), `README.md`, `PLANTS_SPEC.md`, `python_abandoned/README.md` (text only). Not opened:
`python_abandoned/*.log`, `plants.log`, `phase_baryo_check.log`, any `rust_runs` line at other x. No literature table of
lattice gaps was read; the papers were read for formulas and definitions only. No reserved number met.
Primary sources fetched and read: arXiv 2206.05308 (v3) and 2305.04437 (v3), as PDFs converted to text.

## BLOCKING (fix before any freeze)

**B1. §5 is a template, the plants are unfinished, and one plant is built to be silent.** (§5, §9, PLANTS_SPEC.md)
- §5 contains the literal token `<<PLANTS>>`: no plant table, no fit line, no verdict is in the document.
- The prose defines P1, P2, P3 only. The block carries P2b, P2c, P4-heavy, P4-screened, which no text defines and
  no spec or run covers. P2b is staked against S1 but its window (0.590 to 0.602) is not in S1's MET region (0.642 to
  0.655), so it exercises nothing S1 grades.
- P4-heavy "lands 0.95, must 0.85 to 1.05" is on the wrong observable (M-PLANT-OBS). S3 reads a RATIO
  w0(mu = -1/4)/w0(mu = 0). A heavy chain's raw w0 is about 1, but the ratio of heavy to unshifted at x = 49 is about
  1/0.113 = 9, not 0.95 (my first-order value, below). P4-screened's 0.095 sits just inside the 0.10 cell edge with no
  derivation. No S3 plant has been run, so S3 is unplanted and cannot be frozen as a stake.
- P3 is the Coulomb-off free chain, not the carrier, and its own spec says the predecessor's readings (+0.29 %, +0.52 %
  off exact at N = 98, 120) make bar (a) "expected to fail". A plant expected silent sends branch (e2) to "nothing is
  read". Either the campaign is dead by construction or the bar is loosened later. The free chain at x = 49, mu = 4 is
  harder for chi = 32 than the Schwinger chains (0.3 to 0.5 % against 0.05 % at N = 98), so its silence would not
  indict the stakes either.
- Required before the freeze: (i) delete or fill the token; (ii) a Rust `plants` mode that prints the box-law fits of
  the three x = 49 chains, the two differences, the ordering test and a verdict per plant, with the fire rule
  (already in PLANTS_SPEC) quoted; (iii) P3 re-specified at a chi and size where the free chain converges to inside its
  bar (or chi = 48, named in advance), its fire rule typed before the run, and the "silent" case routed to a named branch
  instead of the "expected to fail" disclosure; (iv) P2b, P2c, P4-* either defined with a run spec and paper values
  derived on the carrier, or removed; (v) S3 plants run, or S3 moved out of this freeze into a later amendment.
- What I verified for P1 and P2 from `plants_sched.log` (x = 49, so outside the reserve), by my own least squares of the
  box law on N = 98, 120, 140:
  M_inf(-1/4) = 0.566002 (loo 2.0e-4, c/c_box 0.907); M_inf(0) = 0.597765 (loo 1.9e-4, 0.904); M_inf(+1/4) = 0.629638
  (loo 1.7e-4, 0.902). P2: M(0) - M(-1/4) = 0.031763 against 0.031865, window [0.02987, 0.03387]: fires, and
  M(-1/4) is +0.32 % over 1/sqrt(pi), inside 1.5 %. P1: difference 0.063636, window [0.05985, 0.06785]: fires, and the
  order M(+1/4) > M(0) > M(-1/4) holds. So on paper and by my arithmetic both fire; they must be produced by the engine
  and committed.

**B2. The outcome space has no VOID branch.** (§3, §6, §7, §8, block)
§3 defines VOID (loo above 0.002; c/c_box outside [0.6, 1.2]) and §6 re-runs it once at chi = 48; §7 makes a chi-check
disagreement above 1e-4 void. The branch table and block list only MET and BETWEEN. A void reading, a reading void again
at chi = 48, and a chi-check failure each reach no branch. Add outcome "VOID" per stake (and "VOID after re-run"), each
with its own branch (suggested: re-run at chi = 48 on all three sizes, then if still void report "no reading", licence
nothing). Add a per-point validity rule typed in advance from the fields the instrument already prints (conv0 and conv1
true, overlap < 1e-5, disc1 < 1e-6, last_dE1 < 1e-9): the pilot's chi = 16 line (conv1 = false, overlap 1.25e-4) is the
example of a reading that must be void, and the draft cites M-EXIT-DISCRIMINATOR without a rule.

**B3. The draft contradicts its own commit on the audit tools.** (header, §9; commit cc5e5bb message)
The draft says "No Python was run ... the two audit tools are OWED and have not been run"; the commit message says "both
audit tools pass on it in a scratch extract of origin/main". One is false. Run both on the final text, record the output,
and delete the OWED language at the freeze (the audit refuses a frozen file that still says owed).

## MAJOR

**M1. The licence sentence states a quantity the stakes do not reach.** (§8 branch (a), §1; M-WORD-NAMES-THE-WRONG-QUANTITY)
"the gap excess over 1/sqrt(pi) is, to 1 %, its hidden mass" reads as 1 % of the excess. S1's 1 % is 1 % of M (0.0065
at x = 7), and the excess is 0.0846 there: the bar is 7.7 % of the excess. S2's 1.5 % of 1/sqrt(pi) is 0.0085, which is
10 % of the excess. Say "to about 8 % (S1) and 10 % (S2) of the excess", or restate S1 and S2 on the excess
Delta = M - 1/sqrt(pi). Also name the object: the lowest charge-zero level of an open chain, extrapolated by the box
law, not "the lattice mass gap".

**M2. The sharp stake is available and not taken: the arm difference.** (§6, §10 point 1; M-SORTS-NOT-SEPARATES)
The draft concedes S1 is nearly vacuous (a smooth interpolation of the three spent gate points, 0.64723 by my Lagrange
in 1/sqrt(x), sits inside it; only the retired linear-fit values and a factor-two normalisation error are excluded).
Both arms run at x = 7 already. Stake D(7) = M_inf(mu = 0) - M_inf(mu = -1/4), predicted 0.08457 (first order 0.08415,
second order 0.00043). Box-law bias, chi error and the O(a^2) artefact are shared by the arms and largely cancel; the
x = 49 plants already show this cancellation (0.031763 against 0.031865, 0.3 %). A bar from a stated budget (two loo
errors, two chi errors, the artefact scale, an O(m^3) allowance; order 3 % of D) is about 2.5 times tighter than S1 and
immune to a common bias. This is also the only place the first-order slope e^gamma is tested at x = 7, where the draft
says the second-order term cannot be separated from the first.

**M3. Truncation of the formula is not stated, and the "unverified" coefficient is verifiable.** (§2, §6; M-SOLVED-THEN-PREDICTED, M-TRUNCATION-AS-ERRORBAR)
Checked against the primary source: Dempsey et al. eq. (6) (quoting Adam, their ref. 35) is
M^2 = M_S^2 + 2 e^gamma m M_S cos(theta) + e^(2 gamma) m^2 (A + B cos 2 theta) + O(m^3), A = 1.7277, B = -0.6599.
At theta = 0: M = M_S sqrt(1 + 2u + (A + B) u^2 + ...), u = e^gamma m / M_S, so
M/g = 1/sqrt(pi) + e^gamma m/g + c2 (m/g)^2, c2 = e^(2 gamma) (A + B - 1) / (2 M_S/g) = 0.19061 (the draft's 0.1907 agrees to
the printed digits of A and B, uncertainty about 3e-4). So: the first-order coefficient e^gamma = 1.781072 is right
(from delta M^2 = 2 e^gamma m M_S), the second-order one is right and its source is eq. (6), not the lead's memory. Replace
"UNVERIFIED" by the derivation. What is NOT stated is the third-order term: u = 0.149 at x = 7, and a cubic coefficient of
order one in the u-series moves M by M_S u^3/2 = 9e-4 (0.14 %). That, plus the O(a^2) lattice artefact, is the real
truncation budget of the prediction and it belongs in the bar's derivation. State which series is truncated (M or M^2:
the two differ by 5.6e-5 at x = 7). Retrodiction table: all six formula entries and the 0.2186 / 0.2202 / 0.2214 excess
times sqrt(x) reproduce (e^gamma/8 = 0.2226).

**M4. Open chain: the draft never says the shift was derived for periodic chains.** (§1, §2)
Checked: 2206.05308 derives m_lat = m - e^2 a/8 from the discrete chiral symmetry for PBC, N even; its OBC support is
Sec. IV.E and Fig. 7, N = 10 and 16 only, "a significant improvement" in convergence, no coefficient, and the text itself
says OBC "certainly violate the lattice translation symmetry". 2305.04437 then runs OBC DMRG (N up to 216) with the shift
(its eq. 4, N_f g^2 a/8; N_f = 1 gives 1/8, consistent). The operator identity in `vacuum_gap_identity.rs` is exact for
the engine's open chain (I rechecked the algebra: L_n = S_n + 1/4 + (-1)^n/4, cross term (1/2)(-1)^n S_n sums to
(1/4)[k even] sigma^z_k, giving (1/8)(-1)^k sigma^z_k plus a (1/8) sigma^z term, equal to Q/4 and zero at Q = 0 for even N, so
the Q = 0 sector is needed and stated), but "the hidden term cancels the continuum mass at the open end" rests on the paper's
PBC argument plus the x = 49 plants. Add one paragraph: derived for PBC, shown qualitatively for OBC by the paper, here
tested by the plants and the stakes; an open-chain boundary term of order a would appear in S2.

**M5. The convention is right; write the three lines of its derivation.** (§2; M-NORMALISATION-OPEN)
Checked: H = (g^2 a/2) W, x = 1/(g a)^2 gives hop x, field term sum L^2; (m_lat) sum (-1)^n chi^dagger chi gives
(m_lat/2) sum (-1)^n sigma^z, so mu = 2 m_lat/(g^2 a); m_lat = m - g^2 a/8 gives mu = 2 (m/g) sqrt(x) - 1/4, so m = 0 is
mu = -1/4 and the sign is that of the paper (m_lat = 0 means m = +g^2 a/8, which raises the gap: confirmed by the
plants, M(+1/4) > M(0) > M(-1/4)). M/g = gap_W/(2 sqrt(x)) checked. Put the derivation in §2 so the units stand on a page.

**M6. S2's bar scaling uses the wrong sign and a slip.** (§6 S2, §10 point 2; constant is a price in a regime)
"The artefact scales like 1/x, which predicts about 0.5 % at x = 7 from the x = 0.5 figure": 3.5 % times 0.5/7 is 0.25 %,
not 0.5 %. More importantly the sign changes with x. From the draft's own numbers the unshifted chain sits ABOVE the
formula at x = 0.5 (+1.2 %) and BELOW it at x = 4, 9, 16 (-0.41, -0.18, -0.08 %; times x: 1.63, 1.61, 1.25). So the pilot
at x = 0.5 is a different regime and cannot fix a 1/x amplitude; the 1.5 % bar rests on it. The gate points (spent, on
the carrier, at the right x) say a relative artefact near -1.6 %/x, which predicts M(-1/4) about 0.23 % below 1/sqrt(pi) at
x = 7 and 0.13 % at 12.25. Either keep 1.5 % and say it is a wide, deliberately uninformative bar justified by the rival
sitting 13 % away, or derive a tighter bar from the gate scaling and say that it is. Right now the stated reason ("six
times the gate's worst deviation, for a lighter meson") is not a derivation.

**M7. S3 measures a quantity the draft never predicts, and its bar is assumed.** (§6 S3, §10 point 3; M-BAR-FROM-THE-READ, M-FLOOR-UNSTAKED)
- The denominator w0(mu = 0) is itself the response of the massive model: first order in mass,
  w0 = 2 sqrt(pi) e^gamma (m/g) (from the cos(2 sqrt(pi) phi) term: the response to a background is the ratio of the
  mass term's curvature to the Schwinger-boson mass term). That is 0.298 at x = 7 and 0.113 at x = 49. It is closed-form
  theory, fixed in advance; the draft states it nowhere. The ratio is then, to first order,
  [M(-1/4) - 1/sqrt(pi)] / [M(0) - 1/sqrt(pi)], so S3 as drafted is S2 restated (S2's 1.5 % corresponds to a ratio of 0.10,
  inside S3's 0.15). S3 adds information only if the response and the gap disagree, and the draft should say that is its
  content. As a ratio of two chains it is blind to a failure of the denominator: if w0(mu = 0) is small the ratio is
  arithmetic. Add a guard (denominator inside a band set from theory, e.g. 0.2 to 0.4, else VOID) and stake w0(mu = 0)
  itself against 0.298 with a stated truncation (first order; the lower bound w0 >= 1 - F/omega_1^2 from ANOMALY-1 is
  consistent with it at the gate points, 0.276 to 0.289 against 0.395 at x = 4).
- 0.15 is "assumed" (the block's own margin_reason); the 0.20 to 0.30 cell comes from the abandoned Python instrument's
  x = 0.5 ratio (0.215), which the draft and python_abandoned/README both call NOT evidence. Re-measure it on the Rust
  instrument at x = 0.5 (outside the reserve) or delete the row. A residual-mass estimate from the gap-based artefact above
  predicts a ratio near 0.02 at x = 7, so 0.15 is probably very loose; say what it is derived from.
- Clause (ii)'s floor 0.003 has no stated source, and the finite-size value at N = 54 (centre of a 20-unit box,
  e^(-M L/2) of order 3e-3) is of the same size. State the floor's derivation.
- No chi-check and no sector check on the response runs; S3 plants unrun (B1).

**M8. chi = 32 was chosen on the gate and checked at the wrong size.** (§3, §7; M-IDLE-CALIBRATED-TIMEOUT, M-TRUNCATION-AS-ERRORBAR)
The chi = 48 checks are at the smallest size of each arm (N = 54, 70), where truncation is smallest. The gate itself shows
the chi = 32 to 48 difference growing about tenfold per step in x (2e-8, 1.6e-6, 1.8e-5 at x = 4, 9, 16) and the x = 49
chain at N = 98 differs by 3.3e-4. The box-law intercept carries about 0.85 of the largest-N error. Move the chi = 48 check
to the largest size of each stake (N = 96, 126), and add a chi check to the S3 response runs. The agreement bar (1e-4) and
the void window need a source (a prior stake or plant), not "the gate's worst, times a margin".

**M9. The reserve guard is honour-only once the variable is set.** (`examples/vacuum_gap1.rs`; M-RESERVE-BREACHED)
`VG1_STAKED_RUN=1` lifts the guard for the whole region 1.5 <= x <= 25: any other x, mu, alpha, N becomes readable. The
guard should whitelist exactly the §7 run list (x in {7, 12.25}, the stated mu, alpha = 0, the stated N and chi) and keep
refusing everything else even with the variable set; and the variable should require a plant-verdict file written by the
new `plants` mode (B1), so "only after the plants have fired" is mechanical. The guard is otherwise correct for what it
checks (the banked test is exact on x in {4, 9, 16}, mu = 0, alpha = 0, coulomb = 1, mode gap; `fit` and `formula` run
before it, which is harmless since they take numbers or print theory).

**M10. Branch wording licenses the wrong thing.** (§8; "no outcome in stronger words than it supports")
- (r7): "Licenses: the retrodiction was a fit." The formula has no fitted parameter; a miss refutes the hypothesis, it does
  not turn the retrodiction into a fit. Say "the shift is not the whole excess at x = 7".
- (r12): S2a met and S2b not met is blamed on physics ("an artefact beyond 1.5 % at that coupling"). The artefact
  should be smaller at x = 12.25, and the cost and chi error are larger (N = 126). The first reading is the instrument:
  route this outcome to the chi = 48 re-run on all three sizes before any physics sentence.
- (a): see M1.
Enumeration check: G0 (2) x plants (2) x S1, S2a, S2b, S3 (2 each) = 64 outcomes, covered 32 (e1) + 16 (e2) + 8 (r7) + 4
(r12) + 2 (s) + 1 (m) + 1 (a) = 64, one branch each: the declared space is exactly covered. The gap is the undeclared
outcomes (B2).

**M11. Credit lines and prior art are incomplete.** (§1; M-REDISCOVERY-UNCREDITED, M-SCREEN-SCOPE-UNSTATED)
Present: Dempsey et al. (2206.05308), CJS 1975, Adam. Missing: Dempsey et al. 2305.04437 (the same method on an open chain
with MPS, shift included: so "mass shift plus open-chain MPS" is the standard published method); Angelides, Funcke,
Jansen, Kuhn (2211.12169, 2303.11016: MPS determination of the staggered mass shift, which ANOMALY1_REVIEW already cites);
Banuls et al. (JHEP 2013, MPS mass spectrum of the Schwinger model; the draft's own N >= 20 sqrt(x) rule, M-VOLUME-SCALE,
comes from them); Byrnes, Sriganesh, Bursill, Hamer (2002, DMRG massive Schwinger); Banks, Susskind, Kogut (1976) and Hamer
et al. (strong-coupling series for the gap at finite x). The draft's "Searched: this tree and the review" stands, but
"BLIND lattice numbers at fresh couplings" must read "blind to us": lattice gaps at finite x for the unshifted chain are in
print from the strong-coupling and DMRG literature, and I did not search for those values (that would unblind). The stakes
are therefore a reproduction on this instrument with a new arm (mu = -1/4), and the licence should say so. The genuinely
new object is the pairing of the cancelling chain with the gap at these x on the shifted open chain, which I cannot certify
as unpublished.

## MINOR

- **N1. Fit-form bias is known and unstated.** The box law is 1/N^2, the free chain is exactly 1/(N+1)^2 (the engine's
  `free_gap_exact`). Pure algebra on the closed form at the campaign sizes (free chain, no Schwinger gap computed): bias of
  the three-size 1/N^2 fit is +0.053 % at x = 7 (sizes 54, 76, 96) and +0.049 % at x = 12.25 (70, 98, 126) for M = 0.564;
  +0.036 % and +0.032 % for M = 0.65; at the plants' shorter sizes at x = 49 it is +0.187 % (M = 0.564). It matches the sign
  and about the size of the gate's +0.05 to +0.07 % excess over the banked values (which are themselves a box-law fit of an
  older instrument, so the gate checks agreement of two fits, not truth). It also explains the plants' +0.3 % offset
  (+0.19 % from the fit form at their sizes). State the bias budget in the bars; consider fitting M + c/(N + s)^2 as a
  declared second reading.
- **N2. Plants run at shorter sizes (k = 14, 17, 20) than the stakes (k = 20, 28, 36)**, so P2's second leg (M(-1/4) within 1.5 %
  of 1/sqrt(pi)) carries a 0.19 % fit bias the stakes will not. The differences cancel it, which is why the difference
  stake (M2) is the better use of them. x = 49 tests the sign, the identity and the slope e^gamma, not the artefact at
  x = 7 (the hidden mass there is 2.6 times larger and the artefact is a different term). Say this in §5; do not call it a
  test of the 1.5 % bar.
- **N3. A killed run is in the log and the README says "one at a time".** `plants_sched.log` has a `rc -9, 600 s` entry
  before the mu = +1/4, N = 140 line (146 s on the re-run). Disclose it in `rust_runs/README.md`.
- **N4. Provenance.** The logs print no instrument commit. Print the build's commit and a clean-tree flag on each line
  and run the campaign only from the frozen commit; the pilot x = 49 and a gate block are "[typed]" lines copied by hand.
- **N5. The S3 ratio and the clause (ii) test are computed by hand.** Add a `response-ratio` mode to the example so the
  verdict is an engine line (the Rust-only rule); same for the S1, S2 band tests.
- **N6. The VOID window c/c_box in [0.6, 1.2]** is violated at x = 0.5 and satisfied at every other reading (0.86 to 0.93
  gate, 0.90 plants). State it as a diagnostic, not a physics bound, and give its source.
- **N7. §6 table row "old linear-fit values" is a retired number, not a rival**; keep it only as a bookkeeping row.
- **N8. "no free parameter".** True of the formula; the sizes, chi, bars and sector penalty are chosen inputs (M-ABSENCE-
  CLAIMED-OF-A-STRUCTURE contact). Write "no fitted parameter in the formula".
- **N9. The prereview block's reserve** carves the two staked points out of the reserve with `except`, which is correct for
  the audit but reads oddly; one sentence in §9 saying the staked points are declared campaign points would help.

## What I checked and found right

- m_lat = m - g^2 a/8 and mu = 2 (m/g) sqrt(x): derived, sign and size agree (M5).
- The identity and the Q = 0 requirement (M4); the hidden staggered term is uniform to the right boundary (T_k = [k even]).
- e^gamma m first-order shift and the 0.1906 to 0.1907 second-order coefficient from the paper's A, B (M3).
- S1 arithmetic (0.648763; bars 0.64227, 0.65525), the six retrodiction rows, the three gate fits (M_inf, c, c/c_box, loo
  reproduce to the printed digits), the three chi checks, the S1 quadratic interpolation (0.6472), the N_k lists.
- Bars off table cell edges on paper (distances to the nearest cell exceed each stake's stated margin).
- Branch enumeration (M10): exactly one branch per declared outcome.
- Blinding: I found no number in the draft that can only have come from a point in the reserve. The S1 "unstaked
  expectation" and the interpolation row come from the three spent gate points, as stated; the formula values at x = 7 and
  12.25 are closed-form theory, which the reserve block declares as known. The one number that does not meet its own rules is
  the S3 cell 0.20 to 0.30 (from the abandoned Python instrument).
- Rust-only: the instrument and `fit`, `formula`, `freefit` are Rust; nothing in the draft is derived from `python_abandoned/`
  except that S3 cell; the audit tools are Python house tools (B3).
- The seven misfits of 2026-11-29: the draft is exposed to M-WORD-NAMES-THE-WRONG-QUANTITY (M1) and, mildly, to
  M-INSTRUMENT-NOT-THE-STATEMENT (an open-chain box extrapolation named as "the lattice gap"), M-ABSENCE-CLAIMED (N8) and
  M-NORMALISATION-OPEN (M5, resolved by derivation). Not exposed: M-OPTIMUM-AS-VALUE, M-SOLVED-THEN-PREDICTED (the formula
  is not solved from the gate; keep the "unstaked" expectation unstaked), M-REVIEW-AFTER-THE-MERGE (this review precedes the
  freeze; commit it before the freeze commit). Older ids exposed: M-PLANT-OBS (B1), M-PLANT-SECTOR (stated and met for
  P1, P2; not for P4), M-BAR-FROM-THE-READ (M6, M7, M8; P2's tolerance typed after seeing readings, disclosed),
  M-FLOOR-UNSTAKED (M7), M-EXIT-DISCRIMINATOR (B2), M-TRUNCATION-AS-ERRORBAR (M3, M8), M-STALE-INSTRUMENT (N4).

## Verdict

FREEZE AFTER: B1 (fill or remove §5's token; engine `plants` mode and committed plant lines; P3 re-specified and its silent
case branched; P2b/P2c/P4 defined or dropped; S3 plants run or S3 deferred), B2 (VOID outcome and validity rule), B3 (run the
audit tools, reconcile the text), M1 (licence in units of the excess), M2 (stake the arm difference, or say why not), M3 (state
the O(m^3) and artefact budget and the series truncated; replace "UNVERIFIED" with the eq. (6) derivation), M4 (PBC derivation,
OBC evidence), M6 (bar source), M7 (S3 prediction, guard, bar and floor sources, drop the python_abandoned cell), M8 (chi check
at the largest size), M9 (whitelisting guard), M10 (branch wording), M11 (credits), and the reviewed text committed before the freeze.
