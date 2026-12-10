# The HAND-1 integral driver (stage B), amendment 1: Gate G-D1 and driver tests move to `frame_list`

2026-12-09. Committed alone, before any driver, Rust twin or stage-1 script code is committed. Amends
`engine/kernel/SPEC_HAND1_DRIVE.md` without modifying it.

## Reason

Per `conformance/unify/HAND1_AMEND3.md`, three equal frames (`triple_list`, `list_id = 2`) have walk matrix
`cos(3 Omega) - i sin(3 Omega) (n . sigma)`, whose vector part vanishes on surfaces (`Omega = pi / 3` and
`2 pi / 3`). The filled band switches across those surfaces, the integrand jumps there, and the adaptive cubature
rule of `SPEC_HAND1_DRIVE.md` (whose box tolerance scales with box volume) does not terminate on a jump.
`control_list` (`list_id = 3`) has curves of nodes with the same non-termination behaviour.

## Amendments

1. **Lists 2 and 3 replaced by list 4 (`frame_list`).** Every gate, test, cost-table run, and stage-1 script test
   that `SPEC_HAND1_DRIVE.md` (or stage B's initial deliverables) assigned to `triple_list` (`list_id = 2`) or
   `control_list` (`list_id = 3`) is replaced by the single frame, `frame_list` (`list_id = 4`). On `frame_list`,
   the static polarisation `E2` is identically zero by theorem T1 (`HAND1_AMEND3.md`, gate G-H1c), and `|E2|` is
   checked and reported there.
2. **Gate G-D1 (amended, replacing `SPEC_HAND1_DRIVE.md` section 7).** On `frame_list` (`list_id = 4`), for the
   scalar field (`field = 0`) and for the link `A_1` (`field = 2`), with `q = 0.4` along axis `0`, `tol = 4.8e-4`,
   `plants = 0`:
   - `hand1_drive.mjs` (1 thread) equals `hand1_drive.mjs` (4 threads) bit for bit on `re_bits`, `im_bits`, `evals`,
     `boxes`, and `capped`.
   - `hand1_drive.mjs` equals the Rust twin `hand1_drive_ref` (both 1 thread and 4 threads) bit for bit on `re_bits`,
     `im_bits`, `evals`, `boxes`, and `capped`.
   - `|E2| <= 3e-3 * q^2 = 4.8e-4` (G-H1c at stage 1).
3. **Mandatory caps on every driver run.** Every driver invocation carries an evaluation cap of `2,000,000,000`
   (`max_evals = 2000000000`) and a wall-clock `timeout 3000`. Any run that hits either cap is reported as `CAPPED`
   with its counts and is never left running.

Nothing else in `engine/kernel/SPEC_HAND1_DRIVE.md` changes: all arithmetic, constants, 8 x 8 x 8 top-box
geometry, adaptive rule, LIFO summation order, ascending index combination, normalisation, and output format remain
binding.
