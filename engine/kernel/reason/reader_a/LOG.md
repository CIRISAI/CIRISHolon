# LOG of reader A

## Session start

- Working directory: <scratch>/reader_a
- Date and time (UTC) at start: 2026-12-24T00:40:28Z
- `node --version`: v22.23.5
- Node binary: /opt/node22/bin/node, sha256 561c10bc8802df97ae95a19be97def3e3abfca249b755c34b93244622d06d4d2
- Files loaded into my context by the harness at start: none (the task prompt and the
  operator's background notes only; no file of the working directory or any repository).
- Machine: 4 cores, 15 GB memory.

## Files opened or fetched

- ./BRIEF.txt, read whole: handed by the operator, context of the work.
- ./SHEET.md, read whole (lines 1 to 2,007): handed by the operator, the contract.
- No other file outside this directory was opened, listed or fetched. No web, no repository.
  The files I opened afterwards are the ones I wrote myself (scripts, test outputs under ./test and ./out).

## Questions asked to the operator

- None (the authors do not speak; the operator was not asked anything).

## Messages from the operator that an output differs

- None received.

## What was written

- `fit.mjs`: commands `windows`, `charts`, `m1`, `match`, `m2`, `m3`, `m4a`, `fit`, `m5`, `m6`, `synth`, `t6`
  (section 10) and `position`, `compose`, `lags`, `between`, `rms` (E.13).
- `tab.mjs`: `power`, `agree` (E.10). `haar.mjs` (E.11).
- No worker threads are used: every command is one thread, so every sum is in the sheet's order by construction.
- Test helpers (not deliverables) under ./test: `mkstates.mjs` (state files with a period-15 block-rotation process
  and its schedule file, for part E's key commands), `mktable.mjs` and `mktables.mjs` (position tables), `check_m1.mjs`
  (an independent least-squares check of M1's route), `dbg_als.mjs` (an instrumented sweep of the alternating fit),
  `final.sh` (the final run list).

## Tests made (all under `nice -n 19`, one thread)

- `synth` planted and null at N = 32, 64 and 256.
- `charts`, `m1`, `fit` (all eight laws), `m6`, `t6`, `m4a` (5 shuffles), `match`, `m2` (200 random files given as one
  file repeated), `m3`, `m5` at N = 64; the final runs at N = 256 (below).
- `position` (with `--Zu --Zd --vshifts --cmp --F --gshift --Kg --dwin --twins --perm-seed`), `compose` (in order;
  reversed with a shaped carrier), `lags` (with `--twins`), `between`, `rms` on a test state file of N = 1,024 windows
  (256 a quarter, so the per-position keys have full rank), positions restricted by `--tlo` to keep the runs short.
  One key with `det = -1` went through the Kabsch route and its gap certificate.
- `tab.mjs power` with surrogates (`--taper --scores`) and with `--nperm`; `tab.mjs agree`; `haar.mjs` at 50 draws.
- Check of M1's route: on the planted set at N = 256, `Dboth(1)` on part full by the sheet's block elimination
  (section 7.1) equals a direct joint ridge least-squares fit in chart coordinates to about 1e-13 relative, for S12,
  K12 and two random charts (`test/check_m1.mjs`).
- The alternating fit at `n = 15` was traced update by update (`test/dbg_als.mjs`): on the planted set the first
  update of `S_0` is the exact least-squares solution for that occurrence with the others held, its other two
  occurrences then raise the residual by many orders of magnitude, the later updates are skipped by
  CHOL refusals, and the fit returns sweep 0. This is the sheet's algorithm (appendix B.3 says `rs` can rise at
  `n = 15`), not a fault of the code.

## Where the sheet was not enough

Each item: the place, then what I chose.

Output and command line (sections 9, 10, E.12)
1. Summary line: fields `command`, `inputs`, `refusals`, `madds`, `wall` in that order. `command` is the script's
   base name and the arguments joined by single spaces (`fit.mjs synth --kind ...`). `inputs` is a JSON object
   path -> sha256, in the order the files were first read, each file once. `refusals` is a JSON object cause -> count,
   keys sorted by byte order, `{}` when none. `madds` is `Math.round` of the formula evaluated in f64 left to right.
2. A null inside a list of reals is written `null` in both the `d` and the `x` list.
3. Integer zero written as a real (e.g. a clipped `rho = 0`) comes out as `{"d":0,"x":"0000000000000000"}`.
4. `synth` has no `--label` and an `--out` that is a directory: its jsonl is written to `<dir>.jsonl`; `label` is
   `null` unless `--label` is given. The "sha256 of every file written" is one field `sha256`, a JSON object
   file name -> sha256, in the order stage_00.f32, logp.f32, windows.win, windows.ctx, planted.chart, planted.tables.
   `synth --kind null` also prints `k` (the parameter, default 12) though no file depends on it.
5. Unknown flags are ignored; a missing flag or a bad value exits with status 2 and a message on standard error.
6. `--ks` is accepted on any set (not only a synthetic one) and replaces both the spread list and the turn list.

`charts` (section 3)
7. `alias` is `"W1"` on S2 and `null` on every other chart.
8. Section 3.5 lists the turn charts at stage 0 "when the key is not refused" and again adds K2 to K32 "at stages 1 to
   9". I write the turn charts at every stage whose key is not refused (so a synthetic set's stage 0 has K<k>).
9. Order of the lines: `stage`, `key`, `place` (stages 10 to 12), then one `chart` line per chart in the order
   S<k> (list order), W2, K<k> (list order), P3.
10. A refused key's line carries `stage`, `set`, `refused` (the cause) and `angles: null`, no other key field. If
    JACOBI of `Ssym` refuses, the key line carries its fields, `angles: null` and an added `turn_refused: "jacobi"`.
    If JACOBI of `Sigma` refuses, the `stage` line has `lam: null` and an added `refused: "jacobi"`, and no spread
    chart is written.
11. `place` line when JACOBI of `B` refuses: `eig: null`, added `refused`.

`m1` (sections 4.1, 7.1 to 7.3)
12. `m1` takes each set's `mu` from `<charts prefix>_spread.f64` (row D); it does not recompute it.
13. The named charts are found from V6D's prefix: S<k> and W2 always, K<k> and P3 when their file exists (P3 only
    without `--ks` and at stages 10 to 12). A chart missing on DS gives `UNRESOLVED`.
14. A named chart whose `k` has no random charts (W2, k = 2, under `--ks 12`) has `minR` null and reads
    `UNRESOLVED` (counted under the refusal cause `unresolved-random`); its `m1a` line has `sdif` null and `word`
    null. Other UNRESOLVED causes are counted as `unresolved-cholesky` and `unresolved-chart`.
15. Line order: the six `route` lines of V6D (full h1, L h1, h2, h4, h8, h16), then DS's; `random` lines per `k` of
    the list, V6D then DS; `m1` lines in chart order; `m1a` lines per chart, V6D then DS.
16. `route` line of a `bytes` refusal: `mb` null (the block is not built).
17. The `m1a` word on the DS line is read against DS's own `sdif`.
18. `minR` of a `k` with every D null is null. `sdif` needs two non-null values, `mdif` one; else null.
19. A random chart MGS refuses (never seen) is a null D, counted as `gs`.

`match`, `m2`, `m3`, `m5` (sections 3.7, 7.4, 7.5, 7.7)
20. `match` has no `--name`: the name is the chart file's base name after its last `_`, without `.chart` (so
    `x_S12.chart` gives `S12`); `--name` overrides. `match` recomputes the stage's statistics from the set.
