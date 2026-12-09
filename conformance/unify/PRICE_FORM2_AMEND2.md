# PRICE-FORM-2, amendment 2: the audit's contacts, answered before the grid is read

Written 2026-12-09 and committed alone, before any cell of the grid is computed. The stake (`PRICE_FORM2_STAKE.md`,
frozen `c71748fd`) was frozen on 2026-12-07 without `Audit/prereg_audit.py` being run on it; run on 2026-12-09 the
audit refuses it for want of a `witness:` line, a `misfits:` line and three keyword contacts. This amendment adds those
answers. **No cell, rung, arm, estimator, bar, gate, plant or branch of the stake changes.**

## What was seen when this was written

- PRICE-FORM-1's read, which is this stake's row A at depths 12 to 21: the coefficient `3.5553841`, `3.5554629`,
  `3.5554702`, `3.5554758`, branch NOT-PINNED, with the last step `0.76` of the one before. By this stake's own model gate
  on the order (`|q - 1/8| <= 0.0125` on each row) row A therefore reads red, and a red model gate is NOT-PINNED. That is
  known before the grid. What the grid reads is which setting of the point rule carries the slow approach.
- This stake's instrument gates run on 2026-12-07 on the certified lane: LJ1 (the rebuilt lane against its pins), the
  chunk check and the pause gates at P levels 2 and 3 (24 totals equal PRICE-FORM-1's record with the job stopped for
  300 s), and the synthetic plants (P6 to P10, P13, P15 to P18: 0 missed). Their records are in
  `price_form2/gates/` and `price_form2/plants/synthetic.txt`.
- No cell of the grid beyond those gates is on disk: the run of 2026-12-07 was lost with the machine's scratch space.
- WORKLOADS-1 (`conformance/omega/WORKLOADS1_RESULTS.md`): 8,192 records split over 2, 4 or 16 launches lose `49 %`,
  `75 %` and `94 %` of the card; the host's round trip is `0.03 %` of a full launch. The lane's chunks stay at or above
  8,192 records a launch. No bit of any total depends on the chunking (the chunk check above).

witness: none (the stake reads a numerical integral, the walk's price at first order in the coupling on its own cut; `STEELMAN.md` floor 8
states that the number is not in Lean. The cut it is read on is `CIRISHolon.StraightLine` step 12.)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-DEVICE-CLASS.

## The stake's own gate names

The stake names its seven model gates ORDER, MODE, TRIPLE, ROW, ST, CORE and ADD, each written there with the letter
M and a hyphen before it. They are the stake's own names. They are not ids of the misfit registry
(`conformance/gravity/MISFITS.md`) and claim nothing from it.

## M-PLANT-OBS and M-PLANT-SECTOR (a plant is derived for this instrument and fires on the carrier of record)

- The device plants P1 to P4, P11, P12 and P14 are planted on the lane's own cells: a direction dropped, a Gauss
  weight moved by one ulp, a wedge order, a stencil factor, the calibrator's subtraction term, the inner panel count,
  the level-3 wedge order. Each names the gate that must turn red, and each is run on the lane before the grid's
  branch is read. The cells they are planted on are the sector the plant acts on, and every one of those cells
  carries a nonzero total.
- The estimator plants P5 to P10, P13 and P15 to P18 are synthetic cells fed to the estimator the read uses. The
  estimator's carrier is the table of cells, and each synthetic table is nonzero in the entries the plant changes.
  They were read on 2026-12-07 with 0 missed.

## M-HOMOG (a homogeneous family and spatial locality)

Not in contact. The stake makes no claim of spatial locality and uses no Floquet family; the word that raised the
contact is in the scheduler command's path.

## M-DEVICE-CLASS (bits differ across device classes)

In contact, and answered by the tier. Every cell is computed on one device class, the certified GPU-native lane
(`engine/kernel/L2J_RESULTS.md`, outcome (g)), whose totals equal the WebAssembly kernel's bit for bit on its pins;
every record names its kernel digest and its GPU digest (G-TIER); and no cell mixes devices. G-OLD compares bits
within that one build.

## Order of work, unchanged

G-OLD's cells, row A, the calibration, the arms at depth 12, row B, the direction and wedge arms, row C, the split
cells; then the controls. The device plants before the branch is read.
