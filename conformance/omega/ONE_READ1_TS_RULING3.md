# ONE-READ-1, the TS tier: ruling 3 (TSG3's and TSG4's harness read a ratio that is not a number as over the bar)

A ruling of the session running TS's remaining steps (task A2), 2026-12-08, on SPEC_TS (frozen at `8b8c76ff`) step 5. It is not a
ruling of the research lead. It is committed alone, before the harness fix and before the rerun it covers. No bar, no pin, no call
file, no referee line and no kernel line moves.

**What was seen.** Step 5's referee plant TP20 (the referee's kernel mode forming entry D's `sn` from `sqrt(0.5 * (1.0 + e))`, which
must turn TSG3 red) ran once, in scheduler job `110156-bb8acc` (`TS TP20`, 1,155 s, exit 101). Its log
(`tgt-ts/step57.log`) prints:

```
referee plant: TP20
TSG3 kinds 0 to 2 excess: 11478 values; ratio to the bar: median 0.000e0, 99.9th 9.252e-5, largest 1.542e-4 (within)
thread 'main' panicked at crates/holon-kernel-ref/examples/gatets_ref.rs:475:39:
called `Option::unwrap()` on a `None` value
```

Line 475 is `pct`'s `v.sort_by(|a, b| a.partial_cmp(b).unwrap())`. `partial_cmp` returns `None` when one of the ratios is a NaN. So
at least one ratio of the class "kinds 3, 4 excess" was not a number, and the harness died before printing that class's line or any
`GATETS_REF` line. The kinds 0 to 2 line is the one TP20 cannot move (entry D enters kinds 3 and 4 only); it matches the clean
run's line value for value. Nothing else was printed.

**Why a NaN is the plant's own landing.** Under TP20, `sn = cs`, so the read's `U` has `U U^dag = (cs^2 + sn^2) I = (1 + e) I`, and
each read multiplies the trace by about `1 + e`, near `2` on these widths. Over a table of thousands of frames the planted kernel
mode's excess overflows to `+inf`, and the difference of two infinite parts is a NaN. The platform mode's excess is finite. A NaN
or infinite ratio to the bar is a value outside the bar.

**The blind side.** TSG3 decides with `max > 1.0` and labels with `max <= 1.0`. Both are false for a NaN, so a NaN that sorted
last would be printed neither "within" nor counted red. TSG4's `note` keeps a running largest by `!(ratio <= largest)` and decides
with `max > 1.0`, so a NaN there would read green. Neither gate has read a NaN on a true kernel or referee: every recorded TSG3 and
TSG4 line has a finite largest ratio.

**The fix, in the harness only** (`holon-kernel-ref/examples/gatets_ref.rs`):
- `pct` sorts with `f64::total_cmp`, which orders every value, NaN included.
- TSG3 and TSG4 each count the ratios that are not finite, print the count on the class's line, and read the class red when that
  count is above `0`, when the largest ratio is not `<= 1.0` (so a NaN largest is red), or when the class is empty.
- Nothing else changes. On finite ratios every decision is the one the harness made before.

**The reruns, in this order, after the fix is committed:** the true referee's TSG3 (part `3`), which must stay green with its
recorded numbers; then TP20 on its carrier, which must read TSG3 red. Both are recorded in `TS_RESULTS.md` under step 5.

misfits: M-PLANT-OBS (TP20 is read on section 7's scripts, its carrier; its nonzero calls are kinds 3 and 4 at every frame with
`e < 1`, as section 10 names them), M-LOOP-BLIND (contacted only by "loop" in the program sense).

witness: none (a ruling on a gate harness; it states no claim about the walk)
