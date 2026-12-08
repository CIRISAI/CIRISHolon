# BREAK-RANK-ONE-1 stake (DRAFT, not reviewed, not frozen): a drifting read, a second read, and a walk that is not exactly tripled

Campaign 131. **Draft only.** Not reviewed, not frozen, not committed. No instrument has been built and nothing has
been run for this stake. Numbers marked **[arithmetic]** were done in Node in `c131/` (`stair.mjs`, `toy.mjs`,
and one-line checks) before this draft; the instrument recomputes each.

**Written after KEYSTONE-1 was read** (`KEYSTONE1_READ.md`: K-RANK-ONE, under `KEYSTONE1_AMEND1.md`), with every
number of that reading in view, and with MOVING-READ-1's printed gates (`moving_read1_runs/gates.txt`, `g0.txt`,
`read-a_L12.txt` at `omega/moving-read1-run` 0c74eddc) and its instrument (`holon-closure/src/moving_read.rs`,
`bin/moving_read1.rs`, same commit) read. Every expected outcome below follows on paper from statements already on
the record (T1, T2, the fine shift, OBJECT.md's Zeno crossover). None is a prediction against measurement.

**What the drafter read.** `KEYSTONE1_STAKE.md` (whole), `KEYSTONE1_READ.md`, `KEYSTONE1_AMEND1.md`,
`RANK_JOIN1_STAKE.md` (as the house model), `CAMPAIGNS.md` items 129 to 131, `paper7/three_copies_one_read.tex`
(sections 2 to 5), `MOVING_READ1_STAKE.md` (Part 1, Definitions, Theorems, Gates, Test (a)), `SPEC_S1X.md`
(part M's lane table and appendix A's lane R rows, at `kernel/spec-s1x` 10ac1d5f), `OBJECT.md` and `CLAUDE.md` on
`origin/main` (searched, not read whole).

## The question

KEYSTONE-1 read rank one: on the tripled walk `U(3k)` one plane read gives the three copies the rates
`(Gamma, 0, 0)` (`Gamma_1 = 1.194707e-1` on 1296 of 1296 modes at `L = 12`). Rank one leaves two families
massless and nothing mixed. **What breaks it?** The keystone lists nine candidates (B1 to B9) and four
readings of the ninefold (N-a to N-d), none preferred. This stake ranks them by how soon the existing
instrument can decide each, and stakes the first two lines.

## What is already fixed on paper

- **T1** (any channel diagonal in position is covariant under every momentum translation) and **T2** (on
  `U(3k)` C3's plane lies in one class at every place and every beat; the other two are never touched, at any
  order in `h`). Both stated and gated in MOVING-READ-1.
- **The walk keeps the classes.** A class is `l = (n1 + n2 + n3) mod 3` with `n` in half-cells. Every
  sub-step of `U(3k)` moves by 3 half-cells, so the walk never moves weight between classes **[arithmetic:
  a 3-half-cell hop moves 0 of 3 classes; a 1- or 2-half-cell hop moves 3 of 3]**. A read diagonal in position
  does not either. So on `U(3k)` **every rate matrix built from reads with a place is diagonal in the classes,
  at every order**. This is K-T, restated for rates.
- **The dose law (D-LAW), first order.** On `U(3k)`, for a mode `k` and its class vector `l`, each application
  of channel (a) on a plane of class `l` at place `j` costs `(1 - e^-h) 3f (1 - 3f cos^2 theta_j(k))`, and an
  application on another class costs exactly zero. The three copies share `theta_j(k)` because `F_d` is exact.
  So at one place, **the class rates stand in the ratio of the number of applications each class receives.**
  Only the place (through `theta_j`) and the strength `h` can make one application differ from another.
- **The fine shift.** Translating by one cell along one axis is an exact symmetry of the walk and of the box;
  it moves every class (`l -> l + 2`) **[arithmetic: 3 of 3]**, and it moves a plane at `sigma` to `sigma + 1`.
- **The Zeno crossover** (`OBJECT.md`, "What the frame explains", item 5: "read more slowly than it evolves a
  thing interferes, read faster it freezes", credited there to Blanchet, Di Bari and Raffelt). Rank one is the
  frozen side: it needs the three copies exactly degenerate, which is the assumption paper 7's Proposition
  (rank one) names ("at first order in `h` only the degenerate block counts"). If the walk splits the copies
  by more than the read's rate, each copy is read on its own, as a plane wave, and a plane wave has weight `f`
  on every plane.

## The candidates, ranked by how soon the existing instrument decides each

"The existing instrument" is MOVING-READ-1's: the block (`Block`, `fidelity_series`, `rates`, `first_order_loss`)
and the box, as Rust at 0c74eddc, which becomes the referee; and S1X **lane R** (`sxr_block`, `sxr_walk`,
`sxr_read`, `sxr_deriv`, `sxr_branch`), drafted in `SPEC_S1X.md` appendix A and **not yet a contract**.

| rank | candidate | what the existing instrument already has | what it lacks | decided by |
|---|---|---|---|---|
| 0 | **B3, second-order terms** | AS1 printed only the first-order coefficient of the two zero classes (`<= 3.248e-13`). T2 makes them zero at every order | a print of the all-orders rate `G(h)` and the second-order coefficient of an untouched class | this stake, line D8 (an untouched class), printed beside. Not a breaking: closed on paper |
| 0 | **B2, the screw and the reversal** | nothing to run: an integer count on positions | none | this stake's gate G-B2 **[arithmetic: screw 0 of 3, reversal 2 of 3, fine shift 3 of 3]**. Not a breaking: the screw keeps the class; the reversal swaps two classes about the third, which is a relabelling, not a rate |
| 0 | **B1 under C3** (the read at all fifteen places, plane at the front's speed) | G4 printed the plane's class at places 0 to 14 on `U(3k)`: `0` at all fifteen | none | **already on the record**: every place is class 0, so any weighting of places gives `(Gamma', 0, 0)`. Rank one stands |
| 1 | **B7, a plane that drifts** | G4's plant 1 (one cell per beat; classes `[0, 2, 1]` printed); `Plane.sigma` is host arithmetic | a stage | **this stake, line D (D7). Smallest decisive run** |
| 2 | **B8, a second read** | `sxr_read` called twice in one period; the two planes are disjoint, so the two reads commute | a stage | this stake, line D (D8) |
| 3 | **B6, an inexact tripling, at the cell scale** | G4's plant 2 (sub-step 0 at its original size; `max ||U(k + delta) -+ U(k)|| = 1.000` printed) | one carrier row in `sxr_block` | this stake, line X |
| 4 | **B1 at the fine step** (plane advancing at one third of `U(3k)`'s front, read at several places of one beat: classes `0, 1, 2, 1, 2` a frame) | `Plane` takes any `d`; one place a beat | a period split at several places (`sxr_block` gives the period from one place) | later: BREAK-RANK-ONE-2 |
| 5 | **B9, channel (b)** | named in MOVING-READ-1, C1, not built | the channel in `sxr_read` | later. On paper it cannot break rank one alone: it is diagonal in position and the identity off the plane, so T1 and T2 hold for it; it changes the heavy rate word by word |
| 6 | **B6 below the read's rate** (the frozen side of the crossover) | the toy below | a copy split smaller than `Gamma h = 4.67e-4` a beat, with a named source; the record has none | later, after line X |
| 7 | **B4, the `0.0205` slowing** | not on lane R: it needs the interacting walk (the band-price lane, `SPEC_L2.md`) | whether the interacting walk carries an additive mass term | later |
| 8 | **B5, B6 inside a loop** | none | a class-changing vertex (B6) and a loop instrument | later, after B6 |
| — | **N-a** (a transverse hop), **N-b** (a different fine lattice), **N-c** (a wall), **N-d** (background fields) | none: each is a new walk or a new object | a carrier that is not a sub-step list (N-a, N-b); lane L's walls (N-c) | later; N-d not examined |

**Why B7 first.** It uses only what is built or printed (the plane schedule is host arithmetic, the read and walk
are lane R's drafted functions, and its cost is AS1's at `L = 12`), and its outcome decides a sentence the
keystone wrote: "A drift once per many beats gives a heavy class and two equal light ones."

## Definitions fixed before any run

- **Carrier V-C:** `U(3k)`, beat P with every sub-step three times larger, start 0, `L = 12` (`f = 1/(2L) =
  4.166667e-2`, `3f = 0.125`). `L = 6` is not used: it has no mode off the cone (MOVING-READ-1 amendment 2).
- **Carrier X:** V-C with sub-step 0 at its original size, exactly as `bin/moving_read1.rs` builds G4's plant 2
  (`bad[0].1 /= 3.0`). It breaks `F_d` (`max ||U(k + delta) -+ U(k)|| = 1.000`, printed).
- **Channel (a)**, C1, at the record's `h = 2/512` and at `h/2` for the Richardson split, as AS1.
- **Place 0** for every read. **`c = 0`.**
- **The rate** of a state: AS1's, unchanged. `rates()`: `ln F(t)` fitted over beats 64 to 512 at `h` and `h/2`;
  first-order coefficient `a = (4 G(h/2) - G(h)) / h`, second-order `b = (2 G(h) - 4 G(h/2)) / h^2`. `a` is
  per unit `h`, as `Gamma_1` is.
- **Class vector** `l`: AS1's (`psi = sum_r omega^(-l r) u_+ at copy r`, normalised).
- **Modes:** every `k` on the `L = 12` grid off the cone, as AS1 (1296 on V-C). On carrier X, every `k` whose
  three copies `k + r delta` are all off the cone of carrier X; the count is printed.
- **Class leakage** `lambda_{l l'}(k)`: starting from class vector `l`, the weight on class vector `l'` after 512
  beats at `h`, all orders.
- **The bars.** The zero bar is MOVING-READ-1's `100 phi = 3.543e-13` (`phi = 3.543173e-15`, reproduced, not
  re-chosen). Two bars are added here, each with its reason:
  - **The staircase bars** `b_1 = 1e-4` and `b_8 = 4e-3`. A drifting plane reads a class on one beat in `3N`,
    so `ln F` is a staircase, and a least-squares slope over beats 64 to 512 differs between the three phases of
    one staircase by `2.983e-5` (`N = 1`) and `1.342e-3` (`N = 8`) of the mean **[arithmetic: `stair.mjs`]**.
    Each bar is about three times its bias.
  - **The line-Q zero** `z_Q = 1e-7` of the heavy rate. It is 64 times below the smallest ratio line Q tabulates
    (`m_u/m_t = 6.44e-6` at `1e16` GeV), so a rate under it is zero for every comparison this campaign could
    feed. It is used where a rate must be zero relative to another rate. AS1's absolute zero bar is printed
    beside it. (AS1 (iii)'s zero classes sat 8 % under that absolute bar; a stake that read two reads against it
    would be reading rounding.)
- **The envelope** of a plane wave's first-order rate (T3'): `f (1 - f cos^2 theta)` lies in
  `[f(1 - f), f] = [3.99306e-2, 4.16667e-2]` **[arithmetic]**; widened by 1 % for the fit, `[3.95312e-2,
  4.20833e-2]`. The widening is the drafter's.

**Inputs, by the frame's own definitions.** `h = 2/512` is the record's read (`held_reads.rs`, `persists`), not
a setting of this stake. `L` is the box: by T5 it sets the scale of every rate, so only ratios at fixed `L` are
read. The settings that are **this stake's choices**, each named: the drift periods `N = 1` (G4's plant) and
`N = 8` (a second point whose period, 24 beats, sits inside the fit window); the second read's strength
`h' = h` (the record holds one read strength); the class of the second plane (`l + 1`); carrier X's sub-step
(sub-step 0, G4's); the static plane on carrier X (`d = 0`, MOVING-READ-1's reported variant).

## Line D: the dose candidates on the exact tripled walk (B7, B8)

### D7, a plane that drifts (B7). The smallest decisive run

**The plane.** C3's plane plus one cell every `N` beats: `sigma_b = c + (d/3) S + floor(b / N)`, `d = +3`, at
place 0. On V-C the front term moves the plane 27 cells a beat, which keeps its class; the drift moves the class
`0, 2, 1, 0, 2, 1, ...`, one step every `N` beats. `2 sigma` is an integer (lane R's review finding B1).

**Why the three rates must be equal, at every order.** The fine shift sends class `l` read at `sigma_b` to
class `l + 2` read at `sigma_b + 1`. And `sigma_b + 1 = sigma_{b+N} - 27 N`, a translation by `27 N` cells
along an axis, which keeps every class. So class `l + 2` under the schedule is class `l` under the same
schedule delayed by `N` beats. A delay changes a long-time rate by nothing; over a finite window it changes the
fitted slope by the staircase bias. **Equal doses give three equal masses (R-EQUAL), whatever `N`, once the
drift period fits in the read window.** The keystone's sentence ("a drift once per many beats gives a heavy
class and two equal light ones") holds only for a drift slower than the window, where the plane does not move
while it is read, and that is rank one again.

**Reads** (every mode, three class vectors, `N = 1` and `N = 8`): `a_l` for `l = 0, 1, 2`; the spread
`s_N = max over modes of (max_l a_l / min_l a_l - 1)`; the leakage `lambda_{l l'}` for `l != l'`.

| branch (first that applies) | condition | what it says |
|---|---|---|
| **D7-EQUAL** | `s_1 <= b_1 = 1e-4` and `s_8 <= b_8 = 4e-3` | a drifting plane gives three equal rates. B7 gives no hierarchy |
| **D7-HEAVY-PAIR** | not D7-EQUAL, and at every mode where the spread exceeds its bar, one rate exceeds both others by more than the bar and the other two agree within it | the keystone's sentence holds at a drift inside the window; the paper argument above is wrong |
| **D7-UNEQUAL** | anything else. The pattern (a pair, three distinct), the modes and `N` are named | the dose law fails on the computer |

**Expected: D7-EQUAL.** It confirms the fine shift and the dose law, and closes B7 as a source of the hierarchy.
Not a hit.

### D8, a second read (B8)

**The planes.** Two, at place 0, each channel (a) at `h`: plane A is C3's plane (`sigma_A = c + (d/3) S`,
`d = +3`, class 0), plane B is plane A moved by 2 cells (`sigma_B = sigma_A + 2`, class 1). Read A, read B,
then walk the period. Class 2 is never touched.

**Why.** On disjoint planes the two reads commute exactly. The fine shift by two cells takes class 0 read on A to
class 1 read on B, so the two read classes have one rate at every order. Class 2 is never acted on (T2).

**Reads** (every mode): `a_0`, `a_1`, `a_2`; and for class 2 the all-orders `G(h)`, `b_2` and `1 - F_2(512)`
(this is **B3's read**, printed beside whatever fires).

| branch (first that applies) | condition | what it says |
|---|---|---|
| **D8-THIRD-MOVES** | `|a_2| > z_Q a_0` at any mode | the untouched class takes a rate: T2's "at any order" fails, and B3 is open |
| **D8-TWO-EQUAL** | at every mode `a_0, a_1 > 100 phi`, `|a_0 - a_1| <= 1e-9 a_0`, and `|a_2| <= z_Q a_0` | rank two, with two equal: a second read of the record's strength gives a second family as heavy as the third |
| **D8-TWO-UNEQUAL** | `a_0, a_1 > 100 phi`, `|a_0 - a_1| > 1e-9 a_0` at some mode, `|a_2| <= z_Q a_0` at every mode | the two read classes differ; the shift argument is wrong |
| **D8-OTHER** | anything else. Named | an amendment decides it |

The `1e-9` relative bar is the drafter's: the two rates are equal by an exact symmetry, so their difference is
rounding amplified by the fit and the Richardson division by `h` (AS1's zero classes show that noise at
`3e-13` absolute, `3e-12` relative); `1e-9` is a thousand times above that and far below any ratio in line Q.

**Expected: D8-TWO-EQUAL**, with class 2 at rounding. Not a hit. What it closes: a second read on the record's
strength cannot make a light second family. A light one needs a second read weaker by the measured ratio
(`3.7e-3`, `1.9e-2`, `5.9e-2` in the three charged sectors), a strength the record does not hold, and the same
for every word (line Q's spread of 16 is not reachable by a dose).

### Line D's common branch

**D-MIXES** fires before every D row if any leakage `lambda_{l l'}`, `l != l'`, exceeds the zero bar at any mode,
in D7 or D8. It contradicts K-T for rates and T1; it is a fault of the statement or of the build, and the
reading names which by rerunning on the referee.

## Line X: the walk that is not exactly tripled (B6 at the cell scale)

**The object.** Carrier X with C3 replaced by a static plane (`d = 0`, class 0 on V-C), channel (a), place 0.
The static plane keeps this line to one change: with `d = +3` the plane would also drift in class on carrier X,
because its front no longer advances by multiples of three half-cells, and that is B6 and B7 together (printed
beside, deciding nothing).

**Why it is expected to lose rank one entirely.** The plant splits the copies at order one: the period's
matrices at `k` and `k + delta` differ by `1.000` (printed). The read's rate on one copy is about
`f h = 1.63e-4` a beat **[arithmetic]**. A split four orders above the rate is the interfering side of the
crossover: each copy is read alone, as a plane wave, at the T3' rate `f (1 - f cos^2 theta)`. Three copies of
one mode then differ by at most `1/(1 - f) = 1.043478`. No copy is near zero.

**Reads.** For each mode `k`, the three plane waves `k + r delta`, band `+` of carrier X: `a_r(k)`, `r = 0, 1,
2`. A mode is **E** if all three `a_r` lie in the widened envelope `[3.95312e-2, 4.20833e-2]`. `p_E` is the
fraction of modes that are E. A mode is **K** if two of its three `a_r` are below `0.1 f`.

| branch (first that applies) | condition | what it says |
|---|---|---|
| **X-KEPT** | at least half the modes are K | rank one survives a lattice-scale mismatch. The crossover reading is wrong, and B6 at the cell scale leaves the hierarchy open |
| **X-EQUAL** | `p_E >= 0.90` | a mismatch at the cell scale gives three near-equal rates, inside T3''s envelope. B6 makes no hierarchy at this size |
| **X-MIXED** | anything else. `p_E`, the K count, and for every mode that is not E the three copy splits (the eigenphase differences of carrier X's period at `k + r delta`) are printed | an amendment decides it |

**Expected: X-EQUAL**, with `p_E` near 1. The modes that are not E are expected to be accidental near-degeneracies
on the read's line, where some other `k + q(1,1,1)` sits within a few read rates of a copy; the drafter's rough
estimate of their share is one to two percent (23 other points on the line, each with a chance of about
`2 x 1.6e-3 / (2 pi)`). The estimate decides nothing.

**What it does not read.** No mixing angle: one read and one walk give no up-type and down-type matrices to
compare. K-T's mixing is owed with two matrices that see a breaking of `F_d` differently (B6 below the rate, B5).

## Gates (run before any read; a red gate or an unconvicted plant means no staked read is taken)

- **G-PIN.** Lane R reproduces AS1 at `L = 12`, place 0, `d = +3`: `Gamma_1 = 1.194707e-1` on 1296 of 1296
  modes, the other two classes at most `3.543e-13`, and the fidelity series equal to the referee's bit for bit
  on 32 drawn modes. *Plant:* G2's plane along `e_1` in place of the diagonal plane must not give `(Gamma, 0, 0)`
  on any mode (it touches every class).
- **G-FLOOR.** MOVING-READ-1's G0 reproduced on lane R: `phi = 3.543173e-15`. *Plant:* G0's own (spin axis `e_3`
  gives 504, not 108).
- **G-SCHED.** The host prints the plane's class at place 0 over beats 0 to 23: D7 `N = 1`: `0, 2, 1` repeating;
  D7 `N = 8`: eight 0, eight 2, eight 1; D8: `{0, 1}` every beat; X on V-C: 0 every beat. *Plant:* a drift of
  three cells a beat must print one class throughout.
- **G-ORDER (D8).** Read B then A gives the same fidelity series as A then B, within the zero bar. *Plant:* plane
  B moved onto class 0 (`sigma_B = sigma_A + 3`) must give one class at `2 Gamma_1` within `1e-4` relative and
  two at rounding.
- **G-COPY (X).** Carrier X: `max ||U(k + delta) -+ U(k)||` over the `L = 12` grid above `0.1` (G4 printed
  `1.000` at `L = 6`); V-C: below the zero bar.
- **G-ENV (X).** On carrier X, each plane wave's exact first-order loss per application (`sxr_deriv`) equals
  `f (1 - f cos^2 theta_0(k))` within the zero bar, relative (G1 (ii)'s test, moved to carrier X). *Plant:* G1's
  diluted read must fail it.
- **G-ARITH.** Host and referee print `f = 4.166667e-2`, `f(1 - f) = 3.99306e-2`, `1/(1 - f) = 1.043478`,
  `3f(1 - 3f) = 0.109375`, the staircase biases `2.983e-5` and `1.342e-3`, and the bars `1e-4`, `4e-3`,
  `1e-7`, `1e-9`. *Plant:* a fit window of 64 to 100 beats must move the `N = 8` bias above `b_8`.
- **G-B2** (printed beside; decides no row). Classes moved, as integer counts on the half-cell grid: the screw
  (axis cycle with one frame) 0 of 3; the reversal 2 of 3; the one-cell shift 3 of 3. *Plant:* a one-half-cell
  hop must move 3 of 3.

**BR-NOT-READ** fires for the whole stake if any gate is red or any plant unconvicted, or if any staked read is not
printed. Named.

## What would end what (kills)

- **D-MIXES** ends K-T as stated for rates (paper 7's Proposition K-T) until its cause is named.
- **D8-THIRD-MOVES** ends T2's "at any order" and reopens B3.
- **D7-HEAVY-PAIR** or **D7-UNEQUAL** ends the dose law's reading of B7, and the keystone's sentence or this
  stake's argument is the one that moves (the branch says which).
- **X-KEPT** ends the statement that rank one needs degenerate copies, the assumption paper 7's Proposition
  (rank one) states.

## The smallest decisive run

**D7 at `N = 1`**: V-C, `L = 12`, place 0, `c = 0`, the drifting plane, 1296 modes, three class vectors, `h` and
`h/2`, 512 beats. It is AS1's run with the plane schedule changed. If it reads D7-EQUAL, `N = 8`, D8 and line X
follow in that order.

## Expected outcome, stated plainly

**D7-EQUAL, D8-TWO-EQUAL (class 2 at rounding), X-EQUAL.** Read together: nothing the existing instrument can
reach breaks rank one into a hierarchy. A drifting read gives three equal masses, a second read of the same
strength gives two equal and one zero, and a walk tripled only up to one sub-step gives three masses within
4.3 % of each other. All three are confirmations of statements already argued; **none is a hit**, and none is a
miss against measurement, because none predicts a measured number. What the campaign earns is the closing of
B7, B8 (at the record's strength) and B6 at the cell scale, with numbers, and the statement of what is left: a
copy split below the read's rate, a read that depends on the word, or a mass term from the interacting walk.

## Later campaigns (not staked here)

- **BREAK-RANK-ONE-2: B1 at the fine step.** `U(3k)` with the plane at one third of its front (`d = +1`) and
  read at all five places of a frame: doses `1 : 2 : 2` by count, each weighted by `1 - 3f cos^2 theta_j(k)`.
  Expected on paper: two heavier and one lighter, not one heavy and two light. Needs lane R's period split at
  several places.
- **BREAK-RANK-ONE-3: B6 below the read's rate, the frozen side.** A three-copy toy (energies `E_a` a beat on the
  copies, a decay `Gamma` on one class vector, `H_eff = diag(E) - i (Gamma/2) v v^dagger`) gives light rates
  `(4/Gamma) |<light|H|heavy>|^2`: for copy energies `(0, D, 2D)`, `(4/3) D^2/Gamma` each, a degenerate light
  pair; for `(0, D, 3D)`, two light rates in the ratio `0.299` **[arithmetic: `toy.mjs`; a toy, not the
  walk]**. That is the democratic matrix (as a decay) plus a breaking diagonal in the copies (as an energy), and
  the light masses come out second order in the breaking, in the seesaw's shape. It needs a copy split below
  `Gamma h = 4.67e-4` a beat at `L = 12` with a source the record names. The record names none. Because
  `Gamma` goes as `1/L` (T5), any ratio it gives carries `L`.
- **B9, channel (b).** Rank one stays (T1, T2); the heavy rate becomes word-dependent. Read first: the spread of
  the heavy rate over words at each place on `U(3k)`. **Note for the reviewer:** AS1 printed the read class's
  `Gamma_1` in `[1.194707e-1, 1.194707e-1]`, a range of zero width at seven figures over 1296 modes, so at place
  0 on `U(3k)` point 3's word spread is not visible at all. Whether that is `cos^2 theta_0` being the same for
  every mode there is unchecked.
- **B4** on the band-price lane; **B5** after B6 below the rate; **N-a to N-d** each as its own carrier.

## Carrier, instrument and kernel tier

- **Kernel tier: S1X lane R, the block lane** (`SPEC_S1X.md` appendix A: `sxr_block`, `sxr_walk`, `sxr_read`,
  `sxr_deriv`, `sxr_branch`; the fidelity series read on the kernel, `rate_fit` and `rates` host arithmetic on
  it), WebAssembly and device, GPU-native. **Lane R is not yet a contract.** It is bound by an amendment
  committed alone before its first build step, carrying appendix A's lane-R review findings (B1: the plane's
  phase reduced in integers with `2 sigma` an integer; M3: lane R's bar; M6; m8). This stake needs from it,
  beyond the drafted rows: **one carrier row** (carrier X, V-C with sub-step 0 at its original size) and
  **two reads in one period** at one place (D8), which the drafted `sxr_read` already allows when called twice.
- **Referee:** `holon-closure/src/moving_read.rs` and the stages of `bin/moving_read1.rs` at 0c74eddc, bound by
  digest.
- **Host:** Node `.mjs` (the plane schedule, the staircase bars, the branch table). No Python.
- Every build and run through the scheduler:
  `~/.local/bin/grace-sched run --owner holon --kind "c131 ..." --peak 1 --priority low --wait 86400 -- <cmd>`.

## What was already seen (disclosure; every item counts as zero if a run lands on it)

- Every number in `KEYSTONE1_READ.md`, paper 7 and lines Q, M, N of the keystone.
- MOVING-READ-1's printed gates: G4's class list (all 0 at places 0 to 14), plant 1's classes `[0, 2, 1]`,
  plant 2's `1.000`; G1 (ii)'s T3' residual `8.973e-16` on V-beat; G5's `1.505e-14`; AS1 at `L = 12`, including
  the zero-width range of `Gamma_1`.
- The drafter's arithmetic: the staircase biases, the envelope, the class-move counts, and the three-copy toy.
- `OBJECT.md` item 5 (the Zeno crossover), found while drafting; line X's expectation rests on it.

## Prior art

- **Credited, as read by KEYSTONE-1:** the democratic matrix (Harari, Haut and Weyers 1978; Fritzsch and Xing
  1996, 2000). CONVERGENT, as there.
- **The Zeno crossover.** Credited by the record (`OBJECT.md` item 5) to Blanchet, Di Bari and Raffelt.

**Prior art to open before freeze (cited from memory):**

- Blanchet, Di Bari and Raffelt, the Zeno effect in leptogenesis (JCAP 2007, believed hep-ph/0611337): the
  record's own credit; open it and quote the crossover as they state it.
- Misra and Sudarshan, "The Zeno's paradox in quantum theory", J. Math. Phys. 18, 756 (1977).
- Strongly damped levels eliminated adiabatically give a rate `|coupling|^2 / Gamma` (standard in quantum optics;
  a textbook source to be named). If it fits, BREAK-RANK-ONE-3's law is CONVERGENT with it.
- Fritzsch and Xing 2000, Eqs. 4.47 to 4.51: whether their breaking of democracy is diagonal in the flavour basis,
  as the toy's is. If so, CONVERGENT. Which order their light masses come at, against the toy's second order, to
  be checked; the drafter does not know.
- Staggered-fermion taste splitting, `O(a^2)`, and why it vanishes in the continuum (KEYSTONE-1 read summaries
  only): line X's split is the walk's own taste splitting at the cell scale.
- The seesaw (Minkowski 1977; Yanagida 1979; Gell-Mann, Ramond and Slansky 1979), for the shape
  `m_light = D^2/m_heavy` named in BREAK-RANK-ONE-3.

## What this stake does not claim

- That any candidate here derives a measured mass ratio or mixing angle. None is predicted.
- That D7-EQUAL, D8-TWO-EQUAL or X-EQUAL is a hit. Each is a check of paper statements.
- That B6 below the read's rate gives the hierarchy. The toy shows the shape a later stake would test.
- Anything about the ninefold.

## Order of work (tasks)

1. One adversarial review by a fresh agent, numerical checks off this stake's parameter point; fixes in one pass;
   freeze; commit alone.
2. Open the prior-art items above; amend if a number or a credit moves.
3. Lane R bound by amendment, committed alone, with carrier X's row.
4. Gates G-FLOOR, G-PIN, G-SCHED, G-ARITH with plants; G-B2 printed.
5. D7 at `N = 1` (the decisive run); D7 at `N = 8`.
6. G-ORDER, then D8 with B3's read beside it.
7. G-COPY, G-ENV, then line X.
8. Results file; the branches; `CAMPAIGNS.md` item 131's line; the next stake (BREAK-RANK-ONE-2 or -3) chosen
   from the read.

## Points a reviewer should attack

1. **The bars `b_1`, `b_8`, `z_Q`, `1e-9` and the 1 % envelope widening are the drafter's.** Each has a reason
   above; none is the frozen stakes' own.
2. **`p_E >= 0.90` for X-EQUAL** rests on a rough estimate of accidental near-degeneracies. If the true share is
   above 10 %, X reads X-MIXED with the expected physics.
3. **D7 keeps C3 and adds a drift; G4's plant was a static plane plus a drift.** The first-order rate does not
   care; higher orders could. The choice keeps the keystone's object with one change.
4. **Carrier X is a plant, not a frame object.** It is the smallest integer mismatch the instrument builds, not a
   claim about the world's cells. On it the copies differ in their own walk energy, so whether three rates on it
   are "three masses of one family" under R-ONE is itself arguable.
5. **The keystone's B7 sentence is contradicted on paper here** (equal doses whenever the drift period fits the
   window). If the reviewer finds a reading under which it holds, D7-HEAVY-PAIR is the row that would show it.
6. **The ranking** puts B3, B2 and B1-under-C3 at rank 0 as already decided. The keystone listed them as
   candidates for staking; this draft closes them by count and record instead.
