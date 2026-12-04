# KBENCH-1: the kernel against the Rust ladder, side by side, tier by tier (stake)

Frozen 2026-12-04, before the harness and before any timing is taken.

## Rule

For each tier of the ladder, in order from scene 1 upward, the same scene is produced by the two
engines and compared. Work on better resolution for a tier (finer mesh levels, more marks, more
detail) does not start until the kernel has cleared the bar below on that tier.

## The two engines

- **Rust:** `holon_draw_ladder.wasm` as the page ships it (`docs/ladder/`), driven through its
  own exports.
- **Kernel:** `engine/kernel/kernel.wasm`, the tier's `<p>_draw_build` export, read through the
  draw buffer of `DRAW_ABI.md`.

Both run in one headless Chrome, in one page load each, on the same machine, one after the
other and then in the reverse order.

## What is measured, per tier and per window

Windows: 1280x800 at pixel ratio 1, 2560x1600 at 2, 390x844 at 3.

| | quantity | how |
|---|---|---|
| M1 | bytes fetched | the wasm and its glue script, uncompressed and gzip -9 |
| M2 | time to first frame | navigation start to the first frame presented, median of 9 loads |
| M3 | scene build per frame | time inside the engine to produce the frame's marks, median of 600 frames after 60 warm-up frames |
| M4 | upload per frame | time for the page to hand the marks to the GPU, same frames |
| M5 | heap growth | bytes the wasm memory and the JS heap grow over the 600 frames |
| M6 | the picture | the two frames at the same clock, as pixels |

## Gates (nothing is read if one is red)

- **KG1 same scene.** The kernel's records equal the referee's byte for byte (the tier's own
  digest gate), and the referee's marks equal the Rust scene's marks for the same clock.
- **KG2 same picture.** M6: at most 0.1 % of pixels differ by more than 2 of 255 in any channel.
- **KG3 quiet machine.** The timing run is repeated once; M3 medians of the two runs agree to
  10 % for each engine. Otherwise the run is repeated on a quieter machine.

## Bar

The kernel clears a tier when, on all three windows:

- **B1** M3 (scene build per frame): the kernel's median is at most half the Rust engine's.
- **B2** M3 + M4 together: the kernel's is lower.
- **B3** M1 gzip: the kernel's is at most half.
- **B4** M2: the kernel's is lower.
- **B5** M5: the kernel's wasm memory does not grow.

The factor of two in B1 and B3 is this stake's working reading of "significantly"; it is not a
derived number.

## Branches (exactly one per tier)

- **Clears:** B1 to B5 hold on all three windows. The tier moves to the kernel behind
  `?kernel=1`, and resolution work on it may start.
- **Faster, not by two:** B2, B4, B5 hold and the kernel's M3 is lower but more than half. The
  tier stays on Rust, the M3 profile of the kernel is read, and the kernel is reworked.
- **Not faster:** otherwise. The tier stays on Rust and the result is reported with the profile.

## Plants

- A kernel build that emits one mark fewer: KG1 red.
- A kernel build with one colour byte changed: KG1 red.
- A harness that times an empty frame for one engine: KG2 red (the pictures differ).
