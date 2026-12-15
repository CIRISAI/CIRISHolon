# KEPT-READ-1 results: with one reader kept across the beat, the walk takes more from the third pair's `k1 = -pi/4` member

Stake `KEPT_READ1_STAKE.md` (frozen f520bbae), amendment 1 (b3a90279). Instrument: the fork `kept_read1/kernel/fork.wasm`
(sha256 `3b92a917...`; lane R's certified `6e83934a...` rebuilt from 53116cda, NU-DOSE-1's `e0_blockm.wat`, and
`e1_kept.wat`), host `kept_read1/kr1.mjs` (`e951003c...`), referee `kr1ref` (branch `kernel/kept-read1` at 5e354caa,
binary `71c47ae7...`). Logs `kept_read1/logs/`. Every gate and each read one scheduler job.

## The branch: MINUS (forecast PLUS: not met)

Regime: the beat (three frames, the axes turned), `L = 16`, plane across the middle axis at light's speed, read once a
frame, one reader kept across each beat and traced at its end, `theta = pi/12` a frame (`lambda = 0.1339746`), 171 beats,
`G` the slope of `-ln F` over beats 22 to 171 (a rate per beat).

| line | `G(k1 > 0)` | `G(k1 < 0)` | `Delta = G(-) - G(+)` | bar `2 z_G` | `F_min` | class |
|---|---|---|---|---|---|---|
| **M3K**, third pair, beat, kept reader | `4.676358e-3` | `4.835818e-3` | `+1.594597e-4` (`3f24e6948982e840`) | `7.8799e-13` | `0.418780` | **MINUS** |
| C1K, first pair, beat, kept reader | `1.571763e-5` | `1.584971e-3` | `+1.569254e-3` | `5.9311e-13` | `0.556380` | holds |
| beside (i), third pair, beat, fresh reader each frame | `4.542156e-3` | `4.451821e-3` | `-9.033519e-5` | `7.3759e-13` | `0.447394` | PLUS |
| beside (ii), third pair, frame 0 repeated, kept reader | `2.499551e-3` | `3.147675e-3` | `+6.481245e-4` | `6.0560e-13` | `0.544907` | MINUS |

**M3K fired MINUS.** With three stacked frames and one reader kept across the beat, the walk takes more from the
`k1 = -pi/4` member than from the `k1 = +pi/4` member, by `1.59e-4` a beat against a bar of `7.9e-13`. **By the direction
each moves on the beat** (`k1 = +pi/4` at `-0.119136`, `k1 = -pi/4` at `+0.119136` along the read), the member moving with
the read is taken more. The two reads are byte-equal.

**The two changes, separated (beside, deciding nothing).** The stacked frames alone, with a fresh reader each frame, keep
the dose run's side: the `k1 = +pi/4` member taken more (`-9.03e-5`, PLUS). The kept reader alone, on one frame repeated,
turns it: the `k1 = -pi/4` member taken more (`+6.48e-4`, MINUS). Together, MINUS. The change of side comes with the kept
reader.

**C1K holds**: the first pair's `k1 = -pi/8` member, the lightest on the frame, taken more, `+1.57e-3`.

**The CPT distance** (beside (iv)): `max |B(-k1) - (B0 B1 B2)^T (+k1)| = 1.7e-15`: on the beat the `k1 -> -k1` partner is the
walk's CPT image of the member to rounding.

## Amendment 2: G-PLACE read again, and the read replayed

