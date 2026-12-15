# NU-PASS-2 amendment 2 (2026-12-14): the single pass reads the dose law, not the member (the research lead's correction)

Committed alone, after the read (`NU_PASS2_RESULTS.md` at 29940870), on the research lead's correction relayed by the team
lead.

**What was seen.** Every line read; the results as first written (29940870).

**The correction.** The record defines the rule's mass per pass, `ruleMass v = (2 dwell v)^2`, `dwell v = 1 / (1 - v)`
(`lean/CIRISHolon/NuPass.lean`, `rule_is_dwell_sq`; `conformance/unify/NU_PASS_DEF_NOTE.md`, merged into this branch at
the merge after 29940870). One pass gives both members of the third orbit a mass, `12 + 6 sqrt 3` and `12 - 6 sqrt 3`
(`both_members_massive`), with dwells `(3 + sqrt 3)/2` and `(3 - sqrt 3)/2` and ratio `2 + sqrt 3` (`dwell_ratio`). The
record leaves the choice of member open in its own words ("the signs are chosen in the stake, not derived",
`TABLE_ROWS1_NOTE.md` section 2). The stake's paragraph "The reading, fixed before the run" (the member the read takes more
from in one pass is the member whose mass the orbit carries) was NU-DOSE-1's and NU-PASS-1's reading, not the record's,
and is withdrawn.

**The change.** No line, gate, bar or number changes. The lines are read as what they measure: P3, P3W and P3N are each
member's dose, weight taken and take per frame of contact in one pass; DL and the doses against `(3 +- sqrt 3)/2` are the
single-pass dose law `1 / g` read on the walk, which is what campaign 118 owes. No line selects the member of the third
orbit that is the light state; that stays owed (campaign 118).
