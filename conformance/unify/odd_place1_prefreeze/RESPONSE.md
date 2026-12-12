# ODD-PLACE-1: the review answered, item by item

The review is `REVIEW.md` (one fresh agent, 2026-12-11; verdict: freeze after fixes; 1 blocker, 4 minor). Every
finding is taken. The stake was rewritten in one pass; the audit admits it.

| finding | answer | what changed |
|---|---|---|
| 1, blocker: a block built at place 1 holds the start's sector `s` on its sites of sum `s + 3`, so the first draft's O-ODD with K-HALF showed the read on the front wearing the same half, the reverse of its section 7 | taken, and it is right: the first sub-step is `(-1)^j` on copy `j`, so it carries `B_s` built at the start to `B_(s+3)` built at place 1 | One labelling, by the start, in every section. The count is proved (`SixCopies.half_step_keeps_offset`, `on_front_stays_on_front`, `off_front_stays_off_front`, commit `b5f6e8ca`) and is held on the kernel by gates G-SECTOR and G-KEPT; no line tests it. The question is now which read wears the other half: arm S (a half-step off the front), with arm B reading both halves. The one line reads what the count does not give, the rate of the front's read at the odd place |
| 2: G-SHIFT's bar borrowed | taken | `1.4e-14`, derived in the gate from `n eps` and `F(1) >= 0.78` |
| 3: line K's `1e-3` underived | taken | G-KEPT uses the stake's own test for a worn weight, `abs(ln(2 w)) > z_W` |
| 4: PB as built was arm S's requests | taken | PB is arm O's 96 requests with the place written as 0 and nothing else changed, in the stake and in the driver |
| 5: "tests none of these files" overstated; `class_half` overstated | taken | the header says the gates hold the instrument to the count and read nothing new; `class_half` is no longer a witness line |

The reviewer's "could not check": the host's choice of `h = 2/512` among the class starts is the key's first index
(`A|0|..`), as BREAK-RANK-ONE-3's host reads it; the referee stage's `place=`, `shift=` and `both=` options are
committed with the instrument, after this freeze. The check the reviewer proposed off the staked box is in the
stake's header: on the box of 9 the read at place 1 on the front's plane wore one sector alone at 1,620 of 1,620.
