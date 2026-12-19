# Credits audit, 2026-12-07

Every credit and convergent finding in the scoped record is now banked in a fresh `PRIOR_ART.md`, committed locally and not pushed. `holonc --check --vectors` exits 0, `end_smoke.mjs` passes 97 of 97, and the archive digest checks. Nothing was built or run beyond those checks.

## Commits (local only)

| repo and branch | commit | what |
|---|---|---|
| CIRISHolon, `docs/credits-2026-12-07` (worktree `scratchpad/wt-credits`) | `75ddbdba` | `PRIOR_ART.md` moved whole to `archive/2026-12-07/`, with `SHA256SUMS` and a row in `archive/README.md`. The loop in `engine/ci-gates.sh` picks up any `archive/*/`, so no gate edit was needed. |
| same | `a61a7ed5` | Fresh `PRIOR_ART.md`; two rows of `docs/ladder/scientists.html`; one sentence in `README.md`. |
| CIRISLock, `entropy/v1` | `4b76d25` | README prior-art section only. |

## Count per class (in the fresh `PRIOR_ART.md`)

| class | entries | works cited (approximate) |
|---|---|---|
| CONVERGENT FINDING | 36 rows, C1 to C36 | 103 |
| METHOD OR INSTRUMENT USED | 10 groups | 63 |
| BOUND OR DATA TESTED AGAINST | 10 groups | 44 |
| CONTEXT | 6 groups | 27 |
| People | 3 entries (Drake Stapleton; the reviewers; RATCHET and its outside review) | |

The work counts split each cell on semicolons, so they are approximate. A further 29 lower-tier convergent findings stay in the `STANCE.md` ledger (rows 1 to 23 and 37 to 42) and are pointed to, not repeated. Every entry of the old file is kept under its subject.

## Convergent findings (short form; the full table is in `PRIOR_ART.md`)

