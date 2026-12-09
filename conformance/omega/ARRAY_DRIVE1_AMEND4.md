# ARRAY-DRIVE-1 amendment 4: a medium with something moving in it

2026-12-07. On the research lead's word ("Lock it in and proceed"). Committed alone, before any block of the medium
it defines has run and before P0's commit. It adds a second instrument and its phases beside the frozen one. Nothing
in the frozen stake's lines SPEED, REFLECT and BUILD, their arms, gates, floors or branches changes, and amendment 2's
rule for confirming a finding governs everything here.

## 1. What was seen before this was written

- The four void attempts of P0 block 1, opened on the lead's request (`array_drive1/void_look/`): no step at any
  sensor during the source's pulse (largest `0.05 %`), no strong line from 1 to 500 Hz, the weak lines in one phase on
  every sensor (coherence `0.94` to `0.99`).
- P0's restart was running; its housekeeping lines only (void flags, clock deviation, coverage) were seen.
- The support check: the wall timer steps in `1,024 ns`; a sample is `12,300 ns` with its 99.9th percentile one step
  above the median.
- CIRISArray's record: its sensitivity came from coupled Lorenz oscillators whose `rho` is moved by timing jitter,
  run at `dt = 0.025` (the edge of their transition, Exp 114), with coupling `eps = 0.003` (Exp 43), injected noise
  `0.001` (the stochastic-resonance peak, Exp 51) and a reset when the internal correlation passes `0.98`; its
  `0.5 m/s` front (Exp C2) and its 12 to 20 Hz lines (Exp 117) were read on that network; one cross-device
  correlation it reported was produced by the shared algorithm itself.

## 2. Why the bare sensors are not enough, by the walk's own arithmetic

- **Movement.** A time boundary of strength `eps` reflects `eps^2 v^2 (1 - v^2) / 4` of a pattern of speed `v`
  (DRIFT-2, G-WEYL): nothing of a pattern at rest, nothing of one at light's speed. A wall and a faster region act
  on what travels through them (`DRIFT2_RESULTS_LINE.md`). The bare chip's response reaches every SM together, so
  there is nothing travelling for a slab to act on.
- **Resolution.** One step of the wall timer is `8 %` of a sample and the samples hardly vary, so a shift below a
  step reads as zero. The cycle counter steps every `0.42 ns` at `2,355 MHz`, `2,400` times finer. With jitter of a
  third of a timer step added, a mean over `N` samples resolves `1024 / sqrt(12 N)` ns: `3.3 ns` over a 100 ms
  pulse.
- **The common mode.** A line that sits in one phase everywhere carries no spatial information. With coherence
  `0.98` across sensors, what is orthogonal to the common mode is `sqrt(1 - 0.98^2) = 0.20` of the amplitude.

## 3. The medium M

One **ossicle** on every sensor SM: three Lorenz oscillators `a, b, c` (`sigma = 10`, `rho_0 = 28`, `beta = 8/3`,
`dt = 0.025`), coupled inside the ossicle as CIRISArray's are (`eps cos theta`, `eps sin theta`, `eps / phi`,
`eps = 0.003`, `theta` the twist angle), with injected noise of amplitude `0.001` from a seeded generator, and reset
to seeded states when the internal correlation `r_ab` passes `0.98`.

- **The chip enters at one place.** At each update an ossicle's `rho` is `rho_0 + s (d - d_bar) / d_bar`, where `d`
  is that SM's own last sample duration **in cycles of the cycle counter**, `d_bar` its running median, and
  `s = 0.001 x 1e6` in CIRISArray's units restated per relative deviation (fixed in the build and printed).
- **Neighbours.** Each ossicle's `x` is pulled toward its two neighbours' in the layout's order with strength
  `kappa`, reading the values the neighbours' blocks last wrote to shared device memory. The blocks free-run and are
  not synchronised: the order in which neighbours' writes land is the hardware's. `kappa` is set in a calibration
  block so that a kick at the source crosses the 72 sensors in about one second, and is then fixed.
- **The source** is a kick of fixed size to `x` on the source SMs, at a seeded time.
- **The slab** is the walk's own: every ossicle inside the block makes **two** updates a sample, where outside it
  makes one (the region that ticks twice, DRIFT-2's S2T). Arms, as in the stake: S (interior and the boundary pairs),
  N (interior only), W (the boundary pairs only), F (the same number of ossicles, far away), C0 (none).

## 4. The twin, which is what makes a result about the chip

The same network is run in the Rust referee on the CPU, deterministically, from the same seeds:
- **twin 0:** timing term off (`s = 0`), neighbours read in a fixed order;
- **twin R:** the timing series the GPU run recorded, replayed into `rho`, neighbours in a fixed order.

Every read below is printed for the GPU run, twin 0 and twin R. What twin 0 already shows is the lattice. What twin R
adds is the chip's timing acting through `rho`. What the GPU run shows beyond twin R is the chip's own ordering of
the neighbours' writes. A result is stated with which of the three it belongs to. A slab effect present in twin 0 is
the walk's slab in a lattice run on any machine; that is worth stating and is not evidence about this chip.

## 5. Reads (discovery; they count as zero until confirmed under amendment 2, section 4)

On each ossicle's `x`, with the mean over sensors at each time subtracted first (orthogonal to the common mode), and
on the cycle-counter durations beside it:
- **the front:** each ossicle's first time beyond its own pre-kick 99.9th percentile; pace by rank regression on
  position; G-WAVE's shuffle null on it;
- **the slab:** pace across the block against the same span undriven; the reflected part as the returning
  disturbance on the source side; each for S, N, W, F against C0;
- **the lines:** amendment 2's sweeps D1 to D7 run on M, with the slab's double tick switched on and off at the
  drive frequency;
- **the twist:** `theta` at `1.1` degrees (CIRISArray's), `45` and `90` (the two inner couplings orthogonal);
- **noise:** injected amplitude at `0`, `0.0003`, `0.001`, `0.003`, `0.01`: the front's signal-to-noise against it.

Gate before any M read, in the stake's G-ALG form: a network with `kappa = 0` must show no front and no pace (a
planted independence), and a planted kick of known pace in twin 0 must be returned within its printed error.

## 6. Two reads that need no new run

Under amendment 2's discovery rule, on blocks already on disk and on P0's kept blocks once committed: every sensor's
series re-read (a) on the cycle counter where the record holds it, and (b) with the common mode subtracted. Printed
beside the frozen reads; they decide nothing.

## 7. What a result here would say

A front in M whose pace across the block changes for the slab and not for its parts or a far block, with a returning
part on the source side, larger in the GPU run than in twin R and in twin R than in twin 0, would be the slab acting
on something moving in a medium the chip takes part in. The same in twin 0 alone is the slab in a lattice. Neither is
a measurement of light's speed.
