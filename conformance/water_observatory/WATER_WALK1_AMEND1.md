# WATER-WALK-1 amendment 1: gate G2's comparison of line D2's law, of the column's decay, and of two values printed short

Written 2026-12-21 by the instrument's author on branch `water/walk-water-1-instrument`, after gate G2 read RED
(`conformance/water_observatory/water_walk1/gates/g2.tsv`, commit `7d8c8e1e8`) and before any staked read. The stake,
`WATER_WALK1_PREREG.md` (frozen at `2b52f0075`), is not edited. This amendment changes gate G2's criterion and nothing
else. It is a changed criterion, so it goes to the research lead, and it gets an independent read before G2 is rerun.

## What was already seen (all of it)

1. **G2's derivation.** It was written from section 4 alone by an independent author, from a brief that gave no staked
   number (`water_walk_fourier.rs`, `examples/ww_g2.rs`, commit `f991ff3b5`). Its outputs are
   `gates/g2_values.tsv` and `gates/g2_values_plant.tsv`. The instrument's author compared them with sections 3, 5 and
   6 in `gates/g2.tsv`. From the momentum-space map they give every number a line or plant reads: V, R on three arms,
   C2, D on three arms, the four D2 ratios and the column's slopes. All of these agree with the stake within 1e-9.
2. **G1's record**, `gates/g1.tsv`: GREEN, plant convicted.
3. **The implementations agree on test runs.** The kernel tier, the referee and the WGSL layout agree bit for bit on
   small test boxes: random starts near rest, three beats, up to 8 by 6 by 5 sites. One beat of three starts on `64^3` was
   run for timing on all three, and their bytes were compared. The three starts were IND `xyz` `n = 1` in `rho`, the D3Q19
   control the same, and CARRY `xyz` `n = 1` in `Pi_xy`. Nothing was projected, estimated or read from any run. No staked
   start has been run for 16 beats, and no line's quantity has been computed from the instrument.

## What G2 found

G2's rule (section 6): "from section 4 alone ... the referee's momentum-space map of each arm, eigenvalues by QR, gives
every derived value of section 5, the frame-step growth 1.026634 at k = (2 pi 13/64, 0, 0) and the condition numbers,
within 1e-9 absolute". Four kinds of row are not met (`gates/g2.tsv`, the rows marked NOT MET):

**1. Line D2's law.** The stake gives the law's coefficients and its values at the staked wavevectors (3e and 5).

| | stake | independent | difference |
|---|---|---|---|
| IND `A` | 0.525062878 | 0.52505823490 | 4.64e-6 |
| IND `B` | 2.15772569 | 2.1627456037 | 5.02e-3 |
| IND law at `2 pi/64` | 1.0000507085 | 1.0000507125411 | 4.04e-9 |
| IND law at `2 pi/128` | 1.0000030787 | 1.0000030787630 | 6.3e-11 |
| COH `A'` | 0.0770070225 | 0.077007467727 | 4.45e-7 |
| COH `B'` | 0.105616585 | 0.10508322617 | 5.33e-4 |
| COH law at `2 pi/64` | 1.2942251588 | 1.2942251583701 | 4.3e-10 |
| COH law at `2 pi/128` | 1.2942183591 | 1.2942183591326 | 3.3e-11 |

The independent fit is the least-squares fit of `ratio - limit` on `A k^4 + B k^6`, over every integer box size from
192 to 768, with speeds computed in double-double. Over the five box sizes 192, 256, 384, 512 and 768 it gives IND
`A = 0.52505744`, and the law at `2 pi/64` 1.0000507136. The misses at box size 96 are IND `2.06e-9` (stake `2.37e-9`) and
COH `1.18e-10` in magnitude (stake `1.51e-10`).

A least-squares fit's coefficients are not held to 1e-9 by speeds computed in binary64. The derivation's author
measured it: rounding the exact ratios once to binary64 moves `B` by `7e-9` on IND and `2.4e-8` on COH. Speeds from a
binary64 QR of `H` move `A` by up to `8e-9` and `B` by up to `8e-6`. The read of mend 2 reported its own solver losing
accuracy above box size about 400.

The stake's coefficients carry its author's numerical error, and its law at `2 pi/64` on IND is `4.04e-9` from the
accurate law. That is 3 % of the law's staked truncation bound (`1.365e-7`) and 7 % of line D2's margin (`2^-24`).

Line D2's cells in the `prereview` block carry the stake's law values to sixteen digits. Each cell is the law's value
widened by its truncation bound: IND `[1.000050571951718, 1.0000508450038186]` and
`[1.0000030784827392, 1.000003078956788]`; COH `[1.2942251500738384, 1.2942251675387564]` and
`[1.2942183591223115, 1.2942183591526326]`. Each of the four independent law values lies inside its cell. Their
distances from the cells' centres are `4.06e-9`, `4.33e-11`, `4.36e-10` and `4.88e-12`, against the bounds `1.365e-7`,
`2.37e-10`, `8.73e-9` and `1.52e-11`.

**2. The column's slowest decay** (section 5, line E: "The column's slowest mode decays by 0.998645563 a beat").

| map | independent | difference from the stake |
|---|---|---|
| the walled column with the force | 0.99864556409 | 1.09e-9 |
| the walled column without the force | 0.99864556341 | 4.1e-10 |

The stake's figure is the force-free column's. It enters only line E's margin, through `gamma_512 / (1 - decay)`. Both
values give the same bound, `2.15e-8`, to six digits, under the margin `2^-25`.

**3. Two values printed too short for 1e-9.** The frame-step growth is printed as `1.026634`; the independent value is
1.0266337736, which differs by `2.26e-7` and agrees to the six printed decimals. CARRY's sector condition number at
`n = 1` is printed as `1.31`; the independent value is 1.3108, which agrees to the two printed decimals. Read as "at most
1.31" it is `8.1e-4` over. With 1.3108 the bound on C2's ratio is `9.30e-7`, still under the margin `2^-20 = 9.54e-7`.
IND's, COH's and D3Q19's largest condition numbers (1.0627, 1.0749, 1.1604) are under "at most 1.17".

## What changes

G2 compares the independent derivation with the stake as follows. Everything not named here is compared as staked.

1. A derived value printed to nine or more decimals is compared within 1e-9 absolute, as staked.
2. A value printed with fewer decimals is compared to its printed digits, within half a unit of its last digit. This
   covers the frame-step growth `1.026634` and CARRY's condition number `1.31`. A bound, "at most 1.17", is compared as
   a bound.
3. Line D2's law is compared by its value at each staked wavevector, which must lie in line D2's staked cell: the
   `prereview` block's interval for the IND hypothesis and for the COHERENT hypothesis, at `2 pi/64` and `2 pi/128`.
   The coefficients `A` and `B` and the misses at box size 96 are printed and not graded.
4. The column's slowest decay is compared on the force-free column map, which gives the stake's figure. The forced
   map's value is printed beside it.

Nothing else changes: no line, rule, answer, region, cell, margin, plant, or other gate. Line D2's cells stay the
stake's law values with their truncation bounds.

## Next

This amendment gets an independent read, and the research lead rules on the changed criterion. G2 is then rerun with
the same binary and outputs under this criterion. The other gates (G1, G3 to G7) do not depend on G2's criterion and
are run meanwhile. No staked read is taken until G2 reads GREEN.

## Ruling

Accepted by the research lead on 2026-12-21, after the independent read ACCEPT (`WATER_WALK1_AMEND1_READ.md`, commit
`0579bf1dc`). G2 is rerun under this criterion with the same binary and the same outputs; no staked read is taken until
every gate reads GREEN.