| # | ours | theirs | read |
|---|---|---|---|
| C1 | band `cos w = cos k1 cos k2 cos k3` and its speed bound (`OffsetWalk.lean`) | Cedzich, Joye, Werner, Werner, arXiv:2408.02108 | Section 5 |
| C2 | palindromic order `A B C B A` | Fillion-Gourdeau, MacLean, Laflamme 2017; Fillion-Gourdeau, Lorin, Bandrauk 2012; Strang 1968 | both arXiv papers in full; Strang not read |
| C3 | one-pass three-direction walk and its clock | Bialynicki-Birula 1994; Chandrashekar; Mlodinow and Brun 2018; D'Ariano and coauthors | 1802.03910 in full; others in part |
| C4 | one-pass walk uneven by direction at first order; the palindrome removes it | Mlodinow and Brun, arXiv:2506.20136 | in full |
| C5 | order of directions cycled frame to frame (the beat) | Strang; Ryu, Jones, Frank 1995 | not read |
| C6 | return times 1, 2, 3, 4, 6 | crystallographic restriction; Niven; Lehmer | not read |
| C7 | three orderings as colours; charge as a count over three | Harari 1979; Shupe 1979; Bilson-Thompson; Furey 2015 | abstracts or not read |
| C8 | one generation as a five-bit word | Baez and Huerta; Wilczek and Zee; Hamilton and McMaken | Baez and Huerta in part |
| C9 | the 16 of SO(10), 4 of 132 (GROUP1) | Georgi and Glashow; Fritzsch and Minkowski; Georgi | not read |
| C10 | hypercharges fixed by six anomaly conditions (CHARGES1) | Geng and Marshak; Lohitsiri and Tong | abstract or not read |
| C11 | frame read backward is the mirror walk (`StraightLine.lean` step 4) | Stueckelberg 1941; Feynman 1949 | not read |
| C12 | reflection at a time boundary, none when matched (DRIFT-1) | Morgenthaler 1958; seen by Moussa and others 2023 and Segal and others, Science 2026 | abstracts; Segal arXiv v1 main text |
| C13 | commutator of two frames is an AND gate (BARRINGTON-1) | Barrington 1989; Ablayev, Moore, Pollett | as recorded |
| C14 | a fixed lattice with interactions slows the electron (LORENTZ1) | Collins, Perez, Sudarsky, Urrutia, Vucetich 2004 | Eq A.2 |
| C15 | the two read orders differ at first order, agree at constant strength | Trotter 1959; Lie; Strang; Blanes, Casas, Murua | in part |
| C16 | the excess keeps its start at strong washout (FIRST-HEAT-1, 2) | Engelhard, Grossman, Nardi, Nir; Bertuzzo, Di Bari, Marzola; Antusch and coauthors; Shindou and Yamashita; Nardi, Nir, Roulet, Racker | abstracts |
| C17 | `n/N = tanh(3t/2N)` | Carroll, Press, Turner 1992; Grøn | in part |
| C18 | Friedmann relation from the horizon's heat | Cai and Kim; Akbar and Cai; Jacobson | equations named |
| C19 | lightest neutrino from the dark-energy scale | Fardon, Nelson, Weiner; Peccei; Hung; Addazi and Meluccio | equations named |
| C20 | lattice Schwinger mass shift | Dempsey, Klebanov, Pufu, Zan; Berruto and coauthors | Eq 3 |
| C21 | SU(2), SU(3) chains: meson coefficient `1.0188`, referee values | Smilga; Bañuls and coauthors | in part |
| C22 | `2^3` doublers on the walk | Karsten and Smit; Nielsen and Ninomiya | as in STANCE |
| C23 | two-loop supersymmetric unification, `1/alpha_G = 23.297` | Langacker and Polonsky; PDG; Hisano, Kuwahara, Nagata | in part |
| C24 | proton lifetime scaling | PDG; Hisano, Kobayashi, Nagata | in part |
| C25 | third-family Yukawa unification | Ananthanarayan, Lazarides, Shafi; Hall, Rattazzi, Sarid; Elor and coauthors | in part |
| C26 | triplet mass, Dimopoulos-Wilczek texture, heavy scalars | Murayama and Pierce; Babu and Barr; Hisano and coauthors 2013 | as in STANCE |
| C27 | `Z_4^R` unique; none of 1,726 textures keeps it | Lee, Raby, Ratz and coauthors; Fallbacher, Ratz, Vaudrevange | in part |
| C28 | a boundary in place of the triplet (TRIPLET-C1) | Kawamura; Hall and Nomura; Alciati and coauthors; Dermisek and Mafi | in part |
| C29 to C36 | exact simulator ingredients, T-gate exponent, circuit dispatch, stabilizer fidelity and rank, the `196` ceiling, redundancy, closure as one object | Giles and Selinger, SliQSim, quizx; Qassim, Pashayan, Gosset; García, de Colnet; Bravyi and coauthors; Brier and Langevin; Zurek, Williams and Beer; Tsiokos | as their sweeps recorded |
| lock | XOR shares over several roads with pre-shared pads | DSKE (Lo, Montagna, von Willich); Dolev, Dwork, Waarts, Yung | abstracts |

## Gaps found and how each was fixed

