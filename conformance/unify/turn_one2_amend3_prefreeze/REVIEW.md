# TURN-ONE-2 amendment 3: the adversarial review, as returned

Reviewer: a fresh Opus agent (agent ab6f3e494240741a3), 2026-12-15, on the draft `d663775c`. Read only. Its off-point checks used
`sixspin_one lev` with and without `vec=1` and `plant=onestep`, at turns 0.03 and 0.012 on boxes 21 and 27, at `t_s`, through the
scheduler. Its scratch files were not committed. The ten findings follow as returned, each one's content, numbers and fix
unchanged.

1. **BLOCKER: P-CONV cannot convict as written** (item 4). `form_solve_check/logs/one2_L21.txt`: "cell L21 O11 … not converged 0
   of 648 … most steps 1". With `plant=onestep` the polish stops at one step, every level of box 21 O11 converges, and G-CONV
   passes. That is the amendment's own failing condition for the plant. Off point, T-ONE positions at turn 0.03 and 0.012 on box
   21 with `plant=onestep`: 108 of 108 converge at both, so G-CONV passes. On box 27 at 0.03 the plant convicts (72 converged,
   36 not). Fix: `plant=nopolish` (zero steps, the record's root) at the same cell. `gvec.txt` shows 36 of 108 box 21 O11 modes
   failing on the record root, so it convicts at every box. Or keep onestep and move it to 27 O1s, which needs 5 steps.
2. **MAJOR: no gate catches a level that converges to the wrong root** (question b). The polish starts from the record root,
   which is off by up to `4.8e-4`, and stops on the residual alone. The residual is the smallest singular value of `H(z) - z`,
   which is small at every root of `det(z - H(z))`. The regular part has poles (the `zb/(zb - z)` and `m2inv(Xz)` terms), so
   the determinant has roots besides the six levels, and a Rayleigh iteration can land on one of them or on another level. The
   record shows the move: box 15 F1s key 161, level 1 goes `2.78e-5` to `7.00e-5`, toward the five-fold cluster at `7.23e-5`.
   On T-ONE: 27 O1s levels 3 and 4 move `3.1e-3` relative; 27 Ohs level 6 moves `3.2e-2` in 10 steps; `gvec.txt` gives a
   smallest neighbour gap of `2.5e-6` at 27 O1s, three orders below, though not necessarily at the same mode. G-VEC, G-CONV and
   P-VEC all pass on a duplicate, a neighbour or a pole root. Fix: G-DISTINCT (at every mode, for all `j != k`,
   `||(H(z_k) - z_k) x_j|| / ||x_j|| > 2 b_P`; all 30 pairs; plant: level 2 started from level 1's record root, box 21 O11,
   must fail at more than half the modes) and G-ASSIGN (each polished `x_k` has its largest overlap with the record's `x_j` at
   `j = k`; no tolerance; print the complex `z_k`; plant: level 1 started from a copy pole). Do not gate on the nearest record
   root by rate: off point it misfires inside near-degenerate clusters (box 21 T-FRAME at 0.012, key 158: moves `1e-8` against
   half-gaps `1e-11`, no collapse).
3. **MAJOR: the scope (item 5) answers (a) only in part.** Sound in itself: no T-ONE line reads a T-FRAME cell; the shared code
   is covered by whole-read gates (G-EMBED, G-BITS, G-TURN, G-RAY, G-PLACE, G-FORM-PIN clause 1); P-VEC and P-CONV are planted
   on T-ONE. Three holes: (i) G-ONE-P and G-FORM-P stay whole-read without saying so, and will be read at T-FRAME kernel cells
   on starts known not to be eigenvectors; decide it before the rerun (recommended: whole-read, with a sentence that a T-FRAME
   red there stops every line). (ii) The per-carrier NOT-READ has no instrument: `drive.sh` stops on any red and `GATES_GREEN`
   is one file; commit that host and driver code alone. (iii) No plant: add P-SCOPE (one T-ONE level's polish capped at 0
   steps where it then fails; the T-ONE lines must fire NOT-READ and the T-FRAME lines stay unchanged).
4. **MAJOR: item 3 drops an exact gate on the vec path with no replacement.** Fix: at every mode where all six levels report
   `steps = 0`, the `vec=1` row's rate and weight columns equal the no-vec row byte for byte (the code path holds it; 72 of 108
   modes at box 21 O11 are zero-step). Exclude the convergence column. Keep the print.
5. **MINOR: G-VEC is now its own stopping test.** The host stops at `res <= 2 b_P` and G-VEC reads that same `res`. At the
   kernel cells G-VEC and G-CONV are one test; its independent content is P-VEC and the pin on `Hof`. Fix: say so, and
   recompute the residual from the printed `x_k` and complex `z_k` in the host or `br3ref`.
6. **MINOR: a number in "what was seen" is wrong.** "All 18 T-ONE form cells converge, the largest move `3.1e-3` (27 O1s)":
   FORM_SOLVE_CHECK gives 27 Ohs level 6 at `3.2e-2`, level 2 at `6.5e-4`, and 15 O2s at `9.5e-5`. `3.1e-3` is the largest
   at the kernel cells.
7. **MINOR: "what was seen" is incomplete.** `one_lines_polished.txt` equals `one_lines_record.txt` byte for byte, so the
   T-ONE crossed counts are unchanged too. Add `gvec.txt`'s smallest neighbour gaps: `2.5e-6` at 27 O1s, `6.7e-10` to
   `8.2e-10` on T-FRAME.
8. **MINOR: G-CONV is redefined.** In vec mode the convergence column becomes the residual test and drops TURN-SPREAD-1
   amendment 1's Durand-Kerner flag. State it in item 4 and print the Durand-Kerner flag beside.
9. **NOTE: the changed starts leave the other gates holding.** G-EMBED compares br3ref's start with the same file's `x`. The
   crossed rule reads polished labels at all three sigma, consistent within a row. G-FORM-P's `g_k` is the polished rate; the
   P-FORM planted run must also use `vec=1`. Say so.
10. **NOTE: the house rules hold.** The host change was committed alone before the amendment; everything seen is disclosed,
    apart from 6 and 7; item 6 forecasts T-FRAME NOT-READ openly; findings 2 and 4 are the minimum new gates G-VEC's guarantee
    needs after the polish.
