# S1 results: cells in three axes

Stake: `engine/SCAFFOLD.md` §11 and `SPEC_S1.md`, committed before any S1 code (`cb6e1f25`). The fragments were written against the contract by five authors who did not assemble them; they joined and validated on the first assembly, and the gates were green on the first run against the referee's pins.

## The finding

The bottom rung runs in three axes on the hand-written kernel, bit for bit with the Rust referee. The frame is the walk LORENTZ1 measured. Its coarse law is one derived number, the mean squared speed `V = 0.157947420952808` cells² per frame², the same on all three axes; the fine packet's second moments at frame 13 sit 0.5 %, 1.1 % and 2.3 % above it. The float cells are exact: every one of them, times `2^28`, equals the integer walk at frame 7, and the WebGPU shader returns the same 131 072 integers as the kernel.

## Gates

| gate | result |
|---|---|
| J1 bits (13 frames: cells, norm, three second moments, reach, marks) | PASS |
| J2 conservation (norm within `1e-10` of 1; it is exactly 1.0 every frame; reach `2t`) | PASS |
| J3 the derived table (`V` equal on three axes and across orders 32 and 64 to `1e-9`; the kernel's bits are the pin `0x3fc4379effbd6bf3`) | PASS |
| J4 fine meets coarse (fine over coarse at frame 13: `1.0052, 1.0109, 1.0227`) | PASS |
| J5 acuity (zoom out at frame 5, back in at frame 9: same cells as the straight run, two ledger rows, one mark and empty cells while coarse) | PASS |
| J6 one holon (one tagged mark, last, every frame) | PASS |
| J7 regime (no imports, memory `480 480`, S0's gates 9 of 9 on the joined kernel) | PASS |
| Y1 exact (integer norm `2^(8t)`, 7 frames) | PASS |
| Y2 the tie (131 072 values) | PASS |
| Y3 device (WebGPU, NVIDIA, Vulkan: 131 072 integers equal) | PASS |
| J8 cost | the kernel is 9 707 bytes with both tiers (S0 alone: 5 188); a fine frame takes 12 ms in Node, marks or no marks |

Plants: 11 of 11 caught (`node plants3.mjs`), each turning its named gate red and nothing outside its list.

**Branch (a).** The tier stands, and LORENTZ2 is staked on it.

## Amendments, after the run

- S0's `gate.mjs` K6 asked for 4 memory pages; `SPEC_S1.md` fixes the memory at 480, and K6 now asks for that. With it S0's gates are 9 of 9 on the joined kernel.
- The plant "coarse `m2` without the factor 4" also turns J3 red, because J3 reads the kernel's table through its coarse second moment. The stake listed J4 and J5 for it; the runner allows J3 as well.

## What J8 says to do next

12 ms a frame is the cost of sweeping all 262 144 sites five times and copying the lattice back each time, whatever the packet's size. Two cuts are owed before this tier is used at a frame rate, each a bit-identical change the pins already gate: swap the two buffers in place of the copy, and sweep only the box the packet has reached (`2t` half-cells from the centre).

## The first cut, made (bit-identical)

The sub-steps, the totals and the fine marks pass now visit only the box the packet can have reached (`2t` half-cells from the centre, `2t + 2` inside a frame), in the same site order. Same pins, no pin rewritten: gates 9 of 9, S0's 9 of 9, plants 11 of 11. A fine frame averaged over the 13-frame run falls from 12 ms to 2.1 ms; the kernel is 10 494 bytes. The buffer swap is still owed.