1. **Wrong house word in the old header.** "Convergent art is a HIT, not a strike" used HIT for convergence. The fresh file opens with the house definitions.
2. **Convergent findings credited in `STEELMAN.md`, `Tower.lean` or the papers but absent from `PRIOR_ART.md`.** Added as rows C5, C6, C9, C10, C15, C16, C22, C26, C28, and Furey and Shupe in C7.
3. **Time reflection in the laboratory.** The old file said the observations were "owed a search and are not cited here". Segal and others and Moussa and others are now credited in C12 and in the carried entry, with what was read.
4. **A stale "owed".** The mirror-walk entry said the proof was owed; it is checked in Lean (`StraightLine.lean` step 4, `Tower.lean` `backward_is_mirror`). Updated.
5. **The beat listed as NEW without its method credit.** The entry now says cycling the sweep order is standard (Strang; Ryu, Jones and Frank) and that what is ours is what the cycle does on this walk.
6. **The read-order entry said "NEW within the leptogenesis papers read; Trotter literature not searched".** Paper 6 already credits it. The entry now states the first-order difference as a convergent finding (C15) and keeps NEW for the log-slope form and the reading as a matter excess.
7. **Bounds, data and methods used by stakes since 3 December but not in `PRIOR_ART.md`.** Added: FRAME-ORIENT-1, MOVING-READ-1, FIRST-HEAT-1 and 2, NU-GAPS-1, NU-DERIVE-1, THREE-FAMILIES-1, the drift amendment's bench precedents, the two open drafts, and the bibliographies of papers 1, 2, 3, 5 and 6.
8. **Used but not credited: Drake Stapleton.** `docs/ladder/scientists.html` said "Nobody outside the project has reproduced any physics result here." It now names his reproduction of the code and proofs and says no physics result has been recomputed independently. `README.md` gained one crediting sentence. A "People" section in `PRIOR_ART.md` carries him.
9. **`scientists.html` layer 2, the step-order identity under "New".** The caveat cell now credits the standard splitting error. The row was left in layer 2 (see decisions).
10. **Lock README.** It lacked credits its own `ENTROPY_STAKE.md` and `INTEGRATION.md` rely on: RFC 8784 and 9867, Rabin and Ben-Or, Shamir, US9459834B2, Lee and Pyo, jitterentropy, SP 800-90B, Toeplitz hashing, the leftover hash lemma. Added, with DSKE stated as a convergent finding and a list of what was looked up. The "GPUs and chaos" paper (Teh, Samsudin, Al-Mazrooie, Akhavan, Nonlinear Dynamics 82, 1913, 2015) was nowhere in the lock's record; it is now in the README. The frozen `ENTROPY_STAKE.md` was not touched.
11. **No convergent finding was found described as a loss or a miss** in the live tree.

## Verification

Looked up on 2026-12-07: 171 arXiv numbers through arXiv's index (all resolve; titles and authors agree with the record) and 40 DOIs through Crossref (38 match; two were my own guessed DOIs, for the journal version of arXiv:2408.02108 and for Meyer 1996, and those two stay unverified). RFC 8784, RFC 9867, draft-mwag-dske and US9459834B2 were looked up at their own registries. Two results worth knowing:

- Piran and Ofengeim's journal reference, which FRAME-ORIENT-1 marks "to confirm", is confirmed: Phys. Rev. D 109, L081501 (2024).
- THREE-FAMILIES-1 cites arXiv:2101.01026 as Catterall's; its first author is Butt (Butt, Catterall, Pradhan, Toga). It cites arXiv:1005.3593 as a later reading of Banks, Dothan and Horn; that number is Jourjine, "Mass Mixing, the Fourth Generation, and the Kinematic Higgs Mechanism".
- Paper 1's bibliography titles arXiv:1802.03911 "Detecting discrete spacetime via matter interferometry"; arXiv gives "Detection of discrete spacetime by matter interferometry". Fukugita and Yanagida's printed title is "Barygenesis without grand unification"; paper 6 writes "Baryogenesis".

**Citations not verified** (listed in full at the end of `PRIOR_ART.md`): Stueckelberg 1941; Sakharov's JETP letter (its 1991 reprint resolves); Lie; Suzuki 1993 and Lorin and Bandrauk 2011 (the record gives no titles); Niven, Washington, Myerson, Conway and Jones; the names-only credits (Gürsey, Ramond, Sikivie; Minahan, Ramond, Warner; Babu and Mohapatra; Ananthanarayan, Lazarides, Shafi; Karsten and Smit; Nielsen and Ninomiya; Martin and Vaughn; Nanopoulos and Weinberg; Brier and Langevin; Tsiokos); PDG section numbers; NuFIT; Meyer 1996 and a dozen journal-only or names-only items in the context lists; and everything in the older simulator, gauge and November sweeps, which was not looked up again. In the lock: Haghighi and others, draft-rass-panrg-mpath-usecase, Lee and Pyo, Mansour, Nisan and Tiwari, Shamir, Vernam, jitterentropy, SP 800-90B.

