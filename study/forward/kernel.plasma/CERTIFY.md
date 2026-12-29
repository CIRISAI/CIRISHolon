# What a plasma tier of the kernel is certified against

Written 2026-12-29 from step 2's readers (`SOUNDNESS.tsv` beside this file is step 3's check of what they found) and
from the Lean of the same date (`conformance/unify/LINK_FIELD_PAID.md`). It is a plan's table and no result. Every
number from outside the repository carries how it was checked: "searched" means a search on 2026-12-29 confirmed the
citation or the value from an abstract or a summary; "from memory" means it was not confirmed; "computed" means it
was computed by a script, with its residual. Of part 4, rows A2, A2b, B2, B3, B4 and C1's `1 / sqrt π` are formed by
the scripts of `twin/`, each named in its row; a cloud session computed the same numbers with its own programs and
agrees to the digits printed (`twin/REFERENCE.md`). A5, C1's literature values and C2 were not recomputed and are
left as they stood. `model/` and `twin/` are the folders beside this file. Every theorem this table names is in a
file the root imports; the library was built with them on one machine and CI's Lean job has not run on them. No
paper was opened in full: the hosts were not reachable from the session. A search is not proof of absence.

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
| the transformation | sites and links transformed together commute with every list of sub-steps and reads | `LinkField.linkRun_gauge`, `covariant_list`; with the read's own hops `LinkTurn.covariant_twiceTurn`, `covariant_turn` | the links left untransformed (`LinkField.links_needed`, `LinkJoin.links_needed_both`); the read's hops left bare (`LinkTurn.turn_off_the_link`) |
| the law | the change of the charge at a site is minus the divergence of the current, in every link field | `LinkField.coupled_local_law`, `WordCurrent.word_local_law` | the current formed after the sub-step |
| the current is the link's response | turning one link turns exactly the parts the current counts, and the current is the sum over those parts of the turn one unit of angle gives the part times the part's density; with the phase for the charge and a spin rule whose two parts are orthogonal, the angle `θ` more on one link changes the overlap of the step with itself by `sin θ` times the current through that link, at the sites those parts reach and at no other, and the derivative at zero is the current; the ledger's change on every link is that current, link by link | `LinkField.link_turns_what_current_counts`, `LinkJoin.current_counts_turns`; `LinkJoin.current_is_response`, `overlap_im_off`, `current_is_derivative` | a part counted on the wrong link; a deposit wrong by a closed loop, which the residual does not see |
| Gauss | the residual is unchanged by the sub-step with its deposit, by any curl laid on the links' field, by any change of the angles, by any read that keeps the density | `LinkField.gauss_kept`, `keepsGauss_list`; in whole numbers `LinkLedger.gauss_kept_scaled` | the deposit left off (`gauss_without_deposit` gives what the residual then reads) |
| the constraint with the links' own momentum | the travel's sub-steps and the beat with its reads commute with the multiplication by every function of the Gauss constraint that is additive and passes the spin rule, the share's number and the on-site read, and on every wave of angles that vanish off a finite set of links the transformation of the first row is the multiplication by the angle its site function reads off the Gauss function, as it is at every field on finitely many links for every angles and every site function, a uniform angle and a ramp among them; a pair's beat commutes with it for a contact that commutes with the function at the shared site, which for the numbers read off the constraint and a linear contact over finitely many labels is exactly keeping the total charge there, a contact that hands charge over included; the transformation's own multiplication is a turn and reads the total through the action, so at the quarter turns for a third a relabelling passes every transformation exactly when it moves the total by a multiple of four thirds, and the whole number is the ledger's | `LinkGauss.fluxBeat_gaussMul`, `pairBeat_commutes_gauss`; `LinkJoin.fluxBeatRead_gaussMul`, `gauge_is_gaussMul`, `gauss_generates_gauge`, `gauge_is_gaussMul_fin`, `gauss_generates_gauge_fin`, `labelBeat_commutes_gauss`, `labelContact_commutes_iff`, `relabel_keepsTotal_iff`, `exchange_keepsPair`, `relabel_passes_period`, `relabel_passes_quarter_iff`, `fourSwap_passes_quarter`, `fourSwap_not_keepsTotal`, `fourSwap_sector_ne` | the string of field left off a part's links; a hand-over that does not keep the sum of the two charges; a hand-over of four thirds, which every transformation of the quarter turns passes and the ledger's residual alone convicts |
| the Ward identity | a density the charge keeps, and its current, do not see the transformation; in a pure gauge they are the free walk's; a pair's density with its reads and its contact does not see it | `LinkField.ward_density`, `current_gauge`, `ward_pure`; `LinkJoin.pair_ward_density` | the contact dropped: `LinkField.contact_covariant_iff` says a contact passes exactly when its map at a shared site commutes with the pair's total turn |
| the twist | a uniform angle is a transformation of the torus exactly when `L` times it turns nothing; the walks at `θ` and `θ + θ₀` are conjugate and have the same levels; for every read the ramp's dress leaves unchanged, the second difference summed over one period is zero and the second derivative integrates to zero over one period; on side 6 one quarter turn is told from none, on one hop of the side and on three of the tier's own steps for the gate's two fields, by the sign of the whole walk, which no read even in the value sees | `LinkField.ramp_dress_period`, `uniform_removed_only`, `uniform_removed_only_act`, `twist_period`, `phase_period`; `LinkTwist.twist_read_period`, `twist_sum_zero`, `twistLevelEquiv`, `phase_curvature_average_zero`; in quarter turns `LinkKernel.kernel_twist_period`, `words_turn_nothing_iff`, `twist_one_differs_side_six`, `side_six_returns_iff`, `side_six_even_read`, `gate_round_one`, `gate_round_differs`; at a read with curvature `LinkKernel.twist_curvature_at_levelRead` | a twist that is not a period, on a walk that goes round the torus; a sum over less or more than one period |
| closure | a field of finite reach on `Z³` closes on a neutral set; the charge in a block is the field through its faces; inner faces cancel; a torus holds a neutral total, and the step keeps each field's total over the torus | `LinkField.closed_is_neutral`; `LinkLedger.charge_of_region`, `flux_of_union`, `torus_neutral`; `LinkKernel.torus_total_linkHop`, `torus_total_linkRun` | a face left out of a block's sum; a part that leaves the torus through one side and does not come in through the opposite one |
| the hands | each hand's set of the sixteen is neutral, in the charge and in its cube | `WordCurrent.each_hand_neutral`; `CornerHands.beat_passes` | the frame's hand in place of the beat's |

