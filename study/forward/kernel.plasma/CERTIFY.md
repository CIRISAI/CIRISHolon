# What a plasma tier of the kernel is certified against

Written 2026-12-29 from step 2's readers (`SOUNDNESS.tsv` beside this file is step 3's check of what they found,
against `main` at `cba3dae1`) and from the Lean of the same date (`conformance/unify/LINK_FIELD_PAID.md`). It is a plan's table and no result. Every
number from outside the repository carries how it was checked: "searched" means a search on 2026-12-29 confirmed the
citation or the value from an abstract or a summary; "from memory" means it was not confirmed; "computed" means it was
computed by a script, with its residual. Of part 4, rows A2, A2b, B2, B3 and B4 are formed by the scripts of `twin/`,
each named in its row, and C1's `1 / sqrt π` by `twin/plasma_roots.mjs`; a cloud session computed the same numbers
with its own programs and agrees to the digits printed (`twin/REFERENCE.md`). A5, C1's literature values and C2 were
not recomputed and are left as they stood. `model/` and `twin/` are the folders beside this file. Every theorem this
table names is in a file the root imports, and CI's Lean job passed on them at `5b80800bc`. No paper was opened in
full: the hosts were not reachable from the session. A search is not proof of absence.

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

The density is one the spin rule splits and the charge's action keeps; under the kernel's rule and quarter turns the
squared norm of the value is such a density (`LinkKernel.pauli_splits`, `quarter_invariant`).

