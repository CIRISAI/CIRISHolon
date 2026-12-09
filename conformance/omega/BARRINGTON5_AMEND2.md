# BARRINGTON-5 amendment 2: plant P-K3a replaced (the frozen flip sits where the read gives zero weight)

Frozen 2026-12-09, committed alone, before the gate is run again. Amends `BARRINGTON5_AMEND1.md` (`1219d529`). **Only plant
P-K3a changes.** No stake line, gate, bar, other plant or branch moves.

## What was already seen

Everything. Tier B5 was built and run under amendment 1: K0, K1, K2(a), K2(b), K3 GREEN; P-K0, P-K1, P-K2, P-K3b
CONVICTED; K3 found the tier equal to the twin in kernel mode on 14 of 14 records; the stake's D0 to D3 GREEN and its seven
plants CONVICTED on the tier; the tier's branch word is 1 (the stake's top branch) on N1, N2 and N3. The digests are
N1 `aa0336e74300f4c9` (tier, twin and referee), N2 `5ccaeb5f9f3472e8` (tier and twin in kernel mode; the referee's is
`31c92b59b511d6cf`, moved by the kernel's sine and cosine in the return-trace sums), N3 `d9c134f41aeb3354` (all three).
P-K3a as frozen FAILED: N1's digest stayed `aa0336e74300f4c9`. So the K-GATE did not pass and no line was read.

## Why the frozen plant could not fail

The RENT-CUT-1 state buffer holds `f = (f_0, f_1, f_2)` per mode, 24 bytes each. Byte 8 is the low byte of mode 0's
`f_1`, the `y` component. The read axis is `n = (sin chi, 0, cos chi)`, `chi = pi/3`: `rho` weighs `f_1` by `n_1 = 0`. The
held beat feeds `f_1` back into `x` only through the rotations, and a one-ulp move of `0.2157` (`2.8e-17`) is rounded away
long before it reaches a sum of `4,096` terms near `465` (`ulp = 5.7e-14`): the final state comes out byte for byte the
same. The flip acted where the carrier is zero in the read sector (M-PLANT-SECTOR), on a quantity the record does not observe
(M-PLANT-OBS).

witness: none (an amendment that replaces one inert plant of amendment 1; it states no Lean claim and moves no read).

misfits: M-PLANT-SECTOR, M-PLANT-OBS, M-CONTROL-CANNOT-FAIL

## The replacement

**P-K3a.** After N1's run, flip bit 4 of byte 6 of the tier's RENT-CUT-1 state buffer: the lowest exponent bit of mode 0's
`f_0`, the `x` component. That halves or doubles `f_0`. Then re-form N1's record from the flipped buffer, exactly as the
gate does now (`b5_n1_from_saved`: `rho_ss` from the buffer, then the cut beat and the 1,000 held beats). K3 must see N1's
digest differ from the twin's; **the plant fails if N1's digest is unchanged.**

**Carrier, nonzero in the sector the plant acts on.** The read weighs `f_0` by `n_0 = sin(pi/3) = 0.866`, so the flip
moves `rho_ss = (1/4096) sum_m f . n` by `|f_0| * 0.866 / 4096` at once. The gate prints mode 0's `f_0` before the flip. The
plant's carrier condition is `|f_0| > 1e-6`; then the move is above `2e-10`, seven orders above `ulp(rho_ss) = 1.4e-17`,
and N1's first rent word changes. If `|f_0| <= 1e-6` the gate prints the plant FAILED (carrier empty), and the K-GATE does
not pass.

The probes run while diagnosing the frozen plant (bit 0 of byte 15 and bit 7 of byte 14, both on `f_1`) are not used:
they are on the sector the read gives zero weight, and they move the record only through a large exponent change of `f_1`.
The replacement acts on the read's own sector.

## Then

The gate is run again in full (K0 to K3 and every plant, the stake's gates and plants on the tier, the K-GATE, one branch
per line), and the addendum `BARRINGTON5_KERNEL_RESULTS.md` records both runs: amendment 1's, with P-K3a FAILED and no
line read, and this one's.
