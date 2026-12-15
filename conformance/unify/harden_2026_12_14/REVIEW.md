# HARDEN-2026-12-14: adversarial review of the chain and the steelman

Reviewed on `review/harden-2026-12-14`, cut from `land/paid-debts-2` at `f9cac198`. Read whole: `lean/CIRISHolon/EndToEnd.lean`,
`conformance/unify/END_TO_END.md`, the fair table and "What the locks give", "The owed edges" and the public questions of
`STEELMAN.md`, `CLAUDE.md` (the landing branch's, against `origin/main`'s "The maximal", "How to hold the line" and "Writing"),
`GANTT3.md`, the campaign lines of 117, 118 and 113, and the results of tonight's reads. Lean checked through the scheduler at
peak 7 (`/tmp/harden/Inst.lean`, importing the project; zero errors). Nothing in the reviewed files was changed.

## Summary

The chain stands: the three end theorems depend on `propext`, `Classical.choice` and `Quot.sound` only, and `Ruled`, `Measured`
and `Owed` each have an instance with the intended values, so `end_to_end` holds of something and is not vacuous. The ledger's
78 = 31 + 18 + 25 + 4 recounts exactly from its own row lists. The faults are in what the prose says the fields and numbers
are. Two sentences are false as written: `CLAUDE.md` step 5 says the filled start "comes out right" with no regime, against
DL2-WASH-1's W-ERASED; and `STEELMAN.md`'s public question 9 gives the cell's measured size as `3.25` to `3.71` Planck lengths
and owes "which length is the cell", against the derived dark-energy row in the same file (`1.110`, inside `1.08` to `1.24`).
Beside those: the tilt `0.9688` is quoted with a formula that gives `0.9680`; `Measured.m1` carries a link the record calls owed
and a choice; both `Owed` fields can be met by values that carry no physics; the hand has two definitions and two sizes across
the Lean file, the ledger, `STEELMAN.md` and `CLAUDE.md`; the electron's price is quoted as `0.0205` alike on three axes in a cell
that uses HAND-5's `0.0213699`, whose three axes differ by `107` times their bar; the "locked" coupling pair is read at a
`1 / alpha_U` that is not the derived `8 pi`; the end theorems take nine engine reads as literals the ledger does not count.
Count: B 2, M 14, S 16, N 6.

## Part A: the Lean chain

### A1. Axioms, and what each end theorem says

`#print axioms` on the landing branch's `EndToEnd.lean` (byte-identical to `wt-bank`'s, whose `.olean` was used):

```
'CIRISHolon.EndToEnd.end_to_end_forced' depends on axioms: [propext, Classical.choice, Quot.sound]
'CIRISHolon.EndToEnd.end_to_end_ruled' depends on axioms: [propext, Classical.choice, Quot.sound]
'CIRISHolon.EndToEnd.end_to_end' depends on axioms: [propext, Classical.choice, Quot.sound]
```

- `end_to_end_forced` (no argument), in plain words: the twelve steps of `StraightLine` (their Lean statements are structural:
  Step 2 is the beat's lengths and hop counts, with no `0.0205`; Step 11 is `cellWidth`, the horizon-heat identity and two
  portions, with no `w = -1`, no `3 / N^2`, no `0.685`); one frame writes a third and the beat the whole at every corner but the
  origin; the turn's fixed unit vectors are the colour axis and its negative; the leak's `1 - 1/3` is one minus the colour
  axis's square; the colour axis's squares, and the sixteen's squared charges at `3/16`, each sum to one; the ladder's
  divisibility facts; the bare walk is never faster than one; the carrier's mass is zero exactly at the origin and nonzero
  exactly where the beat turns; the sixteen; rank one; `3/8`; the drive; a class-weighted occupation is the same at every
  place; a move off colour's class keeps share `0`; the fill's weights `1, 2/3, 1/3` and `9.75 < walkDeficit < 9.76`; a steady
  place keeps no whole write; the neutrino rule's line is the middle axis for a CPT-kept read; the third mass is reached
  exactly at `s = 1`; the two reads overlap by `1/3`; no CPT-even function gives the rule's masses; three facts on changes of
  the read; the excess as a one-frame delay; no function of the frame's cosine separates `thirdWith` from `thirdAgainst`.
  The header and the ledger claim the same. Where the steelman cites `link_ground (Step11)` for dark energy and
  `link_ground (Step2)` for the alike directions, the Lean statement is narrower than the row (finding S1).
- `end_to_end_ruled (r)`: the above's steps, plus the solutions of the ruled equations: `actAngle^2 = 3` so `1/alpha_U = 8 pi`;
  `lightCoupling = 3/16`, `16/3`; frame 9 for the holder of four cells; the tilt's variance `j^2` times one shift's; `forceAt v
  mu = 1/2` on `[v, c]` and its one-loop slope zero; `lightAt = 3/16` and `lightAt * 0.0213699295377 = hand0` above `v`;
  `fillDeficit = 1, 2/3, 1/3`; `A = -M`, `sigma = M^2`. The header's prose and the ledger claim the same, except that both call
  `hand0 = (3/16) X_0` "the hand" (finding M7).
- `end_to_end (r) (m) (o)`: the ruled theorem's first three parts; a state that lies along the colour axis after every frame
  walks the bare walk; the rule's masses at `-1, 0, 1/sqrt 3` and the gap ratio in `(33.36, 33.362)`; `1 - 2 / lnK1` in
  `(0.9679, 0.9681)`; `M*` in `(1.3528e16, 1.3530e16)` and below the cell; `8 pi` on `[M*, cell]`; `3/16` and `16/3` at `M*`;
  `21330 < epoch < 21480`; `T0` at `3 epoch` below `M*` at `h = 25.1067`; `o.epochHand < 1.21e-5` and `333 epochHand < hand0`;
  `197 epochHand < (3/16) dOne` and the strength window `1.96e-4` for a hand equal to `(3/16) |dLin l|`; the weak-read rows'
  masses, `thirdAgainst` not weak-read, the weak read no function of the cosine; `4 m1 = 8.9616`; the sum in `(61.36, 61.38)`.
  The steelman claims more in three places: the tilt `0.9688` (M3), the window `1.96e-4` at a scale where the chain gives no
  `3/16` (M9), and the sum `61.37` as the frame's test value without the owed weak read (M12).

