# NU-ROWS-KEPT-1 stake (FROZEN 2026-12-29): the neutrino rule's five rows under the engine's reader

**DRAFT of 2026-12-29. Not frozen. Reviewed twice, each time by one fresh agent. The first review (one blocker, four majors,
twelve minors; its record is not in this tree) was mended in one pass. Sections 5, 6, 10 and 11 were mended again on
29 December on the research lead's word (line C judged row by row). The stake block and sections 0, 3, 5, 6, 9, 10, 11 and 12
were mended a third time on 29 December: the weak bit's parity is the frame's phase, the spine's, where the draft had the
beat's sign. The second review read the draft as mended three times (one blocker, six majors, seven minors;
`conformance/unify/nu_rows_kept1/REVIEW.md`) and was mended in one pass on 29 December; that fourth mend is unreviewed. No code
for this stake exists and no staked read is made.** The research lead ruled on 29 December that the weak bit's parity is the
frame's phase and that section 6's row-by-row rule stands, ROW-KILL being this stake's form of Identification 3.7's kill line
(section 12). The freeze and the run are the research lead's word. Campaign 118. It pays, at the rows and at their images
(section 3), the line `CAMPAIGNS.md` owes there: "the reader's record at its own angle `pi/60`, on the rows and at every
momentum of a row's speed, and the take about colour's axis". The momenta of a row's speed that are no image of it stay owed.

witness: `StraightLine.beat_axes_alike`, `Forced.corner_phase`, `HandNineReader.reads_fifteen`, `HandNineReader.kept_fifteen`,
`CornerRead.carried_is_heisenberg`, `RowRead.frameEven_rows`, `RowRead.weakFrame_table`, `RowRead.beat_sign_other_member`,
`NuWeakRead.weakRead_table`, `NuMember.against_gap`. The spine's steps are steps 2, 3 and 8 of `StraightLine.lean` (the beat,
the thirds on one reader, the speeds of the returning patterns); the weak bit's parity is `Forced.lean`'s; the neutrino rule's
numbers are `Locks.lean`'s, and its rows and one frame's weak read `NuWeakRead.lean`'s.

## The stake block

```
task: campaign 118, the rule's rows under the reader that reads the hand
experiment: unify.nu_rows_kept1
status: FROZEN 2026-12-29 on the research lead's word ("Freeze the stake"); the text is the draft as mended four times after two reviews, the fourth mend unreviewed, the second review's three additions kept
frozen_at: the commit that carries this line (the freeze commit, committed alone)
rule.S.quantity: the signs of R(thirdWith), R(thirdAgainst), R(rest), the kept reader's record after one beat at pi/60 a hop
rule.S.answers: NOT-READ | S-RULE | S-AGAINST | S-OTHER
rule.T.quantity: D3 and D1, the difference of the take between the two members of the third pair and of the first pair, the reader turned about colour's axis
rule.T.answers: NOT-READ | T-AGAINST | T-RULE | T-NEITHER
rule.CA.quantity: R at thirdAgainst's four images, the row at 12 - 6 sqrt 3
rule.CA.answers: NOT-READ | WHOLE-ON | WHOLE-OFF | PARTS
rule.CW.quantity: R at thirdWith's four images, the row at 12 + 6 sqrt 3
rule.CW.answers: NOT-READ | WHOLE-ON | WHOLE-OFF | PARTS
rule.CR.quantity: R at the rest row's four images, the row at 4
rule.CR.answers: NOT-READ | WHOLE-ON | WHOLE-OFF | PARTS
rule.CT.quantity: D3 on the four third blocks
rule.CT.answers: NOT-READ | ALL-MINUS | ALL-PLUS | MIXED
rule.M.quantity: the answers of CA and CT, with the sign of R(thirdWith) and the control D1 against its bar
rule.M.answers: NOT-READ | ROW-PARTS | ROW-CONTROL | ROW-KILL | ROW-TABLE | ROW-OFF | ROW-SPLIT
rule.V.quantity: the answers of S and T together
rule.V.answers: NOT-READ | RULE-TABLE | AGAINST-TABLE | SPLIT | NEITHER-TABLE
runs: each read twice, in order, compared byte for byte
```

## 0. The spine, read first, and what this stake does not test

- `StraightLine.lean` step 2: the beat is three frames of five hops, `beat`, fifteen hops, each of size one or two.
- `Forced.lean`: the corners' parity is the frame's phase, quasi-energy `0` at an even corner and `pi` at an odd one
  (`corner_phase`, `odd_iff_phase`).
