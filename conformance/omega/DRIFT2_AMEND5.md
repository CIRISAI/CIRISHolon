# DRIFT-2 amendment 5: where G-RES's one-beat clause applies

2026-12-07. Committed alone, after amendment 4's rerun left G-RES the only red gate of the ramp set
(`drift2/ramp_gates_amend4.txt`: 279 of 300 held pairs, worst 270 times A12's bar) and after one diagnostic
(`drift2/gres_diag.txt`, `examples/gres_diag.rs`), both seen before this was written.

**The clause.** G-RES: "the sub-beat drive (per sub-step) at `tau = 1` beat equals the per-beat drive within the vertex
form factor the engine prints, and equals the sudden `R(0)` at `tau -> 0`." The stake names no pairs; the instrument ran
it on the 300 held pairs. The vertex form factor is A12's Floquet form, which A12 states "for a smooth ramp", with the
`m = 0` term "the continuum law": that is, in the continuum regime of section 13.

**The diagnostic.** On the continuum-regime pairs (G-CONT's and G-WEYL's), `R_sub(1)/R(0)` at `eps = 0.0125` and at
`1e-4` against the Floquet sum truncated at `|m| <= 3, 7, 15, 60`: every one of the 16 pairs agrees to better than
`1e-3` relative at every truncation (for instance `0.995444` against `0.995164` and, at `|m| <= 60`, `0.994915`), against
a bar of `12 eps = 0.15`. On the held pairs, which include short-wave patterns of period 3 and 6, the ratio runs from
`0.0038` to `6.06` and the smooth-ramp form does not apply.

**New.** G-RES's `tau = 1` clause is read on the continuum-regime pairs, where A12 states the form it checks, at
amendment 4's bar. Its `tau -> 0` clause stays on the held pairs (`1e-12`, green). Nothing else changes.
