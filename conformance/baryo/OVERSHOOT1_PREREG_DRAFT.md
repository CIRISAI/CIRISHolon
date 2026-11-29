# OVERSHOOT-1 — does one read per unit of integrated washout reproduce the flavour overshoot where it has few ticks? PREREGISTRATION DRAFT (2026-11-29, not frozen, not reviewed)

> **READ THIS FIRST.** The predictor staked here is the **fourth form tried** on this question and its
> clock was **identified AFTER the v2 run, among three candidate clocks, by looking at T5's banked
> curves** (`conformance/baryo/OVERSHOOT1_NOTE.md`, third form; `frames_washout.log`). The first form
> (adiabatic), the second (sudden step) and the third at the universe's own frame rate (one tick per
> Hubble time) all FAILED their retrodiction on those banked curves. The washout clock was found
> afterwards, as a frame that closes them. **Nothing about it has been tested on anything but the curves
> it was found on. This stake is the first and only clean test of it.** The points below were chosen
> after the walk's predictions at them had been computed (that is the prediction; see "What was seen");
> no converged integration and no run of the reference instrument has been made at any of them.

## The claim, and why it has content only at low tick counts

*One read per unit of integrated washout.* In the variable `tau_W = Int W dz` the evolve part of the
flavour block is autonomous (constant decay rates 1, 1/2, 0 on the protected-basis components) and the only
remaining dependence on the trajectory is the ratio `kappa / W`. A walk that reads once per unit of
`tau_W` is therefore the natural-timescale version of an adaptive integrator. At hundreds of ticks it is
simply a converged integrator and proves nothing: the banked ladder shows the walk converging to the
model's own solution as the ticks multiply (first order). **The claim has content only where the tick
count is small**: with ONE read per washout unit, i.e. about `1.2 K` ticks, the walk already gives the
overshoot, at `K` small enough that this is a dozen ticks or fewer. Physically: washout is itself a
reading (the bath reads the lepton number in the decay-flavour basis), the tau Yukawa is a second
reader in a different basis, and the claim is that the system needs to be looked at only once per
reading by the stronger reader. At `K` from about 3 to 40 the walk has 4 to 45 ticks. At `K` of about
200 and 2300 (224 and 2710 ticks) it is a converged integrator: those two points are labelled
**non-discriminating consistency checks, reported with no verdict.**

## The walk, exactly as run for the frame finding

Same code path (`conformance/baryo/overshoot1/predict_v2.py`, functions `walk`, `tick_data`, at commit
`c905c7d`; the frame was run by `frames_report.py` through `edges_washout`; `edges_clock` in
`conformance/baryo/overshoot1/fresh_predictions.py` is the same rule with a phase argument and returns
identical edges at `K` = 10, 30, 100, 300, 1000, checked). Model: `conformance/baryo/t5/lepto.py` l.7-14, 50-75,
`Delta-eps = 0`. State `y = (A, B, X)` = `(N_pp, N_qq, N_pq)` in the (p, perp) basis.

- **Tick rule (exact count).** `Wtot = Int_{Z0}^{Z1} W dz` (`Z0 = 0.01`, `Z1 = 60`, trapezoid on the 8,000-point
  geometric grid of `predict.py`). Tick edges are `Z0`, `Z1` and the `z` at which `Int_{Z0}^z W = m` for
  `m = 1, 2, ...` below `Wtot` (by linear interpolation of the cumulative integral). **Number of ticks =
  ceil(Wtot)**, about `1.18 K` (12 at K = 10, 36 at 30, 118 at 100, 1,179 at 1000; 4 to 45 at the fresh
  points below).
- **Evolve step (exact, per tick).** `A -> A exp(-Om) + S`, `X -> X exp(-Om/2)`, `B -> B`, where `Om = Int_tick W`
  and `S = Int_tick g exp(-Int_{z'}^{end} W) dz'`, `g = D (N_N - N_eq)`: the source injected during the tick is
  evolved by the washout alone to the end of the tick.
- **Read step.** The tau-basis coherence `c = (s2/2)(A - B) + c2 X` is damped by `exp(-kappa h)`,
  `h` the tick width in `z`, populations and trace untouched.
- **Order, as run (symmetric).** Source and washout act first within a tick, then a read of half the
  tick's width merged with the next tick's half-read: `E_0 R(h_0/2 + h_1/2) E_1 R(...) ...`. The trace is the
  last `A + B`.
