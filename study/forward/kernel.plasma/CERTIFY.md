# What a plasma tier of the kernel is certified against

Written 2026-12-29 from step 2's readers (`SOUNDNESS.tsv` beside this file is step 3's check of what they found) and
from the Lean of the same date (`conformance/unify/LINK_FIELD_PAID.md`). It is a plan's table and no result. Every
number from outside the repository carries how it was checked: "searched" means a search on 2026-12-29 confirmed the
citation or the value from an abstract or a summary; "from memory" means it was not confirmed; "computed" means it
was computed in a scratch file, with its residual. Of part 4, B2, B3 and B4 were
computed again by readers of this table and agree; A5, C1's literature values and C2 were not recomputed and are left
as they stood. `lean_holes/` and `model/` are the folders beside this file. No paper was opened in full: the hosts were not reachable from
the session. A search is not proof of absence.

## 1. What certified means in the kernel

From `engine/SCAFFOLD.md` 39 to 76 and 137 to 148, `BUILD_MODE.md` and `CLAUDE.md`:

| the kernel's rule | a plasma tier's form of it |
|---|---|
| bits equal to the Rust referee after every call of every script, through one pin file | the fields, the links and the ledger, by bits |
| the referee's own test file checks it another way | the residual and the law formed from the transformed run and from block sums |
| every test has a planted fault that some test catches | the faults of part 3, one edit each |
| core f64, i64 and fixed v128, no fused multiply-add, no import, fixed memory, one order of every sum | whole numbers where the brief says so; a GPU's value is certified only from whole numbers |
| a tolerance is derived, never tuned | the exact tiers have none; a rounded tier's bar is the count of rounded operations times the unit of the last place |
| a first measurement keeps a bar written before its run | part 4, column "first measurement" |
| a tier ships when it equals the referee, beats its time, and costs under the brief's budget (`CLAUDE.md`, "Kernel and referee"; `BUILD_MODE.md` 136, the budget in place of a staked sign) | the cost rows of each brief |

## 2. The identities a tier is held to, each a theorem

| gate | the identity | theorem | planted fault that must be caught |
|---|---|---|---|
| the transformation | sites and links transformed together commute with every list of sub-steps and reads | `LinkField.linkRun_gauge`, `covariant_list`; with the read's own hops `LinkTurn.covariant_twiceTurn` | the links left untransformed (`links_needed`); the read's hops left bare (`LinkTurn.turn_off_the_link`) |
| the law | the change of the charge at a site is minus the divergence of the current, in every link field | `LinkField.coupled_local_law`, `WordCurrent.word_local_law` | the current formed after the sub-step |
| the current is the link's response | turning one link turns exactly the parts the current counts; and the ledger's change on every link is that current, link by link | `LinkField.link_turns_what_current_counts`; the join to `WalkCurrent.current` is `current_is_response`, checked in `lean_holes/Joins.lean` and in no library file | a part counted on the wrong link; a deposit wrong by a closed loop, which the residual does not see |
| Gauss | the residual is unchanged by the sub-step with its deposit, by any curl laid on the links' field, by any change of the angles, by any read that keeps the density | `LinkField.gauss_kept`, `keepsGauss_list`; in whole numbers `LinkLedger.gauss_kept_scaled` | the deposit left off (`gauss_without_deposit` gives what the residual then reads) |
| the constraint with the links' own momentum | the travel's sub-steps, the pair's beat and its contact commute with every function of the Gauss constraint, each walker's charge fixed: a contact that exchanges charge is outside this theorem | `LinkGauss.fluxBeat_gaussMul`, `pairBeat_commutes_gauss` | the string of field left off a part's links |
| the Ward identity | a density the charge keeps, and its current, do not see the transformation; in a pure gauge they are the free walk's | `LinkField.ward_density`, `current_gauge`, `ward_pure` | the contact dropped: `contact_covariant_iff` says a contact passes exactly when it keeps the pair's charge |
| the twist | a uniform angle is a transformation of the torus exactly when `L` times it turns nothing; the walks at `θ` and `θ + θ₀` are conjugate; the second difference summed over one period is zero, for every read the ramp's dress leaves unchanged | `ramp_dress_period`, `twist_period`, `twist_read_period`, `twist_sum_zero` as they stand in `lean_holes/TwistAction.lean`, where the hypothesis is on the charge's action; with `phase_period` for the angle `2π / L` and `quarter_dress_period` for quarter turns. The library's forms (`LinkField.twist_period`, `LinkTwist`) ask that `L θ₀` be 0 in the group of angles, which for angles in ℝ or in ℤ leaves `θ₀ = 0` alone | a twist that is not a period, on a walk that goes round the torus; a sum over less or more than one period |
| closure | a field of finite reach on `Z³` closes on a neutral set; the charge in a block is the field through its faces; inner faces cancel | `LinkField.closed_is_neutral`, `LinkLedger.charge_of_region`, `flux_of_union` | a face left out of a block's sum |
| the hands | each hand's set of the sixteen is neutral, in the charge and in its cube | `WordCurrent.each_hand_neutral`; `CornerHands.beat_passes` | the frame's hand in place of the beat's |

