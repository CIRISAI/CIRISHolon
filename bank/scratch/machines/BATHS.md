# Line baths (machine 15): the spread walk's four baths draw noise (S5g, third edition)

Read `COMMON.md` first, then `SPREADK.md` and `SPREADK2.md` for the tier and its two editions. The brief is
`engine/kernel/briefs/SPREAD.md`. This note changes the brief's choice 5 and its part B8, and it is the leading
session's word for that change. Every file of the tier is on this branch as the building line has it at 23:17 UTC
on 27 December 2026: the module is the second edition, sha256 `78735eee2dfeab9b…`. The building line still works on
its own copy, so this branch is a fork of it and the leading session joins the two.

## What is found (on trial; the leading machine and machine 12)

The control is the published ice at 240 K: 600 molecules of `map5g.json`, coins, the trial's four widths' squares
`0.000908,0.02083,0.00776,0.01161`.

| walk | step, fs | baths | density at a side of 22.0 A, g/cm3 |
|---|---|---|---|
| the kernel's, machine 12's A3 | 5 | factors, no noise | 0.9252 ± 0.0002 over 50 ps |
| the kernel's, the leading machine | 2.5 | factors, no noise | 0.9281 ± 0.0004 over 5 to 20 ps |
| the trial's host | 10, the turnings four times as heavy | noise, 5 and 10 a ps | 0.9301 ± 0.0007 over 31 ps |
| the trial's host, the leading machine | 5, the true moments | noise, 5 and 10 a ps | 0.9306 ± 0.0011 over 6 to 17 ps |

- Where nothing pushes the kernel's walk at 5 fs reads 0.9195 ± 0.0002 g/cm3. T4's bar is 0.925 ± 0.002. That is
  3.54% under the classical walk, where rings of eight copies read 2.87 ± 0.15% and the trial's host 2.84 ± 0.08%.
- The same seed walked at half the step reads 0.0015 to 0.0032 g/cm3 denser on each of its first five lines. A
  line through the two steps reads 0.9310 g/cm3 at a step of zero, where the trial's host stands at both of its
  steps. So the step and the moments are not the cause, and the baths are.
- The two hosts differ in their baths. The trial's draw noise and are steered. The kernel's rescale and draw none.
- The cause. The draws push: the two sides' mean push differs from its own mean over the draws by the cross
  terms of two motions. That push heats, at a rate that grows as the step. On the trial's host at 5 fs and the
  true moments it heats the four kinds by 1.8, 10.5, 4.0 and 9.4% of T under baths of 5 and 10 a ps. It does not
  heat every motion alike: a pair's draw pushes two waters apart and moves no middle. A factor cools every motion
  of a kind alike. So under factors alone the motions that the draws heat most stand hot and the others cold, with
  each kind's mean heat on its bar, and the places are not drawn at one temperature. A bath that draws its own
  noise brings every motion to its temperature at the bath's rate.
- Three values draw more noise than coins. Under factors alone they read lighter still, 0.9173 g/cm3. So machine
  12's A4, coins against three values, is read again under the new baths before the kind is chosen.

## The change (B8')

`g_noise(g0, g1)` sets two rates a ps: `g0` for travel, `g1` for the three turnings. With both at zero the baths
are the second edition's, by bits. With a rate over zero, a kind's factor gives way to a step of the bath's own:

- `e_k = exp(−g_k dt)`. The bath of kind `k` stands at `T_k = T` plus the kind's shift, and at zero if that is
  under zero.
- Travel: `V' = e_0 V + sqrt((1 − e_0²) k_B T_0 ACCEL / M) ξ`, three draws along the box's axes.
- A turning: `ω_k' = e_k ω_k + sqrt((1 − e_k²) k_B T_k ACCEL / I_k) ξ_k`, one draw about each of the molecule's
  own axes.
- A site's velocity gains `(V' − V) + Σ (ω_k' − ω_k)(e_k × d_a)`, as B8 has it for the factors.
- A draw `ξ` is the module's own draw of three values, of mean 0 and square 1, keyed by the seed, the step, the
  molecule and the motions 6 to 11. A pass made again at one step draws the same, and no draw of the sides moves.
- Where the bench holds the drift, the mean of travel's draws over the molecules is taken off each axis.
- The steer stands: a kind's shift gains `(dt/hold)(T − heat)` a step. The heat is the mean of the kind's heat
  before the bath's step and after it.
- The host's rates: `--bath g0,g1`, and `10,40` where the flag is not given, for `--mode spread`. The classical
  twin keeps S5s's bath. `walk5g.mjs` writes the rates in a walk's first line.

Why these rates: at 5 fs and the true moments the draws heat the turnings at about 2 T a ps and travel at 0.2 T a
ps. A bath of 40 a ps on the turnings and 10 a ps on travel takes each kind's share of the draws' heat under 3%.
The rates are the walk's own, as its step is: N3 holds the reading still under both.

## Tests, each bar written here before its run

| test | what | bar | planted fault |
|---|---|---|---|
| N0 | the second edition's pins on the third edition's module with rates of zero | by bits, every record | a rate of zero that still draws |
| N1 | the referee's `g_noise` against the module, a new script of 120 waters, 40 steps, rates 10 and 40 | by bits | the turnings' draws keyed as travel's |
| N2 | 120 waters of law 7 at 300 K, widths of zero, rates 10 and 40, no steer, 20 ps past 2 ps | each kind's mean heat within 1.5 K of 300 K; each kind's fourth moment of velocity over its squared second within 3 errors of 3 | the factor kept beside the noise |
| N3 | the control: sides 22.0 and 22.3 A, 60 ps past 10 ps hot, read from 10 ps, at 5 fs; then at 2.5 fs; then at 5 fs with rates 20 and 80 | where nothing pushes 0.925 ± 0.002 g/cm3 at 5 fs; the three readings agree within two joint errors, pair by pair; the energy at 22.0 A −55.03 ± 0.05 kJ/mol | rates of zero: the reading stands under the bar |
| N4 | T5 on every walk of N3 | each kind's mean heat within 1 K of 240 K | a steer with the sign turned |
| N5 | the cost of a step, 600 waters, the median of five processes | at most 1.05 of the second edition's | none |

Then, not a test: N3's two sides at 5 fs with three values (`--kind 2`), for the choice of the kind.

## Tasks

1. Build what stands: `bash engine/kernel/build_s5g.sh` gives the module by bits; the referee's test
   `kernel5g_ref` passes; `node gate5g.mjs` runs its quick tests green. Say what does not.
2. Write B8' into the referee (`spread5g.rs`, beside `Mirror::g_baths`) and into `src_s5g/9z_spread5.wat`, with
   the call `g_noise`. Rebuild. N0 first: no pinned record moves.
3. Add the third edition's script to `pin5g.rs` and its records to `pins5g.json`; N1.
4. The host: `--bath`. N2, then N3's walks four at a time, N4 on them, N5.
5. Add N0 to N5 to `gate5g.mjs` and their faults to `plants5g.mjs`, in the forms those files have. T4's walks are
   N3's at 5 fs.
6. Write the change into `briefs/SPREAD.md`: choice 5, B8, the tests' table, and part 8 (what the build changed).
7. Report in `engine/kernel/water_runs/baths/REPORT.md`, a line a result as it stands, and push after each task.
   Send the leading session a message when N0 and N1 stand (the module's sha256 and the commit), so that machines
   12, 13 and 14 take the third edition, and again when N3 is read.

Not this line's: the register, `CAMPAIGNS.md`, the CI block, the Study statements, law 7's walks, and any word on
real water.