- **Frame-phase convention, fixed.** Edges at `Int W = m` (`m` integer, counted from `Z0`).
  **Sensitivity test, typed in advance:** every edge moved by half a tick (`Int W = m - 1/2`) must move
  `Tr_peak/Tr0` by at most **2.9 %** at every primary point (twice the worst effect on the six banked
  `K <= 30` curves, 1.5 %); the Hubble tick moved by up to 26 % on the banked curves.

## What was seen

On the banked curves (retrodiction, labelled as one): the washout-clock walk gives `Tr_peak/Tr0` within
3.2 % (worst, `p = 0.3`, `K = 10`) and 1.9 % at `K = 10` and `30`:

| K | p | ticks | banked | walk | err | banked kappa_peak | walk kappa_peak | half-tick shift |
|---|---|---|---|---|---|---|---|---|
| 10 | 0.50 | 12 | 2.734 | 2.812 | +2.9 % | 1.407 | 1.705 | -0.6 % |
| 30 | 0.50 | 36 | 2.814 | 2.841 | +0.9 % | 0.630 | 0.649 | -1.5 % |
| 10 | 0.30 | 12 | 2.742 | 2.829 | +3.2 % | 2.344 | 3.439 | -0.2 % |
| 30 | 0.30 | 36 | 2.848 | 2.888 | +1.4 % | 0.835 | 0.857 | -0.9 % |
| 10 | 0.15 | 12 | 2.719 | 2.697 | -0.8 % | 10000.000 | 105.925 | +0.2 % |
| 30 | 0.15 | 36 | 2.964 | 3.022 | +1.9 % | 2.121 | 2.219 | -0.1 % |

On the fresh points: the walk's predictions only (below). Three things seen in them, said before
the stakes, because they shape the stakes:

1. **The walk's large-kappa end is not the exact flavoured limit at low tick counts.** For each
   primary point the exact flavoured limit `Tr_inf/Tr0` is a quadrature (no integration), and the walk's
   plateau differs from it by -8.1 % to +20.6 % (table, column "walk / flavoured limit - 1"). At `K = 3.3` and
   `4.6` it is 8.1 % and 7.5 % BELOW the exact flavoured limit, which the instrument's value at `kappa = 1e4`
   cannot be below: the walk's `Tr_peak/Tr0` is already known to miss there. **So those points are staked
   on the CALL only (monotone or not), never on a ratio**; S1 and S2 are staked at the four
   predicted-overshoot points.
   **The banked agreement at `K = 10, 30` is partly this artefact standing in for the real overshoot.** On the six
   banked curves the walk's overshoot above its OWN plateau is smaller than the banked one (walk against banked:
   2.1 against 8.7 % at `K = 10`, `p = 0.5`; 0.2 against 3.9 % at `p = 0.3`; 18.0 against 22.7 %, 15.5 against 20.2 %, 5.5 against 10.8 %
   at `K = 30`), and its plateau sits above the exact flavoured limit by a similar amount. `Tr_peak/Tr0`
   is right to 3.2 % because the two errors cancel. **The overshoot call is therefore the walk's weak point** (one of its six banked calls
   is wrong, `K = 10`, `p = 0.3`); S3 stakes it, and I expect it to fail at the `K = 6.4` and `8.2` points if the
   banked trend (3.9 % at `K = 10`, `p = 0.3`) continues down in `K`.
2. **The unit-`z` walk makes nearly the same predictions as the clock** (within 4 % at 8 of 10 pairs
   on the primary points): the stakes cannot separate the clock from unit-`z` ticks there (S4 has
   2 pairs against it, 8 against the Hubble tick).
3. **The list was changed once.** The first list had `(12.5, 0.45)` and `(17, 0.11)`; after seeing the
   walk's overshoot and plateau values I replaced them by `(11.5, 0.44)` and `(14.0, 0.36)` to get
   predicted-overshoot points with fewer ticks (14 and 17 against 15 and 21). The replaced points' predictions
   are not in any committed log (the script's log was overwritten before its first commit); as printed, `(12.5, 0.45)` gave
   2.811, overshoot 5.2 %, 15 ticks and `(17, 0.11)` gave 2.958, monotone, 21 ticks. They were not used for anything else.

## Fresh points and typed predictions (the washout-clock walk, `n` = ceil(Wtot) ticks)

None of these `K` or `p` is a point of T5's lattice (K in 10, 30, 100, 300, 1000; p in 0.15, 0.3, 0.5), of
the reference instrument's test suites (`engine/crates/holon-baryo/tests/`, `examples/`: K = 1, 10, 20, 30, 100,
300, 1000, 3000; p = 0.13, 0.23, 0.37, 0.4, 0.61, 0.7, 0.77, 0.5, 0.3, 0.15), or of the earlier OVERSHOOT-1 runs.
The model is symmetric under `p -> 1 - p`; all fresh `p` are below 1/2 and none is the mirror of a point above.

