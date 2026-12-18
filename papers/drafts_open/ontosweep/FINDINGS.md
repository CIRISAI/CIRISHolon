# CIRISOntology sweep: what the legacy record holds for the comparison table's non-derived rows

Swept 2026-12-07, read-only. Legacy repo /home/emoore/CIRISOntology (HEAD 395a7ec, 2026-09-05;
the untracked `scratchpad/lockdown/` campaign is dated 2026-11-15/16 and is included).
CIRISHolon read at origin/main f37a8e26 via `git show`. Paths below are relative to
/home/emoore/CIRISOntology unless prefixed `Holon:`. Arithmetic check: `arith.js` beside this file.

## Summary in one paragraph

The legacy record holds no derivation of any amount in rows 1-8. Its cosmology is a set of wagers
about kind and shape: dark matter as the "medium/capacity" of a ledger; dark energy as that
ledger's "balance", in two rival readings to be decided by DESI DR3. Every attempt it made to price
a magnitude failed and is recorded as a fired kill. Its quantitative physics results are elsewhere:
the Jarlskog ceiling (proved), the flavour-bridge formula (proved, model only), the two-books flavour
reading (measured), and a baryon-asymmetry steelman (late 2026) that gets within 15 % of eta but is
graded a residual, not support. None of N, 3/N^2, (n/N)^2, Omega_m, 5.36, a 5 GeV mass, neutrino
masses, couplings, the Higgs mass, theta_QCD or the primordial spectrum is derived there. The
research lead's statement that the legacy campaigns "already hold a complete understanding of dark
energy and dark matter" is not supported by the record if "understanding" includes amounts. What it
does hold is a reading of what each one is, plus kills.