| gate | the identity | theorem | planted fault that must be caught |
|---|---|---|---|
| the transformation | sites and links transformed together commute with every list of sub-steps, of on-site reads that commute with the charge's action, and of twice the turn of a read whose hops carry the link (with the turn itself where the action passes complex numbers); with ENCOUNTER-1's rule for two walkers, its meeting included, put on words that it leaves as they are and that carry whole-number charges; and at any number of walkers with every rule where they stand that commutes with the angles equal for walkers on one site, which every rule that leaves the words as they are and passes complex numbers does; every beat made of such moves, each its own, passes, and each walker's read built of hops is one where the share it takes passes; and in a field that changes from sub-step to sub-step, the sites with links in time, the transformation by a function of the sites and the time passes | `LinkField.linkRun_gauge`, `covariant_list`; with the read's own hops `LinkTurn.covariant_twiceTurn`, `covariant_turn`; for the encounter `LinkMeet.encounter_gauge_words` on the grid, `torusEncounter_gauge` on a torus of every side; for any number of walkers `LinkCrew.crew_gauge`, `crewRule_covariant_iff`, `crew_gauge_words`, `moves_gauge`, `read_passes`; in a field that changes `LinkTime.time_gauge` | the links left untransformed, under a site function whose angles at a step's two ends act differently (`LinkField.links_needed`, `LinkJoin.links_needed_both`, `sites_alone_fail`; four quarter turns a half-cell are no such function, `sites_alone_pass_four`); the read's hops left bare, under a site function whose angles at the two ends of its hop act differently (`LinkTurn.turn_off_the_link`); the links in time left as they were, under a function that changes from sub-step to sub-step (`LinkTime.time_gauge_planted`), and that is not the same two links on along every axis (`left_unseen`; on side 2 every function is, `side_two`) |
| the law | the change of the charge at a site is minus the divergence of the current, in every link field | `LinkField.coupled_local_law`, `WordCurrent.word_local_law` | the current formed after the sub-step |
| the current is the link's response | turning one link turns exactly the parts the current counts, and the current is the sum over those parts of the turn one unit of angle gives the part times the part's density; with the phase for the charge, a spin rule whose two parts pass complex numbers and are orthogonal, and the angle `θ` more on one link, the imaginary part of the step's overlap with the step in the changed links, summed over the sites where those parts arrive, is `sin θ` times the current of the norm density through that link, it is zero at every other site, and the sum's derivative at zero is the current; the travel takes that current off the ledger, link by link, by its definition | `LinkField.link_turns_what_current_counts`, `LinkJoin.current_counts_turns`; `LinkJoin.current_is_response`, `overlap_im_off`, `current_is_derivative`; `LinkField.travel` | a part counted on the wrong link; a deposit wrong by a closed loop, which the residual does not see |
| Gauss | the residual is unchanged by the sub-step with its deposit, by any curl laid on the links' field, by any change of the angles, by any read that keeps the density | `LinkField.gauss_kept`, `keepsGauss_ampere`, `keepsGauss_faraday`, `keepsGauss_read`, `keepsGauss_list`; in whole numbers, with the values doubled and the ledger times 4, the residual is 4 times what it was (`LinkLedger.gauss_kept_scaled`, `LinkKernel.kernel_gauss_doubled`; unchanged along the third axis, `kernel_gauss_plain`) and the ledger's entries stay whole numbers (`whole_ledger_xy`, `whole_ledger_z`) | the deposit left off (`LinkField.gauss_without_deposit` gives what the residual then reads) |
| the constraint with the links' own momentum | the travel's sub-steps and the beat with its reads commute with the multiplication by every function of the Gauss constraint that is additive and passes the spin rule, the share's number and the on-site read. For a charge counted in whole numbers the transformation of the first row is such a multiplication, by the turn its site function reads off the Gauss function: on every wave of angles and for every site function that vanish off finite sets, at a field on finitely many links for any angles and any site function, and on a finite torus with nothing asked. A pair's beat commutes with it for a contact that commutes with the function at the shared site; for the numbers read off the constraint and a linear contact over finitely many labels that is exactly keeping the total charge there, a contact that hands charge over included. ENCOUNTER-1's two walkers commute with every number read off the constraint, and so does any number of walkers with every number read off theirs: under every rule that leaves the words as they are and passes complex numbers, and under a linear rule over finitely many words exactly when it keeps the charge held at each site. The turn a site function reads off it sees the total through the action alone, so a relabelling passes those turns exactly when the action turns the new total as the old, at the quarter turns for a third exactly when it moves the total by a multiple of four thirds; the whole number is the ledger's | `LinkGauss.fluxBeat_gaussMul`, `pairBeat_commutes_gauss`; `LinkJoin.fluxBeatRead_gaussMul`, `gauge_is_gaussMul`, `gauss_generates_gauge`, `gauge_is_gaussMul_fin`, `gauss_generates_gauge_fin`, `labelBeat_commutes_gauss`, `labelContact_commutes_iff`, `relabel_keepsTotal_iff`, `exchange_keepsTotal`, `relabel_passes_all_iff`, `relabel_passes_quarter_all_iff`, `fourSwap_passes_quarter`, `fourSwap_not_keepsTotal`, `fourSwap_sector_ne`; `LinkMeet.encounter_commutes_gauss`, `torusFlux_commutes_gauss`, `twave_gauge`; `LinkCrew.wordwise_commutes`, `crewFluxRule_commutes_iff`, `crew_commutes_gauss`, `crewWave_gauge` | the string of field left off a part's links; a hand-over that does not keep the sum of the two charges; a relabelling that moves the total by four thirds, which passes every turn the site functions read off the constraint in quarter turns, and which the ledger's residual alone convicts |
| the Ward identity | a density the charge keeps, and its current, do not see the transformation; in a pure gauge they are the free walk's; a pair's density that both charges keep does not see it either, where each walker's rule and charge commute with the other's charge and the reads and the contact pass the pair's turns. Under the phase, with one unit of the charge on every component and on-site reads that are each one complex-linear map, the same at every site, the energy of a filled sea on a torus is the same in a field on its links and in that field with the change of a site function of the torus added, at every allowed wave number and amplitude, so its response to such a change is zero, the contact term in it; and a wave along its own axis, at a wave number that is not zero, leaves that energy at its value at every amplitude. The levels of any number of walkers that meet under a rule that passes their turns hold both, and so do those of each kind of state that an exchange tells apart, where alike walkers with one table of charges all hop at every sub-step. In a field that changes in time, the sites with links in time, from a start transformed by the function as it starts, the change of a function of the sites and the time moves, under a rule that passes the walkers' turns, no read of theirs that the transformation leaves as it is, at the phase their densities and the parts of their currents among them; and from that start, at every wave number `q` of the torus and every frequency `Ω`, a wave of size `s sin(q/2)` on the links along its own axis does to such a read what a wave of size `s sin(Ω/2)` on the links in time does from the start as it is | `LinkField.ward_density`, `current_gauge`, `ward_pure`, `linkRun_pureGauge`; `LinkJoin.pair_ward_density`; `LinkSea.sea_ward`, `sea_ward_wave`, `sea_ward_response`, `sea_lengthwise_wave`; `LinkCrew.crew_level`, `crew_lengthwise`, `kindLevels_gauge`, `kindLevels_lengthwise`; in a field that changes `LinkTime.time_ward`, `wave_for_wave`, `wave_by_beats`, `uniform_time` | the contact term left out of the response, at second order; the links in time left as they were (`LinkTime.time_gauge_planted`); an encounter that moves a charge between two words, which a wave along its own axis then sees (`LinkSea.moved_lengthwise`); a contact whose map at a shared site does not commute with the pair's total turn (`LinkField.contact_covariant_iff`) |
| the twist | a uniform angle is a transformation of the torus exactly when `L` times it turns nothing; the walks of the torus at `θ` and `θ + θ₀`, where `L θ₀` turns nothing, are conjugate and, for an action that passes complex numbers, have the same levels; for every read the ramp's dress leaves unchanged, the energy of a filled sea among them, the second differences sum to zero over one period, and under the phase with real angles, for such a read that is real and whose derivative in the twist is differentiable with a continuous second derivative, the second derivative integrates to zero over one period; on side 6 one quarter turn is told from none, on one hop of the side for a field of one unit of the charge and on three of the tier's own steps for the gate's two fields, by the sign of the whole walk, which on the one hop no read even in the value sees | `LinkField.ramp_dress_period`, `uniform_removed_only`, `uniform_removed_only_act`, `twist_period`, `phase_period`, `phase_period_charge`; `LinkTwist.twist_read_period`, `twist_sum_zero`, `twistLevelEquiv`, `phase_curvature_average_zero`; in quarter turns `LinkKernel.kernel_twist_period`, `words_turn_nothing_iff`, `twist_one_differs_side_six`, `side_six_returns_iff`, `side_six_even_read`, `gate_round_one`, `gate_round_differs`, `gate_stored_one`; at a read with curvature `LinkKernel.twist_curvature_at_levelRead`; for the sea `LinkSea.dressBlind_levelSum`, `seaAt_period`, `sea_differences_sum_zero`, `sea_curvature_average_zero`; for the levels of any number of walkers `LinkCrew.crew_twist_period`, and of each kind of state of alike walkers `kindLevels_twist` | a twist that is not a period, on a walk that goes round the torus; a sum over less or more than one period; an encounter that moves a charge between two words, which takes the period away (`LinkSea.moved_no_period`) |
| closure | a field of finite reach on `Z³` closes on a neutral set; the charge in a block is the field through its faces; inner faces cancel; a torus holds a neutral total, and the step keeps each field's total over the torus | `LinkField.closed_is_neutral`; `LinkLedger.charge_of_region`, `flux_of_union`, `torus_neutral`; `LinkKernel.torus_total_linkHop`, `torus_total_linkRun` | a face left out of a block's sum; a part that leaves the torus through one side and does not come in through the opposite one |
| the hands | each hand's set of the sixteen is neutral, in the charge and in its cube | `WordCurrent.each_hand_neutral`; `CornerHands.beat_passes` | the frame's hand in place of the beat's |