### A2. The three structures, constructed

All three are constructed in `/tmp/harden/Inst.lean` (rc 0, zero errors), and `end_to_end ruledInst measuredInst owedInst`
typechecks:

- `Ruled`: `actAngle = sqrt 3`, `lightCoupling = 3/16`, `holderAcross = 4`, `forceAt = 1/2`, `brokenAt = fun _ t => (1/2) t^2`,
  `lightAt = 3/16`, `fillDeficit t = 1 - orbitShare (corner (1,1,1)) (5 t)`, `legYukawa = 4 legC`. Every field is a ruled
  principle written as an equation in a free value, and the theorems use its solution; each field pays exactly its principle.
  One field asks more than its principle: `force_whole_every_scale` is stated `forall v mu`, so it also forces
  `Whole.sumOver (brokenAt v mu) = 1` for every `mu < v` (proved in the scratch file), a statement about the broken phase that
  no theorem uses (S2).
- `Measured`: `lnK1 = 62.411`, `m1 = 2.2404`, `vu = 174.10`, `planck = 1.22089e19`, `pivotY = 64.03`, `amplitude = 2.099e-9`,
  `epoch = sqrt(X / 2.099e-9) / 6` with `X` the size law's numerator over `pi a^2`, `alphaInvMZ = 127.95`. Constructible.
- `Owed m`: met with `weakRead r := decide (r = fastAgainst or r = rest or r = thirdWith)` and `epochHand := 1e-9`. Both fields
  are met by values that carry no physics. By the file's own standard (its `Owed` docstring, lines 332 to 335: a field met by
  the zero state "does not carry the debt"), neither field carries its debt; they carry the debt's *statement*, which is what
  the theorems then rearrange (M5).

### A3. Links and cited theorems

Findings M5 to M8, M10, M11, S2 to S6, N1 to N4 below.

### A4. The ledger recount

From the row lists of `END_TO_END.md` lines 176 to 178: discharged 31 (rows 1 to 10, 22, 24, 26, 29, 30, 37, 39, 48, 50 to 54,
58, 60, 62 to 65, 70, 71), carried 18 (rows 11, 12, 14 to 16, 23, 32, 40 to 42, 47, 49, 55, 56, 59, 61, 66, 68: Ruled 9 = rows
11, 12, 23, 32, 40, 41, 49, 61, 68; Measured 7 = rows 14, 15, 16, 42, 55, 56, 66; Owed 2 = rows 47, 59), for every value 25,
unused 4. Total 78. Confirmed. Rows whose status I cannot confirm as written:

- row 42: `m1_value` is listed as measured; the record calls the link `m1 = rho_Lambda^(1/4)` owed and a choice (M4).
- row 50: counted discharged, though only `ha` is discharged and `hh`, `hn`, `hM` are stated for every value (S3).
- row 62: "discharged on `[v, inf)` by `light_above`": `light_above` uses `Ruled.light_whole_every_scale`, so the hypothesis is
  carried by `Ruled` (already counted as row 61), not discharged by the chain (S3).
- row 63: `hX` "discharged by its definition: `X_0` has no frame in it": the definition is the constant function at HAND-5's
  `lambda = 1` value, which imposes the strength `1` at every scale; the record says what fixes the strength is owed (M8).
- rows 10, 22, 24, 48, 71: discharged by a definition (`rfl`, `GaugeCarryPaid.act`, `oneLoopCoeff`, `walkDeficit`, `delay`).
  The ledger says "each from an earlier link or a definition"; 5 of the 31 are definitional (N2).
- uncounted: nine engine reads enter the end theorems as literals, with no row (M6).

## Findings

Grades: **B** a statement false, vacuous or unproved as written; **M** a claim that outruns its record, a count or number wrong;
**S** wording, scope, consistency; **N** note.

### B1. `CLAUDE.md` step 5: "with the heavy states filled at the start it comes out right", with no regime

- **Where.** `CLAUDE.md` line 34: "Where it starts matters: from an empty start below the reheating ceiling it comes out with
  the wrong sign, and with the heavy states filled at the start it comes out right." Line 35: "so the excess keeps the filled
  start's sign and `0.99838` of its size".
- **Evidence.** `conformance/omega/DL2_WASH1_RESULTS.md`: with the `Delta L = 2` washout on the three light directions and the
  lighter heavy states' washout of the orthogonal direction, "the record's excess turns sign. All three lines fire W-ERASED at
  the cell's own length": `R2 = -0.100` on `l2`, `-7.1e-4` on `l3`, against the filled start's `A_off = +1.2540e-3`.
  `STEELMAN.md` line 384 records it in the floor's body. The sentence in `CLAUDE.md` is true on the two-sector walk without the
  `Delta L = 2` washout and false with it, and it names neither.
- **Fix.** "and with the heavy states filled at the start it comes out right on the two-sector walk with the washout of the
  heavy states (FIRST-HEAT-1, FIRST-FILL-1); the sign and size with the `Delta L = 2` washout of the light directions are read
  on the three-flavour walk (121, 131)." In the campaign line of step 5, "the size of the excess on the three-flavour walk" to
  "the sign and size of the excess on the three-flavour walk". The same word change in the fair table's matter cell
  (`STEELMAN.md` line 595), the owed edge "the first frame" (line 733) and `GANTT3.md`'s matter row (M13).

### B2. `STEELMAN.md` public question 9: the cell measured at `3.25` to `3.71`, and "which length is the cell" owed

- **Where.** `STEELMAN.md` line 857: "The size of a cell | Measured: `3.25` to `3.71` Planck lengths, central `3.53` ... At
  `3.53` the predicted horizon is `0.2262` of the measured one; a width near two fits it. | Which length is the cell". Line 852
  (question 4): "at the measured width of `3.53`".
- **Evidence.** The fair table's dark-energy row, derived (line 596): "the cell is `4 sqrt(ln 2) / 3 = 1.110` Planck lengths ...
  (proved, `ClosedGroup.lean`), inside the measured `1.08` to `1.24`"; `CLAUDE.md` line 59 the same; `EndToEnd.cell_from_one_word`.
  The measured `3.25` to `3.71` is the step, three cells (`1.08` to `1.24` is it over three: `origin/main`'s `CLAUDE.md`,
  the owed edge "the cell, `1.08` to `1.24` Planck lengths from the measured step over three"). As written, question 9 states a measured cell three times the derived row's
  measured cell and owes what the derived row holds.