- `HandNineReader.lean` (the paper's Definition 1.11): the engine's reader is one reader bit, in `|0>` at the beat's start,
  turned after every one of the fifteen hops by `exp(-i theta (A (x) sigma_x))`, `theta = pi/60`, `A` the spin along colour's
  axis `(1, 1, 1)/sqrt 3`. Fifteen turns are the quarter turn: one whole bit (`reads_fifteen`, `kept_fifteen`).
- `NuWeakRead.lean`: the five rows `kRow`; the beat at each (`beat_fast`, `beat_third`, `beat_rest`); the weak read
  `weakRead = xor beatEven withRead`, one frame's part against the beat's sign; `weakRead_table`: it is on at `fastAgainst`,
  `rest`, `thirdWith`.
- `CornerRead.lean`: `keptTerm`, the first order in `theta` of the same reader's turn, and `weakKept = xor beatEven withKept`,
  which has the beat's sign in the parity's place. Its header names what it leaves out: "The reader's record at the engine's
  own angle `pi / 60`, past first order. It is a run owed", and the rule's rows, "campaign 118's".
- `RowRead.lean` (23 registered theorems, their statements committed before their proofs, `study/forward/rows.read`): the
  three frames have one phase, the same at a momentum, at its opposite and with the directions turned (`frame_phase_one`,
  `frameEven_opposite`, `frameEven_turned`). The beat's cosine at a momentum and at its opposite differ by
  `2 sin k0 sin k1 sin k2 (1 - cos k0 cos k1 cos k2)^2` (`beat_hand`). Beside every corner the frame's parity is the beat's
  sign (`frameEven_beside`). `keptTerm` at the five rows, in the order of the table below, is `15 sin(3 pi/8)`,
  `-15 sin(3 pi/8)`, `-3`, `-3/4`, `(9 - 6 sqrt 2)/4` (`keptTerm_rows`). Read against the frame's phase it is on at
  `fastAgainst`, `rest`, `thirdWith` (`weakFrame_table`); read against the beat's sign it is on at `thirdAgainst` and not at
  `thirdWith` (`beat_sign_other_member`). It is the same with the directions turned (`keptTerm_turned`, `weakFrame_turned`).
- `NuPass.lean`: the rule's mass is the square of one pass's dwell. `NuMember.lean`: the read's line is the middle axis; the
  first orbit is fixed; the third orbit's member against the read has the mass `12 - 6 sqrt 3`, and with it the gap ratio lies
  between `0.10` and `0.11` (`against_gap`). `NuLoop.lean`: no sign of one frame's looping gives the table.
- `ReadStack.lean`, `NuThirdRead.lean`: three thirds are whole on one kept reader; one frame repeated with a fresh reader
  takes `thirdWith`.

**What is proved and so is not staked:** the frame's parity and the beat's parity at the five rows; the kept term at the rows;
the first-order read; both tables as functions of the signs; the rule's values and both gap ratios; that fifteen turns make one
bit. The two tables agree on the fast pair and on the rest row and differ on the third pair:

| row (`NuWeakRead.kRow`) | momentum a cell | frame's phase even (Lean) | beat's cosine not negative (Lean) | on, one frame's part against the beat's sign (`weakRead_table`) | on, the kept term against the frame's phase, first order (`weakFrame_table`) | on, the kept term against the beat's sign, first order |
|---|---|---|---|---|---|---|
| `fastWith` | `(0, pi/8, 0)` | yes | yes | no | no | no |
| `fastAgainst` | `(0, -pi/8, 0)` | yes | yes | yes | yes | yes |
| `rest` | `(pi/2, 0, pi/2)` | yes (cosine `0`, the tie to the even side) | yes (cosine `0`, the same tie) | yes | yes | yes |
| `thirdWith` | `(pi/4, pi/4, 0)` | yes (cosine `1/2`) | no | **yes** | **yes** | **no** |
| `thirdAgainst` | `(pi/4, -pi/4, 0)` | yes (cosine `1/2`) | no | **no** | **no** | **yes** |

The fifth and sixth columns are THE RULE'S TABLE: on at `fastAgainst`, `rest`, `thirdWith`, with the masses `1`, `4`,
`12 + 6 sqrt 3` and the gap ratio `33.361`. The last column is THE OTHER TABLE: on at `fastAgainst`, `rest`, `thirdAgainst`,
with `1`, `4`, `12 - 6 sqrt 3` and the gap ratio `0.1056`, ordered by mass `9.466`. The two columns that give the rule's
table use two parities: the fifth has the beat's sign, the sixth the frame's phase. Against the frame's phase, one frame's
part gives THE OTHER TABLE, as the kept term against the beat's sign does. So `weakRead_table` stands behind THE RULE'S TABLE
with the beat's sign alone; under the ruled parity one frame's part gives the other table, and the rule's table rests on the
kept term (`weakFrame_table`).

**What no theorem fixes, and this stake reads:** (S) the sign of the engine's reader's own record on the rows at the engine's
own angle; (T) which member of each pair the walk takes more from when the moving plane's reader turns about colour's axis; (C)
what the reader does with each row at every one of its four images (section 3). First order is proved. The engine's angle is
not first order.

## 1. The question, and the object nobody has read

**Which of the two tables does the walk take on the whole beat with the engine's reader, at the five momenta of `kRow`; and does
it read each row, and the row at `12 - 6 sqrt 3` first, at every one of the row's four images (section 3)?**

The lines read two objects. Neither object has been read.

1. **Line S.** `R(row)`: the engine's reader's record, `-<sigma_y>` of the reader bit, after one whole beat at `pi/60` a hop, on
   each row's own beat wave. What is on record at the rows is its first order in the angle, `keptTerm`, alone.
2. **Line T.** The take of HOP-READ-1 with the reader's turn about colour's axis in the place of HOP-READ-1's `(1, 0, 1)/sqrt 2`.
3. **Line C, one row at a time.** `R`, and the take, at the images of the rows (section 3).

**Why T is not HOP-READ-1 again.** NU-DOSE-1 chose the axis `(1, 0, 1)/sqrt 2` so that the read is its own CPT image
(`NU_DOSE1_STAKE.md`, "This stake's choice"): colour's axis with its middle part taken off. Every take on record was read
about it. `CornerRead` reads about colour's axis whole. With a middle part in the axis, the two members of a pair meet the
read at different angles, and the difference gains terms the record's axis does not have.

**What this axis takes away.** `WalkCPT.spin_only_obstruction`: no half-turn on the spin alone, with conjugation or without,
keeps the read about colour's axis. `WalkCPT.cpt_read` keeps it with the whole wave number reversed. So under this reader the
CPT partner of `thirdWith = (pi/4, pi/4, 0)` is `(-pi/4, -pi/4, 0)` and not `thirdAgainst`, and the hypothesis of
`NuMember.rule_line_middle`, a read that is its own image under the half-turn, is not met. The plane across the middle axis
and the pairs are carried over from HOP-READ-1 as this stake's choice, and `D3` compares two momenta.

The scope of "neither has been read": the hosts in this tree that call `sxr_blockm` or `sxr_turn` (`nudose1.mjs`, `kr1.mjs`,
`hr1.mjs`, `hc1.mjs`, `pass1.mjs`, `pass2.mjs`, `gate_openl.mjs`) each read with the plane across the middle axis about `(1, 0, 1)/sqrt 2`; the lane's
reads and gates about `(1, 1, 1)/sqrt 3` (`nudose1.mjs`'s G-FORK and G-REPLAY among them) have their plane across colour's
diagonal; the referee `kr1ref.rs` takes any axis and no record holds a run of it about colour's; and `study/forward/words.read` holds the
reader's whole turn beside the eight corners and the first order alone at the rows. Searched at c2966cf5.

## 2. The three relational rows

- **One thing or the set:** one walker with its reader, two things that turn each other. The quantity is a reader's record and
  a reader's take, which one walker with one reader holds (HOP-READ-1 read the second). No beat speed is searched for a mass
  ratio; that search is retired (campaign 118, the relational closure update) and stays retired.
- **Which reader:** one reader, kept across the beat, turned after every hop, traced at the beat's end; a fresh reader at the
  next beat. What is dropped with it: on line T the coherence between its two branches, once a beat. Line S reads the record
  itself, over one beat, and drops nothing.
- **The joint:** not measured. The two walkers of an encounter, and the interacting neutrino response on `PAIR_A` and `PAIR_B`,
  are campaign 118's own owed runs and no part of this stake.

## 3. The carriers

**Common.** The beat's fifteen hops, `StraightLine.beat`, in time order. At each hop `h = 0 .. 14`: the hop, then the reader's
turn, `theta_h = pi/60`. On the reader's branches `|+>`, `|->` of `sigma_x` the beat is
`W_+- = V_+- E_14 ... V_+- E_0`, `E_h` the hop, `V_+- = exp(-+ i theta A)` where the read acts.

**S, the reader at every site.** The engine's reader acts wherever the walker is, so a wave keeps its momentum and the beat is
a two by two product at each row. The row's wave `psi` is the band `e^(-i omega)` of the row's beat matrix, `omega = arccos` of
the beat's cosine: the wave whose spin lies along the beat's three parts, the wave `keptTerm` is written for. The record is

`R(row) = -Im <W_- psi | W_+ psi>`,

which is `-<sigma_y>` of the reader at the beat's end; it is `sin(30 theta)` on an eigenspinor of `A` that does not travel, `1`
at `pi/60`. The other band's record is `-R` exactly, so every sign on line S turns with the band; the band here is
`keptTerm`'s, and the lightest row fixes it (`against_loses_lightest`).

The weak bit is the corners' form carried to the rows, with the record in the place of one frame's part and the frame's phase
as the parity, where `NuWeakRead.weakRead` has one frame's part against the beat's sign (section 0):

`w(row) = xor (frameEven row) (R(row) > 0)`,

`frameEven` the frame's parity, the cosine of the frame's phase `cos k0 cos k1 cos k2` not negative (`RowRead.frameEven`). It
is the spine's parity: at a corner the frame's phase is `0` or `pi` as the corner is even or odd (`Forced.corner_phase`,
`RowRead.frameEven_corner`). The three frames have that one phase, and it is the same at a momentum, at its opposite and with
the directions turned (`frame_phase_one`, `frameEven_opposite`, `frameEven_turned`); beside every corner it is the beat's sign
(`frameEven_beside`), so `CornerRead`'s family beside the corners is this bit's too (`frame_sixteen_below`). It is even at all
five rows (`frameEven_rows`; the rest row's cosine is `0` exactly, the tie to the even side, and no float decides it) and at
every image, which has its row's frame cosine. So at every staked momentum the weak bit is on exactly when `R` is not positive:
with the bar, on at `R < -z_R` and off at `R > z_R`. The draft before its third mend had the beat's sign in the parity's place
(`NuWeakRead.beatEven`); the beat's cosine is not the same at a momentum and at its opposite (`beat_hand`), and with it first
order's signs give the other table (`beat_sign_other_member`). That bit is printed beside (section 9) and decides nothing.

**T, the plane.** HOP-READ-1's carrier, unchanged but for the axis: lane R's density block, `L = 16`, `n = 64`, base `k1 = 0`; the
fifteen hop blocks (`sxr_blockm` on one-hop lists, `a = (0, 1, 0)`); the plane across the middle axis (`NuMember.rule_line_middle`)
at placement (F), `(6 t + c_h) mod 32`, `c = 0 1 1 2 2 3 3 3 3 4 4 4 6 6 6`; the reader kept across the beat and traced at its
end. The axis is `(1, 1, 1)/sqrt 3`, passed as `1 / Math.sqrt(3)` three times. The members, each its beat's band `e^(-i omega)`:

| pair | block `(k0, k2)` | `m` | row |
|---|---|---|---|
| third | `(pi/4, 0)` | `2` | `thirdWith`, `k1 = +pi/4` |
| third | `(pi/4, 0)` | `30` | `thirdAgainst`, `k1 = -pi/4` |
| first | `(0, 0)` | `1` | `fastWith`, `k1 = +pi/8` |
| first | `(0, 0)` | `31` | `fastAgainst`, `k1 = -pi/8` |

The rest row is its own partner under `k1 -> -k1`, so no difference of takes reads it; line S reads it.

**C, the images.** The rule's mass depends on a row's speed along the read alone. An image of a row is a momentum got from it by
turning the signs of its two components off the read's line, or by exchanging those two components. Every image has the row's
frame speed along the read, frame cosine and period, and its beat has the row's cosine (the closed forms `frame0`, `frame1`,
`frame2`, `beat_frames`). The fast rows have no image but themselves. `thirdWith` and `thirdAgainst` have four each, the row's
own momentum among them: `(+-pi/4, k1, 0)` and `(0, k1, +-pi/4)`. The rest row has four: `(+-pi/2, 0, +-pi/2)`. One frame's part
gives every image of a row one bit; the kept term does not (section 11). So line C reads each row at its four images: `R` at the
rows' own momenta, which line S reads, and at the nine images that are not the rows' own momenta (six of the third pair, three
of the rest row), and `D3` on the block `(pi/4, 0)`, which line T reads, and on the three other third blocks `(-pi/4, 0)`,
`(0, pi/4)`, `(0, -pi/4)`. The records are judged one row at a time (CA, CW, CR) and the takes on their own (CT).

**What the images leave.** A row's four images are not every momentum of its speed. On the 32-grid, `k = 2 pi n / 32` on each
direction, 32 momenta have the frame speed `+1/sqrt 3` along the read and 32 have `-1/sqrt 3`. Of each 32, sixteen have the
frame cosine `+1/2`, the row's four images among them (`(3 pi/4, 3 pi/4, 0)` is one at `-1/sqrt 3` that is no image), and
sixteen have `-1/2` (`(3 pi/4, pi/4, 0)` at `-1/sqrt 3`, `(pi/4, 3 pi/4, 0)` at `+1/sqrt 3`), where the frame's parity is odd
and the weak bit turns. Every momentum with `k1 = 0` off the corners has the rest row's frame speed, `(pi/4, 0, pi/4)` among
them. Those momenta are not read here and stay owed. So a WHOLE branch of line C is a statement at a row's four images, and
`CAMPAIGNS.md`'s line, "at every momentum of a row's speed", is paid at the images and owed at the rest.

**The reading, fixed here.** The member the walk takes more from is the member the orbit's light state is carried by
(`NU_DOSE1_STAKE.md`, "The reading, fixed before the run"), so it is the row at which the weak read is on.

## 4. Definitions and bars, fixed before any run

**S.** With `eps = 2^-52`: a matrix on a vector costs `4 eps`, the hop's stored entries `23 eps`, the turn's `9 eps`, a second
matrix on a vector `4 eps`: `40 eps` a hop a branch, `1200 eps` for fifteen hops on two branches. The start is an eigenvector of
the stored beat, whose own error is `15 (23 + 4) = 405 eps`; with the level gap `2 sin omega >= 0.579` it is off by `699 eps`, and
`1398 eps` over two branches. Its residual, `64 eps` a component (G-MODE-S), adds `313 eps`; the momenta's rounding `60 eps`; the
inner product `8 eps`. The sum is `2979 eps`. **`z_R = 3000 eps = 6.661e-13`.**

**What first order decides, and what it does not.** `W_-^dag W_+` is a product of thirty turns of size `theta`, and `R` is odd in
`theta`, so `|R - R_1| <= sinh(30 theta) - 30 theta`, `R_1 = 2 theta keptTerm / (sqrt 3 sin omega)`. At `pi/60` the bound is
`0.7305`.

| row | `R_1` at `pi/60`, from the recount's `keptTerm` | the sign of `R` at `pi/60` |
|---|---|---|
| `fastWith` | `+0.9069` (`pi/(2 sqrt 3)`) | fixed, `+`: `R >= 0.176` |
| `fastAgainst` | `-0.9069` | fixed, `-`: `R <= -0.176` |
| `thirdWith` | `-0.1565` | not fixed |
| `thirdAgainst` | `+0.0269` | not fixed |
| `rest` | `-0.1814` | not fixed |

At the nine images `|R_1| <= 0.182`, so the bound fixes no sign there.

So the fast pair is no part of line S: its two signs are a gate (G-FAST). Line S reads the other three.

**T.** `T = 171` beats. `F(t)`: the fidelity with the start at beat `t`'s end. `G`: minus the least-squares slope of `ln F(t)` over
beats 22 to 171. `D3 = G(m = 30) - G(m = 2)`; `D1 = G(m = 31) - G(m = 1)`. The bar is HOP-READ-1's rounding model taken beat by beat:
`F(t)` is off by at most `delta t`, `delta = (30 n + 1) eps = 4.265e-13`, so a member's slope is off by at most

`z = sum_t |w_t| (-ln(1 - delta t / F(t)))`, `w_t = (t - tbar) / sum (t - tbar)^2`, `t = 22 .. 171`,

and `z3`, `z1` are the sums of the two members' `z`. At a constant `F` this is HOP-READ-1's `1.930086 (30 n + 1) eps / F`; no floor on
`F` is chosen, and the bar grows by itself where `F` is small.

## 5. The lines (exactly one branch fires on each)

NOT-READ comes first on every line: a gate red, a plant not convicted, or the two reads differing in a byte. The gates of line S
are the gates of every read of `R`, and the gates of line T the gates of every take. A gate red at any momentum, a row's own or
an image, stops S; a gate red on any block stops T; so does a plant not convicted, or two reads differing in a byte, at any
momentum or on any block. CA, CW, CR and CT are NOT-READ exactly when S or T is, so no line of C is NOT-READ by itself.

**Line S.**

| branch | when |
|---|---|
| **S-RULE** | `R(thirdWith) < -z_R` and `R(thirdAgainst) > z_R` and `R(rest) < -z_R`: on at `fastAgainst`, `rest`, `thirdWith` |
| **S-AGAINST** | `R(thirdWith) > z_R` and `R(thirdAgainst) < -z_R` and `R(rest) < -z_R`: on at `fastAgainst`, `rest`, `thirdAgainst` |
| **S-OTHER** | anything else, a `R` within `z_R` of zero included; the three signs are printed |

**Line T.**

| branch | when |
|---|---|
| **T-AGAINST** | `D1 > z1` and `D3 > z3`: more from `fastAgainst` and from `thirdAgainst` |
| **T-RULE** | `D1 > z1` and `D3 < -z3`: more from `fastAgainst` and from `thirdWith` |
| **T-NEITHER** | anything else; both differences are printed |

**Line C, one row at a time.** `R` turns a row's weak bit on when it is negative, as on line S. Each of the three lines fires
one branch, on its row's four images (section 3):

| line | row, the rule's mass | the on side |
|---|---|---|
| **CA** | `thirdAgainst`'s four images, `12 - 6 sqrt 3` | `R < -z_R` |
| **CW** | `thirdWith`'s four images, `12 + 6 sqrt 3` | `R < -z_R` |
| **CR** | the rest row's four images, `4` | `R < -z_R` |

| branch, on each | when |
|---|---|
| **WHOLE-ON** | at all four images `R` is over `z_R` in size on the on side |
| **WHOLE-OFF** | at all four it is over `z_R` in size on the other side |
| **PARTS** | anything else, a `R` within `z_R` of zero included; every sign is printed |

**Line CT, the takes.** A block's `D3` compares the block's two members, so this line speaks of the pair and not of one row.

| branch | when |
|---|---|
| **ALL-MINUS** | `D3 > z3` on all four third blocks: more from the `k1 = -pi/4` member on each |
| **ALL-PLUS** | `D3 < -z3` on all four: more from the `k1 = +pi/4` member on each |
| **MIXED** | anything else; every `D3` is printed |

CA, CW, CR and CT are NOT-READ exactly when S or T is.

**Line M, the row at `12 - 6 sqrt 3`**, from CA, CT, the sign of `R(thirdWith)` at `kRow`'s momentum and the take's control,
`D1` against `z1`. The first pair is the take's control, as on line T: the plane takes more from the lightest row at `D1 > z1`,
and without that no branch of M states anything from the take.

| M | when |
|---|---|
| **NOT-READ** | S, T, CA or CT is NOT-READ |
| **ROW-PARTS** | CA PARTS, whatever CT and `D1` are |
| **ROW-CONTROL** | CA WHOLE-ON or WHOLE-OFF, and `D1 <= z1` |
| **ROW-KILL** | `D1 > z1`, CA WHOLE-ON and CT ALL-MINUS |
| **ROW-TABLE** | `D1 > z1`, CA WHOLE-OFF, CT ALL-PLUS and `R(thirdWith) < -z_R` |
| **ROW-OFF** | `D1 > z1`, CA WHOLE-OFF, CT ALL-PLUS and `R(thirdWith) >= -z_R` |
| **ROW-SPLIT** | `D1 > z1`, and CA WHOLE-ON with CT not ALL-MINUS, or CA WHOLE-OFF with CT not ALL-PLUS |

**The verdict V**, of the five momenta of `kRow`, from S and T:

| V | when |
|---|---|
| **NOT-READ** | S or T is NOT-READ |
| **RULE-TABLE** | S-RULE and T-RULE |
| **AGAINST-TABLE** | S-AGAINST and T-AGAINST |
| **SPLIT** | S-RULE and T-AGAINST, or S-AGAINST and T-RULE |
| **NEITHER-TABLE** | S-OTHER or T-NEITHER, with no NOT-READ |

## 6. What each outcome states, the masses with it

**V is a statement about the five momenta of `kRow`. The masses are stated row by row, from line M and the lines of C.** A mass
belongs to a speed along the read (`NuPass.rule_is_dwell_sq`, `NuWeakRead.vRow`, `StraightLine.step8_speeds`), at the frame's
speeds (KEPT-READ-1's reading (A)). A row whose record is one bit at all four of its images has that bit at its images under
this reader, whatever the other rows do; the other momenta of its speed are not read (section 3). This is fixed here, before
the read. What V names, with the rule's masses beside it:

| V | rows on, at `kRow`'s momenta | the rule's masses there, over the lightest | gap ratio, third row's gap over the rest row's | ordered by mass |
|---|---|---|---|---|
| RULE-TABLE | `fastAgainst`, `rest`, `thirdWith` | `1`, `4`, `12 + 6 sqrt 3 = 22.392` | `33.361` | `33.361` |
| AGAINST-TABLE | `fastAgainst`, `rest`, `thirdAgainst` | `1`, `4`, `12 - 6 sqrt 3 = 1.608` | `0.1056` | `9.466` |

**The row at `12 - 6 sqrt 3` (line M).**

- **ROW-KILL:** under the engine's reader the row at `12 - 6 sqrt 3` is a light weak-read state at every one of its four images
  (section 3), by the reader's record and by the plane's take, the take's control met. ROW-KILL is this stake's form of
  Identification 3.7's kill line, ruled on 29 December, at the frame's speeds and at all four images, whatever the other two
  rows do. The paper's words, "the rows read on the beat give masses over the lightest other than 1, 4 and 12 + 6 sqrt 3 beyond
  their error", name the five momenta alone, and the paper's test has the patterns at the beat's speeds `1`, `0.119` and `1/3`;
  AGAINST-TABLE meets those words at the five momenta and is reported so, whatever M is. With CR WHOLE-ON and CW WHOLE-OFF
  beside ROW-KILL the light rows are `1`, `12 - 6 sqrt 3`, `4`, and the measured ratio, `33.32 +- 0.90` (NuFIT 6.1;
  `conformance/ERRATA_2026-12-20.md`, row 1), excludes them: `9.466` is 26.5 of its errors away. `weakRead_table` stands as
  proved, with one frame's part against the beat's sign. `RowRead.weakFrame_table` stands as proved, at first order. The
  selection of `12 + 6 sqrt 3` then rests on fresh readers: one frame repeated (NU-DOSE-1, `lambda` from `0.0057` to `0.6242`)
  and the beat with a fresh reader each frame (KEPT-READ-1, beside).
- **ROW-TABLE:** the engine's reader reads none of the four images of the row at `12 - 6 sqrt 3`, the plane takes the
  `k1 = +pi/4` member on all four blocks, the control met, and the record is on at `thirdWith`'s own momentum. Campaign 118's
  owed statement, "the row at `12 - 6 sqrt 3` is not a light weak-read state", is read under this reader at the row's four
  images. `12 + 6 sqrt 3` stands on the record only with CW WHOLE-ON; with CW PARTS the record is on at `thirdWith`'s own
  momentum and the row has no bit, and the images at which it is on are printed. `1` stands on it by G-FAST, and `4` as the
  rest row's own line CR reads. With CW WHOLE-ON and CR WHOLE-ON the rule's `1`, `4`, `12 + 6 sqrt 3` and `33.361` stand whole
  at the rows' images.
- **ROW-OFF:** the reader reads none of the four images of the row at `12 - 6 sqrt 3`, so campaign 118's owed statement is read
  under it at those images, and the plane takes the `k1 = +pi/4` member on all four blocks, the control met. The record is not
  on at `thirdWith`'s own momentum, so the table is not given and ROW-KILL is not reached.
- Under **ROW-SPLIT** the reader's record and the plane's take name different members, and which one the rule's pass uses is
  owed. With CA WHOLE-ON, the record alone states that the row at `12 - 6 sqrt 3` is weak-read at every one of its four images;
  with CA WHOLE-OFF, that it is weak-read at none of them. The take alone states the member taken on each block, printed: under
  ALL-PLUS the `k1 = +pi/4` member on all four, under ALL-MINUS the `k1 = -pi/4` member on all four, under MIXED no one member.
  ROW-KILL is not reached and the table is not given.
- **ROW-PARTS:** this reader gives the row at `12 - 6 sqrt 3` no bit at its images. Owed: which momenta of a speed the light
  state holds. ROW-KILL is not reached and the table is not given.
- **ROW-CONTROL:** the plane about colour's axis does not take more from the lightest row (`D1 <= z1`), so the take states
  nothing about a member on any block. The record's statement stands alone: with CA WHOLE-ON the row at `12 - 6 sqrt 3` is
  weak-read at every one of its four images by the reader's record, with CA WHOLE-OFF at none of them. ROW-KILL is not reached
  and the table is not given.
- **V AGAINST-TABLE with M not ROW-KILL** (CA PARTS, or CT MIXED): the paper's words for the kill line are met at the five
  momenta of `kRow` and this stake's form of it is not. The results state both.

**The other two rows, stated beside.**

| | the row at `12 + 6 sqrt 3` (CW) | the rest row, `4` (CR) |
|---|---|---|
| WHOLE-ON | weak-read at every one of its four images by the reader's record: the rule's third row stands on the record there | weak-read at every one of its four images: the rule's `4` stands on the record there, by the edge convention below |
| WHOLE-OFF | weak-read at none of them: the record gives the rule no `12 + 6 sqrt 3` | weak-read at none of them: the record gives the rule no `4`, by the same convention |
| PARTS | no bit from this reader; the images at which it is on are printed | no bit from this reader; the images at which it is on are printed |

**V, at `kRow`'s five momenta.**

- **RULE-TABLE:** at the 5 momenta of `kRow` the reader's record keeps first order's signs (`RowRead.weakFrame_table`) and the
  plane's take about colour's axis goes to `thirdWith`: the reader takes the rule's own table. HOP-READ-1's side on the third pair then
  belongs to the axis `(1, 0, 1)/sqrt 2`.
- **AGAINST-TABLE:** at the 5 momenta of `kRow` the reader takes `thirdAgainst` in the place of `thirdWith`: the record's two signs on
  the third pair are turned from first order's, and the take keeps HOP-READ-1's side. The rows read on the beat then give `1`,
  `4` and `12 - 6 sqrt 3` at the rule's frame speeds: the paper's words for Identification 3.7's kill line are met at the five
  momenta, and the results say so whatever M is.
- Under **SPLIT** the reader's record and the plane's take name different members. The third row at `kRow`'s momenta is
  decided by where the reader sits, on the plane or at every site; the derivation of which one the rule's pass uses is owed.
- **NEITHER-TABLE:** the engine's reader gives neither table; the signs and the two differences are the finding.
- **NOT-READ:** the gate and its number.

**The kills.** ROW-KILL kills "the engine's reader takes the rule's table" and is this stake's form of Identification 3.7's
kill line; AGAINST-TABLE meets the paper's own words for it at the five momenta. ROW-TABLE and ROW-OFF kill "the row at
`12 - 6 sqrt 3` is a light weak-read state under the engine's reader" at the row's four images. RULE-TABLE kills "the engine's
reader takes `thirdAgainst` at `kRow`'s momenta". AGAINST-TABLE kills "first order's table is the walk's at `kRow` at the
engine's angle". CW WHOLE-OFF kills "the engine's reader's record reads the row at `12 + 6 sqrt 3`", and CR WHOLE-OFF the same
for the row at `4`. `D1 < -z1` kills the lightest row on the plane about colour's axis; `D1` within `z1` of zero states nothing
of it. No outcome moves a row of the fair
table, touches the registration of the ratio `33.361` (`conformance/omega/NU_GAPS1_STAKE.md`) or changes a root document or a
paper by itself: those are the research lead's.

**Named beside, deciding nothing.** On the beat `thirdAgainst` moves with the read, at `+0.119136`, and `thirdWith` against it.
Named by its motion, HOP-READ-1's side (on the beat) and NU-DOSE-1's side (on one frame) are each "the member moving with the
read"; by momentum they are two members. The paper as revised on 29 December names each take's member by its momentum: in the
text after Proposition 2.17, the summary of Identification 3.7, Computation C.5's statement and the text after Theorem 4.20,
the first, third and fourth with the kept reader's axis, `(1, 0, 1)/sqrt 2`; Theorem 4.20 states first order's table at
`kRow`. The results print both names. Computation C.5's title and `CLAUDE.md`'s link 6 call HOP-READ-1's reader the engine's
or the forced reader; its axis was `(1, 0, 1)/sqrt 2`, and Definition 1.11's is `(1, 1, 1)/sqrt 3`. Those words are the
research lead's. With the beat's
speeds in the rule, `kept_read1/BEAT_ROWS.md` gives `3.193701` for `k1 = +pi/4`, `5.155161` for `k1 = -pi/4` and `2.25` or `9` for the
rest row, and no ratio there is `33.361`.

**What the rest row's bit rests on.** Its frame's cosine is `0`, as its beat's is, and the tie to the even side is the record's
convention (`WEAK_READ_NOTE.md`, "The edge", which has it for the beat's cosine). Lines S and CR read the reader's direction
there and do not settle the convention.

## 7. The instrument, the tier and the machine

- **Line T:** KEPT-READ-1's fork, `conformance/unify/kept_read1/kernel/fork.wasm` (sha256 `3b92a917...`), hand-written WebAssembly,
  unchanged: `sxr_blockm` takes the axis as three numbers and `sxr_turn` reads them from the block. No new kernel code. The
  referee is `engine/crates/holon-kernel-ref/examples/kr1ref.rs`, whose `hopseries` takes the axis. The host is
  HOP-READ-1's `hr1.mjs` with the axis as a stage argument, the bar of section 4, the three added blocks and its gates' prints of `F`
  and of `D3` at a staked point taken out, under `conformance/unify/nu_rows_kept1/`.
- **Line S:** one new hand-written WebAssembly fragment, on pages of its own in a fork of that fork: it takes fifteen stored hop
  blocks, `c`, `s`, the axis and a start, applies the hop and then the turn on each branch, and returns the two real numbers of
  `<W_- psi | W_+ psi>`. The hops are the certified `sxr_blockm`'s at `m = 0` with the row's momentum as the base. The Rust referee
  gains the same operations in the same order. Bit for bit means equal 64-bit words.
- **The machine:** one processor core, Node and a Rust build. HOP-READ-1's whole read, four pairs of 171 beats, took 12 s and
  0.02 GB. No graphics card is needed and the GPU lock is not taken. The native tier on the card is not built for this lane and
  this stake claims none. Where a machine has the job scheduler, each stage is one job.
- Built after the freeze, committed before any read. The results record the sha256 of the fork, the host and the referee
  binary for each read.

## 8. Gates, each with its plant

A red gate stops its line, S or T, at whatever momentum or block it is red, and the lines of C with it (section 5); no staked
read of a stopped line is taken. Gates print equality and the largest difference, and no
`F`, `R` or difference of takes at a staked point. A plant fails, and its gate with it, when the gate stays green under it.

**Line T.**
- **G-FORK (EXACT).** `fork.wasm` has KEPT-READ-1's sha256. Plant: `plant_read.wasm`, one operation of `sxr_read` changed.
- **G-REPLAY-H (EXACT).** With the axis `(1, 0, 1)/sqrt 2` the new host gives HOP-READ-1's `D3`, `3f526e7b485532ea`, and `D1`,
  `3f7f8a21bd0f5041`, bit for bit. Plant: `theta_h = pi/120`.
- **G-AXIS (EXACT).** The three axis words stored in the block, read back from the kernel's memory for every staked series, are
  `1 / Math.sqrt(3)` each. Plant: the axis `(1, 0, 1)/sqrt 2`.
- **G-TURN (EXACT).** `sxr_turn` about colour's axis and `sxr_mixb` equal the referee on every word of 32 drawn densities, odd and
  even places, both signs. Plants: the sign turned; the mixture's weights `1` and `0`.
- **G-HOP (within `40 eps = 8.88e-15` a word).** Each frame's five hop blocks multiply to the frame block, on every staked block and
  every `m`. Plants: hops 0 and 1 of frame 0 swapped, on the block `(pi/4, 0)` at `m = 2` (on the blocks `(0, +-pi/4)` the
  hop of axis 0 is the identity and that swap convicts nothing); hops 1 and 2 of frame 0 swapped, on the block `(0, pi/4)` at
  `m = 2`, where the hops of axis 2 act, as they do on no block HOP-READ-1 read.
- **G-SERIES (EXACT).** Two beats of the staked schedule on `m = 2` of the block `(pi/4, 0)` and of the block `(0, pi/4)`,
  kernel against referee, every `F` equal. Plant: each frame's five turns placed at its start.
- **G-PLACE (EXACT).** The places passed to `sxr_turn`, recorded at each call over two beats, are `(6 t + c_h) mod 32`. Plant: the
  plane held for the frame.
- **G-RESET (within `10 n eps = 1.42e-13` a word).** Hops off, plane held: one beat of fifteen turns and the mixture equals one turn
  of `pi/4` and the mixture. Plant: the average taken after every hop.
- **G-MIX (within `10 n eps = 1.42e-13` a word).** The same over two beats with a fresh reader each beat. Plant: the reader kept
  across both.
- **G-MODE-T (within `64 eps = 1.42e-14`).** Each start is an eigenvector of its beat matrix. Plant: the frame's band at `m = 2`.
- **G-ZERO (within `(30 n + 1) eps T = 7.294e-11`).** At `theta_h = 0` each member's `F(t) = 1`. Plant: `theta_h = pi/120` about
  `(1, 0, 1)/sqrt 2`.
- **G-BAR (EXACT, `0` beats refused).** `delta t < F(t)` at every beat of every staked series, so the bar exists. Taken with the read.
  Plant: a zero start, whose `F` is `0`.

**Line S.**
- **G-ROW-FORK (EXACT).** Every function body of `fork.wasm` stands byte for byte in the new fork. Plant: a new fork with
  `plant_read.wasm`'s body.
- **G-ROW-BIT (EXACT).** The fragment equals the referee on both words at 32 drawn sets of hops, axis, `c`, `s` and start. Plant: the
  sign of the `-` branch turned.
- **G-ROW-BEAT (within `405 eps = 8.99e-14` a word).** At each row and image the fifteen hops multiply to the product of Lean's
  closed forms `frame0`, `frame1`, `frame2` (`beat_frames`). Judged momentum by momentum. Plants: the fourth hop dropped (fast
  rows, `0.173`; third rows and images, at least `0.268`); the first hop dropped (rest row and images, `0.707`); frame 0 at all
  three places (third rows and images, `0.250`; it is the beat itself on the fast and rest rows and convicts nothing there).
- **G-ROW-ONE (within `z_R = 6.66e-13`).** With the hops off, on the eigenspinor of `A` at `+1`, `R = 1` at `pi/60` and `R = 1/2` at `pi/180`,
  where the sine is steep. Plant: fourteen turns, `5.48e-3` away at `pi/60`.
- **G-ROW-FIRST (within `6.460e-7 + z_R`).** At `theta = pi/6000`, off the staked angle, `R` equals `R_1` at all five rows, with
  `keptTerm` as the full doubles of `study/forward/words.read/runs/recount.json`, and at the images with the host's own sum of the
  same formula; it prints green or red and nothing else, since `R - R_1` there carries the next order; the bar is `sinh(30 theta) - 30 theta`. This holds the fragment's reader to the reader of
  `CornerRead`: its axis, its order and its sign. The smallest `|R_1|` there is `2.685e-4`. Plant: the reader turned once a frame by
  `5 theta`, `-1.854e-4` at `thirdAgainst`, `4.54e-4` away.
- **G-MODE-S (within `64 eps = 1.42e-14`).** Each row's start is an eigenvector of its beat matrix. Plant: the frame's band at
  `thirdWith`.
- **G-FAST (EXACT, 2 signs of 2).** `R(fastWith) > z_R` and `R(fastAgainst) < -z_R` at `pi/60`, as section 4 derives. Taken with the
  read. Plant: the two starts exchanged for the other band.

**Both.** **G-TABLE (EXACT, 27 and 9 cases; 81 on each of CA, CW, CR and CT; 64 on M; 16 on V).** The host's branch functions on
  every combination of signs (`+`, `-`, within the bar) give section 5's tables, one branch each: S and T; CA, CW, CR and CT on
  every combination at their four momenta or blocks; M on every combination of the four answers of CA and of CT, NOT-READ among
  them, with the two sides of `R(thirdWith)` and of `D1`; V on every pair of the four answers of S and of T, NOT-READ among
  them. Plants: the two members of the third pair exchanged; one momentum's sign turned under a WHOLE row; `D1` within its bar
  under ROW-KILL, which must give ROW-CONTROL.

plants: each plant above names what it changes. Its carrier is the gate's own: on line T the hop blocks at `L = 16` and the
staked members, on line S the row's fifteen hops. The sector the plant acts on is the quantity its gate reads, and its fault is
nonzero in it. Each is pre-checked to fire on this carrier before its gate is judged; one that does not fire is replaced by an
amendment committed alone.

## 9. Beside, deciding nothing

(i) `D3` with the plane held for the frame, and with the shares by hop size, `pi size / 72`. (ii) For each member `F(1)`,
`F(22)`, `F(171)`, and the difference of `-ln F(171)`: a take that levels off shows here. (iii) The size of each `R` beside `R_1`.
(iv) Every difference as 64-bit hex and under both namings. (v) Every weak bit of lines S and C with the beat's sign in the
parity's place (`NuWeakRead.beatEven`), the draft's mapping before its third mend: under it S-RULE and S-AGAINST exchange their
tables, and the on side of CA and CW is `R > z_R`.

## 10. Forecast (counts zero)

**The row at `12 - 6 sqrt 3`: CA WHOLE-OFF, CT ALL-MINUS with `D1 > z1`, ROW-SPLIT.** By first order's sign the row is off at
all four of its images, with `R_1` from `0.027` to `0.078` against a bound of `0.7305`, so first order fixes none of the four.
No first-order statement exists for the takes about colour's axis; the forecast there rests on HOP-READ-1, which is about the
neighbouring axis and read one block of the four.

**The other rows:** CW PARTS and CR PARTS, each on at two images of four by first order's sign, under the same bound.
**`kRow`'s momenta:** S-RULE on the first-order term (`RowRead.weakFrame_table`), T-AGAINST on HOP-READ-1, so V is SPLIT. All
of it counts zero: section 11 was seen. The forecast before the third mend, made with the beat's sign in the parity's place,
was ROW-KILL, the record and the take both naming the third pair's member at `k1 = -pi/4`.

## 11. Seen when this was written

- **The recount** (`study/forward/words.read/runs/recount.txt`, floating point, one program, unreviewed): `keptTerm` `+13.858` and
  `-13.858` on the fast pair, `-0.75` at `k1 = +pi/4`, `+0.129` at `k1 = -pi/4`, `-3` on the rest row; its once-a-frame form `+2.7716`,
  `-2.7716`, `+0.1036`, `-0.0178`, `-1`; the last column of section 0's table, the kept term against the beat's sign, which was
  the mapping of the day. The same signs against the frame's phase give the sixth column. The reader's whole turn at `pi/60`
  beside the eight corners, with first order's sign in 32 cases of 32. Not the whole turn at any row.
- **The kept term at the images** (first order, floating point, by the review and again for the mend). `thirdWith`'s: `-0.7500` at
  `(pi/4, pi/4, 0)` and `(0, pi/4, pi/4)`, `+0.3713` at `(-pi/4, pi/4, 0)`, `+0.1287` at `(0, pi/4, -pi/4)`. `thirdAgainst`'s: `+0.1287` at
  `(pi/4, -pi/4, 0)`, `+0.2500` at `(-pi/4, -pi/4, 0)` and `(0, -pi/4, -pi/4)`, `+0.3713` at `(0, -pi/4, pi/4)`. The rest row's: `-3` at
  `(pi/2, 0, pi/2)`, `+3` at `(pi/2, 0, -pi/2)`, `+1` at `(-pi/2, 0, pi/2)`, `-1` at `(-pi/2, 0, -pi/2)`. At first order the
  images of `thirdWith` and of the rest row disagree, under either parity. The signs at `kRow`'s momenta give THE OTHER
  TABLE under the beat's sign, the mapping of the day, and THE RULE'S TABLE under the frame's phase.
- **The turn of the directions, seen on 29 December before line C was redrawn.** Made by the parent session and shown to the
  research lead, then made again for this mend with `recount.mjs`'s definitions; floating point, unreviewed. First order only: no
  angle of the reader enters. Write `T` for `(k0, k1, k2) -> (k1, k2, k0)`, the step from one frame to the next.
  - (a) `T` carries frame `r` to frame `r + 1` and keeps colour's axis, so the sum over the fifteen cuts is the same sum started five
    hops later. At 20,000 random momenta `keptTerm(T k) = keptTerm(k)` within `2.4e-14` and the beat's cosine within `8.9e-16`. So `R_1`
    takes one value on each orbit of `T`.
  - (b) The third pair's twelve momenta are four orbits. Frame 0's speed along the line is given at each orbit's three momenta, in
    order:

    | orbit | its momenta | `keptTerm` | `R_1` at `pi/60` | frame 0's speed |
    |---|---|---|---|---|
    | O1 | `(pi/4, pi/4, 0)`, `(pi/4, 0, pi/4)`, `(0, pi/4, pi/4)` | `-0.7500` | `-0.1565` | `+0.5774`, `0`, `+0.5774` |
    | O2 | `(pi/4, -pi/4, 0)`, `(-pi/4, 0, pi/4)`, `(0, pi/4, -pi/4)` | `+0.1287` | `+0.0269` | `-0.5774`, `0`, `+0.5774` |
    | O3 | `(-pi/4, pi/4, 0)`, `(pi/4, 0, -pi/4)`, `(0, -pi/4, pi/4)` | `+0.3713` | `+0.0775` | `+0.5774`, `0`, `-0.5774` |
    | O4 | `(-pi/4, -pi/4, 0)`, `(-pi/4, 0, -pi/4)`, `(0, -pi/4, -pi/4)` | `+0.2500` | `+0.0522` | `-0.5774`, `0`, `-0.5774` |

    `thirdWith`'s four momenta `(pi/4, pi/4, 0)`, `(-pi/4, pi/4, 0)`, `(0, pi/4, pi/4)`, `(0, pi/4, -pi/4)` lie in O1, O3, O1, O2, and
    `thirdAgainst`'s four `(pi/4, -pi/4, 0)`, `(-pi/4, -pi/4, 0)`, `(0, -pi/4, pi/4)`, `(0, -pi/4, -pi/4)` in O2, O4, O3, O4. O2 and O3 each
    hold one momentum of each speed.
  - (c) `R_1` at `thirdWith`'s image `(0, pi/4, -pi/4)` equals `R_1` at `thirdAgainst`'s own momentum: both are O2. The two
    tables of line S, S-RULE and S-AGAINST by their names now, each need opposite signs at `thirdWith` and `thirdAgainst` under
    either parity, and the line C drafted first asked that image for `thirdWith`'s sign. So at first order that line gave no
    table at every momentum of a speed, whatever the signs. First order does not bind at the engine's angle: the reader makes a
    quarter turn over the beat, `R` is odd in `theta`, and the reader's fresh start at the beat's start breaks `T` at third
    order (the cubic coefficient of `R` differs between `k` and `T k` at 200 drawn momenta, no row or image among them, at
    `pi/300` and `pi/600`).
  - (d) `R_1` at the twelve momenta. `thirdAgainst`'s speed: `+0.0269`, `+0.0522`, `+0.0775`, `+0.0522`.
    `thirdWith`'s: `-0.1565`, `+0.0775`, `-0.1565`, `+0.0269`. The rest row's: `-0.1814`, `+0.0605`, `+0.1814`, `-0.0605` at
    `(pi/2, 0, pi/2)`, `(-pi/2, 0, pi/2)`, `(pi/2, 0, -pi/2)`, `(-pi/2, 0, -pi/2)`. By first order's sign, with the beat's sign
    as the parity, the mapping of the day, line S's weak bit is on at 4 of the 4 images of `thirdAgainst`, at 2 of 4 of
    `thirdWith`'s and at 2 of 4 of the rest row's. With the frame's phase as the parity it is off at 4 of 4 of
    `thirdAgainst`'s, on at 2 of 4 of `thirdWith`'s (the two at `-0.1565`) and on at 2 of 4 of the rest row's. The bound on
    `|R - R_1|` is `0.7305`, so first order fixes none of the twelve signs. The rest row's opposite pairs belong to those four
    momenta: `keptTerm(k0, 0, -k2) = -keptTerm(k0, 0, k2)` fails at random momenta.
  - (e) The beat's own speeds a frame, by central differences of `arccos` of its cosine. Along the line: `-0.119136` at `thirdWith`'s
    four momenta, `+0.119136` at `thirdAgainst`'s. Along colour's axis: `-0.2206` on O1, `+0.0830` on O2 and O3, `+0.0545` on O4; `-0.1925`
    and `+0.1925` on the rest row's momenta; `+0.5774` and `-0.5774` on the fast pair. At the 30 momenta made here (the five rows, the
    nine images and the turned copies of all) the sign of `keptTerm` is the sign of the beat's speed along colour's axis, in the
    band `e^(-i omega)`. It is no general rule: the two signs differ at 5,775 of 20,000 random momenta.
  - (f) Line C was redrawn, row by row, after (a) to (e) were seen, on 29 December. None of it is a read at the staked point.
  - (g) The turn `T` beyond first order, at random momenta only: no row, no image, and never `pi/60`. Made by the parent session and
    again here with `recount.mjs`'s own `turnOf` and other seeds, after line C was redrawn; it changed nothing in it. Write
    `d = R(T k) - R(k)`. At 2,000 momenta the largest `|d|` is `1.66e-4` at `pi/600` and `2.08e-5` at `pi/1200`, and the ratio of the two
    `d` has median `7.998`, from `7.986` to `8.006` between its 5th and 95th percentiles: `T` is kept at first order and broken at
    third. Nearer the engine's angle, 4,000 momenta on each of two seeds:

    | angle | `R(k)` and `R(T k)` differ in sign, of 4,000 | median of `|d|` | largest `|d|` |
    |---|---|---|---|
    | `pi/90` | 17, 15 | `0.0014`, `0.0015` | `0.0444`, `0.0503` |
    | `pi/75` | 25, 24 | `0.0024`, `0.0025` | `0.0749`, `0.0844` |
    | `pi/50` | 71, 69 | `0.0080`, `0.0083` | `0.2280`, `0.2514` |
    | `pi/45` | 86, 91 | `0.0107`, `0.0112` | `0.3008`, `0.3270` |

    So on either side of `pi/60` a random momentum and its turned copy carry one sign at 97.7 to 99.6 of 100. This fixes no row:
    `|R_1|` on O2 is `0.0269`, under the largest `|d|` at each of the four angles.
- **The frame's phase in the parity's place, seen on 29 December after (a) to (g) and before the third mend.**
  `lean/CIRISHolon/RowRead.lean`, 23 registered theorems, their statements committed before their proofs (`study/forward/rows.read`,
  `goal`), checked with no `sorry` and the three standard axioms; and its recount (`study/forward/rows.read/runs/recount.txt`,
  floating point, one program, unreviewed). First order only: no angle of the reader enters, and no `R` was made.
  - (h) The corners' parity is the frame's phase (`Forced.corner_phase`); the draft's weak bit had the beat's sign in its
    place. Beside every corner the two are one (`frameEven_beside`); in the recount they are one along colour's axis out to a
    step of `0.3075` from every corner and differ in parity at 7,931 of 20,000 drawn momenta. At the third rows the frame's
    cosine is `1/2` and the beat's is `-(1 + 2 sqrt 2)/4`.
  - (i) `keptTerm` at the rows in closed form: `15 sin(3 pi/8)`, `-15 sin(3 pi/8)`, `-3`, `-3/4`, `(9 - 6 sqrt 2)/4`
    (`keptTerm_rows`). Read against the frame's phase it is on at `fastAgainst`, `rest`, `thirdWith` (`weakFrame_table`), the
    rule's table; read against the beat's sign it is on at `thirdAgainst` and off at `thirdWith` (`beat_sign_other_member`). On
    the four moving rows `keptTerm` has the sign of the beat's part along the middle axis, the quantity of
    `NuWeakRead.beat_turn_form`.
  - (j) The beat's cosine at a momentum and at its opposite differ by `2 sin k0 sin k1 sin k2 (1 - cos k0 cos k1 cos k2)^2`
    (`beat_hand`), and the beat's sign differs between the two at 10,310 of 20,000 drawn momenta; the frame's parity is the
    same at both (`frameEven_opposite`).
  - (k) With the frame's phase, by first order's sign: of the twelve momenta that are the third pair's with the directions and
    the signs turned the bit is on at three, O1's; of the rest row's twelve at six; of the fast pair's six at three.
  - (l) **The mapping was changed after first order's signs were seen.** Under the draft's mapping first order's signs gave the
    other table and the forecast ROW-KILL; under this one they give the rule's table at `kRow`'s momenta and WHOLE-OFF on the
    row at `12 - 6 sqrt 3`. (h) shows that both parities extend the corners' rule. (j) is the property by which the frame's
    was preferred. The choice off the corners is the research lead's ruling, given on 29 December (section 12) after first
    order's signs were seen. No staked read was seen under either mapping: none has been made.
  - (m) **The two forms that give the rule's table use two parities**, set down at the second review. `weakRead_table` has
    one frame's part against the beat's sign; `weakFrame_table` has the kept term against the frame's phase. Against the
    frame's phase, one frame's part gives THE OTHER TABLE: on at `fastAgainst`, `rest`, `thirdAgainst`. So under the ruled
    parity the rule's table rests on the kept term, and one frame's part does not stand behind it. The paper says so in the
    text after Theorem 4.20.
  - (n) **The momenta of a row's speed that are no image**, counted at the second review and again for the mend, with no reader
    in the count: on the 32-grid 32 momenta at each of `+1/sqrt 3` and `-1/sqrt 3` along the read, sixteen of each with the
    frame cosine `+1/2` and sixteen with `-1/2` (section 3).
- **`NuWeakRead.weakRead_table`** and the whole table of candidates in `WEAK_READ_NOTE.md`.
- **HOP-READ-1**, axis `(1, 0, 1)/sqrt 2`: third pair `+1.124974e-3` a beat (more from `k1 = -pi/4`), first pair `+7.700092e-3` (more from
  `k1 = -pi/8`); beside, the plane held `+4.474747e-5`, shares by size `+8.311068e-4`; least `F` `0.255979`.
- **KEPT-READ-1**, the same axis: third pair `+1.594597e-4`, first pair `+1.569254e-3`; beside, a fresh reader each frame
  `-9.033519e-5` (more from `k1 = +pi/4`), one frame repeated with the kept reader `+6.481245e-4`.
- **NU-DOSE-1**, one frame repeated, a fresh reader each frame: `k1 = +pi/4` taken more for `lambda` from `0.0056998` to `0.6242268`,
  `k1 = -pi/4` at `ln 2`; `Delta_3 = -1.553700760e-6` at a third of the turn.
- **HAND-CARRIER-1 read 1**, the same axis, a fresh reader after every hop at `0.946455`: third pair `+1.262097e-4` (more from
  `k1 = -pi/4`).
- **NU-PASS-2:** one pass carries the dwell; it selects no member. **`BEAT_ROWS.md`:** the rows' speeds on the beat and the rule
  at them. The measured gap ratio, `33.32 +- 0.90` (NuFIT 6.1), as `conformance/omega/NU_GAPS1_STAKE.md` has it;
  `conformance/ERRATA_2026-12-20.md`, row 1, corrects the paper's Prediction 5.15.
- **Made for this draft:** the arithmetic of sections 4 and 6 (the bound, `R_1`, the bars, the ratios). No `R` at a row at `pi/60`, no `F`
  and no take about colour's axis was computed. The review read `R` at `pi/6000` at the rows and their images, HOP-READ-1's replay, and
  a drawn axis at `pi/17`, and nothing at the staked point. No sealed record was opened.

## 12. Lessons, and what the freeze still needs

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH, M-SPINE-UNREAD,
M-REGIME, M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-BAR-FROM-THE-READ, M-BOUND-HYPOTHESIS-UNMET,
M-SCREEN-SCOPE-UNSTATED, M-PARITY-PROTECT, M-DEVICE-CLASS, M-LOOP-BLIND

- M-SPINE-UNREAD: section 0, and the weak bit's parity is the spine's (`Forced.corner_phase`). M-LONE-READ-FOR-A-JOINT,
  M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED: section 2.
- M-REGIME: every number of this stake is at `pi/60` a hop, one reader a beat, read and traced at the beat's end; T at `L = 16`,
  171 beats, placement (F).
- M-VOLUME-SCALE: one box, `L = 16`; nothing is carried to another. M-HOMOG: T's read is one plane of sites, S's every site.
- M-CONTROL-CANNOT-FAIL: the first pair fails at `D1 <= z1`; T-NEITHER then fires on line T and, with CA whole, ROW-CONTROL
  on line M; G-FAST fails on one sign.
- M-PLANT-OBS, M-PLANT-SECTOR: section 8's closing paragraph. M-SCREEN-SCOPE-UNSTATED: section 1's scope paragraph, and
  section 3's "What the images leave" for the momenta not read.
- M-BAR-FROM-THE-READ: `z_R` and `delta` come from operation counts; `z3`, `z1` take `F(t)` from the series and no difference.
- M-BOUND-HYPOTHESIS-UNMET: section 4's bound needs `A^2 = 1` and equal turns, which the carrier constructs (`HandNineReader.colour_sq`); the hypothesis of `rule_line_middle` is not met (section 1); the
  hypotheses of `kept_fifteen` are met by G-ROW-ONE's still spinor, and on a travelling row the record is what S reads.
- M-PARITY-PROTECT: the frame's parity enters from Lean (`RowRead.frameEven_rows`) and no read decides it.
- M-LOOP-BLIND: the word names `NuLoop.lean`'s theorem about one frame; no loop is read.
- M-PROVENANCE-OVERREACH: digests are recorded for the files hashed and nothing is claimed of others. M-DEVICE-CLASS: one
  device class, the processor.

**What is ruled, and what the freeze still needs, the research lead's:** (1) Ruled on 29 December: the weak bit's parity is
the frame's phase, as the third mend has it. The mapping was changed after first order's signs were seen (section 11, (l)),
and the ruling was made with that stated. Under it one frame's part gives the other table (section 11, (m)). (2) Ruled on
29 December: section 6's row-by-row rule stands. ROW-KILL, the reader's record and the plane's take together, is this
stake's form of Identification 3.7's kill line; under ROW-SPLIT it is not reached and which of the two the rule's pass uses
is owed. The second review's mend added three things to what was ruled, and each is the research lead's to keep or strike at
the freeze: the paper's own words for the kill line are met by AGAINST-TABLE at the five momenta, whatever M is (section 6);
ROW-KILL, ROW-TABLE, ROW-OFF and ROW-SPLIT need the take's control, `D1 > z1`, and ROW-CONTROL fires without it (section 5);
a WHOLE branch of line C speaks of a row's four images and not of every momentum of its speed (section 3). (3) Reviewed
twice, each time by one fresh agent; the second review, on the research lead's word of 29 December, is
`conformance/unify/nu_rows_kept1/REVIEW.md`, its fixes applied in one pass and unreviewed. Whether `PROCESS.md` section 4's
three reviews and independent read of the mend are asked as well, with step 5's blind second instrument, is the research
lead's. (4) The audit. (5) The freeze commit.

## 13. Prior art

As HOP-READ-1 and `CornerRead.lean`. The kept reader as an ancilla and the even mixture of two unitaries it leaves: Nielsen and
Chuang, chapter 8, and Stinespring; the overlap `<W_- psi | W_+ psi>` read on an ancilla's `sigma_y` is the Hadamard test's, and the
Ramsey interferometer's. Convergent findings. `PRIOR_ART.md` is read for them before a page calls anything here new.

```prereview
[
 {"kind": "stake", "id": "T3", "quantity": "D3 over its bar z3, with D1 > z1",
  "margin": 1, "margin_reason": "the bar is the derived rounding of the two slopes",
  "regions": [{"name": "T-AGAINST", "lo": 1}, {"name": "T-RULE", "hi": -1}],
  "separates": [["against", "rule"]],
  "table": [
   {"hypothesis": "against", "label": "HOP-READ-1's size over its own bar, axis (1,0,1)", "reads": 3.895e8, "expect": "T-AGAINST"},
   {"hypothesis": "rule", "label": "KEPT-READ-1's fresh-reader size over its own bar, axis (1,0,1)", "reads": -1.225e8, "expect": "T-RULE"}]},
 {"kind": "plant", "id": "G-TABLE swap on T", "stake": "T3", "lands": -3.895e8, "must": "T-RULE"},
 {"kind": "stake", "id": "S3", "quantity": "R(thirdWith) over z_R, with R(thirdAgainst) opposite and R(rest) negative",
  "margin": 1, "margin_reason": "z_R is the derived rounding of R",
  "regions": [{"name": "S-AGAINST", "lo": 1}, {"name": "S-RULE", "hi": -1}],
  "separates": [["rule", "against"]],
  "table": [
   {"hypothesis": "rule", "label": "first order of keptTerm at pi/60", "reads": -2.35e11, "expect": "S-RULE"},
   {"hypothesis": "against", "label": "first order of the once-a-frame term at pi/12", "reads": 1.62e11, "expect": "S-AGAINST"}]},
 {"kind": "plant", "id": "G-TABLE swap on S", "stake": "S3", "lands": 2.35e11, "must": "S-AGAINST"},
 {"kind": "stake", "id": "CA", "quantity": "sum over the row's four images: +1 on, -1 off, 0 within z_R",
  "margin": 0.5, "margin_reason": "the sum of four terms of size 1 or 0 is a whole number",
  "regions": [{"name": "WHOLE-ON", "lo": 3.5}, {"name": "PARTS", "lo": -3.5, "hi": 3.5}, {"name": "WHOLE-OFF", "hi": -3.5}],
  "separates": [["up", "down"], ["up", "parts"], ["down", "parts"]],
  "table": [
   {"hypothesis": "up", "label": "on at all four", "reads": 4, "expect": "WHOLE-ON"},
   {"hypothesis": "down", "label": "first order at thirdAgainst's images: off at all four", "reads": -4, "expect": "WHOLE-OFF"},
   {"hypothesis": "parts", "label": "two on, two off", "reads": 0, "expect": "PARTS"}]},
 {"kind": "plant", "id": "G-TABLE on CA, one sign turned", "stake": "CA", "lands": 2, "must": "PARTS"},
 {"kind": "stake", "id": "CW", "quantity": "sum over the row's four images: +1 on, -1 off, 0 within z_R",
  "margin": 0.5, "margin_reason": "the sum of four terms of size 1 or 0 is a whole number",
  "regions": [{"name": "WHOLE-ON", "lo": 3.5}, {"name": "PARTS", "lo": -3.5, "hi": 3.5}, {"name": "WHOLE-OFF", "hi": -3.5}],
  "separates": [["up", "down"], ["up", "parts"], ["down", "parts"]],
  "table": [
   {"hypothesis": "up", "label": "on at all four", "reads": 4, "expect": "WHOLE-ON"},
   {"hypothesis": "down", "label": "off at all four", "reads": -4, "expect": "WHOLE-OFF"},
   {"hypothesis": "parts", "label": "first order: two on, two off", "reads": 0, "expect": "PARTS"}]},
 {"kind": "plant", "id": "G-TABLE on CW, one sign turned", "stake": "CW", "lands": 2, "must": "PARTS"},
 {"kind": "stake", "id": "CR", "quantity": "sum over the row's four images: +1 on, -1 off, 0 within z_R",
  "margin": 0.5, "margin_reason": "the sum of four terms of size 1 or 0 is a whole number",
  "regions": [{"name": "WHOLE-ON", "lo": 3.5}, {"name": "PARTS", "lo": -3.5, "hi": 3.5}, {"name": "WHOLE-OFF", "hi": -3.5}],
  "separates": [["up", "down"], ["up", "parts"], ["down", "parts"]],
  "table": [
   {"hypothesis": "up", "label": "on at all four", "reads": 4, "expect": "WHOLE-ON"},
   {"hypothesis": "down", "label": "off at all four", "reads": -4, "expect": "WHOLE-OFF"},
   {"hypothesis": "parts", "label": "first order: two on, two off", "reads": 0, "expect": "PARTS"}]},
 {"kind": "plant", "id": "G-TABLE on CR, one sign turned", "stake": "CR", "lands": 2, "must": "PARTS"},
 {"kind": "stake", "id": "CT", "quantity": "sum over the four third blocks: +1 for D3 > z3, -1 for D3 < -z3, 0 within the bar",
  "margin": 0.5, "margin_reason": "the sum of four terms of size 1 or 0 is a whole number",
  "regions": [{"name": "ALL-MINUS", "lo": 3.5}, {"name": "MIXED", "lo": -3.5, "hi": 3.5}, {"name": "ALL-PLUS", "hi": -3.5}],
  "separates": [["up", "down"], ["up", "parts"], ["down", "parts"]],
  "table": [
   {"hypothesis": "up", "label": "HOP-READ-1's side on all four", "reads": 4, "expect": "ALL-MINUS"},
   {"hypothesis": "down", "label": "the other side on all four", "reads": -4, "expect": "ALL-PLUS"},
   {"hypothesis": "parts", "label": "two blocks each way", "reads": 0, "expect": "MIXED"}]},
 {"kind": "plant", "id": "G-TABLE on CT, one sign turned", "stake": "CT", "lands": 2, "must": "MIXED"},
 {"kind": "branches",
  "outcomes": {"CA": ["NOT-READ", "WHOLE-ON", "WHOLE-OFF", "PARTS"], "CT": ["NOT-READ", "ALL-MINUS", "ALL-PLUS", "MIXED"],
               "thirdWith": ["on", "not on"], "D1": ["over z1", "not over z1"]},
  "branches": [
   {"id": "M NOT-READ (CA)", "when": {"CA": ["NOT-READ"]}},
   {"id": "M NOT-READ (CT)", "when": {"CA": ["WHOLE-ON", "WHOLE-OFF", "PARTS"], "CT": ["NOT-READ"]}},
   {"id": "ROW-PARTS", "when": {"CA": ["PARTS"], "CT": ["ALL-MINUS", "ALL-PLUS", "MIXED"]}},
   {"id": "ROW-CONTROL", "when": {"CA": ["WHOLE-ON", "WHOLE-OFF"], "CT": ["ALL-MINUS", "ALL-PLUS", "MIXED"], "D1": ["not over z1"]}},
   {"id": "ROW-KILL", "when": {"CA": ["WHOLE-ON"], "CT": ["ALL-MINUS"], "D1": ["over z1"]}},
   {"id": "ROW-TABLE", "when": {"CA": ["WHOLE-OFF"], "CT": ["ALL-PLUS"], "thirdWith": ["on"], "D1": ["over z1"]}},
   {"id": "ROW-OFF", "when": {"CA": ["WHOLE-OFF"], "CT": ["ALL-PLUS"], "thirdWith": ["not on"], "D1": ["over z1"]}},
   {"id": "ROW-SPLIT (on)", "when": {"CA": ["WHOLE-ON"], "CT": ["ALL-PLUS", "MIXED"], "D1": ["over z1"]}},
   {"id": "ROW-SPLIT (off)", "when": {"CA": ["WHOLE-OFF"], "CT": ["ALL-MINUS", "MIXED"], "D1": ["over z1"]}}]},
 {"kind": "branches",
  "outcomes": {"S": ["NOT-READ", "S-RULE", "S-AGAINST", "S-OTHER"], "T": ["NOT-READ", "T-RULE", "T-AGAINST", "T-NEITHER"]},
  "branches": [
   {"id": "NOT-READ (S)", "when": {"S": ["NOT-READ"]}},
   {"id": "NOT-READ (T)", "when": {"S": ["S-RULE", "S-AGAINST", "S-OTHER"], "T": ["NOT-READ"]}},
   {"id": "RULE-TABLE", "when": {"S": ["S-RULE"], "T": ["T-RULE"]}},
   {"id": "AGAINST-TABLE", "when": {"S": ["S-AGAINST"], "T": ["T-AGAINST"]}},
   {"id": "SPLIT (1)", "when": {"S": ["S-RULE"], "T": ["T-AGAINST"]}},
   {"id": "SPLIT (2)", "when": {"S": ["S-AGAINST"], "T": ["T-RULE"]}},
   {"id": "NEITHER-TABLE (S)", "when": {"S": ["S-OTHER"], "T": ["T-RULE", "T-AGAINST", "T-NEITHER"]}},
   {"id": "NEITHER-TABLE (T)", "when": {"S": ["S-RULE", "S-AGAINST"], "T": ["T-NEITHER"]}}]},
 {"kind": "numbers", "cited": [
  {"value": "3f526e7b485532ea", "source": "conformance/unify/HOP_READ1_RESULTS.md"},
  {"value": "3f7f8a21bd0f5041", "source": "conformance/unify/hop_read1/logs/hread_1.txt"},
  {"value": "+1.124974e-3", "source": "conformance/unify/HOP_READ1_RESULTS.md"},
  {"value": "+1.594597e-4", "source": "conformance/unify/KEPT_READ1_RESULTS.md"},
  {"value": "-9.033519e-5", "source": "conformance/unify/KEPT_READ1_RESULTS.md"},
  {"value": "5.155161", "source": "conformance/unify/kept_read1/BEAT_ROWS.md"}]}
]
```
