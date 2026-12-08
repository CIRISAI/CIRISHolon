# MOVING-READ-1, amendment 2: the box of step 4 (AS1's deciding read)

2026-12-07. Committed alone, after stages `read-b`, `read-a` at `L = 6` and `barx` were run and before any AS1 quantity
at `L = 12` is computed.

## What was seen (disclosure)

Stage `read-a` (the stake's step 4: "G4 and AS1 on V-C at `L = 6`, place 0, `d = +3`: the three class rates. This decides
A1-ONE") printed: `modes off the cone: 0`; AS1 (i) `0.000e0` and (ii) `inf` over an empty set; AS1 (iii) `0 of 0`. No
rate was computed. The reason is arithmetic: on V-C the walk is `U(3k)`, and on the grid `k_a = 2 pi m / 6` every
`3 k_a` is a multiple of `pi`, so every mode sits on the cone (`U = +-1`) and the set the stake reads is empty. Step 4
at `L = 6` cannot decide anything. Test (b) and bar X were also read (records in `moving_read1_runs/`); they do not
bear on AS1.

## The change

AS1 is staked "on V-C at `L = 6` and `12`". **Step 4's deciding read is taken at `L = 12`**, place 0, `d = +3`, with
every bar, the mode filter (off the cone by `CONE_BAR`), the class rule and the branch table unchanged. `L = 6` is
recorded as empty. The driver's `read-a` stage takes the box size as an argument; nothing else in it changes.
A1-ONE needs, as staked, (i) and (ii) to hold and the class rates to read `(Gamma, 0, 0)` on the modes off the cone;
if the set at `L = 12` is also empty, AS1 is NOT READ and the branch is A1-NONE's "not read" case, reported as such.

## What does not change

Every gate, bar, plant, other read, branch and outcome; amendment 1.
