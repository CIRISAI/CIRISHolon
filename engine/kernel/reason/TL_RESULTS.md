# TL, the lead at 6,000 steps (R54): results

**The bar is missed: (a) is over (b) at 6,000 steps.** At the last step of the 6,000-step recipe (12,288,000
training bytes, four times F2's) on seeds 1 to 5, the plain arm (b) reads under the beat, arm (a), on every seed:
`L_s(6,000) = b_b(s) − b_a(s)` is −0.0330, −0.0339, −0.0564, −0.0591 and −0.0490 bits a character on ORIGIN-1's 400
scoring windows, mean L −0.04628000000 against twice the standard error 0.01098897629, decided in whole units of
1e-4 at S = −2314, n 5 of 5. The row's clause for (a) over (b) fires: the plain arm is under the beat at length. On
four of the five seeds the lead changes sign between steps 1,500 and 3,000 of the recipe; on seed 3 L is under 0 from
step 1,500. Arm (f), the row's next read, is under (a) and level with (b) on the three seeds it has (seeds 1, 2, 3).

These numbers had been printed by the orchestrator before this lane's read: `f2stats paired --x a --y b --steps 6000`
on the same logs printed d = −0.0330, −0.0339, −0.0564, −0.0591, −0.0490, mean −0.04628, standard error 0.005494,
S = −2314, "(a) at 6000 is over (b) at 6000". This lane's read is the record's read of the same logs by the `tl`
command with its tests and plants; its numbers equal the orchestrator's printed ones to the last digit
(`/home/user/runs/tl/mend2/paired_6000.txt`: mean −0.04628000000, standard error 0.005494488147, S = −2314). The bar was
written at 02:04 UTC on 2026-12-25 (REASON.md part 6.2, row "TL the lead at 6,000 steps"), before any score at the
recipe's last step.

Regime: arms (a) and (b) as F2 trains them, the recipe at 6,000 steps (ORIGIN-1's with its length changed: warm-up
100 steps, the cosine over 6,000, 16 windows of 128 bytes a step), trained on TinyStories-valid (19,447,282 bytes,
sha256 94e43181…cb38b4), scored on ORIGIN-1's 400 windows of TinyStories-train bytes 80,000,000 to 81,999,999
(sha256 325732e6…0d7144; both digests as `sha256sum` prints them in `/home/user/runs/tl/mend2/data_digests.txt`),
128 predictions a window. Each arm's score is the last `F2 arm … step 6000` line of its log;
the checkpoints are the log's `score at step S` lines at S = 1,500, 3,000 and 4,500, scores inside the recipe taken
before the cosine has ended. The builds are the brief's statement, not the logs' (no log carries a build commit):
native builds of `924c8b9ea957e2b83941ccaede17a7b7ba47f9b9` for arms a and b (worker 1 ran seeds 2 and 3, worker 2
ran seeds 1, 4, 5 and 9) and of `ade2fa114dc90cafb5e1a613e059ef615048dec0` for arm f (worker 3). The worker of each
log stands in `/home/user/runs/tl/worker_logs_manifest.tsv`. Each of the sixteen logs is taken in by digest: its sha256 and byte
count equal the ones its worker stated in its `LOG` line (the manifest's `equal` on all sixteen), and the logs are
kept byte for byte in `logs/f2r6000/` with `SHA256SUMS` and `SOURCES.tsv` (file, worker, build commit). The
statistics are by the second instrument, `f2stats.mjs` (Node), on the workers' printed scores: the mean over the
seeds, the standard deviation dividing by n − 1, its standard error over √n, the answer decided exactly in whole
units of the scores' last printed decimal by `paired`'s own arithmetic.

The cost of each arm on the phone's scale (REASON.md part 6.3): arm (a) 3,588,096 multiply-adds a byte, 1,100,035
numbers, a download of 4,400,248 bytes; arm (b) 3,588,096 multiply-adds a byte, 3,201,024 numbers, 12,804,360 bytes;
arm (f) 1,130,880 multiply-adds a byte and (a)'s 1,100,035 numbers. The numbers counts are the logs' headers; the
bytes are the brief's for line TL (4,400,248 and 12,804,360).

## The tool's lines, as printed

`node f2stats.mjs tl --logs /home/user/runs/f2/worker-logs` (`/home/user/runs/tl/mend2/tl.txt`, commit `5237111d3`,
load 30.15; the same lines from the kept copy in `logs/f2r6000/`, `/home/user/runs/tl/mend2/tl_kept.txt`; the TL lines
equal the first read's at `421542750`, `/home/user/runs/tl/tl.txt`, line for line):

```
TL seed 1 step 1500: a 1.7483 b 1.7569 L +0.0086 (checkpoint inside the recipe, no bar)
TL seed 1 step 3000: a 1.5118 b 1.4959 L -0.0159 (checkpoint inside the recipe, no bar)
TL seed 1 step 4500: a 1.3578 b 1.3257 L -0.0321 (checkpoint inside the recipe, no bar)
TL seed 1 step 6000: a 1.3054 b 1.2724 L -0.0330
TL seed 2 step 1500: a 1.7429 b 1.7606 L +0.0177 (checkpoint inside the recipe, no bar)
TL seed 2 step 3000: a 1.5078 b 1.4905 L -0.0173 (checkpoint inside the recipe, no bar)
TL seed 2 step 4500: a 1.3526 b 1.3200 L -0.0326 (checkpoint inside the recipe, no bar)
TL seed 2 step 6000: a 1.2992 b 1.2653 L -0.0339
TL seed 3 step 1500: a 1.7232 b 1.7225 L -0.0007 (checkpoint inside the recipe, no bar)
TL seed 3 step 3000: a 1.5016 b 1.4476 L -0.0540 (checkpoint inside the recipe, no bar)
TL seed 3 step 4500: a 1.3449 b 1.2938 L -0.0511 (checkpoint inside the recipe, no bar)
TL seed 3 step 6000: a 1.2932 b 1.2368 L -0.0564
TL seed 4 step 1500: a 1.7401 b 1.7479 L +0.0078 (checkpoint inside the recipe, no bar)
TL seed 4 step 3000: a 1.5202 b 1.4737 L -0.0465 (checkpoint inside the recipe, no bar)
TL seed 4 step 4500: a 1.3732 b 1.3134 L -0.0598 (checkpoint inside the recipe, no bar)
TL seed 4 step 6000: a 1.3152 b 1.2561 L -0.0591
TL seed 5 step 1500: a 1.7532 b 1.7552 L +0.0020 (checkpoint inside the recipe, no bar)
TL seed 5 step 3000: a 1.5157 b 1.4789 L -0.0368 (checkpoint inside the recipe, no bar)
TL seed 5 step 4500: a 1.3633 b 1.3163 L -0.0470 (checkpoint inside the recipe, no bar)
TL seed 5 step 6000: a 1.3109 b 1.2619 L -0.0490
TL seed 1: the lead changes sign between steps 1500 and 3000
TL seed 2: the lead changes sign between steps 1500 and 3000
TL seed 3: L is under 0 from step 1500
TL seed 4: the lead changes sign between steps 1500 and 3000
TL seed 5: the lead changes sign between steps 1500 and 3000
TL bar: (a) under (b) at 6,000 steps, seeds 1 to 5: mean L -0.04628000000 twice the standard error 0.01098897629; n 5 of 5; answer: (a) is over (b); bar: MISSED
TL seed 9 (the exploring seed, in no statistic):
  TL seed 9 step 1500: a 1.7269 b 1.7539 L +0.0270 (checkpoint inside the recipe, no bar)
  TL seed 9 step 3000: a 1.5205 b 1.4903 L -0.0302 (checkpoint inside the recipe, no bar)
  TL seed 9 step 4500: a 1.3700 b 1.3227 L -0.0473 (checkpoint inside the recipe, no bar)
  TL seed 9 step 6000: a 1.3176 b 1.2660 L -0.0516
  TL seed 9: the lead changes sign between steps 1500 and 3000
TL (f) against (a): mean d 0.02146666667 twice the standard error 0.005659603441; n 3 of 5; answer: (f) is under (a) (the row's clause for (a) over (b); read complete at n = 5)
TL (f) against (b): mean d -0.01963333333 twice the standard error 0.02052294109; n 3 of 5; answer: level (the row's clause for (a) over (b); read complete at n = 5)
```

The paired arithmetic under the bar line (`mend2/tl.txt`): standard deviation (n − 1) 0.01228604900, standard error
0.005494488147, decided in whole units of 1e-4 at S = −2314, n = 5.

## Seeds and checkpoints

`L = b_b − b_a` in bits a character; the first three columns are checkpoints inside the 6,000-step recipe, with no bar.
The tool prints L in the unit of the longer of the two scores' last decimals: every score in the sixteen logs has four
decimals, so every L here has four. A score printed with five gives an L in five (a test holds it), and the bar is
decided by `paired`'s arithmetic in that same unit.

| seed | L at 1,500 | L at 3,000 | L at 4,500 | L at 6,000 | the lead changes sign |
|---|---|---|---|---|---|
| 1 | +0.0086 | −0.0159 | −0.0321 | −0.0330 | between steps 1,500 and 3,000 |
| 2 | +0.0177 | −0.0173 | −0.0326 | −0.0339 | between steps 1,500 and 3,000 |
| 3 | −0.0007 | −0.0540 | −0.0511 | −0.0564 | L is under 0 from step 1,500 |
| 4 | +0.0078 | −0.0465 | −0.0598 | −0.0591 | between steps 1,500 and 3,000 |
| 5 | +0.0020 | −0.0368 | −0.0470 | −0.0490 | between steps 1,500 and 3,000 |

The scores of each arm at each checkpoint, (a) then (b):

| seed | 1,500 | 3,000 | 4,500 | 6,000 |
|---|---|---|---|---|
| 1 | 1.7483, 1.7569 | 1.5118, 1.4959 | 1.3578, 1.3257 | 1.3054, 1.2724 |
| 2 | 1.7429, 1.7606 | 1.5078, 1.4905 | 1.3526, 1.3200 | 1.2992, 1.2653 |
| 3 | 1.7232, 1.7225 | 1.5016, 1.4476 | 1.3449, 1.2938 | 1.2932, 1.2368 |
| 4 | 1.7401, 1.7479 | 1.5202, 1.4737 | 1.3732, 1.3134 | 1.3152, 1.2561 |
| 5 | 1.7532, 1.7552 | 1.5157, 1.4789 | 1.3633, 1.3163 | 1.3109, 1.2619 |

The checkpoints the row quotes as seen before it was written (+0.0086, +0.0177, −0.0007 and +0.0270 at step 1,500 on
seeds 1, 2, 3 and 9; −0.0159 and −0.0302 at step 3,000 on seeds 1 and 9) are the tool's lines above to the last digit.

## Seed 9, apart

The exploring seed is in no statistic. At 6,000 steps (a) reads 1.3176 and (b) 1.2660, L −0.0516; L is +0.0270 at
step 1,500 and changes sign between steps 1,500 and 3,000, as on seeds 1, 2, 4 and 5. A test changes seed 9's scores
and reads the bar line unchanged.

## Arm (f) against both

Arm (f) at step 6,000 is read on seeds 1, 2 and 3: 1.2791, 1.2776 and 1.2767. Against (a), `d = b_a − b_f` is
0.0263, 0.0216 and 0.0165, mean 0.02146666667 against twice the standard error 0.005659603441: (f) is under (a) on
n 3 of 5. Against (b), `d = b_b − b_f` is −0.0067, −0.0123 and −0.0399, mean −0.01963333333 against twice the
standard error 0.02052294109: level on n 3 of 5. Arm (f) on seeds 4 and 5 at 6,000 steps is in training on worker 1
by the brief; at 08:35 UTC the logs directory holds no (f) log at 6,000 steps for either (`mend2/tl.txt`: n 3 of
5). No part of this read holds them, and the read is complete at n = 5. On seed 9, (f) reads 1.2809 at step 6,000,
in no statistic.

## What the missed clause names next

The row's clause for (a) over (b): "the plain arm is under the beat at length, and the shape for a long run is read
on arm (f) at 6,000 steps on the same seeds against both, with the step at which the lead changes sign printed for
each seed". The sign changes are printed above. The read owed is arm (f) at 6,000 steps on seeds 4 and 5 (worker 1),
then the same command, `f2stats.mjs tl`, on the logs directory with those two logs in it, for `TL (f) against (a)` and
`TL (f) against (b)` at n 5 of 5.

## Printed beside, no bar

F2's lead at the 1,500-step recipe, `node f2stats.mjs paired --x a --y b --steps 1500` on the same logs directory
(`/home/user/runs/tl/mend2/paired_1500.txt`): d = 0.0469, 0.0484, −0.0063, 0.0304 and 0.0231 on seeds 1 to 5, mean
0.02850000000, standard error 0.009945803135, twice it 0.01989160627, S = 1425, "(a) at 1500 is under (b) at 1500".
The manifest marks six of these ten 1,500-step logs (`f2-a-s1.log`, `f2-b-s1.log` to `f2-b-s5.log`) with worker `?`
and `DIFFERS` against any worker's `LOG` line; they are read as they stand in the directory.

Another line's numbers on the same 400 windows, with no difference taken and no bar: KR's table cut by cost at 8
bytes of context reads 1.2564 bits a character within 4,400,248 bytes (arm (a)'s download) and 1.2377 within
12,804,360 bytes (arm (b)'s), `KR_RESULTS.md` on lane/kr at `160fb5362` (under the mended reading of K,
1.2563856195 and 1.2377429230), at nine lookups a byte and no multiply-adds.

## Not claimed

- One text, one width, one recipe family: TinyStories, the arms' width as F2 builds them, ORIGIN-1's recipe with its
  length changed.
- A checkpoint inside the 6,000-step recipe is a score before the cosine has ended; it is not the end score of a
  shorter recipe, and the step at which the lead changes sign is a step inside this recipe.
- Seed 9 is in no statistic.
- Arm (b) holds 2.91 times arm (a)'s numbers (3,201,024 against 1,100,035) at the same 3,588,096 multiply-adds a byte.
- Arm (f) is read on three of the five seeds.

## Commands

From `engine/kernel/reason/`, each through `/home/user/runs/tl/run.sh OUT -- COMMAND`, which writes the command, the
commit, the date, the load and the processor above the output; the outputs at `5237111d3` are under
`/home/user/runs/tl/mend2/`, each opening with those five lines:

```
node f2stats.mjs tl --logs /home/user/runs/f2/worker-logs                         > tl.txt
node f2stats.mjs tl --logs /home/user/wt/tl/engine/kernel/reason/logs/f2r6000    > tl_kept.txt
node f2stats.mjs paired --x a --y b --steps 1500 --logs /home/user/runs/f2/worker-logs > paired_1500.txt
node f2stats.mjs paired --x a --y b --steps 6000 --logs /home/user/runs/f2/worker-logs > paired_6000.txt
node f2stats.test.mjs                                                             > tests.txt
node scorecard.test.mjs                                                           > scorecard_tests.txt
node f2stats.plants.mjs                                                           > plants.txt
bash /home/user/runs/tl/mend2/other_commands.sh                                   > other_commands.txt
bash /home/user/runs/tl/mend2/data_digests.sh                                     > data_digests.txt
bash /home/user/runs/tl/mend2/attack_cases.sh                                     > attack_cases.txt
```

## Tests and plants

`f2stats.test.mjs`: 32 of 32 green (`/home/user/runs/tl/mend2/tests.txt`), 16 earlier tests and 16 for `tl`: TL met,
with the checkpoint lines in the brief's order, level, over;
a tie at exactly twice the standard error (d = 3, 3, 3, 3, −2 ten-thousandths, S² (n − 1) = 4 Q) read level and one
ten-thousandth more read under; four of five seeds (bar NOT READ, exit 1); each refusal (a checkpoint line missing,
a header of `6000 steps of 24000` and of `1500 steps of 6000`, a weights line naming `arm_a.s2.6000.bin` or
`arm_a.s2.r24000.bin`, a last line at step 4500, a log cut 20 bytes or 1 byte before its end, `score at step 6000`
unlike the last line, the arm or the seed differing between header, weights line and last line, two numbers counts
for one arm, two texts for one run; the same text twice read once); a cut copy of a log beside its whole copy
refused, before it or after it in the listing, and a cut copy alone passed over (bar NOT READ, exit 1); `tl --seeds`
refused; seed 9 changed with the bar line unchanged; seed 9's (f) log in neither (f) read; a score with five
decimals on (b)'s side; a log with CR LF line ends read as the same log with LF (one log, and every log of seeds
1 to 5); the sign change at each of the three places and none
either way; an L of exactly 0; arm (f) against both, each number formed again by the test from whole
ten-thousandths; the kept logs against `SHA256SUMS` and `SOURCES.tsv`. `scorecard.test.mjs`: 17 of 17 green,
unchanged (`/home/user/runs/tl/mend2/scorecard_tests.txt`). `f2stats.test.mjs` removes every folder it makes;
`scorecard.test.mjs` leaves its `scorecard-*` folders in the temp directory.

`f2stats.plants.mjs`: the control green, then 11 earlier plants and 27 for `tl`, each one edit matching once
(26 to the script, one byte changed in a copy of the kept logs read through `TL_LOGS`), each turning a named test
red: 38 of 38 caught (`/home/user/runs/tl/mend2/plants.txt`).

The other commands print what they printed before: `paired` (at 1,500 and 6,000, and (f) against (a)), `spread`,
`lead`, `all` and `runs` on `/home/user/runs/f2/worker-logs` give the same bytes from the script at `31ff7ea92` and at
`5237111d3` (`/home/user/runs/tl/mend2/other_commands.txt`, 7 of 7 the same). The attack's 22 cases give the same
exit code and the same bar line or refusal at `5237111d3` as at `cac3929d8` (`/home/user/runs/tl/mend2/attack_cases.txt`).

## Commits

- `421542750`: the `tl` command in `f2stats.mjs`, its tests and plants, the sixteen logs in `logs/f2r6000/` with
  `SHA256SUMS` and `SOURCES.tsv`.
- `3961a0afc`: these results, first written.
- `cac3929d8`: mend 1 of the tool, its tests and plants.
- `20b271b4b`: these results, mend 1.
- `5237111d3`: mend 2, the test of a log with CR LF line ends and its plant. Every read above was made again at that
  commit; every TL line, paired line and other command's output equals the reads at `cac3929d8`.
- The commit after it: these results, mend 2.
