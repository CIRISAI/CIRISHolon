# Lean citations, 2026-12-09

Every Lean name cited in `CLAUDE.md`, `STEELMAN.md`, `CAMPAIGNS.md`, `PRIOR_ART.md`, `papers/*/*.tex`,
`papers/tower/*` and `conformance/**/*STAKE*.md` (and every `witness:` line under `conformance/`), checked
against `lean/CIRISHolon/` at branch `lean/harden-2026-12-09`. Extraction: the tokenizer of
`Audit/claims_audit.py` (backticks, `\texttt`, `\leanref`), extended to the documents above; a token counts
as a Lean citation when it is module-qualified or sits on a line that names Lean, a `.lean` file or a
witness. The ledger `papers/tower/CLAIMS.tsv` (157 rows, 2026-12-08) already compares statement with claim
for the tower's formal claims; this file adds the documents it does not cover and the findings below.

## Counts

| | citations | distinct names |
|---|---|---|
| resolve in `lean/CIRISHolon/` | 905, in 146 files | 189 |
| resolve in the sibling repository `CIRISOntology` (cited there by name: READ1, BELL1, RECORD1, GF2A) | 73 | 29 |
| correct full name the extractor's rule flags (`CIRISHolon.Drive.driven_frame_scaled_mode`: namespace `Drive`, file `DriveProgram.lean`) | 2 | 1 |
| not Lean names (physics symbols such as `M_GUT`, `eta_B`; engine functions such as `harmonic_ring_energy`, `stabfid::brute_fidelity`; the possessive `StraightLine.lean's`) | 50 | 48 |

**Missing: none.** Every Lean name the documents cite exists, in the file named. The 29 sibling names were
each found by `git grep` in `CIRISOntology` (`Core/Third.lean`, `Core/Share.lean`, `Core/ThirdCap.lean`,
`Core/ShareK.lean`, `Core/FlavorBridge.lean`, `Core/Generator.lean`, `Core/WrongKind.lean`,
`Core/Surface.lean`, `Core/Symmetry.lean`, `Core/NonFactoring.lean`, `Core/FrameOrder.lean`,
`Core/Closure.lean`, `Core/Coordination.lean`).

Wrong-file check: of the resolving citations whose line names exactly one Lean file, three name a different
file from the theorem's, and all three are sentences that cite two things (`conformance/omega/ONE_READ1_STAKE.md:56`
and `:364`, `J_sq` in `Locks.lean` beside `Read.lean`; `conformance/rank/QVM_RANK1_PREREG.md:99`,
`lanes_shardedFold_invariant` in `MergeLaw.lean` beside `Stabilizer.lean`). Sound.

## Overstated: the sentence says more than the theorem

1. **Antimatter's order "forced by CPT".** The theorem carries a hypothesis on the travel that the sentence
   drops.
   - Sentences: `CLAUDE.md:20` ("CPT forces it: written as a reversible step with a bath, the antiparticle's
     frame is the same read taken before the travel (proved in Lean, `antiparticle_frame` ...)"),
     `CLAUDE.md:57` ("antiparticles, the step order forced by CPT"), `STEELMAN.md:559` ("the step order forced
     by CPT, proved in Lean"), `papers/tower/intro.tex:61` and `:69`, `CAMPAIGNS.md:1061` ("derived from CPT
     within a frame (Lean `antiparticle_frame`)").
   - Theorems: `lean/CIRISHolon/Locks.lean:242` `antiparticle_frame {G} [Group G] (theta : G →* G) (F U : G)
     (hF : theta F⁻¹ = F) (hU : theta U⁻¹ = U) : theta (U * F)⁻¹ = F * U`;
     `lean/CIRISHolon/Antiparticle.lean` `antiparticle_frame_channel (n) (hn) (θ) (hny : n 1 = 0) (Fsys)
     (hF : thetaGrp Fsys⁻¹ = Fsys) (ρ)`. The read's half, `hU`, is derived: it holds exactly when `n_y = 0`
     (`cpt_readUnitary_iff`). The travel's half, `hF`, is assumed. New on this branch,
     `Antiparticle.cpt_iff_symmetric`: `thetaGrp U⁻¹ = U ↔ U.1ᵀ = U.1`, so `hF` says the travel is a
     symmetric unitary. No theorem in `lean/CIRISHolon/` shows that the walk's travel, or the two-sector
     walk's washout and source, is symmetric.
   - The sentences that carry the condition are sound: `STEELMAN.md:644-646` ("When each step obeys CPT"),
     `papers/6/read_order.tex:44` ("when each step's generator is CPT-invariant").
   - Seen, not verified in Lean: a scratch computation (plain Python, outside the repository) of the walk's
     2 by 2 spin frame `A(k₁) B(k₂) C(2k₃) B(k₂) A(k₁)`, `A = exp(-i k σ_x)`, `B = exp(-i k σ_y)`,
     `C = exp(-i k σ_z)`, at `k = (0.3, 0.7, 1.1)` gives `max |Fᵀ - F| = 1.16`: that travel is not
     symmetric, so `hF` fails for it with `Θ = K` alone.
   - Proposed wording for the sentences above: "CPT gives it when the travel is CPT-invariant: ...". The
     owed lemma is a theorem that the record's travel satisfies `hF` (or the statement of which `Θ`,
     with momentum reversal, it satisfies).

2. **"can return only after 1, 2, 3, 4, 6, 8, 16 or 32 frames"** (`CLAUDE.md:32`). The exclusive "only" is
   `Periods.periods_32` (`lean/CIRISHolon/Periods.lean:889`), the census of the 32-lattice. Paper 2's
   statement for every lattice (`t:periods`, ledger P2c, candidate `periods_every_L`) is absent. The
   sentence omits "on the 32-lattice"; the ledger row CL07 records the scope in its note.

3. **"those that return after 3 or 6 move at 0.816497"** (`CLAUDE.md:35`). `StraightLine.speed_three_six`
   proves the speed `√(2/3)` for the modes with `cos² = (1/2, 1/2, 1)`; no theorem joins "period 3 or 6" to
   that family. On the 32-lattice the census counts (48 and 48) equal the family's 96 modes split by sign,
   by hand. Owed lemma: `period_three_six_family` (on the 32-lattice, `HasPeriod 3 ∨ HasPeriod 6` implies the
   family). The light-speed half for periods 8, 16, 32 now has both signs (`vel_axis_sq_of_sq`,
   `vel_axis_sq_neg`, this branch); its join to the periods is owed the same way.

4. **`PRIOR_ART.md:38`**, row C6: "Return times 1, 2, 3, 4, 6 of the returning modes, and the two families of
   solutions of `cos k1 cos k2 cos k3 = +-1/2` (`Tower.lean`, `eight_return_times`; paper 2, Thm 1)".
   `Tower.eight_return_times` (`lean/CIRISHolon/Tower.lean:135`) exhibits one mode of each period; it does
   not prove that these are the only return times, and it does not state the two solution families. The
   exclusive statement on the 32-lattice is `Periods.periods_32`; the families are absent.

5. **`PRIOR_ART.md:33`**, row C1: "its speed bound of one cell per frame (`speed_bound`;
   `never_faster_than_one`)". Both carry `(cos k₁ cos k₂ cos k₃)² ≠ 1`, the points where the speed is
   defined. Minor: the hypothesis is the domain of the speed.

