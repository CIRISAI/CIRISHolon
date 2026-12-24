# LOG

Working directory: <scratch>/reader_b
Session start (UTC): 2026-12-24T00:44:29Z
node --version: v22.23.5
sha256 of the node binary (/opt/node22/bin/node): 561c10bc8802df97ae95a19be97def3e3abfca249b755c34b93244622d06d4d2
Machine: 4 cores, 15 GB memory

## Files the harness loaded into the context at start
No repository file and no file of this directory. The harness gave a system prompt (tool descriptions, skill names, generic rules, connector
instructions) and six quoted messages of the user to the coordinating session, one of which names a paper (Three-Phase Transformer) and its
perplexities. None of it states code, a formula or a value of the reader. The harness's own primary directory is inside a git worktree; every
command of this session was run after a cd to the working directory above, and nothing in the worktree was opened or listed.

## Files opened or fetched
- BRIEF.txt: handed over by the operator; context.
- SHEET.md: handed over by the operator; the contract; read whole (lines 1 to 2007).
- No web page and no documentation page was fetched.
- Every other file read in the session was written by this session under ./src, ./test, ./out or as one of the three scripts.

## Questions asked of the operator
None (no channel to ask was open).

## Paths outside the working directory
- The node binary was hashed for the head of this log.
- The harness moved one of this session's own commands to the background and wrote its console output to a file under /tmp/claude-0/-home-user; that file was read. It held only the output of that command.

## How the scripts are made
`build.sh` joins `src/*.js` into the three one-file scripts and writes SCRIPTS.sha256. The scripts read nothing from `src`. Threads: environment variable READER_THREADS (1 to 4, 4 when unset); a job is a whole set and half, route, chart batch, law, position or draw, and no sum is split.

## Tests
- `test/rng.mjs`: SplitMix64 in 32-bit halves against BigInt, 200,000 values, 0 differ; U() 0 differ; stream jumps equal.
- `test/lit.mjs`: the sheet's formulas written out literally against the fast routines, by bits: CHOL, SOLVE, Sigma, pair moments, place sums, class moments with turns, 0 differ at every entry compared. A pipeline with turns inside reaches the known least-squares optimum. POLAR recovers a planted rotation at both signs of the determinant to 1.4e-15. A direct fit on the pairs gives M1's D to within 3e-8.
- `test/carrier.mjs`: the carrier formula against states with the carrier added, plain and shaped, to 1.3e-15 relative; the full fit from groups against a direct pass, to 1.5e-15 relative.
- One thread against two: t6, m1, match, m4a, compose and haar give equal lines.
- position (plain with twins and permutation; shaped carrier at two amplitudes), compose (in order; reversed with a carrier), lags, between, rms: run on states written by `test/mkstate.mjs` (896 windows, since a quarter needs more than 192), at reduced position ranges, exit status 0 each. The full ranges and N = 4,096 were not run: no such state file was at hand.
- One `windows` run with a stride too long for its text ended with exit status 1 and was run again with a shorter stride.
- Wrong command, law, size, N, text sha256, seed, or missing parameter: exit status 1, message on standard error.
- charts and m1 at a stage file named stage_10 with the default sizes (place charts, all of K_list): exit status 0. The large state files of these tests were deleted after use, so lit.mjs and carrier.mjs need them made again.

## Sizes
The sheet's T6 to T8 sizes (N = 256, k = 12, nshuf 20) ran whole on this machine. No run was cut for size. The surrogate tables ran at the stake's 256 x 192 with 3,100 surrogates.
`m2` and `m3` were run on stand-in files, since the reference's removed and random log-probability files need the model: the numbers they print have no meaning.

## Commands run whose outputs are in ./out (2 threads, nice 19); every one ended with exit status 0

