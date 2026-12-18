# MOVING-READ-1 stake: adversarial review

Reviewed 2026-12-06. Draft: `open2/MOVING_READ1_STAKE_DRAFT.md`, with its scripts in `open2/mread/`.
The arithmetic for this review is in `open2/mread_review/`: `lift.py`/`lift.out` and `dipole.py`/`dipole.out`.

## Verdict: not ready

Three findings change a theorem, a gate and the expected outcomes.

- **F1.** T3 is false for every read that has a place, so G1 goes red at step 2 of the smallest decisive run.
- **F3.** Line C's kill cannot fire, whatever the run gives.
- **F5.** The C-FAMILY mapping claims more than THREE-FAMILIES-1's row allows.

Each fix is below and can be made in one pass. The rewritten T3, line C and the amendment wording
should then get one more read before freeze.

## Findings, by severity

### Critical

**F1. T3 (first-order dose `h f sin^2 theta`) is false for any read with a place. G1 is red, and
the expected B-NOT-G, the "108 spared" and R-c3's spin-angle law all rest on it.**

- A1 says the record's dephasing acts "only on the sites of the plane". For a single particle
  spread over the box, that needs a choice of channel (Kraus operators) on `l^2(sites) (x) C^2`.
- **Theorem.** Let the channel's Kraus operators be diagonal in position, as T1 needs, and let it
  act as the identity off the plane. If it leaves unchanged a plane wave with spin `+n` and one
  with spin `-n`, then every Kraus operator is a multiple of the identity, so the read does
  nothing.
  - Proof: each Kraus operator `K_i` must map each such state to a multiple of itself. Because
    `K_i` is diagonal in position and the plane wave has weight both on and off the plane, the
    multiple must be the same on and off the plane. So `K_i` acts as `alpha_i I` on both spins at
    every site.
  - So no read with a place spares the held patterns. The record's sparing exists only because
    its read has no place.
- **Toy check** (off the campaign point: ring `N = 10`, plane of 2 sites so `f = 0.2`,
  `h = 1e-4`; `lift.out`). Loss per unit `h` at `theta = 0, pi/2, pi`:

  | channel | `theta = 0` | `pi/2` | `pi` |
  |---|---|---|---|
  | (a) `{P_off + sqrt(1-2p) P_on, sqrt(2p) P_on s_n}` | 0.160 | 0.200 | 0.160 |
  | (b) `(1-p) rho + p Z rho Z`, `Z = P_off + P_on s_n` | 0 | 0.180 | 0.320 |
  | (c) spin projectors site by site on the plane | 0.180 | 0.190 | 0.180 |
  | (d) `(1-f) id + f (global read)`, which has no place | 0 | 0.100 | 0 |

  - Only (d) has T3's shape, and (d) commutes with translations: it is the read with no place,
    diluted by `f`. T3 is that read's formula.
  - Channel (a), the natural one, gives `h f (1 - f cos^2 theta)` per application, with
    `2p = 1 - e^-h`. Its leading part does not depend on the pattern: it is mostly a "which
    plane" decoherence of position.
  - At `f = 1/(2L)` the first-order rates differ by at most a factor `1/(1-f)`: `1.032` at
    `L = 16` and `1.016` at `L = 32`.
- **Prefactor.** The record's read (`held_reads.rs`, `persists`: the transverse Bloch vector is
  multiplied by `e^-h`) loses `(h/2) sin^2 theta` per application. T3's `h f sin^2 theta` is twice
  even the diluted no-place value. G1's relative zero bar would fail on this alone.
- **Fix.**
  1. Put the Kraus set into A1 explicitly (I recommend (a)).
  2. Replace T3 with T3': the first-order dose per application of a plane wave is
     `(1 - e^-h) f (1 - f cos^2 theta)` for channel (a).
  3. Add the theorem above.
  4. Expected spared set: none. Expected first-order rate ratios: at most `1/(1-f)`.
  5. G1 tests T3'. Its new plant: the diluted no-place read (d) must fail T3' (it gives 0 at
     `theta = 0`).
  6. Rewrite the expectations in test (b), items 1 to 4, and the overall expected outcome.
  7. If a sign-asymmetric channel such as (b) is preferred, stake it as a named choice. It spares
     at most the `+n` half.

**F2. Every rate scales as `f ~ 1/(2L)`, so the box size becomes the mass scale. The stake does
not say this.**

- With a plane read, plane waves lose `~ h f` per application. ATTEMPT 1's A2 measured the same
  thing: a dose of `1/L`.
