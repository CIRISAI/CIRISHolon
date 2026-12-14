# The blind review of 2026-12-09: the ledger of answers (task D4)

The review is `TOWER_REVIEW_2026-12-09.md`: 24 must-fix items, 25 should-fix items, and its section on speed and
computing (four passages, S1 to S4 below). Its first finding stands at the head of this ledger: the mathematics checks,
and most numbers match their run files. The first response, `TOWER_REVIEW_RESPONSE_2026-12-09.md`, answered the
must-fix items on 2026-12-09; this ledger answers every item against the record of 2026-12-13 (main at `3d6f7991`) and
brings the nine papers and the introduction to it. Branch `tower/d4-answers`.

Four words, one per item:

- **APPLIED**: a sentence went beyond its record, or the record has moved; the sentence is changed (before and after
  quoted).
- **ANSWERED BY THE RECORD**: the record, or a ruling of the research lead, already answers it (cited).
- **A RUN OWED**: the item names a run; the campaign is named.
- **FOR THE LEAD'S RULING**: the item asks for a choice, or needs a root document changed; the exact question, and
  where a root document is concerned the exact proposed text.

An item with a second part carries it after the first word.

## Counts

| disposition | must-fix | should-fix | speed and computing | all |
|---|---|---|---|---|
| APPLIED | 14 | 21 | 3 | 38 |
| ANSWERED BY THE RECORD | 9 | 4 | 1 | 14 |
| A RUN OWED | 1 | 0 | 0 | 1 |
| FOR THE LEAD'S RULING | 0 | 0 | 0 | 0 |

Every ruling asked for was made on 2026-12-13/14 and is applied: M2 (R1) and SC2 (R2) as APPLIED, SC3 (R3, kept as it
stands) as ANSWERED BY THE RECORD.
| **all** | **24** | **25** | **4** | **53** |

Several items carry a second part, a ruling or a run owed, named in the item. The list for the research lead's ruling,
with the proposed text for root documents, is at the end.

## The record of 2026-12-13 the papers now carry

- The fair table at 15 of 18 (12 derived, 6 partly, none open), on the research lead's rulings of 2026-12-12 (strong CP)
  and 2026-12-13 (the early universe in part; dark energy derived with the cell).
- The cell `4 sqrt(ln 2) / 3 = 1.110` Planck lengths, the step's one word counted whole (`ClosedGroup.cell_of_sixteen`,
  `conformance/unify/CLOSED_GROUP.md`); the step's `3.330` inside the measured `3.25` to `3.71`.
- A closed set's mass is its count of words at first order in the contact (`WordCost.lean`,
  `conformance/unify/CLOSED_SET_MASS.md`, WORD-COST-4: `5.2613` at a contact rate of half the read's turn).
- Strong CP: a mass is what the read takes, a Hermitian non-negative form, `arg det(M_u M_d) = 0` (`StrongCP.lean`).
- FIRST-HEAT-3 at the cell's own length: the first frame's bath fits (`0.8794` of capacity, B-HOT-QUIET),
  `r = 4.8e-73`, `0.70202` K, and the walk started there gives the record's excess to `7.0e-6` (A-HOT-OWED).
- FIRST-FILL-1: the heaviest state started empty asks for a filling rate equal to the expansion at the first frame,
  `428` times the published leading-order rate (Y-FLIPS, G-MORE).
- The forced three (`ForcedThree.lean`, `FORCED_THREE.md`, 2026-12-09); RANK-JOIN-1 read (the factor `1.731`, its square
  `2.996`); holonomics ruled (`1 / alpha_U = 8 pi` at the cell, `FORCE_WHOLE.md`).
- The review's rescoring, 7.5 of 18, is the table under another rubric (first response); the table stands at 15 of 18
  under its own, on the research lead's rulings of 2026-12-07, -09, -12 and -13.
