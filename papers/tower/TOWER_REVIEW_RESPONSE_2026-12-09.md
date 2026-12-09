# The blind review of 2026-12-09: the authors' response

The review is `TOWER_REVIEW_2026-12-09.md`: 24 must-fix items and 25 should-fix. Its first finding is that the
mathematics checks: the read's twenty-two theorems, the speed bound, the census of returns, the thirds identity, the
sixteen's combinatorics and the rank-one algebra, with most numbers matching their run files. Its citations were
checked and are sound. This response answers each must-fix item under the rubric the fair table states for itself.

## The rubric, and the score

`STEELMAN.md` scores by five words, the same in every column. *Derived*: comes out of the theory. *Partly*: a
candidate, a conditional result, or one measured number fewer. *Measured*: taken from observation and not explained.
*Assumed*: built in by choice. *Open*: no account. A row's word is the word for what the record derives; what is owed
beyond it is a campaign, named in the row, and a campaign does not weaken the row it follows.

The referee scored by another rule: a postulate counts as assumed in every column, and a value found after the data
counts as measured. Its 7.5 of 18 is the table under that rule.

Scored again under the table's own rubric on 2026-12-09, row by row against the steelman's own floors, the frame is
13 of 18: 9 derived, 8 partly, 1 open, against the smooth GUT's 7 and the Standard Model's 2. Three rows that read
derived are partly by the rubric's own words, each with its owed edge named in the row: one top speed (the term for
the electron's speed, campaign 44), dark energy (the cell's length,
campaign 38), dark matter (the mass of a closed set, campaign 139). `STEELMAN.md` gained the section "The owed
edges". The frame leads and trails on no row.

## Item by item

Status words: **applied** (the page changed, on branch `tower/finish`), **stands** (the record already says it, cited),
**owed** (a run, a derivation or an edit, with its campaign).