- In an infinite lattice the read events all lie on one spacelike hyperplane, so each pattern
  meets the read once. Successive meetings exist only because the torus wraps. At first order,
  then, the masses go to zero as `L -> infinity`.
- That is a new constant, and NU-DERIVE-1's criterion 1 forbids one. The stake already concedes
  criterion 1 through A1, but this second way of failing it is not stated.
- **Fix.**
  - State the scaling.
  - Report `Gamma L` at `L = 16` and `32` as a printed item, expected constant within the zero bar.
  - Add to "does not claim": the masses of an infinite lattice are zero at first order under A1.
  - Note that R-c3's anisotropy amplitude, `~ f` under channel (a), depends on `L`, and report
    R-c3 for each `L`.

**F3. Line C cannot kill, so C-FRAME-BELOW is settled before any run.**

- **The SME has only `j = 1` at `d = 2`.** Kostelecky and Russell, Table P72, and Kostelecky and
  Mewes, Table II and Eq. 61: `c_eff^(2)` has `j = 1` only, with 27 components. KM's text after
  Eq. 58 says these arise "entirely as mass-induced violations from operators of mass dimension 3".
  D35 lists only `_10` and `_11` entries. So R-c3's `j = 0` and `j = 2` parts have no D35 bar,
  and no counterpart in the SME at `d = 2`.
- **Every first-order law has zero dipole.** The first-order dose does not depend on speed, so
  the forward and reverse reads give the same dose and `m^2(p)` is even in `p`. Its `j = 1` part
  is then exactly zero. This holds for T3's `sin^2` and for every channel in F1.
- **No admissible law can reach the bound.**
  - Take `m^2(p) >= 0`, with mean normalised to `Dm2_31`. Then every
    `|c_1m^ab| <= sqrt(3 pi) Dm2_31 = 7.7e-21 GeV^2`. The flavour rotation cannot raise an entry
    above the largest eigenvalue.
  - That is below D35's smallest `j = 1` entry, `2.6e-20`.
  - The stake's steepest law, `m^2 ~ g^-4` (the 194 case), gives `|c_10| = 5.3e-21` before
    flavour, then about `4e-22` for `e mu` and `3e-21` for `tau tau` (`dipole.out`).
- **The draft's estimate is wrong.** The paragraph "about ten times below ... as long as `m^2(p)`
  peaks no more than about ten times above its mean ... the margin could close" does not hold.
  Positivity caps the dipole whatever the peak.
- **Probability of C-KILL: zero** under the stated normalisation. C-INVARIANT is also close to
  zero (F6). So line C's result is fixed by construction.
- **Fix (hardens the test):**
  - Add a bar that can see an anisotropy that is even, and of order one, in `Dm2`: the agreement
    of `Dm2_31` (or `Dm2_32`) across experiments with different beam directions in the
    Sun-centred frame, averaged over the sidereal day. Candidates are T2K, NOvA, the reactor
    experiments, and Super-K and IceCube atmospheric data. Open the sources before freeze.
  - Make that bar the kill line, with a plant: a synthetic `j = 2` anisotropy of order one must
    fire it.
  - Keep D35 as a reported item, with the theorem above printed beside it.
  - If no such source is opened before freeze, strike C-KILL and rename C-FRAME-BELOW to
    "C-FRAME, not bounded by D35 (theorem)".

### High

**F4. A1 is not one assumption, and the choices after it are not forced.**

- **Forced, given that the read commutes with colour:**
  - the diagonal direction, the only corners fixed by `rho`. PASS.
- **Chosen, not forced:**
  - **(i) The channel.** F1 shows it changes the first order.
  - **(ii) A plane rather than some other support.** "Meets every packet" is something wanted,
    not something A1 implies.
  - **(iii) The speed.**
    - Any half-integer advance of `x1 + x2 + x3` per frame gives planes that contain sites,
      static (`d = 0`) included.
    - The irrational-plane argument rules out only an exact plane of sites at speed 1. A plane
      smeared at speed 1 can be built.
    - Speed 1 is NU-GAPS-1's own convention, so excluding it must be a stated choice.
  - **(iv) The schedule:** once per beat, at one place.
- **Fix.** Replace "Given A1, nothing else is chosen" with "A1, plus choices C1 to C4". Each is
  named, then argued or run as a reported variant, and counted in the look-elsewhere. Change
  "the lattice forbids it" to "no exact plane of sites at speed 1; not run".

**F5. The C-FAMILY mapping overclaims.**

- THREE-FAMILIES-1's C-FAMILY row (`THREE_FAMILIES1_STAKE.md`, line 389) asks for an object that
  "couples the 27 cosets while keeping the diagonal `Z_3` exact".