- Lean since the review: `Forced.odd_iff_phase` and `forced_iff_phase` (the parity joined to the quasi-energy);
  `pattern_is_run`, `bh_charge`, `anomalies_affine`, `centring`, `StraightLine.anomalies_A5_A6`, `other_parity`
  (paper 5's finite statements); `vel_axis_sq_neg`; `Antiparticle.choi_not_psd`; `OffsetWalk.three_cylinders`;
  `StraightLine.ladder_rescaling`, `net_linear`.

## The must-fix items

**M1. The neutrino masses "with no neutrino measurement".** ANSWERED BY THE RECORD. The rule's post-hoc status is on
the record where the rule is stated: `NU_GAPS1_STAKE.md` (found after the data; fits count as zero; the walk's own
lightest `1.61` meV), and `STEELMAN.md`, "The neutrino masses: a prediction on the record". The wording is the
research lead's, ruled 2026-12-07 (the maximal: "all three neutrino masses with no neutrino measurement"). Paper 7 states
that `m1 = 2.2404` meV "is counted from the measured horizon". The claims ledger now carries the numbers with their
record (row TIn). The test is the gap ratio `33.361`, frozen. A run owed: the rule derived, and which pattern takes
which mass (campaign 118); NU-ORBITS (2026-12-13) puts the rule's five rows in three CPT orbits, three light states.

**M2. tan beta `51.9` and its "outputs".** APPLIED on the research lead's ruling of 2026-12-13/14 (R1): "outputs of the horizon, evaluated in the loop". Asked as: The record: TABLE-ROWS-2 was not staked before it
was run (`TABLE_ROWS2_RESULTS.md`, line 5); `K` is computed by the loop; the lightest mass is computed from the final
horizon alone (`engine/crates/holon-closure/src/frame.rs`, `lightest_mass_mev(n_final)`), so on the measured horizon it
is `2.24` meV at every tan beta, and the sum follows from it with the measured gaps. The top's `178.5` GeV at `51.9` is
stated in `STEELMAN.md` ("What the locks give"), paper 7's abstract, and now paper 7's body against its own bar
(`3.4 %` against `1.29 %`). **Question:** keep "with K, the lightest neutrino and the sum as outputs" (the maximal,
2026-12-07), or write "the loop closes on the measured horizon at tan beta `51.9`, where `K = 2.86`; there the lightest
neutrino is `2.24` meV and the sum `61.37` meV"?

**M3. RANK-JOIN-1 not carried.** APPLIED (with the record's application of 2026-12-09 to paper 7 and `STEELMAN.md`).
Paper 6, before: "the closed loop at the masses engine's own coupling lands on the measured horizon at $K=2.86$, the
value this note uses, at $\tan\beta=51.9$, and campaign 130 reads the two against each other." After: "... gives $K=2.375$
at $\tan\beta=50$ and lands on the measured horizon at $K=2.86$, the value this note uses with one Dirac coupling at
$\tan\beta=50$, at $\tan\beta=51.9$. Campaign 130 has read rank one against the join (RANK-JOIN-1): at rank one's Dirac
mass, $104.6$~GeV, the join stays open at $37$ of $37$ grid points, and $181.0$~GeV, a factor $1.731$ whose square is
$2.996$, closes it at the band's edge." Paper 7's conclusion, before: "one $\tan\beta$ for the join and the top, rank one
against the join and what breaks rank one are the next runs (campaigns 136, 130, 131)." After: "rank one against the join
is read, and $181.0$~GeV, a factor $1.731$, closes it at the band's edge (campaign 130); one $\tan\beta$ for the join and
the top and what breaks rank one are the runs owed (campaigns 136, 131)." Paper 7's records appendix: "not run" becomes
"read 2026-12-09 in `unify/RANK_JOIN1_RESULTS.md`". `STEELMAN.md` line 59's `205.1` GeV is the join's own Dirac mass
(FRAME-JOIN-1) and `181.0` the band's edge: both are on the record and both are stated.

**M4. Three families.** APPLIED. (a) The Lean hypothesis, a state held on one class, is in the claims ledger as
NARROWER (F5, rows CL06f, SM36, SM383, P0r7, P7g). (b) Paper 7, before: "Three families fall out, one heavy, staked and
read on $1{,}296$ of $1{,}296$ modes." After: "Three families fall out, one heavy, read on $1{,}296$ of $1{,}296$ modes, a
hit under amendment~1 of the stake. The three copies are forced: a frame's hops total three cells, one for each direction
(`ForcedThree.frame_spans_three_cells`), so the walk's step along colour's axis is three cells, and on a walk whose step is
three cells each class of sites carries an exact copy of the walk (`ForcedThree.three_copies`; `FORCED_THREE.md`)."
(c) The tripling: paper 7, before: "how the record's coarsest cut of the beat in time sets this tripling of cells in space
is campaign 131's run." After: "The three is the walk's own: a frame's hops total three cells, one for each direction,
and a hop three times as long is the frame at mode $3k$, so $U(3k)$ is the walk driven at three, and each class of sites
carries an exact copy of the walk." The ninefold, abstract before: "nine identical copies of the whole pattern are
removed by what breaks rank one." After: "The ninefold of the whole pattern is owed by what breaks rank one (campaign
131)." Section, before: "that excess is a cost of the claim." After: "the ninefold is an owed edge of the heavy
spectrum, with what breaks rank one (campaign 131)." Paper 0's relations row and `NEW_TOWER.md`'s floor 7 carry the
forced three. LEP's count of light neutrinos is the ninefold's, campaign 131. THREE-FAMILIES-1's outcome T is stated in
paper 7 ("not the stricter sense of the programme's family test").

**M5. One top speed and the interacting theory.** APPLIED. The row is partly, with its owed edge named (campaign 44),
since the research lead's ruling of 2026-12-09. Paper 4, before: "and before the counterterm $c_e-c_\gamma=-2.45\times10^{-3}$
at $\alpha=1/105$." After: "The unit of the coupling is $e^2=4\pi\alpha$. ... and without the term that gives the particle
and light one speed $c_e-c_\gamma=-2.45\times10^{-3}$ at $\alpha=1/105$, which is $-X_F\,e^2$; that term, of the size $X_F$
computes, is owed as a derivation from the walk (campaign~44)." Paper 1 now separates the support's bound from the
packet's: before, "one cell per frame along each axis (Proposition~p:comp; step~1 ...)"; after, "one cell per frame along
each axis, as a bound on the support, the sites a state reaches in $n$ frames (step~1 ...), and as a bound on each
component of a packet's velocity (Proposition~p:comp)".

**M6. "Converged", the transcription, PRICE-FORM-2.** APPLIED. The transcription (`3.555384`, "eighty") was corrected on
main on 2026-12-09. PRICE-FORM-2's stake and amendment 1 are on main (`conformance/unify/PRICE_FORM2_STAKE.md`,
`PRICE_FORM2_AMEND1.md`). The claims ledger's row CL02r, before: "the sixth level's 0.0205139 has no file under
conformance/ on main"; after: it cites `PRICE_FORM1_RESULTS.md` and `price_form1/runs/l2gpu/P_L6.json` (`A = 3.5554758`,
`X = 0.0205139`). The price reads `0.0205138`, `0.0205138`, `0.0205139` at the fourth to sixth resolutions; PRICE-FORM-1's
branch NOT-PINNED is on the coefficient's limit against `32/9`, which paper 4 states with its slower step (`0.76`).
A run owed: PRICE-FORM-2's grid, and paper 4's pending marks filled from it and from the census (campaigns 128, 113).

**M7. "No regulator in it" and the readout point.** APPLIED. Paper 4's abstract, before: "the same along the three axes
to $6\times10^{-9}$, with no regulator in it." After: "... with no regulator in it, read at the record's readout point
$(\kappa,\xi,p)=(3,1.8,0.8)$ in units of the regulator, where the origin's logarithm is zero; read at another point the
price moves by $\ln[\kappa^2/(\xi^2+(3p)^2)]/(16\pi^2)$, in closed form." The conclusion names the point the same way.

