## Amendment 22, S5m before its first run: four faults of the stake's own text, and the pin of a refusal (2026-12-22)

**What was seen** before it: the referee's `Mirror` and S5m's scripts compile. No S5m script has run, on the
referee or on a kernel; no S5m pin exists; no kernel line is written. The faults below were found by reading
Amendment 21 and `engine/SCAFFOLD.md` §15.7 against the referee's text while building it. Made on the research
lead's word of 2026-12-22, "go autonomous from here".

1. **`far6` puts the far set back before the box is opened.** As Amendment 21 item 6 wrote it, `far6` opens
   the box with the far set still moved: every pair of a far molecule that left the force pass returns at
   other coordinates than it left with, so L6's last reading (`|m_work| ≤ B`) and L7's equality "after each
   call that follows" fail by the script's construction, whatever the kernel does. `far6(p)` ends this way:
   after the 64 single steps and their drain, the `x` of every site of the far set is written back with the
   bytes it held before the move; then `m_set_frame(0.0, 0.0, 0.0, +∞)` and the one step, as `mesh6`. The gate
   keeps the bytes it overwrote; `Mirror::far_x` and `Mirror::set_far_x` do the same. L6 and L7 stand as §15.7
   writes them.

2. **The reach is read from frame 17 on.** At the hand-over of step 1 every molecule beyond the widened box
   is handed up, and that step's force pass evaluates once each pair it sends out: molecules at the scene's
   edge are in pairs that are evaluated. Item 8's reach "over every force pass" is then half the scene's
   side, and no kernel meets L7's bar. The reach is read over the framed force passes after frame 16 and
   before the box is opened: frames 17 to 512 and the 64 single steps, the passes over which `far6`'s far set
   stands moved. `Mirror::reach_reset` is called after frame 16's drain.

3. **The guard's reading is taken after a step.** Item 7 reads "no molecule that is fine and in no element
   has every site outside the widened box" before and after each single step. Before the first single step
   the last call was a close, and a close that ends an element leaves its members fine and in no element
   until the next hand-over; such a member stands up to `OH` and its travel beyond the widened box. The
   reading is taken after each of the 64 single steps, and after every `m_frame` of `lone5`, where no element
   ends. "At rest" and "the members of an element are all coarse or all fine" are read as item 7 writes them.

4. **`m_set_rule(3)` in S5r's referee test.** Amendment 21 item 4 gives selector 3 a rule; Amendment 18 item 1
   stored 0 for it, and `tests/kernel5r_ref.rs` R0 (d) lists `(3, 0)` among its cases. That case reads `(4, 0)`
   now: a selector outside the rules stores 0. No S5r pin, no line of `gate5r.mjs` and no line of
   `plants5r.mjs` reads selector 3; L2 runs those files unchanged.

5. **refuse6** (S and M), the script §15.7's last plant needs: `m_boot`; `m_init_m(1, fnv1)`;
   `m_init_m(6, fnv1 ^ 1)`; `m_init_m(6, fnv1)`. Pinned after each call: the return, `m_n` and
   `m_init_refusals`. On S the three calls are refused (returns 0, 0, 0; `m_init_refusals` 1, 2, 3); on M the
   third returns 1 with `m_n` 1296 and `m_init_refusals` 2. L1 reads it on both modules, and L0 (g) reads the
   same in the referee.

6. **What the pins hold beside Amendment 21 item 6's.** `far_reach`: the f64
   `0.25·s + 2.0·(side5/9.0) + R_MOL` the referee formed, with which the gate takes the far set from the
   kernel's own memory. `mesh6(p)` holds the far set's count, the set's digest and the per-frame digest of
   the molecules outside it as `far6(p)` does: the set is taken after its own frame 16 and nothing is moved.
   The digest of the molecules outside the far set is `m_state_digest`'s form on those molecules: FNV-1a over
   their `R5` rows ascending, then their `V5` rows. After each of the 64 single steps and after the last step
   the scene-6 scripts pin that digest, `m_work`, `m_fine` and the three `m_ground` beside `rescue5`'s state
   digest and `m_transitions`.

7. **The plants' lists** of §15.7 are completed from the gates' own rows before the first run of
   `plants5m.mjs`, in an amendment of their own, as Amendment 19 did for S5r.