- The plane's Fourier transform lies only on the line `q(1,1,1)`. So the read couples only the
  three cosets inside each diagonal triple, and the 9 triples stay uncoupled. AS3 says as much.
- `F_d` is multiplication by a phase that depends on position. Its sectors are therefore three
  interleaved classes of sites (`2s mod 3`), each holding 9 of the walk's 27 decoupled
  sublattices.
- So `(Gamma, 0, 0)` says that a read sitting on sites of one class touches only that class. That
  follows from T1 and T2 by geometry.
- **Fix.** The amendment must do one of two things:
  - state that C-FAMILY is **not** met (coupling only inside diagonal triples, ninefold taste
    left); or
  - change C-FAMILY's wording explicitly, as a change to a frozen row, in its own commit, before
    arm C runs.

  In either case, say in plain words that the three "families" are three interleaved classes of
  sites of `U(3k)`, and that the read picks one by where it sits.

**F6. R-c1 cannot be computed as written.**

- A boosted `k'` almost never lies on the `L` grid. No plane wave exists there, and `Gamma` is
  defined only for returning `k` fitted on the box.
- The `gamma` of the 8/16/32 class (speed 1) is infinite.
- In Bisio et al. every state of the massless walk lies on the null shell (their Eqs. 8 and 19).
  There is no rest frame unless the mass `m` of their Eq. 21 is added, and this walk has none.
- The read is held fixed while the pattern is boosted. By fact 1, non-invariance is then
  guaranteed, so R-c1 cannot tell the cases apart.
- GR1 "on V-frame" has the same problem: the boosted modes are off the grid.
- **Fix.**
  - Define R-c1 on the first-order law, evaluated analytically at `k'` on the continuum zone. State
    how a rate transforms along a boost orbit, using `omega'` from their Eq. 20.
  - Drop the division by `gamma` for the classes at speed 1.
  - Say that C-INVARIANT cannot fire, or remove it.
  - Run GR1 on the continuum zone.
  - R-c3 needs a law in closed form from test (b). If test (b) gives none (for example a resonant
    second order), line C is NOT READ. Add that row.

**F7. The branch tables do not always fire exactly one row.**

- **Test (b).** With a channel that has a place, the first order is not T3's, and `Gamma` is not
  a function of `g` alone. Then neither B-FORM-G nor B-NOT-G fires.
  - Fix: make B-NOT-G "neither order is a function of `g` alone", and report the first-order form.
  - B-FORM-G must exclude a constant, which is trivially a function of `g`: require a dependence
    above the distinct bar.
- **B-RULE.** "Some triple" becomes a near-certain chance hit once a law varies mode by mode
  (thousands of distinct rates, a 0.5 % window).
  - Fix: restrict B-RULE to NU-GAPS-1's frozen triple (axis against, rest, 3/6 with).
  - Report other triples only as a look-elsewhere count. Extend that count over places 0 to 4 and
    over both `L`.
- **Line A1.** Two cases have no row: AS1's second part fails (no coupling), and all three rates
  are below the zero bar while AS2 holds.
  - Fix: add A1-NONE as the catch-all.
- **Line C.** Two cases have no row: R-c1 invariant with `j >= 1` parts that are nonzero but below
  the bar, and R-c3 not computable. Add both.
- **Overall.**
  - MR-NOT-BUILDABLE sits in a "first that applies" table but is "not a run outcome". Move it to a
    standing line under the table.
  - State that A2-NONE or A2-NEW is printed beside the outcome.

### Medium

**F8. G4's plant cannot turn red.**

- A read riding `(1,1,1)` per frame on V-C advances `2s` by 6 per frame, which is `0 mod 3`. At
  any single place it stays in one sector, so it passes G4's per-place test.
- The draft's own sequence `1, 2, 1, 2, 0` differs only from one place to the next.
- **Fix:** use as the plant a diagonal plane that advances `s` by 1 per beat (`2 Delta s = 2`). At
  a fixed place it must touch all three sectors within three beats.

**F9. D35 quotation.**

- "`< 3.0e-20` (LSND)" is LSND's bound on Re and Im `c_11^{e mu}`. LSND's Re `c_10^{e mu}` is
  `< 1.5e-19`.
- Omitted entries:
  - MiniBooNE Re `c_11 < 3.1e-20`;
  - the MiniBooNE antineutrino entries (`4.3`, `4.8` and `5.1e-20`);
  - the one-sided tritium `j = 1` bounds (`~1e-17` to `8e-17`).