**M8. Dark matter.** ANSWERED BY THE RECORD. The row is derived on the research lead's ruling (2026-12-11, `CLOSED_SET_MASS.md`;
`CLAUDE.md`, the maximal): a closed set's mass is its count of words at first order in the contact, one observable for
the sixteen (`16/3`) and the neutron (`1`), which is what CMP-SPLIT asked for. WORD-COST-1's `4.6192` is the hold on the
one sharp mode that does not turn; held over its corner's part of the zone the origin's word pays `91.617 %` of a quark's
word, and the sixteen read `5.2613` (WORD-COST-4). Papers 5 and 8 and the introduction now carry this (M23, S21). Second
part, FOR THE LEAD'S RULING: why the sixteen, with coloured and charged words, neither annihilates nor scatters, and how
it meets BBN and the CMB, is in no campaign; see R5.

**M9. Dark energy on an identity.** ANSWERED BY THE RECORD. The row is derived on the research lead's ruling of
2026-12-13, with the cell counted from the step's one word (`ClosedGroup.lean`, `CLOSED_GROUP.md`). The algebra
`Lambda l^2 = 3/N^2` is in Lean as the de Sitter relation (`StraightLine.lambda_cell_area`), the ledger row CL11c
NARROWER with what the join owes. The count from the join across tan beta is stated in the row. A run owed: one tan beta
for it (campaign 136). The introduction's row is brought to the ruling (below, "The introduction").

**M10. Top and bottom: the bottom's threshold, tan beta, the credit.** APPLIED. Paper 7, before: "The relation
$y_t=y_b=y_\tau$ holds exactly only in the limit where the rate itself goes to zero." After: "... That relation at
unification is the third-family Yukawa unification of Ananthanarayan, Lazarides and Shafi [ALS] and of Hall, Rattazzi
and Sarid [HRS], a convergent finding." Paper 7 states the bottom at tree level and its threshold ("$m_b(m_b)=4.867$~GeV
at tree level, closed by a threshold of the size the supersymmetric spectrum allows"). Before: "and the tension depends
on that choice." After: "and the tension depends on $\tan\beta$; one $\tan\beta$ for the join and the top is campaign
136's run." The strange and down quarks belong to the light families (campaigns 88, 131).

**M11. Thirds "never the lone word, at every corner that turns".** ANSWERED BY THE RECORD. Applied on main on
2026-12-09: the introduction, `STEELMAN.md` and paper 3 state what `Forced.lean` proves, corner by corner
(`corner_alone`, `corner_alone_two_pi`, `all_pi_lone_third`).

**M12. The hypercharges and paper 5's own words.** APPLIED. Paper 5's picture, before: "``Minus one beat'' is not a
result; it is the choice that makes the charges balance. The walk does not produce this assignment; the assignment is a
known labelling of one family, renamed in clock words." After: "``Minus one beat'' is the centring that makes the charges
balance: it is minus the mean time of the look (Proposition p:centre). The labelling is a known one of one family,
renamed in clock words, and the walk forces it: the first three switches are the corners of the walk's eight nodes, the
fourth is the beat, and the rule of evenness is the beat read against the node's quasi-energy, an identity of the walk."
Before: "Nothing else about the walk is used here: only a timeline of two beats of three frames each." After: "The
definitions and proofs below use nothing else about the walk, only a timeline of two beats of three frames each; the
paragraph ``What the walk forces'' of Section 3 adds the walk's eight nodes, which force the reading." Section 5 adds:
"On the walk the rule is the beat read against the node's quasi-energy (`forced_iff_phase`), so the walk fixes which of
the two its words carry." The Lean gap the review names is closed: `Forced.odd_iff_phase` and `forced_iff_phase` join the
parity to `corner_phase`; ledger row P5j moves to PROVED. The record calls SIXTEEN-FORCED-1 a derivation whose uniqueness
is arithmetic (`SIXTEEN_FORCED1_RESULTS.md`, lines 3 to 5): that is what forced means. Baez and Huerta and Hamilton and
McMaken are credited in paper 5.

