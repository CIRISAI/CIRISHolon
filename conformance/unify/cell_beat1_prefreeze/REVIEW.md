# CELL-BEAT-1 stake: the adversarial review before the freeze

Reviewed: `conformance/unify/CELL_BEAT1_STAKE.md` at `4d64b86a` (branch `unify/cell-beat1`), against the driver
`engine/kernel/cellbeat1.mjs`, the tier `engine/kernel/SPEC_CELL.md`, `src_cell/00_cell.wat`,
`holon-kernel-ref/src/cell.rs`, `gate_cell.mjs`, `pins_cell.json`, the referee `examples/cell_ref.rs`, the gate
record `conformance/unify/cell_beat1/gates.txt`, and the record the stake cites. No transverse average of the beat's
entropy was computed on any grid; no `sum B*` or `read` was run.

One blocking finding, fifteen minor.

## Blocking

**B1. Plant P8 cannot reach line A; line A has no plant that convicts it.**
Clause: "P8: axis 1's value on the beat replaced by the frame's. Line A must read NOT ALIKE."
What is wrong: in the driver (`cellbeat1.mjs` line 205) `--plant p8` replaces `B0` axis 0 (the stake's axis 1) by the
frame's axis value at every grid, and leaves `B5` and `B10` alone. G7 on the read (lines 228 to 231) then compares
`B0` axis 0 with `B5` axis 1, which now differ by the whole gap between the frame's `0.193870` and the beat's own
axis value, far above `2 p k_B`. G7 goes red, line 236 prints `A0 B0 C0 D0 E0` and exits before line A is evaluated.
The plant therefore ends in A0, never in A2, and the stake's own criterion ("Line A must read NOT ALIKE") cannot be
met as the instrument is written. A second fault in the same plant: the frame's value is not guaranteed to fall
outside line A's band; if the beat's three axis values sit near `0.193870` the plant stays green for a reason that
has nothing to do with line A.
Fix, in the stake's wording: "**P8:** the beat's axis 1 value at the beat's start, axis 2 at the next frame's start
and axis 3 at the third (one orbit of the screw, so G6 and G7 stay green) multiplied by `1 + 10 max(1e-3, 2 p)`.
Line A must read NOT ALIKE." The driver applies it after G6 and G7 to the three `kk` entries of that orbit at every
grid.

## Minor

**M1. The header is no longer true.**
Clause: "Draft, committed alone before any code and before any number below is computed by machine."
The first draft (`ed729d15`) was committed alone. Three revisions followed after the tier was certified
(`e2d1d794`) and after the gates that do not touch the beat ran (`7ea49c63`): G2's frame values, P2's
`0.655111`, the chains, the node lists 8, 36 and 1,649. The commit messages disclose this.
Fix: "First draft committed alone before any code (`ed729d15`). Revised before the freeze after the tier and the
gates that do not touch the beat's entropy were run; seen: CELL1 again on the frame, the chains, the beat as three
frames, the screw chain by chain, the node counts 8 and 36, the plants P2 to P5 and P7. No transverse average of the
beat's entropy was seen."

**M2. G1's coverage is stated wider than the pins reach.**
Clause: "kernel against referee, bit for bit, at 4,096 fixed points (seed 1) over the rows, axes and chain lengths
the run uses".
The pin file holds 4,616 points, not 4,096. Of its 2,560 `scut` pins, none reaches a chain longer than 96 sites
(lengths reached: 12 to 96; the 16 pins at `lcap = 192` all stop at or below 96), so `M = 2048` and `M = 4096`, and
the eigenproblem at `m = 768`, are never compared bit for bit. G6 runs `Lcap = 192` and `Lfac = 32` at `Lcap = 192`
there. The value is sound (off-point check below: the critical chain at 192 sites, `M = 4096`, gives
`4.954718494165` on the kernel and on the referee to twelve decimals; the memory layout fits 90 pages with
131 KB to spare at `L = 192`), but G1 as written does not certify it.
Fix: "G1: kernel against referee, bit for bit, at the 4,616 pins of `pins_cell.json`, among them pins at every
chain length band the run uses, `L` above 96 to 192 (`M` 2048 and 4096) included; 0 imports." Regenerate the pins
with chains forced past 96 (small `gap`, `lcap = 192`) before the read.

**M3. G7 on the read has a bar taken from the wrong quantity.**
Clause: "within `2 p k_B`".
On the read the screw is an identity of the summed grid: the transverse midpoint grid is carried to itself by the
swap of the two transverse momenta (`SPEC_CELL.md` section 8), and the along-cut table is the same for axis `a`
and axis `a + 1`. Chain by chain it holds to `3.1e-13` (gates.txt). The sums can differ only by rounding, so `2 p k_B`
(likely `1e-4` to `1e-3` of `k_B`) lets a sum file wrong by less than that pass. The bar is not derived from what
G7 tests.
Fix: "within `1e-9 k_B` (the chain-by-chain bar, which holds every summand)". It cannot fail for a correct
instrument and convicts any mislabelled or partial file.

**M4. G7 on the read checks two links, the stake names three.**
Clause: "and so on to the third, for the three axes".
The driver checks `B0 -> B5` and `B5 -> B10` (line 229), not `B10 -> B0`.
Fix: add the third link to the driver, or write "for the two links `B -> B'` and `B' -> B''`".

**M5. P2 is not judged by G2.**
Clause: "P2: ... G2 must fail by more than 1 %."
G2 is per axis at `G = 256` within `2e-5`. The driver judges P2 by the mean of three axes at `G = 64` against the
frame's mean at `G = 64`, with a `1 %` criterion (lines 79 to 85). The plant convicts its own test, not G2.
Fix: "P2: the frame with one outer half-step reversed (CELL1's P4), read at `G = 64`: its mean must differ from the
frame's mean at `G = 64` by more than `1 %` (far beyond G2's `2e-5`)", or run P2 at `G = 256` through G2's code.

