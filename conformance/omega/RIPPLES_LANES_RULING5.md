# RIPPLES lanes, ruling 5: G-BIT gains pins at block size four, where G-BIT-P's re-association shows, and G-BIT-P must convict there

COMMITTED 2026-12-09, alone, by the lead session, after RIPPLES-2's G-BIT ran green and its plant G-BIT-P was missed, and
before any read of RIPPLES-1 or RIPPLES-2 that waits on G-BIT. It follows the research lead's rulings 1 (item 2) and 4: a
plant that cannot fail on the pins as bound is replaced, so that the gate tests what its stake states. It is reported to the
research lead the same day, and he may overrule it. **No branch, edge, bar or prediction of RIPPLES-1 or RIPPLES-2 moves.**
G-BIT keeps every pin it has and its EXACT bar, and gains pins.

witness: none (a ruling on one gate's pins and its plant; it states no Lean claim and moves no read).

misfits: M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS.
- **M-PLANT-SECTOR, M-PLANT-OBS.** G-BIT-P's carrier is the device lane of each stake; it is nonzero in the aligned groups that
  round differently under the two associations, counted and printed per tree, and it is observed on the added block-size-four pins.

## What was already seen

- RIPPLES-2's G-BIT on lane D's device against the kernel: GREEN, 757 records, 0 differing in bits, 0 guard flags
  (`conformance/omega/ripples2_runs/gates/G-BIT.txt`, commit `4341413f`).
- G-BIT-P as ruling 1 item 2 defines it (every aligned group of four among the first `2^10` strings of the `j = 3` tree
  combined as `(s0 + (s1 + s2)) + s3`), planted on the device: MISSED. The planted device equals the kernel on all 757 pins.
- Why, from the scratch probe recorded in the same file: of the 256 aligned groups, 139 are nonzero and 28 round differently
  under the two associations. Each difference is below one ulp of the running sums of the `2^10` block, so it vanishes in the
  block sum: block 0 reads `0.019571933902352286` certified and planted. At block size four, one aligned group per record,
  the two differ: `1.8233334285932028e-5` certified against `1.823333428593203e-5` planted.
- RIPPLES-1, off its staked point (`L = 48`): lane C's groups round differently in 2 to 85 of 256, and the `2^10` block sums
  are equal in 5 of 6 families; one state's differ.
- RIPPLES-2's other gates of step 6 are green and its 13 other plants convict (G-CONE's two counted apart). The walk's raw
  digit sums are committed alone (`5768bf2f`). No host has read them into a staked line.
- RIPPLES-1: the gates read so far are green with their plants caught (`ripples1_runs/gates/`); C-7's outputs, which are
  G-R's and line R's read, are computed and committed alone (`d4a303fd`). No other staked read of RIPPLES-1 has been taken.

## The fault

Ruling 1 item 2 made G-BIT-P a re-association and named its sector: "the pins whose groups round differently under the two
associations". G-BIT's pins are sums over `2^10` terms. A group's rounding difference is at the last bit of a sum of four
terms, and the block's running sums are larger, so the difference is absorbed before the pin is formed. The plant is nonzero
in its groups and zero on the pins. As bound, G-BIT cannot see a device that sums in a different order at this depth, and
that is the device fault G-BIT exists to catch.

## The ruling

1. **G-BIT's pins gain, in both stakes, the same first `2^10` terms read at block size four**: 256 records per tree, each
   one aligned group of four terms. RIPPLES-2: the first `2^10` strings of the `j = 3` tree. RIPPLES-1: the first `2^10`
   summands of each pinned family, the families G-BIT's pin list already names. G-BIT is EXACT on these as on every other
   pin: the device equals the kernel in every bit.
2. **G-BIT is run again on the full pin list and must be green before its plant counts.**
3. **G-BIT-P is unchanged as a fault** (ruling 1 item 2) **and must convict on the added pins.** For each tree the referee
   prints how many of its 256 groups round differently under the two associations. The plant convicts when G-BIT turns RED
   on at least one added pin of every tree whose count is not zero. A tree whose count is zero lies outside the plant's
   sector and is printed as such. If the count is zero for every tree of a stake, the plant is recorded as MISSED for that
   stake and this ruling has failed there.
4. **The pins at `2^10` stay.** The plant's result on them is kept in the record as a control, with the reason above. It no
   longer decides whether the plant convicts.

## What moves

G-BIT's pin list in RIPPLES-1 and RIPPLES-2 (pins added, none removed), and the pins on which G-BIT-P must convict. Lanes C
and D, their kernel, their pins of certification and every other gate and plant stand. The reads that wait on G-BIT are
taken only after item 2 is green and item 3 convicts, in each stake.
