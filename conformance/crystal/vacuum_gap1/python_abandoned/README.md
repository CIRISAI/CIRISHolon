# python_abandoned: an abandoned first instrument, not evidence

These are the run outputs (gate runs at N = 22 against exact diagonalisation, and the x = 1 and x = 49
plant runs) of a first, Python instrument for VACUUM-GAP-1. That instrument (the sibling `vg1*.py`,
`gate.py`, `plants.py` files committed at 6290451) was abandoned in favour of the engine's Rust
instrument (`engine/crates/q8-mps`, example `vacuum_gap1`), because the campaign's instrument is to be the
engine's own code, tested before it is used. Nothing here is evidence for any stake or plant of the
campaign: the campaign's gate, pilot and plants are re-run on the Rust instrument and only those numbers
are read. The Python files stay as a record of what was tried. One disclosure the files carry: the
x = 49 plant gaps here were seen by the author of the Rust campaign's plant tolerances before those
tolerances were typed, and the preregistration draft says so.

## Filed here later (the rest of the first instrument)

The Python sources (`vg1.py`, `vg1_dmrg.py`, `vg1_dmrg_einsum_reference.py`, `gate.py`, `plants.py`,
`run_point.py`, `pilot_ed.py`, `dmrg_vs_ed.py`, `explore_gate.py`, `p3_free_exact.py`, `w0_*.py`), their logs
(`*.log`), their run directories (`gate_runs/`, `pilot_runs/`, `plant_runs/`, `old_chi16_slow/`) and the
instrument's `.gitignore` were moved here with `git mv`, unchanged. NOT evidence, NOT to be run (the campaign
rules forbid running Python for this work). The x = 49 plant files in `plant_runs/` were seen by the
author of the Rust campaign's plant tolerances before those tolerances were typed; the draft says so.