**M6. P7 on the read is a different object at each grid.**
Clause: "P7: the beat read from its next frame's start replaced by the frame taken three times".
The driver puts the `P7` sum at `G = 64` in place of `B5` at `G = 64, 128, 256` (line 206). G6 then sees zero steps
for that start. P7 is still caught by G7.
Fix: say so ("the `G = 64` sum of the frame taken three times stands at all three grids"), or read `P7` at each grid.

**M7. P5's escape clause contradicts the plant rule and is already moot.**
Clause: "G5 must fail (a count above 36) or be reported equal with the reason; if equal the gate is restated by an
amendment before the read." against "0 of the 8 may be left green".
The planted search returned 1,649 nodes (gates.txt).
Fix: "P5: the cone search with its tolerance at `1e-2`. G5 must fail (a count above 36)."

**M8. G5 checks orbit counts, not the record's set; the driver fixes `N_B` by hand.**
Clause: "returns 36 simple nodes for the beat, the set of `BEAT_CYCLE1_RESULTS.md`" and "`N_B` is the number ...
found by the instrument's search".
The driver classifies the list into orbits by coordinate values (lines 166 to 181). The off-axis class accepts any
of 64 combinations of four coordinate values, so a list with the wrong eight off-axis points passes. `N_B = 36` is
a literal (line 238), not the search's count.
Fix: G5 compares the sorted list with the 36 points of the record within `1e-5`, and the driver takes `N_B` from
`nodes_B.txt`.

**M9. G6 measures the chain length's tail only at `G = 64`, for a beat with much slower cones than the frame.**
Clause: "`Lcap` at 48, 96, 192 and `Lfac` at 16 against 32 (at `Lcap = 192`) for the three axes at the beat's start,
at `G = 64`".
The beat's nodes have speeds as low as `0.061004` across the cut against `1` along it (axis nodes, and `0.110527`
off axis; `BEAT_CYCLE1_RESULTS.md`). A chain at transverse distance `delta` from such a node has correlation length
about `16 / delta` sites, longer than `Lcap / 2 = 48` out to `delta` near `0.3`. On the frame (speeds 1 and 1/3)
CELL1 saw Lcap changes of `5e-6` and Lfac changes of `1e-12`; here the tail falls as `1 / Lcap^2` with a
coefficient one to two orders larger, near the `1e-3` bar by estimate. The `Lfac` step at `Lcap = 192` moves only
chains whose gap exceeds `16 / 192`; it does not test the capped chains. `Lcap = 192` is the tier's ceiling, so a red
Lcap step has no remedy inside the tier. Under-resolution, if any, is in the capped chains near the twelve axis
nodes, and its sign is a deficit (the staked value low).
Fix: add to G6 "and `Lcap` 96 against 192 at `G = 128` for the axis with the largest `Lcap` step at `G = 64`", and
state the outcome as CELL1 §3 does: "a step that does not meet `1e-3` at the largest size run gives A0 with the
trend; it is not rounded into a number."

