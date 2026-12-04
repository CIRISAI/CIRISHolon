# SPEC_L1 amendment 1: results

Stake: `SPEC_L1_AMEND1.md`. Run 2026-12-03. **Outcome (a): the amendment stands.**

The photon's `e^{i w}` is now taken from the product of cosines. The kernel met the referee bit for
bit on the first assembly.

| gate | result |
|---|---|
| LG1 bits, regenerated pins, with the sixteen corner points | PASS |
| LG2 the referee against the instrument | PASS: uniform points `3.3e-15` or better against a bar of `1e-10` |
| LG3 the record | PASS: `A(0.025)` four images `0.156233625686`, one image `0.178461746087`, `B_0(0.025)` `0.0855141840`; each moved by `1e-12` or less from `L1_RESULTS.md` |
| LG4 regime | PASS: no import, 497 pages before and after; `gate`, `gate3`, `gate2`, `gate3n`, `gate4`, `gate1r` green and `gate3p` as on main; every earlier tier's pins byte-identical when regenerated |
| LG5 speed | PASS: `742`, `688`, `701` ns a point in three runs (bar `1000` ns) |
| LG6 the floor | reported as before |
| LG7 exact integrals | PASS: forty values, worst `2.9e-12` |
| LG8 the phase at the corner | PASS: 16 of 16 inside the derived bar, worst error `6.9e-5` of the bar. The original form fails the bar at 16 of 16, and at 4 of 4 at `d = 1e-5` (staked: one or more) |

Plants: LP1 to LP7, 7 of 7 caught. LP7, step 4 put back, is caught by LG1 at the corner points.

Digests: `kernel.wasm` `fcb2b1be...`, `pinsl1.json` `eadca1b7...`; `b1_table_l1.wat` unchanged.

The referee's default is now the product. LORENTZ-1Q's first setting is reproduced with
`L1PIECE_PHASE=sum`; its scripts in `conformance/unify/lorentz1q_runs/scripts/` predate this change and
ran `l1piece` with the original form as the default.
