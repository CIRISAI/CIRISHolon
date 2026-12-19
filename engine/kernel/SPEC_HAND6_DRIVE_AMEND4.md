# The HAND-6 driver, amendment 4: HAND-9's kept forms on the processor path

2026-12-18. Committed alone, before the code it governs is committed. Amends `SPEC_HAND6_DRIVE.md` sections 3 and 5, as
amendment 3 left them, for HAND-9 (`HAND9_STAKE.md`, frozen at a8826ed8, with amendment 1, a823b253; the kernel
contract `SPEC_HAND9_MASS.md`).

## What has been seen

The driver of amendments 1 to 3 and HAND-8's lines on it (`HAND8_RESULTS.md`); the light kernel's fork
`kernel_h9.wasm` (caac018a) with G-K0 green (`conformance/unify/hand9_runs/gk0_wasm.txt`), equal to the referee in every
bit at `f = 9, 10, 11` and to `kernel_h8.wasm` at `f = 0, 3, 5`. No line of the driver at `f = 9, 10, 11` has been run.

## The amendment

- `--form f` takes the words `f = 9, 10, 11` beside amendment 3's. With `f >= 9` the processor path runs on
  `kernel_h9.wasm` (unless `--wasm` names another), and each worker calls `h5_form(f)` once after `h5_init`, as at
  `f = 3, 5`; the twin (`hand6_drive_ref`) takes `--form f` and calls `holon_kernel_ref::hand5::eval5f`, which takes
  these words already.
- With `f >= 9`, `--rules` is refused: HAND-9 amendment 1 puts light on the processor path, and no device layout of the
  kept forms exists.
- The run's key and the printed line carry `form=f` as amendment 3 sets it.
- Gate G-ZT is run at `f = 9, 10, 11` as amendment 3 runs it at each form (`lam = 0.3`, `N = 32`, `nr = nc = 24`,
  `np = 48`): the driver on 1 and 2 threads and the twin equal in every bit pattern and count; P-ZT (the driver at
  `lam = 0.30000000000000004` against the twin at `0.3`) must differ.

Nothing else changes: the words `0, 3, 5, 259, 261` keep amendment 3's kernel and every byte of their lines.

This amendment does not carry the node balls of `HAND9_STAKE.md` section 3; they get a specification of their own,
committed alone before their code.
