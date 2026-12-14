# SPEC_LINE (draft f7cca1a1): the one adversarial review before freeze

**Verdict: redo** sections 3 and 4 (the gates and the scene), then freeze. Sections 1 and 2's physics core is right:
on an empty mirror, `E_a` gives the lane-traced state `c^2 rho + s^2 sigma_a rho sigma_a`, and its flavour vector over
both lanes is `Read.read` with keep `e = cos 2 theta` exactly. The draft's gates and scene fail where they leave that
case. On a correct kernel, G-LN2, G-LN3 (start 3) and G-LN6 come out red. G-LN4's bar is red on a correct kernel. The
scene's start leaves the across bar at zero. At the scene's beat-end reads the across bar rises. The card is not
FRAME.md's and fails the word list.

Counts: B 8, M 7, S 8, N 4.

The numerical checks were run in a throwaway JS model of COPIES' lines with `E_a` added: section 3's sub-steps, the
mirror's `F_(2 - r)^dagger`, the beat-end reads, and the sums of section 2. The scripts are in the scratchpad
(`/tmp/claude-1000/s/251638134553/scratchpad/line.mjs`, `t1.mjs` to `t6.mjs`). Every strength used is off the staked
`u = 0.5`: `0.2`, `0.25`, `0.3`, `0.37`, `0.7`, `1.0`, `1.7`, and a uniform scan of `[-1.5, 1.5]` with `0.5 +- 1e-3`
excluded. The keep at `u = 0.5`, quoted below, is the draft's own closed form evaluated, not a run.

---

## Section 1 checked (the physics)

- **Empty mirror.** `T' = cT`, `M' = -i s sigma_a T`. The lane-traced state is `TT^dagger + MM^dagger = c^2 rho + s^2
  sigma_a rho sigma_a`. Since `sigma_a sigma_b sigma_a = -sigma_b` for `b != a`, `B_a` is kept and `B_b` becomes
  `(c^2 - s^2) B_b = cos(2 theta) B_b`. That is `read_mixture` with `n = e_a`, and it is exact. Run at `u = 0.3`, frame 2,
  start 1, axis `x`: `Bz` goes from `0.30469` to `0.12004`, and `e = 0.39399`. Confirmed.
- **Bilinears.** `Bx = 2 Re(u* d)`, `By = 2 Im(u* d)`, `Bz = |u|^2 - |d|^2` are right for the standard Paulis.
  COPIES' hops match that convention:
  - axis 1 moves `u + d`, the `+1` state of `sigma_x`, along `+n`;
  - axis 2 moves `p = u - i d`, the projection on `(1, i)`, the `+1` state of `sigma_y`, along `+n`;
  - axis 3 moves `u` along `+n` and `d` along `-n`.

  The kernel's sign of `i` (`T' = cT - i s M`, written as `T_re' = c T_re + s M_im`) matches the draft's.
- **Non-empty mirror (the case the draft does not work out).** For `b != a`,
  `E^dagger (sigma_b (x) 1) E = sigma_b (cos 2theta - i sin 2theta X)`, with `X = sigma_a (x) tau_x`. So:

      B_b' = cos(2 theta) B_b + sin(2 theta) eps_{b a c} C_c,     C_c = 2 Re sum_x T(x)^dagger sigma_c M(x),
      B_a' = B_a exactly (sigma_a (x) 1 commutes with X).

  Run at `u = 0.3`, start 3, frame 0, axis `x`: `By` goes from `0` to `-1.8382`. The formula gives
  `sin(1.1659) x (-1) x 2 = -1.838`. Along is kept on every mirror. Across is `read_mixture` only when every `C_c`
  across the axis is zero. The mirror lane travels by `P^dagger` while the thing travels by `P`, so at every beat-end
  read after the first, `C != 0`.

---

## B (blocking)

