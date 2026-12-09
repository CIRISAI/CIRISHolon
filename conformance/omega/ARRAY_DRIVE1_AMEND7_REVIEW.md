# Blind review: ARRAY-DRIVE-1 amendment 7 (mode DIAL), draft at `3427dc7f`

2026-12-09. One adversarial review of the draft, before any capture. Read only: the draft, the stake (sections 0 to 3),
amendments 2 and 6, `array_drive1/discover/WALK_FIRST.md`, `kernels/array_walk.cu`, `src/bin/array-walk1.rs`,
`Read.lean`, `Drive.lean`, `ChipLimits.lean`, `CLAUDE.md`. Nothing was run on the GPU.

**Arithmetic used here.** A serial copy of `array-walk1.rs`'s `twin`, in plain `python3 -I` in the session scratchpad
(`sub-array7/walk7.py`), with the same order of operations and one addition: the half-turn of section 2, step 4, after
each sub-tick's shift (inside phase B between the shift and the second coin; after the shift in phase C). It also adds
up the weight that leaves through the two open ends (every publication of position 0's `outL` and position 37's `outR`).
**Validation:** with no half-turn it reproduces `WALK_FIRST.md`'s SYNC table exactly: the front past `1e-12` reaches
the block at tick 239 and crosses it in 176 (none), 128 (slab), 156 (interior), 157 (walls), 176 (far). Event patterns
were drawn from a seeded PRNG (all events fire; two at 50 %; one at 10 %), not from any chip.

## Verdict: RUN AFTER FIXES

The mode is well built in its central step: the half-turn never touches a published value, the twin can replay it bit
for bit from the recorded waits, and the hard-front claim of section 3 holds on every arm and both axes. Five things
must change before the first capture. The largest is not DIAL's own fault: **the medium W's exchange across a wall is
not norm-preserving, so G-D-NORM as written is red in SYNC itself on five of the six arms**, and the 6.7e-16 cited for
it was measured over the first 30 ticks only.

## MUST FIX

**M1. The wall exchange duplicates one amplitude and drops another. Section 3's first bullet is false for every driven
arm, and G-D-NORM goes red at `W_th = infinity`.**
Evidence. `array_walk.cu:56` and `array-walk1.rs:37`: a block position (`tk = 2`) reads an outside neighbour (`tq = 1`)
at `kq = 0` on **both** sub-ticks, so that one `outR` (or `outL`) enters the block twice. The outside neighbour reads
the block at `kq = 1` only, so the block's sub-tick-0 publication toward it is read by no one. The serial copy, SYNC,
with exits counted (inside weight + weight gone through the ends, against 1):

| arm | largest deviation over 800 ticks | first tick past `1e-12` | total at tick 799 |
|---|---|---|---|
| none | `1.5e-14` | never | 1.000000 |
| slab | `1.70e-1` | 239 | 1.020719 |
| interior only | `1.34e-1` | 283 | 0.997132 |
| walls only | `1.14e-1` | 239 | 1.029307 |
| far block | `1.41e-1` | 591 | 1.141133 |
| both | `1.70e-1` | 239 | 1.094054 |

