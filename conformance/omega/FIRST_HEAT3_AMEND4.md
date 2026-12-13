# FIRST-HEAT-3 amendment 4: XT0 (a) reads the committed tree against the certified commit

FROZEN 2026-12-13, committed alone on `omega/first-heat3-run` after the first gate run (`618d5007`) and before the rerun. The
research lead's ruling of 2026-12-13. Amendments 2 and 3 stand in every line this file does not replace. It changes no bar, no
branch and no prediction.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH.
- **M-PLANT-OBS, M-PLANT-SECTOR.** The plant is read on XT0 (a)'s own line and is nonzero in that line's list of changed files only.
- **M-CONTROL-CANNOT-FAIL.** The plant adds a second path to the list the gate compares, so the comparison cannot hold.
- **M-PROVENANCE-OVERREACH.** The gate names files that differ between two commits; it says nothing of which build ran.

witness: `step8_speeds` (as amendment 2; this file changes one gate of the lane's harness and reads nothing the spine proves)

## 0. What was seen

The first run of amendment 2's gates and plants, recorded at `618d5007` (`conformance/omega/first_heat3_run/b3/`): all 12
plants caught; XT0 (b), (c), (d), XT1, XT2, XT3 green; G-H1 (`T_1` `1.7229e18`, `9.1702e17` GeV; `z_first` `1.0893e-2`,
`7.0083e-3`), G-H2 (`0.75186, 2.1266, 4.9866, 5.3728` per cell area; `0.75186, 0.53165, 0.40018, 0.39035` per Planck area),
G-T1 on the kernel (offset over `p1` `0.53465, 0.53806, 0.53915`; `|offset - target|` `2.1e-10, 2.1e-12, 2.6e-13` against
`2.5e-6, 2.5e-7, 2.5e-8`; `|v|` off at most `1.77e-13`), G-T2 (`4.7818e15`, `4.6431e15` GeV), G-T3 (`1.000000000`, `Delta N_eff
0.019381`) green; G-AGREE green, host and referee files byte-identical. **XT0 (a) red**: the script compared git's listing of the
then-untracked fragment, `src/f0_tensorx.wat` (relative to the working directory), with `engine/kernel/src/f0_tensorx.wat`
(relative to the repository). The line named only the new fragment. No read was taken.

## 1. XT0 (a), restated

The certified commit is `95270a45`, whose `engine/kernel/kernel.wasm` is `488faa8a...` and whose source rebuilds it (XT0 (b)).
XT0 (a) lists, with repository-relative names, `git diff --name-only 95270a45..HEAD -- engine/kernel/src`, and, separately, every
path under `engine/kernel/src` that is modified, staged or untracked in the working tree (`git status --porcelain -- engine/kernel/src`).
**Green** when the first list is exactly `engine/kernel/src/f0_tensorx.wat` and the second is empty. A non-empty second list is
red by itself.

**Plant XT-P5.** A scratch worktree of the commit under test, detached, with one more commit that changes a second file under
`engine/kernel/src` (a comment line appended to `00_memory.wat`). XT0 (a) run in it must list two files and be red. The scratch
worktree is removed after the plant; no branch is moved.

## 2. Order

The instrument (fragment, referee, host, pins) is committed before the gates run for the record (it is, at `618d5007`). Then XT0 in
full, XT1 to XT3, the stake's gates, G-AGREE and all 12 plants and XT-P5 are run again on that commit and committed; then the read,
twice in order, bytes compared.