The joint gauge-cone run read its static Ward zero red, `K_xx(0,0) = −136.23` against `1e-11` at `L = 6`
(`conformance/unify/RCA_GAUGE_CONE1_RESULTS.md` 13 to 24). Its amendment 1, committed before the instrument existed,
reads `K_xx(0,0)` as the twist's curvature (`RCA_GAUGE_CONE1_AMENDMENT1.md` 27); the twist-averaged run is owed, and
the comparison of `−136.23` with the staked bar is disputed and waits for a person (`GANTT.md`, B11). `K_xx(0,0)` is defined there as the second derivative of the
sea's energy in the twist, divided by the number of sites, and a finite second difference is its check (21, 27 and 30
of the amendment). Lean has that energy, the sum of the walk's negative quasienergies, and the run's own beat
(`LinkSea.seaEnergy`, `rcaBeat`). Four things are proved of them:

- **The value at twist zero is a number of the walk.** A uniform angle that is no period is not the change of a site
  function (`LinkField.uniform_removed_only`). On one sea with a gap, that of two hops of `n` along one axis with one
  rotation by `m` between them in the plane of the two spin parts the hop sends forward and back, on the torus of side
  `N = 2n`, `sin m` not zero, the curvature at twist zero along that axis is `−N⁵ cos m / |sin m|` for the whole torus,
  `−N² cos m / |sin m|` a site (`LinkSea.gapped_sea_curvature`). A value there that is not zero convicts nothing. Three
  more of the run's gates are another matter and stay red: the three axes alike (G-GC1), the check at each `k` (G-GC1b,
  worst `0.561` against `1e-7`) and the magnetic stiffness `Z_B`, above zero and steady (G-GC2).
- **The differences average to zero.** The energy has the period `2π/n` in the twist, at every strength of the run's
  encounter, so its second differences over one period sum to zero, with no smoothness asked (`LinkSea.rcaSea_period`,
  `rcaSea_differences`). The sum telescopes: what it says of the energy is the period.
- **The second derivative averages to zero where the energy is smooth** (`LinkSea.sea_curvature_average_zero`). On the
  same two hops with the inverse rotation after the second, `cos m` above zero, the levels meet at the sea's edge at
  twist zero and nowhere else in the period (`meeting_only_at_zero`): the energy has a corner there and the second
  derivative integrates to `2 N⁴ cos m` (`meeting_corner`, `meeting_sea_curvature`). On the run's beat a level is on the cut at `π` at half the
  period on side 6 (`rca_cut_at_half_period`), so the average is taken in differences.
