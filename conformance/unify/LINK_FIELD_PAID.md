# The walk in a field on the links, paid in Lean, 2026-12-29

**CI's Lean job has not run on these files. It is the check, and until it passes at the commit that carries them nothing below is on the record as proved.** The job is `Object contract (Lean)` in `.github/workflows/verify.yml`: `lake build` of the root `CIRISHolon`, then `lake env lean Audit/AxiomAudit.lean`.

<<BUILD>>

The five files are `lean/CIRISHolon/LinkField.lean`, `LinkGauss.lean`, `WordCurrent.lean`, `LinkTurn.lean` and `LinkLedger.lean`. `lean/CIRISHolon.lean` imports them in that order, after `CornerHands`. `LinkField` imports `WalkCurrent`; `LinkGauss` and `LinkLedger` import `LinkField`; `WordCurrent` imports `LinkField` and `CornerHands`; `LinkTurn` imports `LinkField` and `LinkRead`. Each declares inside its own namespace. None has `sorry`, `native_decide` or a new axiom, and none concludes `True`.

They were written after their items were named and with no outcome written beforehand: in Study's terms every comparison here is sealed after. Every existing statement these cite is taken as true as generated.

## Counts

| outcome | items |
|---|---|
| proved as stated | 10 |
| proved with an added hypothesis, or in part | 4 |
| refuted | 0 |
| not attempted | 3 |
| not Lean (runs, identifications) | 4 |
| all | 21 |

"Proved as stated" says the Lean statement is the one the item asked for. It does not say CI has passed.

## The table