- State that flavour pairs and `(j, m)` with no D35 entry have no bar.

**F10. The normalisation is now confirmed** (Kostelecky and Mewes, arXiv:1112.6395, read on ar5iv
through a fetch agent; Eqs. 44 and 57 quoted verbatim).

- `delta h = (1/|p|)[a_eff - c_eff]` (Eq. 44), and
  `c_eff = sum |p|^(d-2) Y_jm(p_hat) (c_eff^(d))_jm` (Eq. 57), where `p_hat` is the direction of
  the momentum, not of the source.
- So `m^2(p)/2E` matches `c_1m = -(1/2) Int m^2(p_hat) Y*_1m dOmega`.
- Write this into the stake, and remove "normalisation not confirmed" from line C's NOT READ row.

**F11. The instrument's size.**

- The full density matrix on the box at `L = 16` has dimension `(2L)^3 x 2 = 65,536`: about
  `4.3e9` complex entries, roughly 69 GB. At `L = 32` the dimension is `2^19`. Neither fits.
- **Fix:** state the reduction.
  - The plane commutes with translations by `t` with `t1 + t2 + t3 = 0`, so the transverse
    momentum is conserved. A plane wave couples only to `k + q(1,1,1)`, giving blocks of
    dimension `2 x 2L`.
  - Gate: the reduced blocks equal the full box on V-C at `L = 6` (dimension 3,456).
  - Run under grace-sched.

**F12. The definition and T2/G4 disagree.** The plane sits at `c + d (frames elapsed)`, with no
offset inside the frame, but T2 and G4 use the points between sub-steps.

- On V-C this does no harm (both land in sector 0).
- On V-beat the two differ (`1, 2, 1, 2, 0`).
- Pick one and use it in all three places.

**F13. Bisio citations.**

- On ar5iv, Eq. 9 is `D^(f)(k) = f(k) n(k)`. The `D^(i)` on each region and the shell are Eq. 19.
  The composition is Eqs. 11 and 20. The ar5iv text has no "B14".
- Their paper proves that the `D^(i)` are analytic diffeomorphisms from `Sigma_i` to `Gamma_0` for
  their walk. GR1 rightly checks this for ours.
- The rest of the stake's description is correct (Eqs. 5, 6 and 21 to 23; the de Sitter norm;
  Lorentz recovered at small `k`; doubly special relativity).

**F14. Wording that reads stronger than the content.**

- "Even under a speed law the ratios could not reach the target" holds only for `Gamma ~ 1/g`.
  `Gamma ~ g^-1.92` (`m ~ g^-3.83`) reaches 22.39 on the returning census.
- T3 "proved on paper": remove (F1).
- "The lattice forbids it": see F4.
- MR-KILLED, "the object is dead": change to "A1 with M1 is killed".
- C-FRAME-BELOW, "a preferred frame that today's tables do not see": by F3 they cannot see it.
- Fact 1, "the equal-time slices": the plural holds only on the torus. In infinite space the read
  is a single slice (F2).
- T1 and G1, "`||[R_t, e^{i delta.x}]||`": write it as covariance of the channel,
  `R(T rho T^dagger) = T R(rho) T^dagger`.

## PASS

- **Part 1's claims about the record.** Every record read acts on each mode separately
  (ATTEMPT_2 E1). The diagonal line holds only nodes, rest modes and periods 1 and 2
  (`kin.out` checked). The front advances `(1,1,1)` per frame.
  - Note: E1's planted one-site read and E2's one-site read moving at speed 1 are the record's
    prototypes of A1. Cite them.
- **T1**, as covariance, for any channel whose Kraus operators are diagonal in position.
- **T2's arithmetic** (`0, 0, 0, 0, 0` and `1, 2, 1, 2, 0`).
- **The conclusions of test (a).** `(Gamma, 0, 0)` at all orders, C-FAMILY's arithmetic as
  expected (subject to F5), and the ninefold leftover. A1': one read, 26 free.
- **The cap and the ratios.** The cap `5.0693 = 2.2515^2` holds under `m ~ g^-2`.
  `1 : 1.7778 : 4.6988` holds.
- **The coincidence.** `1 : 2.4880 : 22.3923 = (3 + 3^(1/2))^2` under the speed-1 convention is
  correctly counted as zero, and 0 of 67,525 triples land within 1 %.
