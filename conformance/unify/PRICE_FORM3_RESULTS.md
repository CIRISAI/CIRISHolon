# PRICE-FORM-3 results: NOT-32/9

2026-12-31. Campaign 128. Stake `PRICE_FORM3_STAKE.md`, frozen at `7e8293c9`. Instrument at `64d0301c`, its driver at
`8e457698`. The run was made from `8e457698` with no uncommitted change, on the certified kernel (digest
`f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac`) run as WebAssembly under Node, four threads on four
cores of a CPU, while PRICE-FORM-2's queue was halted between its cells C12 and C15. Records: `price_form3/` (`runs/`,
`plants/`, `READ.txt`, `TIMES.txt`), committed as the run wrote them (`912dbaf1`).

**Branch: NOT-32/9.** On the frame's own cut P the band integral, with the stencil and the node count taken to their
limits, reads `I_hat = -6.1357743003560` against `I* = -(16/9) pi ln 3 = -6.1358085248412`. The coefficient is
`A_hat = 3.555535723278` against `32/9 = 3.555555555556`: `delta = 1.98323e-5`, `E_A = 2.33774e-8`,
`delta / E_A = 848.353`. Every instrument gate is green, both model gates are green, and all 19 plants read as stated.
The price at `A_hat` is `0.0205143010` for each unit of coupling, on this cut, on light's first band; at `32/9` it
is `0.0205144390`, higher by `1.380e-7`. `E_A` is `1.6e-10` in the price.

The stake's prediction, the research lead's, was IS-32/9. Its `expected`, a check of scratch readings, was NOT-32/9
with `delta` near `1.98e-5`.

## The cells

Ten cells, `30,363,648` points. At every point the kernel's ten outputs equal those of the referee's `point` in kernel
mode, bit for bit.

| n | fac | points | `I`, the mean of the three axes | its bits | largest minus smallest axis | points differing |
|---|---|---|---|---|---|---|
| 20 | 1/4 | 1,344,000 | `-6.1357743401510` | `c0188b086dba568f` | `9.30e-10` | 0 of 1,344,000 |
| 20 | 1/8 | 1,344,000 | `-6.1357743421401` | `c0188b086ddc82e0` | `5.53e-11` | 0 of 1,344,000 |
| 24 | 1 | 2,322,432 | `-6.1357737559440` | `c0188b084685bd2b` | `2.39e-7` | 0 of 2,322,432 |
| 24 | 1/2 | 2,322,432 | `-6.1357742560131` | `c0188b086814dc4b` | `1.50e-8` | 0 of 2,322,432 |
| 24 | 1/4 | 2,322,432 | `-6.1357742876942` | `c0188b086a352338` | `9.50e-10` | 0 of 2,322,432 |
| 24 | 1/8 | 2,322,432 | `-6.1357742896778` | `c0188b086a5736e9` | `7.95e-11` | 0 of 2,322,432 |
| 28 | 1/4 | 3,687,936 | `-6.1357743051717` | `c0188b086b616613` | `9.12e-10` | 0 of 3,687,936 |
| 28 | 1/8 | 3,687,936 | `-6.1357743071521` | `c0188b086b836c0d` | `5.96e-11` | 0 of 3,687,936 |
| 32 | 1/4 | 5,505,024 | `-6.1357742982463` | `c0188b086aea6ba7` | `7.61e-10` | 0 of 5,505,024 |
| 32 | 1/8 | 5,505,024 | `-6.1357743002242` | `c0188b086b0c6685` | `1.79e-10` | 0 of 5,505,024 |

The sums are compensated. The largest difference between a plain sum and the compensated sum on an axis is `1.60e-12`.

## The estimator

| n | `S(n)` | its bits |
|---|---|---|
| 20 | `-6.1357743422727` | `c0188b086ddeca19` |
| 24 | `-6.1357742898100` | `c0188b086a597c7d` |
| 28 | `-6.1357743072842` | `c0188b086b85b0b7` |
| 32 | `-6.1357743003560` | `c0188b086b0eaa72` |

The three axes' `S(32)` are `-6.1357743003108`, `-6.1357743004839` and `-6.1357743002735`.

