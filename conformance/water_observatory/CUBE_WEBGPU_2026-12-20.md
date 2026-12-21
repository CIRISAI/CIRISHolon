# The water cube on WebGPU: what was measured, 2026-12-20

The research lead asked for the 1 km water cube (`docs/water-cube/`) to run on WebGPU. Its 64³ fluid, raymarcher,
Rule 18 probe and molecule view now run on WebGPU behind `?gpu=1` (`docs/holon-draw/fluid3d-webgpu.js` and its
parts; the contract for a replacement step is in `docs/holon-draw/README.md`). With no flag and with `?gpu=0` the
page is today's WebGL2 page, pixel for pixel at a fixed moment. The thermodynamics stay on the CPU in
`holon_render.wasm`. The fluid is an engineering artifact with no certified bits, so the two backends are compared
by statistics. Measured on an Apple M4 in headless Google Chrome 159; the check is
`node docs/holon-draw/checks/fluid3d_parity.mjs [--plant] [--stats]`.

## The two backends against each other

- After `reset()` every stored number of the four fields is equal (BAR 1).
- After one step, in ten scenarios that take every branch of the passes, five are equal bit for bit and the others
  differ in 3 to 110 of 3,145,728 numbers, by at most 1.5 f16 ulps (BAR 2). The plant, 23 pressure sweeps in place of
  24, fails the bar.
- Later the two drift apart by as much as WebGL drifts from itself after one f16 ulp of water at one voxel. Mean and
  largest difference as a share of each field's range, backends | that control, after a slosh:

| step | speed | water | temperature | vapour |
|---|---|---|---|---|
| 50 | 0.07 / 11 | 0.07 / 27 | | |
| 200 | 1.7 / 86 \| 1.6 / 74 | 0.84 / 63 \| 0.81 / 62 | 0.03 / 3.8 \| 0.03 / 3.8 | 0.07 / 23 \| 0.06 / 23 |
| 1,000 | 8.1 / 113 \| 8.0 / 103 | 5.2 / 85 \| 5.2 / 79 | 0.30 / 9.4 \| 0.29 / 9.4 | 1.2 / 47 \| 1.2 / 46 |

## The water is not conserved, on either backend

Water plus ice falls 32.4 % in 1,000 steps: from 131,231 to 88,766 on WebGL and 88,703 on WebGPU, the two within
0.09 % of each other. With the liquid-level rule switched off it falls 30.4 %; with 32-bit storage in place of
16-bit it falls 12.7 %, so the 16-bit storage causes most of the loss. The fluid's comments and the README called it
mass-conserving; both now say what it is.

## Speed

Median time per step with readback excluded, three runs of 400 steps: WebGL 1.49 to 1.50 ms, WebGPU 1.33 to
1.34 ms. WebGPU's timestamp queries read 1.31 ms.

## Open

- The committed `docs/workbench/holon_render.wasm` lacks `holon_km_dense_fluid`, so the page throws on a bare checkout
  on both paths, `main` included. The deploy rebuilds that file from source (`pages.yml`), so the live page works.
- The research lead has chosen to drive the cube's water with the walk itself; its stake is WATER-WALK-1. The
  Navier-Stokes step is the part a walk-driven step replaces (`docs/holon-draw/fluid3d-step-webgpu.js`).