- **A wave along its own axis moves nothing.** At every allowed wave number that is not zero it leaves the run's
  energy at its value at every amplitude (`LinkSea.rcaSea_lengthwise`).

The period, the differences and the wave along its own axis hold for the beat of the run's repeat too, with the
encounter at Lean's places (`LinkSea.rcaPlaces_sea`, whose period gives the differences). The run's `K_xx(0, q)`, −136.09 at `q = 0.001` on side 6
(`conformance/unify/rca_gauge_cone1/run_2026-12-15.out`), is the response to a field on one axis's links that varies
across that axis. It is the change of no site function, and none of these identities makes it zero.

So the gate that is an identity has three parts for the static response: the energy unchanged when the change of a
site function of the torus is added to any field on its links; the energy unchanged by a wave along its own axis, at
every wave number that is not zero and every amplitude; and the energy at a twist the same as at that twist and one
period `2π/n` more, each formed by itself. A gate that forms the energy at `N` twists and closes the list into a ring
gets zero for the sum of its differences whatever the numbers are. An encounter that moves a charge between two words
is a planted fault for the second and the third, proved on one beat (`LinkSea.moved_lengthwise`, `moved_no_period`).
At any number of walkers that meet under a rule that passes their turns the levels hold the same three
(`LinkCrew.crew_level`, `crew_lengthwise`, `crew_twist_period`), and so do those of each kind of state where alike
walkers with one table of charges all hop at every sub-step (`kindLevels_gauge`, `kindLevels_lengthwise`,
`kindLevels_twist`), so they are the checks at any density.

An instrument that reads at a frequency has the identity too, at any number of walkers that meet under a rule that
passes their turns (`LinkTime`). Give the sites links in time: between one sub-step and the next each walker is turned
by its charge through the angle of the site it stands on. Then the gate has three parts more, for a read that the
transformation leaves as it is, at the phase a density or a part of a current:

- **A function's change moves nothing.** From a start transformed by the function as it starts, or for a function that
  is zero at the start, the function's change along the links with its change in time on the links in time moves no
  such read, at every amplitude and every frequency (`LinkTime.time_ward`).
- **Two waves have one answer.** Take the wave of the sites `(s/2) sin(q·y − Ω t)`. From the start that this wave, as
  it starts, transforms, its change on the links, `s sin(q_a/2) cos(q·y + q_a/2 − Ω t)` along each axis `a`, does to
  the read what the wave `s sin(Ω/2) cos(q·y − Ω t − Ω/2)` on the links in time does from the start as it is, at every
  amplitude `s` (`LinkTime.wave_for_wave`; with the links held through each beat, `wave_by_beats`). So for a wave along
  one axis the slopes, at the amplitude zero, of the answers to two waves of one size stand as `sin(Ω/2)` to
  `sin(q/2)`. At a size that is not small the answers themselves do not.
- **An angle in time the same at every site moves nothing** (`LinkTime.uniform_time`).

Each answer is formed by itself. The stake of RCA-GAUGE-CONE-1 couples the angle in time as `A₀`, by `ω → ω − A₀`; at a
unit charge that `A₀` is minus the angle summed over the beat (`LinkTime.walk_equation`), so a gate that enters the
wave in time as `A₀` turns its sign. What B8 and B10 read is the answer to a field that is no function's change, and it
is a number of the walk that the run gives. B8's pole and B10's `Z_E` are read from a field with an electric part.
`Z_B` is read from a crosswise wave at rest, which has no electric part and has an angle round a face that no
function's change has (`still_electrics`, `slope_face`).

The planted faults of these three, and where each shows. The contact term is the beat's own change at second order in
the links' angles. What of it moves a level comes from the pairs of the beat's hops; a hop's own second order is in it
too and moves none (`V2` in `conformance/unify/rca_gauge_cone1/legacy.mjs`, 199 to 204 and 223 to 238). A kept read
does not hold it at first order, so its drop is planted for the first part at second order. The links in time left as
they were are planted for the first two parts at first order. Both ask for a wave number whose angle a site is neither
zero nor half a turn along at least one axis, so for a side of at least 3: for hops with rules after them that pass
every turn of the crew no read of a value that the turns keep shows the second fault anywhere else, after any number of
sub-steps (`left_unseen`, `side_two`, `half_side_wave`). It asks besides for a frequency that is no whole number of turns from one change of the links to
the next. With the links held through each beat it asks for two beats or more, since the last links in time have no
sub-step after them. On side 4, with no field on the links but the function's change, it asks for a rule after the
hops too: there each frame of the beat's hops alone, in no field, is a shift by two half-cells along every axis, and no
density sees a phase laid between two shifts. For the third part the fault is an angle in time that differs from site
to site (`site_time_planted`).