- `node fit.mjs synth --kind planted --seed 52534E504C4E5431 --useed 52534E4259545031 --N 256 --out out/planted` : last line `summary`, refusals {}, madds 0, 3.074 s
- `node fit.mjs synth --kind null --seed 52534E4E554C4C31 --useed 52534E4259544E31 --N 256 --out out/null1` : last line `summary`, refusals {}, madds 0, 1.91 s
- `node fit.mjs synth --kind null --seed 52534E4E554C4C32 --useed 52534E4259544E32 --N 256 --out out/null2` : last line `summary`, refusals {}, madds 0, 1.944 s
- `node fit.mjs t6 --planted out/planted --null out/null1 --label T6 --out out/t6` : last line `summary`, refusals {}, madds 22636652145, 15.551 s
- `node fit.mjs charts --set out/planted --setname planted --ctx out/planted/windows.ctx --stage 0 --ks 12 --label planted --out out/ch_planted` : last line `summary`, refusals {}, madds 3099856438, 2.55 s
- `node fit.mjs charts --set out/null1 --setname null1 --ctx out/null1/windows.ctx --stage 0 --ks 12 --label null1 --out out/ch_null1` : last line `summary`, refusals {}, madds 3099856438, 2.759 s
- `node fit.mjs charts --set out/null2 --setname null2 --ctx out/null2/windows.ctx --stage 0 --ks 12 --label null2 --out out/ch_null2` : last line `summary`, refusals {}, madds 3099856438, 2.657 s
- `node fit.mjs m1 --v6d out/planted --ds out/null1 --ctx out/planted/windows.ctx --stage 0 --charts-v6d out/ch_planted --charts-ds out/ch_null1 --seed 52534E4348525431 --ks 12 --label T6m1 --out out/m1_t6` : last line `summary`, refusals {}, madds 15766858245, 9 s
- `node fit.mjs m1 --v6d out/null1 --ds out/null2 --ctx out/null1/windows.ctx --stage 0 --charts-v6d out/ch_null1 --charts-ds out/ch_null2 --seed 52534E4348525431 --ks 12 --label T8m1 --out out/m1_t8` : last line `summary`, refusals {}, madds 15766858245, 8.869 s
- `node fit.mjs match --set out/planted --stage 0 --chart out/ch_planted_K12.chart --seed 52534E4D54434831 --label match --out out/match_K12` : last line `summary`, refusals {}, madds 699955200, 1.858 s
- `node fit.mjs m2 --ctx out/planted/windows.ctx --base out/planted/logp.f32 --removed out/null1/logp.f32 --randoms out/null1/logp.f32,out/null2/logp.f32,out/planted/logp.f32 --chart out/ch_planted_K12.chart --spread out/ch_planted_spread.f64 --matched out/match_K12 --stage 0 --label m2 --out out/m2_K12` : last line `summary`, refusals {}, madds 0, 0.468 s
- `node fit.mjs m2 --ctx out/planted/windows.ctx --base out/planted/logp.f32 --removed out/null1/logp.f32 --randoms out/planted/logp.f32,out/planted/logp.f32 --chart out/ch_planted_K12.chart --spread out/ch_planted_spread.f64 --matched out/match_K12 --label m2 --out out/m2_K12b` : last line `summary`, refusals {}, madds 0, 0.436 s
- `node fit.mjs m3 --m1 out/m1_t6.jsonl --m2 out/m2_K12.jsonl --label m3 --out out/m3` : last line `summary`, refusals {}, madds 0, 0.004 s
- `node fit.mjs m3 --m1 out/m1_t6.jsonl --m2 out/m2_K12b.jsonl --label m3 --out out/m3b` : last line `summary`, refusals {}, madds 0, 0.003 s
- `node fit.mjs m5 --chart out/planted/planted.chart --name S12 --stage 0 --w1 out/ch_planted_W2.chart --label m5 --out out/m5` : last line `summary`, refusals {}, madds 0, 0.003 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law free --P 1 --n 1 --label fit --out out/fit_free_1_1` : last line `summary`, refusals {}, madds 275742005, 0.762 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_free_1_1.tables --label m6 --out out/m6_free_1_1` : last line `summary`, refusals {}, madds 984422400, 1.502 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law free --P 5 --n 1 --label fit --out out/fit_free_5_1` : last line `summary`, refusals {}, madds 276312064, 0.754 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_free_5_1.tables --label m6 --out out/m6_free_5_1` : last line `summary`, refusals {}, madds 984422400, 1.429 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law free --P 15 --n 1 --label fit --out out/fit_free_15_1` : last line `summary`, refusals {}, madds 280600071, 0.759 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_free_15_1.tables --label m6 --out out/m6_free_15_1` : last line `summary`, refusals {}, madds 984422400, 1.522 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law beat --P 5 --n 1 --label fit --out out/fit_beat_5_1` : last line `summary`, refusals {}, madds 276312064, 0.739 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_beat_5_1.tables --label m6 --out out/m6_beat_5_1` : last line `summary`, refusals {}, madds 984422400, 1.495 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law beat --P 5 --n 5 --label fit --out out/fit_beat_5_5` : last line `summary`, refusals {}, madds 284021848, 0.827 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_beat_5_5.tables --label m6 --out out/m6_beat_5_5` : last line `summary`, refusals {}, madds 1078425600, 1.733 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law beat --P 5 --n 15 --label fit --out out/fit_beat_5_15` : last line `summary`, refusals {}, madds 298983688, 0.878 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_beat_5_15.tables --label m6 --out out/m6_beat_5_15` : last line `summary`, refusals {}, madds 1313433600, 1.846 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law onegroup --P 5 --n 5 --label fit --out out/fit_onegroup_5_5` : last line `summary`, refusals {}, madds 284021848, 0.807 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_onegroup_5_5.tables --label m6 --out out/m6_onegroup_5_5` : last line `summary`, refusals {}, madds 1078425600, 1.313 s
- `node fit.mjs fit --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --law onegroup --P 5 --n 15 --label fit --out out/fit_onegroup_5_15` : last line `summary`, refusals {}, madds 298983688, 0.82 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/fit_onegroup_5_15.tables --label m6 --out out/m6_onegroup_5_15` : last line `summary`, refusals {}, madds 1313433600, 1.524 s
- `node fit.mjs m6 --set out/planted --ctx out/planted/windows.ctx --stage 0 --chart out/planted/planted.chart --tables out/planted/planted.tables --label m6 --out out/m6_planted` : last line `summary`, refusals {}, madds 984422400, 1.256 s
- `node fit.mjs m4a --v6d out/planted --ds out/null1 --ctx out/planted/windows.ctx --stage 0 --chart-v6d out/planted/planted.chart --chart-ds out/ch_null1_S12.chart --spread-v6d out/ch_planted_spread.f64 --spread-ds out/ch_null1_spread.f64 --shuffle-seed 52534E5348554631 --nshuf 20 --label m4a --out out/m4a` : last line `summary`, refusals {}, madds 4369173536, 8.779 s
- `node tab.mjs power --table out/tab_null_ind.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --seed 4B42504F53495431 --taper --scores --out out/power_null_ind` : last line `summary`, refusals {}, 29.192 s
- `node fit.mjs windows --text test/text.bin --sha256 c5ac7875ee1ea072b20d81308912ddf7dddacc6542972da1f161e2a0d287670b --start 1 --stride 200 --count 256 --label w --out out/windows` : last line `summary`, refusals {}, madds 0, 0.004 s
- `node tab.mjs agree --windows out/planted/windows.win --out out/agree_planted` : last line `summary`, refusals {}, 0.017 s
- `node tab.mjs agree --windows out/null1/windows.win --out out/agree_null1` : last line `summary`, refusals {}, 0.02 s
- `node haar.mjs --seed 4B45594841415231 --ndraw 200 --pmax 8 --out out/haar` : last line `summary`, refusals {}, 9.476 s
- `node tab.mjs power --table out/tab_null_shared3.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --seed 4B42504F53495431 --taper --scores --out out/power_null_shared3` : last line `summary`, refusals {}, 34.964 s
- `node tab.mjs power --table out/tab_null_shared8.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --seed 4B42504F53495431 --taper --scores --out out/power_null_shared8` : last line `summary`, refusals {}, 34.049 s
- `node tab.mjs power --table out/tab_cos_ind.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --seed 4B42504F53495431 --taper --scores --out out/power_cos_ind` : last line `summary`, refusals {}, 43.531 s
- `node tab.mjs power --table out/tab_cos_shared3.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --seed 4B42504F53495431 --taper --scores --out out/power_cos_shared3` : last line `summary`, refusals {}, 44.494 s
- `node tab.mjs power --table out/tab_cos_shared8.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --seed 4B42504F53495431 --taper --scores --out out/power_cos_shared8` : last line `summary`, refusals {}, 41.399 s
- `node tab.mjs power --table out/tab_cos_ind.f32 --rows 256 --cols 192 --nperm 200 --seed 4B42504F53495431 --taper --out out/power_perm_taper_cos_ind` : last line `summary`, refusals {}, 0.626 s
- `node tab.mjs power --table out/tab_cos_ind.f32 --rows 256 --cols 192 --nperm 200 --seed 4B42504F53495431 --out out/power_perm_plain_cos_ind` : last line `summary`, refusals {}, 0.627 s

## Where the sheet was not enough

Output and commands
1. White space of a line. E.12 writes `{"d": <decimal>, "x": "<hex>"}` with spaces and does not say whether they are part of the format. Choice: compact JSON (`JSON.stringify`). A byte comparison of lines needs this settled; a comparison of parsed fields does not.
2. Most field names of the E.13 commands and of the summary are not given. Choice, summary: `command`, `inputs` (list of `file`, `sha256`), then `keys`, `refusals`, `det_neg`, `inversions` (E commands) or `refusals`, `madds` (section 10 commands), then `seconds`. Position stats: `refused_keys, delta, eps, s_m, s_d, n, n_unequal, n_dip, n_repeat, S, vshifts, E, V, vmax, Er, L, med_a, med_b, sb, cb, Lse, kurt, gshift, H, Vg, gmax, npairs, twins, mt, mr, ratio`. Compose: `e_m, beta_m, e, beta, epsC, nM2, dl, bmin, tauE, dist_I, m_lag`, then `dE, rho, uE, dB, rhoB, uB`. Lags stats, one line a fit: `r, def, defw, h`. Between stats: `aAA, aAA_mean, aAA_sd` a key; `l, Tst, Tdip_lo, Tdip_hi` a pair. `table`: `refused, rows, cols, taper, scores, sweeps, frob_diff, col_norms, En, p, Tp, maxs, nge`. `agree`, one line a lag: `k, Ab, Ab_g, k_prime, L, L_g, SE, zt`. `haar`, one line a `p`: `p, mean, var, zm, zv`, then one line `ndraw, negdiag`. `rms`: `r, sg`, kind `stats`.
3. The command line and the file paths in the summary differ between two authors who use different directories. Only equal paths give equal summaries.
4. `synth`, `rms`, `tab.mjs` and `haar.mjs` have no `--label`, and every line carries `label`. Choice: `null`.
5. The `synth` line has two fields named `kind`. Choice: the set's kind is `set_kind`; the file hashes are one object `sha256` keyed by file name; `k` is `null` on a null set.
6. `synth --out <dir>` and "every command writes `<out>.jsonl`". Choice: `<dir>.jsonl`, beside the directory.
7. The order of lines inside a command. Choice: `charts`: stage, key, place, then S charts, W2, K charts, P3. `m1`: routes (V6D, DS; full 1, L 1, 2, 4, 8, 16), randoms (set, then k), m1 lines (name), m1a lines (name, then set). `m4a`: per set and cut the cut line, laws free1, free5, free15, beat 1, 5, 15, onegroup 5, 15, then per shuffle beat 1, 5, 15, then the three m4a lines; the word lines last. `position`: per amplitude the keys (t, then q), the twins, the stats, the permuted stats. Pooled keys: the full fit first, then groups 0 to 15.
8. The law names of a `law` line. Choice: `free1`, `free5`, `free15`, `beat`, `onegroup`, with `n` beside. One group at n = 1 has no line of its own; `D_onegroup` at n = 1 is `D_free5`.
9. "`rs` (21 or absent)". Choice: the field is left out for a closed-form law; `sweep` and `skips` are `null` there.
10. A refused key line. Choice: `refused` and nothing after it, except `angles: null` in `charts`.
11. "Cause named" for an UNRESOLVED m1 word, with no field for it. Choice: a field `cause` after `word`, present only then. The same in a red `t6` line.
12. `alias` is a field of the `chart` line only, and 3.2 says S2's lines carry it. Choice: the `chart` line only, `null` for every other chart.
13. The `n` of `m4a-word` has no field name. Choice: `n`, a list, empty when no `n` holds. "Does not on DS" is read as: DS's `law` is not true, a null included.
14. m2 has no `--stage`, its line has a field `stage`, and m3 needs the stage to join m2's lines to m1's. Choice: an optional `--stage`; without it `stage` is `null` and m3 joins by name when that name is closed at one stage only, else it exits with an error.
15. The `name` of `match` and `m2`. Choice: the chart file's base name after its last underscore, without `.chart`.
16. The names in `Cstar` carry no stage, so one name at two stages prints twice alike. Choice: names alone, as written.
17. m3 with C* empty: "prints `"window": null`", and the table has no such field. Choice: `window: null` after `Cstar`, then `blo, bhi, ratio, empty` null, word `NONE`; the field is absent otherwise.
18. The count of m2's random files. Choice: any count of 1 or more, matched charts 0 to count - 1.
19. A parameter that is unknown or given twice. Choice: an error.
20. Threads. Choice: the environment variable `READER_THREADS`, 1 to 4, 4 when unset, so the command line in the summary does not change.
21. Files written by a command whose directory is missing. Choice: the directory is made. The `.jsonl` is written only when the command ends without an error.

Charts, M1, match
22. The key's turn at stage 0: 3.5 and T6 need it computed there, section 11 counts keys at stages 1 to 12 only. Choice: computed at every stage; its cost counts in `madds` only when the key is not refused.
23. A synthetic set with `--ks 12` has the chart W2 with k = 2, and no random charts of k = 2. Choice: its D is printed, `minR` null, word `UNRESOLVED`, cause `no-random`; its m1a word `null`.
24. An m1a word when a value or `sdif` is null. Choice: `null`. The word on the DS line is formed from DS's own values.
25. A named chart present on one set only (a refused key on the other). Choice: `UNRESOLVED`, cause `absent`; present on neither: no line. A missing S, W2 or P3 file is an error.
26. `m1` takes one `--ctx` for two sets. For T6 and T8 the two synthetic sets have different bytes. Choice: the records given (T6: the planted set's; T8: null 1's) serve both sets.
27. `nulls` counts the null `D` only; a null `dif` is seen in its list. `sdif` is `null` below two values.
28. A random or matched chart whose MGS refuses. Choice: its values are null, cause `gs`, no chart file is written, the rest go on.
29. JACOBI refused on the spread. Choice: `lam` is null, no S chart and no W2, the other charts go on.

M4a, fit, M6, T6
30. A chart of k = 1, or of more than 32 rows, in `m4a`. Choice: an error. The `k` of the cut line is 3 when a row was added.
31. `m4a` null rules. Choice: `under`, `level` and `law` are null when a value they read is null or fewer than 2 shuffles stand.
32. `fit` refused. Choice: the line is printed with its cause, exit status 0, no tables file. A refused read-out has the cause `cholesky` and prints the law's `D`.
33. `t6` has no `--sigma` and `--sigmaL`, and the set's directory does not record them. Choice: section 8.1's values, always.
34. `t6` "runs `fit`, `m1`, `m6` itself", and m1 needs chart files. Choice: `t6` forms the charts itself in memory with `--ks` equal to the planted chart's k, and writes only its `.jsonl`.
35. Appendix A gives no order of operations and no route to `lambda`. Choice: JACOBI's least eigenvalue; formulas evaluated left to right as printed; sums ascending; the planted (not the fitted) `A` and `W` in `r_i` and `r_v`; `Xmax` over all windows, `Lm` over the fit's windows; the term `2^-40 (1 + Lg)` added outside the factor `2 / ln 2`, `Lg` over both runs. The bits of `maxratio` and `bits_bound` depend on these choices.
36. `t6` table fields. Choice: each of `E, b, A, W, w0, c0` is an object with `maxratio` and `over`; `S12` holds the word.
37. m5: the chart named `W1` is the chart S2. Choice: both names read `RING` at stages 1 to 9.

`madds`
38. The command to which each formula belongs, the sizes at a small set and the rounding are not stated. Choice: `charts` R1, R2 (one J a solve made), R3, R4; `m1` R5 to R8 with the actual `mb`; `match` R9; `m4a` R10 with the actual nV, nshuf + 1 class moments, nshuf + 5 closed fits, nshuf + 2 fits at n = 5, min(6, nshuf) + 2 at n = 15; `fit` R11's first two terms and the one fit; `m6` R11's third term; `t6` the sum of its parts; every other command 0; `Math.round` at the end. The E.13 commands print no `madds`, as E.12 lists their summary.

The key's reads
39. `--twins` together with `--carrier` in `position`: no formula for a carrier's twin. Choice: an error.
40. Statistics that a short position range leaves without terms, or with fewer terms than `--dwin`. Choice: `null`. Shifts must lie in 1 .. `--cmp`.
41. `med_a` and `med_b` without `--dwin`. Choice: `null`.
42. Kinds of the compose lines. Choice: `compose` a position, `stats` for the units. The polar keys of `M_t^q` are counted in the summary's keys.
43. The `inversions` count of the summary. Choice: over the keys not refused.
44. The synthetic tables: E.15 names their kinds (192 independent 1/f columns, 3 and 8 shared curves, each with and without a cosine line at 15) and gives no recipe or seed, and no seed or draw count for `haar.mjs`. Choice: tables made by `test/mktab.mjs` (the recipe and its seed are in that file); `haar.mjs` at seed `4B45594841415231`, 200 draws, `--pmax 8` (E.15's 16 tests).

## Where the sheet contradicts itself, or a stated result does not hold

A. T6, part 2: "S12 is closed (the planted carrier found)". On the sheet's own planted set, seeds and sizes it is not: `D_V6D` of S12 is 0.862496 and `minR_V6D` is 0.848521; 24 of the 200 random charts lie under S12. The word is OPEN and T6 reads RED. A direct least-squares fit on the pairs, without the block route, gives the same D to within 3e-8 on a 64-window set. The cause: outside noise is 2^-4 a direction, so a random chart of 12 rows holds the 12 planted numbers mixed, with about 4 % noise, and M1's rate is the free map at period 1, which has a D of 0.856 on the planted chart itself. Parts 1 and 3 of T6 hold with every entry inside its bound (largest ratio 0.49).
B. Section 11, row R10: the formula as written gives 9.6671e11 at the model's sizes; the table prints 9.7955e11 (1.3 % more). Row R11 gives 1.66355e11 against 1.6638e11 with an n = 15 fit as its "one fit". Every other row R1 to R9 reproduces. Section 11 says a count that differs from the table's stops the run, so M4a's count stops it as the sheet stands.
C. Section 11, rows R2 and R3, count no key at stage 0; sections 3.5 and 8.4 compute one there.
D. Section 5.4 at n = 15: the update holds the map's other two occurrences at their old values, and the residual grows without bound: on the planted chart `rs` goes from 5.9e5 (sweep 0) to 3.9e154 (sweep 1), and 295 of 300 updates are then skipped. The sweep returned is 0 on 131 of the 132 n = 15 law lines of the M4a run (planted against null 1, 20 shuffles). The n = 15 columns of M4a therefore read the start (the period-1 fit applied as `S_0` three times), not a fit. Appendix B.3 says `rs` "can rise"; it does not say that no sweep improves.
E. M4a on the planted set itself: with the planted chart, cut by the chart's principal axes, the beat at n = 1 has D 0.606, 0.574, 0.533 (block, deal, snake) against 0.00064 with the planted grouping (`fit`) and 0.092 for the free maps at period 15. The word is NOT-THE-LAW at all three cuts: the three cuts do not recover the planted groups, so M4a does not find the planted beat, and no test of the sheet reads this.
F. M4a on a null: `law` is true at n = 15 on null 1 at all three cuts, because the start above predicts nothing and overfits less than the free maps. The rule "true on V6D and not on DS" is what holds the word, and `level` is a one-sided comparison that any law better than the free period-15 maps on the read's half passes.
G. M3: with `blo <= 0` the ratio is Infinity and the word is TIER even when `bhi <= blo`, where the same paragraph calls the window empty. The code follows the sheet.
H. The planted log-probabilities are the logits, not normalised (8.2), while section 2 calls the file log-probabilities: `bm` on the planted set is -6.06 bits. No test reads `bm`.

## Scripts

2d3787867ad13ec8b54438e2af01250e660254cd7fc2363618166d9a4184cfa5  fit.mjs
38dbe55f40068750a7abaa65daaddf14b6a3b9989e2719948c60406a4fe93efd  haar.mjs
f5e7149dde0fefc2e0b5b49969a2a18742b0a51adf54c5b91440ba8be4667917  tab.mjs
Session end (UTC): 2026-12-24T01:11:15Z

# SECOND SESSION: the mended sheet

Start (UTC): 2026-12-24T02:11:40Z. SHEET.md (mended, sha256 fe5b61bc322b70b405e54d750fe683978377ac6561a4b14430b0278f8a6d9733) and SHEET_1.md handed over by the operator; SHEET.md read by section 14 first, then whole.
Scripts before:
2d3787867ad13ec8b54438e2af01250e660254cd7fc2363618166d9a4184cfa5  fit.mjs
38dbe55f40068750a7abaa65daaddf14b6a3b9989e2719948c60406a4fe93efd  haar.mjs
f5e7149dde0fefc2e0b5b49969a2a18742b0a51adf54c5b91440ba8be4667917  tab.mjs

## What was changed, by section of the new sheet
- core.js: command text with base names, `inputs` as a list, `refusals` sorted, `madds`, the four key fields, the `time` line (9); exit status 2 (2); READER_THREADS 1 to 4, 1 when unset (0).
- fit_core.js: the 29 pair classes and the residue moments (4.1); Z2, the six orders and the group sums (4.3); residue moments of a chart (4.5); a table a frame (5.1, 5.2); six laws, each one solve (5.3); POLARK (1.8); turning by R (1.9); the turn (5.4); the kernel-form chart (5.5); the kernel tables (5.7); the noise bar (6.2). Gone: the full part, the alternating fit, one group, n = 15.
- fit_main.js: section 11's formulas; charts, m1 with five laws, match --name, m2 from remove lines, m3, m4a with found turns, fit --turn, synth in two passes with the hidden part, t6 with five parts.
- fit_key.js: the output fields E.0 decides. No arithmetic changed.
- tab_main.js: `make`, one `table` line and one `agree` line. haar_main.js: `pmax` on the last line.

## Tests of the second session (files under ./test, planted and null sets at N = 64, at most 2 threads)
- test/lit2.mjs: residue moments Mr_3 and Mr_14, part L, place 5 and a shuffled group sum against sums written straight from the sheet: 0 bits differ. Every law, on the real order and on a shuffle, with a copied and a found turn: NUM / tz equals the sum of |z - prediction|^2 over the read's pairs over the sum of |z|^2 to 4e-12 relative at most. R0 is orthogonal to 6e-15. In the kernel-form chart the turn is T^-1 to 2.8e-5 (R0^3 itself is off I by 2.3e-4). The residue route (4.5) and the window route (4.3) agree to 1.2e-12 relative; the noise bar by both to the last two digits.
- 1 and 2 threads: charts, m1, m4a (20 shuffles), match and three fits with their m6 at N = 64; four commands of fit and m6 and the whole of t6 on the planted set at N = 256: every line but `time` equal, and the files equal.
- charts and m1 at stage 10 with all charts of section 3.5 and P3 (the N = 64 sets as stage 10): exit 0.
- Part E's commands on a state file of 896 windows: every real and every key sha256 equals the first session's, for position, position --carrier, compose, compose --reverse --carrier, lags, between, rms. A set with refused keys writes nulls as E.0 says.
- m2 and m3 on remove lines made up by the test: CARRIED, NOT-CARRIED, TIER, NONE and UNRESOLVED each reached. Fourteen wrong command lines each exit with status 2 and write nothing.
- test/cost2.mjs: rows R1 to R13 of section 11 recomputed from the formulas at the model's sizes agree with the table's five digits, the sum with 8.7665e12, the whole program 9.83055e13.
- test/seeds.mjs: the fifteen table seeds, from a SplitMix64 written afresh in BigInt (table_seeds.txt).

## Where the mended sheet was not enough
Each line is a place, and what these scripts do.
1. 9, names. The sheet names no output prefix or label for a run. Used: `planted`, `null1`, `null2`, `t6`, `charts_null1`, `charts_null2`, `m1_t8`, `m4a_t8`, `table_00` to `table_14` (`.f32`), `power_00` to `power_14`, `haar`; labels `t6` and `t8`; set names `V6D` for null 1 and `DS` for null 2. They stand in the `summary` line's `command` and in `label`.
2. 9, `command`. An output or chart prefix counts as a file argument and is replaced by its base name; so is each entry of a comma-separated file list. Hexadecimal digits stay in the case given.
3. 9, `inputs`, "in the order first read". The order is the implementer's. Used: the order of section 10's flags; in a set, the stage, then `logp.f32`, then the records; in `m1` for each set its chart files in the charts' order, then its spread file; in `t6` planted `stage_00.f32`, `logp.f32`, `windows.ctx`, `planted.chart`, `planted.hidden`, `planted.scale`, `planted.tables`, then the null's `stage_00.f32` (its `windows.ctx` is not read, T6 reads both sets with the planted records).
4. 9, `refusals`. Each cause is counted once, where it arises. A turn or law that is null because the free fit before it refused carries that cause in `refused` and adds nothing to the count; a refused route is counted once, not once a chart. The causes `no-random`, `absent` and `no-m2` name a word and are not counted. A null noise bar is counted once a bar read.
5. 9 and E.13, the key fields. `keys_refused` is one integer, the causes being in `refusals`. `tab.mjs power`, `tab.mjs agree` and `haar.mjs` are commands of E.13 and write `keys` 0, `keys_refused` 0, `det_neg` 0, `inversions` {}; `tab.mjs make` is section 10's and does not.
6. 0, READER_THREADS outside 1 to 4 is an error, exit status 2.
7. 3.4, 9, `--ks` at stages 10 to 12: no `P3`, no place matrix, no `place` line, and its solve is not in `madds`.
8. 3.6, 7.3: the random charts' routes are formed at h = 16 only, the one read; section 11 counts all five and `madds` follows section 11.
9. 6.2, "summed over every class": `hv` and `Z2` are summed with one accumulator an entry over `j` ascending, then `o` (the real order has one), whatever the law.
10. 6.2: step 1's JACOBI is done before step 2's count is read, so a refusal of both kinds is `jacobi`.
11. 5.4: a refusal of JACOBI(Rs) leaves the turn standing, writes the three counts null and counts `jacobi`.
12. 7.2, section 9's `m1` line: when a chart is absent on DS, `D_DS` is null, its turn line is all null with `refused` `absent`, and its `m1a` line on DS is null but for `sdif`. When every law refused on V6D, `law` is null and the cause is `free1`'s. The first cause that applies is written, in the order absent, null on V6D, null on DS, no-random. A chart with no random charts still has its `xi` and its best law.
13. 7.2: M1 names the charts found on V6D among the names of section 3.5; a chart file on DS alone is not read.
14. 7.3: the `word` of the DS line reads DS's own `sdif`; the rule names V6D's alone.
15. 7.4: `m2` finds a `chart` line by the file's whole base name without `.chart` (section 2), while the `m2` line's `name` is the part after the last `_` (section 10). A missing or doubled line, or a second `base` line, is an error.
16. 7.5: the cause of a closed chart without an `m2` line is written `no-m2`, with every other field null. An `m2` line whose `stage` is null answers no chart.
17. 7.6, 9: the `axes` line's `k` is the chart file's row count, before a row is added; `axes` lists every eigenvalue of `Sc`, `kp` or more. A set whose axes refuse writes an `axes` line and its two `m4a` lines, clauses false.
18. 7.6, 9: for each shuffle the lines are `turn` 1, `law` 1, `turn` 5, `law` 5. The shuffles' `free15` and `free3` are not printed.
19. 7.7: `RING` needs the name `S2`; `W1` is not taken for it.
20. 5.3, 10: `--law beat` without `--turn` is an error.
21. 9, `chart_sha256` of `fit`: the sha256 of the chart it writes, null when it writes none. A fit refused before its bytes are counted has `nV` null and `madds` 0.
22. 7.8: the count of refused steps stands under the cause `step`.
23. 9, `synth`: a refused planted set writes no set file and has `sh` and `sha256` null. `--k` with `--kind null` is accepted and not used.
24. 9, `table` of `make`: `seed` is a string of 16 lowercase hexadecimal digits; `rms` is null without `--cos`; `<out>.jsonl` is the table file's name with `.jsonl` added.
25. A.4: `||Th_i||_2` of the read-out's solve term is of the fitted column centred over the bytes, the coefficients first, then the constant.
26. A.7: `tz` is `free1`'s (the laws' `tz` differ in their last bits because their classes add in another order); `XS` is two-level over the read's windows and all 256 positions, each |x|^2 its own sum; `trCu = (sh * sh) * hR + (sigmap * sigmap) * ((k - qR) - hR)`; `Vmax = 2 * NUMmax + 2 * ((np * trCu + 2 * su * Math.sqrt(k * np * xL)) + 2 * su * xL)`; `hR` and `qR` one accumulator, rows then columns.
27. A.8: `Ctr NNi Ctr^T` is `MULNT(MUL(Ctr, NNi), Ctr)`, not A.5's double sum; `rmax` is the largest `r_i` of A.3 with the maps `A_j` as planted (`free15`'s own maps are the same numbers in permuted order); `S*` is MULTN of the planted stack, frames then bytes; `|dX|` is `dS * (|B| + |A*|)`.
28. 8.4: `t6` counts `m6`'s formula twice in `madds`, whole, once a table. Its `cause` is null when it reads red without a refusal.
29. 8.4: T8.1 and T8.2 name one record file; null 1's is given.
30. E.0: `h` of `lags` is a list over `k = 2 .. kmax - 1`; `n_p` is written as computed, also when it is 0 or below, and the three counts are then 0; statistics whose flag was not given are written null; `perm` stands before `t`; a `compose` line that is not refused has no `refused` field.

## The commands of the second session (READER_THREADS=2, nice -n 19), from out2.log
- exit 0: node fit.mjs synth --kind planted --seed 52534E504C4E5431 --useed 52534E4259545031 --N 256 --k 12 --out out2/planted
- exit 0: node fit.mjs synth --kind null --seed 52534E4E554C4C31 --useed 52534E4259544E31 --N 256 --out out2/null1
- exit 0: node fit.mjs synth --kind null --seed 52534E4E554C4C32 --useed 52534E4259544E32 --N 256 --out out2/null2
- exit 0: node fit.mjs t6 --planted out2/planted --null out2/null1 --label t6 --out out2/t6
- exit 0: node fit.mjs charts --set out2/null1 --setname V6D --ctx out2/null1/windows.ctx --stage 0 --ks 12 --label t8 --out out2/charts_null1
- exit 0: node fit.mjs charts --set out2/null2 --setname DS --ctx out2/null2/windows.ctx --stage 0 --ks 12 --label t8 --out out2/charts_null2
- exit 0: node fit.mjs m1 --v6d out2/null1 --ds out2/null2 --ctx out2/null1/windows.ctx --stage 0 --charts-v6d out2/charts_null1 --charts-ds out2/charts_null2 --seed 52534E4348525431 --ks 12 --label t8 --out out2/m1_t8
- exit 0: node fit.mjs m4a --v6d out2/null1 --ds out2/null2 --ctx out2/null1/windows.ctx --stage 0 --chart-v6d out2/charts_null1_S12.chart --chart-ds out2/charts_null2_S12.chart --spread-v6d out2/charts_null1_spread.f64 --spread-ds out2/charts_null2_spread.f64 --shuffle-seed 52534E5348554631 --label t8 --out out2/m4a_t8
- exit 0: node tab.mjs make --kind indep --seed E247190C57F9EEF9 --out out2/table_00.f32
- exit 0: node tab.mjs power --table out2/table_00.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_00
- exit 0: node tab.mjs make --kind shared3 --seed 183C170998DA8B56 --out out2/table_01.f32
- exit 0: node tab.mjs power --table out2/table_01.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_01
- exit 0: node tab.mjs make --kind shared8 --seed 7B0A223869C9C4E6 --out out2/table_02.f32
- exit 0: node tab.mjs power --table out2/table_02.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_02
- exit 0: node tab.mjs make --kind indep --seed 503B8CC43EB99FAE --out out2/table_03.f32
- exit 0: node tab.mjs power --table out2/table_03.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_03
- exit 0: node tab.mjs make --kind shared3 --seed 1A518E03D56AA259 --out out2/table_04.f32
- exit 0: node tab.mjs power --table out2/table_04.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_04
- exit 0: node tab.mjs make --kind shared8 --seed 07542E792975A405 --out out2/table_05.f32
- exit 0: node tab.mjs power --table out2/table_05.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_05
- exit 0: node tab.mjs make --kind indep --seed 36342B487469AF1B --out out2/table_06.f32
- exit 0: node tab.mjs power --table out2/table_06.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_06
- exit 0: node tab.mjs make --kind shared3 --seed EA5254214A181485 --out out2/table_07.f32
- exit 0: node tab.mjs power --table out2/table_07.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_07
- exit 0: node tab.mjs make --kind shared8 --seed D86878B44053FFF8 --out out2/table_08.f32
- exit 0: node tab.mjs power --table out2/table_08.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_08
- exit 0: node tab.mjs make --kind indep --seed CD0BAEF0CDB17650 --out out2/table_09.f32
- exit 0: node tab.mjs power --table out2/table_09.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_09
- exit 0: node tab.mjs make --kind shared3 --seed 4FA5272EC8D48BF0 --out out2/table_10.f32
- exit 0: node tab.mjs power --table out2/table_10.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_10
- exit 0: node tab.mjs make --kind shared8 --seed E70B8EA0F4C4F824 --out out2/table_11.f32
- exit 0: node tab.mjs power --table out2/table_11.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_11
- exit 0: node tab.mjs make --kind indep --cos --seed E71DD1DF47C802EE --out out2/table_12.f32
- exit 0: node tab.mjs power --table out2/table_12.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_12
- exit 0: node tab.mjs make --kind shared3 --cos --seed 93659A2A4E0F3D04 --out out2/table_13.f32
- exit 0: node tab.mjs power --table out2/table_13.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_13
- exit 0: node tab.mjs make --kind shared8 --cos --seed 1EC7216653DBCC06 --out out2/table_14.f32
- exit 0: node tab.mjs power --table out2/table_14.f32 --rows 256 --cols 192 --nsurr 3100 --swin 11 --taper --scores --seed 4B42504F53495431 --out out2/power_14
- exit 0: node haar.mjs --seed 4B48414152303031 --ndraw 1000 --pmax 8 --out out2/haar

## Results of ./out2
- T6 GREEN: tables largest ratios to bound E 0.110060, b 0.114117, A 0.120809, W 0.375083, w0 0.301491, c0 0.583652, none over; closed CLOSED, D_best 0.00123732 < Lmin 0.30134; bits 3.57692e-6 <= 0.0586168; turn eps 0.00514468 <= Beps 0.663264 < 3/4, n_one 4; beat BEAT-LAW [1,5].
- T8.1: S12 OPEN, W2 UNRESOLVED (no-random), K12 OPEN: none closed. T8.2: NOT-THE-LAW, signal false at n = 1 and 5 on both sets. T8.3: null tables 00 to 11 list nothing, cosine tables 12, 13, 14 list (15) alone; haar largest |zm| 1.24948, |zv| 1.31185, under 3.4205.

## What in the mended sheet contradicts itself, or reads otherwise than its words
1. E.12 puts the seconds in the summary and makes it the last line; section 9 puts them in a `time` line after it. E.0 says section 9 holds; followed.
2. Section 11 counts the random charts' routes at five h, section 7.3 reads one (choice 8).
3. Section 2 names a `remove` line by the file's base name, section 9's `m2` line by the part after the last `_` (choice 15).
4. M4a on the planted set, planted at n = 1, names n = 5 too. With the planted set on both sides, 200 shuffles: n = 1 D_beat 0.000746631, D_free1 0.804085, D_ref 0.000749647, xi 0.0330944, least shuffle 0.558199; n = 5 D_beat 0.65066, D_free1 0.804085, D_ref 0.650349, xi 0.0584894, least shuffle 0.83166. All four clauses hold at both n. The list [1,5] passes T6's fifth part, which asks that it hold 1. A list with 5 in it does not by itself say that a byte is a frame.
5. At N = 64 the planted set reads RED on the turn alone, Beps 1.534 > 3/4: the bound needs N = 256.

## Scripts after
1c06ca85816329c1416dad1552dee4986d4717e1981c64062f3df212d0ea7bdf  fit.mjs
6f53ab0263401fe57038fe6c2242d69b85040edc23f084978ed921144b92c0c5  haar.mjs
c154f012eba71401f6d933d5e5e851761fafbf5213f093f0e0be4d6f7cd15db5  tab.mjs

Files opened: SHEET.md, SHEET_1.md, BRIEF.txt, and files these sessions made in this directory. No run was cut for size: all ran at the sheet's sizes.
Second session ended 2026-12-24T02:58:16Z