6. **`CAMPAIGNS.md:599-601`**: "proved in Lean for any group whose turns add their angles
   (`driven_frame_scaled_mode`, with `frame_period_32` and `driven_frame_mod_32` ...)". The first is
   proved for any such group; the period lemmas also need `Period32`, and until this branch no group or
   turns satisfying it were exhibited. Sound now: `Drive.walk_adds`, `Drive.walk_period32`,
   `Drive.walk_driven_frame_mod_32` (`lean/CIRISHolon/DriveProgram.lean`, commit b9f3db4e) instantiate them
   on the walk's own turns, as unit quaternions.

7. **`CLAUDE.md:45`**, "`Lambda x cell area = 3 / N^2`" (ledger CL11c). `StraightLine.lambda_cell_area`
   (this branch) proves the algebra with the de Sitter relations `Λ = 3 / R∞²` and `Ω_Λ = Λ / (3 H²)` taken
   as definitions. That the final horizon counted in cells sets `Λ` is not a Lean statement. Ledger
   status proposed: NARROWER, with that note.

8. **`papers/0/the_read.tex:140`**, "diag(e,1,1) ... is not completely positive" (ledger P0cp).
   `Antiparticle.choi_not_psd` (this branch) proves it with the damped axis `m = x`: `x† C x = e - 1 < 0`
   on `|01⟩ + |10⟩` for `e < 1`, and `diagMap_bloch` shows the map's Bloch action is `diag(e, 1, 1)`. The
   paper's `m = (2p - 1, 0, 2√(p(1-p)))` is a rotation about `y` away; that rotation is not formalized.
   Ledger status proposed: NARROWER, with that note.

## Hypotheses met (vacuity)

| theorem | hypothesis | witness |
|---|---|---|
| `StraightLine.step3_thirds` (Step 3, cited for the thirds) | `Phi k ≠ 0` | `StraightLine.step3_met`: `Phi modeB = 16`, shares `1/3`, `2/3` (this branch) |
| `Forced.corner_thirds` | `pis n ≠ 0` | `Forced.corner_thirds_seven`: seven of the eight corners (this branch) |
| `Forced.squared_charge_group_read` | `Phi k ≠ 0` | as Step 3 |
| `Drive.frame_period_32`, `frame_period_32_mul`, `driven_frame_mod_32` | `AddsAngles turn`, `Period32 turn z` | `Drive.walk_adds`, `Drive.walk_period32` with `z = -1`; not trivial (`walk_z_ne_one`), the frame is not constant (`walk_frame_ne_one`), the turns do not commute (`walk_turns_noncommuting`) (this branch) |
| `Antiparticle.antiparticle_frame_channel` | `n 1 = 0`, `hF` | `n = (1, 0, 0)` meets the first; `Fsys = 1` meets `hF`, and every symmetric unitary does (`cpt_iff_symmetric`); the record's travel is not shown to (finding 1) |
| `StraightLine.step8_speeds` | `cos² = 1/2, 1/2, 1` | `lat 4`, `lat 12`, `lat 0`, inside `Step8` itself |
| `HeldPatterns.held_Phi_ne_zero` | `Held (grid8 j)` | the 108 held patterns of `held_patterns_thirds` |

## Sound

Every other resolving citation was checked for existence and file. Statement-against-sentence was read by
hand for: the twelve steps of `StraightLine` against `CLAUDE.md` steps 1 to 12; `Forced.squared_charge`,
`dark_ratio_and_neutron`, `squared_charge_group_read`, `corner_thirds` against `CLAUDE.md:45`;
`Locks.antiparticle_frame` and `Antiparticle.*` (finding 1); `Periods.periods_32` (finding 2);
`DriveProgram` (finding 6); the `Tower` floors cited in `PRIOR_ART.md` (findings 4, 5; `one_cell_per_frame`
and `backward_is_mirror` are `Step1` and `Step4`, sound). The tower's remaining formal claims are compared
row by row in `papers/tower/CLAIMS.tsv`, and `python3 Audit/claims_audit.py` admits it.
