# The kernel, S3: the nucleus, DECLARED. The contract every fragment is written against

`engine/SCAFFOLD.md` §13 is the stake. Earlier SPECs stay in force; the memory becomes
`(memory 483 483)`. This is the first rung that enters on a DECLARED table (§8): the kernel
carries measured inputs, marks everything drawn from them as declared, and refuses what the
table does not hold. Names, offsets and operation order are binding.

## 1. The table

`NUC3` at `0x1E20000`, a data segment in the generated fragment `src/96_table3n.wat`, written
by the referee from `holon_chem::elements` (`NUCLEI` for spin and charge radius, `by_z` for the
atomic mass and the isotope) and two CODATA 2018 constants:

| offset | type | value |
|---|---|---|
| 0 | i32 | `count` (10) |
| 8 | f64 | `m_n`, the neutron mass, `1.00866491595` u |
| 16 | f64 | `u_mev`, the atomic mass constant, `931.49410242` MeV |
| 64 + 32 k | row `k` | `i32 Z` @0, `i32 A` @4, `i32 spin_2` @8, `i32 flags` @12 (bit 0: declared; every row has it), `f64 mass_u` @16 (ATOMIC mass of the isotope), `f64 radius_fm` @24 |

Rows are in `NUCLEI`'s order (`Z = 1 … 10`). `A` is the leading digits of the row's `isotope`
label (`"12C"` gives 12); the referee asserts that `by_z(Z)`'s isotope label equals `NUCLEI`'s.
`M_H` below is row 0's `mass_u`. The segment is 384 bytes (`64 + 10 · 32`); bytes 4 to 8 and
24 to 64 are zero; the pin hashes all 384.

## 2. State and memory

| offset | type | name |
|---|---|---|
| 256 | i32 | row3 (the carried nucleus's row, or −1) |
| 260 | i32 | refusals3 |
| 264 | i32 | mark_count3n |
| 272 | f64 | cpp3n (fm per device pixel) |
| 280 | i64 | t3n |
| 288 | f64 | binding3 (MeV, of the carried nucleus) |

`MARKS3N` at `0x1E20400` (2 × 52). Globals appended to `00_memory.wat`: `$NUC3` `0x1E20000`,
`$MARKS3N` `0x1E20400`.

## 3. The fragment `src/95_nucleus3.wat` and its exports

- `n_init()`: `row3 ← −1`, `refusals3 ← 0`, `mark_count3n ← 0`, `cpp3n ← 1.0`, `t3n ← 0`,
  `binding3 ← 0.0`, `ledger_count ← 0`.
- `n_assemble(z i32, a i32) → i32`: scan the rows in order for `Z = z` and `A = a`. None:
  `refusals3 ← refusals3 + 1`, nothing else changes, return 0 (the table does not declare it).
  Found: `row3 ← k`;
  `binding3 ← (((f64(Z) · M_H) + (f64(A − Z) · m_n)) − mass_u) · u_mev`; post
  `(tier 3, dir 1, quantity binding3, t = t3n, price = cpp3n)` to the shared ledger (the
  32-byte row of `SPEC.md` §6 written directly, as S1 and S2 do; `ledger_count` bumped);
  return 1. A refused assemble clears nothing: the carried nucleus and its marks stay. Marks
  are rewritten only by `n_frame`.
- `n_set_view(cpp f64)`.
- `n_frame(n i32) → i32`: the frame asks for the inside of the nucleus iff a nucleus is
  carried and `(4.0 · cpp3n) <= radius_fm` (its radius spans at least four pixels). Then
  `refusals3 ← refusals3 + 1`; the rung has no fine law and stays coarse. With no nucleus
  nothing is refused. Then
  `t3n ← t3n + n`; `$n_marks`; returns `mark_count3n`.
- Getters, each returning the sentinel when `row3 = −1` (`−1` for i32, `0.0` for f64):
  `n_z`, `n_a`, `n_spin2` (i32); `n_mass`, `n_radius`, `n_binding` (f64);
  `n_binding_per_nucleon` (`binding3 / f64(A)`; `0.0`, with no division, when `row3 = −1`). Always: `n_refusals → i32`, `n_t → i64`,
  `n_marks_digest → i64` (FNV-1a over MARKS3N `[0, mark_count3n · 52)`).

**Marks.** `mark_count3n ← 0`; if `row3 = −1` nothing is written. Otherwise one record
(`SPEC.md` §7): kind 7 (Sphere); `pos = (0, 0, 0)`; `size = (r, r, r)`, `r = f32(radius_fm)`;
`aux = (f32(mass_u), f32(f64(Z)), f32(f64(spin_2) · 0.5))`; `rgba = (255, 255, 255, 255)`;
`angle`, `detail` and `variant` zero; `tag = 1`; `flags = 7` (bit 0 pin, bit 1 coarse, bit 2 DECLARED: the first use of bit 2;
`holon_draw::Instance::pack_as` writes bits 0 and 1, and the referee ors in bit 2).

## 4. The referee

`holon-kernel-ref` gains a dependency on `holon-chem` and `src/nucleus3.rs`: `table_bytes()`,
`Kernel3n` (the mirror), `examples/pin3n.rs` (writes `kernel/src/96_table3n.wat` and
`kernel/pins3n.json`), `tests/kernel3n_ref.rs`.

## 5. The scripts

- **all3n**: `n_init`; for each row `k = 0..9`: `n_assemble(Z_k, A_k)`; `n_frame(1)`. Pinned
  after each: every getter, the marks digest and count. At the end: the ledger bytes.
- **fence3n**: `n_init`; `n_assemble(2, 3)`; `n_frame(1)`; `n_assemble(92, 238)`;
  `n_assemble(6, 12)`; `n_frame(1)`; `n_set_view(0.01)`; 5 × `n_frame(1)`; `n_set_view(0.5)`;
  `n_frame(1)`; `n_assemble(1, 1)`; `n_frame(1)`; `n_set_view(0.01)`; `n_assemble(6, 13)`;
  `n_frame(1)`. Pinned after each call that returns a value (every `n_assemble` and
  `n_frame`, 15 calls): `n_z`, `n_a`, `n_refusals`, the ledger count, the marks digest and
  count. `n_refusals` ends at 10.