**M13. The gauge group.** ANSWERED BY THE RECORD. The row is derived on the ruling of 2026-12-07 (the maximal). Paper 5's
appendix credits the search to Georgi and Glashow and to Okubo and states its scope ("Not covered: non-regular
embeddings, non-simple groups, rank above 8, dimension above 32").

**M14. Strong CP.** ANSWERED BY THE RECORD. The row is derived on the research lead's ruling of 2026-12-12: for every
walk, every read that keeps the whole and every breaking, what the read takes is Hermitian and non-negative, so
`arg det(M_u M_d) = 0` (`StrongCP.lean`, 16 theorems; `STRONG_CP_KEPT.md`). The row no longer rests on rank one's massless
quarks. The introduction's row is brought to it.

**M15. The sign of the excess.** A RUN OWED: campaigns 21 (which sector takes which order, staked) and 57 (the conversion
with its sphaleron factor). The record: paper 6 states every sign relative to the thermal start on the same ladder and
assignment ("Signs"); `CLAUDE.md` step 5's "wrong sign" and "right" are relative to the same thermal start, and so is
FIRST-FILL-1's Y-FLIPS. The absolute sign of the baryon number is 21's and 57's.

**M16. The first heat's branches.** APPLIED. Paper 0, before: "On the record: the thermal start that the matter excess
needs is the walk's own first frame, the two agreeing to $1.4\times10^{-5}$ at $a=1$ ... and to $3.8\times10^{-5}$ at
$a=3.53$ ..." After: "On the record, at the cell's own length, $a=4\sqrt{\ln2}/3=1.110$ Planck lengths ...: the walk's
first frame holds $0.8794$ of the record's capacity inside its Hubble radius, so its bath fits; its thermal gravitons
leave $r=4.8\times10^{-73}$, a background at $0.70$~K; and the walk started at that first frame gives the record's excess
... $7.0\times10^{-6}$ apart against a bar of $1.04\times10^{-3}$ (FIRST-HEAT-3). In that bath the heaviest state, started
empty, asks for a filling rate equal to the expansion at the first frame, $428$ times the published leading-order rate,
which fills it too late and turns the excess's sign (FIRST-FILL-1); what fills it at that rate is the first frame's owed
edge (campaigns 117, 119 to 122)." Paper 6 carries the same, with FIRST-HEAT-3's branches B-HOT-QUIET and A-HOT-OWED,
which at the cell's own length replace FIRST-HEAT-2's A-BLOCKED and B-BLOCKED. The review's point that arm A2 reads
the start's insensitivity is met by naming what fills the heavy states as the owed edge. Paper 6 states the `Delta L = 2`
exponents (`227`, `78`); a run owed: DL2-WASH-1, frozen 2026-12-13 (campaign 121).

**M17. The horizon's band.** ANSWERED BY THE RECORD. `STEELMAN.md`, question 6: with the tau coupling and the dilution
each drawn within 15 %, the band holds in `0.5085` of 100,000 draws (`JOIN_UNCERT1_RUN.txt`); the claims ledger's new
row TIj carries it. The joining premise is stated in paper 6 (C5); the identity value of `m1` in paper 7.

**M18. "No free parameter".** ANSWERED BY THE RECORD: the maximal, ruled 2026-12-07, and the first response's list of
owed derivations. Since then: the cell is derived (`ClosedGroup.lean`, ruled 2026-12-13); the tripling is forced
(`ForcedThree.lean`); the readout point's dependence is closed-form and now named in paper 4 (M7); the turning law: paper 8
now states that its theorem holds for `g = 1 - cos` and every `g >= 0` whose only zero is `0 mod 2 pi`, with `g` derived
from the walk owed (campaign 100b). Second part, FOR THE LEAD'S RULING: the lattice's size, `32`, has no campaign; the
first response said D4 would open one; see R6.

**M19. The row set.** ANSWERED BY THE RECORD: the rows are the research lead's (`STEELMAN.md`), and each of the four
proposed rows sits inside a row's owed edge (first response, item 19): the interacting electron's speed (one top speed,
44), the light families and the strange, down and bottom masses (the heavy spectrum, 88, 131), the count of light
neutrinos (the ninefold, 131).

**M20. Paper 0's mark.** APPLIED. Before: "none refused and none differing from its referee in any bit. Across the
class," After: "none refused and none differing from its referee in any bit: each tier's kernel computes its referee's
bits. The two-sector tier's letter is (c), and its rows were read again in the order amendment~7 sets, byte for byte
(`conformance/omega/one_read1/TS_REREAD.md`). Across the class," `NEW_TOWER.md`'s B5 is reconciled with it. Second part,
FOR THE LEAD'S RULING: TS's device plant TP17 reaches no returned bit; its replacement is pending; see R7.

**M21. What R1 tests.** APPLIED. Paper 0's relations row, before: "the eight read moments fall at thirds of the unit";
after: "a read placed after $j$ of a frame's three sub-steps, with the read width of the frame $b$ ahead, leaves its moment $b+(3-j)/3$ times the
unit", with "each read placed at its moment and the excess it leaves read against it (FRAME-SIXTEEN-1)". Section 4,
before: "the eight read moments sit on $0, \tfrac13, \dots, 2$ within $0.0200\,\%$"; after: "a read placed at each of the
eight moments ... leaves that moment times the unit within $0.0200\,\%$". Paper 5's item (ii) the same.

**M22. Paper 7 stale.** APPLIED. RANK-JOIN-1 and D8 were carried on main on 2026-12-09; today the conclusion, the records
appendix and the ninefold (M3, M4). The introduction's sized floor 11 states D8's read and the next line.

**M23. Paper 8.** APPLIED. Before: "With two words free, the upkeep of the sixteen over the proton's three is $4.6192$,
just under $14/3$, while the squared charge read on each closed set as one group gives $16/3$." After: "Held at its
corner's one sharp mode, with two words free, the upkeep of the sixteen over the proton's three is $4.6192$, just under
$14/3$. Held over its corner's part of the zone, as a word of nonzero width is, the origin's word has no weight on the
sharp mode and pays $91.617\%$ of a quark's word at a contact rate of half the read's turn and $96.902\%$ at an eighth,
and the sixteen over the proton read $5.2613$ and $5.3089$ (WORD-COST-4). At first order in the contact every word of
nonzero width costs one unit, so a closed set's mass is its count of words: the sixteen weigh $16/3$ of the proton and
the neutron weighs one proton (`WordCost.sixteen_over_three`; `CLOSED_SET_MASS.md`), the same $16/3$ as the squared
charge read on each closed set as one group, against the measured $5.364\pm0.065$." The abstract names the turning law,
before: "a beat turns a mode's flavour vector about one axis by an amount set by its momentum"; after: "... each sub-step
by $g=1-\cos$ of its angle", and adds: "The theorem holds for $g=1-\cos$ and for every $g\ge0$ whose only zero is $0$ mod
$2\pi$; $g$ derived from the walk's own travel and read is campaign 100b." Second part, FOR THE LEAD'S RULING: the names
"the electron's and the neutrino's"; see R4.

**M24. Paper 2 and Lean.** APPLIED (with the application on main of 2026-12-09: `periods_32`, the pin `be58e5f9`). Before:
"and on an axis (`vel_axis_sq`)"; after: "and on an axis whatever the sign of the other two cosines (`vel_axis_sq`,
`vel_axis_sq_neg`)". Ledger row P2h: the axial speed for both signs is proved; that the transverse components vanish
stays by hand (NARROWER, stated).

## The should-fix items

