# Row results: the cube's constants, read from the kernel's own water

The runs of `engine/kernel/briefs/ROW.md`, on the research lead's word of 2026-12-26. The program is
`engine/kernel/row5y.mjs` on `kernel_s5y.wasm` (sha256
`52e02ab25ddcf9a26536b50175aaf441c230ed102868d5b292888c6dd0545517`) with law 3 laid: two bodies at a time, solved in
the declared space. The bars and what is foretold are the brief's part 6, on record in `1dc2ac49` before the first
run. The 24 units' files stand in `engine/kernel/s5y_runs/row/`: 2.93 million steps, R4 carried on to 400 ps and R5 to
200.

## The finding

**The six constants of the cube's clock are read from the kernel's own ice and liquid, five with every bar held.** Ice
and liquid balance at 244.0 ± 0.5 K, the heat of melting is 7.62 ± 0.13 kJ/mol, and the heats of ice and liquid are
0.0572 ± 0.0001 and 0.1692 ± 0.0043 kJ/mol/K. Ice carries heat with 48.4 ± 4.1 Å²/ps along the column's own path. The
liquid's 6.3 ± 2.1 Å²/ps misses two of its three bars after 400 ps and stands as read.

**A front moves both ways.** Ice whose two ends were melted grows at 235 K by 0.40 ± 0.09 molecules a ps and melts at
265 K by 1.64 ± 0.08. TIP3P's ice let its molecules go before a front could be read.

**The clock runs on the row.** From 20 K under the melting to 4 K over it the clock's ice stands within 0.068
composites of Neumann's root at each of 60 reads, against a bar of 0.5.

## The row

| number | foretold | read | its bar | real water's | TIP3P's, `S5K_RESULTS.md` |
|---|---|---|---|---|---|
| R1 `side*`, Å, at 60 K | 22.6 to 22.9 | 22.3335 ± 0.0005, `rise*` 7.921 ± 0.023 | held; under the foretold | | 21.657 ± 0.007 |
| R2 `c_s`, kJ/mol/K, 160 to 200 K | 0.050 to 0.058 | 0.0572 ± 0.0001; 0.0516 from 40 to 80 K, 1.034 of `6·K_B` | held, held | 0.0375 | 0.0566 ± 0.0010 |
| R3 `c_l`, kJ/mol/K, 230 to 270 K | 0.10 to 0.17 | 0.1692 ± 0.0043 | held, 2.5% | 0.075 | 0.0829 ± 0.0005 |
| R4 `α_l`, Å²/ps, at 251.5 K | 8 to 20 | 6.3 ± 2.1 | heats kept, held; halves, missed; error a third of it, missed | 14 | 16.9 ± 3.8 |
| R5 `α_s`, Å²/ps, at 199.9 K | 25 to 60 | 48.4 ± 4.1 | held, held, held; a lower bound | 115 | 31.5 ± 3.1 |
| R6 the fronts | growth at 235 K, melting at 265 and 275 | as foretold | held | | no front |
| R7 `T_m`, K | 245 to 260 | 244.0 ± 0.5 | held; 1 K under the foretold | 273 | not read |
| R9 `ℓ`, kJ/mol | 6 to 9 | 7.62 ± 0.13 | held, 1.7% | 6 | not read |
| R10 the clock | Neumann's root | 0.068 composites at the most over 60 reads | held | | |

## The runs as read

| temperature, K | 235.1 | 245.0 | 254.9 | 265 | 275 |
|---|---|---|---|---|---|
| the front, molecules a ps, melting over 0 | −0.401 ± 0.091 | 0.059 ± 0.056 | 0.367 ± 0.074 | 1.636 ± 0.085 | 3.466 ± 0.137 |

| temperature, K | 40 | 80 | 160 | 200 | 230 | 240 | 250 | 260 | 270 |
|---|---|---|---|---|---|---|---|---|---|
| energy inside, kJ/mol a molecule | −38.633 | −36.569 | −32.261 | −29.975 | −22.31 ± 0.15 | −20.56 ± 0.20 | −18.83 ± 0.13 | −17.07 ± 0.07 | −15.62 ± 0.11 |
| the liquid's density, g/cm³ | ice | ice | ice | ice | 0.818 | 0.805 | 0.773 | 0.750 | 0.738 |

- **R4's halves.** The flow is 6.754 kJ/mol a ps in the first 200 ps and 3.820 in the second. The column keeps what
  the zones give within 0.028 ± 0.002 kJ/mol a ps, so the scatter is the liquid's own.
- **R5** ends at 200 ps with every bar held: 19.521 and 19.336 kJ/mol a ps by its halves.

## The program's tests

`node rowgate5y.mjs`, 3 of 3. `node rowgate5y.mjs --plants`, 4 of 4.

## What stands between this row and real water's

The brief names four parts, and later tiers of the kernel carry the first two. **Two bodies at a time in the declared
space:** the liquid at 270 K is a quarter thinner than real water, and its heat is over twice real water's. Law 7 adds
the third body, the whole liquid's answer and the space's limit (`S5S_RESULTS.md`). **Classical atoms and rigid
molecules:** a classical molecule holds the heat of all six of its motions, so both heats stand over real water's.
`COUNTED_RESULTS.md` counts the nuclei's motion on law 7's sheet.

## Owed

- `α_l` with its error under a tenth: more columns at the same two temperatures.
- The research lead's choice of the row that the page shows.

## Not claimed

- That `α_s` is the bulk's: it is the column's own path's, a lower bound.
- That the error of `T_m` holds the spread between columns: one column is walked at each temperature.
- That this row is real water's, or stands for the later laws'.
