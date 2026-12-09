<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T17:50:44.713Z
[SendMessage to team-lead] Review of campaigns 58/59/60/62/66/70/73: the tau Yukawa decides the joint scan, and the gravitino bound fails at T*.

SUMMARY
1. The join's `y_tau` (0.421/0.535/0.732) is a literal typed from `SUSY.md`, which is not in the worktree. The engine's own `y_U` is 0.467/0.601/0.811 (MASSES1_RUN.txt:34-36), and 0.5673 at tan beta 48.93 (line 83). The joint point (59) is MET or MISS on that choice.
2. No critic figure in 70 is our error. Each is a convention difference, and the printed two-loop equation is correct.
3. One spectrum does not meet everything (73): the gravitino bound fails by 6 to 10 orders at T* (CAMPAIGNS.md:437-441), 1,588 survivors have a stau lightest, and about half or more likely fail the heavy-Higgs tau-tau limit (from memory, unverified).

All interpolations below are computed here, log-log on the three rows of FRAME_JOIN1_RESULTS.md:15-17.

**70. Answered from the record, except the `y_tau` source.**
- **`y_tau`:** critics' 0.460/0.511/0.562 = `1.777/174 x sqrt(1+tan^2 beta)`, tree level, pole mass, no running. Ours is stated as one-loop MSSM running to 1e16 GeV (FRAME_JOIN1_STAKE.md:44), hard-coded at `holon-baryo/examples/frame_join.rs:75` and `cell_width.rs:40`. Running to T* is the right convention for a rate at 1e16 GeV. RUNNING1's bottom-up value is 0.576 and the top-down value 0.601 (MASSES1_RUN.txt:89).
  - `r` at tan beta 50: 1.929 (0.535), about 1.57 (0.576), about 1.39 (0.601), about 2.26 with the critics' 0.511, which is MISS-HIGH.
  - With the critics' three values, `r` is about 3.3 / 2.26 / 1.68, so J1w would also miss.
- **Washout K:** `frame.rs:483-489` uses the supersymmetric `m* = 0.7825` meV (g* 228.75, width doubled). The Standard Model `m*` gives 2.0955, already printed at FRAME_JOIN1_RUN.txt:9. The critics' 2.07 = 2.24/1.08. The literature also quotes an MSSM `m*` of 1.58e-3 eV sin^2 beta, a factor-2 width convention (from memory, unverified); open one source.
- **Bottom threshold +0.197:** defined by `m_b = y_b v cos beta / sqrt2 / (1+Delta)`, solved through the running (`masses.rs:287`, `538`; MASSES1_RUN.txt:59). The naive ratio 4.867/4.183 - 1 is +0.164.
- **Solar mass 8.94 meV:** `sqrt(2.24^2 + 74.9)` with NuFIT 6.0's 7.49e-5. The critics' 8.90 is the same sum with 7.42e-5 (NuFIT 5).
- **Kaon channel 6.6e26 yr:** TRIPLET1_RESULTS.md:7, `triplet.rs:471`, at tan beta 48.9, `M_HC` 6.17e15, `W = 0.049`. The critics' 1e29 to 1e30 is the low-tan-beta literature: the rate carries about 600 times the Yukawa product (SPECTRUM1_RESULTS.md:54), and Murayama-Pierce's `M_HC` 7.6e16 alone gives x152, about 1.0e29.
- **Meson 1.0188:** the first zero of Ai', the even ground state on a line (LINKS1_STAKE.md:48). 2.338 is the first zero of Ai, the 3D radial or odd state.
- **Two-loop equation:** scientists.html:174 equals `running.rs:66` and `216-223`. I derived it from the standard `dg/dt` form and it matches term by term.
- **Next step:** recompute `y_tau(T*)` with `masses.rs` at tan beta 45/50/55 and put it beside the literal.

**59. Answerable now.**
- At tan beta 50, T* = 1.88e16 needs `m_S` about 497 GeV (RUNNING1_RESULTS.md:11 slope), 5 % below the window.
- At the survivors' tan beta 48.9 with the join's table: `y` about 0.508, `r` about 2.3 (MISS-HIGH), T* about 2.06e16, `m_S` about 376 GeV, outside the window.
- With the engine's own 0.567: `r` about 1.64 (MET), T* about 1.73e16, `m_S` about 640 GeV, inside the window. A joint point exists only with the engine's Yukawa.
- Confidence is medium; the local exponent is read from three rows.
- **Next step:** run `frame_join` with `(48.9, y)` for both values of `y`, stake first.

**60. The function is already fixed.**
- `frame.rs:454-457` uses the PDG convention and `holon-closure/tests/frame_join.rs:57` asserts 101.26.
- Only FRAME_JOIN1_RUN.txt:49 still prints 102.765. Both sums check by hand.
- **Next step:** re-run the example and add the dated amendment. The campaign's "fix the function" is superseded.