- **Fix.** "The size of a cell | Derived: the step holds one word counted whole, `4 sqrt(ln 2) = 3.330` Planck lengths, and the
  cell is a third of it, `1.110`, inside the measured `1.08` to `1.24` (the measured step `3.25` to `3.71` over three;
  `ClosedGroup.lean`). | none". Question 4: "at the measured step of `3.53`".

### M1. The hand has two sizes in one cell, and in `CLAUDE.md`

- **Where.** `STEELMAN.md` line 731 (the hand): "Owed is the contact whose kick is proportional to the mode, with the size
  `0.0205` for each unit of coupling, alike on the three directions, that gives the electron and light one speed", and later in
  the same cell "The hand is the difference of the two prices ... `+0.0127773` at full strength". `CLAUDE.md` line 74 (owed):
  "owed is that contact, with the size `0.0205` per unit of coupling that gives the electron and light one speed"; line 72 (in
  part): "the hand is the difference of light's price and the electron's, `(3/16) d = 2.3957e-3`".
- **Evidence.** `END_TO_END.md` item 11: with `c_e - c_gamma = (delta_gamma - delta_f) e^2` the contact that gives the two one
  speed is the difference `d`, `0.0127773` at `lambda = 1` on the first-order carrier (HAND-6), not `0.0205`; `0.0205` is the
  electron's whole price, the hand only at `kappa_gamma = 0`, which HAND-6 replaced.
- **Fix.** In both owed-edge sentences: "owed is that contact, with the size that gives the electron and light one speed, the
  difference of their prices (HAND-6 on the first-order carrier: `0.0127773` at full strength, zero at `0.946455`; HAND-8 on the
  compounded carrier)".

### M2. The electron's price: `0.0205` alike on three axes, and HAND-5's `0.0213699`, whose axes differ, in one cell

- **Where.** `STEELMAN.md` line 582 (one top speed): "under interaction the electron slows by one number, `0.0205` for each unit
  of coupling, alike on the three directions" and, in the same cell, the hand read with the electron at HAND-6's `0.0213699`.
- **Evidence.** `HAND5_AMEND3.md` section 1: the electron's three axes at `lambda = 1` on HAND-5's carrier are `0.0214118824`,
  `0.0209930265`, `0.0217048797`, spread `7.119e-4`, `107` times `b / 3`; the ruling took the axis mean "although the three
  directions differ". The `0.0205139` alike to seven figures is the beat's price on the GPU kernel (CLAUDE step 2). Two carriers,
  two electron prices, one alike and one not; the cell gives neither regime.
- **Fix.** "under interaction on the beat the electron slows by `0.0205139` for each unit of coupling, alike on the three
  directions to seven figures (the price, six resolutions on the GPU kernel); on the first-order carrier at full strength its
  axis mean is `0.0213699` (HAND-5, the three axes within `3.4 %`), and the hand is read there". The same regime words in
  `GANTT3.md`'s one-top-speed row.

### M3. The tilt: "`n_s = 1 - 2 / N` with `N = 62.41` ... `0.9688`"

- **Where.** `STEELMAN.md` line 599; `CLAUDE.md` line 72 ("`n_s = 1 - 2 / 62.41`, `0.9688`"); `GANTT3.md` ("the tilt `0.9688`").
- **Evidence.** `1 - 2 / 62.41 = 0.96795`; Lean `RipplesTilt.ns_window` and `EndToEnd.end_to_end` give `(0.9679, 0.9681)`. The
  `0.9688` is `RipplesTilt.window_ns`, `1 - 2y / (y^2 + v)` at W-SHARP's `y = N + mu = 64.02` to `64.05`, which the ledger lists
  as unused by the chain (row 25). The running `-4.9e-4` is also W-SHARP's (`-2 / 64.03^2`); at `62.41` it is `-5.13e-4`.
- **Fix.** "`n_s = 1 - 2 (N + mu) / ((N + mu)^2 + v)` with `N = 62.41` the count of scales and `mu = 1.6255` W-SHARP's centroid,
  `0.9688` (`RipplesTilt.window_ns`); the bare `1 - 2 / N` gives `0.9680` (`ns_window`, carried in `EndToEnd.end_to_end`)".

### M4. `Measured.m1`: a link the record calls owed and a choice, carried as measured

- **Where.** `EndToEnd.lean` lines 291 to 295: "The lightest neutrino, the dark-energy scale `rho_Lambda^(1/4) = 2.2404` meV ...
  from the measured dark energy"; ledger row 42; `STEELMAN.md` line 723 ("7 measured").