**M10. Lines B, D and E are one number against three targets; line C is not at a part in a thousand.**
Clause: "Four arms are read, so a ONE on one arm is one outcome in four tries at a bar of a part in a thousand."
B fires ONE iff `k_B = 27/16`, E iff `k_B = 9/4`, D iff `k_B = 1/12`, each within `max(1e-3, 2 p)`: one read of
`k_B` against three points. Line C1 is a bracket, about `1.08` to `1.24` wide on CELL1's numbers, not a part in a
thousand.
Fix: "Three arms (W, T, O) set three targets on the one number `k_B`, `1/12`, `27/16` and `9/4`, each at a part in a
thousand; arm R is a bracket set by the borrowed boson weights. A ONE on any of the three is one outcome in three
targets."

**M11. Section 7 states more than line B reads.**
Clause: "B1 states that 48 words, one of the beat's cones each, hold `9/4` nat on a step's face, so the cell is one
Planck length: the count of species is the count of words."
The read gives `k_B`; `w_B = k_B / 36` is a mean over four orbits of nodes at five speeds, not a read of one cone,
and any count `N` with `N w_B = 9/4` would fire the same branch.
Fix: "B1 states that the count of words, 48 at the beat's mean share for a cone, gives a cell of one Planck length
within the bar."

**M12. Each arm's outcome is stated at one start of fifteen, and section 7 does not say so.**
Clause: "`k_B` is that mean, taken at the beat's start".
CELL1 found that the value depends on where in the step the state is read. The screw makes starts 0, 5 and 10 equal
in the mean; the other twelve are reported at `G = 64` and are not staked.
Fix, in section 7: "Each of B1, D1, E1 states the value read from the beat's start; the means from the other
sub-step starts are reported beside it and fire no line."

**M13. Arm T cites a statement on a line for a count in space.**
Clause: "The walk at mode `3 k` on the fine lattice is 27 classes of sites, each an exact copy of the beat's walk".
`FORCED_THREE.md` and `ForcedThree.lean` prove three classes on the walk's line (`classPlace`, `3 y + r`) and three
copies along colour's axis (`three_copies`, the shift `(j, j, j)`); the ninefold across colour's axis is campaign
131's. The 27 classes follow from the per-axis placing and `Drive.frame_period_32_mul` with three independent
multipliers, which the record holds, and arm T counts sites, not words. The arithmetic is right:
`27` classes each cut once, one class cell to nine fine cells, `k_T = 27 k_B / 9 = 3 k_B`, `c_T = 2 sqrt(3 k_B)`,
`c_T = 1` at `k_B = 1/12` (checked by hand, below).
Fix: "27 classes of sites, one for each residue of the three coordinates mod 3 (`ForcedThree.step_three_is_the_walk_on_a_class`
on each axis; `Drive.frame_period_32_mul` with independent multipliers); arm T counts sites and reads nothing of the
ninefold of words (campaign 131)."

**M14. G7's witness is in the spine and is not named.**
Clause: the `witness:` lines.
`StraightLine.beat_turn` proves `beat.map turn = frame 1 ++ frame 2 ++ frame 0`: the program-level screw that G7
holds on the instrument. As a gate this is right (it checks the instrument keeps a proved symmetry; it is not a
staked line), and the stake should say that.
Fix: add "witness: `StraightLine.beat_turn` (G7 holds the instrument to it; no line reads it)."

**M15. Axis numbering.**
The stake numbers axes 1 to 3; the driver, the tier and the node lists number them 0 to 2. P8's "axis 1" is the
driver's axis 0. Fix: one sentence in section 2: "axes are numbered 1 to 3 here and 0 to 2 in the instrument."

