# TURN-ONE-2 amendment 3: the answer to each finding

The draft as reviewed is `d663775c`. Every finding is accepted. All are applied in one pass, except finding 5's recomputation,
which is named as owed in item 10.

| # | severity | finding | where it landed |
|---|---|---|---|
| 1 | BLOCKER | P-CONV (one step) cannot convict at box 21 O11 | item 6: P-CONV is `plant=nopolish` at the same cell (the record's root; 36 of 108 modes fail there on the record) |
| 2 | MAJOR | no gate on a level converging to the wrong root | items 3 and 4: G-DISTINCT (all 30 pairs, bar `2 b_P`) and G-ASSIGN (largest overlap with the record's vectors at its own index); one planted run, `plant=dup` (level 2 started from level 1's root), must convict both; the complex `z_k` printed (item 1). The suggested copy-pole plant is replaced by the dup plant, which is deterministic and convicts both gates |
| 3 | MAJOR | scope: G-ONE-P and G-FORM-P undecided; no instrument; no plant | item 7: G-ONE-P and G-FORM-P stay whole-read, and a T-FRAME red there stops every line; the per-carrier host and driver committed alone before the rerun; P-SCOPE |
| 4 | MAJOR | no exact gate left on the vec path | item 5: at zero-step modes, the `vec=1` row's rate and weight columns equal the record's byte for byte, EXACT; the print kept |
| 5 | MINOR | G-VEC is its own stopping test | item 2 says so and names G-VEC's independent content; the recomputation from the printed `x_k`, `z_k` is owed (item 10) |
| 6 | MINOR | a wrong number in what was seen | corrected: 27 Ohs level 6 at `3.2e-2`, level 2 at `6.5e-4`; 27 O1s `3.1e-3` at the kernel cells; 15 O2s `9.5e-5` |
| 7 | MINOR | what was seen incomplete | added: the polished T-ONE line print equals the record's byte for byte, crossed counts included; the neighbour gaps `2.5e-6` (27 O1s) and `6.7e-10` to `8.2e-10` (T-FRAME) |
| 8 | MINOR | G-CONV redefined | item 6 states it; the Durand-Kerner flag printed beside (item 1) |
| 9 | NOTE | the other gates hold; P-FORM's run must use `vec=1` | item 1 |
| 10 | NOTE | the house rules hold | — |
