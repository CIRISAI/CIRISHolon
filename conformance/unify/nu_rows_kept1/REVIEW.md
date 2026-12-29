# NU-ROWS-KEPT-1: the stake's adversarial review (one fresh reviewer, 2026-12-29), on 163ec2c25

Checked right:
- **Theorems.** Each named one exists and says what the stake says, read as text: `beat_axes_alike`, `step8_speeds`, `corner_phase`, `odd_iff_phase`, `reads_fifteen`, `kept_fifteen`, `HandNineReader.colour_sq`, `carried_is_heisenberg`, `keptTerm`, `weakKept`, the `RowRead` theorems of section 0, `weakRead_table`, `against_loses_lightest`, `beat_turn_form`, `vRow`, `rule_is_dwell_sq`, `rule_line_middle`, `against_gap`, `spin_only_obstruction`, `cpt_read`.
- **Record numbers.** HOP-READ-1 and KEPT-READ-1 values with both hex words, NU-DOSE-1's window, `BEAT_ROWS.md`, `rows.read`'s recount (7,931; 10,310; 3, 6 and 3 on), `33.32 +- 0.90`, the fork's sha256.
- **Section 4.**
  - The form of `R`, its oddness and the band rule.
  - `R_1` at rows and images from `keptTerm`, `0.7305`, `6.460e-7`, the `2979 eps` sum, `z_R`, `delta`, `1.930086`.
  - No bar takes the staked difference.
- **G-ROW-BEAT and G-ROW-ONE.** Plants: `0.173`, `0.268`, `0.707`, `0.250`, `5.48e-3`.
- **Ratios.** `33.361`, `0.1056`, `9.466`, 26.5 errors.
- **Hosts.** All seven that call the fragments are listed.
- **Outcome spaces.** S (27), T (9), CA/CW/CR/CT and V each give one branch, values on `+-z` included. M does once CA and CT are read (finding 1). The forecast follows from the rules.
- **Tools.** `prereview_check.py` prints PASSED and `prereg_audit.py` ADMITTED. Neither checks the prose against the declared space.

1. **BLOCKER. Section 5, lines 227, 268, 274; prereview line 662. Line M has no branch when CA or CT is NOT-READ by itself.** Line 227 gives every line of C its own NOT-READ (its gate red, a plant not convicted, two reads differing in a byte). Line 268 carries NOT-READ from S and T to C, never back. If the two reads differ in a byte at an image, or a gate is red on an added block, then S and T are read, CA or CT is NOT-READ, and no row of M applies. The prereview's `read: yes/no` hides this.
   Fix, line 274: "**NOT-READ** | S, T, CA or CT is NOT-READ". Say whether a red gate at an image stops S or only its line of C (G-ROW-BEAT is "judged momentum by momentum"). Give G-TABLE the NOT-READ inputs and V.

2. **MAJOR. Lines 9-11, 90, 96, 179-187, 305, 321, 332: "every momentum of its speed" is false; the lines read four.** The stake says a mass belongs to a speed along the read (lines 179, 294).
   - On the 32-grid (`k = 2 pi n/32`) 32 momenta have frame speed `+1/sqrt 3` along the read and 32 have `-1/sqrt 3`, all of period 3 or 6. Sixteen of each have frame cosine `+1/2`, for example `(3pi/4, 3pi/4, 0)` at `-1/sqrt 3`. Sixteen have `-1/2`, for example `(3pi/4, pi/4, 0)`, where the frame's parity is odd and the weak bit turns.
   - For the rest row, the stake's own table (lines 488-493) shows frame speed `0` at `(pi/4, 0, pi/4)`, which CR does not read.

   So WHOLE-ON does not give a bit "at every momentum of its speed", and the `CAMPAIGNS.md` debt is paid in part.
   Fix: write "at every one of its four images (section 3)" at each place. Add to section 3: "Other momenta have the same frame speed, among them momenta of odd frame parity; they are not read and stay owed." Or stake them.

