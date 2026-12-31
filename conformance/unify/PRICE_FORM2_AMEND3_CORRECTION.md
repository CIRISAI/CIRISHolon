# Correction to PRICE-FORM-2 amendment 3

Written 2026-12-31 (UTC), while the first owed cell W10_18 was running and before any owed cell was complete. It corrects
two sentences of `PRICE_FORM2_AMEND3.md` (`70012d29`). No cell, rung, estimator, bar, gate, plant or branch changes.

1. **Section 4, last item** says: "No direction of an owed cell has been computed." That is false. The certification's pins
   (`engine/kernel/pinsl2j.json`, on record since 2026-12-07) hold sampled directions of every rule the stake names, the
   owed ones included: on world P, 38 directions of each of W10_18, C12, C15, C18, SPLIT15_18 and SPLIT18_15, and 39 of
   C21; on each of the controls' worlds d6, d7 and d9, the same number at each rule of rows A, B and C. The referee wrote
   them again and the kernel was compared with them on this machine on 2026-12-30, for bit equality. No sum over them was
   formed and no value of a cell was read from them.
2. **Section 3, "How jobs run"** says that no direction runs twice. That holds for every chunk on disk. A chunk of 256
   directions still in flight when the queue stops is not on disk, and is computed again whole; at most 4 chunks, one a
   thread, at each stop.
