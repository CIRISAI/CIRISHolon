# STABFID-45 Amendment 1 — three implementation corrections to the frozen plan, before any staked run

*Frozen 2026-11-29 after `STABFID45_PREREG.md` (`3090831`) and the verifier (`aa3590a`) were
committed and BEFORE any run of a witness variant on a staked target (T9, T10) or on any plant.
`STABFID45_PREREG.md` is preserved unchanged; where it and this file differ, this file governs.*

- `witness: none (finite exact integer computation; no Lean statement is claimed for stabilizer fidelity)`
- `misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS, M-STALE-INSTRUMENT`
- **Carrier-sector statement (`M-PLANT-SECTOR`, `M-PLANT-OBS`):** unchanged from the preregistration. The plants
  act on the `k = n` sector, which is nonzero in every gate (full-support states overlap every amplitude); the
  corrected P2b below acts on the same sector, nonzero in the same way: the `k = 10` sector's overlap of any
  full-support state with a corrupted target changes by the sum of `±2` over the corrupted amplitudes.

## 1. What the plan said and what is wrong with it (recorded at full strength)

1. **P2b at `n = 10` cannot flip a single amplitude.** The `k = 10` sector of the `n = 10` program is searched
   through `374` graph representatives under `S_5 × S_4`, which is valid only while the target is invariant under
   `S_5 wr S_2` (the program refuses to run otherwise: `FATAL`, and the quotient would be wrong). A single flipped
   amplitude breaks that invariance. The preregistration's "one sign flipped at a seeded point" is therefore
   unrunnable for T10's `k = 10` sector as written.
2. **G3-CS at `n = 10`, `k = 7` has no sector run through the orbit builder.** The preregistration says a seeded
   sample of `2,000` flats is used; the instrument has no mode that runs a sample without also building the
   orbit representatives of that sector (a `50,781,720`-flat dedupe, over the `3 GB` host cap). A mode
   `--sample-sector K --sample S` is added to the witness programs for it.
3. **File list.** The two witness `.cu` files are thin mains; their shared body is in two new headers,
   `stabfid45_witness_common.cuh` and `stabfid45_driver.cuh`. The original `.cu` files are untouched.
4. **Disclosure.** While the verifier was being written, `stabfid45_verify.py brute5` (G2) and `real-reduction`
   (G3-real) were run once each, UNCOMMITTED, as development checks (`brute5` returned `1/2` by both
   methods, `2,423,520` states each; `real-reduction` passed). Neither run is the run of record. The committed
   verifier is re-run in step 4 and THAT output is the one reported. This file records that the `G2` value was
   seen before its run of record; it does not change a bar.

## 2. Frozen changes

- **P2b-A1 (replaces the `n = 10` clause of P2b):** at `n = 10` the corrupted target flips the sign of the whole
  `S_5 wr S_2` orbit of one amplitude: the ten basis indices `x = 2^j`, `j = 0..9` (weight-one strings), which
  keeps the target invariant, so the `k = 10` quotient stays valid. At `n = 9` one amplitude (`x = 1`) is flipped as
  originally frozen (the `k = 9` sector uses no quotient; the program's invariance check is bypassed with
  `--no-invariance-check` and said so in the output). Fail rule unchanged: *P2b FAILS iff* both the sector maximum and
  the number of tasks attaining the CLEAN sector maximum equal the clean run's.
- **G3-CS-A1:** at `n = 10`, `k = 7`, the seeded sample of `2,000` labelled flats (seed `45`) is run by
  `--sample-sector 7 --sample 2000`; its maximum `tot` must satisfy `F <= 2^{7-10} = 1/8`.
- **Everything else in `STABFID45_PREREG.md` stands**, including every bar, the branches, and the plants P1, P3, P4.