The joint gauge-cone run read its static Ward zero red, `K_xx(0,0) = −136.23` against `1e-11` at `L = 6`
(`conformance/unify/RCA_GAUGE_CONE1_RESULTS.md` 13 to 24). Its amendment 1 reads that number as the twist's
curvature (`RCA_GAUGE_CONE1_AMENDMENT1.md` 27); the twist-averaged run is owed and the comparison waits for a person
(`GANTT.md`, B11). `K_xx(0,0)` is defined there as the second derivative of the sea's energy in the twist, and a
finite second difference is its check (27 and 30 of the amendment). Both forms are proved, for every walk in a field
on the links and every read the ramp's dress leaves unchanged: the second differences sum to zero over one period
(`LinkTwist.twist_sum_zero`), and the second derivative, where the read's derivative in the twist is
differentiable and its second derivative continuous, integrates to zero over one period
(`LinkTwist.phase_curvature_average_zero`). The dress carries each level's fields one to one onto the same level's
fields a period away (`LinkTwist.twistLevelEquiv`), so the set of the walk's levels is such a read
(`dressBlind_levels`), and so is the least real part of those levels (`LinkKernel.levelRead_blind`). On the walk of
one hop of the side `n` that read is `cos (n t)` in the twist `t`: its curvature is `−n²` at twist zero and its
average over the period `2π/n` is zero (`LinkKernel.twist_curvature_at_levelRead`), the identity at a number that
is not zero at one twist. The sum over the filled levels that makes the sea's
energy is not formed in Lean, and for it the read's blindness to the dress is the hypothesis. The gate that is an
identity has two parts: pure gauges at the angles `θ` for which `L θ` turns nothing, and the curvature's average over
one period of the twist.

## 3. The tiers, and what each is held to