**B1. G-LN2 cannot pass: the new OUT slots collide with COPIES' pins.**
Quote: "one more call to the consolidator: per copy `v` ... `B_v`, in OUT slots `44 + 3 v + k`" and "G-LN2 ... COPIES'
48 pinned scripts replayed on this tier: every byte equal to COPIES' pins."
- SPEC_COPIES section 6 says "Slots 44 to 63 are `0.0`".
- G-C1 pins OUT `[0, 512)`, and `cp_digest` hashes OUT `[0, 512)`.
- On LINE the consolidator writes `B_v` on every call. From `cp_init(1)`, slots 46, 49 and 52 hold `Bz = 1.0` (run:
  `B = (0, 0, 1)` at frame 0, start 1).
- So OUT and `cp_digest` differ from the pins after the first call of every COPIES script.

Fix: choose one and state it.
- (a) G-LN2 compares every pinned byte except OUT slots 44 to 52, and compares `cp_digest` against a digest recomputed
  from the pinned bytes with those 72 bytes taken from LINE's own OUT.
- (b) The `B` sums are written only by `ln_now`, and by a consolidator run after any line read has been applied
  (a header flag). Then a COPIES script leaves slots 44 to 63 at `0.0`.

(b) keeps G-LN2 a pure byte replay.

**B2. Where the axis and the read's kind live is not specified, and G-LN2 constrains it.**
Quote: "the memory, the walk, the consolidator, the marks and every COPIES export unchanged; one more export,
`ln_set_line` ... which sets a pending line read".
- A pending line read needs a stored axis and a flag that says line or plain.
- `cp_back` must undo a beat-end line read from the log, and COPIES' LOG entry is `cls`, 4 zero bytes, `cc`, `ss`.
- G-LN2 pins the header's 64 bytes and LOG `[0, 72)`.
- The draft does not say:
  - which byte holds the axis;
  - how "no line" is coded;
  - whether `cp_set_read` after `ln_set_line` replaces it, or the reverse;
  - whether the beat end applies one pending read or two;
  - whether `cp_back` applies `E_a(cc, -ss)` from the log.

Fix:
- Code the read's kind and axis as `lax`: `0` is the plain COPIES read, `1, 2, 3` is `sigma_x, sigma_y, sigma_z`.
- Store `lax` in header offset 28 and in the 4 zero bytes of each LOG entry (offset `0x84 + 24 b`). Every COPIES
  script then writes zero there.
- One pending read: `cp_set_read` sets `lax <- 0`, and `ln_set_line` sets `lax <- a + 1`.
- `cp_back` applies the logged kind with `-ss`.
- Add a gate clause: the scene's stream with a line read, then `cp_back(9)`, returns within the back bar. This is the
  COPIES G-C4 "back" clause, run with `lax != 0`.

**B3. The real-lane formulas for `E_a` are referred to a section that does not exist.**
Quote: "each written component by component in section 3 of the frozen contract with operation order fixed".
This draft is the contract, and its section 3 is the gates. Bits cannot be compared against an unwritten order.
Worked out, with `R_u`, `I_u`, `R_d`, `I_d` the vectors of `u_re`, `u_im`, `d_re`, `d_im` (thing in lane 0, mirror in
lane 1), `swap` COPIES' `8..15, 0..7` shuffle, both outputs from the OLD values, each product first, then one sum:

| axis | `R_u'` | `I_u'` | `R_d'` | `I_d'` |
|---|---|---|---|---|
| `x` (`a = 0`) | `(c*R_u) + (s*swap(I_d))` | `(c*I_u) - (s*swap(R_d))` | `(c*R_d) + (s*swap(I_u))` | `(c*I_d) - (s*swap(R_u))` |
| `y` (`a = 1`) | `(c*R_u) - (s*swap(R_d))` | `(c*I_u) - (s*swap(I_d))` | `(c*R_d) + (s*swap(R_u))` | `(c*I_d) + (s*swap(I_u))` |
| `z` (`a = 2`) | `(c*R_u) + (s*swap(I_u))` | `(c*I_u) - (s*swap(R_u))` | `(c*R_d) - (s*swap(I_d))` | `(c*I_d) + (s*swap(R_d))` |
| plain (COPIES) | `(c*R_u) + (s*swap(I_u))` | `(c*I_u) - (s*swap(R_u))` | `(c*R_d) + (s*swap(I_d))` | `(c*I_d) - (s*swap(R_d))` |

