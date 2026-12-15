# CARRY-WALL-1: results

**`8 pi` imposed at the wall's cutoff `M_s`, with `alpha_s(M_Z)` freed, has no root at any of the 3,851 survivors:
line WALL fires WALL-NO-ROOT at 3,851 of 3,851, and the campaign's statement is STATEMENT-NONE. Every survivor's
floor lies above `8 pi = 25.1327`: `F` from `25.3554` to `26.7191`, median `26.1997`, the narrowest margin `0.2227`
(survivor 0, the shortest lifetime). The forecast is met.**

Stake: `CARRY_WALL1_STAKE.md`, frozen at `5af8892a`; amendment 1, `CARRY_WALL1_AMEND1.md`, committed alone at
`8667c7d3`. Instrument: `holon-unify` example `carry_wall1.rs` at `30013ad3` (amendment 1). Campaign 136, the
gauge-couplings row. Records: `carry_wall1_runs/`.

witness: `CIRISHolon.ForceWholeCarry.b_zero`
witness: `CIRISHolon.ForceWholeJoin.chain_first_order`

## What the read fixes

The whole fixes the unified coupling where the sixteen are one multiplet. TRIPLET-C1's wall picture puts a tower of
thresholds between `M_c` and `M_s`, and across it `1/alpha` at `M_s` is at least `25.3554` for every survivor. So in
that picture `8 pi` is not the coupling at the wall's cutoff. HALF-1 reads `8 pi` at the horizon's meeting scale
`M* = 1.3529e16` GeV and finds both other couplings inside the `1 %` rule there (`sin^2 theta_W = 0.231962`,
`alpha_s = 0.117392`). The carry's end is the meeting scale (`conformance/unify/GAUGE_CARRY_PAID.md` on
`unify/gauge-carry-paid`).

## The read

Made twice under amendment 1, in order, with identical bytes: `READ.txt` and `READ_again.txt`, 3,864 lines each,
sha256 prefix `0b98fe75bdc3dbe4` both, exit status `0` both (`READ_RC.txt`).

| line | branch | count | forecast | met |
|---|---|---|---|---|
| WALL at `8 pi` | WALL-NO-ROOT | 3,851 of 3,851 | WALL-NO-ROOT at the three representatives and at most survivors; WALL-HIGH where `F < 8 pi` | met: no survivor has `F < 8 pi`, so no WALL-HIGH line is owed |
| WALL at `8 pi` | WALL-MET, WALL-HIGH, WALL-LOW, WALL-REFUSED, WALL-NOT-READ | 0 each | WALL-LOW unreachable | met |
| PROTON | PROTON-NOT-READ | 3,851 of 3,851 | not forecast | (no wall root) |
| statement | STATEMENT-NONE | | | |

The representatives, first in the read, each WALL-NO-ROOT:

| representative | index | `T_SUSY` (GeV) | `F` | `F - 8 pi` | stake's hand floor | `alpha_s` at the floor |
|---|---|---|---|---|---|---|
| median lifetime | 2576 | 714.1 | 26.3281 | 1.1954 | 26.330 | 0.118890 |
| shortest lifetime | 0 | 528.9 | 25.3554 | 0.2227 | 25.359 | 0.121451 |
| longest lifetime | 3850 | 1565.1 | 26.7191 | 1.5864 | (refused at C1) | 0.117428 |
| lowest `T_SUSY` | 838 | 522.3 | 25.9991 | 0.8664 | 26.004 | 0.120207 |
| highest `T_SUSY` | 396 | 1722.1 | 26.2393 | 1.1065 | (refused at C1) | 0.117623 |

The two-loop floors lie within `0.005` of the stake's one-loop hand arithmetic.

## The floors (`floors.tsv`, committed at `000b5aa2`)

3,851 of 3,851 evaluated: minimum `25.3554`, tenth percentile `25.9602`, median `26.1997`, ninetieth percentile
`26.3913`, maximum `26.7191`; below `8 pi`: none. `F - 8 pi` runs from `0.2227` to `1.5864`. The strong coupling
at the floor runs from `0.117206` to `0.121557`. Of the survivors, 3,649 are C1-rooted and 202 refused at C1
("no tower: `M_HC > M_G`"); the floor is printed for all of them.

## Printed beside, deciding nothing

- Line WALL at the half read in MS-bar: target `25.2654` (SU(5)) WALL-NO-ROOT at 3,851; target `25.3449` (SO(10))
  WALL-NO-ROOT at 3,851. The lowest floor sits `0.0105` above the SO(10) target.
- The same solve with `sin^2 theta_W` freed and `alpha_s` at `0.1179`, at the median, shortest-lifetime and
  lowest-`T_SUSY` representatives: refused at both ends of the bracket ("cutoff above the Planck mass"; "no tower:
  `M_HC > M_G`").
- The other identification, `g_5^2 M_s = 1/2`: `1/alpha_4 = 4 pi^2 x >= 39.4784` for `x > 1`; no root.

## Gates and plants

Gates under amendment 1 (`GATES_AMEND1.txt`): **ALL GREEN**, exit status `0`.

| gate | read | result |
|---|---|---|
| G-REPLAY | the five representatives against `TRIPLET_C1_RUN.txt` lines 7 to 11 | five rows equal: green |
| G-C2B | `alpha_s` at the median, `x = 10` and `100` | `0.1133`, `0.1087`: green |
| G-EIGHT | the target's bits | `0x403921FB54442D18`: green |
| G-ROOT | control target `27.0` at the median | root `x = 1.444548`, residual `0`, `D = -2.2e-12`, `alpha_s = 0.117405` (stake: near `1.445`): green |
| G-ERR | precondition, then every `Err` inside the table | precondition met; the median's line WALL-NO-ROOT: green |
| C-MONO (check) | the control's bisection points, sorted by `x`, bound `2.2e-9` | monotone |

Plants, each convicting its gate or check:

| plant | fault | convicted by |
|---|---|---|
| P-REPLAY | the median's `T_SUSY` `714.1` to `721.2` | G-REPLAY: the row DIFFERS, `1/alpha` `26.776120` against `26.774046` |
| P-C2B | `x = 9` for `x = 10` | G-C2B: `0.1137` against `0.1133` |
| P-EIGHT | the target `25.13` | G-EIGHT: bits `0x40392147AE147AE1` |
| P-ROOT | four halvings | G-ROOT: residual `0.215` |
| P-ERR (amendment 1) | one survivor's `m_S = -1` | G-ERR: precondition FAILED, exit status `1` |
| P-MONO (amendment 1) | the control's last point negated | C-MONO: NOT MONOTONE |

Before amendment 1 (`GATES.txt`, `PLANT_err.txt`): every gate green, C-MONO not monotone on the unplanted control
from solver noise at `1e-13`, and P-ERR routed to a listed refusal. Amendment 1 set C-MONO's bound and G-ERR's
precondition; no line WALL was read before it.

## What is owed beside it

The stake's section 7: the brane kinetic terms and the coupling at `M_c` (identifications 2 and 3), the content above
`M_s`, the partner scale (88, 131), and the walk's matching constant to the DR-bar coupling.