Two points for the instrument. A hop of two half-cells crosses two links, and the identities hold when it gathers their
angles one by one (`LinkField.along`); the run's own static instrument (`conformance/unify/rca_gauge_cone1/legacy.mjs`,
`staticAt`) enters the wave at one site with the hop's whole weight, which is exact for a field that varies across the
hop's axis and not for one along it. And at twist zero the beat of the run of 2026-12-15 has levels on the sea's edge
at sides 12 and 24 (`conformance/unify/RCA_GAUGE_CONE1_RESULTS.md`, "occupation at the cut"), where the second
derivative of the sea's energy is not defined, so there the static plant of the contact term takes a twist
(`conformance/unify/LINK_FIELD_PAID.md`, finding 2).

## 3. The tiers, and what each is held to

| tier | what it carries | held to | owed before it |
|---|---|---|---|
| 1. charge on the links (`engine/kernel/briefs/CHARGE.md`) | the walk in quarter-turn links, several word charges, a ledger in whole numbers, to 28 halving sub-steps and the ledger's own bound in i64, whichever a run meets first | of part 2, by bits and exact zeros: the transformation, the law, the current as the ledger's change on every link, Gauss, the twist as a period on side 6 and as the sign of the fields once round it (`round`, `LinkKernel.gate_round_one`), and the hands' charge lists; closure in the referee's own test file, since a block's sum adds nothing to the residual at every site; S1's walk with every link 0. The Ward identity is B11's run, as is the twist's average; the links' own momentum and the pair's contact are later tiers' | the research lead's word on the brief |
| 2. the long run | rounded amplitudes, links of any angle, the same ledger laid in whole numbers from rounded deposits, as `briefs/FLOW.md` lays mass | part 2 with the ledger exact and the transformation at a derived rounding bar; part 4, rows A, the magnetic bands of A3 among them: tier 1's seven frames do not resolve a band | tier 1 |
| 3. the links' own step | the curl term and the change of a link's angle from its field | part 2. Gauss and closure hold for every such step (`LinkField.keepsGauss_ampere`, `keepsGauss_faraday`). The transformation is a condition on the step: a curl term passes exactly when its curl is the same on the transformed state, the sites and the links together, and a change of the angles exactly when its rule transforms as the angles do (`LinkJoin.ampere_gauge_iff`, `faraday_gauge_iff`); a step that sets every angle to zero keeps Gauss's law and breaks the transformation at every state, for every site function that differs across a link (`reset_keeps_gauss`, `reset_not_covariant_at`). Part 4, rows B | B7b: whether the link has dynamics of its own or an action induced by matter |
| 4. the fold | like blocks held once, the window walked anywhere | the ledger closed at every level (`flux_of_union`); the far corner's records equal the origin's by bits, as S5w's | tier 2; for a force across blocks, tier 3 |
| 5. the sea and the encounter | the filled state and the walkers' own contact | first part 2's checks, three on the sea's energy and three at a frequency; then the pole and the response of B5 to B11; part 4, rows C | A9a, A9b, A10, A14, A11. For ENCOUNTER-1's rule the transformation and the constraint are proved with its meeting included (`LinkMeet.torusEncounter_gauge`, `torusFlux_commutes_gauss`), and at any number of walkers for every rule that leaves the words as they are and passes complex numbers, and for every linear rule over finitely many words that hands charge on and keeps what each site holds (`LinkCrew.crew_gauge_words`, `wordwise_commutes`, `crewFluxRule_commutes_iff`, `keepsHeld_keepsCrew`), with a read built of hops for each walker where its share passes (`read_passes`, `crewFluxRead_mul`). Owed is a choice: which rule at every occupancy, whether it moves a charge, and which kind of state |

## 4. Known answers

Rows A need no force between charges. Rows B need the links' own step. Rows C need the sea.

