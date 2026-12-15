# NU-PASS-2 amendment 1 (2026-12-14): the read-twice comparison reads the host's lines, not the scheduler's

Committed alone, before the comparison is made again.

**What was seen.** Every gate green with its plant convicted (G-TIER, G-RING, G-BAND, G-WHOLE, G-FREE, G-EDGE, G-TRACE), and
both reads made (`logs/read1.txt`, `logs/read2.txt`); every staked line was read in `read1.txt` before this amendment. The
driver's comparison (`cmp` of the two log files) printed `read twice: DIFFER` and `FAILED replay`. The two files differ only
in the scheduler's three lines (its job id, its queue and run lines, and the job's seconds: `225736-815c6e`, 318 s, against
`230254-284d2a`, 295 s); the host's 22 lines, every number and the twenty digests of the series' `w_t` bytes and final RHO,
are byte-equal (sha256 of the host's lines `eae95679021b69e7...` in both).

**The fault.** The stake reads "the two runs' printed lines and the sha256 of every series' `w_t` bytes and final RHO are
compared". The driver compared the log files whole, and the log file carries the scheduler's own lines, which name the job
and its duration and differ on every run by construction.

**The change.** The comparison is of the host's lines: each log with the lines that begin `grace-sched:` removed. Nothing
else changes; the reads are not made again (they are deterministic and both are on file), the comparison is.
