# kernel/pins4n.json: the shape (written by `crates/holon-kernel-ref/examples/pin4n.rs`)

One JSON object in the form of `pins4l.json`: a script's name with its records, then `"calls"` with a call for every
record. An f64 and a digest stand as `PINS4L_SHAPE.md` has them, `H` below. The contract is
`engine/kernel/briefs/NATURAL.md`, B2 to B6. The referee is `lim4.rs` within `S4N`, with `nat4.rs` and `amps4.rs`.

A script starts on a fresh module, whose space is aug-cc-pVDZ and whose reach is 1. A record is written after every
call.

## K, a call

The calls are those of `PINS4L_SHAPE.md`, on the same nuclei. Two differ, and two are new.

- **`["b_reach", k]`**: 0 the mean field, 1 second order, 2 CCSD, 3 CCSD(T); under 0 is 0, past 3 is 3.
- **`e_solve`, `p_solve`, `t_solve`, `t_bend` and `e_bent`** go as far as the reach. `l_pair` and `l_third` stay at
  second order.
- **`["d_pair"]`**, `d_pair() -> i32`: `p_solve(4)` in aug-cc-pVTZ to reach 3, whatever `b_basis` and `b_reach` have
  set, on the nuclei of `p_atom`. It adds 5 to the solves. The space, the reach and the bar stand as they were. 1, or
  0 where it is refused.
- **`["d_bar", k]`**, `d_bar(k)`: the bar on an orbital's electrons, for the solves after it. 0, where a module
  starts, keeps every empty orbital. k from 1 to 60 keeps those that hold more than `2^-k`; under 0 is 0, past 60 is
  60. It returns nothing, and an init keeps it.

**The codes**: those of S4l, and three more ways to them.

| code | where |
|---|---|
| 5 | `d_pair` with no nucleus on a side |
| 11 | a reach past 1 and over 8 filled orbitals that are not frozen in a solve of the call, before the first one runs |
| 11 | over 180 kept orbitals |
| 13 | the amplitudes not settled in 100 cycles |

## R, the record after a call: 114 fields

Fields 0 to 88 are those of `PINS4L_SHAPE.md`, with the same reads. What differs stands here.

| place | field | read by | what it is |
|---|---|---|---|
| 7, 8 | steps 0, 1 | `b_steps(0)`, `(1)` | the last solve's steps of the mean field; the amplitudes' cycles, 0 under reach 2 |
| 9 | passes | `p_passes` | both, over the solves of the last list |
| 10 to 37 | level j k | `b_level(j, k)` | solve `j`, hartree: `k` = 0 the field, 1 second order over every empty orbital, 2 level 1 and `ecc - e2`, 3 level 2 and `et` (H each) |
| 89 | kept | `d_kept(0)` | the orbitals that the last solve kept, an f64 (H) |
| 90 | left out | `d_kept(1)` | the electrons in the orbitals that it left out (H) |
| 91 | e2 kept | `d_kept(2)` | second order inside the kept orbitals, in hartree (H) |
| 92 to 103 | part 0 to 11 | `d_part(k)` | below (H each) |
| 104 to 107 | stage 8 to 11 | `b_stage(k)` | the amplitudes' stages 0 to 3, S4b's 8 to 11 (H each) |
| 108 to 113 | stage 12 to 17 | `b_stage(k)` | the kept orbitals' stages, below (H each) |

`ecc`, `et` and `e2` are CCSD's correlation, the triples and second order, all in the kept orbitals.
**`d_kept(k) -> f64`** is of the last solve that stood, 0 where it did not go past reach 1, and any other `k` gives 0.

