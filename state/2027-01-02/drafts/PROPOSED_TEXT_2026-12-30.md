# Text for the research lead's word, 30 December 2026

Nothing below is pushed. Sections 1 to 4 are not applied to any file. Section 5 is committed locally only.
The Lean named in sections 1 and 2 is committed locally on `claude/lean-4.37` (`GaloisDrive.lean`, `DriveGalois.lean`).

## 1. `papers/I.md`, Section 3, after the paragraph that ends "(Theorem 4.1)."

**Theorem 3.5 (A unit multiple of a mode is its Galois conjugate).** ✓ Let $u$ be prime to $4L$, and write a mode in
half-angles, $k_j/2=\pi t_j/L$. Every polynomial relation with rational coefficients among the quaternion parts of the
walk's words at modes $t$ holds at the modes $\epsilon_u\,ut$, and conversely. A word is any list of sub-steps: a frame,
the beat, a finer cut. The sign $\epsilon_u$ is $+1$ for $u\equiv1$ and $-1$ for $u\equiv3\pmod 4$. So the beat's
half-trace at $t$ and at $\epsilon_u\,ut$ have one minimal polynomial over $\mathbb Q$. For relations among the cosines
of the momenta $2\pi n_j/L$ alone, $u$ prime to $L$ suffices and there is no sign: the modes $n$ and $un$ return
together and have the same first return time. A drive is this conjugation. A thing at mode $t$ driven by $u$ hops on
each axis feels the walk with every hop $u$ times as long, which is the plain walk at $ut$. So the driven frame's
half-trace and the undriven frame's, at the same mode $t$, have one minimal polynomial over $\mathbb Q$. For the beat,
and for the other three parts of a frame, the plain walk stands at $t$ when $u\equiv1$ and at its mirror $-t$ when
$u\equiv3\pmod 4$.
<!-- {#thm:3.5} lean: GaloisDrive.wave_relation_scale, GaloisDrive.relation_scale_iff, GaloisDrive.beat_trace_isConjRoot, GaloisDrive.cos_relation_scale_iff, GaloisDrive.returns_scale, GaloisDrive.period_scale_of_coprime, DriveGalois.drive_relation, DriveGalois.driven_trace_isConjRoot, DriveGalois.driven_relation, DriveGalois.driven_beat_trace_isConjRoot, DriveGalois.driven_frame_trace_isConjRoot, DriveGalois.walk_driven_trace_isConjRoot, DriveGalois.beat_hand_needed; uses: thm:3.1 -->

Proof: formally verified (F.12).

The proof is the Galois action on a cyclotomic field, $\zeta\mapsto\zeta^u$ with $\zeta=e^{2\pi i/4L}$, written with no
field automorphism: each half-angle cosine and sine is a rational polynomial in $\zeta$, and $\zeta$ and $\zeta^u$ have
one minimal polynomial, the cyclotomic polynomial. The sign $\epsilon_u$ is $i^{u-1}$: the action sends $i$ to $i^u$,
and a sine carries one factor of $i$. Both conditions are needed. The multiplier must be a unit: at $L=8$ the mode
$(1,0,0)$ first returns at frame 8 and $(2,0,0)$ at frame 4. And one $u$ multiplies all three axes: at $L=8$ the modes
$(1,1,4)$ and $(3,3,4)$ first return at frame 3, and $(3,1,4)$ at frame 6. The beat keeps the mirror: at $L=4$,
$u=3$ and the mode $(1,1,1)$ the plain beat's half-trace is $1$ and the driven beat's is $-1$, which are not
conjugate, and the plain beat's at the mirror mode is $-1$. A frame is a palindrome, its half-trace is
$\cos k_1\cos k_2\cos k_3$, and the mirror drops out. The action is classical (Washington,
*Introduction to Cyclotomic Fields*, 1997; Conway and Jones, Acta Arith. 30, 229 (1976), use it on trigonometric
sums). What is new here is its reading on the walk: every exact rational relation found at one mode of a grid holds
on that mode's whole orbit under the units.

(Appendix F gets its row F.12 when the appendices are generated again, with `paper_land.mjs`.)

## 2. `papers/CLAIMS.tsv`, one new row (tab-separated; shown with ` | `)

`I-3.5` | `papers/I.md:<line of the theorem>` | `A unit multiple of a mode is its Galois conjugate` | `scaling a mode by a unit of 4L` | `derived` | `GaloisDrive.wave_relation_scale,GaloisDrive.relation_scale_iff,GaloisDrive.beat_trace_isConjRoot,GaloisDrive.cos_relation_scale_iff,GaloisDrive.returns_scale,GaloisDrive.period_scale_of_coprime,DriveGalois.drive_relation,DriveGalois.driven_trace_isConjRoot,DriveGalois.driven_relation,DriveGalois.driven_beat_trace_isConjRoot,DriveGalois.driven_frame_trace_isConjRoot,DriveGalois.walk_driven_trace_isConjRoot,DriveGalois.beat_hand_needed` | `PROVED` | `every L > 0 and every u prime to 4L, one u on all three axes: rational relations among the quaternion parts of any words at modes t hold at hand(u) u t and conversely (wave_relation_scale); the beat's half-traces are conjugate roots over Q (beat_trace_isConjRoot); for cosines of the momenta u prime to L suffices, and the first return time is kept (period_scale_of_coprime). No field automorphism is constructed. On DriveProgram's driven frame, u hops on each axis: its half-trace and the undriven frame's at the same mode are conjugate roots (driven_trace_isConjRoot; every odd u on the 32-grid, walk_driven_trace_isConjRoot), and all four parts are related with the mirror mode for u = 3 mod 4 (driven_relation); the beat's half-trace needs the mirror (beat_hand_needed). Three different hop numbers on the three axes are not one conjugation and are not in the statement` | `-`

## 3. `PRIOR_ART.md`, the row "I · recurrence" (a root document). One sentence added at the end of its last cell:

> That a unit multiple of a mode is its Galois conjugate (Theorem 3.5) is the classical action on a cyclotomic field
> (Washington, *Introduction to Cyclotomic Fields*, 1997; Conway and Jones, Acta Arith. 30, 229 (1976)); credit it, and
> claim only its reading on the walk's words. Neither source was read in the session that proved the theorem: both were
> already cited here for the arithmetic of Theorem 3.2.

## 4. `CLAUDE.md`, the discoveries table, row DISC-02, last cell (a root document)

Now: `I, all L on paper; Lean census at L=32.`

Proposed: `I, all L in Lean (PeriodsEveryL.lean, PeriodsCount.lean); the census at L=32 is a run.`

## 5. The record of the paper's second archived version (committed locally: branch `claude/one-walk-v2-record`, commit `5c81210f`)

`PROCESS.md`, the paper step (a root document):

> - **The tag.** The paper cites an archived snapshot: the git tag (for `papers/one_walk/one_walk.tex`, `one-walk` for
>   the version of 19 December 2026 and `one-walk-2026-12-30` for its revision of 30 December 2026). The
>   branch is merged with a merge commit, never a squash, and the tag sits on the merge. Between the commit the
>   appendices name and the tag only the papers differ, so its Lean, code and records are the tag's;
>   `paper_land.mjs --check PAPER... --rev one-walk-2026-12-30` checks the revision.
> - **The archive.** The research lead registered the paper at Zenodo on 2026-12-19: 10.5281/zenodo.25430729 names
>   that version, and 10.5281/zenodo.25430562 names the paper across its versions. On 2026-12-30 the research lead added
>   the revision as a new version, 10.5281/zenodo.25807179. Each version of the record holds its tag's `one_walk.pdf`
>   and `one_walk.tex`, byte for byte. A tag that is archived never moves: a later version of the paper
>   takes a new tag, and the research lead adds it to the record as a new version.

`papers/ONE_WALK.md`:

> It is archived at Zenodo: 10.5281/zenodo.25807179 (this version, the revision of 30 December 2026, the files at the
> git tag one-walk-2026-12-30), 10.5281/zenodo.25430729 (the version of 19 December 2026, the files at the git tag
> one-walk) and 10.5281/zenodo.25430562 (all versions).

`papers/README.md`, the two sentences that named one archived version:

> (19 December 2026, revised 30 December 2026; PDF; the revision is doi:10.5281/zenodo.25807179, and the version of
> 19 December is doi:10.5281/zenodo.25430729).
>
> Zenodo holds both versions of the paper, each one's PDF and LaTeX source byte for byte: the version of 19 December
> 2026, at the git tag one-walk, and the revision of 30 December 2026, at the git tag one-walk-2026-12-30. The text here
> is the revision, which adds [unchanged]. 10.5281/zenodo.25807179 names the revision, 10.5281/zenodo.25430729 names the
> version of 19 December, and 10.5281/zenodo.25430562 names the paper across its versions. The repository at a version's
> tag holds the Lean, the code and the records that version's appendices cite.

`docs/ladder/scientists.html`, the card "The paper, and how to cite it" (a page; a merge to main deploys it):

> Published at Zenodo on 19 December 2026, and its revision on 30 December 2026. Zenodo holds each version's PDF and
> LaTeX source, byte for byte the files at a git tag of this repository: `one-walk` for the version of 19 December and
> `one-walk-2026-12-30` for the revision. The Lean, the code and the records a version's appendices cite are its tag's,
> and an archived tag never moves.
>
> The files in this repository are the revision of 30 December 2026, the latest version at Zenodo. It adds [unchanged].
> (The sentence "The version archived at Zenodo is that of 19 December 2026." is removed.)
>
> - DOI, all versions: https://doi.org/10.5281/zenodo.25430562
> - DOI, the revision of 30 December 2026: https://doi.org/10.5281/zenodo.25807179
> - The Zenodo record of the revision: https://zenodo.org/records/25807179
> - DOI, the version of 19 December 2026: https://doi.org/10.5281/zenodo.25430729
> - The Zenodo record of that version: https://zenodo.org/records/25430729
> - The archived source: CIRISAI/CIRISHolon at the tag one-walk-2026-12-30 for the revision, and at the tag one-walk
>   for the version of 19 December

`docs/ladder/end_smoke.mjs`: the three new links are added to its list of archive links.

Checked on that commit: `node docs/ladder/end_smoke.mjs`, 101 checks pass, 0 fail; `holonc --check --vectors`, 0 fail;
`paper_land.mjs --check papers/one_walk/one_walk.tex --rev one-walk-2026-12-30`, LANDED.

## 6. `CLAUDE.md`, "Building and running", the Lean paragraph (a root document)

Now: "Lean 4.14.0 with the pinned Mathlib is installed on this Mac through elan (`export PATH=$HOME/.elan/bin:$PATH`)."

Proposed, the rest of the paragraph unchanged:

> Lean 4.37.1 with Mathlib pinned at its tag `v4.37.1` (`lean/lean-toolchain`, `lean/lakefile.toml`,
> `lean/lake-manifest.json`). elan fetches the toolchain at the first call (`export PATH=$HOME/.elan/bin:$PATH`), and
> `lake exe cache get`, run once from `lean/`, fetches Mathlib's built files.

It applies when the branch `claude/lean-4.37` lands. Until then main is on 4.14.0.

## 7. `GANTT.md`, rows A9a and A9b (a root document)

Both rows read "Not started" on main at `8c600166`. The record of 2026-12-19 holds a staked run for each, and neither
`GANTT.md` nor `CAMPAIGNS.md` names it. Proposed last sentences, the task's own sentence before them unchanged:

A9a:

> **Staked, run and proved (LOCAL-STATE-2, 2026-12-19):** every gate green, every plant convicted, and all 31 owed
> statements proved as stated in `LocalState.lean`. On a three-site ring at `π/12`, at each of the three classes of read
> operator (`spin`, `walkOn`, `walkAll`): READER-W reads KEPT-NEEDED-PER-WALKER, READER-S reads KEPT-NEEDED-SET and JOINT
> reads JOINT-TRIPLE-SEES-BOTH; CONTENT reads CONTENT-DIFFERS; OCC3 reads OCC3-SPLIT-BOTH with the reader bit in the mode
> and OCC3-SPLIT-BY-CELL-ONLY without it (`conformance/unify/A9A_LOCAL_STATE_RESULTS.md`). With the research lead: Q1,
> which selects OCC3's reading; Q2, which no rule reads; Q3 (ii), which selects among three classes that answer alike.

A9b:

> **A9b-1 staked and run (ENCOUNTER-1, 2026-12-19),** on the box `Z_3^3` at `θ = κ = π/60`: LONE-BEAT reads
> KEPT-NEEDED-BOTH at 52 of 52 starts, PAIR-JOINT reads JOINT-WRITTEN and MEET-WHEN reads WHEN-SEEN-ALL
> (`conformance/unify/A9B_ENCOUNTER1_RESULTS.md`). Six of its eight owed Lean statements are decided: two in
> `Encounter.lean`, four in `EncounterOwed.lean`; for `pair_meet_not_product` and `pair_readers_see_meeting` the
> instrument's exact certificate stands. The recorded meeting keeps the exact local law of the pair's charge at every
> strength, on a kept reader and on a fresh one (`EncounterCurrent.lean`, `FreshEncounter.lean`). **Not started:** the
> term at occupancy three and above (A9b-2), which `triple_invisible` leaves open, and the finite-density state and its
> evolution. With the research lead: QA, QB and QC.

A10 and A14 then read "blocked on A9b-2 and the rulings", in the lead's words.

## 8. The six questions the two stakes left with the research lead, each with what the record says

| question | the stake's words | what the record says |
|---|---|---|
| QA | whether A9b's read is HAND-9's forced reader | Yes by the ruled line: "The read's reader is forced. It is one reader, kept across the beat and turned at every hop" (`ReadStack.lean`, `KeptLeak.lean`). ENCOUNTER-1 reads the same on the box: kept differs from fresh and from once a frame at 52 of 52 starts, and Lean now proves both differences at one of them |
| QC | which reading of MEET-READ at three occupants A9b-2 stakes | Both: the stake's section 12 has A9b-2 enumerate both |
| Q2 | "some pair" or "every pair" in U1 and U2 | No rule reads it, and no rule changes under either reading (mend 4) |
| Q3 (ii) | which `A` is the walk's on the walk's cell | A9a's three classes answer alike, and A9b-1 is staked on `A = 1 ⊗ s_n`, `walkAll`'s form. It selects for A9b-2 only |
| Q1 | whether the reader bit is part of the mode U1 caps | With the reader kept, each walker carries its bit, which is reading (a). OCC3 then reads OCC3-SPLIT-BOTH. This is the session's reading of the ruled line, not a ruling |
| QB | whether "a read is a meeting" is the record's word for MEET-READ at two walkers | Not on record. What Lean now holds for MEET-READ: it commutes with each walker's read at every angle and strength (`meet_commutes_read`), and it keeps the pair's local law on a kept and on a fresh reader. Its strength `κ` from the walk is not derived |

One word on QA, QC and Q1 lets A9b-2 be staked.

## 9. A record beside ENCOUNTER-1's decisions (committed locally, `ddb88e61`)

`conformance/unify/a9b_encounter/DECIDED_2026-12-30.md` records four of the six statements left owed: three proved as
stated, one proved for unit vectors with its unrestricted form refuted. They sit in `lean/CIRISHolon/EncounterOwed.lean`
and not in the frozen `Encounter.lean`, which the stake names as their place. Moving them is the lead's.

## 10. The price: a reading outside PRICE-FORM-2's instrument (nothing written to the record)

The band integral `I` of `A = -2 I / (π ln 3)` was evaluated on the CPU, from the exact integrand, by two quadratures
written apart from the staked grid:

| | `I` | `A` | `A - 32/9` |
|---|---|---|---|
| Gauss-Legendre after a Duffy split, 36 to 60 nodes a side | `-6.13577430779` | `3.55553572759` | `-1.9828e-5` |
| tanh-sinh on another domain, step 1/20 | `-6.1357743070` | `3.5555357271` | `-1.9828e-5` |
| the record's own committed cell B21 (GPU, 550,133,760 points) | `-6.1357750534` | `3.5555361596` | `-1.94e-5` |
| the hypothesis | `-6.1358085248` | `3.5555555556` | `0` |

The stake's bar is `1e-6` in `A`. The price on this reading is `0.0205143011`, against the closed form's `0.0205144390`
and level six's `0.0205139`. The stake's own drafter projected "about `2e-5` below `32/9`". This session reran the first
method (`-6.1357743077671` at 30 nodes, the same digits), the second at its coarsest step (`-6.1357742306572`, the same
digits) and the staked rule with its stencil on cell A9 (`-6.1344229795` against the committed `-6.1344230600`).

A search for another small closed form found none: over 455 bases of three constants drawn from `π ln 3`, `π ln 2`, `π`,
`π²`, `π³`, `π√3`, `π√2`, `π G`, `π ln(1+√2)`, `π ln(2+√3)`, `ln 3`, `ln 2`, `√3`, `G` and `1`, with whole coefficients to 60,
the smallest residual is `2.9e-9`, the size chance gives; a relation that holds reads under `1e-11`. A planted relation,
`9 C + 16 π ln 3 - 5 π = 0`, was found at `3.6e-15`. The integrand holds cube roots of a trigonometric polynomial.

It is no branch of PRICE-FORM-2: the instrument is not the staked one, no error is proved, and the grid's row C and its
controls wait on the research lead's word. Rows `CL02f` and `P4d` stay OWED and no page changes. The ruling is the
research lead's.

## 11. `CAMPAIGNS.md`, a block for the books of a fusion (proposed, with brief 51)

The build agent's proposed block is applied
with the build's commit on the research lead's word.

## 12. `GANTT.md`, rows A4a, A5, B14a, B16a and F3a (a root document), added 31 December

Found by code on 31 December: every row's status word against the results files named for its task. `GANTT.md` was
last written on 2026-12-18. Seven of its rows read "Not started" on main at `9ec900d1` while main holds a frozen stake
and results for the task, each dated 2026-12-19: these five, and A9a and A9b of section 7. Proposed last sentences, the
task's own sentence before them unchanged:

A4a:

> **Staked and read with A5 (OMITTED-BOUND, 2026-12-19):** DSTAR reads DSTAR-15 at L = 12, DSTAR-17 at L = 18 and
> DSTAR-17 at L = 24, each an upper bound from the trivial cap 2: the depth where the binomial chance of more than `d`
> neighbours in the 216-site window falls below the bar (`conformance/unify/A5_OMITTED_BOUND_RESULTS.md`, runs 1 and 2
> of 3; run 3 waits for the old box). A4 takes DSTAR-d at each L, the four sizes at `d*` for n = 19 as upper counts, and
> K2's `hhat_j` as its release bound. The run gives upper counts and no lower count, so whether layer `d*` fits the
> 1 GiB arena is A4's.

A5:

> **Staked, run and proved (OMITTED-BOUND, 2026-12-19, under amendment 3):** LEAN reads PROVED-AS-STATED
> (`A5OmittedBound.lean`), CLOSED reads K2, ENUM reads ABOVE-ALL and LOOSE reads HELD, on runs 1 and 2 of 3
> (`conformance/unify/A5_OMITTED_BOUND_RESULTS.md`). The bound meets `1e-6` at depths 15, 17 and 17 for L = 12, 18 and
> 24, and it shows no decay of omitted history from depth 4 on. The results' own limit: "Not to be said from this: that
> 15 to 17 steps of shared history are needed, or that omitted history decays."

B14a:

> **Staked and run (SPECIES, 2026-12-19):** `Species.lean` defines `S`, and all 13 statements L1 to L13 build as
> staked: LEAN reads ALL-AS-STATED under amendment 3, EXTEND reads EXTEND-NO-EDIT and PLUG reads PLUG-AS-IS on
> `ConeQuant.cone_within` (`conformance/unify/B14A_SPECIES_RESULTS.md`, run 2 of 3). MEMBER reads NONE-FILLED by script:
> the charged member (B5) and the transverse member (B8) each read OWED. Owed: the by-hand second reading of MEMBER;
> OBLIG item 1 to B5 and B8 and item 2 to B9 and B10; item 4, a ruling. The results name the run "a proof check of answers seen
> before the freeze, not forward evidence".

B16a:

> **Staked and proved (CONE-WITHIN, 2026-12-19):** `ConeQuant.cone_within` is in the library as the stake's section 3.2
> states it, with all 35 staked declarations pinned, and the second instrument found no violation of the staked
> `coneBound` on 3 seeds, 8 families and 1,000,000 draws a family on each seed
> (`conformance/unify/B16A_CONE_WITHIN_RESULTS.md`, run 2 of 3). B16 goes through its `δ`.

F3a, F3b:

> **F3a staked and proved (CONTACT-TURN, 2026-12-19):** all eight Lean rules read PROVED-AS-STATED in
> `ContactTurn.lean`, 28 staked declarations; AFFINE reads SIGN-ONLY, exactly the 131,072 staked affine triples, and
> FIBRES reads PENCIL, 7,232 frames in fibres of 4, 64 and 1,024
> (`conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md`). A contact turns the walk at setting `m` exactly when it lands the
> thing in the frame's fibre of `m k`. On the 32-grid a contact that is the identity at every place but one place of one
> walker, or at every pair of places but the meeting places of a pair read on the tagged walker, applied once, is not
> the turn at any driven setting: from every mode it reaches every mode but at most one. **Not started:** F3b, the
> repeated contact on the kept reader.

Other lines of `GANTT.md` that name these tasks as open, for the same rewrite: line 33 ("B1 (land), F3a (G6)"), line 42
(the list of what waits on nothing), line 46 ("Where M4 stands"), and the "Blocked" words of A4, A6, A7a, A7b, A10, A11
and A14. With the seven rows read from the record, A4 waits on A1 to A3 and F3b on nothing.

A fact for the run counts. Each results file counts CI's job "Object contract (Lean)" as a run owed ("1 of 2",
"1 of 3", "2 of 3"). That job passed on main at `fd2eec72` on 2026-12-20, run 50558514199, with `ContactTurn.lean`,
`ConeQuant.lean`, `Species.lean`, `A5OmittedBound.lean`, `LocalState.lean` and `Encounter.lean` in the library.
Whether it is the run each stake names is yours to rule.