| tier | what it carries | held to | owed before it |
|---|---|---|---|
| 1. charge on the links (`engine/kernel/briefs/CHARGE.md`) | the walk in quarter-turn links, several word charges, a ledger in whole numbers, to 28 halving sub-steps and the ledger's own bound in i64, whichever a run meets first | of part 2, by bits and exact zeros: the transformation, the law, the current as the ledger's change on every link, Gauss, the twist as a period on side 6 and as the sign of the fields once round it (`round`, `LinkKernel.gate_round_one`), and the hands' charge lists; closure in the referee's own test file, since a block's sum adds nothing to the residual at every site; S1's walk with every link 0. The Ward identity is B11's run, as is the twist's average; the links' own momentum and the pair's contact are later tiers' | the research lead's word on the brief |
| 2. the long run | rounded amplitudes, links of any angle, the same ledger laid in whole numbers from rounded deposits, as `briefs/FLOW.md` lays mass | part 2 with the ledger exact and the transformation at a derived rounding bar; part 4, rows A, the magnetic bands of A3 among them: tier 1's seven frames do not resolve a band | tier 1 |
| 3. the links' own step | the curl term and the change of a link's angle from its field | part 2. Gauss and closure hold for every such step (`LinkField.keepsGauss_ampere`, `keepsGauss_faraday`). The transformation is a condition on the step: a curl term passes exactly when its curl is the same in transformed links, and a change of the angles exactly when its rule transforms as the angles do (`LinkJoin.ampere_gauge_iff`, `faraday_gauge_iff`); a step that sets every angle to zero keeps Gauss's law and breaks the transformation at every state (`reset_keeps_gauss`, `reset_not_covariant_at`). Part 4, rows B | B7b: whether the link has dynamics of its own or an action induced by matter |
| 4. the fold | like blocks held once, the window walked anywhere | the ledger closed at every level (`flux_of_union`); the far corner's records equal the origin's by bits, as S5w's | tier 2; for a force across blocks, tier 3 |
| 5. the sea and the encounter | the filled state and the walkers' own contact | the pole and the response of B5 to B11; part 4, rows C | A9a, A9b, A10, A14, A11 |

## 4. Known answers

Rows A need no force between charges. Rows B need the links' own step. Rows C need the sea.

