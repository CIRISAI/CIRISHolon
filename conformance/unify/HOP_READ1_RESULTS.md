# HOP-READ-1 results: with the reader turned at every hop and kept across the beat, the walk takes more from the third pair's `k1 = -pi/4` member

Stake `HOP_READ1_STAKE.md` (frozen 44a2e349, review `hop_read1/REVIEW.md`). Instrument: KEPT-READ-1's fork unchanged
(`kept_read1/kernel/fork.wasm`, sha256 `3b92a917...`), host `hop_read1/hr1.mjs` (`46f51229...`), referee `kr1ref` with the
hop schedule (branch `kernel/kept-read1` at 4c08d0fe, binary `37e78f3f...`). Logs `hop_read1/logs/`, driver output
`hop_read1/run.out`. Every gate and each read one scheduler job.

## The branch: MINUS (forecast MINUS: met)

Regime: the beat's fifteen hops (`L = 16`, plane across the middle axis), after each hop the reader's turn of `pi/60` on
the plane at the forward piece's middle-axis place (placement (F): `(6 t + c_h) mod 32`), one reader kept across each beat
and traced at its end, 171 beats, `G` the slope of `-ln F` over beats 22 to 171 (a rate per beat).

| line | `G(k1 > 0)` | `G(k1 < 0)` | `Delta = G(-) - G(+)` | bar `2 z_G` | `F_min` | class |
|---|---|---|---|---|---|---|
| **M3H**, third pair, (F), equal shares | `2.170505e-3` | `3.295479e-3` | `+1.124974e-3` (`3f526e7b485532ea`) | `2.8880e-12` | `0.570130` | **MINUS** |
| C1H, first pair | `6.322218e-5` | `7.763314e-3` | `+7.700092e-3` | `6.4324e-12` | `0.255979` | holds |
| beside (i), placement (H) | `2.492053e-3` | `2.536801e-3` | `+4.474747e-5` | `2.5415e-12` | `0.647859` | MINUS |
| beside (ii), shares by hop size | `2.355460e-3` | `3.186566e-3` | `+8.311068e-4` | `2.8346e-12` | `0.580879` | MINUS |
| beside, once a frame (KEPT-READ-1, G-REPLAY-K1) | | | `+1.594597e-4` (`3f24e6948982e840`) | | | MINUS |

**M3H fired MINUS**: the walk takes more from the `k1 = -pi/4` member, by `1.12e-3` a beat against a bar of `2.9e-12`; by
the direction each moves on the beat, the member moving with the read. The two reads are byte-equal. The side is the same
at every placement and share read: the plane held for the frame (`+4.47e-5`), shares by hop size (`+8.31e-4`), and once a
frame (`+1.59e-4`). C1H holds. The CPT distance from the hop blocks is `2.0e-15`.

## The gates (all green, each plant convicted)

NU-DOSE-1's G-FORK and G-REF rerun green; G-FORK (the fork equal to KEPT-READ-1's by sha256; plant `plant_read.wasm`);
G-TURN rerun (bit-equal on 32 drawn densities, odd and even places); G-HOP (the five hops' product equals the frame block
exactly, `0` against `8.9e-15`, on 2 blocks x 3 frames x 32 modes; plant, hops 0 and 1 swapped, `0.25`); G-SERIES-H (2
beats bit-equal to the referee; plant, the turns at the frame's start, convicted); G-PLACE-H (the stored places (F)
`0 1 1 2 2 3 3 3 3 4 4 4 6 6 6 ...` and (H) `0 0 0 0 0 2 ...`; plant, (H)'s places as (F)'s); G-RESET (`2.2e-16` against
`1.42e-13`; plant, the reader reset after every hop, `8.4e-3`); G-MIX (`3.9e-16`; plant `1.5e-2`); G-REPLAY-K1
(`3f24e6948982e840` bit for bit; plant `-2.15e-3`); G-MODE (`1.4e-16`; plant `0.204`); G-RANGE (least `F` `0.255979`, at
C1H's `k1 = -pi/8` member; plant `pi/20`, pre-checked here, `0.152`); G-ZERO (`3.1e-14` against `7.29e-11`; plant `pi/120`,
`8.8e-2`).

## Proposed campaign 118 line (for the research lead)

> HOP-READ-1 (2026-12-15, `conformance/unify/HOP_READ1_STAKE.md` frozen 44a2e349, `HOP_READ1_RESULTS.md`; KEPT-READ-1's
> fork, `kr1ref` with the hop schedule): on the beat with the reader turned at every hop (`pi/60`, a hop then the turn) and
> kept across the beat, the plane following the forward piece, the walk takes more from the third pair's `k1 = -pi/4` member,
> the member moving with the read on the beat: MINUS, `Delta = +1.12e-3` a beat against `2.9e-12` (forecast MINUS, met). The
> same side with the plane held for the frame (`+4.47e-5`), with shares by hop size (`+8.31e-4`) and once a frame
> (KEPT-READ-1, `+1.59e-4`); the first pair's control holds. Branch `unify/weak-read`.
