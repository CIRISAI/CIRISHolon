# HAND-9 amendment 3: the response to the review, item by item (one pass)

The review (`REVIEW_AMEND3.md`, a fresh reader, verdict FREEZE AFTER FIXES) read `HAND9_AMEND3.md` at `f1ba19f4c`, the
specifications at `065ed5a78` and the code at `3a604d923`. Every fix is applied in one pass: the text first and alone, the code
after it. Each finding was checked against the records or computed again before it was taken.

1. **Must, P-Z5a.** Applied with the review's text in item 10. `HAND6_AMEND2.md` section 1 withdrew the plant. Checked: on uniform
   boxes at `pi/8`, order 3, the cones alone read `0.66` at the worst node.
2. **Must, P-Z6's test.** Applied: item 10 states the criterion and the read's script follows it. Checked on HAND-8's F3 lines: the
   plant moves `delta_plus,0` from `-4.179e-2` to `-4.169e-2`, the other five values stand, and the spread stays `3.371e-3`.
3. **Must, G-W1's light clause.** Applied in item 12: both clauses at `f = 0`, the light clause with P-W4. Run: `8.4e-15` and
   `6.6e-15` on the two blocks, P-W4 `9.8e-3`; on `f = 9` the same blocks read `4.7`. The harness gains the line.
4. **Must, G-K3's electron clause.** Applied in item 8 with the review's text. The gate program judges P-K3 on each of the three
   bars alone, the electron's in its own number (`0.034` of its scale on `f = 9` at `lambda = 0.5`).
5. **Should, the first rule and the two red runs.** Applied in section 1, and section 2's sentence on the two scratch layings.
   Computed again from the stored lines and the record's ball: `3.50e-6`, `5.37e-6`, `2.30e-6`; `1.76e-6`, `7.83e-7`, `1.07e-6`. At the
   other three points the first rule was read on (F0 at `0.82` and `1`, F3 at `1`) neither line is over its bar.
6. **Should, G-KA at the hard case.** Applied in item 5: F0 at `0.90`, `0.86` and `0.785402668`, whose half-gap at `(pi, pi, pi)` is
   `3.6037e-5` against this carrier's `3.6036e-5`. Their layouts come from the same generator.
7. **Should, P-KA's number.** Applied. Computed again: `6.55e-3`, the longitudinal line `2.28e-2`.
8. **Should, the lines' names.** Applied in item 2 with a plant, P-L. Both drivers print every field already, so the check is the
   read's own and no driver changes.
9. **Should, the electron's steps.** Applied in item 4: a third line, E' with both steps halved, and `e_f` the larger difference.
   The kernel's point has no step argument, so the line is the referee's.
10. **Should, two rules not written as coded.** Applied in sections 2 and 3.
11. **Note.** P-E's failing number is named (`4.8e-3` on F3's cells, against `b/3`). G-Z8 (i) takes the `3/4` ball's places and the halved
    steps'. Item 13 names the masses of `f = 10, 11`. B at order 5 is `3.00e-8`. Item 10 and section 5 name their two sets of modes. The
    head says what the lead's word named and what it did not.