## Names asked for and not found in the scoped record

Koide; Fritzsch alone (only Fritzsch and Minkowski); Weinberg (only "Nanopoulos and Weinberg" in `CAMPAIGNS.md`); Karski, Meschede; Gunnar Zarncke (no mention in the live tree; RATCHET is in `docs/history/LINEAGE.md`); `KEYSTONE1_STAKE_DRAFT.md` is not present in `open2/`. Kostelecký and Mewes, Pierre Auger, Gagnon and Moore and Mattingly are credited from the stakes and the UHECR draft. Suzuki and Lorin and Bandrauk are marked in `CAMPAIGNS.md` 114 as still owed a read.

## For the lead's decision

1. **`DISCOVERY.md`, "Why nobody saw it before".** The step-order difference is, by paper 6's own words, the standard first-order splitting error. The heading claims nobody saw it. I did not change it, since it is the stance's wording. Options: keep, or reword to say what is ours (taking the steps as physical).
2. **`scientists.html` layer 2, the step-order identity.** Credit added; should the row stay under "New" or move to layer 1 with the credit, as that page's own rule says?
3. **The `STANCE.md` ledger** does not carry C1 to C8, C11, C12 or C14 to C19. Adding rows changes its count sentence ("79 hits, 30 also convergent findings, 37 ledger rows"), so I left it and noted the gap in `PRIOR_ART.md`.
4. **Paper bibliographies** (scratchpad, not edited): the two title differences above, and CJWW now has a journal reference (Ann. Henri Poincaré, 2025).
5. **`CAMPAIGNS.md` 114** still owes reads of Dellar and others, Lorin and Bandrauk, and Suzuki before the offset-walk note is uploaded; the Dellar citation is now confirmed as Dellar, Lapitski, Palpacelli and Succi, "Isotropy of three-dimensional quantum lattice Boltzmann schemes".
6. **DRIFT-2 amendment 2 lives only on branch `omega/drift2`.** `PRIOR_ART.md` on this branch cites it there for Segal and others; if that branch's file name changes at merge, row C12 needs the path.

---

# Second pass, 2026-12-07: the blind reports, the Cedzich correction, the shoulders section

Commits added on `docs/credits-2026-12-07` (local, not pushed): `8c2d041c` (STEELMAN.md and CAMPAIGNS.md moved whole to `archive/2026-12-07/`) and `605e131e` (fresh STEELMAN.md and CAMPAIGNS.md, CLAUDE.md rule, STANCE ledger rows 44 to 59, PRIOR_ART.md additions, scientists.html, GANTT3 one phrase, Lean credit comments). `holonc --check --vectors` exits 0, `end_smoke.mjs` 97 of 97, archive digests check. The Lean files were not built; a script confirms the code outside comments is unchanged.

## The Cedzich, Joye, Werner and Werner credit: verified, and wider than reported

Checked against the arXiv PDF (v1, Sec 5.4). Their eq. 5.15 is `[[cos p1 cos p2 e^{ip3}, -cos p1 sin p2 + i sin p1], [cos p1 sin p2 + i sin p1, cos p1 cos p2 e^{-ip3}]]`. Conjugated by the half-turn `(sigma1 + sigma3)/sqrt2`, with axes 1 and 3 exchanged and `p -> -p`, it equals our `A B C B A` to `6e-16` on 1,000 random momenta, and by hand. The walk itself is theirs, with its band and bound. The paper 1 report adds, and the PDF confirms, that the one-pass end is theirs too: eq. 5.12 is the one-pass product, 5.13 its clock, and Fig. 5 its region of travel (three crossed cylinders, so `sqrt(3/2)` along a diagonal). Ours: that the palindromic order builds their walk; the full equality set (they say only "at the conical points"); the family between their two walks; the Lean check; the floors above. Journal version: Ann. Henri Poincaré 27, 2843 (2025), DOI 10.1007/s00023-025-01598-4.