3. **MAJOR. Lines 303-319, 348, 594: ROW-KILL is not Identification 3.7's kill line "as the paper words it".** The ruling stands; the equivalence claimed is not in the paper.
   - The paper's line (`one_walk.tex` 982) is about "the rows read on the beat". Its rows are the five momenta (Theorem 4.20's preamble), with no images and no requirement on them.
   - AGAINST-TABLE is the record and the take together giving `1, 4, 12 - 6 sqrt 3` at those five momenta. It can fire with ROW-PARTS or ROW-SPLIT, both of which state "the kill line is not reached".
   - The stake uses the frame's speeds (line 295). The paper's test paragraph (line 1255) has the patterns moving on the beat at `1`, `0.119`, `1/3`.

   Fix: "ROW-KILL is this stake's form of Identification 3.7's kill line, ruled 29 December, at the frame's speeds and at all four images. The paper's words name the five momenta alone; AGAINST-TABLE meets them there and is reported so, whatever M is."

4. **MAJOR. Lines 270-279, 583: the control does not reach line M.** The first pair is T's control: `D1 <= z1` fires T-NEITHER. M reads CT, which uses `D3` alone. With `D1 <= z1` the plane does not take the lightest row, so the reading of line 189 fails on the row that fixes it. ROW-KILL or ROW-TABLE still fires. Line 352 also has T-NEITHER kill the lightest row when `D1` is only within its bar.
   Fix: require `D1 > z1` for ROW-KILL and ROW-TABLE and add a branch ROW-CONTROL ("`D1 <= z1`: no statement from the take"), in the stake block, the table and the prereview. Limit line 352 to `D1 < -z1`.

5. **MAJOR. Lines 276, 313-316 against 294-296, 334: ROW-TABLE contradicts CW PARTS.** ROW-TABLE needs `R(thirdWith)` at one momentum and says "`12 + 6 sqrt 3` stands on it". CW PARTS on the same read says "no bit from this reader". The forecast has CW PARTS. Four momenta are asked of the row at `12 - 6 sqrt 3` and one of the rule's own row, so the bar is not even.
   Fix, line 314: "`12 + 6 sqrt 3` stands on it only with CW WHOLE-ON; with CW PARTS the record is on at `thirdWith`'s own momentum and the row has no bit."

6. **MAJOR. Lines 54, 76-85, 149-161: the two matching columns use two parities, unsaid.** `weakRead` is `xor beatEven withRead` (`NuWeakRead.lean`), the beat's sign. The sixth column uses the frame's. With the frame's parity, even at all five rows, one frame's part gives `fastAgainst`, `rest`, `thirdAgainst`: the other table. The paper says so in the discussion after Theorem 4.20. The stake's one-frame anchor for THE RULE'S TABLE therefore fails under the ruled parity. Section 11 lists this nowhere.
   Fix: head column five "one frame's part against the beat's sign". Add under the table and in section 11: "Against the frame's phase, one frame's part gives THE OTHER TABLE."

7. **MAJOR. Section 11 (l), lines 552-555: the ground for the new mapping is overstated.** "The ground for the change is (h) and (j), which are theorems." The two parities agree at every corner and beside it (`frameEven_corner`, `frameEven_beside`), so (h) cannot choose between them off the corners. (j) shows a property the frame's parity has and the beat's lacks; asking for that property is a choice.
   Fix: "(h) shows both parities extend the corners' rule. (j) is the property by which the frame's was preferred. The choice off the corners is the research lead's ruling, made after first order's signs were seen."

8. **MINOR. Line 554, stale:** "the research lead's word on it is asked at the freeze (section 12)". Section 12 (1) says it is ruled. Fix: "was given on 29 December (section 12)".

9. **MINOR. Lines 401, 402: blocks unnamed.** Swapping hops 0 and 1 (axes 0 and 1) is the identity on the blocks `(0, +-pi/4)`, where `k0 = 0`, so "third block, `m = 2`" must be the block `(pi/4, 0)`. G-SERIES names no block. HOP-READ-1 read only `k2 = 0`, where every axis-2 hop is the identity; the two new blocks are the first on which those hops act.
   Fix: name `(pi/4, 0)` for the present plant, add hops 1 and 2 swapped on `(0, pi/4)`, and run G-SERIES on both blocks.

10. **MINOR. Line 411:** `(30 n + 1) eps T = 7.294e-11`; the stake prints `7.30e-11`, HOP-READ-1 `7.29e-11`. Print `7.29e-11`, or state the expression as the bar.

11. **MINOR. Prereview line 615:** `-1.225e8` is KEPT-READ-1's fresh-reader size over its own bar, `7.376e-13`. Over a bar like the first row's, `2.888e-12`, it is `-3.13e7`. The branch does not change.