**Primary points** (S1 to S5 and S7; the call is overshoot if `max_kappa Tr / Tr(kappa=1e4) - 1 >= 1 %`, for
walk and instrument alike). Values are `Tr_peak/Tr0`, the maximum over `kappa` in [1e-2, 1e4] (20 per decade):

| K | p | ticks | clock walk | kappa_peak | overshoot | call | exact Tr_inf/Tr0 | walk / flavoured limit - 1 | Hubble tick | unit-z ticks | equal-count ln z clock (plant) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.3 | 0.19 | 4 | 1.720 | plateau | 0.000 | monotone | 1.871 | -8.1 % | 1.588 | 1.742 | 1.091 |
| 4.6 | 0.08 | 6 | 1.565 | plateau | 0.000 | monotone | 1.693 | -7.5 % | 1.403 | 1.553 | 1.303 |
| 6.4 | 0.34 | 8 | 2.699 | plateau | 0.000 | monotone | 2.617 | +3.2 % | 2.446 | 2.587 | 2.478 |
| 8.2 | 0.27 | 10 | 2.772 | plateau | 0.000 | monotone | 2.669 | +3.8 % | 2.487 | 2.642 | 2.692 |
| 11.5 | 0.44 | 14 | 2.807 | 1.397 | 0.039 | overshoot | 2.482 | +13.1 % | 3.030 | 2.741 | 3.220 |
| 14 | 0.36 | 17 | 2.826 | 1.299 | 0.054 | overshoot | 2.478 | +14.1 % | 3.146 | 2.767 | 3.269 |
| 24 | 0.34 | 29 | 2.860 | 0.868 | 0.136 | overshoot | 2.371 | +20.6 % | 3.693 | 2.845 | 3.035 |
| 38 | 0.19 | 45 | 2.989 | 1.290 | 0.134 | overshoot | 2.480 | +20.5 % | 3.753 | 2.973 | 3.126 |

**The p-spread set at a fresh K = 22** (S6) and **the non-discriminating consistency checks** (no verdict):

| set | K | p | ticks | clock walk | kappa_peak | overshoot | Hubble | unit-z | equal-count clock |
|---|---|---|---|---|---|---|---|---|---|
| spread | 22 | 0.08 | 26 | 3.024 | 237.137 | 0.000 | 2.324 | 2.598 | 2.968 |
| spread | 22 | 0.19 | 26 | 2.964 | 2.096 | 0.040 | 3.216 | 2.912 | 3.365 |
| spread | 22 | 0.34 | 26 | 2.851 | 0.989 | 0.115 | 3.605 | 2.831 | 3.122 |
| spread | 22 | 0.47 | 26 | 2.814 | 0.827 | 0.133 | 3.668 | 2.813 | 2.999 |
| check | 190 | 0.26 | 224 | 3.026 | 0.517 | 0.309 | 5.315 | 2.863 | 3.053 |
| check | 2300 | 0.18 | 2710 | 3.410 | 0.425 | 0.522 | 10.734 | 3.018 | 3.512 |

The walk's `Tr_peak/Tr0` spread at `K = 22` (max minus min over mean): clock **7.2 %**, Hubble
tick 42.0 %, unit-z ticks 11.3 %, equal-count clock 12.7 %. (The banked spreads at fixed `K`
are 0.8 to 5.2 %.)

## Bands, from the clock walk's residuals on the banked `K = 10` and `30` curves (the rule, then the numbers)

Rule: **twice the worst retrodiction residual**, over the six banked curves with `K <= 30`, not placed
on any cell of a table below.

- `Tr_peak/Tr0`: worst residual 3.2 % gives a band of **+/- 6.4 %**.
- `kappa_peak`: worst `|ln(walk/banked)|` over the banked curves with `K <= 30` and banked overshoot of at
  least 5 % is 0.192 (`K = 10`, `p = 0.5`, ratio 1.21); twice that is a factor of **1.47**. Staked only where
  the walk predicts an overshoot of at least 1 %.
