# Lean harden line, 2026-12-09

Branch `lean/harden-2026-12-09` from `origin/main` at 1589a890. One line per step.

- 2026-12-09 start: worktree current with origin/main (0 behind). `.lake/build` held 15 oleans from 2026-12-08, older than main; every file is rechecked in dependency order (52 modules) with `lake env lean -o <olean> -i <ilean> CIRISHolon/<M>.lean`, one file per scheduler job, so each file is checked against its imports as they stand at this commit. This is the one-file check of CLAUDE.md with its olean written for the dependants; it is not `lake build`. `lake env` prints "manifest out of date: git revision of dependency 'mathlib' changed" (the packages are the main checkout's, symlinked); recorded, not acted on.
- 2026-12-09 static scan (comments stripped): 52 files, 1,173 theorem/lemma declarations; `sorry` 0, `admit` 0, `axiom` declarations 0, `native_decide` 0, `unsafe` 0. The words occur only in comments (GiniRent:144, ScenePopulation:36,181, ProbeConverse:11, Periods:27,886, HeldPatterns:33).
- 2026-12-09 existing gate: `python3 Audit/claims_audit.py` ADMITTED, ledger `papers/tower/CLAIMS.tsv` PROVED 103, NARROWER 12, ABSENT 28, RUN 12, OWED 2 (157 rows). Its name check covers papers/*/*.tex, STEELMAN.md, CLAUDE.md; this line adds CAMPAIGNS.md, PRIOR_ART.md, papers/tower/*, and stake `witness:` lines.
- 2026-12-09 step 1, every file checked at 1589a890 (scheduler jobs `lean harden <M>`, `--peak 6`): 52 of 52 files, 0 errors, 95 warnings (all linter: unreachable tactic 27, `<;>` style 19, no-op tactic 40, unused variable or section variable 6, other 3), 0 `sorry`. HeldPatterns' `/usr/bin/time` max RSS read 7.86 GB under a 7.5 GB cgroup cap that did not trip (the scheduler saw 5.46 GB of cgroup memory); a recheck of HeldPatterns declares `--peak 8`. `#print axioms` on 38 headline theorems (StraightLine step1 to step12 and step12_five_is_least, Forced, Locks, Drive, DriveProgram, Read, OneClass, Periods.periods_32, Antiparticle.antiparticle_frame_channel, HeldPatterns.held_patterns_thirds): every one uses only propext, Quot.sound, Classical.choice (subsets thereof).

| file | theorems | errors | warnings | sorry | axioms beyond the three |
|---|---|---|---|---|---|
| BareCharge | 19 | 0 | 0 | 0 | 0 |
| AdmDescent | 19 | 0 | 0 | 0 | 0 |
| Read | 22 | 0 | 0 | 0 | 0 |
| Locks | 29 | 0 | 0 | 0 | 0 |
| Object | 23 | 0 | 0 | 0 | 0 |
| OffsetWalk | 8 | 0 | 0 | 0 | 0 |
| Drive | 69 | 0 | 43 | 0 | 0 |
| StraightLine | 221 | 0 | 3 | 0 | 0 |
| ReadEdges | 10 | 0 | 42 | 0 | 0 |
| Antiparticle | 37 | 0 | 0 | 0 | 0 |
| MergeLaw | 8 | 0 | 0 | 0 | 0 |
| Stabilizer | 12 | 0 | 0 | 0 | 0 |
| Boundaries | 4 | 0 | 0 | 0 | 0 |
| ClosureLadder | 4 | 0 | 1 | 0 | 0 |
| Omega | 2 | 0 | 1 | 0 | 0 |
| Probe | 2 | 0 | 0 | 0 | 0 |
| ProbeConverse | 14 | 0 | 0 | 0 | 0 |
| Identity | 1 | 0 | 0 | 0 | 0 |
| Break | 18 | 0 | 0 | 0 | 0 |
| Budget | 13 | 0 | 0 | 0 | 0 |
| Carrier | 18 | 0 | 0 | 0 | 0 |
| ChipLimits | 6 | 0 | 0 | 0 | 0 |
| ClosureDerives | 4 | 0 | 0 | 0 | 0 |
| Closure | 4 | 0 | 0 | 0 | 0 |
| CosetRandomizer | 25 | 0 | 0 | 0 | 0 |
| DriveProgram | 16 | 0 | 0 | 0 | 0 |
| Forced | 30 | 0 | 1 | 0 | 0 |
| FrobOrient | 31 | 0 | 0 | 0 | 0 |
| GiniRent | 41 | 0 | 0 | 0 | 0 |
| Grain | 3 | 0 | 0 | 0 | 0 |
| HeldPatterns | 81 | 0 | 4 | 0 | 0 |
| Tier | 3 | 0 | 0 | 0 | 0 |
| SceneCert | 12 | 0 | 0 | 0 | 0 |
| ScenePopulation | 11 | 0 | 0 | 0 | 0 |
| Ladder | 6 | 0 | 0 | 0 | 0 |
| Limits | 3 | 0 | 0 | 0 | 0 |
| Mixing | 50 | 0 | 0 | 0 | 0 |
| OneClass | 7 | 0 | 0 | 0 | 0 |
| OrderBlind | 86 | 0 | 0 | 0 | 0 |
| Periods | 40 | 0 | 0 | 0 | 0 |
| ReadAny | 38 | 0 | 0 | 0 | 0 |
| RingMixing | 16 | 0 | 0 | 0 | 0 |
| Ripples | 7 | 0 | 0 | 0 | 0 |
| SceneCharge | 6 | 0 | 0 | 0 | 0 |
| SceneRhythm | 7 | 0 | 0 | 0 | 0 |
| SectionHolonomy | 17 | 0 | 0 | 0 | 0 |
| StatClosure | 6 | 0 | 0 | 0 | 0 |
| Tiers | 7 | 0 | 0 | 0 | 0 |
| Tower | 28 | 0 | 0 | 0 | 0 |
| Transport | 8 | 0 | 0 | 0 | 0 |
| Tune | 4 | 0 | 0 | 0 | 0 |
| Vacuum | 17 | 0 | 0 | 0 | 0 |

- 2026-12-09 step 1, sweep: `Audit/AxiomAudit.lean` at 1589a890: AUDIT: 2,676 declarations under CIRISHolon are sorry-free and use only propext / Classical.choice / Quot.sound (this backs the last column of the table).
- 2026-12-09 step 2, citations: `lean/CITATIONS_2026-12-09.md`. 1,030 Lean-context tokens over CLAUDE.md, STEELMAN.md, CAMPAIGNS.md, PRIOR_ART.md, papers/*/*.tex, papers/tower/*, stake and witness lines: 905 resolve in lean/CIRISHolon (146 files, 189 names); 73 resolve in CIRISOntology (29 names, cited there by name); 2 are a correct full name the extractor's rule flags; 50 are not Lean names. Missing: 0. Overstated: 8 (the CPT travel hypothesis `hF` dropped at CLAUDE.md:20, :57, STEELMAN.md:559, papers/tower/intro.tex:61, :69, CAMPAIGNS.md:1061; the 32-lattice scope of "only" at CLAUDE.md:32; period 3 or 6 not joined to the speed family at CLAUDE.md:35; PRIOR_ART.md:38 and :33; CAMPAIGNS.md:599 sound after b9f3db4e; the Lambda algebra and the Choi frame as NARROWER).
- 2026-12-09 step 3, vacuity: Period32 instance on the walk's own turns (unit quaternions, z = -1, not trivial, not abelian), commit b9f3db4e; Step 3's `Phi k ≠ 0` witnessed by modeB (`step3_met`, 413402ca); `corner_thirds` met on 7 of 8 corners (1722921c); the CPT travel hypothesis characterised as `Uᵀ = U` (`cpt_iff_symmetric`, 5ee0405a) and not met by the walk's spin frame at k = (0.3, 0.7, 1.1), `max |Fᵀ - F| = 1.16` (scratch Python, not Lean).
- 2026-12-09 step 4, owed lemmas proved (each file checked alone, then all 52 in order: 0 errors, 95 warnings unchanged; AxiomAudit 2,802 declarations on the three standard axioms):
  - SPEC_GOLDWORM unnormalised-axis read: ReadAny `dot_unit_axis`, `readMat_unnormalised`, `read_unnormalised_three`, `norm_unit_axis`, `read_unnormalised` (52ee78ad).
  - P2h `vel_axis_sq_of_sq`, `vel_axis_sq_neg`; P5g `anomalies_A5_A6`; P5i `other_parity`; P6b `adjSigma_sq`, `adj_uv`, `vecMulVec_mul_self`, `adjR_mul`, `adjR_zero`, `adj_Gv`, `adjR_self_adjoint`, `adjR_keeps_count`, `adjR_fixes` (StraightLine, 413402ca; p in [0,1], the paper's (0,1)).
  - P6e `matterRun_congr`, `ladder_rescaling`; P6g `chain`, `matterRun_affine`, `antiRun_affine`, `net_linear`; CL11c `lambda_cell_area`, the algebra only (StraightLine, 4940fa1e).
  - P5b `frameRun`, `pattern_is_run`; P5c `bh_charge`; P5d `anomalies_affine`; P5e `centring` (Forced, a707f91b); P5j `stateCorner`, `odd_iff_phase`, `forced_iff_phase` (Forced, b73cd256).
  - P1d `Fhalf`, `g₁`-`g₃`, `Fhalf_slope₁`-`₃`, `cylinder`, `three_cylinders`, `three_cylinders_sharp` (OffsetWalk, da277148).
  - P0cp `diagMap`, `diagMap_bloch`, `choi`, `choi_not_psd`, with the damped axis x (Antiparticle, dc09d558).
  - `claims_audit.py`: ADMITTED; it notes 14 candidates now resolve (CL11c, P0cp, P1d, P2h, P5b-e, P5g, P5i, P5j, P6e, P6g). The ledger is not edited here; the row moves are in the final report.
- 2026-12-09 step 4, still owed (exact statements in the final report): P1a trace_family, P1b palindrome_is_cjww, P1c component_bound, P1e sheared_cone, P2b-e, P2g, P2k (every-L periods, the census of every even lattice), P3b beat_re, P3c nodes_listed, P3h dial, P4c cut_speed_le_one, P5f representation labels, P6f excess_first_order, P7e kt_no_mixing, P7f kobs, P8c rent_pos_off_origin, CL06f (F5), period_three_six_family, the travel's CPT invariance; ANOMALY0's SceneRhythm law in time, SELECTOR6's stasis half and MPS_SEAM §12's object were found and not worked.

LINE STATUS: DONE