**S1. Paper 0's numbering.** APPLIED. Paper 0's floor table now uses the tower's floors: "2, 3. thirds", "4. the
sixteen's read moments", "5, 6. matter over antimatter", "7. three families", "9. the momentum left alone". Before:
"floor 4's read has keep $2\exp(-h)-1$"; after: "floor 7's read, the plane read of the three copies, has keep ...".
Before: "On floors 2 and 3 the travel is a washout"; after: "On floors 5 and 6 ...". The records keep their own
numbering, as written.

**S2. "Proposition 2".** APPLIED. Before: "Theorem~1's eight parts and Proposition~2"; after: references to
Theorem 1 and Proposition 1 by label.

**S3. Which rows use which parts of Theorem 1.** APPLIED. Before: "rows five, six and nine are where they act." After:
"rows five and six use parts (d) and (e), row nine part (b), and row seven the read's locality, that a read on one class
of sites acts on that class alone (`one_class_read`)."

**S4. WORD-COST-1's B3 rule.** ANSWERED BY THE RECORD. The stake discloses it (`WORD_COST1_STAKE.md`, section 2, item 8).
What fired is B3, the free words exactly the electron's and the neutrino's; no reviewer value moved which words are
free. "Staked apart" stands.

**S5. `tower.pdf` stale.** APPLIED. Rebuilt through the scheduler: 114 pages, introduction 4.

**S6. `cover.tex` stale.** APPLIED. Removed; `build.sh` never used it, and its text of 7 December stays at `386af7f1`.

**S7. The introduction's date.** APPLIED. "8 December 2026" is now "13 December 2026"; each paper changed is dated
"brought to the record of 13 December 2026".

**S8. The claims ledger.** APPLIED. P5j moves to PROVED (`odd_iff_phase`, `forced_iff_phase`), so CL06b, SM33 and SM318
agree with it. P3f moves to NARROWER (place 2 and the place-5 exclusion only). CL03r cites `DIAL2_RESULTS.md` (the
three-point read, `0.333334` and `0.666666`). CL02r cites `P_L6.json`. New numeric rows: TIn (neutrino masses), TIc
(couplings), TIh (Higgs), TIl (the loop at `51.9`), TId (dark ratio), TIj (horizon), TIr (`r`), P8w (WORD-COST-4), with
TIe (the cell, `ClosedGroup.cell_of_sixteen`), P8t (`WordCost.rent_is_throughput`) and P8m (the closed set's mass). Eleven
candidates that now resolve are moved into the `lean` column and the claims read again: P0cp, P1d, P5b, P5c, P5d, P5e,
P5g, P5i, P6e, P6g to PROVED; P2h stays NARROWER. The audit: ADMITTED, 0 failures; its self-test 9 of 9.

**S9. Paper 1's step 1 and the light cone.** APPLIED (M5 for line 27). Before: "This is the light cone of the walk: one
frame moves at most one cell in each direction." After: "The light cone of the walk is the support's: one frame moves a
state at most one cell in each direction, so after $n$ frames its support lies in a cube of side $2n+1$ (step~1 ...); the
proposition is the same bound on a packet's velocity, component by component."

**S10. Paper 1's archive and its count of momenta.** APPLIED. Before: "A copy of the code, the Lean files, the run
records and the numerical checks of the statements in Section s:fail is archived with this note." After: "The numerical
check of the suprema of Section s:fail is `papers/1/checks/check_sup_speed.py`, with its output beside it; the code, the
Lean file and the run records are in the repository at the commits named." The two counts are two checks: the paper's
at 200 momenta (`OFFSET1_STAKE.md`, line 4) and `PRIOR_ART.md` C1's of 2026-12-07 at 1,000, both to `6e-16`.

**S11. Paper 1's continuum limit, doublers, Strauch.** APPLIED. Added: "The cones at the eight corners of the zone are the
doublers of lattice fermions, which Nielsen and Ninomiya proved a local, translation-invariant lattice theory of one
handedness cannot avoid [NN]." and "Discrete-time walks with a relativistic continuum limit are Strauch's [Strauch]."
The continuum limit is Section 5 (the frame is $\exp(-ik\cdot\sigma+O(|k|^3))$). Second part, FOR THE LEAD'S RULING: a
campaign for the cell bound from the palindrome's `|k|^2` anisotropy (R6), and Strauch's row in `PRIOR_ART.md` (P6).

**S12. Paper 2's lines 31, 37, 289.** APPLIED. Before: "(proved; steps~7 and~8 of `StraightLine.lean`, ...)"; after:
"(proved by hand for every lattice; on the $32$-lattice checked in Lean, steps~7 and~8 ..., and the census `periods_32`
of `Periods.lean`)". Before: "Ours are the factorisation of the matrix of [CJWW] as a palindrome of one-direction steps,
the equality set of the bound, and the census." After: "The factorisation ... and the equality set of the bound are the
companion note's [Paper1]; the census is this note's." Before: "and Myerson's table is its cross-check." After: "and its
check against Myerson's table, entry by entry, is owed (`PRIOR_ART.md`, C6)."

**S13. Stake-first by commit order.** ANSWERED BY THE RECORD. The papers name the stake and instrument commits (paper 1:
`9093b91b` before `242b50ba`), and git holds their times. SIXTEEN-FORCED-1 is a derivation with an exact run, not a stake
(`SIXTEEN_FORCED1_RESULTS.md`, lines 3 to 5), and paper 5 calls it so ("computed, exact").

**S14. Commit pins older than the files cited.** APPLIED. Paper 3: "the Lean files cited, and the records of Section 6
written after that commit, are at commit `3d6f7991`". Paper 5: its finite statements "proved there too (`Forced.lean` and
`StraightLine.lean` at commit `3d6f7991`)". Paper 6: `ladder_rescaling` and `net_linear` "at `3d6f7991`".

**S15. Paper 3's thirds on beat P.** APPLIED. Added: "On this note's beat $P$, the kernel's frame run three times with the
axes cycled, a read at the two frame boundaries holds $0.333129$ and $0.666519$ of a whole-beat read at the staked turn
$\Phi=2$, and $0.336444$ and $0.669953$ at $\Phi=6$ (BEAT-CYCLE-1)."

