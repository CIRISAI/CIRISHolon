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
