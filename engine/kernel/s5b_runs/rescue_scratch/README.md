# A scratch read of two rescues of the law between coarse elements (2026-12-22)

Scratch: no stake, no gate, no pin. The referee as committed does not hold the patch, and no kernel text was
written. It was read after `S5B_RESULTS.md`, on the research lead's question whether a rescue is due on the
interactions.

## The finding

**Both forms remove the failure S5b read: no halt in 512 frames (10.24 ps) at two frame positions, and no two
oxygens closer than 2.391 Å.** Under S5a's law the framed run halts in frame 59 at `horizon5`'s position and in
frame 56 at the second, where the staked ratio crosses 1.0 at frame 28.

**They differ in price.** Form A skips 4.2 % and 4.9 % of pair passes; form B skips 26.5 % and 38.1 %, where
S5a's law skips 26.3 % and 30.5 %.

**Both warm the framed water.** Over frames 17 to 512 the 144 molecules, with the coarse ones' banked velocities
put back, read 309.01 K and 318.32 K under A and 358.09 K and 325.76 K under B, against 295.06 K unframed. The
ledger closes under both (`|E − W − E0|` at most 72.71 kJ/mol; the unframed run's own is 41.01). The cause is
read in the second read below: it is the hand-over's place in the step, and moving it removes the heat.

## The two forms

One rule is under both: **a pair is skipped only while its two molecules move as one object.** S5a's law skips
the pairs of two coarse elements and moves each element on its own velocity.

- **A, the elements interact.** A pair of two coarse molecules is skipped only when both are in one element:
  the force pass's `now` and `was` gain `grp_i == grp_j`. Every element still moves on its own velocity, kicked
  by the sum of its members' forces, which now hold the other elements' share.
- **B, the coarse set is one object.** S5a's skip is unchanged. A coarse site's kick is the coarse set's,
  `dv = ((ΣF over the coarse sites)·(ACCEL/M_coarse))·dt`, and its drift is the coarse set's velocity,
  `V = (Σ m·v)/M_coarse` over the coarse sites after the kick. A coarse molecule is not SHAKEn and the drift does
  not rewrite its velocity, so every element keeps its own velocity for the hand-over.

## The reads

`read_512.log`. Two frames, each `m_set_frame(cx·side, cy·side, cz, 0.25·side)`: `horizon5`'s `(0.5, 0.5)` and
`(0.25, 0.75)`; a pair of numbers below is in that order. The ratio is `horizon5`'s, over the molecules wholly
inside the frame at the start (18 and 20). The last column is the unframed law with one coordinate moved by
`1e-10` Å, the floor chaos sets for the measure. With `rescue = 0` the patched referee reprints `horizon5`'s pins
(0.479750 at 16 frames, the largest 0.892765 at frame 40, the halt in frame 59).

| reading | S5a's law | A | B | floor |
|---|---|---|---|---|
| halt | frame 59; frame 56 | none; none | none; none | none |
| ratio at 16 frames | 0.4797; 0.4688 | 0.4477; 0.5054 | 0.4998; 0.4463 | 0.0000 |
| ratio at 32 | 0.7649; 1.6278 | 0.6694; 0.6962 | 0.7119; 0.6116 | 0.0000 |
| ratio at 64 | no frame | 0.8207; 0.9551 | 0.9300; 0.8573 | 0.0000 |
| ratio at 128 | no frame | 0.7549; 0.8539 | 0.8777; 0.9503 | 0.2304; 0.3651 |
| ratio at 512 | no frame | 1.0924; 1.0067 | 0.9873; 0.9597 | 1.0397; 0.9628 |
| first frame with ratio at or above 1.0 | none in 58; 28 | 388; 496 | 334; 138 | 487; 416 |
| the same with each run's mean displacement taken out | none in 58; 27 | 76; 39 | 60; 46 | 279; 187 |
| smallest O-O of any two molecules (Å) | 0.197; 0.557 | 2.433; 2.443 | 2.396; 2.391 | 2.437 |
| largest energy of a pair a hand-over opens (kJ/mol) | 2,515.871; 3.029e6 | 19.559; 28.358 | 38.412; 26.285 | no hand-over |
| pair passes skipped | 26.3 %; 30.5 % | 4.2 %; 4.9 % | 26.5 %; 38.1 % | no frame |
| all molecules, banked velocities put back, frames 17 to 512 (K) | not finite to 512 | 309.01; 318.32 | 358.09; 325.76 | 295.06 |
| molecules wholly inside the box, frames 17 to 512 (K) | 414.66 to frame 58; 1,165.49 to frame 55 | 296.81; 326.19 | 353.04; 312.98 | 299.38; 290.01 |
| largest `\|E − W − E0\|` (kJ/mol) | 1,504; 1.05e21 | 72.71; 51.82 | 59.11; 48.44 | 41.01 |
| largest change of `p_x` or `p_y` (amu Å/ps) | 7.4e-9; 3.2 | 1.9e-8; 1.4e-8 | 9.6e-9; 1.4e-8 | 2.3e-8 |

**The staked ratio's denominator carries the slab's own motion.** The unframed slab's oxygens move together by
0.3067 Å in z after 16 frames, 1.2392 Å after 64 and 2.3987 Å after 128, and `uu` holds that. With each run's mean
displacement taken out the ratio crosses 1.0 at frames 76 and 39 under A and 60 and 46 under B.

**At 16 frames every law reads 0.45 to 0.51.** The distance from the unframed run at 16 frames is 0.69 to 0.77 Å
under all three laws at `horizon5`'s position: it is the frame's own, not the law's between elements.

## The cause of the warming, and its cure (second read, the same day)

`warm_512.log`. **The heat enters on the steps that refine, and it is the hand-over's place in the step.** S5a's
step hands over before the kick, and that kick uses the forces of the last pass, in which the pairs that are
about to open were skipped. So a refined composite's molecules move one step on their own velocities without the
forces of the pairs that open, and those pairs open at a different energy from the one they closed with.

The read is the true energy after every step: every pair's energy and the walls at the present positions, plus
the kinetic energy with the banked velocities put back. Its change is summed by the kind of step. Two cells are
the two frame positions.

| law | hand-over | true energy's change at 512 frames (kJ/mol) | of it on steps that refine | fine molecules, frames 17 to 512 (K) |
|---|---|---|---|---|
| unframed | none | −10.573 | no such step | 294.39 |
| A | before the kick (S5a's order) | +198.235; +316.442 | +226.014; +307.968 | 303.54; 322.59 |
| A | S5a's order, no hand-over after frame 16 | +28.544; −12.184 | +41.872; 0.000 | 299.08; 289.96 |
| A | between the drift and the force pass | −2.894; −0.145 | −6.526; −7.718 | 295.80; 290.58 |
| B | before the kick (S5a's order) | +711.671; +230.825 | +709.902; +255.517 | 365.60; 312.44 |
| B | S5a's order, no hand-over after frame 16 | +33.940; +31.474 | +27.032; +39.721 | 311.23; 290.49 |
| B | between the drift and the force pass | −11.843; −7.720 | +19.167; +19.138 | 291.25; 278.91 |

**The cure is one move.** With the hand-over between the drift and the force pass, the pass that follows sees
the new flags, an opening pair is evaluated where it closed, and the next kick holds its force. The true energy
then holds as the unframed run's does.

`read_512_reorder.log` is the first read's measure with the hand-over moved (`REORDER=1`), 512 frames at the two
positions: no halt under A or B; no two oxygens closer than 2.402 Å; the largest energy of an opening pair
12.924 kJ/mol; pair passes skipped 5.2 % and 4.4 % under A, 23.9 % and 38.7 % under B; the staked ratio first at
or above 1.0 at frames 388 and 56 under A and 401 and 63 under B (80 and 36, 75 and 35 with each run's mean
displacement taken out).

**What stays unread.** With the true energy held, the fine molecules read 295.80 and 290.58 K under A and 291.25
and 278.91 K under B against 294.39 K, and the banked velocities read above them (317.57 and 302.09 K; 301.93 and
308.49 K). The bank is a frozen sample of about 500 degrees of freedom, whose own spread is about 39 kJ/mol; no
read here separates that from a selection at the hand-over.

## Not read

A third position, a larger scene, or a moving frame. A form in which near elements
interact and far ones are one object, which is the two forms at two levels: the scene is 18.631 Å across and the
frame's box 9.3 Å, so it has no far. The kernel: no WebAssembly text holds either form, and either moves
`framed5`'s pins, so either is a new stake.

## Replay

From the repository root, on a clean tree:

```
git apply engine/kernel/s5b_runs/rescue_scratch/rescue_scratch.patch
cd engine && cargo run --release -p holon-kernel-ref --example rescue_scratch -- 512
REORDER=1 cargo run --release -p holon-kernel-ref --example rescue_scratch -- 512
cargo run --release -p holon-kernel-ref --example warm_scratch -- 512
git checkout -- crates/holon-kernel-ref/src/water5.rs
rm crates/holon-kernel-ref/examples/rescue_scratch.rs crates/holon-kernel-ref/examples/warm_scratch.rs
```

The patch adds to `Mirror` the fields `rescue` (0 S5a's law, 1 form A, 2 form B), `reorder` (the hand-over
between the drift and the force pass) and `hold` (no hand-over), five scratch accessors, and the two examples.
`read_512.log` was written before `reorder` existed; the first command reprints it. No pin writer is run with the
patch applied.
