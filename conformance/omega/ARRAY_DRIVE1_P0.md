# ARRAY-DRIVE-1, phase P0 (the pilot): its commit

2026-12-07. Committed alone, as section 6 requires, before any later phase. Run under amendment 3; amendments 2 and 4
were committed before any block was kept. Records: `array_drive1/p0/` (`p0_commit.json`, `p0_commit.txt`,
`p0_correlation.json`, `p0_blocks.log`); the trials' grids are in the data directory on the machine that ran them.

**Looked at before this commit, and disclosed:** the four void attempts of block 1 and blocks 1 to 9
(`array_drive1/void_look/`), on the research lead's request. The numbers below are computed by `p0-commit`'s frozen
rule on the kept blocks and were not changed by those looks.

## What ran

Ten kept blocks, 60 kept trials, a sensor on every one of 76 SMs. Fifteen blocks attempted: block 1's first four
attempts void under the two clauses amendment 3 then changed; block 9's first attempt void when the card reached
87 C, its thermal slowdown began switching the clock by 5 %, and the block ran past its limit (its summary written by
hand from its trial records, marked so). Blocks 9 and 10 were run after cool-downs to 72 C.

## The reads

| read | result |
|---|---|
| clock-void rate `q` | `0.208` per trial attempted (16 of 77); 15 of the 16 are in the two void episodes above; 1 of 60 first attempts in kept blocks. **Above 10 %: by Q4 the rule returns to the research lead before any driven arm** |
| block-void rate `b` | `0.065` per trial; projected MAIN voided blocks `18` against a cap of 10 |
| layout (section 5 ii) | **criterion failed at `k = 6` and `k = 7`: L1 stands**, A-ORDER and A-FAR named. It fails on one clause only, clusters of at least four SMs. Every cluster is far above its surrogates (`z` from 524 to 16,880) and the odd-block and even-block clusterings agree exactly (adjusted Rand index `1.000`) |
| front-timing method | fallback: no sensor's step was resolved (0 outside-left, 0 inside) |
| **G-WAVE** | **RED**: rank correlation of onset against position `-0.12` against the shuffles' 99th percentile `0.66`; regression on distance `p = 0.28`; 6 of the 12 outside-left sensors needed have a defined time |
| lines SPEED and REFLECT | **NOWAVE (not read)**; their floors are not computed; MAIN is not run |

## What the correlations show (printed; no branch reads it)

The SMs fall into the same clusters in both halves of the data:

- the four source SMs, `0 to 3`;
- `12 13`, `34 35`, `48 49`, `62 63` together;
- `26 27`, `54 55`, `68 69`, each pair by itself;
- the remaining 58, which at `k = 7` split into two groups of 32 and 26.

Every cluster is made of adjacent pairs `(2k, 2k + 1)`, and the pairs that stand apart sit 14 apart (`12, 26, 40?, 54,
68` and `34, 48, 62`). The sensors' shared timing follows the chip's own grouping of SMs in twos and in blocks of
fourteen. That is a spatial structure, reproducible to the last SM, in the correlations, where the response to the
source's pulse shows none.

## What follows

SPEED and REFLECT are not read on the bare sensors. NULL, REF, INJ-CAL, CHAR and BUILD still run under the stake, and
amendment 2's discovery phase and amendment 4's medium run under their own rules. `q` returns to the research lead.
