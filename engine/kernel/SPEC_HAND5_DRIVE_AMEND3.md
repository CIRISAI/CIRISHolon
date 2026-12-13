# The HAND-5 integral driver, amendment 3: the batched driver on the graphics card

2026-12-13. Committed alone, before the batched driver's code is committed and before it has computed any line.
Amends `SPEC_HAND5_DRIVE.md` section 1 (a second form of the driver) and section 2 (its twin gate), and nothing else.
The device point is `SPEC_HAND5_GPU.md`'s.

## What has been seen

The device point's gate (`conformance/unify/hand5_runs/GATE_HAND5_GPU.txt`). Gates G-DW and G-DWa of the CPU
driver. The cost-only lines of `HAND5_AMEND1` section 4's tolerances, `hand5_runs/COST_AMEND1.txt` (counts, no
value). No value of a four-band line at `lam = 1`.

## 1. The batched driver

`engine/kernel/hand5_gdrive.mjs` with `engine/kernel/gpu/hand5_rules.cu` (`hand5_rules.cuh`) computes the line of
`hand5_drive.mjs` with the same arguments, and prints the same line: every bit pattern, every count.

- **The geometry, the tasks, the tolerances, the final sums and the line** are `hand5_drive.mjs`'s text (its helpers,
  copied unchanged; its task decoding; its sums over tasks in task order; its `OK` and `CAPPED` lines).
- **A rule** (`ruleExt`, `ruleCube`, `ruleShell`, with `dAt` and the whole-box path) is evaluated on the device by
  `hand5_rules.cuh`, which is the driver's text line for line in CUDA: every `f64` operation the same in the same
  order, under the device contract's flags. It runs twice: pass 0 writes the rule's points; the integrand is called at
  every point and every `q` of the line by HAND-5's translated kernel (`SPEC_HAND5_GPU.md`); pass 1 forms the rule's
  sum in the driver's order. On the whole-box path the integrand is called at `h5_eval_box64`'s 64 points and the sum
  is `h5_eval_box64`'s own (`r = r + w f` from `+0.0` in `(i, j, l)` order, `w = ((((GW_i GW_j) GW_l) h0) h1) h2`),
  then the driver's combination `(R(q) + R(-q)) / 2 - R(0)`.
- **The adaptive stack** of each task is grown breadth first on the host: a box's eight children are sent to the device
  together; their sums are added in child order from `0.0`, and the accept-or-split test is the CPU driver's (the same
  error, share, limit, minimum and maximum depth). When a task's tree is complete its accepted boxes' sums are added in
  the CPU driver's depth-first order: the stack pops a box, an accepted box adds its sums, a split box pushes its
  children `0 .. 7`, so the last child is popped first. The tree, not the order of evaluation, sets every sum; every
  rule's value depends only on its box.
- **Counts.** `evals` 64 a root and 512 an expansion, `boxes` 1 and 8, `capped` the accepted boxes over their limit,
  `kcalls` the rules' own calls (1 or 3 a point, 64 or 192 a whole box): the CPU driver's.
- **Cap and limit.** A line whose claims pass `max_evals`, or whose time passes `--timeout`, is `CAPPED` and not read
  (its partial counts are not the CPU driver's and are not compared).
- **The card.** Each line is one device job: `gpu/gpu_job.sh` takes the GPU lock, waits for 75 C, holds the laptop
  awake; the driver polls the card every 10 s, pauses at 83 C and resumes at 80 C, and stops the line at 85 C
  (`KILLED`, not read).

## 2. Gate G-DWg, the twin, before any staked read

At `lam = 0.3` (off the staked point), `q = 0.4` on axis 0, G-DW's four cases: (i) `--i0`, field 2, `tol = 1e-4`;
(ii) field 0, `tol = 4.8e-4`; (iii) field 2, `tol = 3.6e-4`, with (i)'s `I0`; (iv) as (ii) with `plants = 0x10`. Each
line of the batched driver equals the CPU driver's line (`hand5_drive.mjs`, 8 threads) in every bit pattern and every
count, the `threads=` and `secs=` fields set aside.

**Plant P-DWg:** case (ii) with `--plant-order`, one box's eight sums added in the reverse child order (the first box,
in the driver's order of expansion, where that order moves a bit). The line must differ from the CPU driver's in at
least one bit pattern or count.

A red gate or an uncaught plant: no line of the batched driver is taken.

Nothing else in `SPEC_HAND5_DRIVE.md` changes.