| term | value | how it was formed |
|---|---|---|
| `E_n` | `2e-8` | `abs(S(32) - S(28)) = 6.928e-9` is under `nu`, so the term is `nu` |
| `E_st` | `1.3186e-10` | `abs(I(32, 1/8) - I(32, 1/4)) / 15` |
| `s_ax` | `2.1042e-10` | largest minus smallest of the three axes' `S(32)` |
| `nu` | `2e-8` | the floor |
| `E_I` | `4.03423e-8` | their sum |
| `E_A` | `2.33774e-8` | `0.5794762893 E_I`, against `E_dec = 1e-6` |

`delta = 1.98323e-5` is above `2 E_A = 4.67548e-8`, and no gate is red, so branch 4 fires and branches 1 to 3 do not.

## Instrument gates, all green

| gate | what was read | bar |
|---|---|---|
| G1 (i) | the kernel's digest is the certified one on 10 of 10 cells | equal |
| G1 (ii) | the referee of this run wrote `pinsl2.json` (`450218a7...`) and `pinsl2j.json` (`e3477620...`) again, each equal to the committed file | equal |
| G1 (iii) | 0 of `30,363,648` points differ; the count compared is the cell's on 10 of 10 cells | 0 |
| G2 | the host's list digest is the referee's at each of the four node counts; every cell has `168 n^3` points; 0 outputs are not finite; every worker's kernel reads back the cell's `fac_k` and `fac`; 0 refusals | exact |
| G3 | the largest half-trace is `7.38e-15`, `7.53e-15`, `7.44e-15`, `7.58e-15` at 20, 24, 28 and 32 nodes; 0 radii are NaN | `1e-13` |
| G4 | the volume is `4.959683180807` on every cell, `8.07e-10` from the constant | `1e-8` |
| G5 | the largest principal value is `9.43e-17` | `1e-10` |
| G6 | C1 is within `4.46e-13` of its exact value, C2 within `1.98e-14` of zero, C3 within `4.85e-12` | `1e-8` |
| G7 | 19 of 19 plants read as stated | all |

The list digests are `f21a8997...` at 20 nodes, `d1a32659...` at 24, `e4ebaf17...` at 28 and `56fea234...` at 32, with
249,600, 414,720, 639,744 and 933,888 directions. `READ.txt` holds every gate line of every cell. Its line `ARITH`,
green on 10 of 10 cells, says the host's sums equal the referee's sums of the same outputs; it is outside the stake's
gates.

## Model gates, both green

- **M1 ST.** On the arm at 24 nodes, `[I(1/2) - I(1/4)] / [I(1) - I(1/2)] = 0.06335` (steps `3.168e-8` and `5.001e-7`),
  inside `[1/24, 1/12]`. The second ratio is waived: its later step, `1.984e-9`, is at or below `nu`. One ratio of two
  is formed.
- **M2 NODE.** `abs(S(28) - S(24)) = 1.7474e-8` against `abs(S(24) - S(20)) / 2 = 2.6231e-8`, and
  `abs(S(32) - S(28)) = 6.928e-9` against `abs(S(28) - S(24)) / 2 = 8.737e-9`. Each left side is at or below `nu`, and
  the read records each as met by the floor. Each inequality also holds as written. The node steps alternate in sign:
  `+5.246e-8`, `-1.747e-8`, `+6.928e-9`.

## Plants, 19 of 19

