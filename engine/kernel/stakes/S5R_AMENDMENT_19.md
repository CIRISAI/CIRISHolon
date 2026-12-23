## Amendment 19, S5r before its first kernel gate run: the plants' lists, R3 on a run that halts, R9's plant (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone.

**What was seen** before it. The referee with S5r in it: R0's four tests green (`pins5.json`, `pins5b.json`,
`pins5b_h.json` and the two generated tables byte-unchanged when written again; rules 1 and 2 with
`half = +∞` on the unframed run's `R5` and `V5` by bits over 64 steps; item 6's counts all zero; `m_set_rule`
refused under a frame), and `pin5r`'s print of every script: the fence under both rules with rows at `t` 33,
33, 41, 41 and `|m_work|` 5.3e-14 against `B` 3.3e-11 kJ/mol; the four liquid runs returning from 512 frames
with `|m_work|` 3.1e-12 to 1.3e-11 against `B` 2.0e-6 to 6.3e-6, and true energy changes of −2.97 and +2.19
kJ/mol (rule 1), −11.84 and −7.72 (rule 2), beside `free5`'s −10.57. The kernel's text is written and builds
(170,118 bytes, no imports), and every edit of the three plant files applies and builds. No kernel gate has
run: `gate5r.mjs` has not been run on any module, planted or not.

1. **R3 on a run that halts.** R3's reading of the liquid is taken in the 64 single steps. A `rescue5` that
   traps in one of its 512 frames has no such steps: its window is not read, and a window not read is not a
   red R3 (S5b's plants read a line that is not a reading the same way). R5 is red on that run and R4 is
   unread, which is red, as staked. A trap inside the 64 steps or the last step leaves R4 unread and red and
   R1 red where the pins go on; R5 is green there, the run having returned from its 512 frames.

2. **The plants' lists.** §15.6's table names each plant's first gate and some others. A plant is read by
   S5a's rule (the first-named gate red, no gate outside the list red), so a list has to hold every gate the
   fault turns red, and the gates a halt under the fault turns red. Derived from the gate rows, before any
   run; a change from the stake's table is in bold:

   | plant | list, first-named first | the derivation |
   |---|---|---|
   | the hand-over put back before the kick | R4, R1; **R5 where a run halts** | as staked; nothing derived keeps the liquid whole under the fault |
   | the hand-over's kinetic change not carried into `kb` | R1 | `m_wander` from the first frame that hands over |
   | the refresh row stamped before the counter | R4, R1 | the fence's rows read `t` 32, 33, 40, 41 |
   | the refine's `v + RELV` dropped | R4, R1; **R5 where a run halts** | the fence ends with `m_work = q1`, 1.17 kJ/mol in size |
   | rule 1's pair test without the element | R4, R1; R5 where a run halts | as staked |
   | rule 1's coarse sites through SHAKE and the rewrite | R3, R1; **R4 where `m_work` passes `B` in size or a run halts; R5 where a run halts** | R3 on the fence: the rewrite `(p − old)/dt` moves the last bits of each site's velocity by that site's own rounding |
   | rule 2's elements each on its own velocity | **R4**, R1; **R3 where a window is reached; R5 where a run halts** | R4 is named first in R3's place: the elements pass through one another and a run can halt before its window (item 1; scratch's frame 95). A run that ends has `m_work` far above `B`, and a halt leaves R4 unread |
   | rule 2's `dv` from the first coarse molecule's force | R1; **R4 and R5 where a run halts** | the object still moves as one, so R3 and the identity hold |
   | rule 2's `V` the plain mean | R1 | on water the plain mean and the mass-weighted mean of elements that each hold one velocity are one number: the fault is a rounding's, and R1 reads it by bits |
   | `m_set_rule(2)` stores 1 | R1, **R3** | `fence5r(2)` reads `m_rule` 1. `rescue5(2, p)` runs rule 1's motion while R3 reads rule 2's object, the coarse set, whose elements then move apart |
   | `m_set_rule` stores 0 | R5, R1, R4, **R3** | under rule 0 the fence's coarse element goes through the rewrite, which R3 reads as above |
   | **one math import** (added; S5a's plant) | R9 | the stake gave R9 no plant. With an import the module does not instantiate on an empty import object; every other gate is then not run |

3. **R0 (a)** is read by `tests/kernel5r_ref.rs` running `examples/pin5.rs`, `examples/pin5b.rs` and
   `pin5b -- --horizon` through cargo, as `ci-gates.sh` does, and comparing the bytes of the three pin files
   and the two generated tables before and after.

4. **R1 also reads** the kernel's side of R0 (d): the `m_set_rule` refused under a frame in `fence5r` leaves
   header bytes 640 to 936 as they were.
