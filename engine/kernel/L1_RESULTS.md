# L1 results: the single frame's one-loop integrand inside the kernel

Stake: `SPEC_L1.md`, frozen at `01dab368` after two adversarial reviews, with one amendment before the
first assembly (the table's globals are hexadecimal literals). The fragment, the referee, the gate
runner and the uniform-grid lane were written by four authors against the contract; the first assembly
matched the referee bit for bit on all seven scripts.

## The finding

The kernel now computes the loop that LORENTZ-1 to LORENTZ-3 are made of: the electron's one-loop
self-energy on the single frame, at one point of the zone and summed adaptively over the zone, with its
own sine, cosine and exponential and no import. It returns the referee's bits, and the referee returns
the campaign instrument's values to `8.5e-14`. One point costs `740 ns` on one image and `3.0 us` on four,
against `4420 ns` at the first assembly; the campaign instrument's adaptive sum of `A(0.025)` takes
`2,583,360` boxes with the depth floor and `39,744` without, for a difference of `2.3e-8`.

## Gates

| gate | result |
|---|---|
| LG1 bits | PASS: `trig`, `point`, `special`, `tests`, `base`, `base2`, `refuse`, every pin |
| LG2 the referee against the instrument | PASS: sine and cosine `1.1e-16`; mode 0 `7.9e-14` and `8.5e-14`; mode 1 `1.9e-15` and `2.0e-15` |
| LG3 the record | PASS: `A(0.025)` four images `0.156233625685` (`1.1e-8` from the record), one image `0.178461746086` (`2.1e-7`), `B_0(0.025)` `0.0855141840` (`9.3e-9`) |
| LG4 regime | PASS: no imports, memory `497 497`; every earlier tier's gate in its recorded state on the joined kernel |
| LG5 speed | PASS: `738`, `747`, `754 ns` a one-image mode 0 point over three runs, bar `1000 ns`; four images `3.0 us` |
| LG6 the floor | reported: `mind = 1` is `2.3e-8` from `mind = 3` on `A(0.025)` with 65 times fewer boxes |
| LG7 exact integrals | PASS: `I_1` and `I_2` at all ten regulators, floor on and off, `2.9e-12` or better |

## Plants

`plantsl1.mjs`: 6 of 6 caught by LG1. LP2 (two rule weights exchanged) makes the base box never
converge; it is caught by a 90 second limit on the gate, which the unplanted kernel passes in seconds.

## What changed outside the tier

The memory line is `(memory 497 497)`. The gates of S0, S1R, S2, S3, S3N, S1P and S4 and the plants of
S1R and S4 name the page count and move with it.

## The second lane

`l1gpu` (CUDA, double precision, no fused multiply-add) evaluates the same integrand on a uniform grid.
Its point agrees with the referee's to `3.3e-14`; it makes `7e7` evaluations a second. It is the
independent check of LORENTZ-1Q's Amendments 2 and 4 and is not part of the kernel.