| row | answer | value and regime | source, and how checked | first measurement on the walk |
|---|---|---|---|---|
| A1 | the free band, one frame repeated | `cos ω = cos k₁ cos k₂ cos k₃`, `k` a cell | `SPEC_S1.md` 29 to 33; `StraightLine.wave_frame_re` 1286, proved (the bound on its slope is `OffsetWalk.speed_bound` 139) | none: pinned |
| A2 | the spread with no field, one frame repeated | `V = 0.157947420952808` cells² a frame² on three axes; the packet's second moments at frame 13 sit 0.5 %, 1.1 % and 2.3 % above it. In closed form `V = 1 − 2K²/π² − 1/(2K²) = 0.1579474209528262`, `K = K(1/√2) = Γ(1/4)² / (4 √π)`; the pin, the referee's cubature at order 64, is `1.8e-14` under it | `S1_RESULTS.md`, measured, met. The closed form: `twin/spread_closed_form.mjs`, computed on three legs that agree to `1.2e-15`, its derivation in `twin/REFERENCE.md`; three searches did not find it, and of the credited paper only Section 5.4 has been read (`PRIOR_ART.md`, row C1) | none: pinned |
| A2b | the spread with no field, the beat | `VP = 0.0659894947195571`, the pin: by `SPEC_S1P.md` 34 the midpoint value at 192 points an axis, with a stated error of one part in a thousand. The zone's mean, converged: `0.0659869118` cells² a frame², the last digit ±2, so the pin is `3.9e-5` of itself above it and `VP / V` is `0.417778` there | `S1P_RESULTS.md` 24 and 56, measured. The converged value: `twin/beat_spread.mjs`, computed, with the cone points integrated in patches; the same code gives row A2's closed form to `5e-14`; `twin/beat_midpoint.mjs` gives the record's two table values | none for S1P: its gates stand on the pin. A tier that reads a spread against the beat's band mean compares with the converged value |
| A3 | Landau levels of a massless Dirac particle | `E_n = ±sqrt(2 n e B + p_z²)`, degeneracy `e B / 2π` an area, continuum, small flux a plaquette | textbook; walks in a magnetic field: Arnault and Debbasch, Physica A 443, 179 (2016), searched; formulas from memory | the walk's own magnetic bands, tier 2's, formed before its run. The bands' mean squared speed at a quarter turn a cell is formed: `0.0189, 0.0189, 0.4557` cells² a frame² on 8 by 32 by 32 momenta (`model/charge_bands.mjs`), the estimate of tier 1's FQ3. A uniform quarter turn a half-cell plaquette is one whole turn a cell, and one frame repeated does not see it (`engine/kernel/briefs/CHARGE.md` part 2) |
| A4 | the twist's period | `2π / (q L)` in the uniform angle; in quarter turns, `k` with 4 dividing `q L k`; on side 6 at charge 3, `k = 2` and not `k = 1`: once round the side the two fields of charges 3 and −3 come back at `k = 0` and `k = 2` and as minus themselves at `k = 1` and `k = 3` | `LinkField.twist_period` with `phase_period_charge`, `phase_period_charge_only`; `LinkKernel.words_turn_nothing_iff`, `twist_gate_side_six`, `twist_gate_differs_side_six`, `gate_round_none`, `gate_round_one`, `gate_round_two`, `gate_round_three`; the brief's script `round`, 8, −8, 8 and −8 times the start (`LinkKernel.gate_stored_none`, `gate_stored_one`, `gate_stored_two`, `gate_stored_three`; `model/charge_model.out.txt`) | none: an identity |
| A5 | fermion pairs from a uniform electric field | rate of pairs a volume `(eE)² / (4π³) · exp(−π m² / eE)`; the decay rate of the vacuum sums `exp(−n π m² / eE) / n²` | Cohen and McGady, Phys. Rev. D 78, 036008 (2008), searched; journal details from memory | needs the sea: row C |
| B1 | the plasma frequency | `ω_p² = n e² / (ε₀ m)`; small `k`: `ω² = ω_p² + 3 k² v_th²` | Bohm and Gross, Phys. Rev. 75, 1851 (1949), from memory | the walk's band is not a parabola: the dispersion relation on `A1`'s band is formed first, and its root is the bar |
| B2 | Landau damping, Maxwellian | least damped root, in `ω_p`: `1.1598465 − 0.0126204 i` at `k λ_D = 0.3`; `1.2850570 − 0.0661280 i` at `0.4`; `1.4156619 − 0.1533595 i` at `0.5` | computed from `1 + (1 + z Z(z)) / (k λ_D)² = 0` by `twin/plasma_roots.mjs`: each root solves the relation to `2e-15`, and to `5e-13` with `Z` formed by its differential equation; twelve digits in `twin/REFERENCE.md` | as B1 |
| B3 | two equal cold streams at `+v` and `−v` | largest growth `ω_p / (2 sqrt 2) = 0.353553 ω_p` at `k v = sqrt(3/8) ω_p`, with `ω_p` that of both streams together | closed form, from `1 = (ω_p² / 2) (1/(ω − k v)² + 1/(ω + k v)²)`; `twin/plasma_roots.mjs`, the relation at it `1.1e-16` | as B1 |
| B4 | Weibel, bi-Maxwellian | growth `0.0278371 ω_p` at `k = 1.25`, `σ₁ = 0.02 / sqrt 2`, `σ₂ = sqrt 12 σ₁` | computed from `ω² = k² + 1 − (σ₂/σ₁)² (1 + z Z(z))` by `twin/plasma_roots.mjs`, the relation at the root `3.6e-15`; Kraus, Kormann, Morrison and Sonnendrücker, J. Plasma Phys. 83, 905830401 (2017) print `0.02784`, searched | as B1 |
| B5 | Debye mass of one massless Dirac species | `m_D² = e² (T² / 3 + μ² / π²)`, `ω_p = m_D / sqrt 3` | Le Bellac, Thermal Field Theory (1996); the `μ = 0` values searched, the `μ` term from memory | for states of one hand each, `m_D² = e² Σ q² (T² / 6 + μ² / (2π²))`: half a Dirac species' share a state. The sixteen's sum of squared charges is `16/3` (`WordCurrent.sixteen_squares`, 192 in sixths squared), so `8/9 e² T²` at `μ = 0`, by hand; `16/3` put into the Dirac row is twice too much. That the sixteen are sixteen species of one hand is an identification, and the count of cones one field of the walk carries waits on campaign 90: the beat has 36 nodes, eight of them at the corners, with both hands among those. Both are fixed before any bar |
| C1 | the massless Schwinger boson, one space direction | `M / g = 1 / sqrt π = 0.5641896`; lattice `0.56419(4)` | Schwinger, Phys. Rev. 128, 2425 (1962); Byrnes, Sriganesh, Bursill and Hamer, Phys. Rev. D 66, 013002 (2002), in `PRIOR_ART.md`, row "Schwinger-model DMRG/MPS precision". The repository's own chain reads `0.553116`, 2.0 % away (`conformance/crystal/SCHWINGER3_RESULTS.md`) | none in three directions |
| C2 | the anomaly | each hand gains or loses `e² E·B / (4π²)` a volume and time; chiral magnetic current `e² μ₅ B / (2π²)` | Adler, Phys. Rev. 177, 2426 (1969); Nielsen and Ninomiya, Phys. Lett. B 130, 389 (1983); Fukushima, Kharzeev and Warringa, Phys. Rev. D 78, 074033 (2008); coefficients from memory | the squared charge summed with each state's hand as its sign is `−48` in sixths squared, `−4/3` (`WordCurrent.hand_charge_square`): the coefficient the hand's own count carries. The rate is not derived |