- phase shift: 2.9 % (above).
- spread: worst `|walk spread - banked spread|` at `K = 10, 30` is 3.94 points (4.7 against 0.8; 6.2 against 5.2);
  twice is **7.88 points**; far out is twice that, 15.75.
- the overshoot call: a threshold of 1 %, fixed from the banked curves (their overshoots above the `kappa = 1e4` value at `K <= 30` are 0, 3.9, 8.7, 10.8, 20.2, 22.7 %;
  the walk's at the same six points are 0, 0.2, 2.1, 5.5, 15.5, 18.0 %): five of the six banked calls are right at this threshold. This is why
  S3's kill is two wrong calls of eight, not one.

## The discriminating comparison, typed in advance

At the same primary points the Hubble-tick and unit-`z` walks predict the values in the table above. S4
asks, over the pairs where an alternative's prediction differs from the clock's by at least 4 % (8 Hubble
pairs, 2 unit-z pairs): is the instrument's `Tr_peak/Tr0` nearer to the clock's prediction than to the
alternative's, by at least 2 points of relative error? On paper (if the clock walk were the truth) the clock wins
all of them; the count of pairs where it does not is the quantity. If another walk were right: the
unit-`z` walk makes it lose 4 of 10 pairs, the Hubble tick 10 of 10.

## Stakes, plants and branches

Each count below is taken at the points named; the scorer `conformance/baryo/overshoot1/score.py` computes
them from the instrument's file. The outcome of a stake is `MET`, `KILL`, or `BETWEEN` (the single value
between the bars). The bars are at the half-integers between counts, not on any cell.

- **S1 (the peak, at the predicted-overshoot points `K, p` = (11.5, 0.44), (14, 0.36), (24, 0.34), (38, 0.19)).**
  Count of points with `|walk / instrument - 1| > 6.4 %` in `Tr_peak/Tr0`. MET 0; BETWEEN 1; KILL 2 or more.
- **S2 (the peak position, same four points).** Count of points where the instrument has no overshoot of at least
  1 %, or `kappa_peak` differs from the walk's by more than a factor 1.47. MET 0; BETWEEN 1; KILL 2 or more.
- **S3 (the call, all eight primary points).** Count of points where walk and instrument disagree on
  monotone against overshoot (4 points predicted monotone: K = 3.3, 4.6, 6.4, 8.2; 4 predicted overshoot). MET 0; BETWEEN 1; KILL 2 or more.
- **S4 (clock against the others, above).** MET 0 pairs not won; BETWEEN 1 or 2; KILL 3 or more.
- **S5 (the clock, not the count).** The equal-count `ln z` clock walk (the plant of the brief: same number of
  ticks as the washout clock at that `K`, uniform in `ln z`) scored on all eight primary points: count of points
  where it misses the instrument by more than 6.4 %. Predicted 5 of 8 (it misses at K = 3.3, 4.6, 6.4, 11.5, 14 and not at 8.2,
  24, 38). MET 3 or more; BETWEEN 2; KILL 0 or 1 (**the wrong clock is as good: the finding was tick count, not clock**).
- **S6 (the p-spread at fresh K = 22).** `d6 = |instrument spread - walk spread|` in points: MET at most 7.88;
  BETWEEN up to 15.75; KILL above that. Weak: the unit-`z` (4.1 points away) and equal-count walks cannot be
  separated from the clock by it, only the Hubble tick (34.8 points away) can.
- **S7 (phase).** Count of primary points where the half-tick shift moves `Tr_peak/Tr0` by more than 2.9 %: MET 0;
  BETWEEN 1; KILL 2 or more. This is a property of the walk alone (computed by the scorer, no instrument): it is a
  gate on whether the walk's answer is a property of the frame or of its phase.

**Plants** (M-PLANT-OBS: each shown on paper to land in the region it must reach; M-PLANT-SECTOR: each names its
carrier and the sector in which it must be nonzero in). Each plant is a different walk scored by the same
count on the same instrument file, and the outcome that counts as the plant FAILING (landing short of its region) is
listed:
- **P1** (carrier: the equal-count `ln z` clock, scored by S1; nonzero in the ratio sector at K = 11.5, 14): lands
  2 misses, must reach KILL. On the real file it fails (is not refused by the data) if it scores MET or BETWEEN on S1, and
  then the instrument sides with the wrong clock (S5 would say so too).