The deviation starts the tick weight first reaches a wall. Amendment 6's G-W-NORM never saw this:
`array-walk1.rs:110-111` sets `tn = (src * c_cells).min(30)` = 30, so the "6.7e-16" in `WALK_FIRST.md` covers ticks 0
to 29, before any weight reaches a wall or an end. This is not `Drive.lean`'s wall rule: `slab_perm` is a bijection,
with the rule `(b - 1, +) -> (b - 2, -)`, `(a, -) -> (a + 1, +)`. Medium W's wall is the read-twice / drop-one exchange,
which is the kind `naive_slab_not_injective` / `_surjective` rule out as a step. Inside a block it leaves its trace in
the record: the cell behind the hard front holds a second path with twice the front's weight (slab, tick 191: front at
cell 225 with `7.97e-59`, cell 224 with `1.59e-58`; in the plain line that cell is exactly zero by parity).
Change, in one pass (recommended): keep medium W's exchange so that step 2's comparison against amendment 6's SYNC
record stands, and
(a) strike "the shift with SYNC's exchange a rearrangement of the cells" and "at every dial setting" from section 3's
first bullet. Write instead that the half-turn keeps every length (`flip_norm`), so DIAL adds no gain or loss to what
SYNC has, and that SYNC's wall exchange in a driven arm reads one publication twice and drops one;
(b) G-D-NORM: in arm none at every tick; in a driven arm, at every tick before the first tick at which the twin's SYNC
run has nonzero weight in a cell next to a wall (printed per arm). In driven arms after that tick, the twin's per-tick
SYNC and DIAL totals (inside + gone) are both printed as reads. The wall acts on different states under DIAL, so the two
totals differ, and neither is a gate;
(c) P6's "G-D-NORM's card-side check (the card's inside weight against the twin's)" names a gate that section 4 does
not define. Either define it in section 4 (card inside weight vs twin inside weight, EXACT, which G-D-BITS already
implies) or drop it from P6. As written, no card-side plant can turn the twin-side G-D-NORM red, because the twin is
never planted;
(d) the record of amendment 6 states G-W-NORM at `6.7e-16` for all arms. That sentence is for the research lead to
correct or archive. This review flags it and changes nothing.
The alternative is a bijective wall in `array_walk2.cu` and its twin (`slab_perm`'s rule). That makes every arm a walk
and DIAL's "a walk at every setting" true. It is a new medium and loses the comparison with amendment 6.

**M2. P4 is an inert plant.** At outer tick 100 the hard front is at cell 133 (position 8) in every arm. Position 9
(cells 144 to 159) is exactly zero until tick 111. Serial copy, P4 as written: the half-turn fires once on `(0, 0)`,
and **0 weights differ** from the unplanted run in arms none, slab, far and both, on axis Z and axis X. The draft's own
sector sentence ("the front passes position 9 before tick 100 in every arm") is false: the front moves one cell a tick
outside a block, and position 9 starts at cell 144, 112 cells from the source.
Change: put P4 at outer tick 200 (any tick from 120 on clears the arrival with margin). Like every plant, print its
in-sector count from the twin: the number of half-turns applied to a cell whose left-mover is nonzero (axis Z) or with
either amplitude nonzero (axis X) at that sub-tick. A plant whose in-sector count is 0 is void and is moved.

**M3. No gate catches a half-turn at the wrong cell, side or moment when the card and the twin share the error.**
The DIAL twin is written as SYNC's twin "with step 4 added", in the kernel's own loop structure. G-D-BITS compares the
card with that twin. G-D-NORM, G-D-CONE and G-D-FRONT are all invariant under *any* on-site unitary at *any* cell
(`flip_norm`; the front argument of section 3 also holds for a half-turn before the shift, on cell 1, or on the
opposite side). So a half-turn applied before the shift, on cell 1, or with the sides swapped passes every gate of
section 4 on both card and twin.
Change: add **G-D-SPEC**, EXACT. (i) A referee step written separately from the twin, from section 2's text, on one
array of 608 cells, not per position. It is compared bit for bit with the twin on fixed synthetic event patterns, in
every arm and on both axes. (ii) A hand-derived case written into the amendment before any code: coin angle 0 (the coin
is the identity), axis X, the source's right-mover, one event at a named outer tick, sub-tick, position and side on the
mover's path. The cell holding the weight at every later tick is stated in the text, and twin and card must match it.
Plant: the twin variant with the half-turn before the shift, which G-D-SPEC must convict.

**M4. No control separates the chip from any source of kicks.** Every read of section 5, "the walk under it", depends
on the chip only through which `(t, k, p, side)` fired. A walk with its coin kicked at random cells is a decoherent walk,
studied in the literature: Brun, Carteret and Ambainis, Phys. Rev. Lett. 91, 130602 (2003); Kendon, Math. Struct. Comp.
Sci. 17, 1169 (2007). Neither is in `PRIOR_ART.md` (searched: "Kendon" returns only Tregenna et al. 2003 on periodic
walks; "decoheren", "Brun" return no decoherent-walk entry). Without a control, a change in the fronts or weights under
DIAL cannot be told from what i.i.d. kicks at the same rate do.
Change: for every capture, two surrogate runs, twin only (no GPU): (i) i.i.d. events at the capture's own firing share
per (position, side, sub-tick parity); (ii) the capture's own fired pattern with its outer ticks permuted within each
(position, side). Every read of "the walk under it" is printed for card, S-i and S-ii. A read is about the chip's
ordering only where the card's value lies outside both surrogates' spreads (the bar for confirmation goes in the
restake under amendment 2). Add `PRIOR_ART.md` rows for decoherent walks before `DIAL_FIRST.md` is written.

**M5. "The chip reads the walk" does not match `read_mixture`, and section 2 claims a Born outcome the mode does not
have.** `read_mixture` says that the read with keep `cos 2 theta` equals the *average* of doing nothing (weight
`cos^2 theta`) and the half-turn (weight `sin^2 theta`), on one real flavour vector (`Read.lean`:5, 67, 70, 263). In
DIAL:
- a capture is one fixed sequence of half-turns, a single unitary history, not a mixture. A read of class `R_n(e)` is
  only the average over many captures, with the events independent of each other and a fixed share;
- the event does not depend on the walk's state. `w` counts polls of a key; no amplitude enters it (`array_walk.cu:60`),
  so the chip holds no record of the walk. In the BARRINGTON line's Born readout the outcome probabilities depend on the
  state (`BARRINGTON_LINE_SUMMARY.md`:40, 53); here they do not. The chip is a source of kicks, not a meter;
- `WALK_FIRST.md` found the SMs' relative paces repeat to one part in three thousand across twenty runs. If DIAL's fired
  patterns repeat the same way, the ensemble is close to one unitary and is no read at all.
Change: title "the chip's waits choose the half-turns (mode DIAL)"; in "The idea", strike "the chip is the bath; its
decision is the recorded outcome". Write that the average over captures of the half-turns at a cell fired with share
`q` is the read about the axis with keep `1 - 2q` at that cell (`read_mixture` with `sin^2 theta = q`), provided the
firings are independent. Add a read: the overlap (shared fired events over the union) of the three repeats' fired sets,
per arm and setting, which says how far the ensemble is from one unitary. Carry over the stake's section-0 sentence:
nothing here concerns anything beyond this card.

## SHOULD FIX

**S1. Section 3's "reached by one path only" is not what happens at a block.** Inside a block the wall's duplicate
travels one sub-tick behind the front (M1's trace). At the far wall the block's sub-tick-0 `outR` is never read, so the
front path is dropped there (slab, tick 255) and the duplicate carries the front on, at the same weight (`4.68e-97` at
cell 352, equal to what the front path would have had). The conclusion stands: both paths are single, all-right paths;
Z leaves a right-mover alone; X moves it to the left-mover slot and the next coin gives `-s` times it back as a
right-mover, which the next shift carries on. Serial copy: **0 ticks of 800 with the hard front off SYNC's**, in 48
patterns (6 arms, 2 axes, 4 patterns). Rewrite the bullet with the two paths.

**S2. G-D-FRONT "at every tick" goes past what section 3 derives.** After the front reaches the last cell (arm none:
from tick 575; the furthest nonzero cell falls back to 606 and stays there to tick 799), the furthest nonzero cell is
reached by many paths. An exact floating-point cancellation there would turn G-D-FRONT red on a correct capture. The 48
patterns showed none. Change: G-D-FRONT on ticks up to and including the arrival at the last cell; after it, print the
count of differing ticks as a read.

**S3. The drive's bit cannot fail on a capture whose gates are green, and it is not the chip's.** G-D-FRONT already
requires the front at every tick to equal SYNC's twin, which fixes the arrival at the last cell. The AND is of two
entries of the host's `ticks` array. Serial copy: arrivals at ticks 574, 510, 510, 446 = `t_0`, `t_0 - 64`, `t_0 - 64`,
`t_0 - 128` in arms none, slab, far, both, under every pattern and both axes. "Arrived by tick `t_0 - 96`" = 478 is the
AND, so the derivation is right. Change: move it from section 5 to section 4 as a printed consequence of G-D-FRONT. Drop
"read as a bit" and "their NAND" from the title and text: next to the BARRINGTON line they read as the chip computing,
and the chip computes nothing here.

**S4. What `w` measures, and the dial built on it.**
- One poll is one volatile load of the neighbour's key (`array_walk.cu:60`), an L2 round trip whose latency depends on
  the SM's distance to the L2 slice. So `w` is wait time in units that differ from SM to SM. Record `clock64` before and
  after each wait (the SMs share one clock) and put the dial on cycles.
- The right-side wait starts only after the left-side wait ends (`array_walk.cu:50`), so side 1's `w` is shortened by
  side 0's. Poll both sides in one loop, or record the order and read the sides separately.
- A block position's second read of an outside neighbour is the same publication as its first (`kq = 0` both
  sub-ticks), so its `w` is 0 and that side never fires at sub-tick 1. This is structure, not chip.
- In a driven arm each position needs its neighbours' same-tick publications, so the whole line runs at the block's
  pace (twice the work per outer tick), and the outside neighbours of a wall wait on the block's second sub-tick every
  tick. "Whether a driven block moves the waits to its walls" is set by the program's schedule before any capture.
  Change: put the threshold on the wait's excess over that (position, side, sub-tick parity)'s D0 median, so the
  program's fixed imbalance fires nothing and only the chip's variation does. Restate that bullet of section 3 as the
  schedule's.
- Spinning loads the line the writer stores to, and the half-turn and the record add instructions, so a capture with
  flips is not D0's timing. Read the realized share, not the D0 share.

**S5. The quantile rule.** Define `Q_x` as the smallest value `v` with at least the share `x` of the nonzero waits
`<= v`. With integer `w` and heavy ties, settings can coincide (all nonzero waits equal 1 gives `Q50 = Q90 = Q99 = 1`,
and `w > 1` never fires, which is SYNC). State that coinciding settings are run once and said so. Print each capture's
realized fired share and label the setting by it. "`W_th = 0` fires on every wait" should read "on every wait with
`w >= 1`".

**S6. P5 and P6's void rule counts raw events.** At position 11, 286 events fall before tick 143, all on exact zeros
(serial copy, all events firing). The plant is live only through the later ones (axis Z: 648 of 1,600 on a nonzero
left-mover in arm none, 1,218 in the slab; 141,938 and 297,650 weights then differ). Use the in-sector count of M2 for
the void rule. P6 at position 13 likewise (the front arrives at tick 175).

**S7. G-D-BITS on weights cannot see a sign.** A half-turn leaves every weight unchanged in the sub-tick it acts. A
wrong sign shows only after interference, so the half-turns of the last outer tick are never checked. Record the final
amplitudes `(R, L)` and compare them bit for bit. Record the fired bit beside `w`, and check `fired == (w > W_th)` on
the card's record (a decision made on a register that is stored narrowed or reset is then caught on its own line).

**S8. G-D-PLACED has no plant** (`CLAUDE.md`, "How a campaign runs", 5). Plant: one position left out of `pos_of_sm`.
G-D-PLACED must read 37 of 38.

**S9. Witness glosses.** `onsite_front_zero` says a support stays put when *every* step is on-site. It does not say
that on-site steps between shifts leave the front where it is. `front_le_reach` with reach 0 for the half-turn gives the
cone (the upper bound). That the front is attained (the lower bound) is section 3's paper argument, not a Lean theorem
(`front_attained` is the plain shift, no coin). Say so in the witness line. `read_mixture`/`flip` act on a real flavour
vector. DIAL acts on amplitudes `(R, L)`: state that Z on `(R, L)` is the half-turn of that vector about its z axis, and
X about its x axis.

**S10. The floor of the front's weight.** At 45 degrees the hard front's weight halves each sub-tick. On this line its
smallest value over 800 ticks is `8.1e-174` (all arms), far above the smallest positive double, `4.9e-324`. The front's
weight `r*r` rounds to exactly `0.0` after about 1,074 sub-ticks of travel. A line longer than about 1,100 cells
(for example `C = 32`) would break G-D-FRONT and the arrival. Fix `C = 16` and the 38 positions as a condition of
section 3.

## Checked and found correct

- **The half-turn never touches a published value.** The publication is a copy taken after the coin
  (`array_walk.cu:40-46`); the half-turn acts on `psi` after the shift; the next sub-tick's coin and publication carry
  it. Card and twin agree when the twin applies it in phase B between the shift and the second coin, and in phase C after
  the shift. The block's sub-tick-0 half-turn reaches the outside neighbour through the sub-tick-1 publication, which is
  the one it reads.
- **The hard front under both axes** (S1): 0 of 800 ticks off SYNC's in 48 patterns, every arm. Under X, no tick is lost
  at the swapped cell. At 45 degrees no entry of the coin is zero.
- **The arrival ticks** (S3): `t_0 = 574`; 510 for slab and far; 446 for both; 542 for interior only and walls only.
  The off-by-one at the walls comes out right: the entering tick gains two cells, the exiting tick one.
- **The cone:** `array-walk1.rs`'s reach recurrence (+2 when the next cell is in a block) matches the dynamics at both
  walls.
- **Replay from `w`:** nothing else that depends on timing enters `psi` in SYNC. `latest[]` is written but read only in
  FREE. Each position needs its neighbours' same-tick publications, so no writer leads a reader by more than one outer
  tick (two slots). Single-tick positions use the even slots only (keys `2t + 1`, slot `2t mod 16`), eight of sixteen,
  still at least four times the largest lead. The ring cannot lap.
- **Arm none conserves weight** to `1.5e-14` over all 800 ticks with the exits counted.
- **Hedge words:** none from `CLAUDE.md`'s list. "appears" on line 53 is literal ("until it appears").

## Not checked

- Anything on the card: the actual waits, their spread and their ties; the memory ordering of the volatile key and
  `__threadfence` protocol beyond amendment 6's 0 of 486,400.
- Whether FP64 subnormal handling on this card is data-independent in time. If it is not, amplitudes could feed back into
  `w`, and that would bear on M5.
- The research lead's words quoted at lines 6 and 7 (no copy in the record searched).
- `B2X_RESULTS.md` beyond its header.