Wording fixed in: `PRIOR_ART.md` (row C1, C3, two carried entries), `STEELMAN.md` (the new table, floor 1 text and credit, floor 2 credit), `STANCE.md` row 44, `CAMPAIGNS.md` 114, `GANTT3.md`, `docs/ladder/scientists.html`, `lean/CIRISHolon/OffsetWalk.lean` and `Tower.lean` (comments only).

Paper sources that still carry the old wording:
- `paper/offset_walk.tex`: line 21 (abstract, "known from a different two-component walk"), line 31 ("the palindrome is a second walk that carries it"), line 97 ("have the same trace and are different matrices ... on a second walk with the same band"), line 103, line 214, the last sentence of its prior-work section ("We have not found ... that the palindromic product carries this band"), and bibitem CJWW (journal version). It also needs the one-pass end credited to their eqs. 5.12 to 5.14 and Fig. 5, and "not determined: sup|v|" restricted to offsets strictly between.
- `paper3/beat_thirds.tex`: line 237 ("its band and speed bound are those of CJWW") and bibitem CJWW at line 247.
- `paper2/returning_modes.tex` already has the corrected wording. Papers 5 and 6 do not state it.

From the paper 2 report: reference [12] (Štefaňák, Kollár, Kiss, Jex) supports "a full revival of period two was found", not "and no longer". Reference [6] (Higuchi, Konno, Sato, Segawa): Crossref gives Interdiscip. Inf. Sci. 23, 75 to 86 (2017), which is what the paper has; the referee's "1 to 8" is the slip. Reference [14] is published: Phys. Rev. A 109, 022231 (2024).

## Missing credits from the five blind reports: all folded in, each looked up

Every citation the reports gave was looked up (Crossref or arXiv) and found as given, except the two noted. Classes:

- CONVERGENT FINDING: Hamilton and McMaken eq. 5 for the charge formula in bits (read in the PDF: `Q = z - (r+g+b)/3`); Mohapatra and Sakita 1980; the Harari-Shupe table as the `b = 1` half of ours, with Harari and Seiberg 1982, Żenczykowski 2008 and Furey's `N/3`; Günaydin and Gürsey 1973, Barducci and coauthors 1977, Casalbuoni and Gatto 1979, Pati and Salam 1974 (C7, C8); Georgi and Glashow 1972, Okubo 1977, Gürsey, Ramond and Sikivie 1976, Georgi, Quinn and Weinberg 1974 (C9); Minahan, Ramond and Warner, Foot and coauthors, Babu and Mohapatra, Bouchiat, Iliopoulos and Meyer, Gross and Jackiw, Delbourgo and Salam, Eguchi and Freund (C10); Karsten and Smit, Nielsen and Ninomiya (C22); Asbóth and Obuse's time frames, Hairer, Lubich and Wanner (C5); Myerson, Newman, Cohn, Kedlaya and coauthors (C6); Lie and Engel, Suzuki 1976 and 1990 (C15); Cohen and Kaplan 1987, Bertolami, Colladay, Kostelecký and Potting 1997, T. D. Lee 1983 (new row C16b); Cedzich and coauthors for the one-pass end (C3).
- METHOD: Kitagawa and coauthors 2010 (the split-step walk); Kajiwara and coauthors; Yoshida 1990; the founding flavour papers (Barbieri and coauthors; Abada and coauthors, twice; De Simone and Riotto); Di Bari 2005 and Vives 2006; Kuzmin, Rubakov and Shaposhnikov; Harvey and Turner.
- BOUND OR DATA: Khlopov and Linde 1984 and Kawasaki, Kohri and Moroi 2005 (gravitinos, campaign 120).
- CONTEXT: D'Ariano, Erba and Perinotti 2017 and Bisio, D'Ariano and Perinotti 2017 (their sense of "isotropic").
- From `KEYSTONE1_STAKE_DRAFT.md`, as "staked, not yet read" (row C28b): Harari, Haut and Weyers 1978; Fritzsch 1978 and 1979; Fritzsch and Plankl 1990; Koide 1983 and 1989; Fritzsch and Xing 1996 and 2000; Weinberg 1972 and 2020 and the lattice-copies papers under methods and context.
- Not verified: Lie and Engel; Zee's textbook chapter; the edition of Hairer, Lubich and Wanner; the Luk and Cheung correction to Myerson; Kaus and Meshkov, Tanimoto, Branco and coauthors, Koide's Z. Phys. paper, Georgi and Glashow 1973, Barr and Zee.