| row | answer | value and regime | source, and how checked | first measurement on the walk |
|---|---|---|---|---|
| A1 | the free band, one frame repeated | `cos ω = cos k₁ cos k₂ cos k₃`, `k` a cell | `SPEC_S1.md` 29 to 33; `OffsetWalk.lean` 139, proved | none: pinned |
| A2 | the spread with no field, one frame repeated | `V = 0.157947420952808` cells² a frame² on three axes; the packet's second moments at frame 13 sit 0.5 %, 1.1 % and 2.3 % above it. In closed form `V = 1 − 2K²/π² − 1/(2K²) = 0.1579474209528262`, `K = K(1/√2) = Γ(1/4)² / (4 √π)`; the pin, the referee's cubature at order 64, is `1.8e-14` under it | `S1_RESULTS.md`, measured, met. The closed form: `twin/spread_closed_form.mjs`, computed on three legs that agree to `1.2e-15`, its derivation in `twin/REFERENCE.md`; three searches did not find it and the credited paper's full text was not opened | none: pinned |
| A2b | the spread with no field, the beat | `VP = 0.0659894947195571`, the pin: by `SPEC_S1P.md` 34 the midpoint value at 192 points an axis, with a stated error of one part in a thousand. The zone's mean, converged: `0.0659869118` cells² a frame², the last digit ±2, so the pin is `3.9e-5` of itself above it and `VP / V` is `0.417778` there | `S1P_RESULTS.md` 24 and 56, measured. The converged value: `twin/beat_spread.mjs`, computed, with the cone points integrated in patches; the same code gives row A2's closed form to `5e-14`; `twin/beat_midpoint.mjs` gives the record's two table values | none for S1P: its gates stand on the pin. A tier that reads a spread against the beat's band mean compares with the converged value |
| A3 | Landau levels of a massless Dirac particle | `E_n = ±sqrt(2 n e B + p_z²)`, degeneracy `e B / 2π` an area, continuum, small flux a plaquette | textbook; walks in a magnetic field: Arnault and Debbasch, Physica A 443, 179 (2016), searched; formulas from memory | the walk's own magnetic bands, tier 2's, formed before its run. The bands' mean squared speed at a quarter turn a cell is formed: `0.0189, 0.0189, 0.4557` cells² a frame² on 8 by 32 by 32 momenta (`model/charge_bands.mjs`), the estimate of tier 1's FQ3. A uniform quarter turn a half-cell plaquette is one whole turn a cell, and one frame repeated does not see it (`engine/kernel/briefs/CHARGE.md` part 2) |
| A4 | the twist's period | `2π / (q L)` in the uniform angle; in quarter turns, `k` with 4 dividing `q L k`; on side 6 at charge 3, `k = 2` and not `k = 1`: once round the side the two fields of charges 3 and −3 come back at `k = 0` and `k = 2` and as minus themselves at `k = 1` and `k = 3` | `LinkField.twist_period` with `phase_period`; `LinkKernel.words_turn_nothing_iff`, `twist_gate_side_six`, `twist_gate_differs_side_six`, `gate_round_none`, `gate_round_one`, `gate_round_two`, `gate_round_three`; the brief's script `round`, 8, −8, 8 and −8 times the start in `model/charge_model.out.txt` | none: an identity |
| A5 | fermion pairs from a uniform electric field | rate of pairs a volume `(eE)² / (4π³) · exp(−π m² / eE)`; the decay rate of the vacuum sums `exp(−n π m² / eE) / n²` | Cohen and McGady, Phys. Rev. D 78, 036008 (2008), searched; journal details from memory | needs the sea: row C |
| B1 | the plasma frequency | `ω_p² = n e² / (ε₀ m)`; small `k`: `ω² = ω_p² + 3 k² v_th²` | Bohm and Gross, Phys. Rev. 75, 1851 (1949), from memory | the walk's band is not a parabola: the dispersion relation on `A1`'s band is formed first, and its root is the bar |
| B2 | Landau damping, Maxwellian | least damped root, in `ω_p`: `1.1598465 − 0.0126204 i` at `k λ_D = 0.3`; `1.2850570 − 0.0661280 i` at `0.4`; `1.4156619 − 0.1533595 i` at `0.5` | computed from `1 + (1 + z Z(z)) / (k λ_D)² = 0` by `twin/plasma_roots.mjs`: each root solves the relation to `2e-15`, and to `5e-13` with `Z` formed by its differential equation; twelve digits in `twin/REFERENCE.md` | as B1 |
| B3 | two equal cold streams at `+v` and `−v` | largest growth `ω_p / (2 sqrt 2) = 0.353553 ω_p` at `k v = sqrt(3/8) ω_p`, with `ω_p` that of both streams together | closed form, from `1 = (ω_p² / 2) (1/(ω − k v)² + 1/(ω + k v)²)`; `twin/plasma_roots.mjs`, the relation at it `1.1e-16` | as B1 |
| B4 | Weibel, bi-Maxwellian | growth `0.0278371 ω_p` at `k = 1.25`, `σ₁ = 0.02 / sqrt 2`, `σ₂ = sqrt 12 σ₁` | computed from `ω² = k² + 1 − (σ₂/σ₁)² (1 + z Z(z))` by `twin/plasma_roots.mjs`, the relation at the root `3.6e-15`; Kraus, Kormann, Morrison and Sonnendrücker, J. Plasma Phys. 83, 905830401 (2017) print `0.02784`, searched | as B1 |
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
| B11 | the Ward gate on the instrument, with the dropped-contact plant and the twist average | proved: one walker's density and current do not see the transformation, and a pair's density does not (`LinkJoin.pair_ward_density`); the curvature's average over a period of the twist is zero (`LinkTwist.phase_curvature_average_zero`); one step's response to one link's angle is the current through it (`LinkJoin.current_is_response`). Owed: the identity for the response `K_μν` of a whole beat with its contact term at an allowed momentum, and the run. The nearest instrument's host pins a module that has since moved: `conformance/unify/rca_gauge_cone1/contact.mjs` 9 names `a426bb25`, and `engine/kernel/kernel_contact_simd.wasm` is `26966504` since the reader tier's amendment 1 (`conformance/unify/reader_tier/AMEND1_REPORT.md` 111) |
| B17a | the source `B_w`, the convention document, continuity at rounding on `L = 6` to `24` | the derivation and the normalisation are proved; the run is owed |
| A10 | whether the encounter keeps the pair's total charge | two conditions: in given angles, that the contact's map commutes with the pair's total turn (`LinkField.contact_covariant_iff`); with the links' own field, for a linear contact over finitely many labels and the numbers read off the constraint, that it keeps the total (`LinkJoin.labelContact_commutes_iff`). The exchange of the two walkers' labels meets both (`LinkJoin.exchange_keepsPair`). For a relabelling they are one at the phase with real angles (`LinkJoin.relabel_keepsPair_phase`); at the quarter turns the first is the second modulo four thirds (`LinkJoin.relabel_passes_quarter_iff`) |
| campaign 90, issue #559 | whether a word is a label on a field or a corner of one | open; `LinkJoin.cornerWave_step` and `gaugeField_pattern`: for a spin rule and a charge's action that pass complex numbers, as the kernel's do, in every field on the links the field at a corner of the zone steps to the corner's wave on the two parts of the field's own step in the same links, and the transformation does not see the wave, so an on-site link field gives every corner of one field that field's charge |
| A9a, A9b, A14, A11, B5, B9 | the sea and the pole: tier 5 | blocked, as `GANTT.md` has them |
