# RANK-RATIO-1 results: all eight lines R-NOT-READ; the light levels cross, and the even start is not the lighter

2026-12-13. Campaign 131. Stake `RANK_RATIO1_STAKE.md` (frozen `e21d0f4e`), amendment 1 (`RANK_RATIO1_AMEND1.md`,
`a416855d`, its citations fixed alone at `bcc30a74`). Branch `unify/rank-ratio1-run`. Lane R's kernel `kernel.wasm`
`6e83934a..0481` through `mr1_run.mjs` `ce93adce..a5be` at 2 threads; the referee stage `br3ref` (built from
`kernel/s1x-br3` at `800db5c0` with `nocone=1` added for P-COUNT, binary `5492e85e..`) and `br1ref` (`f28aae44..`); the
form `six_spin/sixspin_box.mjs`; the host `rank_ratio1_runs/tools/ratio_host.mjs`. Every job ran through `grace-sched`,
one at a time, under `nice -n 19`. Logs in `rank_ratio1_runs/logs/`.

## The finding

**Every line fires R-NOT-READ.** The stake's first branch takes every line, for two reasons, both staked:

| line | branch | why |
|---|---|---|
| `E3O2-A`, `E3O2-B`, `E3O1-A`, `E3O1-B` | **R-NOT-READ** | G-SAME red for `e_3`: its fourth-order law holds at 36 of 72 modes on the box of 15 and 36 of 108 on 27 (median `p` `3.447`, `3.906`, `2.901` on 15, 21, 27), and its content name is none on 15, the middle copy on 21, the edge copy or none on 27 |
| `E2O2-A`, `E2O2-B` | **R-NOT-READ** | at the box of 15, strength `1/2`, 18 of 72 modes enter: the even start is not lighter than the odd (`G_e < G_o` fails at 54 of 72) |
| `E2O1-A`, `E2O1-B` | **R-NOT-READ** | at the box of 15, strength `3/4`, 18 of 72 modes enter (`G_e < G_o` fails at 54 of 72) |

The Standard Model band set gives the same branch on every line. No `R`, slope `tau`, `rho`, `sigma` or crossing rate is
read: the stake reads them only on a line past R-NOT-READ.

**What the outcome states, in the stake's words:** "the line takes no read; the gate or cell is printed." The E2 lines
stop on the stake's per-mode mass order (finding M2 of its review): with `e_2` as the first family and the odd pair as the
second, the first family is lighter than the second at fewer than half of the modes in some cell on the box of 15, under
both readings of a rate.

**The entering counts** (modes where both starts are one rate at all three turns and `G_e < G_o` at all three, of 72,
108, 108):

| line | box 15: `3/4`, `1/2`, `1/4` | box 21 | box 27 |
|---|---|---|---|
| `E2O2` | 54, 18, 0 | 90, 72, 18 | 72, 54, 36 |
| `E2O1` | 18, 0, 0 | 63, 18, 18 | 45, 36, 36 |
| `E3O2` | 36, 36, 18 | 108, 108, 72 | 72, 72, 18 |
| `E3O1` | 36, 18, 18 | 99, 72, 18 | 18, 0, 0 |

**The finding recorded in any branch (amendment 1, section 4): the light levels cross.** As the strength and the turn
vary, the odd pair's rates rise with the read's rate and the even three's fall, and the order of the named levels by rate
changes. Of the 9 cells of each box, the order differs from the order at turn `j = 0`, strength `1/2` at **7 cells on
the box of 15, 5 on 21 and 5 on 27**. At `j = 0`, strength `1/2` the order (lightest first) is middle, pair 2 even,
pair 1 odd, pair 2 odd, edge on 15 and 21, and middle, pair 1 odd, pair 2 even, pair 2 odd, edge on 27; at `j = 2`,
strength `1/4` it is pair 1 odd, pair 2 odd, middle, pair 2 even, edge on 15 and 27. The entering counts above are this
crossing read through the mass order: the even start is lighter than the odd mostly at the stronger reads.

**Beside, deciding nothing:** the odd pair's second over first, at the middle turn and strength `1/2`: `3.9927`,
`4.0053`, `3.9996` on 15, 21, 27, against `4` (`MirrorSpin.second_is_four_times_first`). The form's heavy level's rate
over `Gamma_b`: `1.21611`, `1.20201`, `1.16644`. `e_1`'s median `p`: `3.621`, `2.629`, `3.359`.

## Gates and plants