## 5. The incumbents' marks

| what | mark | who, and how checked |
|---|---|---|
| charge conservation in a particle code | the discrete continuity equation holds exactly, so Gauss's law stays at its starting value up to rounding | Villasenor and Buneman, Comput. Phys. Commun. 69, 306 (1992); Esirkepov (2001); searched |
| charge and energy together | both to rounding at any implicit time step, one direction, electrostatic | Chen, Chacón and Barnes, J. Comput. Phys. 230, 7018 (2011), searched; page from memory |
| structure kept | exact charge conservation, `div B` and Gauss kept, energy bounded | Kraus and others, GEMPIC (2017), searched; its residual and energy error not found |
| size | 111.3 trillion particles on 25.7 billion cells | Xiao and others, SC21, searched |
| rate | `1.1e13` updates a second on Frontier; a grid of `8.5e10` nodes. For the tokamak run of the row above a search summary gives `2.86e13` particle steps a second, and does not say of which of its runs: that paper is to be opened before a rate is set as a bar | Fedeli, Huebl and others, the 2022 Gordon Bell Prize, from summaries |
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
referee (`CAMPAIGNS.md`, ONE-READ-1). Beside the kernel, the engine's quantum virtual machine holds the surface code
at distance 221 exactly: 97,681 qubits and 195,360 measurements in one shot of four rounds, seven of seven checks
passed (`conformance/bigqvm/flagship_d221.json`). At that distance, on three rounds and five runs each on cores 16 to
23 of one machine, the medians are 31.08 s on one shard and 35.78 s for Stim 1.16.0 (Gidney, Quantum 5, 497 (2021),
credited at `engine/crates/holon/src/coltableau.rs` 4) on the identical circuit
(`conformance/bigqvm/MESH_CLIFFORD_RESULTS.md` 387); one of the five one-shard runs, at 35.84 s, lies inside Stim's
range of 35.54 to 36.62 s (`conformance/bigqvm/mesh_h2h_ecore.json`). Eight shards took 25.35 s, `0.71` of Stim,
against a staked bar of half (the same line of the results). On a circuit of 1,000 qubits with 28 T gates it gives an
exact amplitude (`conformance/BENCHMARKS.md` 125).

