# NU_GAPS1_REVIEW: adversarial review of NU_GAPS1_STAKE.md (2026-12-06)

VERDICT: freeze after these fixes. The arithmetic is right and the stake is honest about its
order of discovery. Three things must change first: R2's band is untraceable and weakens R2 to
no test; the 3-sigma hit branch is nearly free at today's precision; R3 is not a prediction as
written. Two further wording fixes (convention, the period-4 continuum) are required.

## Item 1. Arithmetic: PASS (all numbers reproduce), with one sourcing gap
Scripts: scratchpad/nu/review/a.py, b.py, c.py. m1 = 2.2404 meV.
- m2 = sqrt(m1^2 + 7.537e-5) = 8.9660 meV; m2/m1 = 4.00197; the error 0.047 reproduces for a +-1.9e-6
  eV^2 error on the small gap. Square-root ratios 2.00049 and 4.73168. PASS.
- 3 + sqrt3 = 4.732051; (3+sqrt3)^2 = 12 + 6 sqrt3 = 22.39230; 1/g = 2.36603 = (3+sqrt3)/2. PASS.
- R1 = (22.39230^2 - 1)/15 = 33.36102. Measured 2.511e-3 / 7.537e-5 = 33.3156. PASS.
- Gaps: 15 m1^2 = 7.52909e-5; 500.4153 m1^2 = 2.51178e-3 eV^2. PASS.
- Masses 2.2404, 8.9616, 50.1677 meV; sum 61.3697 meV (stake says 61.370). PASS.
- R3: 4/(1+1/sqrt3)^2 = 1.60770; times m1 = 3.6019 meV. PASS.
- 468-form scan: the stake does not define the family, so 468 cannot be reproduced exactly. Plausible
  families a + b sqrt(c) (a, b small integers, c in {2,3,5,6,7,...}) of 285 to 390 forms give exactly
  one hit within 0.012 of 4.7317, namely 3 + sqrt3, with chance expectation 0.29 to 0.43. So "about
  0.3" is right in order of magnitude. Sizes of exactly 468 are produced by e.g. a in -6..6, b in
  1..4, nine c values, so the family is not unique.
  FIX 1a: add the family definition after "468 small forms": "(a, b, c integers with |a| <= 6, b in
  1..4, c in <the nine values used>; the list is in <file>)", or say "the family was not recorded; a
  reconstruction of 285 to 390 forms gives the same single hit and a chance expectation of 0.3 to 0.4".
  Do not claim 468 unless the list exists.
- Band "1.63 to 2.81 meV" (R2): NOT in FRAME_JOIN1_STAKE.md or _RESULTS.md. The results give 2.2404
  (identity), 1.61 (walk-implied, ratio 1.929), and 0.80 to 4.45 for the reader's range, which would
  give m1 = 2.50 down to 1.06 meV. Source unknown. FIX 1b: cite where the band comes from or delete
  it (see Item 3 on what it does to R2).

## Item 2. Circularity: m1 is independent of the measured gaps. R2 is not circular, R1 is untouched
FRAME_JOIN1: the primary lightest mass 2.2404 meV = rho_Lambda^(1/4) from N_meas through the engine
function, "no walk input", "an identity of the function". The washout K = m~/m* = 2.864 uses m~ = m1
(primary). Neither K nor the joining constant carries a gap. Gaps enter FRAME_JOIN1 in only two places:
the sum 61.36 meV (m2, m3 from NuFIT 6.0 values 7.49e-5, 2.513e-3), and the secondary rows m~ = m2
(K = 11.43). Neither feeds m1 or the primary result. So R2's 15 m1^2 versus 7.537e-5 (0.1 %) is a real
number-from-outside versus measured.
Residual points that must be written in the stake:
- The walk's own value is 1.61 meV, not 2.2404. R2 uses the identity value. With 1.61 meV R2 gives
  3.9e-5 eV^2 (48 % low) and fails today. State: "R2 uses the engine's identity value 2.2404 meV, not
  the 1.61 meV the walk implied in J1 (ratio 1.929); if the frame's m1 is read as 1.61, R2 is already
  dead." This choice is a degree of freedom and must be named.
