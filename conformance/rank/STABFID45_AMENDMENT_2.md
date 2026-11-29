# STABFID-45 Amendment 2 — the verifier of record is Rust, in the engine (lead's rule); the Python run stays as run 1

*Frozen 2026-11-29 after the recorded run (`03830fe`) and its results (`383cb31`), BEFORE the Rust verifier exists.
`STABFID45_PREREG.md`, `STABFID45_AMENDMENT_1.md` and `STABFID45_RESULTS.md` are preserved unchanged.*

- `witness: none (finite exact integer computation; no Lean statement is claimed for stabilizer fidelity)`
- `misfits: M-STALE-INSTRUMENT, M-VACUOUS-SUCCESS, M-DEVICE-CLASS, M-PLANT-OBS, M-PLANT-SECTOR`
- **Carrier-sector statement (`M-PLANT-SECTOR`, `M-PLANT-OBS`):** unchanged from the preregistration. The plants P2a and P3
  act on the witnesses of record, the sector the plant acts on being `k >= 7` and nonzero in each ( a one-amplitude flip of a `k >= 3` flat is not a stabilizer phase), and the
  Rust verifier is checked against the same plants.

## 1. The rule and what it changes

The lead's rule: no Python; the independent verifier and the run driver are Rust in the engine. The `.cu` programs stay as
legacy instruments. Therefore:

- **Verifier of record:** the module `engine/crates/holon/src/stabfid.rs` (std only, exact integers, no floats in any
  verdict), driven by `engine/crates/holon/examples/stabfid45_verify.rs`, at the commit the results addendum names.
  It reuses the engine's `stabrank::{Gi, Stab}` (exact `Z[i]` and the canonical flat-and-phase recognizer); it shares no code
  with the `.cu` files.
- **Run 1 (kept on the record):** the GPU runs, `stabfid45_verify.py` and `stabfid45_run.py` of `383cb31`. The GPU output
  and witnesses in `stabfid45_raw.log` / `stabfid45_witnesses.jsonl` are not re-run; they are RE-VERIFIED by the Rust and
  that verification is the one of record. Both are reported; any disagreement is itself a result.
- **Ported:** witness certification (G1), the n-qubit brute force by flats (G2 method A, with and without `c`, G3-real for
  `n <= 6`), P2a/P3, the per-task probe check (G3-half), and the graph-orbit table check. **Not ported:** G2's method B
  (Lagrangian/Pauli-expectation) and the Python orbit-sampling of the `.cu` programs stay Python-run-1 evidence only;
  the Rust re-verification therefore has ONE exhaustive single-copy method (A) at the verifier of record, and says so.
Bars and branches are unchanged (every bar stays EXACT equality). A Rust verdict that differs from the Python verdict on any gate re-opens that gate.