| plant | what was read |
|---|---|
| Q1 | G2 red, `1,336,000` points where `1,344,000` are expected; G4 red, the volume short by `1.72e-2` |
| Q2 | G3 red at direction 0, `abs(s) = 1.509e-6` |
| Q3 | G2 red on the digest; one byte of the list differs |
| Q4 | G2 red on the header, `fac_k` 2 read back where the cell's is 3; with the read-back spoofed, G1 red, `1,344,000` points differing |
| Q5 | G1 red on the digest (`1d9a50bd...`), the same build unplanted giving the certified digest; with the digest check off, G1 red on the bits, `1,343,652` points differing |
| Q6 | G6's line for C1 with the hidden slow mode is red at 32 nodes, `2.967e-4` from its exact value |
| Q7 | IS-32/9, with both M1 ratios and both M2 inequalities formed |
| Q8 | NOT-32/9, `delta / E_A = 632.578` |
| Q9 | M1 red, both ratios `0.25000`: NOT-PINNED |
| Q10 | M2 red on both inequalities: NOT-PINNED |
| Q11 | NOT-PINNED at `delta = 1.500 E_A`, NOT-32/9 at `2.500 E_A` |
| Q12 | `s_ax = 2.000e-6`, `E_A = 1.1903e-6` above `E_dec`: NOT-PINNED; with `s_ax` left out of `E_I` the same cells read IS-32/9 |
| Q13 | G1 red on the bits, `1,335,728` of `1,344,000` points differing |
| Q14 | G1 red: one byte differs between the committed `pinsl2.json` and the copy |
| Q15 | G5 red, the three principal values `7.85e-3`, `-3.93e-3`, `-3.93e-3` |
| Q16 | NOT READ |
| Q17 | no branch is printed: the cell at 28 nodes and `fac` 1/8 is absent |
| Q18 | G6 red on C1, `0.909` from its exact value; G2's count and G4 green |
| Q19 | M1 red, the earlier step `1.0e-9` at or below `nu` and the later `1.0e-6` above it: NOT-PINNED |

The device plants are on the cells at 20 nodes, and Q6 at 32. `plants/DEVICE.txt` and `plants/SYNTHETIC.txt` hold every
line.

## Cost

| step | wall time |
|---|---|
| the referee's pins | 198 s |
| the lists and the gates a list alone decides | 15 s |
| the ten cells and their twins | 2,073 s |
| the plants | 1,490 s, of which Q13's twin is 1,258 s |
| the read | under 1 s |

`3,776` s of wall time in all, `62.9` minutes, and `4.12` core-hours of processor time. Ruling 1 states the cost as
under one hour of four cores. The run took `2.9` minutes more. Q13 is a third of it: the referee's planted sine reads
its constants by name at every call.

## A second forming of the read

`price_form3/check.mjs` forms the estimator, the model gates and the branch again from the cells' hexadecimal bits. It
is written from the stake's text and not from the instrument's code, and it is outside the stake's gates. Its output is
`price_form3/CHECK.txt`: the bits of `S(20)`, `S(24)`, `S(28)`, `S(32)` and `I_hat` equal the read's on 5 of 5 lines,
`E_I` and `E_A` are equal, `delta` is `8.9e-16` from the read's, and the branch is the same. On a copy of the records
with one hexadecimal digit of one axis of one cell changed it reports the difference.

## Against what was seen before freezing

- The scratch readings of this design on the certified kernel, at `fac 1/4`, were `-6.13577434009`, `-6.13577428770`
  and `-6.13577430517` at 20, 24 and 28 nodes. This run reads `-6.13577434015`, `-6.13577428769` and `-6.13577430517`.
  The count of 32 nodes had not been read on the kernel.
- The scratch value with the derivatives taken exactly, `-6.1357743077945`, lies `7.4e-9` from `I_hat`, inside
  `E_I = 4.03e-8`.
- At the same node count, `S(n)` sits above that scratch integrand's sum by `1.3e-9`, `2.8e-9`, `7.1e-10` and `7.4e-9`
  at 20, 24, 28 and 32 nodes. The stake records the `2.8e-9` at 24 nodes and says its cause is not traced. The `7.4e-9`
  at 32 nodes is new, its cause is not traced either, and it is under `nu`.
- PRICE-FORM-2's device cell B21 reads `A = 3.5555361596`, which is `4.4e-7` above `A_hat`. The stake does not gate
  that agreement.

## What it says, in the stake's words

"NOT-32/9 says the same integral excludes `32/9` by more than twice `E_A`, and reports the number the cut pays. Neither
moves the price's equality on the three axes or any other row."

"A NOT-32/9 leaves the price's closed form a derivation owed; the band's exact leading form at a face point is owed
already by PRICE-FORM-2's ruling 4. The hypothesis of 2026-12-07 is the research lead's to rule on."

The number the cut pays is `A_hat = 3.5555357 +- 0.00000002`, a price of `0.02051430`. The stake holds three things
as PRICE-FORM-2 has them and does not take them to a limit: the fold search, the stencil's order and the photon's
`1 - s s` formula. The controls d6, d7 and d9 are PRICE-FORM-2's, and none was run here. PRICE-FORM-2's queue was
started again when this read was printed; its cell C15 is running.