- rho_Lambda^(1/4) ~ 2.2 meV close to sqrt(Dm^2_atm) was a known coincidence before FRAME_JOIN1.
  FIX 2a: add "the identification m_light = rho_Lambda^(1/4) was made at commit 98cae98
  (FRAME_JOIN1_STAKE) before the rule; whether it was made with the atmospheric scale in view is in the
  research lead's record." (Do not assert independence beyond the record.)
- R1 and R2 are not independent tests: R2's small gap is the 1:4 fit. R1 depends only on the third
  ratio (22.392) and on the 1:4 ratio. State this.

## Item 3. The rule's freedom, and whether R1 is a meaningful future test
Count of post-data choices: (i) the form g^-p, p in {1/2, 1, 2, 3} (4); (ii) g = 1 - v versus 1 + v
(2); (iii) which of 5 candidate speed components (1/sqrt3, sqrt(2/3), 1/sqrt6, 1/2, 1/sqrt2 in a
crude enumeration) (about 2 realistic: the component 3^-1/2 versus the speed (2/3)^1/2); (iv) which
three of the four nonzero g values (4); (v) read direction per kind (the stake takes AGAINST for the
light-speed patterns and WITH for the 3-or-6 patterns; the opposite assignment gives the other g).
My enumeration (c.py: 5 velocities x 2 sign conventions x 5 exponents x 4 triples x 2 mass
directions = 400 variants) gives 17 that land the second mass within 1 sigma of 4.002 and exactly 1
that also lands the third within 1 sigma: the stake's rule. Chance expectation of a joint hit in
the family: about 17 x (0.5 % window / spread of ratios ~20 to 40 %) = 0.2 to 0.5. So effective
look-elsewhere factor about 100 to 400 rules and about 3 to 5 independent matches' worth of tuning;
the match to the existing data carries no weight, which the stake already says. Agree.
Is R1 still a test? Yes, as a kill test: a sharp number, 33.361, not yet measured to that precision;
any value outside it at 3 sigma kills it, and the rule has no free parameter left to move it.
But as a HIT it is weak at today's precision. With the true value distributed as today's posterior
(33.32 +- 0.90) and a false rule, the chance that a new measurement lands within 3 sigma of 33.361:

| new sigma (relative) | 3 sigma half-width | hit probability if the rule is false |
|---|---|---|
| 2.7 % (today) | 2.70 | 0.97 |
| 1.5 % | 1.50 | 0.86 |
| 1.0 % | 1.00 | 0.70 |
| 0.5 % | 0.50 | 0.42 |
| 0.3 % | 0.30 | 0.26 |
| 0.2 % | 0.20 | 0.18 |

FIX 3a (required): the hit branch as written, "smaller than 2.7 %", lets a 2.6 % result "hit" at 97 %
chance-probability. Replace "H" with graded wording: K as is; H only if the stated relative
uncertainty is at most 0.5 % (chance-hit probability at most 0.42 under the null above), and
otherwise the branch "C (consistent, uninformative)": inside 3 sigma with a looser result; no
standing. State the table above in the stake.
FIX 3b: add the period-4 continuum (see Item 7).