- **Fact 1.** The front moves at `3^(1/2)` against low-energy light at 1, so `beta = 3^(-1/2)`.
- **Fact 2.** Boosts move `omega` continuously, so the classes are not invariant.
- **Fact 3 and M1.** M1 is labelled as an assumption of the comparison.
- **Numbers.** Units: GeV^2 and the `E^-1` structure. `Dm2_31 = 2.511e-21 GeV^2`.
  `369.82` km/s gives `1.2336e-3`. `(2 + 3^(1/2))^4 = 194`.
- **Plants.** The plants of G0, G2 and G3, and GR2's plant, can each turn red.
- **The record numbers quoted** (HELD-READS-1: 108, 54 and 54, `12, 20, 20, 12`, 504, the speed
  range; NU-GAPS-1: `22.3923`, `2.2404`, `3.602`): checked against main.

## Sources read

- The draft in full, and `open2/mread/` (`kin.py`, `kin.out`, `lookelse.py`, `lookelse.out`,
  `sme/kr.txt`).
- On `origin/main`:
  - `NU_DERIVE1_CRITERIA.md`, `nu_derive1/ATTEMPT.md` (A2 and A5) and `ATTEMPT_2.md` (E1 to E3);
  - `NU_GAPS1_STAKE.md` and `HELD_READS1_RESULTS.md`, grepped for the quoted numbers;
  - `THREE_FAMILIES1_STAKE.md` and `three_families_prefreeze/STAKE_PASS3.md`, the arm C and
    C-FAMILY rows (`THREE_FAMILIES1_AMEND1.md` was grepped and does not touch arm C);
  - `engine/crates/holon-closure/src/held_reads.rs`: `persists` and `predict_persists`, for the
    read convention.
- Kostelecky and Russell, arXiv:0801.0287 v19, from its PDF text: Table D35 (both parts) and
  Table P72.
- Bisio, D'Ariano and Perinotti, arXiv:1503.01017, read on ar5iv through a fetch agent: Eqs. 1 to
  23, quoted.
- Kostelecky and Mewes, arXiv:1112.6395, read on ar5iv through a fetch agent: Eqs. 38, 44, 53, 57,
  58 and 61, and Table II.

## Values used off the campaign point

- The toy of channels: ring `N = 10`, plane of sites `{3, 7}` (`f = 0.2`), `h = 1e-4`, momentum
  `2 pi * 3/10`, spin angles `0`, `pi/2`, `pi`.
- The dipole bound uses only the data values `Dm2_31 = 2.511e-21 GeV^2`, the D35 entries, and
  `|U_e3 U_mu3| ~ 0.11` and `|U_tau3|^2 ~ 0.55` as rough sizes. No campaign `L`, `h` or place
  was used.
- `f = 1/(2L)` at `L = 16` and `32` was used only to state the `1/(1-f)` envelope in F1.

---

# Second read (draft pass 2, sha256 7b19aa22...)

Arithmetic for this read, in `open2/mread_review/`:

- `barx_sens.py` and `barx_sens.out`: how bar X responds to its geometry approximations, whether the
  plant can hide, and the `j = 4` factors.
- `plant_fix.py` and `plant_fix.out`: a plant that bar X can fire.

## Verdict: freeze after these fixes

- F1 to F14 are fixed.
- Bar X is the right kind of bar, but it has three faults:
  - **S1.** Its plant can provably hide, so line C could only ever read NOT READ.
  - **S2.** Its theorem wrongly says a quadrupole that is not axial cannot hide.
  - **S3.** Its expected "23 %" rests on an extreme value of IceCube's geometry.
- S1 to S3 can all be fixed in one pass, with no new theory. After that pass, check only two things:
  - the new plant's computed minimum `Delta chi^2`;
  - the resolved geometry (S7).
- No third full read is needed.

## (1) The first-round findings, one line each

| finding | status |
|---|---|
| F1 | FIXED. C1 is channel (a), T3' and T4 are stated, G1's plant is the read with no place, and test (b) and the expectations are rewritten. Arithmetic checked: `f^2 h = 3.8e-6` at `L = 16`; envelopes `1.0323` and `1.0159` |
| F2 | FIXED (T5: `Gamma_1 L` printed, R-c3 per `L`, "does not claim") |
| F3 | FIXED (D35 theorem printed; bar X added). New faults in bar X: S1 to S3 |
| F4 | FIXED (A1 plus C1 to C4; static plane as a variant; speed 1 a stated choice) |
| F5 | FIXED, with one gap (S6) |
| F6 | FIXED. R-c1 on the continuum zone, comparing `Gamma/omega` (invariant for a massless state under a Doppler-covariant process). GR1 on the continuum zone. NOT READ row added |
| F7 | FIXED. B-FLAT, A1-NONE and the rows of line C added. Overall: standing lines added, and exactly one row fires in each table as written |
| F8 | FIXED. Advancing by 1 per beat gives classes `l, l+2, l+1` over three beats |
| F9 | FIXED |
| F10 | FIXED |
| F11 | FIXED (blocks, G5, and its plant of a tilted plane) |
| F12 | FIXED. `S(n)` is used throughout. `0, 1, 2, 1, 2` and the V-C zeros checked |
| F13 | FIXED |
| F14 | FIXED, apart from one new overclaim (S4) |