21. `m2` has no `--stage` and `--name`: both optional; `stage` is null when not given, the name as in item 20.
    `--randoms` must list exactly 200 files (the same path may repeat; each distinct file is read once).
22. `m3` identifies a chart by "stage/name" from the `m1` and `m2` lines (reals read from their `x`); `Cstar` is
    the sorted list of those strings. With C* empty the line is `Cstar: [], window: null, blo, bhi, ratio, empty`
    all null, `word: "NONE"`; otherwise no `window` field. A closed chart with no `m2` line is left out of `blo`.
23. `m5` reads W1 from a chart file (`--w1`), its rows 0 and 1.

`fit`, the laws and `m4a` (sections 4.3 to 6, 7.6)
24. The tables of an alternating fit: `E[last]` is minus the sum of the contrast rows `Ec[l]`, `l` ascending (5.1's
    constraint; 5.4 does not say it).
25. The `P` written to a tables file: `P` for free maps, 5 for the beat and for one group.
26. A read-out refusal makes the `fit` line's `refused` `"readout-cholesky"` (cause counted `cholesky`); no tables.
27. `fit` and `m4a` refuse a mode-0 chart of `k` not a multiple of 3 or above 30 with cause `shape`. In `m4a` a cut
    with `kp < 3` or `kp > 30` is refused whole (`cut` line with `refused: "shape"`, no law lines).
