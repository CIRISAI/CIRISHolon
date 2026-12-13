# MIRROR-1 stake: the walk's mirror, and the two laws it gives the light copies

Draft, 2026-12-11, committed alone before any instrument. Campaign 131. It follows BREAK-RANK-ONE-3
(`BREAK_RANK_ONE3_RESULTS.md`): a turn of the walk off three gives every light copy a mass of second order in the
turn over the read's rate, the five within `0.791` of one another. One turn gave one light scale. This stake reads
the modes where the walk has a mirror.

Seen before this draft: every number of BREAK-RANK-ONE-3 and ODD-PLACE-1's check on the box of 9; and scratch
arithmetic on the walk's beat alone, with no read (`mirror1_prefreeze/mirror.mjs`, `tilt.mjs`), on the boxes of 9
and 15: at the modes of the box of 15 with no momentum along the turned direction and one more momentum a whole
turn, 72 of 216, the six copies' levels counted from the middle are the same on `j` and `-j` within `1e-12` and go
as `j^2`, `4.45e-4` at `j = 1` for a turn of `1/256`; the spin axes of copies `j` and `-j` stand `3.42e-2` rad
apart there; at the other 144 the levels are a straight line. On the six-level form of BREAK-RANK-ONE-3, levels as
`j^2` give two light rates of zero and three of `1.1e-5` to `1.6e-4` at `d = 1e-3`. Nothing has been run on the
referee or the kernel with the copies counted from the middle, and nothing on the box of 21.