12. **MINOR. Lines 58, 535:** "23 theorems": the file declares 50; 23 were registered. Write "23 registered theorems".

13. **MINOR. Lines 574-590:** M-PLANT-OBS, M-PLANT-SECTOR and M-SCREEN-SCOPE-UNSTATED are cited and given no bullet. Add: "the first two, section 8's closing paragraph; the third, section 1's scope paragraph."

14. **MINOR. Lines 3-8, 24, 596:** after this pass the header, `status:` and section 12 (3) must say two reviews. Commit this one beside the draft: line 4 gives the first review's counts and no file.

Not checked:
- The Lean by running it.
- `rows.read`'s and `words.read`'s recounts by running them.
- Section 11 (a), (e), (g)'s random-momenta counts, and the beat speeds along colour's axis.
- The hop and turn operation counts (`4`, `23`, `9 eps`) against the kernel's text.
- The 12 s and 0.02 GB timing.
- The paragraph "Named beside, deciding nothing", as told.
- The plants on line T: reasoned about, not run.

Numerical checks: one Node script. It made the beat and frame matrices at the rows and images with no reader in them, frame speeds and cosines on the 32-grid, and the bars' arithmetic. No reader's record was made at any angle, no take, and no kernel, host or instrument was run. No sealed file was opened. No check was at the staked point.

Freeze after these fixes.

## The mend (one pass, 2026-12-29), on the same draft

Every finding was checked against the draft and the sources it cites before its fix was applied. Finding 2's counts were made
again with a script that holds no reader: on the 32-grid, sixteen momenta at each of the four pairs of frame speed
(`+-1/sqrt 3`) and frame cosine (`+-1/2`). No staked read was made.

1. Applied. Section 5 states that a gate red at any momentum, a row's own or an image, stops S, and on any block T; CA, CW, CR
   and CT are NOT-READ exactly when S or T is, so no line of C is NOT-READ by itself. Line M's NOT-READ row reads "S, T, CA or
   CT is NOT-READ". The prereview's `read: yes/no` is replaced by NOT-READ among the answers of CA and CT (64 outcomes, one
   branch each). G-TABLE takes the NOT-READ inputs and V.
2. Applied in its first form. "Every momentum of its speed" is replaced by "every one of its four images" in the header, the
   stake block, sections 0, 1, 3, 5, 6, 10 and 11 and the prereview. Section 3 gains "What the images leave", with the counts.
   The other momenta are not staked: they stay owed, and `CAMPAIGNS.md`'s line is paid at the images.
3. Applied. ROW-KILL is "this stake's form" of the kill line; the paper's words are quoted as naming the five momenta, and
   AGAINST-TABLE is reported as meeting them whatever M is (section 6, the kills, section 12). This adds to what the research
   lead ruled and is set before them at the freeze.
4. Applied, and one step past the fix as written: `D1 > z1` is asked of every branch of M that states something from the take,
   ROW-KILL, ROW-TABLE, ROW-OFF and ROW-SPLIT; ROW-CONTROL fires at `D1 <= z1` with CA whole; ROW-PARTS, which uses no take,
   fires whatever `D1` is. The kills paragraph is limited to `D1 < -z1`. G-TABLE gains the plant "`D1` within its bar under
   ROW-KILL".
5. Applied as written, in ROW-TABLE.
6. Applied: column five's head, the paragraph under the table, section 3's weak-bit sentence, section 11 (m) and section 12 (1).
7. Applied as written, in section 11 (l).
8. Applied.
9. Applied: G-HOP has two plants, each on a named block; G-SERIES runs on the blocks `(pi/4, 0)` and `(0, pi/4)`.
10. Applied: the bar is printed as `7.294e-11`.
11. Applied to the labels: each size is "over its own bar". The numbers are unchanged.
12. Applied in both places.
13. Applied.
14. Applied: the header, `status:` and section 12 (3) say two reviews; this file is the second review's record. The first
    review's record is not in this tree.

Found in the pass, outside the fourteen: section 4 printed `z_R = 3000 eps` as `6.662e-13`; it is `6.661e-13`. The paragraph
"Named beside, deciding nothing" was brought to the paper's wording as landed on 29 December (commit `c9d9d45c0`), which names
each take's member by its momentum.

After the mend `prereview_check.py` prints PASSED and `prereg_audit.py` ADMITTED. The mend is unreviewed.