28. `law` names in `m4a`'s `law` lines: `free1`, `free5`, `free15`, `beat`, `onegroup`. One group at `n = 1` gets no
    line of its own; `D_onegroup` at `n = 1` is `D_free5`.
29. `rs` is omitted from a closed-form law's line; `sweep` and `skips` are null there.
30. `under`, `level` and `law` are false when any value they read is null (a refused law, or fewer than two
    non-refused shuffles for `spread`).
31. Line order in `m4a`: per set (V6D, DS), per cut (block, deal, snake): `cut`, the eight real-order `law` lines
    (free1, free5, free15, beat 1, 5, 15, onegroup 5, 15), the shuffle lines (per shuffle: beat 1, 5, 15), the three
    `m4a` lines (n = 1, 5, 15); then one `m4a-word` line per cut. The "n at which it holds" is a field `n`, the list
    of every such n (empty for NOT-THE-LAW).
32. A shuffle's `n = 15` law equal to one fitted earlier (same `sig_0`) is taken from a cache; its refusal, if any,
    is counted again.
33. The cut charts' mean is the chart file's own mean (row k).
34. `fit` prints nothing for a law that the command line forbids: it exits with an error instead.

`m6` (section 7.8)
35. A refused step is counted under the cause `step` (one per refused step) in the summary.
36. The `pair` line's word compares the process alone (`framing: "alone"`) with `bt`.