**S16. Paper 5's two walks.** APPLIED. Added: "On beat $P$, the kernel's frame run three times with the axes cycled, a
local beat, the same eight corners fall in the orbits $1,3,3,1$ among $36$ nodes (`BEAT_CYCLE1_RESULTS.md`); the colour
bits are read from the corners, which both walks carry, and the quasi-energy from the walk of the record. A local beat
whose only nodes are the eight corners is campaign 100's search."

**S17. "6 of 96".** APPLIED. Paper 5's (ii), before: "the walk leaves its excesses at $0,\tfrac13,\dots,2$ of the unit,
each within $0.02\%$." After: "a read placed after $j$ of a frame's three sub-steps, with the read width of the frame $b$ ahead, leaves an excess of
its moment $b+(3-j)/3$ times the unit, at $0,\tfrac13,\dots,2$, each within $0.02\%$, so the charge each state is matched
against is the excess the walk leaves at its moment."

**S18. What paper 4's coefficient depends on.** APPLIED (the unit). Paper 4 now defines the coupling's unit: "The unit
of the coupling is $e^2=4\pi\alpha$", with $X_F e^2=2.45\times10^{-3}$ at $\alpha=1/105$. The rest is on the record: paper 4
says "the dearest of the four priced" and the census of all 2,048 is campaign 113's; the cut-dependence is
`STEELMAN.md` floor 8, "The price depends on how the beat is cut"; `Locks.price_coefficient` is the arithmetic of row
P4d, status OWED (campaign 128).

**S19. Paper 6.** APPLIED. The two `K` values are stated (`2.864` with one Dirac coupling at tan beta `50`; `2.375` and
`2.86` with `y_U(tan beta)` at `50` and `51.9`). Before: "the two-sector walk built that way reproduces every number here to
$1.6\times10^{-9}$." After: "... reproduces the record of this note at its three banked points to $1.6\times10^{-9}$"
(the points named in the introduction). Davidson and Ibarra credited: "In the standard mechanism that asymmetry is bounded
by the light masses, and with it the heavy mass from below, Davidson and Ibarra's bound [DI]." The CPT hypothesis is in
the abstract ("follows from CPT invariance of each step").

**S20. Paper 7's "staked and read" and the top's bar.** APPLIED (M4 for the first). Before: "The top pole mass there is
$178.5$~GeV against $172.57$;" after: "... $3.4\%$ high against this note's bar of $1.29\%$;".

**S21. Paper 8's rent and "any closed set".** APPLIED. Before: "the \emph{rent} of a beat is what the pump adds,
$a(1-\rho)$"; after: "... $a(1-\rho)$ with $\rho$ read before the pump, which at the held state is $a(1-\rho_{\rm
ss})/(1-a)$, the pump's throughput (`WordCost.rent_is_throughput`)"; Theorem 1(c) pays "$a(1-\rho_{\rm ss})/(1-a)$". Before:
"under the shared read of any closed set"; after: "under the shared read $\{0,5,10\}$ of a closed set".