## (2) Bar X

**What is correct.**

- **The sidereal reduction.** By the addition theorem, averaging `P_2(p.d)` over Earth's rotation
  gives `P_2(cos zeta) P_2(cos chi_e)`.
- **The geometry factors, given their stated approximations.**
  - T2K: `-0.500` (the chord is almost horizontal, `cos chi = -0.006`).
  - NOvA: `+0.102` (`cos chi = 0.633`; I checked it independently from `Delta z = 515` km over
    `811` km).
  - Daya Bay: `+0.139`, which equals `0.75 cos^2(22.6 deg) - 0.5`.
- **The fit.** It reproduces: `chi^2 = 2.60` with 4 degrees of freedom, and the thresholds
  `+0.0356` and `-0.0805`.
- **The values.** The five `Dm2_32` values match their abstracts as cited, and the five samples are
  independent. (T2K and Super-K atmospheric share a detector but not events.)
- **The magic-angle theorem for a pure axial quadrupole.** Correct.
- **Line C's table.** It is well defined, and exactly one row fires.
  - C-KILL is a profile over orientation: the smallest `Delta chi^2` over all orientations is at
    least 9.
  - C-FRAME-CONSTRAINED and C-FRAME split on 1 %.
  - C-NO-FRAME-SEEN is the complement of "carries the frame".
  - State the measure: uniform in `cos zeta` for an axial law, and the Haar measure on `SO(3)` in
    general.

**S1 (critical). The plant can hide, so it can never fire.**

- After the sidereal average, each experiment sees only the parts that are axial about Earth's axis
  `n`. For the plant these are `0.15 P_2(n.z) P_2(cos chi_e) + 0.15 P_4(n.x) P_4(cos chi_e)`.
- Take `n = (0.340, 0.742, 0.577)`. Then `P_2(n.z) = 0`, because `(n.z)^2 = 1/3`. And
  `P_4(n.x) = 0`, because `(n.x)^2 = 0.1156`, a root of `35c^4 - 30c^2 + 3`.
- At that orientation every experiment sees exactly 0, so `Delta chi^2 = 0` (`barx_sens.out`). The
  plant never fires, and line C is NOT READ by its own rule.
- **Fix:** use a plant with both parts about **one** axis, which cannot vanish together, because
  `P_4 = -0.389` at the magic angle. For example `m^2 = Dm2_31 (1 + 0.5 P_2(p.z) + 0.5 P_4(p.z))`.
  - Its smallest `Delta chi^2` over `zeta` is `63` with the draft's geometry, and `15` with
    IceCube's factors halved (`plant_fix.out`).
  - State the plant's computed minimum, on the frozen geometry, in the stake.

**S2 (high). The theorem's "a quadrupole that is not axial" is wrong.**

- After sidereal averaging, any quadrupole contributes `n.Q.n` for a traceless `Q`. That form has
  eigenvalues of both signs, so it vanishes on a cone of directions: every quadrupole can hide.
- More generally, for each `j >= 1`, the averaged coefficient `c_j(n)` is a harmonic in `n` with
  zero mean, so it always has zeros. A single `j` can always hide.
- With two parts of different `j`, a law that is not axial can still hide where the two nodal
  curves cross (the plant shows this). An axial law cannot hide its `j = 2` and `j = 4` parts at
  once.
- **Fix:** restate the theorem.
  - Bar X can kill only when the averaged `j >= 2` parts cannot all vanish at one orientation. That
    is guaranteed for an axial law with nonzero `j = 2` and `j = 4` parts.
  - The law of T3' is axial about `d` to leading order (`cos^2 theta = (p.d)^2`). Its parts with
    `j >= 4` are of order `f^2`, so C-KILL needs order `f^2` to beat a threshold of a few percent.
    It is not expected.
- **Also missing:** the kill rule uses `m^2(p)` "not truncated at `j = 2`", but bar X gives only the
  `P_2` factors. State the `P_4` factors with the same approximations:
  - T2K `0.375`, NOvA `-0.425`, Daya Bay (averaged) `-0.031`, Super-K `0`, IceCube `1`
    (`barx_sens.out`).
  - Compute factors for higher `j` if R-c3's law has those parts.

