# SPEC_D1 ruling 2 (2026-12-04): who may write the walk's cells, and two scratch areas

Committed alone, before the faster kernel's fragments. The faster step walks only the box of sites the walk can have
reached and only the parity classes that can hold nonzero data. Every byte of memory equals the earlier kernel's
(`kbench/equiv_walk.mjs`, `kbench/equiv_acuity.mjs`, whole memory after every compared frame).

1. **Writers of the live cells.** The live walk buffer is written by `d1_walk_init`, by `d1_step`, or by a host that
   calls `d1_cells_ptr()` and writes before its next call of any other `d1_*` export. `d1_cells_ptr()` marks the box
   unknown, so the next step walks the whole lattice and finds the box again. A host that keeps the pointer and writes
   after a later step is outside the contract. The shipped page never writes the cells; the gate's `poke` script
   writes them the permitted way.
2. **Scratch.** Two areas are kernel scratch, never read by a host and excluded from no digest that existed before:
   `$D1HEAD + 0x700 .. + 0x77F` (the box and its validity) and `0x25A0700 .. 0x25A0EFF` inside A1's `ACUSCR` (camera
   constants and the per-mark cache). `SPEC_A1` already reserves `ACUSCR` as the writer's scratch.
3. No draw record, row, digest, certificate or header field that a spec names moves.