The joint gauge-cone run read its static Ward zero red, `K_xx(0,0) = −136.23` against `1e-11` at `L = 6`
(`conformance/unify/RCA_GAUGE_CONE1_RESULTS.md` 13 to 24). Its amendment 1 reads that number as the twist's
curvature (`RCA_GAUGE_CONE1_AMENDMENT1.md` 27); the twist-averaged run is owed and the comparison waits for a person
(`GANTT.md`, B11). `K_xx(0,0)` is defined there as the second derivative of the sea's energy in the twist, and a
finite second difference is its check (27 and 30 of the amendment). What is proved is about finite second differences:
their sum over one period is zero, for every walk in a field on the links and every read the ramp's dress leaves
unchanged. The matching statement for a second derivative, that its integral over a period vanishes, is not in Lean.
The gate that is an identity has two parts: pure gauges at the angles `θ` for which `L θ` turns nothing, and the second
difference summed over one period of the twist.

## 3. The tiers, and what each is held to

| tier | what it carries | held to | owed before it |
|---|---|---|---|
| 1. charge on the links (`engine/kernel/briefs/CHARGE.md`) | the walk in quarter-turn links, several word charges, a ledger in whole numbers, to 28 halving sub-steps and the ledger's own bound in i64, whichever a run meets first | of part 2, by bits and exact zeros: the transformation, the law, the current as the ledger's change on every link, Gauss, the twist as a period on side 6, and the hands' charge lists; closure in the referee's own test file, since a block's sum adds nothing to the residual at every site; S1's walk with every link 0. The Ward identity is B11's run, as is the twist's average; the links' own momentum and the pair's contact are later tiers' | the research lead's word on the brief |
| 2. the long run | rounded amplitudes, links of any angle, the same ledger laid in whole numbers from rounded deposits, as `briefs/FLOW.md` lays mass | part 2 with the ledger exact and the transformation at a derived rounding bar; part 4, rows A, the magnetic bands of A3 among them: tier 1's seven frames do not resolve a band | tier 1 |
| 3. the links' own step | the curl term and the change of a link's angle from its field | part 2. Gauss and closure hold for every such step (`keepsGauss_ampere`, `keepsGauss_faraday`). The transformation is a condition on the step: its curl term has to be the same in transformed links, and its change of the angles has to pass the transformation (`ampere_gauge`, `faraday_gauge`, checked in `lean_holes/Joins.lean`). Part 4, rows B | B7b: whether the link has dynamics of its own or an action induced by matter |
| 4. the fold | like blocks held once, the window walked anywhere | the ledger closed at every level (`flux_of_union`); the far corner's records equal the origin's by bits, as S5w's | tier 2; for a force across blocks, tier 3 |
| 5. the sea and the encounter | the filled state and the walkers' own contact | the pole and the response of B5 to B11; part 4, rows C | A9a, A9b, A10, A14, A11 |

## 4. Known answers

Rows A need no force between charges. Rows B need the links' own step. Rows C need the sea.

