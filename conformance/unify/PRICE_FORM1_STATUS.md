# PRICE-FORM-1 main test: status (2026-12-06)

What has been run on the Rust instrument and what is left. **No branch has been read.** Under the research lead's change of plan, levels 5 and 6
run on the GPU-native L2 kernel once it is certified. That run will be governed by a PRICE-FORM-1 L2 amendment, committed alone before use.
Governing texts: `PRICE_FORM1_STAKE.md`, `PRICE_FORM1_AMEND1.md`, `PRICE_FORM1_AMEND2.md`. Records are in `price_form1/` (`gates/`, `plants/`, `runs/`).
The question that led to amendment 2 is in `PRICE_FORM1_RULINGS_DRAFT.md`.

## Measured

| item | result | record |
|---|---|---|
| FP, the radial arm | coarse `-6.13681685`, refined `-6.13692423` (axis means); **`D_FP = -1.0738e-4`** (per axis `-1.079e-4, -1.071e-4, -1.072e-4`) | `runs/fp.txt` |
| FP-dir, the direction arm | ng 8 `-6.13547705`, ng 6 `-6.13551264` (the ng 6 arm is level 3 again, `+1.6e-11` from the banked value); **`D_dir = +3.5588e-5`** | `runs/fpdir.txt` |
| G-CAL | the peak `1/|l - (pi/3) e_0|^2` at `m = 9, 12, 15, 18`: `6.719864131756`, `6.719985124956`, `6.720000248328`, `6.720002138725`. The values at `m = 12` and `m = 15` match route R's record. `q = 0.124994`; Aitken on 9, 12, 15 lands at `6.720002408683` with a correction of `2.16e-6`, and is `2.70e-7` from the `m = 18` value. **Ran, geometric in `m`.** | `gates/gcal.txt` |

For scale only (this reads no branch): `|D_FP|` is `0.67` of the level-4 gap `I4 - I* = 1.599e-4`, and `|D_dir|` is `0.22` of it.

## Gates

| gate | state |
|---|---|
| G-OLD | **green.** Counts of levels 1 to 4 are `1,580,544`, `11,400,000`, `60,450,624`, `95,551,488`, and `dir_rule` keys 12, 18, 26, 34 are unchanged (`gates/gold.txt`). Level 2 on P is rerun: max deviation from the banked `X_j` is `4.4e-11` (`gates/run2.txt`), and the derivative self-check reprints route R's level-2 lines digit for digit |
| G-COUNT5 | **green on the point rule:** `311,904` directions, `450` per direction, `140,356,800` points (`gates/count5.txt`). The run's own count waits for level 5 |
| G-SUB | **green:** 10,000 level-4 points from the shared panels are all found in level 5 with identical position, weight and integrand (`gates/sub.txt`) |
| G-FP | **green:** the decoupled path at level 2's settings reproduces the banked `X_j` to `4.4e-11`. Arm counts are `25,920,000`, `60,960,000`, `107,467,776`, `60,450,624` (`gates/gfp.txt`) |
| G-CAL | **ran, geometric** (above) |
| level 6 count | `418,176` directions x `468` = `195,706,368` points on the point rule (`gates/count6.txt`) |
| G-F5, G-AX5, G-MODE | **wait for levels 5 and 6.** The level-5 volume on the point rule alone is `4.9596831808` (passes `1e-8`) |

## Plants

| plant | convicted by | state |
|---|---|---|
| M1 one direction cell dropped | G-COUNT5 (`140,340,600`), G-F5 volume on the point rule (`4.92697`) | red as required (`plants/M1_count5.txt`) |
| M2 `level(5)` on the catch-all | G-COUNT5 (`95,551,488`) | red (`plants/M2_count5.txt`) |
| M3 wedge depth left at 15 | G-COUNT5 (`432` per direction) | red (`plants/M3_count5.txt`) |
| M4 `u` edges misnumbered | G-SUB (1,344 of 10,000 directions not found) | red (`plants/M4_sub.txt`; G-COUNT5 stays green, `plants/M4_count5.txt`) |
| M5 catch-all `(18, 6)` | G-OLD (level 4 `140,356,800`) | red (`plants/M5_gold.txt`) |
| M6 FP path ignores the decoupling | G-FP (arm counts `19,800,000`, `36,300,000`, `143,290,368`) | red (`plants/M6_gfp_counts.txt`) |
| M7 to M11 on the branch code (amendment 2's `E`) | unit tests | M7 CONVERGES-TO-32/9 with `I_inf = I*`; M8 NOT-PINNED; M9 NOT-PINNED; M10 CONVERGES-ELSEWHERE; M11 fails G-MODE and reads NOT-PINNED. All pass (`plants/branch_M7_M11_unit_tests.txt`). Under amendment 1's `E`, M7 read NOT-PINNED (the finding behind amendment 2) |
| P11 (census plant 11, `X_1 + 2e-7`) | G-AX5 | waits for level 5 (`price read <dir> --plant P11`) |

## Waiting for the GPU-native L2 kernel (under its amendment)

- Level 5 (`m = 18`) and level 6 (`m = 21`) on P: `I5`, `I6`, `s5`, `c5`.
- G-F5, G-AX5 and its plant P11, and G-MODE.
- The read: Aitken on (3, 4, 5), `E` with Aitken's own correction `|d45| q/(1-q)`, `|D_FP|`, `|D_dir|`, `s5`, `|c5|`, and exactly one branch.
  `D_FP` and `D_dir` above come from the Rust instrument. Whether they carry over to the kernel's levels 5 and 6 is for the L2 amendment to say.

## Code

`engine/crates/holon-unify/src/price_form1.rs` holds the branch code, G-MODE and G-CAL's rule, with unit tests M7 to M11.
`engine/crates/holon-unify/examples/lorentz3c_formula.rs` defines levels 5 and 6, the decoupled `Spec`, `ray_points`, `stream_sum`, mode `price`
(`gold count5 count6 sub gfp gcal fp fpdir read`) and plants M1 to M6 and P11. `price read <dir>` will not print a branch without level 6.