**The unit of a fair mark.** A molecule of water, a macroparticle and a cell of phase space are different things.
Two units serve: sites of a neutral filling held with the ledger closed to the unit at every level and a window
walked at full resolution anywhere in it (tier 4, against 25.7 billion cells), and updates of a charged site a
second at a stated residual (tiers 1 and 2, against `1.1e13` at rounding, or the tokamak run's rate if it is higher).

**Not found joined in one instrument**, in the search summaries of about 35 works read on 2026-12-29, none of them
opened (`SOUNDNESS.tsv`): a step in three directions with links, a
Gauss residual of exactly zero in whole numbers, the balance of the anomaly from the fermions' own hands, replay
equal by bits, and the identities proved in Lean for the step that ships.

## 6. What is owed, by task

| task | what it gives a tier | state |
|---|---|---|
| B7b | the links' own step: tier 3 | blocked on B7a's remainder (A9a, A9b, A10, A14) and A13a. Gauss's law holds for every choice; the transformation restricts it, as tier 3's row says |
| B11 | the Ward gate on the instrument, with the dropped-contact plant and the twist average | blocked on B7a's remainder (A9a, A9b, A10, A14) and A8. Proved: one walker's density and current do not see the transformation, and neither does a pair's density that both charges keep, with each walker's rule and charge commuting with the other's charge and with reads and a contact that pass the pair's turns (`LinkJoin.pair_ward_density`); the static response of a filled sea under the phase, with one unit of the charge on every component and each on-site read one complex-linear map, the same at every site, has the Ward identity with its contact term at every allowed wave number, the beats of the run and of its repeat included, and its second differences over a period of the twist sum to zero (`LinkSea.sea_ward_response`, `sea_ward_wave`, `rcaSea_lengthwise`, `rcaSea_differences`, `rcaPlaces_sea`); so have the levels of any number of walkers that meet under a rule that passes their turns (`LinkCrew.crew_level`, `crew_lengthwise`, `crew_twist_period`), and those of each kind of state where alike walkers with one table of charges all hop at every sub-step (`kindLevels_gauge`, `kindLevels_lengthwise`, `kindLevels_twist`); with the phase for the charge and a spin rule whose two parts pass complex numbers and are orthogonal, one hop's response to one link's angle, its derivative at zero, is the current of the norm density through that link (`LinkJoin.current_is_response`, `current_is_derivative`). In a field that changes in time the identity holds at every wave number and frequency, for any number of walkers that meet under a rule that passes their turns and every read that the transformation leaves as it is, from a start that the transformation takes along (`LinkTime.time_ward`, `wave_for_wave`, `wave_by_beats`). Owed: the run. The nearest instrument's contact host stands in two copies in `conformance/unify/rca_gauge_cone1/`: `contact.mjs` 9 pins `a426bb25`, the module before the reader tier's amendment 1, and stops there; `contact_places_amend.mjs` 10 pins the present `26966504` (`conformance/unify/reader_tier/AMEND1_REPORT.md` 111), and its checks pass (`REPORT_AMEND1.md` 58) |
| B17a | the source `B_w`, the convention document, continuity at rounding on `L = 6` to `24` | the derivation for one step and one link, and the normalisation to a label's charge, are proved; the source `B_w`, the convention document and the run are owed, and the beat's response with its reads' current needs A9, A10 and A14 |
| A10 | whether a meeting moves a charge or acts on the copies | either answer has its test. ENCOUNTER-1's meeting is of one word; put on words that it leaves as they are, it passes the transformation and commutes with the constraint (`LinkMeet.encounter_gauge_words`, `encounter_commutes_gauss`), and so does every rule that leaves the words as they are and passes complex numbers, at any number of walkers, one that acts on a copy index among them (`LinkCrew.crew_gauge_words`, `wordwise_commutes`). A linear rule that moves a charge, at any number of walkers over finitely many words, commutes with the constraint exactly when it keeps the charge held at each site, and for whole-number charges it then passes the transformation (`LinkCrew.crewFluxRule_commutes_iff`, `keepsHeld_keepsCrew`). For a pair the test is two conditions: in given angles, that the contact's map commutes with the pair's total turn (`LinkField.contact_covariant_iff`); with the links' own field, for a linear contact over finitely many labels and the numbers read off the constraint, that it keeps the total (`LinkJoin.labelContact_commutes_iff`). The exchange of the two walkers' labels, where one table of charges serves both, meets both (`LinkJoin.exchange_keepsPair`, `swap_keepsTotal`). For a relabelling they are one at the phase with real angles (`LinkJoin.relabel_keepsPair_phase`); at the quarter turns for a third the first is the second modulo four thirds (`LinkJoin.relabel_keepsPair_quarter_iff`) |
| campaign 90, issue #559 | whether a word is a label on a field or a corner of one | open; `LinkJoin.cornerWave_step` and `gaugeField_pattern`: for a spin rule and a charge's action that pass complex numbers, as the kernel's do, in every field on the links the field at a corner of the zone steps to the corner's wave on the two parts of the field's own step in the same links, and the transformation does not see the wave, so an on-site link field gives every corner of one field that field's charge |
| A9a, A9b, A14, A11, B5, B9 | the sea and the pole: tier 5 | as `GANTT.md` has them: A9a is not started and waits on nothing, A9b waits on A9a, and A14, A11, B5 and B9 are blocked |