**The fault.** G-PLACE as first run was circular on both sides: its green side checked the host's place formula against
itself, and its plant (every place shifted one cell) was convicted only through the rounding of the phases, since a common
shift of every place leaves `F` unchanged in exact arithmetic (HOP-READ-1's review, item 2). Amendment 2
(`KEPT_READ1_AMEND2.md`, committed alone at 0b3544df, reviewed `kept_read1/REVIEW_A2.md`, frozen 13a0efd0 and bcfa8a4e)
makes G-PLACE read the place actually passed to `sxr_turn`.

**The amended gate.** On G-SERIES's carrier (6 beats, kept reader), the 36 places passed to `sxr_turn` (18 frames, two signs)
are `0 2 4 0 2 4 6 8 10 ...` = `2b mod 32` at every call, with G-SERIES bit-equal: GREEN. The plant, the same series with
every place shifted one cell, passed `2 4 6 ...`: convicted by the place read itself.

**The replay (G-REPLAY-K).** On the new host (sha256 `a3b27f4d...`, from `e951003c...`; fork `3b92a917...`; referee binary
`37e78f3f...`, `kr1ref` at 4c08d0fe with the hop schedule added), every gate stage reran green with its plant convicted, and
the read ran twice: the two new reads equal each other and the recorded `logs/read_1.txt` byte for byte, M3K
`3f24e6948982e840` among them, with C1K, both beside lines and the CPT distance; the series log equals the recorded one apart
from its G-PLACE lines. Logs `kept_read1/logs_a2/`, `kept_read1/run_a2.out`.

HOP-READ-1's G-REPLAY-K1 (`hop_read1/logs/replayk1.txt`, on its own host) also replays M3K's `Delta` bit for bit,
`3f24e6948982e840`.

**The read stands as recorded, read under amendments 1 and 2: MINUS**, `Delta = +1.594597168e-4` a beat.

## The placement read here, and the per-hop placement as the next line

The frozen read turns the reader once a frame, before the frame (`pi/12` a frame): this note reports that placement. The
fork places a turn after each of the frame's five hops (`pi/60` each) with no new kernel code: `sxr_subs` takes any list of
sub-steps, so `sxr_blockm` on a one-hop list gives that hop's `B_m` (the same `beat_from_n` on one sub-step), the host
stores the fifteen hop blocks as it stores the three frame blocks now, and `sxr_turn` takes any `c`, `s` and place. What the
stake must fix, and the fork does not: the plane's place within a frame (held for the frame's five hops, or advanced with
the hops' sizes along the middle axis, which are not whole cells), and the order of turn and hop at each hop; the referee
`kr1ref` gains the same hop schedule. G-BEAT's analogue (the five hop blocks' product equal to the frame block's within `40 eps`) and a
plant (the turns all placed at the frame's start) would carry the per-hop line.

## The gates (all green, each plant convicted; `logs/gates.out`)

NU-DOSE-1's G-FORK and G-REF rerun green; G-FORK (the first 366 bodies byte-equal, 5 new; plant: a byte of `sxr_read`);
G-TURN (32 drawn densities, `sxr_turn` and `sxr_mixb` bit-equal to the referee on every word; plants: the sign, the mixture's
weights); G-BEAT (`B^r_m` bit-equal to the certified `sxr_block`, 2 blocks x 3 frames x 32 modes; beat cosine
`-0.957106781186547`; plant `-1`); G-SERIES (6 beats bit-equal to the referee; plant frames 1 and 2 swapped); G-PLACE
(`2b mod 32`; plant shifted one cell); G-KEPT (`2.8e-17` against `1.42e-13`; plant, a reader reset every frame, `6.0e-3`);
G-MIX (`1.1e-16`; plant, the reader kept two beats, `1.5e-2`); G-FRESH (`5.6e-17`; plant `3.1e-3`); G-REPLAY-A8
(`-1.553700760e-6`, `beba11180d57c800`, bit for bit; plant `-4.865e-6`); G-MODE (`2.2e-16`; plant `0.204`); G-RANGE
(least `F` `0.418780`; plant `0.195`); G-ZERO (`1.4e-13` against `1.46e-11`; plant `0.55`).

## Proposed campaign 118 line (for the research lead)

> KEPT-READ-1 (2026-12-15, `conformance/unify/KEPT_READ1_STAKE.md` frozen f520bbae, amendment 1, `KEPT_READ1_RESULTS.md`;
> fork with `sxr_turn` and `sxr_mixb`, bit for bit with `kr1ref` on branch `kernel/kept-read1`): on the beat with one
> reader kept across it, at a third of the turn a frame (`lambda = 0.1339746`), the walk takes more from the third pair's
> `k1 = -pi/4` member, the member moving with the read on the beat: MINUS, `Delta = +1.59e-4` a beat against `7.9e-13`
> (forecast PLUS, not met). Beside: the beat with a fresh reader each frame keeps the dose run's side (`-9.03e-5`), one
> frame repeated with the kept reader turns it (`+6.48e-4`); the first pair's control holds. Branch `unify/weak-read`.
