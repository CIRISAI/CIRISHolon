# PLACE-MOVE-1 amendment 3: G-STILL (ii) read on the walk alone; eps = 1 answered by the referee

Committed alone, before the rerun from G-STILL, on the lead's ruling of 2026-12-14. No bar moves; the deciding view, its
branch rule and its `n` and `c` are unchanged.

## 1. What was seen

The rerun after amendment 2 (G-ZERO kept green with P1 convicted; G-LINE green with P-LINE convicted; G-BITS green with
P-BITS convicted) stopped at G-STILL. `logs/gstill.txt`, verbatim:

```
G-STILL (amendment 1) E1.tab (unsplit): 864 modes, 432 with w_1 + w_2 over z_W = 6.82e-13; largest 8.534e-5 (mode 1274, first beat over 1): RED
G-STILL (amendment 1) E2.tab (unsplit): 864 modes, 432 with w_1 + w_2 over z_W = 6.82e-13; largest 3.451e-4 (mode 1236, first beat over 1): RED
G-STILL (amendment 1) E3.tab (unsplit): 864 modes, 432 with w_1 + w_2 over z_W = 6.82e-13; largest 1.222e-3 (mode 276, first beat over 1): RED
```

and the kernel's refusals of the still-place tables at `eps = 1` and `1 + 1e-3`:

```
grace-sched: 142051-17c5b9 running (cap 3.0 GB, KSM merge on): nice -n 19 node /home/emoore/CIRISHolon/.claude/wt-lambdastar/conformance/unify/place_move1_run/../break_rank_one1_run/tools/mr1_run.mjs W1.req /home/emoore/CI
grace-sched: 142051-352e4c running (cap 3.0 GB, KSM merge on): nice -n 19 node /home/emoore/CIRISHolon/.claude/wt-lambdastar/conformance/unify/place_move1_run/../break_rank_one1_run/tools/mr1_run.mjs WP.req /home/emoore/CI
```

with the runner's own lines in the same log, `mr1_run: 0 of 3240 records answered` (W1) and
`mr1_run: 0 of 3888 records answered` (WP), and its record on a six-request check `RED: W1|0|0|0 B ... sxr_block refused`, so `W1.tab` and `WP.tab` were never written and G-STILL
(iii)'s line and P-THREE's line read a missing file. G-STILL (i) was green (`Z0.tab` against `Z0.ref.tab`, 1,296 modes, largest
`0`); P-HAND convicted. No class-weight series of the deciding view has been read.

**The diagnosis**, off the staked point (`eps = 0.03`, 12 modes, kernel): on the unsplit modes 6, 8, 10 the largest
`w_1 + w_2` over 64 beats is `4.46e-4`, `6.40e-4`, `4.46e-4` with the read at `h = 2/512`, and `1.2e-16`, `9.5e-16`,
`1.8e-16` at `h = 0`; the other unsplit modes `1e-17` either way. The walk alone keeps the classes; the read on V-C's plane of
sites is not diagonal in T(eps)'s own sector vectors and passes weight between them at order `eps^2` (the three lines grow by
`4.04` and `3.54` at each doubling). The frozen clause assumed the read diagonal there; that premise was underived.

## 2. The change

- **G-STILL (ii)** is read at `h = 0`, the walk's still place: at `eps ∈ {X_0 / 2, X_0, 2 X_0}`, on the 864 unsplit modes,
  `w_1 (t) + w_2 (t) <= z_W` at every beat, the requests `br3ref cw` at `h = 0`.
- **G-STILL (iii)** and **P-THREE** at `eps = 1` and `1 + 1e-3` are answered by the referee in kernel mode
  (`br1ref answer kernel`), since the kernel refuses to build those carriers; the referee's agreement with the kernel where
  both answer is G-BITS's green at the three strengths.
- **Reported beside, deciding nothing: the read's leak.** The three lines above, their `eps^2` law, and the `h = 0` control.
  At each strength, at the deciding view's move frame (the 378's median `n`), the median and largest `w_1 + w_2` the unsplit
  modes show at that same frame under the read, printed beside the read `c` and the ripples' bound `5.96e-3`.

misfits: M-BAR-FROM-THE-READ (no bar moves; the gate's failure is quoted above, before the change), M-PLANT-OBS, M-PLANT-SECTOR
(P-THREE unchanged: carrier the turn at `1 + 1e-3`, nonzero in the other classes' weight, the sector the plant acts on),
M-CONTROL-CANNOT-FAIL (G-STILL (ii) at `h = 0` keeps P-THREE as its plant)

witness: `CIRISHolon.OneClass.one_class_read`, `CIRISHolon.SixCopies.whole_step_keeps_sector`