| item | what was owed | theorem (file) | outcome | added hypothesis, if any | one thing or the set | reader | leg and task it serves | risk in CI |
|---|---|---|---|---|---|---|---|---|
| L01 | The local gauge transformation on sites and links, for every field on the links and not for a site function's alone (B7a). | `linkHop_gauge`, `linkRun_gauge`, `covariant_list`, `linkHopPerm` (`LinkField.lean`) | proved as stated | None. | The set: the sites and the links together. `links_needed`: the sites alone pass a step only where the two ends' angles act alike. | An on-site read that commutes with the charge's action (`covariant_read`); the reader's own state is in no state space here. | B7a; B11 | Low: built here in the library. |
| L02 | That the read, built of the walk's hops, carries the link on them (`Paid0.unit_gauge`'s reader column), for every field on the links. | `covariant_carryFwd`, `covariant_carryBack`, `covariant_twiceTurn`, `covariant_turn`, `turn_off_the_link`, `dress_mulVec` (`LinkTurn.lean`) | proved as stated | `covariant_turn`: the charge's action is complex-linear. | The set: the read's hops with the walk's. `turn_off_the_link`: a read with bare hops shows the transformation. | The read is a map of the walk's own hops, applied once; kept or fresh does not enter. What the read takes (`LinkRead.taken`) is booked nowhere here. | B7a, "extending `LinkRead`"; `steelman.l805.link_read` | Low. |
| L03 | The same with two walkers and their contact (B7a, "contact included"). | `pairRun_gauge`, `contact_covariant_iff`, `contact_keepsPair_iff` (`LinkField.lean`) | proved with an added hypothesis | The contact keeps the pair's total charge (`KeepsPair`). `contact_covariant_iff` proves the hypothesis is also necessary. The encounter rule itself is not derived (A9b): the theorem holds for every contact that keeps the pair's charge. | The set: two walkers, the links, and the contact at a shared site. | Each walker's on-site read; the encounter's reader bits are not in the state. | B7a; A10's question, as one condition | Low. |
| L04 | The Gauss constraint the beat commutes with: `Paid0.unit_gauge`'s remainder, P27r. | `fluxHop_gaussMul`, `fluxRun_gaussMul`, `fluxBeat_gaussMul`, `fluxHop_gauge`, `sector_kept`, `fluxHopPerm` (`LinkGauss.lean`) | proved as stated | None. | The set: the walker's site and the links' own field in one amplitude. | An on-site read that commutes with the function of the constraint (`fluxRead_gaussMul`). | B7a; P27r | Low. |
| L05 | The same for a pair with its contact. | `pairHop1_mul`, `pairHop2_mul`, `contact_commutes`, `pairBeat_commutes_gauss`, `dressed_pair`, `bare_charge_sector` (`LinkGauss.lean`) | proved with an added hypothesis | The reads and the contact are maps at each pair of sites that commute with the function of the constraint. `Encounter.meet` and `Encounter.read` are of that form on their own carrier `Z_3^3`; the two carriers are not joined in Lean. | The set: the pair and the links' field. | As L03. | B7a; M-BARE-CHARGE, M-ELECTRIC-BASIS, M-NONBIJECTIVE-STEP | Low. |
| L06 | Gauss's law with the links' own field as a field: kept by the step with its deposit, by a curl on the links' field, by a change of the angles and by a read. | `gauss_kept`, `gauss_without_deposit`, `divL_curl`, `keepsGauss_travel`, `keepsGauss_ampere`, `keepsGauss_faraday`, `keepsGauss_read`, `keepsGauss_list`, `travel_gauge` (`LinkField.lean`) | proved as stated | The density splits over the spin rule and the charge's action keeps it; the read keeps the density. | The set: the field and the links' field. Neither alone keeps the residual. | A read that keeps the density (`WalkCurrent.Keeps`). | B7a; B7b, since every curl term and every change of the angles keeps it | Low. |
| L07 | A field of finite reach closes on a neutral set; the charge in a region is the field through its boundary; inner faces cancel. | `closed_is_neutral` (`LinkField.lean`); `flux_of_region`, `charge_of_region`, `flux_of_union` (`LinkLedger.lean`) | proved as stated | `closed_is_neutral`: the links' field vanishes off a finite set. | The set: a region and its boundary links. | None enters. | B7a; the kernel's ledger | Low. |
| L08 | The local conserved current, derived by differentiating every charged travel (B17a). | `link_turns_what_current_counts`, `turnFwd_add`, `turnBack_add`, `coupled_local_law`, `linkRun_local_law`, `total_linkRun` (`LinkField.lean`) | proved as stated | As L06. | One field's step with the links: the current is the step's response to one link. | As L06. | B17a; B5, B9, C5 | Low. |
| L09 | The current normalised to the word charges (B17a). | `wordCharge`, `linkHop_word`, `current_word`, `word_local_law`, `word_gauss_kept`, `wordDensity_single` (`WordCurrent.lean`) | proved with an added hypothesis, in part | The charge is a label on the field's components, one component a word (A9a's local state). The source `B_w`, the convention document and the continuity run on `L = 6` to `24` are not Lean. | The set of words in one link field. | As L06. | B17a; B17b | Low. |
| L10 | The Ward identity, exact at every order in the field on the links (B11). | `ward_density`, `ward_pure`, `current_gauge` (`LinkField.lean`) | proved as stated | As L06. | The field and the links together. | As L06. | B11; B8, B9, B10 | Low. |
| L11 | What the red static Ward zero is: the twist (B11). | `uniform_is_pure`, `ramp_period`, `uniform_walk`, `twisted`, `twist_period`, `twist_average_zero` (`LinkField.lean`) | proved as stated | None. | The set: the torus's fields and the uniform link. | None enters. | B11: the gate is pure gauges at `L θ = 0` and the second difference summed over one period | Low. |
| L12 | The sixteen's counts, hand by hand (B20). | `q6_table`, `hand_table`, `charge_in_thirds`, `each_hand_neutral`, `each_hand_squares`, `sixteen_neutral`, `sixteen_squares`, `hand_charge_square`, `hand_count`, `beat_passes_by_hand` (`WordCurrent.lean`) | proved with an added hypothesis, in part | None added; in part. The counts are proved. The rate at which a hand's own count changes in a field with `E·B` is not derived, and the interaction correspondence is not stated. | The set: sixteen states, and each hand's set. | None enters. | B20; `CornerHands` | Low: `decide` on sixteen states. |
| L13 | An on-site link field and the corners. | `global_gauge_translate` (`LinkField.lean`) | proved as stated | None. | One field: every corner of it. | None enters. | Campaign 90, issue #559 | Low. |
| L14 | What a kernel's ledger in whole numbers stands on. | `quarterCharge`, `quarter_values`, `quarter_period`, `invariant_quarter`, `gauss_scale`, `gauss_kept_scaled`, `gauss_zero_kept_scaled` (`LinkLedger.lean`); `phaseCharge`, `invariant_phase`, `twoComp_linear`, `twoComp_gauss_kept` (`LinkField.lean`) | proved as stated | `gauss_kept_scaled`: the on-site scaling multiplies the density by `k`. | The field and the ledger. | None enters. | `engine/kernel/briefs/CHARGE.md` | Low. |
| L15 | The links' own action: a curl term, the angles' change, or an action induced by matter (B7b). | — | not attempted | | | | B7b; B8, B10 | |
| L16 | The Fourier relation between the link's angle (`LinkField`) and its field as the amplitude's argument (`LinkGauss`). | — | not attempted | | | | B7a | |
| L17 | The join of `Encounter`'s carrier `Z_3^3` to the grid `Z^3`, and of a finite torus's index type to the grid. | — | not attempted | | | | A14; B7a | |
| L18 | The continuity run on `L = 6` to `24` and the convention document (B17a). | — | not Lean | | | | B17a | |
| L19 | The Ward gate's run with the dropped-contact plant and the twist average, on the instrument B8 to B10 use (B11). | — | not Lean | | | | B11 | |
| L20 | The charged pole (B5, B9); the stationary state (A11). | — | not Lean | | | | B5, B9, A11 | |
| L21 | Whether a word is a label on a field or a corner of one (campaign 90). | — | not Lean | | | | campaign 90, issue #559 | |