**S3 (high). IceCube's `a_e = +1` is the most aggressive value possible, and the expected result
rests on it.**

- At the Pole, zenith equals the angle to Earth's axis, so `a_e = <P_2(cos zenith)>` over DeepCore's
  zenith distribution, weighted by sensitivity. It equals 1 only for purely vertical events.
  Uniform over up-going `cos zenith` gives 0.
- **How the thresholds and the excluded fraction move** (for `A = -0.0833`, the `L = 16` estimate):

  | geometry | thresholds | excluded |
  |---|---|---|
  | draft | `+0.0356` / `-0.0805` | 23.1 % |
  | IceCube `a = 0.5` | `+0.0531` / `-0.1257` | 0 % |
  | IceCube `a = 0.25` | | 0 % |
  | Daya Bay northward (`+0.778`) | | 25 % |
  | Daya Bay east-west (`-0.5`) | | 32 % |
  | Super-K `+-0.2` | | 23 to 24 % |

- So the approximation that matters biases **toward exclusion** (toward a kill), not
  conservatively.
- **Fix:**
  - Replace the point values for IceCube and Daya Bay by values computed from the opened zenith
    range and the opened baselines.
  - Where only a range is known, read the kill at the corner that excludes least (conservative for
    a kill), and report the fraction at both corners.

**S4 (medium). The expected line C overclaims.**

- "About 23 % of orientations excluded at `L = 16`, none at `L = 32`" rests on three things:
  - the near-node estimate `A = -8f/3`, which holds only under `m^2 ~ Gamma^4`. Under `Gamma^2` or
    `Gamma`, nothing is excluded;
  - margins of 3.5 % on one side (`-0.0833` against `-0.0805`) and of `0.042` against `0.0356` on
    the other;
  - IceCube's `a = 1`. At `a = 0.5` the result is 0 %.
- **"The data already prefer the larger box" overstates.**
  - Excluding part of the orientations at one `L` is not a preference over `L`. 77 % stay allowed,
    and no prior on orientation is staked.
- **Fix:**
  - Expected: "at `L = 16`, under `m^2 ~ Gamma^4`, the estimate sits at the edge of bar X. The
    fraction is computed by the run on the resolved geometry".
  - Drop the sentence about preference, or replace it with: "a smaller box gives a larger
    anisotropy (T5), so bar X bounds `L` from below if it excludes".

**S5 (medium). C-KILL "at some `L`" kills more than it tests.**

- `L` is a free scale (T5), and the anisotropy falls as `1/L`. A kill at `L = 16` alone excludes
  that box, not A1 with M1.
- **Fix:** let C-KILL require a kill at every `L` run. If the kill holds at some `L` and not at
  others, add a row C-KILL-SMALL-BOX, with the smallest `L` that survives reported.

**S6 (low). The C-TRIVIAL-TASTE condition.** THREE-FAMILIES-1's row reads "no such object is
named". The stake should say explicitly that it is **not** an amendment of THREE-FAMILIES-1 and
names no object for that row. Otherwise a reader can say the read was "named", and then no row of
arm C fires.

**S7 (low). The smallest decisive run against line C.**

- Step 5 says R-c3 "does not wait on GR1". But line C's NOT READ row includes "GR1 or GR2 red", and
  "carries the frame" uses R-c1.
- **Fix:** either make line C's frame condition and NOT READ depend only on R-c3, bar X and its
  plant, and print R-c1 beside them; or drop "decides line C" from step 5.

## (3) The expected line C

Covered in S3 and S4. The 23 % is a fragile point estimate, not an expectation that will survive the
resolved geometry. Word it as "at the edge of the bar", and drop the preference for the larger box.

## (4) The list the drafter could not confirm

**Resolve before freeze** (each moves a bar value or decides the expected line):

- **IceCube DeepCore's zenith range and weighting** (S3): it moves the result from 23 % to 0 %.
- **The actual Daya Bay baselines** (the directions from the cores to the far hall EH3).
  - They move `a_e` anywhere from `-0.5` to `+0.78`, and the threshold from `-0.0695` to `-0.0805`.
- **The Super-K value, read verbatim** from Table 5, and which fit it is.
  - Prefer the fit without the reactor constraint, so that it does not share inputs with Daya Bay;
    otherwise state the overlap.
  - A value read only through a model summary should not enter a frozen bar.