## Item 4. Physics and conventions
R1 is a ratio of two squared-mass differences; the basis does not matter, but the convention must be
named. In the rule, with m1 < m2 < m3 (normal ordering): small gap = m2^2 - m1^2 = 15 m1^2 = Dm^2_21;
larger gap = m3^2 - m1^2 = (22.3923^2 - 1) m1^2 = Dm^2_31 (NuFIT's Dm^2_3l with l = 1 in normal
ordering). The ratio with Dm^2_32 = m3^2 - m2^2 is 32.3610 (not 33.3610), and the gap an experiment
quotes may be Dm^2_ee (reactor) or Dm^2_mu-mu (accelerator), neither equal to Dm^2_31.
FIX 4: replace "the ratio of the larger gap to the smaller" by: "R1 = Dm^2_31 / Dm^2_21 = (m3^2 - m1^2) /
(m2^2 - m1^2) in normal ordering with m1 < m2 < m3 (the NuFIT convention Dm^2_3l, l = 1; measured
today 2.511e-3 / 7.537e-5 = 33.32 +- 0.90, NuFIT 6.1). The predicted Dm^2_32 / Dm^2_21 is 32.3610.
A result quoted as Dm^2_ee or Dm^2_mu-mu is converted by the quoting collaboration's own published
relation before it counts; if no conversion is published, it does not count." Also "normal ordering"
is a prediction: if inverted ordering is established (it implies Dm^2_3l is negative in the NuFIT
convention) the rule as stated is killed independent of R1 (K-order). Say so.
Also R1 has an exact property worth saying: it needs no m1.

## Item 5. The bar
Not fully derived or unambiguous.
- "3 sigma" is a convention; the stake gives no reason. FIX 5a: say "3 sigma is the convention here, with
  the chance-hit table of Item 3 stated beside it".
- Asymmetric or non-Gaussian errors: NuFIT quotes asymmetric 1 sigma. FIX 5b: "sigma is the side of
  the quoted interval facing the prediction, as 1 sigma, scaled by 3; if the result gives a profile
  likelihood, the 3 sigma interval is the Delta chi^2 = 9 interval of that profile".
- Correlation: the stake says quadrature if none stated; the two gaps are fitted from different data
  (solar+reactor versus atmospheric+accelerator+reactor) so small correlation; fine, but "no correlation
  stated" must also include "none published in the paper's supplement".
- "Published": undefined. FIX 5c: "published = posted on arXiv or released by the collaboration with a
  stated dated version, on or after the freeze date; the version posted first counts; later revisions
  do not reopen it".
- Two results at once: undefined. FIX 5d: "the reference result is the global fit that gives the
  smaller relative uncertainty on the ratio; if two results of the same posting date are within 10 %
  of each other's relative uncertainty, both are reported and the branch fires on the one that is
  farther from 33.361 (K can come from either; H needs both)". The statement that K may be fired by a
  single outlier collaboration should be avoided: use "K needs the reference result".
- The branch set: H, K, N cover all outcomes; with C added (Item 3) still exactly one fires.
- R2 bar is untestable. The m1 band 1.63 to 2.81 meV gives a small gap 3.99e-5 to 1.184e-4 eV^2
  (factor 3) and a large gap 1.33e-3 to 3.95e-3: every present measurement is inside. "Carried into
  the bar" turns R2 into no test. FIX 5e (required): either drop the band and test R2 at the identity
  value 2.2404 meV (small gap 7.529e-5, large gap 2.5118e-3 eV^2; today +0.1 % and +0.03 % off the
  measured values), the band entering only as the stated uncertainty of m1 from N_meas; or state
  plainly "R2 is only killed by a gap outside the band, which no present result is". Recommend the
  first.

## Item 6. R3
As written, "either a fourth light neutral state exists there, or a selection rule is missing" is a
disjunction that cannot fail, and the stake "does not choose", so it is an open point, not a
prediction. It does have ways to fail that the stake omits:
- Mass sum: 61.370 + 3.602 = 64.972 meV, above the DESI DR2 + CMB LambdaCDM bound 64.2 meV that J2 cites
  (FRAME_JOIN1_RESULTS). If the fourth state counts in the sum, the frame fails its own J2.
- A thermalised light state adds Delta N_eff of order 1, against the Planck value N_eff = 2.99 +- 0.17
  (about 5 sigma excluded). A state of 3.60 meV that mixes with the active ones also creates a mass-
  squared difference of about 1.3e-5 - 5.0e-6 = 7.9e-6 eV^2 to m1, in the solar/reactor range.
