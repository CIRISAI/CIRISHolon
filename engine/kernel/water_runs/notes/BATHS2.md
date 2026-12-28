# The baths' draw sits in the middle of the move (amendment to BATHS.md)

A working note, written on 27 December 2026 at 23:50 UTC, before any walk of the new step. `BATHS.md` placed the
draw where `$g_bath` sits, at the step's end after the forces. That place is wrong for a bath that draws. Everything
else in `BATHS.md` stands.

## What is found since BATHS.md
1. The trial host's step is `kick(dt/2); travel(dt/2); bath(dt); travel(dt/2); still(); force(); kick(dt/2)`
   (`water_runs/trial/spread_ice.mjs`, on the branch `claude/water-runs-32`). Its bath draws in the middle of the
   move, on the velocities there.
2. One spring, exactly, by the linear map's stationary second moments. The number is `m <x²> ω² / kT` of the
   places at the step. It is 1 where the places are drawn at the bath's temperature.

   | the draw | ω τ = 0.28 | 0.56 | 0.85 |
   |---|---|---|---|
   | at the step's end, g τ = 0.05 | 0.9956 | 1.0609 | 1.1973 |
   | at the step's end, g τ = 0.2 (40 a ps at 5 fs) | 0.9294 | 0.9952 | 1.1348 |
   | at the step's end, g τ = 0.8 | 0.7448 | 0.8126 | 0.9653 |
   | in the middle of the move, every g τ from 0.0125 to 0.8 | 1.0000 | 1.0000 | 1.0000 |

   With the draw in the middle the velocity there holds kT before the draw and after it, at every step tried up
   to ω τ = 1.2.
3. The published ice at 240 K, 600 molecules, a side of 22.0 Å, coins, the trial's four widths, seed 1001:

   | the walk | step, fs | density, g/cm³ | potential, kJ/mol | push, MPa |
   |---|---|---|---|---|
   | second edition, factors (50 ps) | 5 | 0.9252 ± 0.0002 | −55.037 ± 0.004 | +69 ± 5 |
   | second edition, factors (5 to 25 ps) | 2.5 | 0.9280 ± 0.0003 | −54.985 ± 0.016 | +90 ± 5 |
   | third edition of commit ae7cf096, the draw at the step's end, 10 and 40 a ps (5 to 25 ps) | 5 | 0.9315 ± 0.0007 | −55.398 ± 0.018 | +80 ± 7 |
   | trial host, the draw in the middle, 5 and 10 a ps, true moments (6 to 35 ps) | 5 | 0.9301 ± 0.0006 | −54.896 ± 0.018 | +73 |
   | trial host, the draw in the middle, turnings four times as heavy (31 ps) | 10 | 0.9301 ± 0.0007 | −55.034 ± 0.029 | +65 ± 8 |

   The third edition's density stands at the trial host's. Its potential stands 0.5 kJ/mol under the trial host's
   at the same step: the draw at the step's end cools the turnings' places, as the spring does at g τ = 0.2.
4. A host's kick at the step's end on the second edition (10 and 40 a ps, each 50 fs) heats the step after it by
   `1 + (ω τ)²`: the module's turnings read 386, 311 and 299 K on that step. No stop-gap from a host stands.
5. The trial host's own two set-ups differ in the potential by 0.14 ± 0.03 kJ/mol. The second edition's line to a
   step of zero reads −54.93 ± 0.03 kJ/mol, beside the trial host's −54.896 ± 0.018 at 5 fs with true moments.

## The change (B8'')
With a rate other than zero the fork's step moves in two halves:
1. the kick as it stands;
2. the first half of the move: `p = old + v (dt/2)`, SHAKE, `v = (p − old) / (dt/2)`;
3. the four heats read there; the draw of B8' on those velocities, `e_k = exp(−g_k dt)`; the four heats read
   again; each bath's own temperature steered by the mean of the two readings,
   `T_k += (dt/hold) (T − (before + after)/2)`, as the trial host's `bath` does; no factor on a kind whose rate is
   not zero;
4. the second half of the move from the new velocities: `p = mid + v' (dt/2)`, SHAKE, `v = (p − mid) / (dt/2)`;
   the travel's mean taken off as `BATHS.md` says;
5. the forces, the energies and the rest of the step as they stand.

With both rates zero the step is the second edition's by bits. The heats a host prints are the mean of the two
readings in the middle.

## The tests
- N0, N1, N2 and N4 stand with this step. N5's bar is 1.10 of the second edition's cost, for the second SHAKE.
- N2's planted fault is the draw at the step's end.
- N3's bars are stated again here, before any walk of the new step, and openly: the first potential bar was the
  trial host's at 10 fs with heavy turnings, which point 5 shows 0.14 kJ/mol under the trial at the walk's own
  step. At a side of 22.0 Å and 5 fs the density reads 0.9301 ± 0.0020 g/cm³ and the potential
  −54.90 ± 0.05 kJ/mol. The walks at 5 fs, at 2.5 fs, and at 5 fs with rates of 20 and 80 a ps agree within two
  joint errors in both. Where nothing pushes the density reads 0.925 ± 0.002 g/cm³, as before.
- N6, the spring: the gate evaluates the linear map of one spring under this step exactly (2 by 2, no module) at
  ω τ = 0.28, 0.56, 0.85 and g τ = 0.05, 0.2, 0.8, and reads `m <x²> ω² / kT = 1` within 1e-9. Its planted fault is
  the draw at the step's end, which reads the table's numbers.