Proved as stated: L01, L02, L04, L06, L07, L08, L10, L11, L13, L14. With an added hypothesis, or in part: L03, L05, L09, L12. Not attempted: L15, L16, L17. Not Lean: L18, L19, L20, L21.

## Planted false statements

Each is a comment block `PLANTED FALSE (must fail)` in its file. Each was taken out with its file's context and compiled here against the built library: <<PLANTS>>.

| file | block | what was changed |
|---|---|---|
| `LinkField.lean` | `linkHop_gauge_planted` | the links not transformed |
| `LinkField.lean` | `ramp_period_planted` | the period claimed at every angle |
| `LinkField.lean` | `gauss_kept_planted` | the deposit dropped |
| `LinkGauss.lean` | `sector_fwd_planted` | the flux string left off the links |
| `LinkGauss.lean` | `dressed_pair_planted` | the pair with no flux string between them |
| `WordCurrent.lean` | `each_hand_neutral_planted` | the frame's hand in place of the beat's |
| `WordCurrent.lean` | `hand_charge_square_planted` | one number changed, `-48` to `-46` |
| `LinkTurn.lean` | `covariant_twiceTurn_planted` | the read's hops left bare |
| `LinkLedger.lean` | `flux_of_region_axis_planted` | the links that enter the region left out |

Three of the faults are also theorems, which say what the fault shows: `links_needed`, `gauss_without_deposit` and `turn_off_the_link`.

## Findings for the research lead

1. **A10's open question is one condition.** A contact passes the local transformation exactly when it keeps the pair's total charge (`contact_covariant_iff`). A contact that moves charge from one walker to the other and keeps their sum passes. So B7a does not wait on the encounter's derivation for its statement; it waits on A10 for that one fact about the encounter.
2. **The red Ward zero is a twist's curvature.** `K_xx(0,0) = −136.23` at `L = 6` is a second difference at one twist. A uniform link angle is a transformation of the torus only at the angles with `L θ = 0` (`ramp_period`), the walks at `θ` and `θ + θ₀` are conjugate (`twist_period`), and the second difference summed over one period vanishes (`twist_average_zero`). The gate B11 asks for is those two.
3. **An on-site link field gives every corner of one field the same charge** (`global_gauge_translate`): a site phase commutes with every translation, and the corners are told apart by translations alone. The coupling proved here is to charge as a label on a field's components. Campaign 90 owes whether a word is that label or a corner (issue #559).
4. **Gauss's law does not choose the links' own action.** It is kept by every curl term and every change of the angles (`keepsGauss_ampere`, `keepsGauss_faraday`). B7b is free of B7a's constraint and is owed whole.
5. **`Paid0.unit_gauge` is the case of a site function.** `pure_gauge_is_dress` gives it on the grid, and `LinkTurn.dress_mulVec` shows `LinkRead.dress` is the same conjugation. The two carriers, a finite index type and the grid `Z^3`, are not joined.

## Credit

Link phases on a walk's steps with exact discrete gauge invariance: Arrighi, Bény and Farrelly (2020); Cedzich, Geib, Werner and Werner (2019); Márquez-Martín, Arnault, Di Molfetta and Pérez (2018); Eon, Di Molfetta, Magnifico and Arrighi (2023): convergent findings. Gauss's law as an operator the step commutes with, and the flux string of a moving charge: Kogut and Susskind (1975). A deposit that keeps Gauss's law: Villasenor and Buneman (1992); Esirkepov (2001). The uniform angle as a twist of the boundary: Byers and Yang (1961); Kohn (1964). Hops that carry the link in the read's turn: Wilson (1974). Quarter-turn links: Wegner (1971); Horn, Weinstein and Yankielowicz (1979). Charges in thirds from three bits: Harari (1979); Shupe (1979). The sums of the charge and of its cube: Adler (1969); Bell and Jackiw (1969); Bouchiat, Iliopoulos and Meyer (1972); Gross and Jackiw (1972). None of these names has a row in `PRIOR_ART.md` except through other work; the rows proposed for it are in the pull request that carries this file.