| `d_part(k)` | after `d_pair` |
|---|---|
| 0 | the step: `(part 1 + part 2) * 0.5` |
| 1 | the step as solved: `(s2 - s0) - s1` |
| 2 | the step in the pair's functions: `(s2 - s3) - s4` |
| 3, 4 | CCSD's share of parts 1 and 2: the same on `c` |
| 5 | the kept orbitals of solve 2, the pair |
| 6 | the electrons left out of solve 2 |
| 7, 8 | second order over every empty orbital, as solved and in the pair's functions: the same on `e` |
| 9, 10 | second order inside the kept orbitals, as solved and in the pair's functions: the same on `d` |
| 11 | 0 |

For the solve `j`: `sj = level j 3 - level j 1`, `cj = level j 2 - level j 1`, `ej = level j 1 - level j 0`, `dj` its
`e2`. The solves are A, B, AB, then A and B in the functions of both. All are in hartree but 5 and 6. A set of sides
that is the same as an earlier one takes its numbers, its `e2` with them.

- `d_part` keeps its numbers until the next `d_pair` that stands, and `l_part` its own until the next `l_pair` or
  `l_third`. Every init and `b_basis` takes both away, and `d_kept` with them.
- A refused call leaves `d_part` and `d_kept` as they were. A solve refused past its field leaves the stages that it
  laid.

## The stages

Stages 0 to 7 are `PINS4L_SHAPE.md`'s. The head of `nat4.rs` lays out the numbers of 12 to 17, and the head of
`amps4.rs` those of 8 to 11. A stage that the last solve did not reach has no bytes, and its digest is the FNV's own
start, `0xcbf29ce484222325`. Padding is 0 and stands in the digest.

| stage | what | stands from reach | numbers |
|---|---|---|---|
| 8 | the integrals the cycles read | 2 | `4(o·k)² + o³·k + o⁴` |
| 9 | the amplitudes | 2 | `o·k + o(o + 1)/2·k²` |
| 10 | the last cycle's rings | 2 | `3(o·k)²` |
| 11 | the energy of each set of the triples | 3 | `o(o − 1)(o − 2)/6 + o(o − 1)` |
| 12 | the density of the empty orbitals, both halves, by panels | 2 | `v4·v4` |
| 13 | the electrons of each of its orbitals, the fullest first | 2 | `v` |
| 14 | the kept orbitals over the functions, a row an orbital, the lowest level first | 2 | `k·st` |
| 15 | the levels that the amplitudes read: the filled, then the kept | 2 | `m` |
| 16 | the turned columns, a row a pair of orbitals | 2 | `np·nk4` |
| 17 | the turned integrals, the square that the amplitudes read | 2 | `np·sp` |

`k` is the kept orbitals, `m = o + k`, `np = m(m + 1)/2`, and `sp` is `np` rounded up to even. The other letters are
S4l's.

## The scripts

| script | records | what it holds |
|---|---|---|
| `deep` | 18 | `d_pair` of two H2 in general position, 46 functions; moved; turned |
| `pair` | 14 | the same two in aug-cc-pVDZ by `p_solve(4)` at reach 1, 2 and 3; `d_pair` from reach 2; `p_solve(3)` after it |
| `water` | 8 | one water in aug-cc-pVDZ at reach 2 and 3 |
| `small` | 20 | STO-3G: a water with H2 at reach 2 and 3, one kept in the last solve; two waters, refused at reach 3, 11, and solved at reach 1 |
| `bar` | 20 | two H2 in aug-cc-pVDZ at reach 3 over `2^-17`; over `2^-9`, which an init keeps; `d_pair` over it; over `2^-1` with none kept; and every one again |
| `older` | 9 | `l_pair` of two H2 and `l_third` of three |
| `refuse` | 63 | `d_pair` refused by 5, 7, 11 and 12; the ends of `b_reach` and of `d_bar`; nine H2 in STO-3G, 11 at reach 3 and solved at reach 1 |

152 records in all. Two waters in STO-3G freeze nothing and have 10 filled orbitals, over the amplitudes' 8. No
script meets 13, 14 or over 180 kept orbitals, and a pair of waters in aug-cc-pVTZ has 174.
