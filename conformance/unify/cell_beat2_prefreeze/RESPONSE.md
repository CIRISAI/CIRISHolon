# CELL-BEAT-2: the review answered, item by item

The review is `REVIEW.md` (one fresh agent, 2026-12-11; verdict: freeze after fixes; 1 blocker, 3 major, 10 minor).
Every finding is taken. The fixes were applied to `CELL_BEAT2_STAKE.md` in one pass; the audit admits it.

| finding | answer | what changed in the stake |
|---|---|---|
| 1, blocker: arm W's count changed by 36 after CELL-BEAT-1's read | taken | Arm W carries CELL-BEAT-1's rule unchanged, `48 k_on / 36`, one at `k_on = 27/16` (line B). The other count is arm C, "the count of words on the one whole cone", `48 k_on`, one at `3/64`, a line of its own (line C), with its reason (`share_whole_iff_origin`: the read leaves one cone whole) and the number it rests on reported (the part of `k_on` near the origin). The header says arm C was defined after CELL-BEAT-1's read and sits 36 times below arm W. Section 5 counts eight targets |
| 2, major: G4's bar against an iterated estimate | taken | G4 holds the leading eigenvalue's rate to the record's closed form `4.889531e-3` within `5e-10`, its printed figure. P4's bar follows |
| 3, major: no gate holds the order of read and turn | taken | Gate G8: each arm's kept length at 8 fixed momenta against a form the host computes by itself (512 products for arm H; one 3 by 3 solve for arm P), within `1e-12`, derived. Plant P9 swaps the order on each arm |
| 4, major: `s_on` holds a share the wear pattern makes by itself | taken | `k_wear`, the same sum on a fixed band vector, is defined and reported on each arm with `k_on - k_wear`; it fires no line. Sections 0 and 7 say what `k_on` is, that it is not bounded by `k_B`, and that `beat_lowers_share` orders one link alone. The object of the lines stays the share of the state `P_w`: that is what the two sides of the wall hold of each other |
| 5: convergence near the origin; two steps dropped | taken | G6 has `Lfac` 16 against 32 at `Lcap = 96` and the `G = 128` step of `Lcap` 48 against 96; section 3 says the length rule follows the gap and the steps hold the origin's region |
| 6: `M` for the `2L` segment | taken | `M = points(2 L)`, one table for both segments |
| 7: P2's keep | taken | `w = 0.99` at every momentum |
| 8: P8 against a NOT ALIKE read | taken | the orbit with the largest value at the beat's start is the one scaled |
| 9: a red gate's scope | taken | section 3 gives each gate's arms; a red gate gives the 0 branch on the lines of the arms it covers |
| 10: G5's bar | taken | `1e-12`, derived in the gate |
| 11: G4's "never grows" | taken | momenta with `Phi` above `1e-3`, growth of at most 4 units in the last place; the gate names the theorem it holds the instrument to |
| 12: G7's bar | taken | `1e-8` nats, absolute, derived from 768 eigenvalues and the entropy's slope |
| 13: G2's expected difference | taken | the identity and CELL-BEAT-1's three steps are in the gate |
| 14: four wordings | taken | arm P's beat named as the read and then the turn; the 35 nodes' loss as `4.883e-3` to `4.890e-3`; `Phi` at the band's momentum `q`; the run seen before the draft is `NODES_MAP_SEEN.txt` beside this file |

Not changed, and why: nothing was refused. The reviewer's "not checked" list (the staked values, the kernel's
`sincos` at `Phi = 0`, the rounding of `S_seg(2 L)` on the kernel, the run's cost) is what G1, G4, G7 and the run
itself take.
