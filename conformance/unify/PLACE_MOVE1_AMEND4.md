# PLACE-MOVE-1 amendment 4: G-STILL (iii) and P-THREE read on the walk alone, as (ii) is

Committed alone, before the rerun from G-STILL, on the lead's word of 2026-12-14 for this case. No bar moves; the deciding
view, its branch rule and its `n` and `c` are unchanged.

## 1. What was seen

The amendment-3 rerun stopped at G-STILL. `logs/gstill.txt`, verbatim, the clause and its plant:

```
G-STILL (amendment 1) W1.ref.tab (all): 1080 modes, 972 with w_1 + w_2 over z_W = 6.82e-13; largest 2.220e-1 (mode 1145, first beat over 1): RED
G-STILL (amendment 1) WP.ref.tab (split): 432 modes, 432 with w_1 + w_2 over z_W = 6.82e-13; largest 7.731e-1 (mode 144, first beat over 1): RED
```

with G-STILL (i) green, (ii) green at `h = 0` (for example `G-STILL (amendment 1) H1.tab (unsplit): 864 modes, 0 with w_1 + w_2 over z_W = 6.82e-13; largest 3.270e-15 (mode 174, first beat over -1): GREEN`), and P-HAND convicted.

**The diagnosis.** The same underived premise as (ii): the read on V-C's plane is not diagonal in T(eps)'s own sector vectors.
At `eps = 1`, `h = 0`, on the referee in kernel mode, 20 modes, 64 beats, the largest `w_1 + w_2` is `6.1e-17`: the walk alone
keeps the classes at a whole step (`SixCopies.whole_step_keeps_sector`); the read at `h = 2/512` moves up to `0.222`.

## 2. The change

- **G-STILL (iii)** at `eps = 1` is read at `h = 0` on every mode (`w_1 + w_2 <= z_W`), answered by the referee in kernel mode
  (amendment 3).
- **P-THREE** at `eps = 1 + 1e-3` is read at `h = 0` on the split modes and must fail (the walk's split moves weight off
  class 0: on the Fejér form `1 - w_0` about `1e-4` at beat 1, `0.37` at beat 64).
- **Beside, deciding nothing,** with the read's leak of amendment 3: the two lines above at `h = 2/512`.

misfits: M-BAR-FROM-THE-READ (no bar moves; the clause's failure is quoted above, before the change), M-PLANT-OBS, M-PLANT-SECTOR
(P-THREE: carrier the turn at `1 + 1e-3`, nonzero in the other classes' weight, the sector the plant acts on),
M-CONTROL-CANNOT-FAIL (P-THREE at `h = 0` makes the clause fail)

witness: `CIRISHolon.SixCopies.whole_step_keeps_sector`, `CIRISHolon.OneClass.one_class_read`