Checks:
- **Unitarity.** Each row is `c 1 - i s X` with `X` Hermitian and `X^2 = 1`. The roundtrip `E(-s) E(s)` returned
  every value to within `5.6e-17` in the runs (u = 0.3, 0.7, 1.0, 1.7).
- **Recovering COPIES.** The `sigma_a = 1` row is COPIES' section 4 in every operand, so it is the same bits,
  signed zeros included. No axis `a` in 0 to 2 equals it: `z` differs from COPIES in the sign of the `d` rows.
  The draft's sentence "With `sigma_a = 1` the step is COPIES' `E` exactly" therefore holds only for the plain read
  (B2's `lax = 0`), which is where G-LN2 needs it.
- **Instructions.** The `y` rows pair `R` with `R` and `I` with `I`. Every negative sign is written as `f64x2.sub`;
  `f64x2.neg` is outside G-C0's census. `x - y` and `x + (-y)` are bit-equal in IEEE 754, so the table fixes the bits.

Fix: put this table in section 1 as binding.

**B4. G-LN3 is red on a correct kernel with start 3.**
Quote: "at frames 0 to 9 of the unread stream (starts 1 and 3) ... The law holds exactly when the partner's lane starts
empty".
- `cp_init(3)` seeds the mirror (`u_re = 1` on lane 1).
- Run at `u = 0.3`, frame 0, axis `x`: `By` goes from `0` to `-1.8382`, where the law says `0`. Axis `y` gives
  `Bx = +1.8382`. At frame 2, axis `x` gives `By = -0.1436`, and at frame 4 `-0.0625`.
- The draft states the empty-mirror condition and then stakes a non-empty start.

Fix: start 1 only, or a new start with an empty mirror (B6).

**B5. G-LN6 cannot be run, and on a correct kernel its law is not what it states.**
Quote: "The gate takes the second read from a fresh mirror, as the scene does between beats."
- No export empties a mirror. `cp_init` zeroes everything.
- The scene never empties a mirror. SPEC_COPIES section 7: "Copy 0's mirror part stays drawn after the read moves on,
  because the mirror lane still holds it."
- Two `ln_now` on one axis with no reset compose as `E_a(theta1 + theta2)`, since `X^2 = 1`. That is the analogue of
  `mix_add`. The across part is multiplied by `cos 2(theta1 + theta2)`, not `e1 e2`. Runs:

| `u1` | `u2` | across factor | `e1 e2` | `cos 2(theta1 + theta2)` |
|---|---|---|---|---|
| 0.3 | 0.2 | -0.375201 | 0.277425 | -0.375201 |
| 0.25 | 0.25 | -0.379294 | 0.310353 | -0.379294 |
| 0.7 | 0.3 | -0.892861 | -0.301673 | -0.892861 |

- The sentence "as the scene does between beats" is untrue.

Fix: choose one.
- (a) Restate G-LN6 as the coherent composition the kernel runs: two `ln_now` about one axis equal one `ln_now` of the
  summed angle. This is `MirrorCarrier.mix_add` carried to `E_a`, a one-line Lean lemma owed with it. The bar is the
  roundtrip bar of M3.
- (b) Add an export `ln_let_go(c)` and a Lean statement for it. It would be `Meeting.letGo` on the lane partner. A pure
  state on two lanes cannot let go of the lane coherence and keep `NT + NM`, so (b) needs its own design and its own
  plant.

`read_read`, the product of keeps, holds only for (b).

**B6. The scene's start leaves the across bar at zero forever.**
Quote: "the thing starts with a flavour vector across `z` as well as along it, `cp_init` start 3 or a start this
contract adds ... The scene says which in the frozen contract."
- Start 1 and start 3 seed only `u_re`.
- Runs, unread, frames 0 to 9: `Bx = By = 0` in every frame for both starts. For start 1, `Bz = 1, 0.25, 0.305, 0.035,
  0.276, -0.051, 0.328, 0.284, -0.045, 0.361`.
- A `z` read keeps the across part at zero, so start 3 does not give "both bars stand at the start".
- "The scene says which in the frozen contract" defers a binding choice past the freeze.

Fix: add `cp_init` start 4 (or an `ln_init`). It seeds the thing at the centre with an empty mirror and all three `B`
components nonzero, in exact dyadic values: `u_re = 0.75`, `u_im = 0`, `d_re = 0.5`, `d_im = 0.25`. That gives
`B = (0.75, 0.375, 0.25)` and count `0.875`, all exact. Scale the bars of M2 by that count. Write the start's bits into
the contract. The same start
gives G-LN3 a nonzero `By` and lets it convict P-LN2. With start 1, `By` is zero at every staked point, so P-LN2 is
invisible to G-LN3.

**B7. On the scene's stream the across bar rises at a read, and the along bar does not stay put.**
Quote: "'along the line', `B_z`, kept; 'across', `sqrt(Bx^2 + By^2)`, fading at each read". The card says: "What lies
along that line is kept whole. What lies across it fades a little."
- The scene reads at both beat ends. Every read after the first meets a mirror that holds part of the thing and has
  travelled by `P^dagger`.
- Run, start `u_re = d_re = 1/sqrt 2` (`B = (1, 0, 0)`), axis `z`, reads at both ends of every beat:

| `u` | read | across before | across after |
|---|---|---|---|
| 0.3 | closing read, beat 1 | 0.057 | 0.321 (rises 5.6 times) |
| 0.3 | opening read, beat 3 | 0.0096 | 0.171 |
| 0.7 | closing read, beat 1 | 0.111 | 0.231 |
| 0.7 | opening read, beat 2 | 0.231 | 0.243 |
| 0.7 | closing read, beat 2 | 0.091 | 0.210 |

- Travel alone moves both bars. From start 1, `Bz` goes from `1` to `0.25` in one frame and is negative at frames 5
  and 8. So "along, kept" is false across frames: the walk rotates the site-summed spin.

Fix: the bars carry the law only on a read with an empty mirror. Choose a design the gates check.
- (a) Each copy is read once, its opening read on an empty mirror. The bars are drawn from that read's before and after
  values: `ln_now`, or the opening read with the before values latched into OUT.
- (b) The bars show `B` only at reads and say what the second read is, which is the Meeting step's other half.

Either way, add a gate on the scene's exact stream asserting what the bars draw.

**B8. The card is not FRAME.md's, it fails the word list, and the counts are wrong.**
Quote: "The part that fades shows in white." and "These are 8, 6, 8, 6 and 7 words, 35 in all, a 11.75 s hold."
- FRAME.md line 38 reads "The part that **turns** shows in white." The test
  `the_end_sentence_is_framemds_last_and_the_end_labels_are_the_three_controls` checks scene 3's sentences against
  FRAME.md, so this one is red.
- "fades" fails rule 3 of `every_visitor_string_reads_at_middle_school`:
  - neither "fade" nor "fad" is in `dale_chall_easy_words.txt`;
  - the stems rule gives only `fade`, `fad`, `fades` + e;
  - `fade` is not in SUPPLEMENT.

  Two of the five sentences use it.
- "What lies across it fades a little." has 7 words, not 6. The total is `8 + 6 + 8 + 7 + 7 = 36`, and the hold is
  `3 + 0.25 x 36 = 12.0 s` by `reading_hold`.
- The shortest sentence's share is `(6 + 4) / (36 + 20) x 12.0 = 2.14 s`, above 1.5 s.

Fix:
- Take FRAME.md's "The part that turns shows in white."
- Add `("fade", "FRAME.md scene 3: 'What lies across it fades a little'")` to SUPPLEMENT.
- State 36 words and 12.0 s.
- Update scene 3's fine print. Its first item names tier COPIES and `E = cos(theta) - i sin(theta) tau_x`.

---

## M (major)

**M1. Meeting.lean is a different object, and `meet_whole` is not "thing plus mirror".**
Quote: "The whole, thing plus mirror, is kept through each step (`meet_whole`)". Also "The step under it ... is
`Meeting.lean`'s."
- `Meeting.meet` is `exp(-i chi z z)` on two two-level things, written on the fifteen expectation values.
- `whole` is the sum of those fifteen squares, a purity measure. It is not a count.
- The tier's kept quantity is `NT + NM`, the trace, and it is kept by unitarity.
- `E_a = exp(-i theta sigma_a (x) tau_x)` is `meet` only under a stated map:
  - the thing's line is `sigma_a`;
  - the partner is the lane qubit, with partner "z" taken as `tau_x`;
  - `c_meet = cos 2 theta`;
  - the site is a third party, traced.

  The contract states none of these.

Fix:
- Cite `meet_whole` nowhere for `NT + NM`. The count clause is `Antiparticle.readUnitary_unitary`'s form, or a Lean
  lemma that `E_a` is unitary.
- State the map to `Meeting.meet`, or drop Meeting from G-LN4 and cite the inverse `E_a(-theta) E_a(theta) = 1`, the
  `mix_add` analogue.

`meet_across_thing` with `pz = <tau_x> = 0` is the empty-mirror case. That is the citation that fits G-LN3.

**M2. The bars `B_al`, `B_ac`, `B_n` and G-LN6's "the bound" are not given.**
Quote: "The bounds are derived in the frozen contract from the step's rounding". A freeze with no number lets any
tolerance be chosen after the read. Derivation in COPIES' G-C4 manner, `u_r = 2^-53`:
- `cc^2 + ss^2 = 1 + eps` with `abs(eps) <= 8 u_r`.
- Each new real of `E_a` carries 3 roundings. The per-site bilinear carries 3 more (two products and a sum), plus 1
  for the factor-2 scaling, which is exact unless the result is subnormal.
- The site sum over at most `2 x 6,859` lit terms per lane costs `13,718 u_r`, relative to `sum |term| <= n_c`.

Per component: `|Delta B| <= (13,718 + 8 + 12) u_r x n_c = 1.53e-12 n_c`. Set `B_al = B_ac = 2e-12` for `n_c = 1`,
the same bar as G-C4. For the predicted across, the gate forms `e` once, in f64 (as `(cc*cc) - (ss*ss)` from the
header, or the draft's Cayley form). Their difference is under `10 u_r` and sits inside the bar. `B_n`:
`abs(n' - n) <= 14 u_r + 13,718 u_r`, so `2e-12`. Write the numbers in.

**M3. G-LN4's `2.2e-16` per value is underived and red on a correct kernel.**
Quote: "returns every lane of copy `c` to its start within `2.2e-16` per value".
- One site with `T = M = (1, 0, 0, 0)` (start 3, frame 0), `E_z(u)` then `E_z(-u)`, `u` uniform in `[-1.5, 1.5]`:
  141,434 of 1,600,000 values miss by more than `2.2e-16`, and the worst is `4.44e-16` (`u = -1.2033`).
- With random values `|v| <= 0.5`: 1,181 misses, worst `2.78e-16`.

Derived: two steps of 3 roundings each, plus `|cc^2 + ss^2 - 1| <= 8 u_r`, on a site whose largest value is `m`,
give `<= (8 + 2 x 3 x 2) u_r x m = 20 u_r m = 2.2e-15 m`. With `m <= 1`, set the bar at `2.5e-15`. Also state the
starts, frames, axes and `u` the gate runs.

**M4. At the staked strength the keep is negative, and "fades a little" is untrue there.**
Quote: "What lies across it fades a little", with the scene at `u = 0.5`.
- `e = ((1 - q)^2 - 4q) / (1 + q)^2` is below zero for every `u > sqrt 2 - 1 = 0.4142`.
- From the draft's own closed form at `u = 0.5`: `e = -0.28`. The across part reverses and keeps 28 % of its length:
  it loses 72 %, and `s^2 = 0.64` of the thing turns.
- At G-LN3's `u = 1.0`, `e = -1` exactly. The across part is reversed at full length and does not fade at all.
- `Read.read`'s class is stated for `0 <= e <= 1`, the hypothesis of `read_contracts` and `read_never_undone`.
  `read_mixture` holds for every `theta`, but the page's word "fades" does not.

Fix: pick the scene's `u` with `0 < e`, so `u < 0.4142`, and with `e` near one for "a little". At `u = 0.25`,
`e = 0.557`. Or draw `|across|` and state the reversal in the fine print. G-LN3 keeps `u = 1.0` as an algebraic case,
with "fades" not claimed there.

**M5. Plants that do not do what is stated.**
- *P-LN3.* "the across part keeps `cos^2 theta` of its length". With `sigma_a = 1`, `B` summed over both lanes is
  unchanged: factor 1, since `c^2 rho + s^2 rho = rho`. Run at `u = 0.3`: `Bz` is `0.30469` before and `0.30469` after.
  The plant is still convicted (1 against `e`), but the stated number is wrong; `cos^2 theta` is the thing's lane
  alone. Fix: "the across part is kept whole (factor 1) where `e` is required".
- *P-LN1.* "one byte of a pinned record" corrupts the pin file, not the kernel. It tests the pin compare, not G-LN1's
  power over a faulty kernel. Fix: add P-LN1b, a kernel fault, for example the `y` row's `R_d'` written with `-` in
  place of `+`. With B6's start, G-LN1 is red at the first `ln_now` with `a = 1`, and G-LN3 too.
- *P-LN2 and P-LN2b.* P-LN2 names no gate. With start 1, `By = 0` at every staked point, so the plant is invisible to
  G-LN3. P-LN2b, "applied with `ln_set_line` pending when it should not be", is not a definite fault: COPIES' scripts
  never call `ln_set_line`. Fix: P-LN2 is convicted by G-LN1 and by G-LN3 with B6's start. P-LN2b is "`cp_set_read`
  stores `lax <- 3` (`sigma_z`) in place of `0`". G-LN2 is red at the first read on any script whose read copy holds a
  nonzero `d`: the `d` rows' sign differs, from frame 1 on.
- *P-LN6.* It plants the checker (`e` as `c^2` "in the referee's bound check"), not the kernel. A plant shows that the
  gate convicts a faulty instrument. Fix: after B5, plant the kernel. Under (a), `ln_now` stores `ss <- ss * 1.5`, so
  the summed-angle law fails.

**M6. `ln_now` is underspecified where bits depend on it.**
Quote: "applies the line read at once, with no travel, then runs the consolidator". Unstated:
- its return value (a code, or `mark_count`);
- whether it writes marks and `cp_digest`'s inputs;
- whether it touches `t`, `LOG` or the pending read;
- its range tests, and their precedence against `ln_set_line`'s codes 2, 1 and 3;
- that `cp_back` does not undo it.

G-LN1 compares "every region of every call", so each of these is a bit. Fix: write them as section 8 of COPIES
writes its exports.

**M7. Page mechanics for slot 7 are not named.**
Quote: "On the page it is slot 7 (`SLOTS = 8`)". The slot touches:
- `tier.rs`: `SLOTS`, the `attached` array literal of seven `None`s at line 412 (a compile error until changed),
  `is_*`, and the `claimed` bitmask;
- `tier.js`: `SLOTS`, the relay's file map, `isLine`, `LINE_LAYOUT`;
- `tier::Call`'s codes. "The codes are tier::Call's, in its order": new codes go at the end, or the page's codes shift;
- `story_kernel.rs`;
- `mesh.rs`. Scenes 1, 3 and 4 are one rung with three players on `COPIES_SLOT`. Moving scene 3's player to slot 7
  makes the rung own both 30 MB modules while it is in view.

Also, `tier.rs`'s header says scenes 3, 4 and 15 draw from LADDER slot 0. Scene 3 is on slot 5 today (`mesh.rs:134`).

Fix: list these, and state that the mesh rung claims slot 7 only while scene 3 is the mode.

---

## S (small)

- **S1.** "the line read on copy one": COPIES' code calls index 0 "copy one" (`mesh.rs`: `CpSetRead(0, READ_U)`,
  "the read on copy one"). Write `cls = 0`.
- **S2.** The axis index is `a = 0, 1, 2`, while COPIES' sub-steps name axes 1, 2, 3. State `a = k - 1`.
- **S3.** "each formed per lane, then the thing's lane plus the mirror's". State the order:
  - the per-site terms are lane-wise in `f64x2`, each from `+0.0` in site index order;
  - the factor 2 goes per term or once at the end (bit-equal, since 2 is exact, but name it);
  - the lane sum is one scalar `lane0 + lane1` after the site loop, as `n_v` is.
- **S4.** G-LN1's script table is COPIES' `pick(8)`, with no rows for the new calls. Give the draw:
  - `ln_set_line(pick(4) - 1, 4u - 2, pick(5) - 1)`, so codes 2, 1 and 3 all occur;
  - `ln_now` with the same draw;
  - fixed calls for `a = 3`, `a = -1`, `u = NaN`;
  - `cp_out(k)` extended to `k` = 44 to 52.

  Name the pins' side file and its size.
- **S5.** G-LN5 does not say which call stream it runs: `ln_now`, the beat-end stream, or both. Under P-LN5 the
  conviction needs the read copy and the convicted copy both lit. They are, from start 1, but say so.
- **S6.** G-LN3 at frames 0 to 9 means one fresh run per frame (`ln_now` after `cp_frame(t)`). Say so, and say
  whether `ln_now` at `t = 9` is allowed.
- **S7.** `ln_set_line` "takes COPIES' range tests on `c`". COPIES allows `c = -1` (no read). Say what
  `ln_set_line(-1, u, a)` does: clears the pending read and sets `lax <- 0`, or returns 2.
- **S8.** Section 5: "the gates check that the kernel's numbers carry it". After the fixes, the gates check the law
  only on an empty mirror. State that scope in section 5 in one sentence. It is the law's own condition (`Read.lean`
  and `meet_across_thing` with `pz = 0`), not a caveat.

## N (notes)

- **N1.** G-LN4 runs a read backward exactly (`ln_now(-u)`). FRAME.md and `read_never_undone` say reads never undo.
  Both hold: the step under the read runs backward, and the read, once the partner is let go, does not. The card does
  not carry "never undo", so nothing on the page conflicts. Keep it that way, or say "the step under it runs backward"
  in the fine print.
- **N2.** `E_a`'s own algebra is used in the draft but not proved in Lean:
  - `E_a` is unitary;
  - `E_a(a) E_a(b) = E_a(a + b)`;
  - `node_carrier` for `E_a`, which holds because `diag(s1, s1)` commutes with `X`.

  Each is a few lines of the `MirrorCarrier` kind and lands from the ruled principle.
- **N3.** The empty-mirror law reads `B` traced over the lane. That is `let_go_loses`'s picture: the thing's
  vector after the lane partner is not kept. The fit is exact, and section 1 can say it in one line.
- **N4.** Census: the table in B3 needs no instruction outside G-C0's list. The `y` rows pair `R` with `R` through the
  same swap immediate, and every minus is `f64x2.sub`.
