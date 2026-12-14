# PLACE-MOVE-1 amendment 2: G-LINE tests the band-+ line as the referee builds it, folded at 0

Committed alone, before any rerun and before any staked request is answered. It changes G-LINE's form and nothing else: no
bar moves, no branch or view changes.

## 1. What was seen

The drive (`place_move1_run/drive.sh` at 2702d5dc, data in `/home/emoore/CIRISHolon/.claude/data-pm1`) stopped at G-LINE,
after G-ZERO green with P1 convicted. `logs/gline.txt`, verbatim:

```
G-LINE E1: split 432 (|D| = 2 pi eps: 378, 6 pi eps: 54, off the line: 0), unsplit 864; largest departure 2.320e-14 against 6.39e-14; largest ratio miss 3.730e-2 of its bar: GREEN
G-LINE E2: split 432 (|D| = 2 pi eps: 378, 6 pi eps: 0, off the line: 54), unsplit 864; largest departure 9.186e-1 against 6.39e-14; largest ratio miss 1.723e+12 of its bar: RED
G-LINE E3: split 432 (|D| = 2 pi eps: 126, 6 pi eps: 0, off the line: 306), unsplit 864; largest departure 1.837e+0 against 6.39e-14; largest ratio miss 3.193e+12 of its bar: RED
G-LINE E2 [P-LINE]: split 432 (|D| = 2 pi eps: 0, 6 pi eps: 0, off the line: 432), unsplit 864; largest departure 9.186e-1 against 6.39e-14; largest ratio miss 1.723e+12 of its bar: RED
plant P-LINE CONVICTED
```

No class-weight series of any staked request has been answered.

**The diagnosis.** The referee's phase at each copy is the band-+ eigenphase `omega_j`, which lies in `[0, π]` (`omega = arccos`
of the beat's half trace). Where `E_0 + j D` passes `0`, the band-+ phase folds. At `X_0`, mode 108's successive steps are
`-0.40281` three times, `-0.12049`, `+0.40281` (each under `π`: nothing wraps), which is `|1.470 - 0.40281 j|`, folded
between copies 3 and 4. Every off-line mode fits `fold (a + j D)`, `fold (x) = arccos (cos x)`, with `|D| = 2 π eps` or
`6 π eps`, within the fit's `1e-4` grid: 54 of 54 at `X_0`, 306 of 306 at `2 X_0`. At `X_0 / 2` no mode reaches the fold.
The red is the gate's form at larger `eps`, not the carrier and not the instrument.

## 2. The change

**G-LINE** (departure under `6 n u = 6.4e-14`). At each `eps`, on every split mode, with `omega_0` the referee's band-+ phase at
copy 0 (`SPEC_PLACE_MOVE1_AMEND1.md`) and `omega_j = omega_0 + (E_j - E_0)` from the successive differences: for one of
`r ∈ {1, 3}` and one sign, `D = ± 2 π eps r` and one start `a ∈ {omega_0, -omega_0}`,
`max_j |fold (a + j D) - omega_j| <= 6 n u`. The mode is counted at `2 π eps` (`r = 1`) or `6 π eps` (`r = 3`), and as
**folded** when some `a + j D` leaves `[0, π]`. Green when the 378 and the 54 are counted and none is off the line.
**P-LINE** unchanged (one phase moved by `1e-6`; every split mode must fail).

**Reported beside, deciding nothing:** the count of folded modes at each strength, and the deciding view's numbers on the
folded and the unfolded modes apart. The Fejér forecast of the stake's section 2 is the unfolded line's; the branch rule
(more than half of the 432 split modes) and `n` (the median over the 378) stand as frozen.

misfits: M-BAR-FROM-THE-READ (no bar moves; the gate's failure is quoted above, before the change), M-PLANT-OBS, M-PLANT-SECTOR
(P-LINE unchanged: its carrier is the referee's phases, nonzero in the split, the sector the plant acts on)

witness: `CIRISHolon.SixCopies.class_is_two_sectors`