**S22. ARRAY-DRIVE-1 in the steelman.** ANSWERED BY THE RECORD. `STEELMAN.md` was brought to the record on 2026-12-09
("The pilot's wall timer could not resolve a front. ... That is the walk computed on a classical chip; the staked response
of the chip as a medium is not read by it and stays campaign 133's."). Its remaining sentence is S3 below.

**S23. The ground's reach.** APPLIED. `NEW_TOWER.md`, before: "compute what quantum mechanics computes, and no more." and
"the read at `pi/4` is a perfect entangler". After: "... and no more: `BQP`, or `BQP/poly` with a cut chosen per step."
and "the read's dilation at `pi/4` is a perfect entangler ... On the certified kernel the read reaches `g <= 0.297` rad,
`0.488` rad short of `pi/4` in one beat, and two-thing computation on the tiers `S0` to `S4` names the extensions
`{E-SHIFT, E-BATH, E-COUP}` (`B2-BRIDGE`)."

**S24. `PRIOR_ART.md` C28b.** APPLIED (P6, on the lead session's word of 2026-12-13, `PRIOR_ART.md` archived whole to
`archive/2026-12-13k/` first). Before: "**Staked, not yet read** (KEYSTONE-1, a draft stake not on main)" and "No run has
been read." After: "**Read** (KEYSTONE-1, 2026-12-07, a hit under amendment 1, `conformance/unify/KEYSTONE1_READ.md`; the
three copies forced, `conformance/unify/FORCED_THREE.md`)" and "Read on 1,296 of 1,296 modes."

**S25. The tests table.** ANSWERED BY THE RECORD. The 27 shares: `HELD_CHARGE1_RESULTS.md` and `STEELMAN.md` floors 2 and
3. The dark-matter row's mass is stated (M8). The partner window against the colliders is `STEELMAN.md`'s run owed
("the superpartners it shares with the smooth GUT against the colliders"; `ONE_CONTENT1_RESULTS.md`: 3,440 of 3,851
spectra pass the coloured-partner cut; campaigns 59, 73). The introduction's tests table now matches `STEELMAN.md`
row for row, with the dark-matter row kept.

## Speed and computing

**SC1. The introduction lists the drive's fronts after the speed of light.** APPLIED. Before: "one cell per frame, the
speed of light; ... the drive's whole-hop fronts at $7/6$, $5/3$, $2$ and $3$ cells per frame." After: "one cell per frame,
the speed of light, which on-site operations keep; ... and on a walk whose hops are $m$ cells long, the drive's whole-hop
fronts at $7/6$, $5/3$, $2$ and $3$ cells per frame." The staked line adds "the front at exactly one cell per frame under
on-site operations".

**SC2. `CLAUDE.md` step 10's faster-than-light sentence.** APPLIED on the research lead's ruling of 2026-12-13/14 (R2), text P4.

**SC3. `STEELMAN.md`: "A yes is the frame's drive seen in a physical medium".** ANSWERED BY THE RECORD: kept as it stands on the research lead's ruling of 2026-12-13/14 (R3).

**SC4. `NEW_TOWER.md`'s ground's reach.** APPLIED (S23).

## The introduction and the task list

The introduction's fair table is `STEELMAN.md`'s, row for row, in a table that breaks across pages: strong CP, dark
energy and dark matter derived, the early universe in part, the gauge couplings with `1 / alpha_U = 8 pi` at the cell, the
three families with the ninefold owed; the score 12, 6, 0, 0, **15 of 18**; the sentence after it in `STEELMAN.md`'s words
("leads drastically: 15 rows of 18 ... It trails on no row"). Forced and derived are kept apart: a new paragraph,
"Derived, each checked by machine in Lean", lists the three copies, the strong angle, a closed set's mass, the cell and
`1 / alpha_U`. "The numbers" carries the cell, the first frame and the closed set's mass. The tests table matches
`STEELMAN.md`'s, with `r = 4.8e-73`. `NEW_TOWER.md`: its state date, floor 7, floor 12, B5, C2 and D4.

## The checks

- `python3 Audit/claims_audit.py`: ADMITTED, 0 failures (rows 177: PROVED 122, NARROWER 12, ABSENT 18, RUN 23, OWED 2);
  `--self-test` 9 of 9.
- From `engine/`, `python3 ../standard/tools/holonc.py --check --vectors`: 0 fail.
- Each changed paper rebuilt with `pdflatex` through the scheduler, no undefined reference; the tower rebuilt with
  `papers/tower/build.sh` through the scheduler: 114 pages, introduction 4.
- `PRIOR_ART.md` read for every credit added: Nielsen and Ninomiya (C22), Davidson and Ibarra (line 245), Hall, Rattazzi
  and Sarid and Ananthanarayan, Lazarides and Shafi (C25, now with its journal line), Strauch (now C62). The two
  references added from memory were checked by the lead session against INSPIRE and arXiv: Ananthanarayan, Lazarides
  and Shafi's title corrected to "Top mass prediction from supersymmetric GUTs", Phys. Rev. D 44, 1613 (1991); Strauch's,
  Phys. Rev. A 73, 054302 (2006), arXiv:quant-ph/0508096, as cited. No result is called new in this pass.

## The rulings

The research lead ruled on R1 to R7 and R11 on 2026-12-13/14 ("yes on all", to the lead session's recommendations), and
the lead session ruled the Higgs bar on the research lead's delegation. Each is applied on branch `tower/d4-rulings`, the
root documents archived whole first to `archive/2026-12-14a/` (`CLAUDE.md`, `STEELMAN.md`, `CAMPAIGNS.md`).

- **R1 (M2).** APPLIED (ruled 2026-12-13/14): the lightest neutrino and the sum are "outputs of the horizon, evaluated in
  the loop" at tan beta `51.9`, in `CLAUDE.md` step 5 and the maximal, `STEELMAN.md`'s matter row and "What the locks
  give", papers 6 and 7 and the introduction. `K = 2.86` stays an output of the loop.
- **R2 (SC2, P4).** APPLIED (ruled 2026-12-13/14): `CLAUDE.md` step 10's bold sentence carries the walk's regime, text P4.
- **R3 (SC3, P5).** APPLIED (ruled 2026-12-13/14): `STEELMAN.md`'s "A yes is the frame's drive seen in a physical medium"
  is kept as it stands; P5 is not applied.
- **R4 (M23).** APPLIED (ruled 2026-12-13/14): "the lepton doublet's two words" for the two origin-corner words, until
  campaign 131 says which family is light, in `STEELMAN.md` floor 9 and papers 0 and 8.
- **R5, R6 (M8, M18, S11).** APPLIED (ruled 2026-12-13/14): campaigns 143 (the lattice's size), 144 (the cell from the
  palindrome's anisotropy) and 145 (the sixteen's interactions) opened in `CAMPAIGNS.md`, each a run owed, staked before it
  is run (text P7). Paper 3's held-curve question is now owed with 143.
- **R7 (M20).** APPLIED (ruled 2026-12-13/14): `SPEC_TS_AMEND2.md`, committed alone on branch `kernel/ts-tp17-amend2` from
  `kernel/ts-build` (`816db539`): TP17 restaked on `TAB_EXP4[82]`, the `T` word of row `j = 37`, one ulp up, which moves
  every `j = 37` result of `$a_exp` by one ulp, so TSG0e must read RED; nothing built.
- **R11.** APPLIED (ruled 2026-12-13/14): the papers' reading lists ("Read", "Abstracts only", "Not opened", paper 7's
  "What was read, and at what depth") are dropped, the citations kept where the text cites them; paper 6, "Nothing here
  shows that nature uses this mechanism" dropped, the excess "a measurement of the frame"; paper 6's "not settled here"
  and paper 3's "Not determined here" become owed with their campaigns (117, 143); paper 7's "We add no prediction beyond
  the frozen stake's own words" dropped; paper 1's "we have not compared coefficients" dropped and its "Open" now "Owed";
  paper 2's "a search that is not exhaustive" and paper 5's "as far as we searched" stated at the record's strength.
- **The Higgs bar (campaign 88).** APPLIED (the lead session's ruling, delegated by the research lead, "the bar is your
  call", 2026-12-14): the row reads the formula's own bar, 3 GeV (line Z's). HIGGS-1 gives the light Higgs at the frame's
  partner scale, `808` GeV, as `109.8` to `124.4` GeV across the stop mixing, the measured `125.25` inside the formula's
  accuracy at maximal mixing; the row stays partly, the stop mixing from the walk owed. Carried beside the bracket by hand
  in `STEELMAN.md` (the row and "The Higgs"), `CLAUDE.md`'s maximal, `CAMPAIGNS.md` 88 and the introduction; no score moves.
- **R8 (S24, S11; P6).** APPLIED on the lead session's word of 2026-12-13: an update the rules decide, not a ruling.
- **R9 (P1).** APPLIED on the lead session's word of 2026-12-13: "setting" for the frame's term is "term" in each place
  listed; the maximal forbids the word.
- **R10 (P2, P3).** APPLIED on the lead session's word of 2026-12-13.

## Text for root documents

P1, P2, P3 and P6 are applied, in one commit, with `STEELMAN.md` and `PRIOR_ART.md` archived whole to
`archive/2026-12-13k/` first (`SHA256SUMS`, a row in `archive/README.md`); P6's Strauch row is C62 with the arXiv record
and C25's journal line carries the corrected title, and the list of names without a journal line drops Ananthanarayan,
Lazarides and Shafi. P4, P5 and P7 stand as proposed, with R2, R3, R5 and R6.

**P1. `STEELMAN.md`, "setting" for the term (R9).**
- Line 411: "One setting of that size gives the electron and light one speed." → "One term of that size gives the
  electron and light one speed."
- Lines 434 and 435: "One setting of that size gives the electron and light one speed. The walk fixes the setting's
  size;" → "One term of that size gives the electron and light one speed. The walk fixes the term's size;"
- Line 441: "and cancelled by one stated setting." → "and cancelled by one stated term."
- Line 749: "And one setting must still be enough at two loops." → "And one term must still be enough at two loops."
- Line 752: "The setting is stated openly:" → "The term is stated openly:"
- Line 800 (question 1): "and one setting cancels it." → "and one term cancels it."; "The setting derived, not put in;
  one setting holding at two loops;" → "The term derived from the walk; one term holding at two loops;".

**P2. `STEELMAN.md`, "Where it starts matters" (lines 79 to 83) (R10).** Replace "At the measured cell width, filling the
heavy states with one to two times their equilibrium number, for under 1.5 % of the radiation's energy, makes it (FH4,
`FIRST_HEAT1_AMEND1_RESULTS.md`). The record's own thermal start is a bath at a hundred times the heavy mass: at the
Planck scale. The walk's first frame puts a bath there, at `z = 0.0109` against the record's `0.01`." with: "At the
measured step read as one cell (`3.53` Planck lengths), filling the heavy states with one to two times their equilibrium
number, for under 1.5 % of the radiation's energy, makes it (FH4, `FIRST_HEAT1_AMEND1_RESULTS.md`). The record's own
thermal start is a bath at a hundred times the heavy mass: at the Planck scale. The walk's first frame puts a bath there.
At the cell's own length, `4 sqrt(ln 2) / 3 = 1.110` Planck lengths, the bath fits inside the first frame's capacity
(`0.8794` of it), its gravitational waves leave `r = 4.8e-73`, and the walk started there gives the record's excess to
`7.0e-6` (FIRST-HEAT-3, `FIRST_HEAT3_CELL_RESULTS.md`); the heaviest state started empty there asks for a filling rate
equal to the expansion at the first frame, `428` times the published leading-order rate (FIRST-FILL-1)."

**P3. `STEELMAN.md`, floor 7 (line 388) (R10).** "that is staked and read, a hit under amendment 1." → "that is read, a hit
under amendment 1."

**P4. `CLAUDE.md`, step 10 (line 52) (R2).** "**That is travel faster than light's ordinary speed, with no momentum
spent.**" → "**On the walk, that is travel faster than light's ordinary speed, with no momentum spent; on-site operations
keep the front at one cell per frame, and whole extra hops move it at exactly 7/6, 5/3, 2 and 3 (DRIFT-2).**"

**P5. `STEELMAN.md`, "The drive on a chip" (lines 736 to 737) (R3).** "A yes is the frame's drive seen in a physical
medium; a no counts against it." → "The chip's own answer to a switched load is its power limit at work, read as the
images of sampling (`PUMP_FIRST.md`); the drive in nature is the bench's (campaign 110)."

**P6. `PRIOR_ART.md` (R8).**
- C28b, the status cell: "**Staked, not yet read** (KEYSTONE-1, a draft stake not on main)" → "**Read** (KEYSTONE-1,
  2026-12-07, a hit under amendment 1, `conformance/unify/KEYSTONE1_READ.md`; the three copies forced,
  `conformance/unify/FORCED_THREE.md`)"; its "No run has been read." → "Read on 1,296 of 1,296 modes."