## Checked and found sound

- The object. The beat `B = F(3,1,2) F(2,3,1) F(1,2,3)` is the spine's `beat = frame 0 ++ frame 1 ++ frame 2`
  (`StraightLine.lean` lines 147 to 153; sub-step 0 acts first, `SPEC_CELL.md` section 4), and the driver's
  `beat0` is the same fifteen sub-steps. G4 holds it to the product of three frames at `1.4e-15`.
- The screw and its direction. With `R` the cyclic turn of coordinates and `U` the spin rotation `sigma_j -> sigma_{j+1}`,
  `F(Rq; a+1, b+1, c+1) = U F(q; a, b, c) U^dagger`, so `B'(Rq) = U B(q) U^dagger`; the cut normal to axis `a` of `B` at
  transverse `(q_b, q_c)` is the cut normal to axis `a + 1` of `B'` at the transverse pair turned one place. The
  driver's map (`a = 0, 1`: swap; `a = 2`: keep, in the rising order of `qvec`) is that map. Off-point check: the
  stated direction holds to `2.3e-13` on nine chains at `lcap = 24`; the reverse direction misses by `0.44`.
- `B5` and `B10` are the starts of the second and third frames; the mean over three axes is the same at the three
  starts by the screw.
- Targets: `c(k) = 2 sqrt(k) / 3`; `k_W = 9/4` gives `c = 1`; `w_B = 3/64`; `k_B = 36 x 3/64 = 27/16`; arm O `9/4`; arm
  T `1/12`; CELL1's `w_F` gives `c = 2 sqrt(48 x 0.054288) / 3 = 1.076`.
- Lines A to E: each of B, D, E is `|x - t| <= t tol`, else above, else below: exactly one fires, NaN goes to A0
  through G6. Line C: `k_lo <= k_hi` for every `w_B >= 0`, so exactly one of C1, C2, C3 fires. `max(1e-3, 2 p)` is
  sound: `1e-3` is G6's step bar, `2 p` bounds the error of a series converging at ratio one half or faster; `p` is
  well defined by the driver as the largest last relative difference over the nine grid series, the three `Lcap`
  steps and the three `Lfac` steps, as the stake says.
- G2, G3, G4, G5 and the pointwise G7 can fail and their plants are caught (gates.txt). P6 drives G6 red (the
  `Lcap = 12` sum against 96).
- The instrument: `SPEC_CELL.md`, the WAT and the twin agree on the length rule, the table, the projector, the
  logarithm's domain (every argument at least `1e-300` or `2^-53`), the guard at an exact node (`sz < 1e-300` gives
  `n = (0, 0, 1)`), the cap of 192 and `M` at most 4096, and a negative weight (P2) enters only as `w q` inside
  `|x| < 64`. The transverse midpoint grid never lies on a node's projection (`3 (2 i + 1) = g k` has no solution for
  `g` a power of two), so no staked chain is exactly critical. Memory at `L = 192`: `A` ends at `0x580000`, under 90
  pages.
- The stake does not read what the spine proves: Step 11 gives the cell's algebra and not `k`; Step 2's
  `beat_axes_alike` counts hops and does not give a cut's entropy. No outcome moves a table row. The audit admits
  the stake now, and none of the fixes above touches a witness line, a misfit keyword or the regime line.

## Commands run

All through `~/.local/bin/grace-sched run --owner holon --kind "CELL-BEAT-1 stake review check" --peak 0.5
--priority low --wait 86400 --timeout 1800 -- nice -n 19 ...`, from `engine/kernel`, one at a time:
- `node -e` over `pins_cell.json` with `cell_gap` and `cell_len`: the chain lengths the `scut` pins reach.
- `cell_ref chain crit 192`, and the same table on the kernel with `cell_seg(192, 4096)`.
- `node screw.mjs kernel_cell.wasm` (scratch, outside the worktree): nine single chains of `B0` and `B5` at
  `lcap = 24`, the screw both ways.
- Without the scheduler (reads only): `python3 Audit/prereg_audit.py conformance/unify/CELL_BEAT1_STAKE.md`
  (ADMITTED), `git log` of the stake.