The root files `sky_stage2_NGC.log` and `rent_scaling_q1_subset_ceiling.log` each contain one line,
`.../qenv/bin/python: not found`. They are failed launches with no data. The real sky campaign is in
`scratchpad/SKY_*` and `EBOSS_*`. It measures whole-only order-3 structure in BOSS galaxy density
(`wild-share`) and takes `Omega_m = 0.31` as a fiducial input (`scratchpad/SKY_REALDATA_STAGE1.md:16`).
It says nothing about the dark-matter amount. The rent-scaling campaign is about designed substrates
(`scratchpad/RENT_SCALING_SUBSET_RESULTS.md:12-14`: "designed substrates, a price and an algebra, not
a discovery about nature").

---

## 1. DARK MATTER (priority)

**(a) Legacy claim.** What dark matter is, in four forms:
- `dark-medium` (`CIRISOntology/Stance.lean:2923-2960`): "Dark matter is the paper the books are
  written on." It is real, thins as space grows, passes through itself, and does nothing but
  gravitate. Kill (2948): any confirmed non-gravitational action, or a pre-registered comparison
  that a dynamical-DM reading wins.
- `precedent-is-bits` (`Stance.lean:2495-2591`): dark matter is "the capacity", luminous matter
  "the writer", dark energy "the record".
- `dm-foliation` (`Stance.lean:2962-3004`): dark matter marks the cosmic rest frame that the
  grand-total dark-energy reading needs. Tied to the extensive branch.
- `dark-matter-first` (`Stance.lean:2879-2921`): structure order, dark clumps before luminous.
  Status `.measured`, but explicitly standard cosmology (the CMB third peak), not the programme's
  own result.
- Formal side: `CIRISOntology/Core/DMVacuum.lean:1-29`. This is the "DM-as-vacuum" test. The C5
  graph state passes the finite "locally maximal entanglement" condition, but fails a naive area
  law (2 vs 4 cut edges at equal entropy) and selects no boost direction. In its own words: "not a
  kill of DM-as-vacuum ... a kill of the cheapest bridge from the currently mechanized C5
  whole-state to horizon area and temperature."
- Taxonomy pins (wager-class, "Nothing touches the page"): DM <-> Circumstances, by blind 5-for-5
  match (`scratchpad/COSMOLOGY_PINNING.md:41-47, 65`). Later DM <-> Premises / "the Given", with
  the axion misalignment relic as its "concrete face", graded "a RECOGNITION joining existing
  wagers, not a new claim: no stance change" (`scratchpad/SM_LADDER_NOTE.md:105-126, 196-199`).
  Axiogenesis (Co-Harigaya 2020) is credited as the published phase->DM+matter join (:137-143).
- A conjecture "for the record and not for the stance": DM as the register of the running
  dark-energy total (`scratchpad/preferred-frame-results.md:159-168`; marked untested).

The legacy record nowhere reads dark matter as a non-particle in the sense of a modified-gravity
replacement. Verlinde (DM as the medium's elastic memory, assignments swapped) and QMM ("information
wells" as effective dust) are credited as prior art, not adopted (`scratchpad/PRIOR_ART_SWEEP.md:14-25, 44`).

**(b) Status, newest words.** `dark-medium`: `.wager`, "the WEAKER half of the dark pair — an
interpretation, not a detection. It borrows all its support from the balance bet"
(`Stance.lean:2955-2957`). `dm-foliation`: `.wager`. `precedent-is-bits`: `.wager`, with two fired
kills on its cosmological leg (see row 2). DMVacuum: cheapest bridge killed, wager standing.
`CLAUDE.md:65` and `README.md:100` agree ("dark matter the medium (marked weaker, own kill)").
There are no CORRECTION blocks on these keys. `STANCE_UPDATE_PROPOSAL.md` and `DEFECTS_REGISTRY.md`
do not touch cosmology. `GATES.md:366`: "Cosmological fits (the dark-energy ledger) — no gate of any
reach in the record."

**AMOUNT: not derived, not attempted.** No file in the repo derives or stakes Omega_dm, Omega_m, the
ratio 5.36, a ~5 GeV asymmetric-DM mass, rotation curves, halo profiles or lensing amplitudes. I
grepped every .md/.lean/.rs/.py/.txt/.json for `5.36`, `Omega_c/dm/b`, `dark-to-baryon`, `ADM`,
`asymmetric dark`, `rotation curve`, `halo`, `SPARC`. The only Omega_m values are fiducial inputs:
0.31 in the sky pipeline, and `Omega_b = 0.0493`, `Omega_Lambda = 0.6847` from Planck in
`scratchpad/FLOW_PRICING_PREREG.md:264-266`. Rotation curves and lensing appear only as the history
of how DM was found (`SM_LADDER_NOTE.md:180-185`).

**(c) Inputs.** None: there is no number to derive.

**(d) Against CIRISHolon.** Holon uses 5.36 as an input (`Holon: conformance/omega/DERIVE_N_NOTE.md:139-142`:
"Asymmetric dark matter (the project's reading ... `5.36 × 0.938 = 5.03 GeV`) ... it stays an
input"). Its comparison table (`Holon: STEELMAN.md` "counted fairly") lists dark matter as
"candidate (inherited); relic density owed". `Holon: TIERS.md` §4 imports the legacy wager as
"Precedent carried as classical bits plays the dark-matter ROLE". That differs slightly from the
legacy wording, where dark matter is the *capacity* for the bits and the precedent is the bits. The
two records do not conflict on any number, because the legacy record has none. One internal fork
exists inside Holon and should be resolved before staking. STANCE.md item 6 reads dark matter as
asymmetric at ~5 GeV. The smooth-GUT column's inherited candidate is the lightest superpartner
(SPECTRUM1: bino or stau lightest; relic density "Not yet computed", `Holon: CAMPAIGNS.md:184`).
These are two different dark-matter objects.

**(e) Gap.** The legacy record gives nothing to import. The smallest runs that would make the row
derived:
- If the candidate is the LSP: compute Omega h^2 for SPECTRUM1's 3,851 survivors against 0.120,
  staked before the run (campaign 87 already lists it as not computed).
- If the candidate is ADM: derive within the frame both (i) why the dark sector shares the baryon
  number excess with transfer factor ~1, and (ii) a dark state whose reversal rate is 5.36 x the
  proton's, i.e. ~4.12e-19 per frame (5.03 GeV). Without both, 5.36 stays an input.

Either way the first step is choosing one candidate. A legacy-consistent third option is "dark
matter is the medium, not a species". It would need a frame quantity that comes out at 5.36 x
baryons. No such quantity exists in either record.

---

## 2. DARK ENERGY

**(a) Legacy claim.** Dark energy is the ledger's "balance of coordination" (`Stance.lean:2593-2742`),
in two rival readings:
- *Intensive* (per unit): can only shrink, so it is never phantom and never clumps.
- *Extensive* (grand total): grows, then crests, so it crossed the phantom line at
  z_c = 0.59 ± 0.03 (`Stance.lean:2685, 2728`).

Companion wagers: `s8-fingerprint` (2744), `void-excess` (2793), and `no-early-dark-energy` (2836),
the last stating that the balance cannot exist before structure. The magnitude was attempted twice
and failed both times:
- **K4**: self-consistent Landauer pricing of star-written bits is "three to five orders of
  magnitude too small" (`Stance.lean:2556-2565`; `SM_LADDER_NOTE.md:140`).
- **K6**: the flow/maintenance reformulation fails on four legs, including a parameter-free
  waste-heat kill, 6.5x all matter per Hubble time and 8.8 dex over FIRAS
  (`scratchpad/FLOW_PRICING_RESULTS.md:13-38`; `Stance.lean:2566-2577`).

The preferred-frame study finds z_c = 0.59 "is not derivable from the frame": it moves 0.66 in z per
decade of a free unit mass (`scratchpad/preferred-frame-results.md:15-17`). The pin
DE <-> Record "DIED under rename" (`COSMOLOGY_PINNING.md:10`; `GATES.md:509`, "withdrawn").
`OMEGA_SIGNIFICANCE.md` is about Omega the object-tuple (objecthood/emergence). It is not
Omega_Lambda and contains no cosmology.

**(b) Status.** Every key is `.wager`. Intensive is "currently DISFAVORED by data", ~2.5-3 sigma
outside DR2 95 %. Extensive is "currently FAVORED", ~1.4 sigma, but "theorem-blocked for any
ordinary local fluid", and its convention is "branded post-hoc in our own record". The cosmological
leg of `precedent-is-bits` has two fired kills (K4, K6). The mathematics proved is only the
can-only-shrink monotonicity (Core.Intensive, Core.Entropy).

**(c) Inputs.** The DESI DR2 w0-wa posteriors, and the star-formation history for the growth law.
The magnitude never came out.

**(d) Against CIRISHolon.** Lambda x cell area = 3/N^2, N, (n/N)^2 = 0.685, pi N^2 and tanh(3t/2N)
appear nowhere in the legacy record (grep for `3/N`, `1e-122`, `0.685`, `Omega_Lambda`, `10^61`
returned nothing relevant). Holon's two-portion arithmetic (`Holon: TIERS.md` §4) agrees with legacy
K4 in direction: the Landauer-priced Record is 10^-4.0 to 10^-11.8 of the dark-energy density.
Holon re-reads that as a small organised portion, where legacy reads the same number as a fired
kill. Holon says the legacy stance change "is its owner's to make and is owed"
(`Holon: TIERS.md:207-209`).

**(e) Gap.** The legacy record does not fix N or "now" without H0. Holon's own note
(`Holon: DERIVE_N_NOTE.md:1-40`) states the same fact: N follows from flatness plus matter plus one
clock reading (H0 or T_Lambda). The two H0-free chains are order-of-magnitude only: seesaw,
3 choices; Dicke, coefficient 2.54 not derived. The smallest step is to derive one dimensionless
"now" condition, i.e. the coefficient 2.54 or the 3t0/2N = 1.180 epoch, from the walk. N would then
follow without H0. The dark-matter ratio feeds this chain too, so row 1 is upstream of row 2.

---

## 3. MATTER OVER ANTIMATTER (size of eta)

**(a) Legacy claim.**
- `scratchpad/lockdown/t5_baryo/RESULTS.md:11-27`: "**The framework does not solve the
  matter/antimatter asymmetry and adds nothing to its size.**" Reading does not write. The reader
  rule renames Blanchet-Di Bari-Raffelt's Zeno crossover in flavoured leptogenesis. Arms A2/A2s
  PASS; A3 and A4 (monotone) KILLED. Section 111-120: reaching 6.1e-10 needs eps1 ≈ 2e-6 and
  M1 ≳ 2e10 GeV, from seesaw CP phases the framework "supplies neither" of.
- Steelman `t6_steelman/RESULTS.md:7-12, 27-35`: eta = cpShare(J_CKM)/ln2, the whole-only share of
  the quark table counted in bits. At PDG J = 3.12e-5 this gives **7.022e-10**, against
  6.12e-10, ratio 1.147 (checked in arith.js). Inverting gives J = 2.913e-5, a **1.72 sigma**
  tension, "live, not fired". Counted in nats it gives 2.90 sigma. The match "does not survive
  look-elsewhere: P = 0.10–0.40 ... a residual, not support". The lock-in-produces-the-square arm
  FIRED (M2b dead); the square is carried as wager W1.
- `t7_selection/RESULTS.md:7-25`: the literal decoherence-makes-definite move is DEAD. The
  reformulation "reader admits ∝ J², closure selects" passes every toy arm. But "The coefficient c
  is NOT derived": one reading (n = 1) gives J = 2.474e-5, 5.37 sigma, dead. The bits value needs
  n = 0.721, "Nothing selects that."

**(b) Status.** Killed as a source (t5). The J-share number is a residual with an underived
coefficient (t6/t7). There is no Stance.lean key for eta. The `cp-cap` claim (`Stance.lean:812`) is
proved but bounds only trigonometry: "never a mass".

**(c) Inputs.** J_CKM (PDG 2025), eta_CMB = 6.12e-10, and the |V_cb| choice: exclusive gives
J = 2.82e-5, inclusive 3.18e-5 (t6:33).

**(d) Against CIRISHolon.** Holon STANCE item 6 says "The framework adds no size to the asymmetry",
which agrees with t5. Holon's table entry is "mechanism with no CP phase; size conditional". The
legacy steelman ties the size to the CP phase J, which runs the other way. The t6/t7 number appears
nowhere in Holon's record (no hit for cpShare, 7.02e-10 or 2.913e-5).

**(e) Gap.** Neither record derives 6.1e-10. To turn the legacy residual into a staked prediction:
derive the selection count n (equivalently c = 1/ln2, "one read is one bit") on the frame walk,
then let the |V_cb| measurement decide (it needs 40.4e-3). On Holon's side, eta is still an input
to the walk that fixes T*.

---

## 4. NEUTRINO MASS VALUES AND GAP RATIO

**(a)** There are no values in the legacy record. `neutrino-anarchy` (`Stance.lean:3006-3052`, `.wager`)
claims only the *shape*: PMNS is Haar-typical, so delta_CP is generic, decided by DUNE/HK. It says
outright "NOT about the neutrino mass VALUE (a size our meter cannot read)". `flavor-two-books`
(`Stance.lean:1926-1975`, `.measured`): CKM is past the 99.9th percentile of random tables and PMNS
sits at ~40th; the reading is "a different mechanism (seesaw/Majorana)". `phase-at-ceiling`
(`Stance.lean:860-941`, `.wager`, LIVE): the newest ledger
(`scratchpad/TRANSITION_MAP/PHYSICS_PREDICTION_LEDGER.md:13`) lists it as "CANDIDATE (live
discriminating wager)". The kill is "lepton phase converging low". `CLAUDE.md:66` "killed by"
names the kill condition, not a fired kill.
**(b)** Not addressed. **(c)** None. **(d)** Holon's lightest mass of 2.24 meV, sum of 61.36 meV
and gap ratio of 33.361 have no legacy counterpart. Legacy's "PMNS anarchic" reading also has no
Holon counterpart. They don't conflict. **(e)** Nothing to import. The gap is entirely Holon's
(campaign 118).

## 5. GAUGE COUPLINGS (unified coupling, unification scale)

**(a)** Not derived. `law-as-habit` (`Stance.lean:2383-2386`) calls the three force strengths
"PROTECTED, paying their own rent", which is 't Hooft naturalness, not a value.
`scratchpad/DRIFT_AUDIT_RESULTS.md:38-61` classifies alpha as exactly marginal and gives drift bounds.
`scratchpad/crystal/LEPTON_LADDER.md` shows only 1+1D Schwinger work.
**(b)** Not addressed (only classified). **(c)** None. **(d)** Holon's M_U = 1.044e16 GeV and
sin^2 theta_W = 3/8 (a HIT) have no legacy counterpart. **(e)** Nothing to import.

## 6. OTHER FERMION MASSES, QUARK MIXING, HIGGS MASS

**(a)** Masses: not derived. Fermion masses are "protected" (`Stance.lean:2384`). The Higgs mass is
one of "exactly two" UNPROTECTED dials, the "unpaid bills" (2386-2390). Its metastability is cited
as "published physics" (2408-2410), and the "near-critical" reading is credited to Giudice.
Quark mixing: read for shape only. CKM is a >3.5 sigma "one-book" outlier (`.measured`). J/J_max is
0.913 ± 0.025, i.e. 91.5 % of ceiling, which the stance itself calls a retrodiction. The cp-cap
inequality is proved. PHYSICS_PREDICTION_LEDGER R2 (`:12`): "REG has NO hierarchy-generating
mechanism"; depth-weighting is named as an untested enhancement.
**(b)** Not derived; wagers and readings only. **(c)** None for masses. **(d)** No conflict with
Holon's input entry. **(e)** Nothing to import.

## 7. STRONG CP (theta_QCD)

**(a)** A CORRECTION, newest: theta passes 't Hooft's test, so it is protected. Its smallness is
"a puzzle about why so small a value was dealt, not about how it is maintained". The axion is named
as the proposed explanation (`Stance.lean:2392-2402`; `DRIFT_AUDIT_RESULTS.md:20-21, 91-94`).
`SM_LADDER_NOTE.md:111-117` says outright that its computations concern delta, not theta.
**(b)** Not addressed beyond classification. **(c)** None. **(d)** It agrees with Holon's "not
addressed". **(e)** Nothing to import.

## 8. EARLY UNIVERSE AND ITS RIPPLES

**(a)** Nothing on inflation, A_s, n_s, flatness or the horizon problem. The only early-universe
claim is `no-early-dark-energy` (`Stance.lean:2836-2877`, `.wager`, "currently CONSISTENT with
data"). The sky pilot takes `n_s = 0.96` as a fiducial input (`SKY_PILOT_RESULTS.md:258`).
**(b)** Not addressed. **(c)** None. **(d)** It agrees with Holon's "open". **(e)** Nothing to
import.

---

## What the legacy record does give Holon's table

- Kills and bounds it should cite rather than re-derive: K4 (Landauer pricing, 3-5 dex short) and
  K6 (the flow reformulation, FIRAS 8.8 dex). Holon §4 already reuses these numbers as the
  organised portion's cap.
- The extensive branch's z_c = 0.59 window "is not derivable from the frame".
- t5's "adds nothing to the size" of eta.
- One live residual: eta ≈ cpShare(J)/ln2 = 7.02e-10 at PDG J, with coefficient c underived.
  It is the only number in the legacy record that touches any of rows 1-8.
- One standing debt Holon names: the legacy `Stance.lean` dark-balance keys predate the two-portion
  reading, and updating them is the legacy owner's change.