| # | the review's item | response |
|---|---|---|
| 1 | neutrino masses "with no neutrino measurement" | **Stands, as partly.** The three values come from the lightest mass, which the horizon fixes, and the rule's ratios `1 : 4 : (3 + sqrt 3)^2`; no measured gap enters them. That the rule was found after the data and that its fits count as zero is on the record in `NU_GAPS1_STAKE.md` and in `STEELMAN.md` ("The neutrino masses: a prediction on the record"). Its test is the gap ratio `33.361`, frozen ahead of its measurement. **Owed:** the rule derived from the walk, and the walk's own lightest mass against the horizon's (campaign 118). |
| 2 | tan beta `51.9` and its outputs | **Stands; the row now names what is owed.** With the measured horizon out of the inputs the loop closes at one tan beta, `51.9`, and the washout there is `K = 2.86` (`TABLE_ROWS2_RESULTS.md`). The same coupling puts the top at `178.5` GeV against the measured `172.57`: stated in `STEELMAN.md`, "What the locks give". **Owed:** one tan beta for the join and the top (campaign 136). |
| 3 | RANK-JOIN-1 not carried | **Applied.** Paper 7 (the abstract's sentence and the campaign's item), `STEELMAN.md` (the tower's opening, "What the locks give", "What would end the frame") carry the read: `104.6` GeV leaves the join open at 37 of 37 grid points, and `181.0` GeV, a factor `1.731`, closes it at the band's edge. |
| 4 | three families: the Lean hypothesis, "staked and read", the tripling | **Applied, and the factor three derived.** The keystone's stake said the factor three was chosen. It is the walk's own: a frame moves the front three cells along colour's axis, and a step of three cells is a lattice three times finer, proved in Lean (`ForcedThree.lean`) and run on the kernel and the chip (`conformance/unify/FORCED_THREE.md`). The row is derived. "Staked and read" now reads "a hit under amendment 1" in `STEELMAN.md`, the introduction and paper 0, the wording of the ruling of 2026-12-07. The Lean theorem's hypothesis, a state held on one class, is in the ledger as narrower (`CLAIMS.tsv`), with the step from copies to classes owed. **Owed:** the two light families' masses, the ninefold and the count of light neutrinos (campaign 131, named in the row). |
| 5 | one top speed and the interacting theory | **Applied: the row is partly.** The derived part is the cone: one cell per frame, proved in Lean, with paper 1 stating both the support's cone and the packet's bound. `STEELMAN.md` floor 8 states the term openly: without it the electron trails light by `2.5e-3`, and one term of the walk's computed size, `0.0205` for each unit of coupling and alike on the three directions, gives them one speed. **Owed:** that term derived from the walk, the regulator ladder, the partners' loop, two loops (campaign 44). |
| 6 | "converged", the transcription, PRICE-FORM-2 | **Applied and owed.** The price is `0.0205139`, steady to five figures over six resolutions. The closed form with `32/9` is a hypothesis under PRICE-FORM-2, as `CLAUDE.md` and `STEELMAN.md` floor 8 say, with the slower step (`0.76`) stated there. Paper 4's level-3 coefficient is corrected to `3.555384`, with its step `7.9e-5` and its ratio, eighty. PRICE-FORM-2's stake and amendment 1 are brought onto this branch from `unify/price-form2-run`. **Owed:** the stake's misfits amendment, its grid on the GPU, and paper 4's eleven pending marks filled from it (campaign 128). |
| 7 | "no regulator in it" and the readout point | **Stands in the steelman; owed in paper 4.** `STEELMAN.md` floor 8: "what is chosen is the point at which it is read, and how the price moves with that point is known in closed form". **Owed:** paper 4's abstract and conclusion name the readout point beside the number (campaign 44). |
| 8 | dark matter and the mass reading | **Applied: the row is partly, a candidate.** Its derived part is the sixteen's group-read squared charge against the proton's, a theorem and a run (`5.3333` against `5.364 +- 0.065`). The row and "What the locks give" state that the mass reading is a campaign, and `CAMPAIGNS.md` 139 states the upkeep's `4.6192` and why the two observables differ. **Owed:** the mass of a closed set (campaign 139); one sixteen for each baryon (campaign 136); papers 5 and 8 pointing to campaign 139 beside `4.6192`. |
| 9 | dark energy as an identity | **Applied: the row is partly; the algebra is now in Lean.** `StraightLine.lambda_cell_area` proves `Lambda l^2 = 3 / N^2` and the share `(n / N)^2` from the de Sitter relations; the ledger row moves from absent to narrower. What the frame adds to the identity is the count `N` from the join. **Owed:** which length is the cell (campaign 38), named in the row. |
| 10 | top and bottom: the bottom's threshold, the credit | **Stands in the record; owed in paper 7.** `MASSES1_RESULTS.md` carries the bottom's threshold, and `PRIOR_ART.md` (C25 and its credits) the credit to Ananthanarayan, Lazarides and Shafi. **Owed:** the same credit in paper 7 (an edit). |
| 11 | thirds "never the lone word, at every corner that turns" | **Applied.** `STEELMAN.md`, the introduction and paper 3 now say what `Forced.lean` proves: the closed group holds exact thirds at every corner that turns; read alone a word holds `1/2`, `1/2`, `0` at the corners with one `pi` and `1/2`, `1/4`, `1/4` at those with two; at the corner with three the colours are one word and it holds the third. |
| 12 | hypercharges and paper 5 line 35 | **Stands in the record; owed in paper 5.** SIXTEEN-FORCED-1 states its premises and its result: with the corner bits as colour (6 of 96, from the walk's own charges) and the beat as the first weak bit, the second weak bit is forced, 1 of 65,536. Paper 5's picture paragraph (line 35) predates it and says the assignment is a choice. **Owed:** paper 5 brought to one statement, and the parity rule joined to the corner's phase in Lean (the ledger's row P5j; campaign 137). |
| 13 | the gauge group | **Stands.** The search is the classical one and is credited to Georgi and Glashow and to Okubo in paper 5's appendix. The frame's part is the sixteen, which the walk's word gives; the group is the one that carries it (4 of 132). |
| 14 | strong CP | **Stands, as partly.** The row is a conditional result and states its condition, rank one, and its campaigns. **Owed:** what breaks rank one must keep the angle unobservable while giving the light quarks their masses (campaigns 131, 135). |
| 15 | the sign of the excess | **Owed, a check.** Paper 6 (line 156) states the sign under two choices; `CLAUDE.md` step 5 states it for the record's assignment. The two are to be set side by side against FIRST-HEAT-1's rows and stated one way (campaign 119). |
| 16 | the first heat's branches | **Owed, an edit.** Paper 0 carries FIRST-HEAT-2's arm A2 as read (`1.4e-5`, `3.8e-5`); the branch letters of `FIRST_HEAT2_RESULTS_PART2.md` and its three rulings go beside it when the rulings are made (campaigns 119 to 122). |
| 17 | the horizon's band | **Stands.** The stake's band and its result are as the introduction says. `STEELMAN.md`, question 6, gives the draws: the band holds in `0.5085` of 100,000. |
| 18 | "no free parameter" | **Stands, as ruled 2026-12-07, with the list adopted.** For the frame an observable is derived or a derivation is owed. The review's fourteen items are that list of owed derivations: tan beta (136); the cell's length (38); the turning law (100b, as paper 8 names it); the tripling (131); the readout point and the term (44); the identity value of the lightest mass and the three patterns (118); the bottom's threshold, the partner window and the particle content (59, 73, 88); the joining premise (136); the wall's position (12); the read's axis and widths (117). The lattice's size, 32, is an owed edge with no campaign named in `CAMPAIGNS.md`; task D4 opens one. |
| 19 | the row set | **Stands.** The rows are the research lead's. The four the review proposes are each inside a row's owed edge: the interacting electron's speed (row 1, campaign 44), the light families and the strange, down and bottom masses (the masses row, campaigns 88, 131), the count of light neutrinos (three families, campaign 131). |
| 20 | paper 0's mark | **Stands; one sentence owed.** Paper 0 says the calls are "none differing from its referee in any bit": a result on the kernel. **Owed:** one sentence in paper 0 on the two-sector tier's letter, (c), and that its rows were read again in order (`one_read1/TS_REREAD.md`). |
| 21 | what R1 tests | **Owed, an edit.** Paper 0 states that R1 reads each moment at the offset its read is placed at. |
| 22 | paper 7 stale | **Applied.** RANK-JOIN-1's read and D8's read (two equal masses and one zero) are carried in paper 7 and the introduction. |
| 23 | paper 8 | **Owed, an edit.** The pointer to campaign 139 beside `4.6192`; the turning law named in the abstract (campaign 100b). |
| 24 | paper 2 and Lean | **Applied.** Line 283 cites `periods_32` for the 32-lattice and pins a commit that holds `Periods.lean`. |

## Also done in this pass

- The Lean audit: 52 of 52 files check with no errors and no `sorry`; 2,802 declarations on the three standard axioms;
  twenty groups of owed lemmas proved; the walk's own turns proved to meet the drive theorem's hypotheses
  (`lean/HARDEN_LOG_2026-12-09.md`, `lean/CITATIONS_2026-12-09.md`).
- The ledgers of every earlier review: 209 reviews and 3,798 items in three ledgers
  (`conformance/review_ledger/`, on their branches), with each open item's evidence.
- `papers/tower/tower.pdf` rebuilt: 110 pages.

## The should-fix items

They are taken with the papers' ledger, item by item, under task D4.
