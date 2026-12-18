<!-- Recovered 2026-12-09 for the review ledger (area UNIFY_PAPERS). VERBATIM below the rule. Blind review of paper 0, "The read" (5 MUST-FIX, 15 SHOULD-FIX), 2026-12-08, reviewer agent "paper0-review". Source: the reviewer's own file /home/emoore/CIRISHolon/.claude/drafts/paper0_review/REVIEW.md (outside git, 25,016 bytes, written 2026-12-08 13:58:57Z and revised in place at its line 204 by 13:59:01Z); the session transcript ~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-apaper0-review-0a58f033b81e6d8b.jsonl holds the write and the reviewer's summary message. The fixes were applied in db374ea7, 5c1376d7, 4fa3842c. -->

---

# Blind review of paper 0, "The read" (papers/0/the_read.tex, dated 7 December 2026)

Reviewer: one blind referee, read-only. Scratch: `check.py` and `check_out.txt` beside this file (numpy; random points
of my own choosing, seed 20261208; nothing run on cargo, lake or the GPU; nothing under a sealed or blind directory opened).

Counts: **5 MUST-FIX, 15 SHOULD-FIX.**

---

## 1. Every theorem against `lean/CIRISHolon/Read.lean` (and the cited files)

Independent check: 2,000 random `(n, e, e', v, w, Q)` with `e, e'` in `(0.01, 0.99)`, `Q` a random rotation, and 300
random dilations. Worst residuals in `check_out.txt`.

