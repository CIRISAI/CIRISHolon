# TURN-ONE-2, amendment 5: the run is made again from its first stage on another machine, and one planted job is mended

2027-01-02. Committed alone, before any gate, table or read of this run; the two referees were built here first. It changes no
rule, no answer, no bar, no expected value and nothing a gate counts as caught.

## What was seen

- **Nothing was run under amendment 4.** The last logs (`7e78b0ea`) stop at stage bits on box 21. No branch on the
  repository holds a later log, a `lines.txt` or a results file.
- **No kernel value of a polished start was printed.** `logs/lanes_L21.txt` holds the four tables' counts and seconds; G-BITS
  printed its counts. No rate, no ratio and no line was read.
- **One planted job did not run.** P-FORM-PIN plants a momentum count of `2L + 1` in the form. In `logs/pin_raw.txt` the
  planted `form` has the digest `e3b0c442..b855`, the digest of an empty file, and `logs/pin_jobs.txt` holds five errors, one
  a table, from a job that returns 0. At 43 momenta the last one is a multiple of `L / 3`, so the form takes it for a seventh
  copy and reads past the six. The planted `kept` job ran to its end and differs from the record, so the plant did convict
  there. TURN-ONE-1's pin log shows the same.
- **The order script put a gate after the lines.** `run_all.sh`, committed before amendment 3, runs `second` last. Under
  amendment 3, G-SECOND is a gate of the whole read (item 7) and the order is every gate, the lane tables twice, the lines
  (item 9).
- No number of TURN-ONE-2 was computed for this amendment.
- **The independent read** asked whether this amendment changes a criterion. Its draft did, in one place: the `vec` clause's
  reference files were to be made by the form under test. Item 3 now makes them with TURN-ONE-1's own script. The same read
  found what items 4 and 6 mend, and the two checks on `SO.tab` in item 3.

## The amendment

1. **The machine.** A 4-core cloud machine that has no scheduler. `turn_one2_runs/cpu/grace-sched` stands in for it, at
   `~/.local/bin/grace-sched` of a home folder made for the run: it runs the command after `--` under the job's own time
   limit, one at a time as the driver calls it. Node is `v22.24.0`. The driver's thread count is taken from `TO2_THREADS`
   (4 here, 3 when unset). Lane R's kernel holds no relaxed instruction, so its answers do not depend on the processor, and
   G-BITS holds them to the referee on each box.
2. **Every stage again, from `digests`.** No table, log or gate is carried over. The logs go to `turn_one2_runs/logs_cpu/`.
   The two referees are built here from the source at `7e78b0ea`; their digests are printed, and G-REPLAY and G-BITS hold
   what they write.
3. **The earlier runs' files** that the gates read are made again by `turn_one2_runs/cpu/remake.sh` with the two drivers' own
   commands. It stops, and removes the file, where one differs from the record:
   - MIRROR-1's tables `C0`, `C1`, `C2`, `C34`, `C14` (G-FORM-PIN): the canonical digests of `RANK_RATIO1_STAKE.md` section 4;
   - TURN-ONE-1's twelve form files at `sigma = 1` (G-FORM-PIN's `vec` clause): by TURN-ONE-1's own form script,
     `sixspin_one.mjs` at `ae2e4cfc`, held to the digest its log binds (`32742fd6..9cbf`);
   - TURN-ONE-1's requests `SO.req` and `SF.req` on box 21: the digests in `logs/replay_raw.txt`;
   - TURN-ONE-1's table `SO.tab` (P-START): all its requests answered, and its one-rate counts the ones the stake's section 5
     gives, `0, 108, 108, 0, 108, 0` of 108.
4. **G-REPLAY reads the record's digests off the committed log** of the first run, `logs/replay_raw.txt`, and not off a file
   made again here by the same referee.
5. **P-FORM-PIN's planted `form` job** runs on a copy of the form in which the 43rd momentum is a regular point of the sum
   (`m % TH3 === 0 && m < 6 * TH3`). The unplanted jobs run the bound file. The fault stays the stake's, a momentum count of
   `2L + 1`, and so does what convicts: the output differs from the record's. Beside, deciding nothing, the driver prints how
   many tables each job printed, so a planted job that stopped is seen.
6. **Every gate before a line.** `second` runs before `lines`. The lines stage asks for the flags of both gate stages, and
   prints the lines after their four plants convict.

Known when this is written, as in amendment 3 item 8: the six T-FRAME lines fire NOT-READ on their own carrier's G-VEC and
G-CONV, and the T-ONE lines' form values are on record. The stake's forecast stands as written and counts zero.