witness: `MirrorKeeps.walk_keeps_odd` (a beat that commutes with the mirror keeps a mirror-odd vector mirror-odd).
witness: `MirrorKeeps.beats_keep_odd` (when the mirror fixes the read's class, the read never wears a mirror-odd vector).
witness: `MirrorKeeps.reach_splits` (the even part of a split reaches the read only from mirror-even vectors, the odd part only from mirror-odd ones).
witness: `MirrorKeeps.even_split_blind_to_odd` (on the copies `j -> -j`, a split with the same level on `j` and `-j` leaves the odd vectors off the read).
witness: `ForcedThree.three_copies` (every word has three copies along colour's axis).
witness: `SixCopies.six_is_three_and_two` (six sectors are three classes by two parities).
The hypothesis of these that the run constructs is `hφ : φ ∘ₗ R = φ` of `beats_keep_odd`: the mirror fixes the
read's class. The theorem's copies carry no spin. The walk's copies carry a spin vector `u_j`, the walk's mirror
takes `u_j` to `u_-j`, and the read's plane holds both spin states. The run looks at exactly that case: what the
read does to the mirror-odd pair when the mirror turns the spin. Gate G-EVEN holds the instrument to the mirror on
the levels and reads nothing new.

## 0. The spine and the record, read first

- The keystone's walk is V-C, `U(3k)`. Its block holds six exact copies of every word along the diagonal, at
  `q = 2 pi j / 3`, and one read on the front's plane wears one sector of them, `b = B_0`
  (`BREAK_RANK_ONE3_STAKE.md`, section 2; `SixCopies.lean`).
- A turn of one direction by the fraction `eps` moves copy `j` by a level `E_j`. BREAK-RANK-ONE-3 built the copies
  on `j = 0 .. 5` and read a straight line of levels. Its six-level form, one beat as
  `diag(e^(-i E_j)) (1 - c b b^T)`, held on 1,674 of 1,674 mode-rungs within `3f`.
- A mirror `j -> -j` that fixes the read's class leaves every mirror-odd vector unworn at every order, and a split
  that keeps the mirror reaches the read from the mirror-even vectors alone (`MirrorKeeps.lean`, 15 theorems).
- On the walk, with a turn along direction 1: at a block whose middle copy has `k_1 = 0` and one more of `3 k_2`,
  `3 k_3` a whole turn, the beat of copy `-j` is the beat of copy `j` turned half way round the axis the block
  moves along. The levels are the same on `j` and `-j`, and the spin axes of `j` and `-j` differ at first order in
  the turn. Arithmetic on the beat, section "Seen".

## 1. The question

At the walk's mirror modes, with the copies counted from the middle, what does one read give the two mirror-odd
light copies and the three mirror-even ones: is the odd pair kept, and at what order in the turn and in the read
does each group take its mass?

## 2. Definitions, fixed before any run

- **Carrier T(eps).** BREAK-RANK-ONE-3's: V-C with every sub-step along direction 1 at its size times `1 + eps`,
  on the box `L = 21` (`f = 1/42`).
- **The middle zone.** A block is built on its base mode moved back two copies, `k - (4 pi / 3)(1,1,1)`, so its six
  copies sit at `j = -2 .. 3` counted from the base. At `eps = 0` it is the same block as BREAK-RANK-ONE-3's.
- **Mirror modes.** The base modes `(0, n_2, n_3)` of the box of 21 with exactly 1 of `n_2`, `n_3` a multiple of 7,
  off V-C's cone. The stage prints their count and list.
- **The read.** Channel (a), C1, spin axis `(1,1,1)/sqrt 3`, place 0, the read first and then the walk, one read a
  beat on V-C's plane (AS1's schedule on the box of 21), 512 beats. Strengths `3/4`, `1/2`, `1/4`.
- **Rungs.** `eps = 1/1024, 1/512, 1/256`. Line R at all 3 at strength `1/2`; line Q at `eps = 1/512` at the 3
  strengths.
- **Starts.** `b = B_0`. The odd pair: `o_1 = 2^(-1/2) (|1, u_1> - |-1, u_-1>)` and
  `o_2 = 2^(-1/2) (|2, u_2> - |-2, u_-2>)`, `u_j` band `+` of T(eps)'s own period at copy `j` as the stage's
  `up_along` gives it. The even three `e_1, e_2, e_3`: the eigenvectors of `P diag(E_j) P` in the 3 mirror-even
  dimensions off `b`, the largest eigenvalue first.
- **Rates.** `G` of a start: minus the least-squares slope of `ln F(t)` over beats 64 to 512 (`rate_fit`). `O` is the
  sum of the odd pair's two rates and `V` the sum of the even three's.
- **Kept.** A start is kept when `abs(ln F(512)) <= z_W`, `z_W = 5.457e-12` (BREAK-RANK-ONE-3's bar for a weight).
- **One rate.** A start is one rate when its rates over beats 64 to 256 and 256 to 512 differ by at most `0.125` of
  the larger (BREAK-RANK-ONE-3, amendment 1). A mode is included at a rung and strength when each of its 5 light
  starts is kept or one rate.
- **`Gamma_b(s)`**: the median over the mirror modes of `-ln F(1)` of `b` at `eps = 0`, read by G-ZERO.
- **The exponents.** `p_O`, `p_V`: the least-squares slopes of `ln O` and `ln V` against `ln eps` over the included
  modes and the 3 rungs. `q_O`, `q_V`: at each included mode the slope of `ln O`, `ln V` against `ln Gamma_b(s)`
  over the 3 strengths, and the median over the modes.

## 3. Instrument and gates (a red gate means no staked read is taken)

**Kernel tier.** Lane R's kernel as BREAK-RANK-ONE-3 bound it (`kernel.wasm` `6e83934a..`), through its runner. The
referee stage `br3ref.rs` gains the middle zone and the mirror starts; the host gains a reader for this stake. No
new kernel code.

- **G-ZERO.** At `eps = 0`, at each of the 3 strengths, the 5 sector starts `B_1 .. B_5` keep their weight,
  `abs(ln F(512)) <= z_W`, at every mirror mode; 0 may miss. `Gamma_b(s)` is printed with its spread.
- **G-EVEN.** From the referee's levels at every mirror mode and each of the 3 rungs: `abs(E_1 - E_-1)` and
  `abs(E_2 - E_-2)` are at most `1e-12`, and `abs(E_1 - E_0)` is over `1e-9`; 0 may miss.
- **G-TURN.** EXACT: every request's carrier is T(eps) of its rung to the bit, its base is the middle zone's and
  its plane is V-C's; 0 of the requests may differ.
- **G-BITS.** The referee in kernel mode answers 96 requests (the 6 starts at `eps = 1/512`, strength `1/2`, on the
  first 16 mirror modes); 96 of 96 series equal lane R's bit for bit.
- **G-ONE.** At each of the 3 rungs at strength `1/2`, and at `eps = 1/512` at each strength, the included modes
  are more than half of the mirror modes, `2 n_included > n_mirror`.

## 4. Plants

- **P1 (G-ZERO):** the read diluted (BREAK-RANK-ONE-1's G-OCT plant, channel 2) at strength `1/2`. G-ZERO must
  fail at 1 mode or more.
- **P2 (G-EVEN):** the blocks built on BREAK-RANK-ONE-3's zone, `j = 0 .. 5` from the base. G-EVEN must fail at
  every mirror mode; 0 may pass.
- **P3 (G-TURN):** the turn applied to all 3 directions. G-TURN must fail on every request.
- **P4 (G-BITS):** the turn in the referee's copy moved by `1e-9`. Its 96 series must differ from lane R's.
- **P5 (G-ONE):** the read at the record's weak strength, `h = 2/512`, at `eps = 1/256` on the first 16 mirror
  modes. G-ONE must fail: at most 8 of the 16 included.
- **P6 (line K):** the odd pair built as sums, `|j, u_j> + |-j, u_-j>`. Line K must leave the branch the unplanted
  read gives.
- **P7 (line R):** the rungs' labels squared in the fit. Line R must leave the branch the unplanted read gives.

Each plant is built for this instrument, names the gate or line it must turn, and is nonzero in the sector the plant
acts on: P1 in the read's reach, P2 in the zone the copies are counted on, P3 and P4 in the turn, P5 in the read's
strength, P6 in the sign that makes a vector mirror-odd, P7 in the turn's size as the fit sees it. A plant fails
when its gate or line stays green with the fault planted; 0 of the 7 may be left green.

## 5. Forecast

K-WORN, R-TWO-LAWS, Q-TWO-LAWS. The mirror turns the spin and the read's plane holds both spin states, so the read
reaches the odd pair directly through the angle between `u_j` and `u_-j`: a rate of second order in the turn and
first order in the read's rate. The even three are reached through their levels alone, which go as the square of
the turn: a rate of fourth order in the turn, over the read's rate.

## 6. The lines (exactly one branch fires on each)

**Line K, is the odd pair kept (the 3 rungs, strength `1/2`).**

| branch | fires when | what it states |
|---|---|---|
| **K-KEPT** | `o_1` and `o_2` are kept at every mirror mode and each of the 3 rungs | the walk's mirror fixes the read's class: the odd pair takes no mass from a turn |
| **K-WORN** | `o_1` or `o_2` is not kept at 1 mode-rung or more | the read reaches the odd pair |

**Line R, the order in the turn (the 3 rungs, strength `1/2`).** A slope over a factor 4 in `eps` with one-rate
fits good to `0.125` is good to `0.125 / ln 4 = 0.09`; the cells are `0.5` wide.

| branch | fires when | what it states |
|---|---|---|
| **R-TWO-LAWS** | `1.5 < p_O < 2.5` and `3.5 < p_V < 4.5` | the odd pair's mass is second order in the turn and the even three's fourth |
| **R-ONE-LAW** | `abs(p_O - p_V) <= 0.5` | the two groups take their mass at one order |
| **R-OTHER** | anything else, or line K fired K-KEPT; `p_O` and `p_V` are the record | another pair of orders |

**Line Q, the order in the read (`eps = 1/512`, the 3 strengths).**

| branch | fires when | what it states |
|---|---|---|
| **Q-TWO-LAWS** | `0.5 < q_O < 1.5` and `-1.5 < q_V < -0.5` | the odd pair's mass goes as the read's rate and the even three's as one over it |
| **Q-ONE-LAW** | `q_O` and `q_V` lie in one of the cells `(0.5, 1.5)`, `(-1.5, -0.5)` together | one law in the read |
| **Q-OTHER** | anything else, or line K fired K-KEPT; `q_O` and `q_V` are the record | another pair of orders |

**Printed beside, deciding no line:** the count of mirror modes and of included ones; `Gamma_b(s)`; at each rung the
median of `O`, of `V`, of `O / V` and of each of the 5 rates over `Gamma_b`; the median angle between `u_1` and
`u_-1`; the six-level form's rates for the same levels; the turn at which the median of `O / V` crosses one, by the
fitted laws.

## 7. What each outcome states

- **The forecast's 3 branches together** (K-WORN, R-TWO-LAWS, Q-TWO-LAWS) state: at its mirror modes the walk gives the light copies two laws.
  The pair that the mirror turns takes a mass that goes as the read's rate times the square of the turn; the three
  it leaves take a mass that goes as the fourth power of the turn over the read's rate. With the heavy copy that is
  three scales from one turn and one read, each step down a square of the turn.
- **The odd pair kept on line K** states: the mirror fixes the read's class on the walk, the odd pair stays massless under a turn, and
  the second light scale waits on what breaks the mirror.
- **One law on line R or on line Q** states: at the mirror modes too, 1 turn gives 1 light scale.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers, and what
  the two laws give against the measured mass ratios is campaign 131's next line, with the mixing (135).

misfits: M-SPINE-UNREAD (section 0: the spine proves what a mirror that fixes the read's class does, and the run
looks at the walk's mirror, which turns the spin), M-PARITY-PROTECT (contacted: the mirror `j -> -j` protects the
odd pair in the theorem; the lines read whether it protects it on the walk, and the plants act across it, P2 by the
zone and P6 by the sign), M-PLANT-OBS and M-PLANT-SECTOR (each plant names its gate or line and its sector, section
4), M-DEVICE-CLASS (contacted: the lines are read on the kernel's WebAssembly, bit for bit with the referee in
kernel mode under G-BITS).

The regime of every number read here: the box of 21, V-C turned along direction 1 by `1/1024`, `1/512` and `1/256`,
the mirror modes with the copies counted from the middle, 512 beats, the read first and then the walk at place 0,
strengths `3/4, 1/2, 1/4`.