**Can be recorded as owed** (the frozen stake names exactly the values used; newer results enter
only through a later amendment, committed alone):

- NOvA's ten-year result and a later T2K-only fit.
- The Wikipedia site coordinates. The chords reproduce 295 and 810 km, and `P_2` changes by less
  than `1e-3` for errors of a few km.
- Super-K's sky factor `a_e = 0`. At `+-0.2` the result moves by 1 point (23 % to 24 %).
- The convention for Daya Bay's error. Its published `+-0.060` is `1 sigma`; record it as read.

## Values used off the campaign point (second read)

- No campaign `L`, `h` or place was used beyond the draft's own estimate `A = -8f/3` at
  `L = 16, 32`, which was taken as given to test its sensitivity.
- Geometry variants: IceCube `a = 0.5` and `0.25`; Daya Bay `+0.778` (northward) and `-0.5`
  (east-west); Super-K `+-0.2`.
- Plant amplitudes: `0.15` to `1.0`.

---

# Third check (draft sha256 63e88710...): the plants, the resolved geometry, line C

Arithmetic: `third.py` and `third.out`.

## Verdict: freeze after one exact fix (T1 below). Nothing else is owed.

## (1) The plant minima

Recomputed independently:

- **At the uniform corner:**
  - plant S1 (amplitude `0.5`): `1.59`;
  - plant S1' (amplitude `1.25`): `12.83`;
  - amplitude `1.0`: `8.13`.
- **At the vertical corner:** S1 gives `65.08`.
- **S1' stays positive:** its smallest value is `0.482 Dm2_31`.
- **The uniform corner is not the least-excluding point in general.**
  - On the line from uniform to vertical, S1's minimum falls to `1.14` at `t = 0.08`
    (`a_2 = +0.062`), below the corner's `1.59`.
  - So reading "at the uniform corner" is not, in general, reading at the conservative end.
- **S1' survives the whole range.**
  - On the same line its smallest value is `12.80` (`t = 0.02`).
  - Over 400 random zenith weightings of any shape on `[-1, 0.04]` (more horizontal than uniform
    included, so `a_2` down to `-0.5`), its smallest value is `12.77`, at `(a_2, a_4) = (+0.075, -0.067)`.
- **So the two-plant arrangement is sound:**
  - S1' fires for every IceCube weighting;
  - S1 checks the reported fraction at the vertical corner only, and the draft says so.

## (2) The resolved geometry

- **Daya Bay:** recomputed from the six cores to EH3, weighted `1/L^2`. `a_2 = +0.2668` and
  `a_4 = -0.0805`. Matches.
- **Super-K:** Table V checked in the PDF text (`sk.txt`).
  - "SK, Atmospheric Only", normal ordering: `|Dm2_32,31| = 2.40 +0.07 -0.09`. Matches.
  - The constrained fit constrains `sin^2 theta_13`, not `Dm2`. It gives the same value. No input is
    shared with Daya Bay's `Dm2`.
- **IceCube:** carrying it as a range is right.
  - Its lower end is `a_2 = -0.5` (horizontal), not `-0.019`. A weighting by sensitivity sits
    nearer the vertical, so the uniform weighting is a reasonable conservative reference.
  - But the rule must not rely on the corner (see (1)).

## (3) Line C

- At `A = -8f/3`, `L = 16`, no orientation is excluded anywhere from `t = 0` to `t = 0.5`. Only at
  the vertical end are 22.5 % excluded.
- So the expected **C-FRAME** holds wherever the kill is read, and "at the edge of bar X" is
  accurate.
- Exactly one row fires:
  - NOT READ, C-KILL (every `L`), C-KILL-SMALL-BOX (some `L`), C-FRAME-CONSTRAINED and C-FRAME
    are exclusive by their conditions;
  - C-NO-FRAME-SEEN is the complement of "`j >= 1` above the zero bar".

## T1, the one fix

**Where:** the kill rule, the excluded fraction, the C-FRAME-CONSTRAINED and C-FRAME rows, and step
5 of the smallest run.

**Change:** replace "at the uniform corner" with "at the least-excluding IceCube weighting: the
minimum over all zenith weightings on `[-1, 0.04]`, computed as the minimum over the segment from
uniform to vertical, and checked by a random search over shapes".

**Also:**

- State that the IceCube range is `a_2` from `-0.5` to `+1`, and `a_4` likewise over its
  attainable region, with the uniform weighting `(-0.019, +0.014)` as the reference.
- Print S1''s minimum over that range: `12.77`, which is above 9.
- S1 stays the plant for the vertical corner only.