`synth` (section 8)
37. Null sets: the 256 log-probability values of position `t` are drawn right after that position's 192 state
    values, inside the loop over `t` (the sheet's sentence can be read either way).
38. Planted step noise: all `k` deterministic parts of `x2` first, then the `k` noise values in `i` order (the same
    bits either way, since each entry is its own sum).

`t6` (section 8.4, appendix A)
39. `t6` has no charts on its command line but needs M1's named charts: it runs `charts` itself on both sets at
    stage 0 with `--ks 12` (setnames V6D and DS), writing `<out>_charts_v6d*` and `<out>_charts_ds*`, then `m1`
    to `<out>_m1.jsonl`, and the fit to `<out>_fit.jsonl` / `<out>_fit.tables`.
40. The `t6` line's fields: `E_maxratio`, `E_over`, `b_maxratio`, `b_over`, `A_maxratio`, `A_over`, `W_maxratio`,
    `W_over`, `w0_maxratio`, `w0_over`, `c0_maxratio`, `c0_over`, `S12`, `bits_diff`, `bits_bound`, `word`, and an
    added `red_cause` (null, or `bytes`, `conditioning`, `jacobi`, `cholesky`).
41. Appendix A gives the bound as formulas without an operation order. Mine: `lambda` the least eigenvalue of
    JACOBI(NN); `ld = 2 * (sum over j ascending of Math.log(L[j][j]))` with `L = CHOL(NN + lambda I)`;
    `inner = ((ld / 2) - ((m / 2) * Math.log(lambda))) + Math.log(nout / 2^-20)`;
    `rad = Math.sqrt((4 * (sigma' * sigma')) * inner)`; bound `= (Math.sqrt(a^T NN^-1 a) * (rad + Math.sqrt(np) *
    r_i)) + s_i`, `a^T NN^-1 a` summed over the pairs of `a`'s entries in order; `ka = (||NN||_F * ||NN^-1||_F) *
    (1 + 2^-20)` with `NN^-1 = SOLVE(CHOL(NN), I)`; `ep = gamma_((np + 400) + 3 m) * Math.sqrt(m)`;
    `s_i = ((2 * ep * ka) / (1 - ep * ka)) * ||Th_i||`. `T6` reads red with cause `conditioning` when
    `lambda <= 0` or `ep * ka >= 1`.
42. `Xmax` is the largest Euclidean norm of a state as written to the f32 file, over all N windows; `Mn = ||mu||` of
    `planted.chart`; `r_i` uses the planted `A` (`max over j` of the row's absolute sum).
43. The read-out's bound uses `sigmaL' = sigmaL (1 + 2^-20)` like `sigma'`; `np = Nh * 256`; `nout = 256`; `Lm` is the
    largest `|logp|` over the fit's windows; `r_v` uses the planted `W`.
44. The bits bound: `(2 / C_LN2) * (two-level sum over the read pairs of max_v (be(w0_v) + sum_m be(W[v][m]) |c_m|))
    / (Nh * 255)`, plus `2^-40 (1 + Lg)` once (a mean of a per-byte constant), `c` the chart handed over at the pair
    (the same in both runs), `Lg` the largest `|lg_v|` over both runs and all read pairs. `bits_diff = |bp - bp'|`.
45. `maxratio` is the largest error / bound over the table's entries; `over` counts entries with error > bound.
    `E` covers the 32 rows of `alpha`; `W` and `w0` all 256 bytes.

Part E commands (E.7 to E.13)
46. Key lines put the identifying fields (`t`, `q`, `fit`, `k`, `w`, `carrier`, `amp`) right after `kind`, then the
    key-line fields of E.12. A refused key's line carries only `refused` among the key fields.
47. `position` with `--carrier`: only the carrier keys are made (one set of keys and one stats line per amplitude);
    the plain keys come from a run without `--carrier`.
48. A statistic that reads a refused key is null; the units `s_m`, `s_d` are null when any `nu_t` is null (so one
    refused key nulls the shares). `S(p)` is null when `n_p <= 0` (a `--tlo` that leaves no position).
49. Stats line encoding: `t` (the list `tlo .. 254`), `delta` and `eps` (one real list per `t`, over `p = 0 ..` as far
    as `t + p <= 254` and `p <= 33`), `s_m`, `s_d`; with `--Zu`: `n_p`, `n_unequal`, `n_dip`, `n_repeat` (integer
    lists over `p = 1 .. 32`), `S`; with `--vshifts`: `E`, `V`, `vmax`, `Er`, `L`, `med_removed_a` (per shift),
    `med_removed_b`, `sb`, `cb`, `Lse`, `kurt`; with `--gshift`: `H`, `Vg`, `gmax`, `pairs`; with `--twins`:
    `twin_mt`, `twin_mr`, `twin_ratio`. A permutation's stats line adds `perm` (true, or its number with `--nperm`).
50. `DT` of a series shorter than `--dwin` makes the statistics it feeds null. A test value that needs `eps` or `Gd`
    beyond position 254 (a shift larger than the comparator) is null.
51. `compose`: a position whose composition reads a refused key gets a stats line `{t, refused: "key"}` and the units
    line is null. Per-`t` fields `e_m`, `beta_m`, `e_t`, `beta_t`, `epsC_t`, `nM2_t`, `dl_t`, `bmin_t`, `tauE_t`,
    `one_minus_tr`, `m_polar`; the units line carries `units: true`.
52. `lags` stats line: one field `h_f`, an object fit -> `{r, def1, defw1, h}` over `k`. `between` stats line:
    `l_g` (per `w`, `p`: the eight values and `Tst`), `Tdip` (per `w`, `p`, `p''`), `aAA_g` (per key: eight values,
    mean, spread). Twin keys of `lags` and `between` have kind `pooled-twin`. The full twin's `Sigma` is the full
    fit's own `x` scatter made from the 16 groups.
53. Part E's summary (E.12) has `keys`, `keys_refused`, `det_neg`, `inversions` (object `inv<n>` -> count) and
    `madds: null` (section 11 gives no per-command formula for draft 5's program).
54. A QL failure (sixty passes) exits with status 2 and a message naming the key.
55. `tab.mjs power` writes one `table` line: `rows`, `cols`, `En`, `taper`, `scores`, (`sweeps`, `frob_diff`,
    `colnorms` with `--scores`), `refused`, (`nsurr`, `swin` or `nperm`), `p` (2..33), `Tp`, `maxs`, `nge`.
    `tab.mjs agree` writes one `agree` line: `N`, `Ab` (k = 1..33), `Ab_g` (16 lists), `k` (2..32), `kprime`, `L`,
    `SE`, `zt`. `haar.mjs` writes one `haar` line per `p` (`p`, `mean`, `var`, `zm`, `zv`) and one with `ndraw`,
    `pmax`, `negdiag`. Their summaries carry no `madds`.
56. `haar.mjs` has no seed fixed by part E: the final run uses `4B48414152303031` ("KHAAR001"), 1,000 draws,
    `pmax 8` (16 two-sided tests, the count E.15 states for the Haar sampler).
57. Part E names synthetic tables (a cosine table at period 15, 1/f columns, 3 and 8 shared curves) but gives no
    generator; the final `power` runs use tables made by `test/mktables.mjs` (written here, seed `5441424C45000001`).
58. `madds` per command: `charts` R1 + R2 (one JACOBI per eigen-solve made) + R3 (the key, at every stage) + R4;
    `m1` R5 + R6 (the routes' own `mb`) + R7 + R8 at the run's sizes; `match` R9; `m4a` R10 with `201 -> nshuf + 1`,
    `205 -> nshuf + 5`, `202 -> nshuf + 2`, `128 -> nV`; `fit` one closed-form fit's term; `m6` R11 without the fit;
    `t6` the sum of its parts; `windows`, `m2`, `m3`, `m5`, `synth` 0.


## Places where the sheet contradicts itself or does not hold

1. Section 3.5 gives stage 0 turn charts "when the key is not refused", then lists K2 to K32 only "at stages 1 to
   9", and decision 6 says stage 0's key is refused because the embedding stage has no turn. On the synthetic sets
   (planted and null, N = 64 and 256) the stage 0 key is not refused, so K12 is written at stage 0 (item 8 above).
2. Section 2 says `logp.f32` holds the natural log of the model's probability of the next byte. The planted
   generator (section 8.1) writes logits plus noise, not log-probabilities, so `bm` is negative (-6.06 bits on the
   N = 256 planted set) and M6's `bp - bm` (8.72 bits) has no meaning on synthetic sets.
3. Section 7.5 prints `"window": null` when C* is empty, while section 9's field list for `m3` has no `window`.
4. Section 9 requires `label` and `madds` on every line, while `synth` and `rms` take no `--label`, and section 11
   gives no `madds` formula for `windows`, `m2`, `m3`, `m5`, `synth` or any part E command.
5. T6, item 2 expects S12 to read CLOSED on the planted set. At N = 256 it reads OPEN: `D_V6D(S12) = 0.86250`
   against the least random 12-row chart `minR = 0.84852`; K12 (the turn's own chart) reads CLOSED at `0.81861`.
   I checked the route independently (item "Check of M1's route" above): the numbers are the sheet's least squares,
   to about 1e-13. A random 12-row chart of the 192-dimensional states keeps most of the planted 12-dimensional
   process (the null's noise is isotropic), and M1's period-1 rate of a fixed chart cannot tell the spread chart's
   coordinates from a random chart's. So `t6` prints `word: RED` with every table inside its bound. This is the
   sheet's test failing, not the program; the other author should see the same numbers.
6. T8 (null 1 against null 2, `--ks 12`): S12 and K12 both OPEN, `D` slightly above 1 everywhere (1.0015 vs
   minR 1.00097 on V6D). Matches what T8 asks.

## Final runs (./out), at the sheet's sizes

All at N = 256, k = 12, default sigmas, `nice -n 19`, one thread. Every command and its exit status and last output
line is in `out/RUNS.txt` (31 commands, all exit 0). Nothing had to be run at a reduced size. The longest runs were `t6` (36 s), `tab.mjs power` with 3,100 surrogates (about 2 minutes per table) and `haar.mjs` (98 s for 1,000 draws).

- synth: planted `--seed 52534E504C4E5431 --useed 52534E4259545031`; null 1 `52534E4E554C4C31 / 52534E4259544E31`;
  null 2 `52534E4E554C4C32 / 52534E4259544E32`.
- `t6 --planted out/planted --null out/null1`: all tables inside their bounds (largest ratios E 0.110, b 0.093,
  A 0.137, W 0.355, w0 0.288, c0 0.491; nothing over), `bits_diff = 1.31e-6` against `bits_bound = 0.0571`,
  S12 OPEN, word RED (see contradiction 5).
- T8: `charts` on null 1 (as V6D) and null 2 (as DS), `--ks 12`, then `m1` with seed `52534E4348525431`.
- T7 pieces on the planted set: `fit` for the eight laws (beat n = 1: D = 0.000645), `m6` with the beat tables
  (alone 2.664 bits, bt 4.454, UNDER-PAIR), `match`, `m2` (the 200 random log-probability files are null 2's file
  200 times, a plumbing run only), `m3` (NONE: no closed chart has an m2 line), `m4a` with 20 shuffles
  (NOT-THE-LAW on every cut), `m5` (S12 against W2, ov = 1, OTHER).
- Part E: `tab.mjs agree` on the three sets' `windows.win`; `tab.mjs power --nsurr 3100 --swin 11 --taper --scores
  --seed 4B42504F53495431` on four 256 x 192 tables made by `test/mktables.mjs` (copies of the tables and the
  generator in `out/tables/`): the period-15 cosine table is found at p = 15 (`nge = 0`), the 1/f and shared-curve
  tables are not (`nge` at p = 15: 2563, 685, 1744 of 3,100); a `--nperm 1000` run on the cosine table
  (`nge = 0` at p = 15); `haar.mjs --seed 4B48414152303031 --ndraw 1000 --pmax 8`: every |zm|, |zv| under 1.4, below the bar 3.4205 the sheet states for the Haar sampler.
- Not run: `position`, `compose`, `lags`, `between`, `rms` need model state files and schedules (no synthetic ones
  are defined by part E); they were tested on `test/mkstates.mjs` states only.

## Paths never exercised

Stages 10 to 12 (place directions, P3); `--keys` in `position`; the isotropic carrier; a carrier inside `position`;
`m3` with a non-empty C*; `between` on files with different contents; `--nperm` in `position`; the `m4a` k = 2 row.

## Test files

Deleted by explicit path when no longer needed: `test/E1024.f32`, `test/E1024b.f32` (201 MB each), `test/p32`,
`test/n32`, `test/p64`, `test/n64`. What stays under ./test is under 20 MB.

# Round two: the mended sheet

## Files opened

SHEET.md (the mended sheet, 2,443 lines, section 14 first, then the whole), and files of this directory. Nothing outside it.

## Message from the operator

The mended sheet replaces SHEET.md; the three scripts are to be mended to it, run into ./out2, and compared by out2/COMPARE.sha256.

## The scripts, sha256 before and after

| script | before | after | lines |
|---|---|---|---|
| fit.mjs | a85c6e20b3eacb4b3df33aa9fbebabdba59aeb971c4c3cff9665845f5842b97f | aa5041b1c917d13610107c00f22e693f80a61b82db5bc03dba411b7fe49d9fd9 | 3199 |
| tab.mjs | 12146ab181c5f0e7c5a6b5e1c5387a162b78712cd44c2516e2566d1701f4a124 | e33e6465cebfb9d9b5cbe11f3846846a5dc4af883547225bfe92e3aef83de677 | 348 |
| haar.mjs | 00f27568f10eaaac36289e8e02362f4db837772d912590d1ce26bc02cd658793 | 5729f26494ef2ec0b916867119b696ca3dc00cbb9a4c2b6a639b16190e92a9e7 | 134 |

## Where the mended sheet was not enough

These enter the compared bits on this round's runs:

1. The names of the T6, T8, table and Haar output files, and the labels, are not stated, and the summary's `command` and `inputs` hold base names. Chosen: planted, null1, null2, t6, t8_charts_null1, t8_charts_null2, t8_m1, t8_m4a, table_00.f32 .. table_14.f32, power_00 .. power_14, haar; `--label T6` and `--label T8`.
2. Summary `command`: which arguments count as files. Chosen: every path flag's value, `--out` and the prefixes included, is replaced by its base name, each element of a comma list on its own. The flags stand in the order typed, so the order typed enters the bits; mine is section 10's order, with `--k` and `--nshuf` left out where the default serves.
3. Summary `inputs` order ("in the order first read") depends on the program. Chosen: section 10's flag order; within a set the stage file, then logp, then the context. `m1`: V6D stage, DS stage, context, V6D charts, V6D spread, DS charts, DS spread. `t6`: planted stage, logp, context, chart, hidden, scale, tables, then null stage, null context. A file opened once is listed once; two different files of one base name are two entries.
4. `m1` and `m4a` take one `--ctx`, and in T8 each null set has its own bytes. Chosen: the V6D side's context for both sets (null 1's in T8, the planted set's in T6); `charts` on a set uses that set's own context.
5. T8.2's shuffle count: section 8.4 does not name one, T7's text names 20. Chosen: the default, 200.
6. `m4a`, each shuffle's lines: "its `turn` and `law` lines (`n` = 1, then 5)" has two readings. Chosen: turn n=1, law n=1, turn n=5, law n=5. The shuffles' free15 and free3 fits, made only to find the turns, are not written as law lines.
7. `tab.mjs make`: the `cmd` word, the `.jsonl` name, and the case of the seed's letters. Chosen: `make`; `<file>.jsonl`; the seed string as given (upper case, as section 8.1 prints seeds). `rms` is null without `--cos`.
8. `t6`'s `madds`: no formula of its own. Chosen: charts of two sets, m1, one fit, one M6 term, m4a and appendix A's five solves.
9. `keys`, `keys_refused`, `det_neg`, `inversions` "for the commands of E.13": E.13 also lists `tab.mjs power`, `tab.mjs agree` and `haar.mjs`, which have no key. Chosen: written there as 0, {}, 0, {}; not written by `make`.
10. The order of additions inside xi: chosen j ascending, then the window order ascending. The grouping of the products in A.7 and A.8: left to right as printed. The sum XS: two-level.
11. `t6`'s `Lr` uses free1's total `tz`. For the read-out's bound, `|Th_i|` is taken over the centred fitted columns.
12. T6's `cause` when a part fails: no words given. Chosen: the first failing part's word, of `tables`, `closed` or `floor`, `bits`, `turn`, `beat`. It is null here.

These do not enter this round's bits:

13. Threads: `READER_THREADS` is checked (1 to 4) and the reader computes on one thread whatever its value.
14. A noise bar that is refused: its cause is counted in `refusals`.
15. A law refused because its turn or its free fit is refused is not counted a second time; the turn line is still written, with nulls and the cause. A route refusal is counted once, not once a chart.
16. A JACOBI refusal on the symmetric part of a found turn leaves `n_one`, `n_third`, `n_half` null, counts `jacobi`, and the turn stands.
17. `m1`: `absent` and `no-random` stand on the line and are not counted in `refusals`; with more than one cause the order is absent, then a null D's cause, then no-random. A chart absent on DS gets its DS `turn` and `m1a` lines with nulls and `refused: "absent"`. DS's spread file must be there even when no DS chart is.
18. `m4a` with refused axes: an `axes` line of nulls, `m4a` lines of nulls and false, no turn or law lines. A chart with `kp` under 3 or over 30 is refused with cause `shape`.
19. `fit`: the line's `law` is the flag's word. When only the read-out refuses, `D` is kept. `madds` uses the FIT row for every law.
20. `m6`'s refusals at a step are counted under cause `step`; `m3`'s UNRESOLVED has cause `no-m2`; `m2` stops with status 2 on a missing or double line, or a sha256 or k that does not fit.
21. Part E: a line's identifying fields stand in the order t, q, fit, k, w, carrier, amp, those that do not apply left out (section 9 says every listed field is always present; E.0 lists them by command). In `stats` lines carrier and amp come first and perm last.
22. `compose`'s per-place lines have kind `stats` (E.13), where E.12's list has a kind `compose`.
23. `between`: all key statistics lines first, then the pair lines with `w` and `p`.
24. `inversions` keys "in byte order" put `inv10` before `inv7`; taken literally.
25. `rms`, `power`, `agree`, `haar` and `synth` take no `--label`; their lines have `label` null.

## Where the mended sheet contradicts itself or does not hold

- Section 8.2 says a random chart on the planted set "reads `D` near `0.46`", and two lines later that the least D of 200 random charts is 0.588. The 0.46 is the floor, not D. Measured on the planted set of this round: `trCu / tr` over 1,000 random charts has median 0.441 (least 0.351, most 0.576); D over M1's 200 random charts has median 0.638 under free15 (least 0.546, most 0.746) and 0.924 under free1 (least 0.893).
- Section 8.2's other numbers come from other seeds; here: least Lr 0.3013 (sheet 0.339), S12's D 0.001237 (0.0015), the planted chart's D 7.4966e-4 under free15 and 7.4663e-4 under beat1 (7.5e-4).
- E.12 and E.13 disagree on the kind of `compose`'s per-place lines (item 22).
- T6 at N = 64 reads RED on part 4 alone: Beps = 1.534, over the 3/4 the part asks; at N = 256, Beps = 0.6633. The test needs the stated size.

## Tests made

- N = 64: every command of section 10 but `synth --k` run once with exit 0; unknown flag, double flag, `--turn` with `--law free`, a wrong file size, a wrong text sha256 and READER_THREADS=5 each exit 2 and write no file.
- The five laws and both turns against a separate program (`test/r2/check.mjs`: direct normal equations over the pairs, Gaussian elimination, the polar factor by Newton's iteration): agreement within 1e-12 on three planted charts and one null chart at N = 64, and within 1e-13 on null 1's S12 and on the planted chart at N = 256.
- M1a's values against the first reader's on the same charts: within 7e-16.
- Part E (`position` twice, `compose`, `lags`, `between`) against the first reader on generated states: every field the two have in common equal by bits, the 140 key files equal by bytes. `tab.mjs power`, `agree` and `haar.mjs`: the same.
- Section 11's formulas at the model's sizes against the table: R5 to R8 summed 7.10619e12 (table 7.10619e12), R10 1.34901e11 (1.3490e11), R11 1.43693e11 (1.4369e11).
- T6 at full size run twice, the second time by a copy that prints the parts to stderr (`test/new/fit_trace.mjs`): the jsonl equal by bytes but for the script's name and the time line. No random chart was under its floor.

## Runs (./out2)

out2/RUNS.txt holds every command and its exit status. The first run list left out `--N 256`, which section 10 requires of `synth`: the three `synth` commands and the five that read their files (t6, two charts, m1, m4a) exited 2 and wrote nothing. They were run again with `--N 256` and exited 0. Every table, power and haar run exited 0 the first time.

- T6: GREEN, all five parts. T8: all three parts hold.

## Not exercised on synthetic states of full size

The model's stages 10 to 12 with place charts; `m2` was run on made-up `remove` lines only; part E's key commands on generated states only.