- **P2** (the Hubble walk, which has no interior peak, scored by S2): lands 4, must reach KILL.
- **P3** (the Hubble walk's calls, all monotone, scored by S3): lands 4 wrong calls, must reach KILL.
- **P4** (the Hubble walk in the clock's role, the clock walk as the instrument, scored by S4): lands 16 of 16
  pairs not won, must reach KILL.
- **P5** (the clock walk itself in the place of the wrong clock, scored by S5): lands 0, must reach KILL.
- **P6** (the Hubble spread): lands 34.8 points, must reach KILL.
- **P7** (the Hubble tick's phase shifts): lands 6 points over the band, must reach KILL.
- **Gate plants (exact identities, run with the stakes).** *Read step off*: the walk at `kappa = 0` gives the
  wave limit `Tr0` (the quadrature), to 1e-6 relative (the walk's own: paper values 1 +/- 4e-9 at the primary points), and the
  instrument's `Tr(kappa = 0)` agrees with the walk's `Tr0` to 3e-3 relative (the walk's quadrature against the banked
  value is 2.5e-4 at K = 10 and 1.3e-3 at K = 30; the bar is twice the worst). *Washout off*: the walk with `Om = 0` gives no
  `kappa` dependence at all (paper value: ratios 1 to 1e-12 at kappa 0, 1, 100); the instrument's `Plant::NoWashout` at
  `(6.4, 0.34)` and `(38, 0.19)` must be `kappa`-independent to 1e-8 relative (T-TRACE of BARYO-REPRO-0).

**The gate G** passes only if: (a) every trace's own estimate `|T4 - T2| <= 1e-9 |T|` (T-OURS, BARYO-REPRO-0
inherited unchanged); (b) the read-off identity; (c) the washout-off identity. Fail = the run is VOID.

**Branches, exactly one per outcome** (ordered, first match; the block below is the machine-readable version):
void (G fails); count-not-clock (S5 KILL: the finding is tick count); walk killed (S1, S2 or S3 KILL); pass (all
seven MET); partial (otherwise: report each stake, no claim).

**Kills.** More than one of the four predicted-overshoot points outside its band (S1 or S2); the monotone calls wrong
at two points (S3); the equal-count clock passing (S5); the clock not nearer than the others at three pairs (S4); the walk's
answer moving more than 2.9 % under a half-tick at two points (S7).

```prereview
[
 {
  "kind": "stake",
  "id": "S1",
  "quantity": "n_ratio_miss_of_4",
  "margin": 0.5,
  "margin_reason": "a count of points is an integer; one point is the smallest step",
  "regions": [
   {
    "name": "MET",
    "hi": 0.5
   },
   {
    "name": "KILL",
    "lo": 1.5
   }
  ],
  "separates": [
   [
    "clock",
    "hubble"
   ],
   [
    "clock",
    "wrong_count"
   ]
  ],
  "table": [
   {
    "hypothesis": "clock",
    "label": "washout clock right",
    "reads": 0,
    "expect": "MET"
   },
   {
    "hypothesis": "hubble",
    "label": "Hubble tick right",
    "reads": 4,
    "expect": "KILL"
   },
   {
    "hypothesis": "wrong_count",
    "label": "equal-count ln z clock right",
    "reads": 2,
    "expect": "KILL"
   },
   {
    "hypothesis": "uniform",
    "label": "unit-z ticks right (not separated here)",
    "reads": 0,
    "expect": "MET"
   }
  ]
 },
 {
  "kind": "stake",
  "id": "S2",
  "quantity": "n_kappa_miss_of_4",
  "margin": 0.5,
  "margin_reason": "a count of points is an integer",
  "regions": [
   {
    "name": "MET",
    "hi": 0.5
   },
   {
    "name": "KILL",
    "lo": 1.5
   }
  ],
  "separates": [
   [
    "clock",
    "no_peak"
   ]
  ],
  "table": [
   {
    "hypothesis": "clock",
    "label": "peak position right",
    "reads": 0,
    "expect": "MET"
   },
   {
    "hypothesis": "no_peak",
    "label": "walk with no interior peak right",
    "reads": 4,
    "expect": "KILL"
   }
  ]
 },
 {
  "kind": "stake",
  "id": "S3",
  "quantity": "n_wrong_calls_of_8",
  "margin": 0.5,
  "margin_reason": "a count of points is an integer",
  "regions": [
   {
    "name": "MET",
    "hi": 0.5
   },
   {
    "name": "KILL",
    "lo": 1.5
   }
  ],
  "separates": [
   [
    "clock",
    "all_monotone"
   ]
  ],
  "table": [
   {
    "hypothesis": "clock",
    "label": "calls right",
    "reads": 0,
    "expect": "MET"
   },
   {
    "hypothesis": "all_monotone",
    "label": "truth monotone everywhere (the Hubble walk)",
    "reads": 4,
    "expect": "KILL"
   }
  ]
 },
 {
  "kind": "stake",
  "id": "S4",
  "quantity": "n_notwin_of_10",
  "margin": 0.5,
  "margin_reason": "a count of pairs is an integer",
  "regions": [
   {
    "name": "MET",
    "hi": 0.5
   },
   {
    "name": "KILL",
    "lo": 2.5
   }
  ],
  "separates": [
   [
    "clock",
    "hubble"
   ],
   [
    "clock",
    "uniform"
   ]
  ],
  "table": [
   {
    "hypothesis": "clock",
    "label": "clock nearest",
    "reads": 0,
    "expect": "MET"
   },
   {
    "hypothesis": "uniform",
    "label": "unit-z ticks right",
    "reads": 4,
    "expect": "KILL"
   },
   {
    "hypothesis": "hubble",
    "label": "Hubble tick right",
    "reads": 10,
    "expect": "KILL"
   }
  ]
 },
 {
  "kind": "stake",
  "id": "S5",
  "quantity": "n_wrongclock_miss_of_8",
  "margin": 0.5,
  "margin_reason": "a count of points is an integer",
  "regions": [
   {
    "name": "KILL",
    "hi": 1.5
   },
   {
    "name": "MET",
    "lo": 2.5
   }
  ],
  "separates": [
   [
    "clock_matters",
    "count_only"
   ]
  ],
  "table": [
   {
    "hypothesis": "clock_matters",
    "label": "the clock, not the count, closes",
    "reads": 5,
    "expect": "MET"
   },
   {
    "hypothesis": "count_only",
    "label": "the count alone closes",
    "reads": 0,
    "expect": "KILL"
   }
  ]
 },
 {
  "kind": "stake",
  "id": "S6",
  "quantity": "d6_percentage_points",
  "margin": 1.0,
  "margin_reason": "twice the walk-minus-banked spread difference sets the bar; a unit of one point keeps the bars off the cells",
  "regions": [
   {
    "name": "MET",
    "hi": 7.875
   },
   {
    "name": "KILL",
    "lo": 15.75
   }
  ],
  "separates": [
   [
    "clock",
    "hubble"
   ]
  ],
  "table": [
   {
    "hypothesis": "clock",
    "label": "spread as walked (worst banked miss 3.94)",
    "reads": [
     0.0,
     3.94
    ],
    "expect": "MET"
   },
   {
    "hypothesis": "hubble",
    "label": "Hubble tick spread",
    "reads": 34.76,
    "expect": "KILL"
   },
   {
    "hypothesis": "uniform",
    "label": "unit-z spread (not separated here)",
    "reads": 4.06,
    "expect": "MET"
   }
  ]
 },
 {
  "kind": "stake",
  "id": "S7",
  "quantity": "n_shift_over_band_of_8",
  "margin": 0.5,
  "margin_reason": "a count of points is an integer",
  "regions": [
   {
    "name": "MET",
    "hi": 0.5
   },
   {
    "name": "KILL",
    "lo": 1.5
   }
  ],
  "separates": [
   [
    "robust",
    "fragile"
   ]
  ],
  "table": [
   {
    "hypothesis": "robust",
    "label": "clock phase-robust",
    "reads": 0,
    "expect": "MET"
   },
   {
    "hypothesis": "fragile",
    "label": "Hubble tick phase sensitivity",
    "reads": 6,
    "expect": "KILL"
   }
  ]
 },
 {
  "kind": "plant",
  "id": "P1",
  "stake": "S1",
  "lands": 2,
  "must": "KILL"
 },
 {
  "kind": "plant",
  "id": "P2",
  "stake": "S2",
  "lands": 4,
  "must": "KILL"
 },
 {
  "kind": "plant",
  "id": "P3",
  "stake": "S3",
  "lands": 4,
  "must": "KILL"
 },
 {
  "kind": "plant",
  "id": "P4",
  "stake": "S4",
  "lands": 16,
  "must": "KILL"
 },
 {
  "kind": "plant",
  "id": "P5",
  "stake": "S5",
  "lands": 0,
  "must": "KILL"
 },
 {
  "kind": "plant",
  "id": "P6",
  "stake": "S6",
  "lands": 34.76,
  "must": "KILL"
 },
 {
  "kind": "plant",
  "id": "P7",
  "stake": "S7",
  "lands": 6,
  "must": "KILL"
 },
 {
  "kind": "branches",
  "first_match": true,
  "outcomes": {
   "G": [
    "pass",
    "fail"
   ],
   "S1": [
    "MET",
    "BETWEEN",
    "KILL"
   ],
   "S2": [
    "MET",
    "BETWEEN",
    "KILL"
   ],
   "S3": [
    "MET",
    "BETWEEN",
    "KILL"
   ],
   "S4": [
    "MET",
    "BETWEEN",
    "KILL"
   ],
   "S5": [
    "MET",
    "BETWEEN",
    "KILL"
   ],
   "S6": [
    "MET",
    "BETWEEN",
    "KILL"
   ],
   "S7": [
    "MET",
    "BETWEEN",
    "KILL"
   ]
  },
  "branches": [
   {
    "id": "void",
    "when": {
     "G": [
      "fail"
     ]
    }
   },
   {
    "id": "count_not_clock",
    "when": {
     "S5": [
      "KILL"
     ]
    }
   },
   {
    "id": "walk_killed_S1",
    "when": {
     "S1": [
      "KILL"
     ]
    }
   },
   {
    "id": "walk_killed_S2",
    "when": {
     "S2": [
      "KILL"
     ]
    }
   },
   {
    "id": "walk_killed_S3",
    "when": {
     "S3": [
      "KILL"
     ]
    }
   },
   {
    "id": "pass",
    "when": {
     "S1": [
      "MET"
     ],
     "S2": [
      "MET"
     ],
     "S3": [
      "MET"
     ],
     "S4": [
      "MET"
     ],
     "S5": [
      "MET"
     ],
     "S6": [
      "MET"
     ],
     "S7": [
      "MET"
     ]
    }
   },
   {
    "id": "partial",
    "when": {}
   }
  ]
 },
 {
  "kind": "new_files",
  "paths": [
   "conformance/baryo/overshoot1/run/instrument_fresh.jsonl",
   "conformance/baryo/overshoot1/run/score.log"
  ]
 }
]
```


## The run (nothing here is chosen by the person who runs it)

- **Reference**: the frozen BARYO-REPRO-0 instrument `engine/crates/holon-baryo`, the staked Gauss grids
  (`make_grids_gauss(1000)`: 1,000, 2,000, 4,000 steps), tolerances inherited unchanged (T-OURS 1e-9 on the trace's own
  estimate, T-TRACE 1e-8). Entry point: `trace_final(&Model, &Grids)` at `density(K, p, kappa)`; the example
  `engine/crates/holon-baryo/examples/overshoot1_run.rs` (compile-checked, never run) writes one JSON line per point.
- **Command**: `cargo run --release -p holon-baryo --example overshoot1_run > conformance/baryo/overshoot1/run/instrument_fresh.jsonl`
  then `python3 conformance/baryo/overshoot1/score.py conformance/baryo/overshoot1/run/instrument_fresh.jsonl > conformance/baryo/overshoot1/run/score.log`.
- **Points**: the eight primary, four spread, two check points, and the washout-off plant at two points (all listed in the example).
- **kappa grid**: 121 points `10^(-2 + 6 i/120)`, i = 0..120 (20 per decade), plus `kappa = 0`.
- **Peak location**: grid maximum of `Tr(kappa)/Tr(0)`, then a parabola through it and its two neighbours in `ln kappa` (an edge
  maximum is not refined). The refinement is third order in the grid step (0.05 dex); the scorer's own check is the move from
  grid maximum to refined value, which on T5's banked grid (7.6 per decade) was at most 0.5 % in ratio and at 20 per decade is
  at most 0.07 % by scaling: well within the bands.
- **The walk's numbers** come from `fresh_predictions.json`, written by the committed `fresh_predictions.py`, and the bands from
  `tables.json` (`bands_and_tables.py`). The scorer was exercised on a synthetic file (the walk written in the instrument's
  format, not instrument data): every stake MET, branch pass.
- **No run yet.** The reference instrument has not been run at any point named here and no converged integration was made at them;
  the n-ladder is not run at fresh points. Evaluating the clock walk is the prediction.

## What a pass licenses, and does not

A pass would show that, in THIS two-flavour pure-reader model, one read per unit of integrated washout reproduces the
overshoot and its position where the tick count is a dozen or two, better than one read per Hubble time and better than the
same number of ticks spread uniformly in `ln z`. T5's own caveat stands and is quoted: the overshoot's size "holds in a pure-reader
toy that omits thermal-mass oscillations, and that toy is less complete than Beneke et al.'s CTP equations, which show only a ~4% bump"
(`conformance/baryo/t5/RESULTS.md`; and "the overshoot's size as physics. It holds in a pure-reader two-flavour toy. Re Lambda_tau
oscillations, spectators, DeltaL=2 terms and the third flavour are omitted"). A pass is a property of this model's integration clock. It says
nothing about the size of the matter-antimatter asymmetry, nothing about leptogenesis in nature, and does not say the universe reads
at the washout rate. A failure leaves the banked finding as what it was: a frame that closes the curves it was found on.

---
witness: none (every stake compares a closed-form walk with a numerical integration; no Lean theorem in `lean/CIRISHolon/` instantiates the density-matrix equation)
**misfits:** M-PLANT-OBS, M-PLANT-SECTOR, M-RETRODICTION-AS-PREDICTION, M-VOLUME-SCALE, M-BAR-FROM-THE-READ, M-STALE-INSTRUMENT, M-ONE-MODEL-DELTA, M-VACUOUS-SUCCESS, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION, M-FLOOR-UNSTAKED, M-FIRST-VIOLATION-ONLY.

- M-RETRODICTION-AS-PREDICTION: the clock was found on the banked curves; the stake is on fresh points only, and the draft says so on its first lines.
- M-BAR-FROM-THE-READ: the bands come from the walk's own residuals on banked curves, by a stated rule (twice the worst); none from a reading of the instrument.
- M-VOLUME-SCALE: no lattice or size sweep is claimed; the tick count is the scale in play and the check points are labelled non-discriminating.
- M-ONE-MODEL-DELTA: walk and instrument integrate one transcription of one model (`lepto.py`); S5 and S4 are comparisons among clocks of that model only.
- M-FLOOR-UNSTAKED: the call threshold (1 %) and the plateau-versus-exact-limit disagreement are stated, not hidden.
- M-STALE-INSTRUMENT: the instrument is at its frozen commit; the walk is at the commit named above.
- M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION: each stake's table lists which hypotheses it separates; S4 and S6 say plainly which they do not.
- M-VACUOUS-SUCCESS: the scorer prints each count with the number of points it ran over and fails the gate if a file is short.
- M-FIRST-VIOLATION-ONLY: every count collects all points before any verdict.

## Open to the reviewer

1. **The walk's low-tick plateau is the weakest ground.** At 4 to 17 ticks the walk's `kappa -> infinity` end differs from the exact flavoured
   limit by -8.1 % to +14.1 %, the same size as the real overshoot, and its overshoot above its own plateau is smaller than the banked one on all
   six banked curves with one overshoot to compare: the banked `Tr_peak/Tr0` agreement at `K = 10, 30` is two errors cancelling.
   The stakes cover this only partly (calls at the low `K` points, ratio and position at four overshoot points, 14 to 45 ticks): no
   predicted-overshoot point has a dozen ticks or fewer. A reviewer should say whether the claim is then still the one worth staking.
2. **The clock was selected after the fact from three frames, on 15 banked curves**, and the unit-`z` walk is not separated from it on 6 of the 8
   primary points. If the clock is just "enough ticks at low `K`", S4 and S5 are the only places this shows, and S5 has only
   five of eight points where the wrong clock can miss.
3. **The bands are twice a worst case from six curves**, and the stakes are counts of points out of four or eight. A 6.4 % band on a
   quantity whose walk-versus-banked error is itself `+3 %` can be met by luck; S6 (spread) is weak enough that it is nearly vacuous against
   everything but the Hubble tick.