The convergent table now has 38 rows: C1 to C36, C16b and C28b.

## Rulings applied

(2) the step-order identity moved to layer 1 of `scientists.html` with its credit; (3) STANCE ledger rows 44 to 59 added, count sentence now "53 ledger rows ... rows 43 to 59 are in it", hit count untouched; (5) the two THREE-FAMILIES-1 citation corrections recorded in PRIOR_ART.md's notes; (6) C12's path reads "on branch `omega/drift2` until merged". (1) DISCOVERY.md untouched.

## Two statements corrected in STEELMAN.md

- The Cedzich credit, as above.
- "No single pattern has charge exactly 1/3 at a word" now reads as a fact about the lattice's 108 points: off the lattice the held patterns form a curve, the charge passes through a third along it, and every pattern moving along the diagonal holds a third (campaign 124).

## Campaigns added

119 thermalisation at the first frame; 120 gravitinos in a bath that hot; 121 `Delta L = 2` washout of the protected direction; 122 a start with no inflation (horizon, flatness, isocurvature, tensor spectrum, relic gravitons); 123 the three premises behind "the frames are physical", with what the opposite orders do to CPT; 124 the 108 and the held curve (the same 108 at sizes 16, 24, 32, 48, 64, none at 20).

## Still for the lead

- `scientists.html` layer 1 opens with "Reproducing a published result earns no credit for discovery." That sits oddly beside "stand on those shoulders proudly"; I left it, as page stance.
- STEELMAN.md's paper status lines ("Paper 2. Being drafted", "Paper 3. Owed") are out of date; not mine to change.
- Paper 5's report says no part of its mathematics is new and the paper says so; STEELMAN floor 5 now says the same through its credits.

---

# Third pass, 2026-12-07

One more local commit on `docs/credits-2026-12-07`: `DISCOVERY.md` heading is now "Why this was not read as physics before" and its paragraph credits Lie, Trotter and Strang; campaign 125, "Read the foundations", lists by read status the 34 of 38 convergent rows still to clear (6 not read at all, 6 abstracts only or mostly unread, 16 read in part, 6 with no read status written down; C4, C29, C30 and C28b need nothing more for now); the seven paper status lines in `STEELMAN.md` are current; layer 1 of `scientists.html` opens with the definition of a convergent finding. `holonc --check --vectors` exits 0; `end_smoke.mjs` 97 of 97; archive digests check.

---

# Fourth pass, 2026-12-07: the repository against the revised papers

One more local commit (see the commit list in the last message to the lead). Live documents and comments corrected for items (a) to (f) and (h); `conformance/ERRATA_2026-12-07.md` holds 18 rows for the frozen stakes and banked results, none of which was edited. Left for the lead: the heading of step 3, "thirds are never seen alone", in `CLAUDE.md`, `docs/frame/index.html` and `StraightLine.lean` was kept (the sentences under it and the Lean comments were corrected); the rename of `no_single_third` is owed with a Lean build.