- **Evidence.** `NU_MEMBER_NOTE.md` lines 71 to 74: "The link `m1 = rho_Lambda^(1/4)` is the stake's identity value; the walk's
  own value `1.61` meV differs from it by `1.929^(1/2)`. The derivation of that link is owed with the sign." `NU_GAPS1_STAKE.md`
  line 30: "That the identity value is used is a choice, stated here." `CAMPAIGNS.md` line 1329 (118) owes "the link `m1 =
  rho_Lambda^(1/4)`". The measured number is `rho_Lambda`; `m1` equal to its fourth root is a frame statement. It enters the
  neutrino masses, `M* = v_u^2 / m1`, and through `M*` the gauge carry and the epoch's order.
- **Fix.** Split the field: `Measured.rhoLambdaQuarter = 2.2404` (measured), and `Owed.m1_link : m1 = m.rhoLambdaQuarter`
  (118). The count becomes 6 measured, 3 owed; `END_TO_END.md`, `GANTT3.md` and `STEELMAN.md` line 723 with it. The neutrino
  row's owed clause names the link (M11).

### M5. Both `Owed` fields are met by values that carry no physics; the docstring says they are bound

- **Where.** `EndToEnd.lean` line 319: "The owed statements the chain uses, each bound to the objects Lean holds"; lines 328 to
  331, "`end_to_end` gives `epochHand < 1.21e-5`"; `END_TO_END.md` item 12: "`Owed` gains two fields bound to Lean objects".
- **Evidence.** A2: `epochHand := 1e-9` meets `last_write_whole`; `epochHand` is bound to no Lean object of the hand (`hand0`,
  `dLin`); the binding is supplied as the hypothesis `o.epochHand = 3/16 |dLin l|` in `hand_at_last_move_diff`. `weakRead` is met
  by its own table. The theorem `epochHand < 1.21e-5` is the field divided by `2 m.epoch`.
- **Fix.** Docstring: "The owed statements, each stated on Lean's objects: `weak_light` on the rows, `last_write_whole` on the
  measured epoch. Neither field binds the physical object (the weak force's read; the hand at the last move); each is met by
  any value with the stated property, so `end_to_end` gives what a value with that property must satisfy." To bind the hand,
  state the field on `dLin`: `last_write_whole : exists l, 2 * m.epoch <= 0.5129 / (3/16 * |dLin l|)`.

### M6. Nine engine reads enter the end theorems as literals with no ledger row

- **Where.** `EndToEnd.lean`: `0.0213699295377` (`hand0`, HAND-5), `dLo`, `dHi`, `dOne` (six HAND-6 values), `0.5129` (PLACE-MOVE-1's
  law, in `Owed.last_write_whole`), `25.1067` (H0's `h`, in `end_to_end`), `1.88e-4` (charm over top, `hand_two_rows`).
- **Evidence.** `Measured` carries seven measured numbers; none of these. `ThirdFamily.lean` has a structure for this case
  (`EngineRead`). The ledger's "7 measured" and "18 carried" omit them; a reader of the counts cannot see that the hand's
  numbers and the epoch's order rest on engine reads.
- **Fix.** A structure `EngineRead` with one field per read and its record (HAND-5, HAND-6, PLACE-MOVE-1, H0, LIGHT_FAMILIES_NOTE),
  passed to `end_to_end`; a ledger section "run" with nine rows. No theorem changes.

### M7. `(3/16) X_0` is "the record's hand" in Lean and the ledger, and not the record's hand in the ledger's item 11

- **Where.** `EndToEnd.lean` lines 1167 to 1169 (`hand0`: "The record's hand where the whole holds: light's share of the price,
  `(3/16) X_0`"), line 79 (header 11f), line 1268 (`hand_two_rows`: "The record's hand where the whole holds, `(3/16) X_0`"),
  line 1760 (comment "the hand `(3/16) X_0` there"); `END_TO_END.md` line 210.
- **Evidence.** `END_TO_END.md` item 11: "`link_hand_epoch` changes: its `(3/16) X_0` is not the record's hand; the steady hand
  ... is `(3/16) d(1) = 2.3957e-3`"; `STEELMAN.md`, `CLAUDE.md`, `GANTT3.md` use `(3/16) d`.
- **Fix.** Rename `hand0` to `lightShareX0` with docstring "light's share of the electron's whole price, `(3/16) X_0`; the hand
  at `kappa_gamma = 0`"; the header's 11f and the comment at 1760 likewise; the hand row of the header names `diff_hand_numbers`.

### M8. "The same at each scale": the price is held at `lambda = 1` by a constant function

- **Where.** `EndToEnd.lean` lines 1171 to 1175 (`link_hand_epoch`: "the hand is `(3/16) X_0` at every scale at and above the
  breaking scale, the same at each"); ledger row 63.
- **Evidence.** `hand_steady` is called with the price `fun _ => 0.0213699295377`; its `hX` is met by that definition. The price
  depends on the read's strength (HAND-6: `d` crosses zero at `0.946455`), and `END_TO_END.md` item 11 says "What fixes the
  strength. Nothing on the record". The constant function holds the strength at `1` on every scale; that is a statement,
  not a definition.
- **Fix.** Docstring: "at the walk's strength `1` at every scale above the breaking: light's share is `3/16` there (ruled), and
  the price is HAND-5's at `lambda = 1`; what holds the strength is owed (44, with HAND-8)". Row 63 moves from discharged to
  stated at one value (31 to 30 discharged).

### M9. The window `1.96e-4` uses light's `3/16` at a frame after the unified group breaks

- **Where.** `STEELMAN.md` line 599 and line 731, `CLAUDE.md` line 72, `CAMPAIGNS.md` 117: "the ripples ask the hand under `1.21e-5`
  there, which is the strength within `1.96e-4` of the one-price strength (`EndToEnd.hand_at_last_move_diff`)".
- **Evidence.** The last move is at `1.118e16` GeV, below `M* = 1.353e16` (`order_of_events`); the chain gives `3/16` only at and
  above the breaking (`light_above`, `v <= mu`). `hand_at_last_move_diff` states the window for a hand equal to `3/16 |dLin l|`, a
  hypothesis. With light's coupling at its measured floor `4 pi / 127.95 = 0.0982` (the chain's own `hand_at_last_move`, third
  clause) the window is `1.21e-5 / (0.0982 x 0.3295) = 3.74e-4`.
- **Fix.** "which is the strength within `1.96e-4` of the one-price strength at light's share `3/16`, and within `3.74e-4` at its
  measured floor `1/127.95` (`EndToEnd.hand_at_last_move_diff`, `hand_at_last_move`)". Optional Lean: state the window for every
  share `sh` in `[4 pi / 127.95, 3/16]`.

### M10. The gauge couplings: the "locked" pair is read at a `1 / alpha_U` that is not the derived `8 pi`

- **Where.** `CLAUDE.md` line 73: "one measured coupling, not two (`sin^2 theta_W = 0.2317`, `alpha_s = 0.1179`)"; `STEELMAN.md`
  line 661 ("With `alpha_em` alone"); the fair table's cell (line 589) gives both pairs.
- **Evidence.** `TABLE_ROWS2_RESULTS.md` lines 30 to 31: `1/alpha_U` "fixed so that `1/alpha_em(M_Z) = 127.951`", `m_S = 1` TeV,
  tan beta 50; its `1/alpha_U` is the DR-bar `25.2511` (`counts_at_meeting`), not `8 pi = 25.1327`. The pair at the derived `8 pi`
  is HALF-1's, `0.2320` and `0.1174`, with `alpha_em` fixing a common partner scale `796.62` GeV, which HALF-1 reads as ME-BELOW,
  `4.34 %` under the frame's window `832.79` to `2764.39` (`HALF1_RESULTS.md`). On the derived split spectrum `alpha_em` fixes
  `M = 690.50` GeV and `alpha_s = 0.12178` (SPLIT-SPECTRUM-1, S-MISS); on the 3,851 spectra at `8 pi`, `0` of 3,851 (SCAN-8PI-1).
- **Fix.** `CLAUDE.md`: "one measured coupling, not two: with `1/alpha_U` fixed by `alpha_em` at the meeting scale and the partners
  at `1` TeV, `0.2317` and `0.1179` (TABLE_ROWS2); at the derived `8 pi` with one common partner scale, `0.2320` and `0.1174`
  (HALF-1)". The fair table's cell: "at one common partner scale" after "fixes the partner scale at `796.62` GeV"; its owed clause
  gains "the split spectrum" (ruled owed, S7).

### M11. The neutrino values' owed clause omits two debts the record names

- **Where.** `STEELMAN.md` line 594 owes "the weak read of the rule's rows off the corners, and that the row at `12 - 6 sqrt 3` is
  not a light weak-read state (campaign 118)".
- **Evidence.** `CAMPAIGNS.md` line 1328 to 1329 (118) also owes "what in the walk sets the period-3-or-6 pattern with the read and
  the fast pattern against it; the link `m1 = rho_Lambda^(1/4)`"; NU-PASS-2: "the member is not selected"; `NU_MEMBER_NOTE.md`
  line 74.
- **Fix.** Append to the owed clause: "what sets the third pattern with the read (NU-PASS-2 does not select the member), and the
  link `m1 = rho_Lambda^(1/4)` (both 118)".

### M12. The sum `61.37` meV as a separating test, without the owed read

- **Where.** `STEELMAN.md` line 741 ("lightest neutrino and the sum | `2.24` meV, sum `61.37` meV"); `CLAUDE.md` line 87 ("the neutrino
  sum `61.37` meV").
- **Evidence.** The sum takes the rows `1`, `4`, `12 + 6 sqrt 3`; it holds at the weak read `Owed.weak_light` asks, which is no
  function of the frame's cosine (`weak_read_not_parity`); under the record's own readings of the parity the weak force reads
  four or three light rows with `12 - 6 sqrt 3` among them (`END_TO_END.md` item 10), which adds `3.602` meV
  (`NU_GAPS1_STAKE.md` line 69, `64.972`). And `2.24` is the identity value (M4).
- **Fix.** "`2.24` meV, sum `61.37` meV, at the three rows of 118's weak read and the link `m1 = rho_Lambda^(1/4)`". The gap
  ratio `33.361` needs neither and stands as written.

### M13. Owed clauses say "the size of the excess" where the read turned the sign

- **Where.** `STEELMAN.md` line 595 ("the size of the excess on the three-flavour walk"), line 733, line 384 ("the size waits on the
  three-flavour walk"); `CLAUDE.md` line 35; `GANTT3.md`, matter row.
- **Evidence.** DL2-WASH-1, W-ERASED (B1).
- **Fix.** "the sign and size of the excess on the three-flavour walk with the `Delta L = 2` washout on the physical densities
  (121, 131)".

### M14. The top: `173.27` GeV without its regime

- **Where.** `STEELMAN.md` line 590: "at the family's `1 / sqrt 3` the engine's top is `173.27` GeV against `172.57`".
- **Evidence.** `ThirdFamily.lean` lines 9 to 10: THIRD-JOIN-1's T-MET, tan beta `49.2588`, "at a partner scale of 1 TeV". On the
  derived split spectrum (`M = 690.50`, tan beta `49.057`) the run's top is `161.13` GeV (`SPLIT1_SPECTRUM_RESULTS.md`, printed
  beside); `STEELMAN.md` line 371: the top's own tan beta at the cell `48.93`, the join's `53.04`; JOIN-PRODUCT-1 fires P-LOW.
- **Fix.** "at the family's `1 / sqrt 3`, tan beta `49.26` from the tau and the partners at `1` TeV, the engine's top is `173.27`
  GeV against `172.57` (THIRD-JOIN-1)". The row's word is the research lead's; the evidence for C is in the referee's table.

### S1. Lean citations narrower than the rows they carry

`EndToEnd.lean` lines 99, 126: "three directions alike | `link_ground` (Step2)"; "dark energy | `link_ground` (Step11),
`cell_from_one_word`". Step 2 states the beat's lengths and equal hop counts per axis; the price alike on three axes is a
computation, not in Lean. Step 11 holds `cellWidth`, the horizon-heat identity and two portions; `w = -1`, `3 / N^2` and `0.685`
are not in Lean. Fix: "carried here by" to "the Lean part:", and name what is computed or by hand.

### S2. `Ruled.force_whole_every_scale` is stated below the breaking

`EndToEnd.lean` line 264: `forall v mu, WritesWhole (act v (forceAt v) (brokenAt v) mu)`. For `mu < v` it asks the broken act to
sum to one (scratch proof); its docstring says "at and above the breaking scale", and no theorem uses `mu < v`. Fix:
`forall v mu, v <= mu -> ...`, as `light_whole_every_scale` is; `carry_paid`'s `hol` then takes `v <= mu` (its proof uses only
`mu in Icc Mstar cell`).

### S3. Ledger rows 50 and 62 counted discharged

Row 50 discharges `ha` only; row 62 is carried by `Ruled` through `light_above`. Fix: row 50 split (one discharged, three for every
value), row 62 to "carried by `Ruled.light_whole_every_scale` (as row 61)". The count with M8: 29 discharged, 19 carried.

### S4. `EndToEnd.lean`'s header cites theorems the file does not import

Lines 113 to 115, 119 to 120, 129 to 130: "carried here by `ThirdFamily.one_coupling` ...", "`NeutrinoSeesaw.neutrinos_massive`",
"`ProtonWall.proton_tree_level`". The import list (lines 172 to 204) has none of the three; they are not in the chain. Fix:
"proved in `ThirdFamily.lean` (not imported by the chain)", or import them and add a link.

### S5. The ledger's "Rows with no theorem in Lean" is stale

`END_TO_END.md` lines 236 to 237 list top and bottom, neutrinos have mass and the proton; the three now have Lean files
(GANTT3, the fair table). Fix: "Rows with no theorem in Lean: the gauge group (GROUP-1's search; `lean/gauge-group` running)."

### S6. Item 8 of the ledger says SPLIT-SPECTRUM-1 "is being read"

`END_TO_END.md` line 294. It is read: ROOT-IN, W-MET, S-MISS, H-BELOW, C-FAIL. Fix: name the branches and the record.

### S7. What the gauge-couplings row owes, four ways

`STEELMAN.md` line 589 and `CLAUDE.md` line 72: "the breaking of `Z_4^R` and its scale (87, 88, 136)"; `EndToEnd.lean` lines 109 to
112: "`Ruled` (holonomics); the partner scale (88, 131); split spectrum (SPLIT-SPECTRUM-1)"; the ruling of 2026-12-14, "split
spectrum is owed". Fix: one clause in all three: "the breaking of `Z_4^R`, its scale and the split spectrum (87, 88, 136)"; drop
`Ruled` from the header's open column (line 168 says ruled principles are "neither owed nor measured").

### S8. What other rows owe, between the header and the steelman

Dark matter: header "next order (139, 44)", steelman adds "one sixteen for each baryon is campaign 136's". Dark energy: header
"none", steelman "one tan beta ... owed (136)" inside the row. Proton: steelman row none, public question 3 owes "The boundary
route beyond tree level". Three families: steelman row "the masses of the two light families and the ninefold (131)", other
masses row "the second light scale (131)", `CLAUDE.md` "the second light scale". Fix: one wording per debt, the same in each.

### S9. HIGGS-2 is read; the root documents call it owed or running

`STEELMAN.md` lines 591, 680; `CLAUDE.md` line 73; `GANTT3.md` ("Running ... HIGGS-2 ... `unify/higgs-2`"). Branch `unify/higgs-2`
at `1dd5e97f`: "HIGGS-2 read: H-R H-BELOW (split root 109.99 +- 2.13 GeV), H-S N-SOME (772 of 3851 ...)". By rule the branches go
to the campaign line, and GANTT3's running table moves it to "read tonight". The cells' owed clause then names what the read
leaves owed.

### S10. `X_t / M_SUSY = 1.03` and the light levels' `c_k` cited to Lean files that do not hold them

`STEELMAN.md` line 591: "`X_t / M_SUSY = 1.03` (`PartnerScale.lean`)", "`c_k` the ladder's `2.0472`, `2.4830`, `2.6062`
(`LightFamilies.lean`)". `PartnerScale.lean` holds no `1.03` (it has `mixing_short`, `x <= 1.0732`); `LightFamilies.lean` holds
`level` as a definition and the scaling theorems, no `c_k`. SPLIT-SPECTRUM-1 reads `1.044` at its root. Fix: cite
`PARTNER_SCALE_NOTE.md` and `LIGHT_FAMILIES_NOTE.md` for the numbers, the Lean files for the forms.

### S11. `0.666667` in the cell, `0.666666` in the record

`STEELMAN.md` line 586: "`0.333334`, `0.666667`"; line 245, `CLAUDE.md` line 28 and `ONE_READ1_RESULTS.md` (`0.6666662499`): `0.666666`.
Fix: `0.666666`.

### S12. `CLAUDE.md` step 11 names two cell widths

Line 59: "A cell two Planck lengths wide holds one unit of information and puts the horizon where it is measured. ... the cell is
`1.110`". `cellWidth 1 = 2` is the width that holds one nat (Step 11); the frame's cell is a third of the step that holds a word.
The horizon closes on the measured one at either width by solving tan beta (`STEELMAN.md` lines 362 to 371). Fix: "A width of
two Planck lengths holds one unit of information (`cellWidth 1 = 2`). The step holds one word counted whole ... and the cell is
`1.110`; at that cell the join closes on the measured horizon at tan beta `53.04`."

### S13. Finite unification is credited in `PRIOR_ART.md` and not in `STEELMAN.md`

`PRIOR_ART.md` C69 (Kapetanakis, Mondragon and Zoupanos, `b_U = 0` above the meeting) and C80 (Kazakov et al.; Kobayashi, Kubo,
Mondragon and Zoupanos; Jack and Jones: `A = -M`, the sum rule). `STEELMAN.md` line 589 and "The partners" (line 682) state both
and credit Grisaru, Rocek and Siegel only. Fix: "a convergent finding with finite unified theories (Kapetanakis, Mondragon and
Zoupanos; Kazakov et al.; Jack and Jones), credited".

### S14. Hedge and banned words

- `EndToEnd.lean` lines 98, 219, 332, 806, 855: "not yet bound", "no object yet". Fix: "unbound (44)", "(118)".
- `STEELMAN.md` line 731: "(HAND-4, to be staked)". Fix: "(HAND-4, a stake owed)".
- `STEELMAN.md` line 745: "no clean test yet". Fix: "the test is campaign 117's candidate F".
- `STEELMAN.md` line 858: "Where the inputs came from ... two factors still from memory"; line 853 "the horizon's inputs", "out of
  the inputs". Fix: "Where the measured numbers came from ... two factors owed a primary source"; "the measured horizon out of the
  loop".
- `CLAUDE.md` line 52, step 10's heading, and line 74 ("the whole-hop setting three is forced") use "setting" for the frame, which
  the maximal (line 70) forbids. The heading is the research lead's; named once.

### S15. A miss narrated in a root document

`STEELMAN.md` line 851 (question 3): "In four dimensions the proton lives `6.6e26` years, `1.4e5` short of the bound, and no
four-dimensional layout keeps the one symmetry that forbids the decay (0 of 1,726)." By "Writing", misses live in history and the
record. Fix: "Behind the wall at the horizon the proton is stable at tree level (`ProtonWall.lean`; 3,649 of 3,851 spectra solve,
`TRIPLET_C1_RESULTS.md`)."

### S16. `T0` carries the radiation-era law with the MSSM's count as a definition

`EndToEnd.lean` lines 1233 to 1234 and `end_to_end` at `h = 25.1067`: `h = 1.66 sqrt(g*)` with `g* = 228.75`. The epoch's order of
events rests on it; the ledger's row 69 states it for every `h >= 25`. Fix: name the law and its `g*` in the docstring, and carry
`25.1067` in `EngineRead` (M6).

### N1. The ruled fields are equations in free values

`Ruled`'s seven distinct fields are each a principle in equation form, and the theorems use its solution (`actAngle^2 = 3`,
`lightCoupling = 3/16`, `forceAt = 1/2`). That is the right shape for a ruled principle. A reader should know that `b = 0` on
`[M*, cell]` is the slope of the coupling the ruling holds flat; `oneLoopCoeff` is defined from `g`, not from a content
(`GaugeCarryPaid.room_holds_zero`: the three sixteens' one-loop coefficient is `-18`).

### N2. Five of the 31 discharges are definitional

Rows 10, 22, 24, 48, 71. Disclosed in the ledger's own words; listed for the reader.

### N3. `three_sixteens_off`'s `0.12`

`|25.2511 - 8 pi| = 0.1184`; the bar `0.12` sits `1.6e-3` above it, with no source but the value. Fine as a stated closeness.

### N4. `two_reads`' "the overlap is the rule's third row" is an equality of two numbers

`Read.dot colour middleAxis = 1/sqrt 3 = NuOrbits.third_v`; no map is proved. The ledger says what it means is 118's. Fine.

### N5. JOIN-PRODUCT-1 and JOIN-RATE-2

P-LOW is read on Eq. (97) carried to the join (`m_D / (pi T) = 0.48`); `CAMPAIGNS.md` line 808 keeps the rate from the join's own
diagrams owed (JOIN-RATE-2). `STEELMAN.md` line 371 ("that product is owed from the join's own diagrams") is consistent with it.
No sentence is made false.

### N6. SCAN-8PI-1 and CARRY-WALL-1 against the spectra the proton row counts

`CLAUDE.md` line 59 and the proton row count "3,649 of 3,851". At the derived `8 pi`, `0` of those 3,851 keep the three couplings
(SCAN-8PI-1, N-NONE), and in the wall's picture `8 pi` has no root at any of them (CARRY-WALL-1, WALL-NO-ROOT). No sentence is
made false; the referee's table carries it.

## Part B: the fair table's scores

Recounted from the cells. Frame: derived 12 (three directions, gauge group, hypercharges, thirds, antiparticles, three families,
top and bottom, strong CP, neutrinos exist, dark energy, dark matter, proton), partly 6 (top speed, couplings, other masses,
neutrino values, matter, early universe): 15. Smooth GUT: derived 5 (hypercharges, thirds, antiparticles, top and bottom,
neutrinos exist), partly 4 (couplings, other masses, matter, dark matter), measured or assumed 8, open 1 (strong CP): 7.
Standard Model: derived 2 (antiparticles, proton), measured or assumed 11, open 5: 2. All three agree with line 606 to 608.

The rubric across rows, evidence only (the words are the research lead's):

- **Derived rows with a headline number resting on an owed statement.** Dark matter: "one for each baryon" is in the derived claim
  and "One sixteen for each baryon is campaign 136's" in the same cell (line 597; the owed edge "the heavy spectrum", line 732);
  the `16/3` ratio of densities needs it. Dark energy: `0.685` is `(n / N)^2`, the flat matter-plus-Lambda identity (`PRIOR_ART.md`
  C17), and `DERIVE_N_NOTE.md` line 38: "N is DERIVED from the matter content, flatness and one clock reading (`H0` or the age)";
  `N` closes on the measured horizon by solving tan beta (`53.04`), and one tan beta is owed (136). Top and bottom: `173.27` at
  partners of `1` TeV and tan beta `49.26` (M14); one tan beta owed (136). The rubric's own words for partly include "a
  conditional result".
- **Derived rows with refinements owed**, as the rubric treats them: three families (light masses, 131), strong CP (the phase's
  size, 135). The proton row carries no owed clause; question 3 owes the route beyond tree level.
- **A partly row whose headline is proved.** One top speed: one cell per frame in every direction is Step 1 in Lean; the owed piece
  is the electron's term, as three families' owed piece is the light masses. In the other direction from the above.
- **Column consistency.** The GUT's "partly: a candidate" for dark matter and the frame's "derived" for a ratio conditional on 136;
  the GUT's "derived from tau" and the frame's for the same `y_t = y_b = y_tau` relation (`ThirdFamily.lean` credits Georgi and
  Glashow, Buras et al.): a shared confirmation, by "count fairly", counts for both.

## Part C: the hostile referee

### The twelve derived rows

| row | the strongest objection | answered on the record? where |
|---|---|---|
| three directions alike | Lean's Step 2 proves equal hop counts per axis over the beat; the electron's price on HAND-5's carrier at full strength differs on the three axes by `107` times its bar (`0.02099` to `0.02170`) | in part: `0.0205139` alike to seven figures on the beat's own price (six resolutions); the anisotropy is in `HAND5_AMEND3.md` only, not reconciled in `STEELMAN.md` (M2) |
| gauge group | the 132 candidates are the search's list; the 4 consistent include E6's 27 and the mirrors, so the walk must pick the 16 | yes: SIXTEEN-FORCED-1 (the parity gives sixteen, 1 of 65,536); `GROUP1_RESULTS.md`; the Lean statement is running (`lean/gauge-group`) |
| one generation's hypercharges | anomaly cancellation alone fixes sixteen hypercharges (Geng and Marshak et al.) | yes: credited, `PRIOR_ART.md` C10; the walk's part is the forced reading |
| charge in thirds | the third is five sub-steps of fifteen by construction; "thirds never seen alone" is confinement, and no dynamics of it is given | the thirds: yes, `Step3`, `charge_is_written`; confinement as dynamics (an area law, a string tension): not found in `STEELMAN.md` or the Lean spine |
| antiparticles | CPT is assumed: `antiparticle_frame` takes each step's generator CPT-invariant | in part: ledger row 18, "stated for every group and CPT map"; the walk's own steps meeting `hF`, `hU` is not discharged in the chain |
| three families | three copies from a lattice three times finer are doublers (Nielsen and Ninomiya); why three alike and not lifted | in part: `PRIOR_ART.md` C22 credits the doublers; `ForcedThree.lean` gives three along colour's axis; rank one gives one heavy; the light masses owed (131) |
| top and bottom | `t-b-tau` unification at large tan beta is SO(10)'s; the top is read at partners of `1` TeV; on the frame's own derived spectrum the run's top is `161.13` GeV, and one tan beta does not serve the join and the top at this order (JOIN-PRODUCT-1, P-LOW) | in part: THIRD-JOIN-1 T-MET at `1` TeV; one tan beta owed (136, JOIN-RATE-2) |
| strong CP | `arg det` is zero for Hermitian non-negative mass forms, but `theta_bare` needs P or CP, and loops generate `theta-bar` in left-right models | in part: `StrongCP.lean` for every read and breaking, and "the walk carries no phase and is its own mirror" for `theta_bare`; no loop-order statement found; credited to Beg and Tsao, Mohapatra and Senjanovic, Babu and Mohapatra |
| neutrino masses exist | the seesaw is textbook and the GUT column has it | yes: credited (Minkowski; Yanagida; Gell-Mann, Ramond, Slansky; Mohapatra, Senjanovic); the walk's part is the one charge-free word |
| dark energy | `w = -1` and `Lambda = 3 / N^2` are de Sitter's; `0.685` is the flat matter-plus-Lambda `Omega_Lambda`, which needs a clock reading; `N` matches the measured horizon only by solving tan beta | in part: `PRIOR_ART.md` C17, C61 (convergent); the cell is proved; `DERIVE_N_NOTE.md` line 38 names the clock reading; tan beta owed (136) |
| dark matter | a complete sixteen holds quarks and antiquarks of each flavour: why does it not annihilate, and why does the strong force not read it, as it reads the charge-balanced neutron? one sixteen per baryon is owed; no production | the ratio: yes (`WordCost.lean`, WORD-COST-4, `Forced.lean`); stability, annihilation and the strong interaction of the bound sixteen: not found (`STEELMAN.md`, `CLOSED_SET_MASS.md`, `TABLE_ROWS1_NOTE.md`); the number per baryon owed (136) |
| proton stability | the wall across a fifth direction is not in Steps 1 to 12; dimension-six gauge exchange at `1.35e16` GeV; the 3,851 spectra counted are inconsistent with the derived `8 pi` | in part: `ProtonWall.lean` (Z_4^R, the wall's parity, the 24 vectors on the wall); `TRIPLET_C1_RESULTS.md`; SCAN-8PI-1 and CARRY-WALL-1 in the record (N6); beyond tree level owed (question 3) |

### The six partly rows: does the owed clause name everything between the row and derived?

| row | named | also between it and derived, on the record tonight |
|---|---|---|
| one top speed | HAND-8 (44) | the electron's three-axis spread on HAND-5's carrier (M2); what fixes the read's strength (`END_TO_END.md` item 11: "Nothing on the record") |
| gauge couplings | breaking of `Z_4^R` and its scale (87, 88, 136) | the split spectrum (ruled owed); `alpha_s` on the derived spectrum (S-MISS, `+3.29 %`); the partner scale under the window (HALF-1, ME-BELOW); the link `m1 = rho_Lambda^(1/4)` in `M*` (M4); the unit Dirac coupling in `M* = v_u^2 / m1` (HALF-1's regime) against the family's `1 / sqrt 3` |
| other masses, mixing, Higgs | TURN-ONE-1, 135, HIGGS-2 | HIGGS-2 is read (H-BELOW, `109.99 +- 2.13` GeV) and what lifts the Higgs is the debt now (S9); the coloured cut on the derived spectrum (C-FAIL) |
| neutrino mass values | the weak read (118) | the third pattern's member (NU-PASS-2 does not select it); the link `m1 = rho_Lambda^(1/4)` (M11) |
| matter over antimatter | 136; the size (121, 131) | the sign with the `Delta L = 2` washout (B1, M13); what holds the read's strength from the last move (117, named in `CLAUDE.md` step 5, not in the cell) |
| the early universe | what holds the read's strength (117, 44, 133) | complete as a list; the window's regime (M9); `Owed.last_write_whole` binds no hand (M5) |

## FINAL REPORT

The chain is sound and not vacuous: `end_to_end_forced`, `end_to_end_ruled` and `end_to_end` rest on `propext`, `Classical.choice`
and `Quot.sound` only, and `Ruled`, `Measured` and `Owed` each construct with the intended values (`/tmp/harden/Inst.lean`, zero
errors). The ledger's 78 = 31 + 18 + 25 + 4 recounts exactly. Both `Owed` fields are met by values with no physics
(`epochHand = 1e-9`, a weak read equal to its table): they carry the debts' statements, not the debts.

Count: **B 2, M 14, S 16, N 6.**

- **B1.** `CLAUDE.md` step 5: "with the heavy states filled at the start it comes out right" has no regime; DL2-WASH-1 fires
  W-ERASED, the excess turning sign with the `Delta L = 2` washout. Fix: name the two-sector regime and owe "the sign and size".
- **B2.** `STEELMAN.md` question 9 gives the cell's measured size as `3.25` to `3.71` and owes "which length is the cell", against
  the derived row's `1.110` inside `1.08` to `1.24`. Fix: that range is the step; the cell is derived.

The M findings that matter most: the tilt `0.9688` is quoted with `1 - 2/62.41`, which is `0.9680`, and `0.9688` is W-SHARP's;
`Measured.m1` carries `m1 = rho_Lambda^(1/4)`, which the record calls owed and a choice (6 measured, 3 owed); the hand has two
sizes (`0.0205` and `d = 0.0128`) and two definitions (`(3/16) X_0` in Lean, `(3/16) d` in the steelman); the electron's price
appears as `0.0205` alike on three axes beside HAND-5's `0.0213699`, whose axes differ by `107` times the bar; the window
`1.96e-4` uses `3/16` below the breaking (`3.74e-4` at the measured floor); the "locked" couplings are read at `1/alpha_U = 25.25`,
not `8 pi`; nine engine reads enter as literals no ledger row counts.

In the referee's table: the strongest objections with no answer found are dark matter's stability and strong interaction as a
bound sixteen, and confinement as dynamics.