| gate | read | plant |
|---|---|---|
| G-COUNT | `0, 72, 0, 108, 108` mirror modes on 9, 15, 18, 21, 27 | P-COUNT (the cone exclusion dropped): 144 on 27, CONVICTED |
| G-ZERO | the 5 sector starts keep their weight at every mode of every box at every strength, largest `1.739e-13` against `6.821e-12` (box 15) | P-ZERO (the diluted read, box 21): fails at 108 of 108, CONVICTED |
| G-HEAVY | the kernel's `F_b(1)` equals `(1 - c w)^2 + t w^2 s^2` at every mode of every box at every strength, largest difference `1.110e-15` (bars `1.33e-14`, `1.87e-14`, `2.40e-14`); `w L / 3 = 1` and `3 s^2 = 1` to twelve figures; `Gamma_b` the same at every mode | P-HEAVY (`B_1`'s `F(1)` as `b`'s): passes at 0 modes, CONVICTED |
| G-EVEN | green on 15, 21, 27 at the 3 turns | P-EVEN (branch Z's levels): fails at 108 of 108 at each turn, CONVICTED |
| G-TURN | 0 of 5,184, 7,776, 7,776 requests differ on 15, 21, 27 | P-TURN (all 3 directions): CONVICTED |
| G-BITS | 96 of 96 series bit for bit on each box | P-BITS (the turn moved by `1e-9`): 96 of 96 differ on each box, CONVICTED |
| G-REPLAY | MIRROR-1's five box-21 tables reproduced on their canonical digests, 5 of 5 | P-REPLAY (one bit flipped): CONVICTED |
| G-FORM-PIN | `sixspin_box` at `L = 21`, token step 54, reproduces `sixspin.txt` (`340bcadb..`) and `kept_branch.txt` (`87171158..`) byte for byte | P-FORM-PIN (`2L + 1` momenta): CONVICTED by the stake's own test, the output does not equal the record's. The kept half prints other numbers (`09bbad5d..`); the form half stops on the copy index past the sixth and prints nothing (`e3b0c442..`, the empty digest): a crash, not a wrong number |
| G-ONE | every light start one rate at more than half of the modes, 27 of 27 cells | P-ONE (`o_1`'s series replaced by `b`'s): G-ONE fails, CONVICTED |
| G-SAME (law half) | `o_1`, `o_2`: `p` in `(1.5, 2.5)` at 72 of 72, 108 of 108, 108 of 108; `e_2`: fourth at 72 of 72, 90 of 108, 72 of 108; `e_3`: fourth at 36 of 72, 90 of 108, 36 of 108 | P-SAME (`e_2`, `e_3` swapped on 27): G-SAME for `e_2` fails, CONVICTED |
| G-SAME (label half, amendment 1) | `o_1` named pair 1 odd, `o_2` pair 2 odd, `e_2` pair 2 even, at 9 of 9 cells on every box; `e_3` unnamed or named otherwise | P-LABEL (`o_1`'s and `o_2`'s names swapped at one cell): G-SAME fails for both, CONVICTED |
| G-FORM | the form's nearest light level over the kernel's rate, medians `0.97198` to `1.03169` at 27 of 27 cells, inside `[0.875, 1.125]` | P-FORM (a plus for the minus in the cluster form): the rows move past `0.125` at 108 of 108 modes, G-FORM fails, CONVICTED |

**The line plants** P-TAU, P-RHO, P-SIGMA and P-CROSS act on read lines. No line is read, so each is **not applicable**.
Their first pass printed CONVICTED with no line to act on; the host was fixed to print NOT APPLICABLE and they were rerun
(the first logs are kept in the branch's history).

**Amendment 1.** The label half as frozen named a level by its rank in rate order and went red for all four starts:
rate order stops naming a level where the levels cross. The lead ruled it a fault in the gate's definition. The
amendment names a level by its content (pair 1 even or odd, pair 2 even or odd, middle, edge), with the margin `theta^2`
from G-EVEN's angle at the cell, and changed nothing else.

## The read made again

The second read reran every lane table of the three boxes (G-ZERO's and the 27 cells'), in order, into a second root,
and compared each table with the first on its canonical digest (rows sorted bytewise): **12 of 12 tables equal on
every box, 36 of 36** (`logs/second_check.txt`; the driver's `join` warned on unsorted lists and gave the same count,
`logs/second.txt`).

## A finding beside the lines

**The spin vectors' angle is not `eps L`.** G-EVEN's median angle between `u_1` and `u_-1` at equal `eps L`:

| box | `eps L = 0.020508` | `0.041016` | `0.082031` |
|---|---|---|---|
| 15 | `1.3304e-2` | `2.6602e-2` | `5.3151e-2` |
| 21 | `2.0637e-2` | `4.1279e-2` | `8.2597e-2` |
| 27 | `1.0689e-2` | `2.1378e-2` | `4.2753e-2` |

The angle is `eps L` to the printed digits only on the box of 21, where the stake took it. On 15 and 27 it is `0.649` and
`0.521` of that.

## What is owed

- The light families' masses on the centred branch, read with a pairing whose mass order holds: with `e_2` and the odd
  pair the first family is not the lighter across the strengths read. Campaign 131's next stake, with this read's
  entering counts and crossing cells before it.
- The effective turn across boxes: the spin vectors' angle at fixed `eps L` differs by box (the table above).
- The read's own rate (campaigns 44, 38, 139, 130, 136; MOVING-READ-1's T5), which sets where the levels cross.

## The regime of every number here

V-C turned along direction 1 by `+eps`, `eps_j(L) = 21 x 2^j / (1024 L)`, `j = 0, 1, 2`, branch C (copies `-3 .. 2`); the
boxes of 15, 21, 27 and their 72, 108, 108 mirror modes; 512 beats, the read first and then the walk at place 0, channel
(a), strengths `3/4, 1/2, 1/4`, token tracks `24 b mod 30`, `12 b mod 42`, `0`; light rates over beats 64 to 512, the
heavy rate over beat 1 at `eps = 0`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT, M-VOLUME-SCALE, M-BARE-CHARGE, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is named with its gate, its sector and its failing number above; the line plants
  are stated not applicable, not convicted.
- M-PARITY-PROTECT: the mirror's parity names the levels (amendment 1); the read takes the walk's inexact mirror.
- M-VOLUME-SCALE: the lattice's size enters through three boxes; no single box is taken as the answer.
- M-BARE-CHARGE: "charged leptons" names a sector; no charge is read.
- M-PROVENANCE-OVERREACH: each digest names what it digests.
- M-DEVICE-CLASS: the lines are on the kernel's WebAssembly, bit for bit with the referee under G-BITS; no device class.
