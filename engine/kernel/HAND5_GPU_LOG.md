# HAND-5 light lines on the graphics card: the log

Branch `hand1/h5-light-gpu`, worktree `.claude/wt-h5gpu`. Stake `conformance/unify/HAND5_STAKE.md` (frozen) with
`HAND5_AMEND1.md`; kernel `kernel_h5.wasm` `3cb5be4c...`. Tasks as the lead's brief of 2026-12-13: (1) the cost law at
amendment 1's tolerances; (2) the device point; (3) the batched driver and its twin gate; (4) the light-side gates and
plants; (5) the staked light read at `lam = 1`; (6) report. A successor continues from this file.

## Brought from `hand1/kernel-lane`

`engine/kernel/gpu/`: `translate.mjs`, `l2rt.cuh`, `gate_hand1_gpu.mjs`, `hand1_gpu.cu`, `hand1_native.cuh`,
`build_hand1.sh`, `cuda_math_api.txt`, `NATIVE.md` (copied from the branch, unchanged; the HAND-5 files fork them).

## Files of this line

- `engine/kernel/cost_hand5_amend1.sh`: task 1's cost-only lines through the scheduler.
- `engine/kernel/SPEC_HAND5_GPU.md`: the device point's contract (committed alone).
- `engine/kernel/gpu/translate_h5.mjs`: `translate.mjs` with HAND-5's roots; `h5rt.cuh`: the map (pages 499, 500);
  `hand5_native.cuh`: item format and instance start; `hand5_gpu.cu`: the point runner; `h5host.cpp` and
  `h5host_check.mjs`: the same translation on the host (memory survey, cross-check); `h5items.mjs`: item files and
  the pins as items; `gate_hand5_gpu.mjs`: the device gate; `build_hand5.sh`: the build (`RULES=1` also builds the
  batched driver's server); `gpu_job.sh`: one device job under the lock, at 75 C, held awake.
- `engine/kernel/SPEC_HAND5_DRIVE_AMEND3.md`: the batched driver (committed alone before its code);
  `hand5_gdrive.mjs` (host), `gpu/hand5_rules.cu`, `gpu/hand5_rules.cuh` (device); `gate_hand5_gdrive.sh`: gate G-DWg.

## Steps

### 1. The cost law at amendment 1's tolerances (CPU, cost-only) -- `df6e483a`

`conformance/unify/hand5_runs/COST_AMEND1.txt`. At one r = tol / q^2 both ends of the window cost the same: scalar at
T(q) 1.509e9 and 1.510e9 rule points, at T2(q) 0.370e9 and 0.369e9. Exterior exponent 0.64 over the last decade.
Caps: scalar T 6.04e9, T2 1.48e9; link T 7.28e9, T2 1.78e9. I0 at 2.5e-11 not measured: a device cost-only I0 line
is owed before the read (sets its cap).

### 2. The device point -- contract `4f4c69d1`, code and gate in the next commit

- `translate_h5.mjs` on `kernel_h5.wasm` (3cb5be4c...): 71 functions, every instruction translate.mjs's. One block form
  added (a multi-value `if (type N) (result f64 f64)`).
- The host build (`h5host`, g++ -O2 -ffp-contract=off) on every pin and plant: 0 differ; it found the one access
  outside pages 499 and 500: `$h1_fill_sc` loads addresses 0 .. 23 (an `i32.and` that reads both operands with
  base 0; l2rt.cuh's low window answers the same case); h5rt.cuh reads +0 below 0x100 and traps on a store there.
  The survey: page 499 touched below 0x5790, page 500 below 0x2f90; windows 0x5800 and 0x3000 (34,816 bytes an
  instance, the kernel's stack frame; 0 spills).
- `gate_hand5_gpu.mjs` on the card (`conformance/unify/hand5_runs/GATE_HAND5_GPU.txt`): regime i to v PASS (0 API
  names, 0 fma, 1,610 f64 ops all .rn, 0 spill bytes, digest equal); 16,384 points on 2,048 instances and on 16,384
  fresh ones, 72 special, 14 refusals in order with the count, 64 box rules: 0 differ; P-W2, P-W3, P-W5, P-W8, P-W10
  caught on the device (54, 54, 72, 18, 72 of 72 moved), REV equal. GATE HAND5-GPU PASS.
- Rate (262,144 uniform points, lam = 1, q = 0.035): scalar 1.93 / 2.02 / 2.09 million points a second on 16,384 /
  32,768 / 65,536 instances; link A_1 0.87 / 0.99 / 1.04 million.
- `gpu_job.sh`: waits for 75 C outside the lock, takes the lock, looks again. The first version waited inside the lock
  (40 minutes holding it at 77-78 C); replaced before any device work ran.

### 3. The batched driver -- amendment 3 `07a77291`, amendment 4 `415bc0f3`, code `0cd0528a`

- `hand5_gdrive.mjs` (host: the CPU driver's geometry, tasks, tolerances and final sums copied; each task's tree grown
  breadth first; accepted sums replayed in the CPU driver's depth-first order) and `gpu/hand5_rules.cu(h)` (device:
  each rule in two passes; the integrand calls variant-major, so a warp shares one q).
- G-DWg (`gate_hand5_gdrive.sh`; records `hand5_runs/G_DWg_gate_run1.txt`, `_run2.txt`): cases (i) to (iv) at
  lam = 0.3 match the CPU driver (4 threads) in every bit pattern and count, on the inline-0 and the inline-400
  builds. Device times: (i) 10.6 s, (ii) 8.6 s, (iii) 87.8 s (inline 0, interleaved variants), 67.1 s (variant-major),
  45.3 s (inline 400); CPU 4 threads: 88 s, 58 s, 335 s.
- P-DWg NOT CAUGHT twice: run 1 on task 0's split root; run 2 (amendment 4, first accepted box) on task 2's root,
  a move of 8.7e-19 in the imaginary part that rounds away in the line. A one-box last-bit fault is below the line's
  resolution. Proposed to the lead: amendment 5 with P-DWg every box's eight-sum reversed (`--plant-order-all`) and
  P-DWr every rule's 64-point sum reversed on the device (`--plant-rule-order`, plantOrder 2 in H5Geo). The code for
  both is written, uncommitted, in this worktree (hand5_gdrive.mjs, gpu/hand5_rules.cuh); the rebuilt device code is
  regime-green with 0 spills. The ruling is pending. No line of the batched driver is taken until G-DWg is green.
- Device build default: inline 400 (`build_hand5.sh`); its pins gate `hand5_runs/GATE_HAND5_GPU_i400.txt`: PASS,
  2.39 to 2.55M scalar and 1.31 to 1.37M link points a second.

### 4. Light-side gates -- tooling `51feb896`, nothing run on the card yet

- `light_lines.mjs` writes the line sets (i0, gates, read, gw6, pw7) with caps and timeouts; `run_lines.sh` runs a
  set on the card, one checkpoint a line, filling I0 bits from the results file.
- `holon-unify/examples/hand5_light_read.rs`: the reader. Checked on synthetic lines only (D0 0.05 recovered).
- Pointwise gates replayed (`hand5_runs/CHECKS_MATRIX_replay.txt`): identical to `CHECKS_MATRIX.txt`, plus the newer
  G-W6 integrand line (1.51e-14; P-W10 822.9).
- Order to run, once G-DWg is green: `node light_lines.mjs i0 > i0.tsv; run_lines.sh i0.tsv RES` (the I0s), then
  `gates`, `read`, `gw6`, `pw7` into the same RES, then `hand5_light_read RES --gates-only`, then without it.
- Design choices to name in GATES_LIGHT.txt: G-W4's Z_B at q = 0.05 from one transverse line per axis at the
  longitudinal lines' tolerance; G-W4's left side divided by N_f q^2 as the stake writes it; P-W3 on A_1 along axis 0
  at T2(q) with its own I0 (plants 0x02); P-W10 one scalar line (axis 0, q 0.035, T) in place of its gw6 twin.

### 3b. Amendment 5 and the slice form (amendment 5 `78325395`, alone; code in the next commit)

- `--box-digest` in `hand5_drive.mjs` (an option; the line without it is the certified text's) and in
  `hand5_gdrive.mjs`; plants `--plant-order-all` (host) and `--plant-rule-order` (device, plantOrder 2).
- `gate_hand5_gdrive.sh` rewritten for amendment 5 (`--cpu-only` takes the CPU lines and the digest check). CPU lines
  with the digest taken: cases (i), (ii), (iii) (`build/gdwg/cpu_di*.txt`, 2 threads); (iv) withdrawn at the disk
  stop. Device part and the two plants wait for the card.
- `hand5_gdrive.mjs --slice s --checkpoint f`: each slice takes the GPU lock at 75 C for at most s device seconds and
  releases it; each finished task is appended to f, and a rerun of the same line skips those tasks (exact: each task is
  computed alone). `run_lines.sh` with `SLICE=25` runs a set this way. `light_lines.mjs read` lists the 36 scalar
  lines first.
- `gpu/h5rules_host.cpp`: the batched driver's server on the host (the same rule code and translated kernel), to check
  the host side and the slices without the card; built in `gpu/build_h5host`; not yet run.

### 2b. The register layout (contract `c53c2efc`, alone)

- `gpu/hand5_reg.cuh`, first form: h5_eval_impl's own code (masses' combination, D, E and its vertices, the 4 by 4
  products as h5_ede and h5_mul4, h5_filled, h5_trlast, the result) in registers; the parts and the masses still the
  translated routines. Selected by `-DH5_LAYOUT_REG` in `hand5_native.cuh`. Not yet built or checked (the host build
  was withdrawn at the disk stop). Next: host build, `h5host_check.mjs` on it (every pin and plant), then the parts.

### Host steps after the disk came back (2026-12-13 evening)

- G-W6 part (a) GREEN, P-W10 caught (`hand5_runs/GW6_PART_A.txt`, `1e7a941f`).
- G-DWg's CPU part PASS: the CPU driver's lines with the digest equal its certified lines on all four cases; digests
  recorded (`hand5_runs/G_DWg_cpu_part.txt`, `d337e6e4`).
- Register layout, first form: host check PASS on every pin and plant (`REG_LAYOUT_HOST_1.txt`, `600a7e53`); device
  build `H5_LAYOUT=reg RULES=1 gpu/build_hand5.sh gpu/build_h5reg`, regime green with 0 spills after the matrix steps
  went out of line (`33a1b966`). Its device certificate and rate wait for the card.
- Batched driver on the host server: case (ii) equal to the CPU driver in every field and the digest; slices and
  checkpoint resume tested, equal again; the lock holder fixed (`GDRIVE_HOST_SERVER.txt`, `618501d2` and next).
- Owed on the host: G-W6 part (b)'s absolute-mass option (W, A) in the batched driver; the parts in the layout.
- Owed on the card, in the lead's order: G-DWg's device part with the digest and plants P-DWg, P-DWr; the layout's
  device certificate and rate; the I0 cost line; the light-side integral gates and G-W6 part (b); the read.

### Device steps between the electron's slices (2026-12-13 night)

- Layout first form certified on the device (`GATE_HAND5_GPU_reg1.txt`): 3.25 to 3.95M scalar, 1.69 to 1.86M link.
- G-DWg PASS under amendment 5 on both servers; P-DWg and P-DWr caught (`G_DWg_gate_amend5.txt`).
- I0 cost law (`COST_I0.txt`): exponent 0.5; an I0 at 2.5e-11 is about 2.4e10 points, 10,000 card-s.
- G-W9's line: 7.8e-17 against 1e-12 (`light_gates.tsv`). P-W8 held for the lead (1e-13 with a nonzero integrand
  is about 3.6e11 points; proposed at 1e-6 by amendment).
- Running: `SLICE=25 run_lines.sh build/gates_queue.tsv conformance/unify/hand5_runs/light_gates.tsv --rules
  gpu/build_h5reg/hand5_rules`: PW3_I0, the six PW3 lines, I0_f1..f3 (p0), the twelve GW4 lines. Resumable: rerun the
  same command; each line resumes from `light_gates.tsv.ckpt/<id>`.
- Then: gw6b (needs I0_f2_p16 and I0_f3_p16 from the i0 set), then the reader with --gates-only once the read is in.

### The second form (2026-12-13 night)

- `gpu/hand5_reg2.cuh`: the parts and masses by hand; host check PASS (`REG_LAYOUT_HOST_2.txt`); device certificate
  PASS with 7.4 to 8.7M scalar and 3.7 to 5.1M link points a second (`GATE_HAND5_GPU_reg2.txt`); G-DWg PASS on its
  server (`G_DWg_gate_amend5.txt`). Build: `H5_LAYOUT=reg2 RULES=1 gpu/build_hand5.sh gpu/build_h5reg2`.
- The gate queue moved to the second form's server mid-way through PW3_I0 (330 tasks were checkpointed on the first
  form; a task's bits are the same on every certified server). The checkpoint's key now leaves out the server, the
  slice length and the limits; restart: `SLICE=25 run_lines.sh build/gates_queue.tsv
  conformance/unify/hand5_runs/light_gates.tsv --rules gpu/build_h5reg2/hand5_rules`.

### Stops

- 2026-12-13: /home at 34 GB free (the brief's 35 GB line); nothing of this line running. The lead then set the line at
  31 GB.
- 2026-12-13, 16:00: /home at 29.5 to 30 GB free (under 31 GB); two waiting jobs withdrawn; nothing running.
- A breach found late: the inline-5000 nvcc build (14:41) was killed at its 3.5 GB cap (2 GB declared).