**62. Needs an outside source for the limit.**
- I cannot confirm a published 3.4e34.
- If it holds, the C4-zeta fraction passes 0.5, because the median 2.918e34 is below 3.4e34 (TRIPLET_C1_RUN.txt:47). That is outside its band `[0.1, 0.5]`, so C4 reads MISS and most survivors are excluded on the unified wall under both rules.
- The horizon wall is untouched (0 vectors, line 48).
- **Next step:** change `proton.rs:16` and re-run `triplet_c1`.

**66. Superseded as worded.**
- 522 to 1,724 GeV is `T_SUSY`, not partner masses.
- S6 already applies a gluino/squark/stop cut: 3,440 of 3,851 pass (SPECTRUM1_RESULTS.md:20).
- Still owed: a stable charged stau in 1,588 survivors, and the heavy Higgs. `m_A` among the 3,440 has median 1,487 and p10 1,100 GeV (SPECTRUM1_RUN.txt), against a tau-tau limit near 2 TeV at tan beta 50 (from memory, unverified).
- **Next step:** a filter example over `triplet::survivors()` on `sp.m_a` and the lightest partner.

**58. Open, with an obvious answer.**
- The frame has `w = -1` and the standard expansion, so the geometric part of the bound stands.
- COSMOS_BASE.md:222 gives sigma8 lower by 0.2 to 0.8 % with a smooth portion. That acts like extra neutrino mass, so the bound tightens.
- The margin is 64.2 - 61.36 = 2.84 meV, and the bound is 163 meV in w0wa (FRAME_JOIN1_STAKE.md:56). The claim is fragile.
- **Next step:** state it as conditional on LambdaCDM with that sigma8 shift quoted.

**73. Requirements table**

| Requirement | Record | Status |
|---|---|---|
| `T_SUSY` 522 to 1,724 GeV | RUNNING1_RESULTS.md:11; SPECTRUM1_STAKE.md:45 | met by 3,851 |
| EWSB; `Delta_b` 0.14 to 0.26 | SPECTRUM1_STAKE.md:45; MASSES1_RESULTS.md:26 | met; forces `mu` 2.6 to 19 TeV |
| tan beta 48.9, reader 45 to 55 | MASSES1_RESULTS.md:19 | met |
| LHC coloured cut | SPECTRUM1_RESULTS.md:20 | 3,440 pass |
| Neutralino lightest | SPECTRUM1_RESULTS.md:19 | MISS: stau in 1,588 |
| `K+ nu-bar` in 4D | TRIPLET1_RESULTS.md:7 | fails by 1.4e5 |
| Heavy scalars, 150 TeV or more | SPLIT1_RESULTS.md:9-13 | kills `Delta_b` (0.0001 at most) |
| Boundary plus `Z_4^R` | TRIPLET_C1_RESULTS.md:7 | 3,649 solve; cutoff in epoch for 981 |
| `mu = c m_3/2` | TRIPLET_C1_RESULTS.md:39 | owed |
| Higgs mass | SPECTRUM1_RESULTS.md:80; SPLIT1_RESULTS.md:32 | not computed (tree 91.1) |
| Gravitino at T* | CAMPAIGNS.md:437-441 | fails; no record answers it |
| Heavy Higgs, rare B, relic density | SPECTRUM1_STAKE.md:77 | not computed |

The answer to "one spectrum meets all" is no: the gravitino row fails for every survivor.

=== 2026-12-02T17:50:50.990Z
The review of campaigns 58, 59, 60, 62, 66, 70 and 73 is sent to team-lead; nothing was built, run or edited.

- **70 (critics' figures):** none is our error; each is a convention difference, and the printed two-loop equation matches the code and the standard form. The one loose end is the join's tau Yukawa (0.421/0.535/0.732), a literal typed from `SUSY.md`, which is not in the worktree. The engine's own values are 0.467/0.601/0.811.
- **59 (joint scan):** the answer depends on that Yukawa. At the survivors' tan beta 48.9, the join's table gives a horizon ratio of about 2.3 (miss) and the engine's 0.567 gives about 1.64 (met). These are my interpolations from three rows, not runs.
- **60 (join log):** the function is already fixed and tested at 101.26; only the log line printing 102.765 needs regenerating.
- **62 (proton limit):** I could not confirm a published 3.4e34 yr. If it holds, C4 would read as a miss on the unified wall; the horizon wall is untouched.
- **66 (collider searches):** superseded as worded. The 522 to 1,724 GeV window is the effective threshold, not partner masses, and 3,440 of 3,851 survivors already pass a gluino/squark/stop cut. Still owed are the 1,588 stau-lightest survivors and the heavy-Higgs limit.
- **58 (neutrino bound):** the bound stands only conditional on the standard cosmology, with a 2.84 meV margin.
- **73 (one spectrum):** no. The gravitino bound fails at the temperature of the origin of matter for every survivor (`CAMPAIGNS.md:437-441`), and the Higgs mass, heavy-Higgs, rare-B and relic-density rows are not computed. The full table with file and line is in the message.

The heavy-Higgs limit near 2 TeV and the alternative washout mass convention are from memory and marked unverified in the message.

