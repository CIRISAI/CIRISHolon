# B14a SPECIES, amendment 2: MEMBER's joint run is named by a pinned run ground (a file digest), because no record that holds can carry a place

Written 2026-12-19 (shell clock 02:08 -0600) by the run of the frozen stake `B14A_SPECIES_STAKE.md` (frozen at
19c80c22, unchanged since; amendment 1 at 06cc3421). Committed alone, before G6 is run again. No person has reviewed
it. The stake's text is not changed; this file amends rule MEMBER's set condition (section 4.4) and gate G6's two
joint plants (section 8).

**What was seen.** G6 was run once (`b14a_runs/logs/G6_plants.log`, committed at f441fd9c): 8 of 10 plants convicted.
The five R+ (three B5 spellings, two B8), R-minus, R-neg and R-reader read as required. R-apart and R-joint were NOT
convicted: both planted pairs were "left out (fails)", and the set read NONE-FILLED where BOTH-FILLED-APART and
BOTH-FILLED were required. The cause (`logs/G6_place_ground_check.log`): section 4.4 asks that each filling record
"has a ground of role `run` whose ref is a `place`", but the format's checker answers `fails` (`ground_not_pinned`)
for every statement held `asserted` with a place ref on any ground other than `mentions` (study.py, `statement()`),
and section 4.4 examines only statements that hold and are held `asserted`. So no record that MEMBER examines can
carry the place the set condition asks for: BOTH-FILLED cannot be reached, and every pair of filled members would read
BOTH-FILLED-APART for that reason alone. The stores name runs by file digest: in `fields/nature/holon/store/records`,
3833 of 3833 `run` grounds of statements have a `file` ref (counted while finding the cause). Also seen, and said
here: with the two joint plants left out, those two scenarios printed the set answer the three folders give without
any plant, NONE-FILLED. That is a look at MEMBER's set outcome on the real stores before its read; no per-record line
of a real record was printed, and the work count on the real stores (`logs/G6_real_count.log`) was taken in a mode
that computes no answer.

**The amendment.**

1. Section 4.4, the set answer: "one joint run" is read from the `run` grounds of the two filling records. The pair
   is BOTH-FILLED when some filling record of each has a `run` ground naming the SAME run by a pinned ref: the same
   `file` digest (`alg` and `value` equal), or the same `place` (`repo`, `commit` and `path` equal, kept as the stake
   has it, though no record that holds can carry one). Else BOTH-FILLED-APART. The reader condition (R.1 to R.3 met by
   both) is unchanged. member_check prints the run refs it compared.
2. Section 8, G6: R-apart is a B5 R+ and a B8 R+ whose `run` grounds are files of DIFFERENT digests; R-joint is the
   matching pair whose `run` grounds are ONE file (the same digest). Each file is held in the scratch folder, so the
   planted records hold. What G6 requires of them is unchanged: R-apart reads BOTH-FILLED-APART and R-joint reads
   BOTH-FILLED.
3. G6 is run again whole (all ten plants and the work count) after this commit, and its new log is committed beside
   the first, which stays.

Nothing else in the stake changes. This changes a rule after a look at its set outcome (above); the result must say
so, and the comparison to the rule as sealed stays beside the one to the rule as amended.