| row | answer | value and regime | source, and how checked | first measurement on the walk |
|---|---|---|---|---|
| A1 | the free band, one frame repeated | `cos ω = cos k₁ cos k₂ cos k₃`, `k` a cell | `SPEC_S1.md` 29 to 33; `OffsetWalk.lean` 139, proved | none: pinned |
| A2 | the spread with no field | `V = 0.157947420952808` cells² a frame² on three axes, frame 13 | `S1_RESULTS.md`, measured, met | none: pinned |
| A3 | Landau levels of a massless Dirac particle | `E_n = ±sqrt(2 n e B + p_z²)`, degeneracy `e B / 2π` an area, continuum, small flux a plaquette | textbook; walks in a magnetic field: Arnault and Debbasch, Physica A 443, 179 (2016), searched; formulas from memory | the walk's own magnetic bands, tier 2's, formed before its run. The bands' mean squared speed at a quarter turn a cell is formed: `0.0189, 0.0189, 0.4557` cells² a frame² on 8 by 32 by 32 momenta (`model/charge_bands.mjs`), the estimate of tier 1's FQ3. A uniform quarter turn a half-cell plaquette is one whole turn a cell, and one frame repeated does not see it (`engine/kernel/briefs/CHARGE.md` part 2) |
| A4 | the twist's period | `2π / (q L)` in the uniform angle | `twist_period` with `phase_period`, in `lean_holes/TwistAction.lean`, proved here and in no library file | none: an identity |
| A5 | fermion pairs from a uniform electric field | rate of pairs a volume `(eE)² / (4π³) · exp(−π m² / eE)`; the decay rate of the vacuum sums `exp(−n π m² / eE) / n²` | Cohen and McGady, Phys. Rev. D 78, 036008 (2008), searched; journal details from memory | needs the sea: row C |
| B1 | the plasma frequency | `ω_p² = n e² / (ε₀ m)`; small `k`: `ω² = ω_p² + 3 k² v_th²` | Bohm and Gross, Phys. Rev. 75, 1851 (1949), from memory | the walk's band is not a parabola: the dispersion relation on `A1`'s band is formed first, and its root is the bar |
| B2 | Landau damping, Maxwellian | least damped root, in `ω_p`: `1.1598465 − 0.0126204 i` at `k λ_D = 0.3`; `1.2850570 − 0.0661280 i` at `0.4`; `1.4156619 − 0.1533595 i` at `0.5` | computed from `1 + (1 + z Z(z)) / (k λ_D)² = 0`, residual under `1e-11`; a second computation is running in a cloud session | as B1 |
| B3 | two equal cold streams at `+v` and `−v` | largest growth `ω_p / (2 sqrt 2) = 0.353553 ω_p` at `k v = sqrt(3/8) ω_p`, with `ω_p` that of both streams together | computed from the standard relation | as B1 |
| B4 | Weibel, bi-Maxwellian | growth `0.0278371 ω_p` at `k = 1.25`, `σ₁ = 0.02 / sqrt 2`, `σ₂ = sqrt 12 σ₁` | computed; Kraus, Kormann, Morrison and Sonnendrücker, J. Plasma Phys. 83, 905830401 (2017) print `0.02784`, searched | as B1 |
| B5 | Debye mass of one massless Dirac species | `m_D² = e² (T² / 3 + μ² / π²)`, `ω_p = m_D / sqrt 3` | Le Bellac, Thermal Field Theory (1996); the `μ = 0` values searched, the `μ` term from memory | for states of one hand each, `m_D² = e² Σ q² (T² / 6 + μ² / (2π²))`: half a Dirac species' share a state. The sixteen's sum of squared charges is `16/3` (`WordCurrent.sixteen_squares`, 192 in sixths squared), so `8/9 e² T²` at `μ = 0`, by hand; `16/3` put into the Dirac row is twice too much. That the sixteen are sixteen species of one hand is an identification, and the count of cones one field of the walk carries, eight with both hands, waits on campaign 90: both are fixed before any bar |
| C1 | the massless Schwinger boson, one space direction | `M / g = 1 / sqrt π = 0.5641896`; lattice `0.56419(4)` | Schwinger, Phys. Rev. 128, 2425 (1962); Byrnes, Sriganesh, Bursill and Hamer, Phys. Rev. D 66, 013002 (2002), in `PRIOR_ART.md` 530. The repository's own chain reads `0.553116`, 2.0 % away (`conformance/crystal/SCHWINGER3_RESULTS.md`) | none in three directions |
| C2 | the anomaly | each hand gains or loses `e² E·B / (4π²)` a volume and time; chiral magnetic current `e² μ₅ B / (2π²)` | Adler, Phys. Rev. 177, 2426 (1969); Nielsen and Ninomiya, Phys. Lett. B 130, 389 (1983); Fukushima, Kharzeev and Warringa, Phys. Rev. D 78, 074033 (2008); coefficients from memory | the hands' sum of the squared charge is `−48` in sixths squared, `−4/3` (`WordCurrent.hand_charge_square`): the coefficient the hand's own count carries. The rate is not derived |

## 5. The incumbents' marks

