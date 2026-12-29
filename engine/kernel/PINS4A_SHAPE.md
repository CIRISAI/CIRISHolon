# kernel/pins4a.json: the shape (written by `crates/holon-kernel-ref/examples/pin4a.rs`)

One JSON object, `{ "s4a": P, "s4k": P }`: the pins of the two modules of `briefs/NITROGEN.md`. `s4a` is
`kernel_s4a.wasm`'s, in the form of `pins4h.json` (`PINS4H_SHAPE.md`), and its referee is `lim4.rs` within `S4A`.
`s4k` is `kernel_s4k.wasm`'s, in the form of `pins4b.json` (`PINS4B_SHAPE.md`), and its referee is `wide4.rs` within
`S4K`. A script starts on a fresh module, and a record is written after every call: 89 fields in the first, 79 in the
second.

## What differs from the older shapes

- **The words of a nucleus.** 7 protons in 14 nucleons stand. 6 and 9 protons are refused with 2, as they were, and
  7 in fewer than 7 nucleons or in more than 512 with 1.
- **Stage 0** is longer: the Boys table, the older shells' numbers as they were, then nitrogen's. 18,119 numbers in
  the first module, whose first 17,940 are S4h's; 11,675 in the second, whose first 11,615 are S4b's. So on a call
  with no nitrogen every field but the digest of stage 0 is the older tier's.
- **The start** gives nitrogen's 1s and 2s two electrons each and every 2p function one.
- **The element** of a nucleus is 0, 1 or 2 for the charges 1, 8 and 7.

## The scripts

| pins | script | records | what it holds |
|---|---|---|---|
| `s4a` | `lone` | 20 | an N2 at 2.0851240 bohr in the four spaces, by second order |
| `s4a` | `mixed` | 28 | a hydrogen, a nitrogen and an oxygen out of line: three spaces by second order, aug-cc-pVQZ by the mean field |
| `s4a` | `pair` | 12 | place 302 in aug-cc-pVDZ, both ways, and with its sides exchanged |
| `s4a` | `next` | 6 | an N2 beside an H2 by `h_pair` |
| `s4a` | `refuse` | 19 | 6 and 9 protons, too few nucleons and too many, a third side, an odd electron, and two N2 in STO-3G, 14 filled orbitals for 12 |
| `s4a` | `place` | 6 | place 302 by `h_pair` |
| `s4k` | `lone` | 10 | the N2 in STO-3G and in aug-cc-pVDZ, to the triples |
| `s4k` | `mixed` | 12 | the three elements in both spaces |
| `s4k` | `pair` | 13 | place 302 in STO-3G, both ways, and with its sides exchanged |
| `s4k` | `refuse` | 17 | the same words; three N2 in STO-3G, 21 filled orbitals for 15 |
| `s4k` | `place` | 7 | place 302 in aug-cc-pVDZ, both ways, to the triples |

`gate4a.mjs --small` leaves the two `place` scripts to a quiet machine.

## The tables

`src_s4a/98b_table4a.wat` is 98,768 bytes at `0x7002000`, `src_s4k/98b_table4k.wat` 7,584 bytes. The index parts stand
where the older tables have them; the older place of a part that grows holds 0. Behind them stand, from the start:

| what | in S4a | in S4k | form |
|---|---|---|---|
| the declared numbers of the shells, hydrogen's and oxygen's as they were, then nitrogen's | `0x16590` | `0x1590` | 432 and 140 f64 |
| the electrons that a shell's functions take at the start | `0x17310` | `0x19F0` | 2 f64 a shell |
| the shells: the order, the functions along the radius, the Gaussians, the first number | `0x17A40` | `0x1BB0` | 4 i32 a shell, 115 and 28 |
| the shells of a space's hydrogen, oxygen and nitrogen: the first, how many | `0x18170` | `0x1D70` | 2 i32, 12 and 6 |

`PARTS_A` of `lim4.rs` and `PARTS_K` of `wide4.rs` hold these places.