- Symmetry: the pattern with the opposite sign of the 3^-1/2 component exists in the census (components
  are +-3^-1/2), so the fourth state is forced by the rule, not optional; the rule's own table drops it
  by choice.
Honest wording (replace the R3 bullet): "R3 (the rule fails here unless a selection rule is added). The
rule as written assigns a state with mass 1.6077 m1 = 3.602 meV. If it is a light state that
thermalises or mixes with the active neutrinos, it conflicts with the cosmological sum bound used in
J2 (64.972 > 64.2 meV) and with N_eff. So the rule as written is in tension with data unless the
state is decoupled and unmixed (sterile and never produced), or a selection rule removes it. No
selection rule is given or claimed; until one is staked, R3 is an unmet requirement of the rule and no
part of the standing R1 or R2 would earn is carried to it. A later selection rule is a new stake."
This is stronger and honest; K-R3: the sum bound or N_eff, if it applies to a state the stake itself
says exists, is a documented failure rather than an open point.

## Item 7. Ways the stake can be read as stronger than it is
1. Three kinds is a simplification. Period-4 patterns have 37 distinct speeds at L = 32, from 0 to 1;
   with a read at light speed each gives its own g = 1 - v and so its own mass 1/g^2: a continuum of
   masses. The rule keeps only the endpoint v = 0 (rest) and ignores the other 36. Also the long-return
   patterns that move on an axis other than the read's line have v = 0 along the read (g = 1, a rest-
   mass copy), and 3-or-6 patterns with component 0 along the read do too. FIX 7a: add under "What it
   does not claim": "the rule does not say why the 36 intermediate period-4 speeds, the perpendicular
   long returns and the zero components of the 3-or-6 patterns do not each carry a mass; the three
   states are chosen, not selected by the rule."
2. "Paper 2 proves the three speeds": it proves that speeds are 1 along an axis, 0 at the rest modes,
   (2/3)^1/2 with components 0, +-3^-1/2 for periods 3 and 6, and that period-4 modes have speeds
   |c_a c_b|. "Move in exactly three ways" is wrong: period 4 is not only at rest. FIX 7b: replace
   "the patterns that return move in exactly three ways" by "the patterns that return have speed 1 along
   an axis (periods 8, 16, 32), (2/3)^1/2 with components 0 and +-3^-1/2 (periods 3, 6), or, at period
   4, speeds from 0 to 1 including exactly 0 at the 368 rest modes".
3. "Nothing here earns anything from the gaps already measured": keep. Add that the hit on 4.002 +-
   0.047 (integer 4 within 1 sigma) and on 4.7317 +- 0.012 are two fits and the stake counts both as
   zero. Also that the identification m1 = rho_Lambda^(1/4) predates (to be confirmed by the record).
4. The sentence "the rule is dead and goes to the record" for K: fine. But H gives only "the rule
   survives a test at the stated precision", not "confirmed". State in the stake that no branch
   confirms the rule; H earns the table's chance-hit probability, no more.
5. "R2 ... with the frame's m1" repeats the J1 band question: see Item 5. Add the caveat that J1 itself
   (ratio 1.929) sits at the edge of its band, so m1 has a 25 percent spread from the walk alone.

## Off-point values my checks used
m1 = 2.2404 meV (stake's), d21 = 7.537e-5, d31 = 2.511e-3 eV^2 (stake's), sigma(d21) = 1.9e-6 for the
0.047 check, ratio sigma 0.90 (stake's), future relative sigma values 2.7, 1.5, 1.0, 0.5, 0.3, 0.2 %,
null model: true ratio ~ N(33.316, 0.90), measurement noise sigma_new. Scan families: the five
plausible forms above (not the campaign's). Variant enumeration: velocities {1/sqrt3, sqrt(2/3),
1/sqrt6, 1/sqrt2, 1/2}, exponent {0.5, 1, 1.5, 2, 3}, triples of {2, 1, 1-v, 1+v}.
None of these is the campaign's parameter point (there is no campaign instrument; the stake has none).