| what | mark | who, and how checked |
|---|---|---|
| charge conservation in a particle code | the discrete continuity equation holds exactly, so Gauss's law stays at its starting value up to rounding | Villasenor and Buneman, Comput. Phys. Commun. 69, 306 (1992); Esirkepov (2001); searched |
| charge and energy together | both to rounding at any implicit time step, one direction, electrostatic | Chen, Chacón and Barnes, J. Comput. Phys. 230, 7018 (2011), searched; page from memory |
| structure kept | exact charge conservation, `div B` and Gauss kept, energy bounded | Kraus and others, GEMPIC (2017), searched; its residual and energy error not found |
| size | 111.3 trillion particles on 25.7 billion cells | Xiao and others, SC21, searched |
| rate | `1.1e13` updates a second on Frontier; a grid of `8.5e10` nodes | Fedeli, Huebl and others, the 2022 Gordon Bell Prize, from summaries |
| real-time lattice fermions with the field acting back | three directions, pair production against the constant-field result | Kasper, Hebenstreit and Berges, Phys. Rev. D 90, 025016 (2014), searched |
| the anomaly on a lattice in real time | the two sides agree to order `1e-8` with overlap fermions | Valgushev and Buividovich, arXiv:1611.05294, from a summary |
| a chiral plasma with the field acting back | Wilson-Dirac fermions, non-compact field | Buividovich and Ulybyshev, Phys. Rev. D 94, 025009 (2016), searched |
| a walk made many-particle with links, three directions | discrete gauge invariance, a step on each plaquette, strict causality | Eon, Di Molfetta, Magnifico and Arrighi, Quantum 7, 1179 (2023), searched. The nearest prior work to B7a and B7b |
| a walk in outside gauge fields | walks are equivalent exactly when a gauge transformation joins them | Cedzich, Geib, Werner and Werner, J. Math. Phys. 60, 012107 (2019), searched |
| Lean beside a plasma code | Lean lemmas made into checks of production codes; a divergence identity on the Yee grid | Zhu and Wu, arXiv:2611.23319 (2026), searched, abstract only |

**The kernel's own marks, on the record.** A ledger of five whole-number sums at 0 after 12,352,826 calls
(`engine/kernel/S5F_RESULTS.md`). A folded cube of `16·3^77 = 8.759e37` molecules with a window of 1,296 placed
anywhere, the far corner's records equal to the origin's by bits and the counts closed to the last molecule over 26
levels (`engine/kernel/S5W_RESULTS.md`). 353,508,704 calls on five certified kernels with no bit apart from the
referee (`CAMPAIGNS.md`, ONE-READ-1).

**The unit of a fair mark.** A molecule of water, a macroparticle and a cell of phase space are different things.
Two units serve: sites of a neutral filling held with the ledger closed to the unit at every level and a window
walked at full resolution anywhere in it (tier 4, against 25.7 billion cells), and updates of a charged site a
second at a stated residual (tiers 1 and 2, against `1.1e13` at rounding).

**Not found joined in one instrument**, in about 35 searches on 2026-12-29: a step in three directions with links, a
Gauss residual of exactly zero in whole numbers, the balance of the anomaly from the fermions' own hands, replay
equal by bits, and the identities proved in Lean for the step that ships.

## 6. What is owed, by task

| task | what it gives a tier | state |
|---|---|---|
| B7b | the links' own step: tier 3 | blocked on B7a's use and A13a. Gauss's law holds for every choice; the transformation restricts it, as tier 3's row says |
| B11 | the Ward gate on the instrument, with the dropped-contact plant and the twist average | proved: one walker's density and current do not see the transformation, and a pair's density does not (`pair_ward_density`, in `lean_holes/Joins.lean`). Owed: the identity for the response `K_μν` with its contact term at an allowed momentum, and the run. The nearest instrument's host pins a module that has since moved: `conformance/unify/rca_gauge_cone1/contact.mjs` 9 names `a426bb25`, and `engine/kernel/kernel_contact_simd.wasm` is `26966504` since the reader tier's amendment 1 (`conformance/unify/reader_tier/AMEND1_REPORT.md` 111) |
| B17a | the source `B_w`, the convention document, continuity at rounding on `L = 6` to `24` | the derivation and the normalisation are proved; the run is owed |
| A10 | whether the encounter keeps the pair's charge | one condition, `LinkField.contact_covariant_iff` |
| campaign 90, issue #559 | whether a word is a label on a field or a corner of one | open; `linkHop_corner` and `gaugeField_corner` (`lean_holes/Joins.lean`): in every field on the links a corner's sign passes the step and the transformation as a sign, so an on-site link field gives every corner of one field that field's charge |
| A9a, A9b, A14, A11, B5, B9 | the sea and the pole: tier 5 | blocked, as `GANTT.md` has them |