| paper | Lean | verdict | independent check |
|---|---|---|---|
| (a) `R n = n` | `read_axis` (needs `dot n n = 1`; any real `e`) | matches (Lean holds for every `e`, so it is slightly stronger) | `3.3e-16` |
| (a) `n . R v = n . v` | `dot_read` (unit `n`, any `e`) | matches | `8.9e-16` |
| (b) fixed set is the line along `n`, for `e ≠ 1` | `read_fixes_iff` (no unit hypothesis) | matches | algebra by hand |
| (b) across: `R v = e v` | `read_across` (`dot n v = 0`, no unit hypothesis) | matches | `7.5e-16` |
| (c) `R(e) R(e') = R(e e')` | `read_read` (unit `n`) | matches | `4.4e-16` |
| (c) "no read about an axis reverses another about it" | not in Lean | **stronger than the Lean** (true for `e, e'` in `(0, 1]`, not both `1`; see S3) | smallest `|R_m(e')R_n(e) - I|` over random axes `0.064` |
| (d) self-adjoint | `read_symm` (no hypotheses) | matches (Lean stronger: no unit `n`) | exact |
| (e) travel-then-read adjoint | `read_order` (`T` self-adjoint) | matches the Lean exactly; **the hypothesis is the problem (M1)** | general form `(R T)^T = T^T R`: `0`; random rotations are not self-adjoint: smallest `|Q - Q^T|` `2.0e-3` |
| (f) never lengthens | `read_contracts` (unit `n`, `0 ≤ e ≤ 1`, squared norms) | matches | largest growth `0` |
| (g) `F F = I` | `flip_flip` (unit `n`) | matches | `1.6e-15` |
| (g) `|F v| = |v|` | `flip_norm` (unit `n`, squared norms) | matches | exact |
| (g) `R(cos 2θ) = cos²θ I + sin²θ F` | `read_mixture` (no unit hypothesis) | matches | `2.2e-16` |
| (h) count kept | `count_kept` (`rfl`) | matches (definitional) | n/a |
| Prop. 2 `W R_n = R_{Wn} W` | `read_moved` (linear, keeps `dot`) | matches | `7.8e-16` |
| (text, l. 72-76) dilation `U = exp(-iθ (n.σ)⊗σx)`, bath `|0>`, reduced map `R_n(cos 2θ)` | not in Lean (record `ANTIPARTICLE_FRAME1_NOTE.md`) | correct | Bloch residual `3.3e-16`; with `n_y = 0`, `conj(U) = U†` to `2.2e-16` |
| `read_one` (listed in Verification) | `read_one` | not stated in Theorem 1 (it is l. 49's "a strength of 1 is no read") | n/a |
| Table row 7: "one read gives **exactly** one of three copies a mass", "proved ... `one_class_read`, `plane_in_one_class`" | `one_class_read` proves the other two classes are untouched by `K0` and sent to zero by `K1`; `plane_in_one_class` proves only that `t + 18n` is divisible by 3 for the five listed offsets | **stronger than the Lean (M3)** | n/a |
| Row 5 `antiparticle_frame` | group identity `θ((UF)^{-1}) = F U` given `θ F^{-1} = F`, `θ U^{-1} = U` | matches as "the group form"; it concerns the reversible step, not the read | n/a |
| Row 6 step 5 | `step5_no_change_no_matter`: any count-keeping read that fixes `ψ0` | matches (it holds for every count-keeping map, not only the class) | n/a |
| Row 9 `origin_no_turn` | `Phi (corner 0) = 0` | matches | n/a |

---

## MUST-FIX

**M1. Theorem 1(e), the abstract and Section 5: the self-adjoint travel hypothesis.**
Sentence: "(e) If a travel `T` is self-adjoint ... the adjoint of travel-then-read is read-then-travel with the same read"
(l. 58); abstract "with any self-adjoint travel ... which is the step order of antimatter"; l. 146 "the antimatter order
needs the axis in the plane where the travel is real, which is Theorem 1(e)'s hypothesis seen from the bath".
On flavour vectors the walk's travel is a rotation, and a rotation is self-adjoint only when it is the identity or a
half-turn (random rotations: smallest asymmetry `2.0e-3`, never zero). So as written (e) applies to no travel the walk
makes, except on floors 2-3, where the travel `evolve` is a diagonal washout plus an affine source acting on
count and flavour together, not a linear map on `Vec`. The content the paper wants holds with no hypothesis at all:
for every linear `T`, `(R T)† = T† R` (by `read_symm`; residual `0` in `check.py`). The same read sits on the other
side, and the travel becomes its adjoint, which CPT maps to the antiparticle's travel.
Smallest fix: restate (e) as "For every linear travel `T` with adjoint `T†`, `(R_n(e) T)† = T† R_n(e)`: the adjoint
of travel-then-read is the adjoint travel after the same read." Add one Lean lemma beside `read_order`:
`read_order_adj (T T' : Vec → Vec) (hT : ∀ v w, dot (T v) w = dot v (T' w)) : dot (read n e (T v)) w = dot v (T' (read n e w))`
(proof: `rw [read_symm, hT]`). `read_order` is its case `T' = T`. On floors 2-3, say that the linear part of `evolve`
is symmetric in (count, Bloch) coordinates and that the mirror law with the source is the run (`1.6e-9`). At l. 146,
replace "which is Theorem 1(e)'s hypothesis seen from the bath" with "which is the hypothesis `θ U^{-1} = U` of
`antiparticle_frame`, met exactly when `n_y = 0`". Theorem 1(e) puts no condition on the axis.

**M2. The four placements `0.2173, 0.4347, 0.5663, 0.7832` are attributed to the wrong run and the wrong mechanism.**
Sentences: l. 86 "On the bare three-axis walk in its present beat, reads placed at the four places between sub-steps
hold `0.2173` ... ; with the axis carried beside the walk on a beat symmetric in the three directions, they hold
`0.333338` and `0.666683`"; l. 142 "A study of reads placed on the bare three-axis walk read the branch its stake did
not expect, the placements holding `0.2173` ... and not thirds; Proposition 2 says why"; l. 146 "the thirds hold when
the axis is carried with the sub-steps and not otherwise".
Record: those four numbers are row K of `conformance/omega/KERNEL_READ2_RESULTS.md` (`0.217343, 0.434718, 0.566283,
0.783180`). In KERNEL-READ-2 the flavour is carried beside the spinor in **both** rows C and K, and every flavour turn
is about `z` (`examples/kernel_read2.rs`, lines 44-47 rotate `f[0], f[1]` only), so the turns commute and
Proposition 2 changes nothing there. The record's own reason for row K is the beat: "In beat K the five sub-steps
carry `0.2173, 0.2174, 0.1316, 0.2169, 0.2168` of the whole: axes 1 and 2 carry 0.434 each and axis 3, the double
step in the middle, carries 0.132. ... it is not symmetric in the axes." KERNEL-READ-1, the bare-walk run that read
branch B3, reports `T x D` values (`-29.41`, `-55.82`, `-95.72`), not fractions, and *that* run is the one
Proposition 2 explains ("a mid-beat read damps along an axis the earlier sub-steps have turned").
Correct statement for l. 86: "On the bare three-axis walk a read placed inside the beat changes the result at zeroth
order (KERNEL-READ-1, branch B3: `T x D` grows like `T`), as Proposition 2 says. With the axis carried beside the walk
the turns commute, and the placements are thirds on a beat symmetric in the three directions, `0.333338` and
`0.666683` (to `0.0025 %`), and `0.2173, 0.4347, 0.5663, 0.7832` on the kernel's present beat `S1 S2 S3 S2 S1`, whose
middle double step gives axis 3 a share of `0.132` (KERNEL-READ-2)." At l. 142, attribute the four numbers to
KERNEL-READ-2's row K and cite KERNEL-READ-1 for the branch read against its stake. At l. 146, write "the thirds hold
when the axis is carried with the sub-steps and the beat treats the three directions alike". The same misattribution
is in `ONE_READ1_STAKE.md` section 3 and `ONE_READ1_PRIOR_RECORDS.md` (rows KERNEL-READ-1 and KERNEL-READ-2). Those
are frozen records and are not mine to edit; the paper should not inherit the error.

**M3. Row 7, "one read gives exactly one of three copies a mass", "proved for every read on one class of sites, whatever
its axis and strength: `one_class_read`, `plane_in_one_class`".**
`one_class_read` proves that the other two classes are left alone (rate zero), so the copies with a mass number **at most
one**. That the read's own class takes a nonzero rate is the run: `Gamma_1 = 1.194707e-1` on 1,296 of 1,296 modes
at the record's read (KEYSTONE-1, MOVING-READ-1; the stake's G4). `plane_in_one_class` proves only that
`t + 18n ≡ 0 (mod 3)` for the five offsets written into the theorem, `0, 3, 6, 12, 15`. That these are the plane's
offsets is the record's, not the Lean's. The identification of the three site classes with the three copies is also
the record's (KEYSTONE-1), not the Lean's.
Smallest fix, last column: "proved for every read on one class of sites, whatever its axis and strength, that the
other two copies take no rate (`one_class_read`; the plane's offsets stay in one class, `plane_in_one_class`); the
read's own copy takes `Gamma_1 = 1.194707e-1` on 1,296 of 1,296 modes, staked and read (KEYSTONE-1)". Make the same
change at l. 138 ("The rank of its rates and their directions do not depend on the width") and in the abstract's
"to give one of three copies a mass" if it is meant as a theorem.

**M4. Section 5, "The rows of Section 3 hold for every member on the carrier each is stated on", states no regime.**
For row 2 (the eight read moments at thirds) this is ONE-READ-1's staked read R1 across the grid. The stake classes it
as "**measured**", and the paper's own `\pending` lists "the read moments at large strength" as still to be read. The
share theorem behind rows 2 and 3 (HELD-CHARGE-1 Part A, COR-1) shows that the read's **axis** drops out, at
`chi ≠ 0` and `J(Phi) ≠ 0`. It holds in the weak-read limit of its derivation (`h_t = 2/T (1.5 - t/T)`, `T → ∞`),
not for every strength. Row 9's "at no other node" was read at `chi = 60°`, `h = 2/512`, `delta = 3/512`. Its
general form is G9's node law, at `chi ∉ {0, π}` and `e < 1`.
Smallest fix: "Rows 5, 6, 7 (the two untouched copies) and 9 (the origin) hold for every member by the theorems named.
Rows 2 and 3 hold for every axis off the turns' own in the share theorem's regime, the weak read (HELD-CHARGE-1, COR-1).
Across strengths they are ONE-READ-1's read R1, staked on the grid of its section 7." Per the repository's rule, "a
constant is a price in a regime": the regime goes in the sentence.

**M5. Section 4, "Read from the source, each is `R_n(e)`", and the floor table state membership with no condition, but
two floors need one.**
- *Floors 2 and 3* (`two_sector.rs` `readop`, `frame_sixteen.rs`). On the real states `(A, B, X)` the code's map is
  exactly `R_n(e)` with `n = (s2, 0, -c2)` and the count kept (my check: `8.9e-16` over 300 random `(p, e, y)`). The
  carrier cannot represent `y`. Extended to the ball, the written form is `diag(e, 1, 1)` in the `(m, y, n)` frame,
  which is not completely positive (Choi matrix smallest eigenvalue `-(1 - e)/2`, e.g. `-0.1` at `e = 0.8`). The
  paragraph at l. 138 says this; the table and the lead sentence do not.
- *Floor 4* (`moving_read.rs` `Channel::A`, on branch `omega/one-read1-run`, `aa65b095`). The Kraus pair
  `{P_off + sqrt(e^{-h}) P_on, sqrt(1 - e^{-h}) P_on s_n}`. On spin states supported on the plane it is
  `R_n(2e^{-h} - 1)` (my check: `1.4e-16`). Off the plane it is the identity. Coherences between a plane site and an
  off-plane site are multiplied by `sqrt(e^{-h}) = sqrt((1 + e)/2)`, which no member of `C` (a map on one Bloch
  vector) describes. Also `e = 2e^{-h} - 1` lies in the class `0 < e ≤ 1` only for `h < ln 2 = 0.693`. The record's
  `h = 2/512` is far inside.
Smallest fix: lead sentence "Read from the source, each is `R_n(e)` on the states its carrier holds: floors 2 and 3 on
the real (`y = 0`) states their travel reaches; floor 4 on the spin at each site of the read's plane, with
plane-to-off-plane coherences scaled by `sqrt((1 + e)/2)` (the Kraus form with `A = P_on (n·σ)`), for `h < ln 2`."
Add a column "on which states" to the floor table.

---

## SHOULD-FIX

**S1. "These thirteen statements" (abstract).** The abstract lists seven properties. Theorem 1 has eight parts with
twelve displayed statements, plus Proposition 2. Verification lists fourteen Lean theorems (fifteen with
`across_nonneg`). State the count the reader can verify ("Theorem 1's eight parts and Proposition 2, fourteen Lean
theorems") or drop the number.

**S2. Strength 1 is in the class, and the abstract says "a read leaves exactly one direction alone".** With
`0 < e ≤ 1`, `R_n(1) = I` is a member and fixes every direction. Either define the class with `0 < e < 1` (l. 49
already says "a strength of 1 is no read"; `read_read` keeps the product inside since `e e' < 1`), or write "a read of
strength below 1" in the abstract and in Section 5's "with no condition".

**S3. (c) "never undo" is not machine-checked, and a stronger statement is available.** Add a Lean lemma. The stronger
form holds for any axes: no product of members, any of them with `e < 1`, is the identity. Each factor is a contraction
(`read_contracts`), and a product of contractions that is orthogonal forces each factor to be an isometry, so `e = 1`.
Random check: smallest `|R_m(e')R_n(e) - I|` is `0.064`.

**S4. l. 138, `1.1e-16` and `5.6e-17`.** These are the drafter's scratch checks C1 and C3 (`ONE_READ1_STAKE.md`
section 3; `one_read1_prefreeze/algebra_checks.mjs`). The referee's gate G0 has since read `3.3e-16` (two-sector) and
`8.3e-17` (plane read) against the shared function (`ONE_READ1_PRIOR_RECORDS.md`; referee on branch
`omega/one-read1-run`, `aa65b095`). Cite the referee's numbers with the record, or cite the scratch file by path.

**S5. l. 150, "the two agreeing to `1.4e-5`".** This number is at width `a = 1`. At the measured `a = 3.53` the record
reads `3.8e-5` (both against a bar of `1e-3`). The record, `conformance/omega/FIRST_HEAT2_RESULTS_PART2.md`, is on
branch `frame/first-heat2-instrument` (`8717065d`) and not on main; on main the number is only in
`papers/6/read_order.tex` l. 210. Quote both widths, cite the record, and land it on main before the paper cites it.
Paper 6 at the same place also gives the first frame's bath filling `0.752 a^{3/2}` of the capacity, `4.99` times it
at `a = 3.53`. The sentence that calls the first frame the thermal start should carry that number beside it or point
to it.

**S6. l. 76, "at its three points and every frame rate".** The record (`ANTIPARTICLE_FRAME1_RUN.md`) is "three banked
points `(K, p, kappa)` = `(10, 0.5, 1)`, `(30, 0.3, 3)`, `(100, 0.15, 0.5)`, frames per Hubble time 16 to 512". Write
"at its three points and frame rates 16 to 512 per Hubble time".

**S7. l. 148, "`7.873 %` of itself a beat at the record's settings".** Give the regime: RENT-CUT-1, HALF16 place 0,
`chi = 60°`, `h = 0.02`, `delta = 0.02`, pump `a = 0.01`, `rho_ss = 0.113704892949`
(`conformance/omega/RENT_CUT1_RESULTS.md`, reproduced on tier WC). Also replace "settings" (the house rule forbids
it for the frame) with "point".

**S8. l. 138, "the same operation at about twice the width, to first order".** Exact form: `2e^{-h} - 1 = e^{-2h} + O(h^2)`.
Write "the same operation with strength `2e^{-h} - 1`, which equals `e^{-2h}` to first order in `h`".

**S9. Hedge words (house rule).** l. 140 "They do not yet share one axis and one strength" becomes "Each floor's axis
and strength are its own; one axis and one strength for every floor is the first frame's run (Section 5)". l. 150 "On
the record so far:" becomes "On the record:". No other listed hedge word occurs. ("about" occurs only as the
preposition, and l. 146's "nothing in it is a setting" is a negation.)

**S10. "Blind by construction" (l. 142).** The code that produced each record was written without the class. The class
was written after the outcomes were known, though, so reading the records against it is a retrodiction. That is the
word `ONE_READ1_PRIOR_RECORDS.md` itself uses ("It makes the claim 'one read' a retrodiction over ten records"). A
referee will reject "each is a blind test". Write "each is a retrodiction by code written apart". Also, there were
more than three copies and the earliest flavour copy is older than the paper says: `examples/kernel_read2.rs` (l. 33-38)
and `examples/nodes_read1.rs` (l. 205-215) carry their own inline `R_n(e)` and were first committed 2026-12-02, before
`held_reads.rs` (2026-12-03). Correct the dates ("the flavour carrier's on 2 December"). The count can rise to five.

**S11. Credits (check each reference before citing; I have not fetched any).**
- Phase damping and the mixture form: Part (g)'s form is the phase-flip channel (Nielsen and Chuang §8.3.3). Their
  §8.3.6 shows that it is the same channel as phase damping. Cite §8.3.3 and §8.3.6, not "§8.3" alone.
- Zurek "after Joos and Zeh" reverses the order: Zeh, Found. Phys. 1 (1970) 69; Zurek, Phys. Rev. D 24 (1981) 1516
  and D 26 (1982) 1862 (the pointer basis); Joos and Zeh 1985. Write "the pointer basis of Zurek, after Zeh", and cite
  1981/1982 for the pointer basis, keeping RMP 2003 as the review.
- Lindblad: add Gorini, Kossakowski and Sudarshan, J. Math. Phys. 17 (1976) 821 (the GKSL generator).
- The claim at l. 138 that the extended `readop` "no reversible step with a bath gives" (`diag(e, 1, 1)` is not CP) is
  the complete-positivity condition for Pauli-diagonal qubit maps: Fujiwara and Algoet, Phys. Rev. A 59 (1999) 3290;
  King and Ruskai, IEEE Trans. Inf. Theory 47 (2001) 192; Ruskai, Szarek and Werner, Linear Algebra Appl. 347 (2002) 159.
- The adjoint as the time reverse of a channel (Theorem 1(e)'s physics): Crooks, Phys. Rev. A 77 (2008) 034101. The
  time reverse is the Petz map, which for a unital channel at the maximally mixed state is the adjoint. That is the
  condition under which "the adjoint is the antiparticle's frame" is the standard statement. Phase damping is unital.
- "A mixture of unitaries ... is a random-unitary channel": every unital qubit channel is random-unitary (Landau and
  Streater, Linear Algebra Appl. 193 (1993) 107).
- Proposition 2 is unitary covariance of the channel, standard (for example Holevo's covariant channels). Say so.
- "What this note adds. ... First, the statements that hold for every member" (l. 35) reads as if Theorem 1 were new.
  Parts (a) to (h) and Proposition 2 are textbook properties of phase damping. What is added is their machine check,
  stated once for the class, and their use as the programme's one operation. Write it that way.
`PRIOR_ART.md` credits Zurek (C35, the 2003 review) and mentions Rovelli (l. 223). It has no row for phase damping, Kraus, Stinespring, collision models, Lindblad or Crooks's time reversal (I searched it).
Add rows before the paper leaves the repository, per the house rule.

**S12. Clarity for an outside reader.**
- "pump" is used at l. 116 ("where the pump puts it") and defined at l. 148. Define it at first use.
- "the origin", "node", "quasi-energy", "words", "colours", "second weak bit", "cut", "turn" (as `Phi`) appear in the
  table and remarks with no definition. Give each a one-line gloss or point to the paper that defines it.
- "the plane" has two meanings: the Bloch `x`-`z` plane of floors 2-3 (l. 76 "the plane in which the travel is real",
  l. 130, l. 138), and the lattice plane `x1 + x2 + x3 = c` of floor 4 ("the plane read", "on the plane"). Call the
  first "the real plane of the Bloch ball (real symmetric density matrices)" and the second "the read's lattice
  plane".
- l. 49 "a frame of width `h` read at rate `kappa`": define width and rate, and note that floor 4's strength is not
  `exp(-kappa h)`.
- l. 130 "across the mixing direction": define `p`, `m = (2p - 1, 0, 2 sqrt(p(1-p)))` and `n ⊥ m`.
- l. 31 "a fixed round of five shifts" over three directions: say `S1 S2 S3 S2 S1`, with sizes.
- "travel" in (e) needs a type: a linear map on flavour vectors (or on count and flavour vector together).
- References P1 to P7 are "in preparation". Give the repository paths (`papers/1/` to `papers/7/`) so a reader can open them.

**S13. Floor table, row "the momentum left alone": "as the first".** The record's strength differs: NODES-READ-1 reads
at `h = 2/512`, `delta = 3/512` (stake section 3, floor 5), not floor 1's `h = 0.02`. Write it out.

**S14. Section 5, "the class has edges there, each a theorem".** The `chi = 0` edge follows from `read_moved` and
`read_axis`. The `n_y ≠ 0` edge is the drafter's scratch A4 (`0.030`) and the stake's plant P1, a record. "The thirds
hold when the axis is carried" is KERNEL-READ-2, a run (and see M2). Write "each a theorem or a staked record" and cite
each.

**S15. Row 3, "read on the kernel at `0.333334`, `0.666667`".** Cite the record: `conformance/unify/WORD_COST_RESULTS.md`,
group means `0.333334223` and `0.666666779` on the certified kernel. The lattice three-point values in CLAUDE.md and
HELD-READS-1 are `0.333334`, `0.666666`. Both are correct, so say which one this is.

---

## 5. The `\pending` mark: the sentence to put in its place once ONE-READ-1 is read (template, no numbers)

> ONE-READ-1 (campaign 75; stake `conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07, amendments 1 to ___)
> read every floor through one shared function for the read, `holon_closure::one_read`, on certified kernel tiers
> ___ (bit for bit with the referee), with every gate green and ___ of ___ plants convicted: floor 1 reproduces
> `rho_ss = ___` and the upkeep `___ %` a beat; floor 2 the eight read moments within `___ %` of the thirds; floor 3
> the net per decay within `___` relative of the record; floor 4 class rates `(Gamma, 0, 0)` on ___ of 1,296 modes with
> `Gamma_1 = ___`; floor 5 the origin's upkeep below `___`. Across the grid of ___ axes and ___ strengths, the read
> moments hold the thirds within `___ %` at every point (R1), and ___ held modes of ___ fall where the share theorem's
> hypothesis ends (R2). Branch ___ (`conformance/omega/ONE_READ1_RESULTS.md`).

If the branch is SPLIT or CLASS-BROKEN, the sentence names the floor and the grid point, as section 10 of the stake
requires. If it is NOT-READ, the mark stays.

---

## 6. Every number, where I found it

| number (line) | found | where |
|---|---|---|
| `60°` (128) | yes | `held_reads.rs` `chi_axis()`, `chi = PI/3` |
| `e = exp(-h)` (128), `exp(-kappa w)` (129), `exp(-kappa h_k)` (130), `2exp(-h)-1` (131) | yes | `held_reads.rs` l. 886; `frame_sixteen.rs` l. 21; `two_sector.rs` l. 122; `moving_read.rs` (aa65b095) Kraus pair, algebra checked |
| `0.2173, 0.4347, 0.5663, 0.7832` (86, 142) | yes, **misattributed** | `KERNEL_READ2_RESULTS.md` row K (M2) |
| `0.333338, 0.666683, 0.0025 %` (86) | yes | `KERNEL_READ2_RESULTS.md` row C (`1/3`: 0.0014 %, `2/3`: 0.0025 %) |
| `0.02 %` (99) | yes | `FRAME_SIXTEEN1_RESULTS.md` (`0.020 %`) |
| `0.333334, 0.666667` (100) | yes | `unify/WORD_COST_RESULTS.md` G7 (S15) |
| `65,536` (101) | yes | `Forced.lean` `reading_forced` |
| `1.6e-9` (76, 102) | yes | `ANTIPARTICLE_FRAME1_RUN.md` (S6) |
| `1,296 of 1,296` (104) | yes | `ONE_READ1_PRIOR_RECORDS.md` (KEYSTONE-1 with MOVING-READ-1); stake G4 |
| `36` nodes, `3.5`, `35` (116) | yes | `NODES_READ1_RESULTS.md` N1-N3 |
| `3.05 %` (116) | yes | `unify/WORD_COST_RESULTS.md` (`3.051 %`) |
| `1.1e-16` (138) | yes, scratch | `ONE_READ1_STAKE.md` §3 "scratch C1" (S4) |
| `5.6e-17` (138) | yes, scratch | `ONE_READ1_STAKE.md` §3 "scratch C3" (S4) |
| 29 Nov, 3 Dec, 7 Dec (142) | yes, but 3 Dec is not the first flavour copy | `ONE_READ1_PRIOR_RECORDS.md`; `git log` shows `kernel_read2.rs`, `nodes_read1.rs` on 2 Dec (S10) |
| `7.873 %` (148) | yes | `RENT_CUT1_RESULTS.md`, WC (S7) |
| `1.4e-5` (150) | **not on main** | only `papers/6/read_order.tex` l. 210; record `FIRST_HEAT2_RESULTS_PART2.md` on `frame/first-heat2-instrument` (`8717065d`) (S5) |
| "thirteen" (24) | does not match any count | S1 |
| campaign 75 (37) | yes | `ONE_READ1_STAKE.md` title |

---

## 7 and 8. Clarity and the writing rules

Clarity items are S12 (with S1, S8, S13). Writing rules: hedges at l. 140 ("not yet") and l. 150 ("so far") (S9),
"settings" at l. 148 (S7). No caveat stacks. I ask for no claim to be softened. M1 to M5 each replace a statement with
the stronger or the correctly attributed one that the Lean or the record supports.

## 4. Forced and sized

Theorem 1 is forced for every unit axis and every strength in `(0, 1]`. (b) needs `e ≠ 1` (S2), and (e) needs no
hypothesis once restated (M1). Three things the paper calls forced depend on a choice of axis or strength or on a
regime: row 2's read moments across strengths (M4); row 7's nonzero rate on the read's own copy (M3); row 9's "no
other node", which needs `chi ∉ {0, π}` and `e < 1` (stated as an edge for `chi = 0`). The "Sized" paragraph is
correct as it stands: the pump is affine and not a member (the stake's A6), and the upkeep depends on `a` and `delta`
as well as on `(n, e)`.