- A new row: "| C62 | Discrete-time walks with a relativistic continuum limit (paper 1, prior work) | Strauch,
  "Relativistic quantum walks", Phys. Rev. A 73, 054302 (2006), arXiv:quant-ph/0508096 | The palindrome's continuum
  limit is a relativistic walk's; credited in paper 1. | not read; the record checked against INSPIRE and arXiv |"
- C25: "Ananthanarayan, Lazarides and Shafi;" → "Ananthanarayan, Lazarides and Shafi, "Top mass prediction from
  supersymmetric GUTs", Phys. Rev. D 44, 1613 (1991);" (the title as INSPIRE gives it).

**P7. `CAMPAIGNS.md`, three campaigns (R5, R6); the numbers are the next free ones after 142.**
- (a) "**143. The lattice's size.** The census of returns holds for every `L` (paper 2): the periods are the divisors of
  `L`, with 3 and 6 when 8 divides `L`. The eight returns of step 7 are those of `L = 32`. Deliverable: what in the walk
  fixes `L`, staked before it is read."
- (b) "**144. The cell from the palindrome's anisotropy.** The frame's first unevenness is `-(1/6) |k|^3 S` (paper 1,
  Section 5). Deliverable: the bound on the cell from Lorentz-violation data by Mlodinow and Brun's method (2025), set
  against `4 sqrt(ln 2) / 3` Planck lengths."
- (c) "**145. The sixteen's interactions.** Deliverable: why the complete sixteen, with coloured and charged words,
  neither annihilates nor scatters, and its abundance through BBN and the CMB, staked before it is read; with campaign
  136's one sixteen for each baryon."
