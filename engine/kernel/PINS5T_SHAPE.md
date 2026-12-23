# kernel/pins5t.json: the shape (written by `crates/holon-kernel-ref/examples/pin5t.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
An `h`, a register, a remainder, a book, a wall, a count of ticks and an address are decimal text, `D`: they are
64-bit integers and pass 2^53. Other integers are JSON numbers. Arrays keep the order given. `pin5t` runs under
`--release` only and every script on a new clock (`holon_kernel_ref::water5::clock`, the scripts in `water5t`).
`pin5t --print` writes nothing. The contract is `engine/kernel/briefs/CLOCK.md`, B11 and B12.

```
{
  "tier": "S5t", "brief": "engine/kernel/briefs/CLOCK.md",
  "water": [ H x 6 ], "even": [ H x 6 ],
  "c1": [ D x 3 ], "c2": [ D x 3 ], "c3": [ D x 3 ],
  "both_frames": { "hop": int, "edge": int },
  "call_fields": [ "ret", "why", "refusals", "digest" ],
  "row_fields": [ "reg0", "reg1", "reg2", "reg3", "reg4", "reg5", "rem", "book", "digit" ],
  "scripts": [ S x 13 ]
}
```

- `water` and `even` are the two rows of B11 in `c_law`'s order: `al_s`, `al_l`, `ell`, `c_s`, `c_l`, `t_m`.
- `c1`, `c2`, `c3` are the three addresses the scripts begin at.
- `both_frames`: the frames of the fold's `hop(A0, A1)` (66) and `edge(E0)` (128), the number of `c_tick(81)` in
  `both(hop)` and `both(edge)`.

## A script (tests C1, C2, C3, C5, C6)

```
S = { "name": str, "ops": int, "ops_fnv": H,
      "calls": [ [ D, int, int, H ] x ops ],
      "reads": [ R ] }
R = { "after": int, "ticks": D, "leaves": int,
      "rows": [ [ D x 8, int ] x 25 ], "walls": [ D x 6 ],
      "upper": [ [ int, int, D ] ],
      "fine_cells": int, "fine_fnv": H, "fine": [ D x fine_cells ] or null,
      "probe": [ [ int, int, H, H ] ],
      "row13_h": [ D x 27 ], "row13_ice": [ H x 27 ] }           // on front alone
```

- The 13 scripts are B11's, in this order: `cool(1/12)`, `cool(1/24)`, `cool(1/48)`, `front`, `deep`, `move`,
  `still`, `both(hop)`, `both(edge)`, `refuse`, `live(1)`, `live(2)`, `live(3)`.
- A script is a list of calls on a module that has made no call before. As text a call is its name and its
  arguments, an integer in decimal and a double as `H`'s digits without the quotes: `law` and its six doubles;
  `begin X Y Z f p fo kz u0`; `face s kind u`; `paint l j u`; `tick n`; `settle`; `place X Y Z f p`. The calls
  are joined by `;`. `ops_fnv` is the FNV-1a 64 of that text's bytes; the gate writes each script again from B11
  and reads its own text against it. `ops` is the number of calls.
- `calls[k]` is read after call `k + 1`: the call's return (a `c_tick`'s is 64 bits, so every return is `D`),
  then `c_why`, `c_refusals` and `c_digest`.
- `both(g)` holds the clock's calls alone: `deep`'s law, begin and two paints, then `c_tick(81)` once for each
  frame of the fold's script. The fold's own records beside them are `pins5w.json`'s.

## A read

A script is read after the calls B12 names: `cool` after its 5th, 7th and 11th call (the 2nd, 4th and 8th of its
ticks); `front` after each call from its 11th (tick 512) on, 60 reads; `deep` after each call from its 4th;
`move` and `still` after each call from the begin; every other script once, after its last call. `after` is the
number of calls made by then.

- `ticks` is `c_ticks` and `leaves` `c_leaves`.
- `rows[L − 2]`, `L` = 2 to 26: `c_reg(L, 0)` to `c_reg(L, 5)`, `c_rem(L)`, `c_book(L)`, `c_digit(L)`. A level
  that is not present reads 0 in its registers and digit; its `rem` and `book` are what earlier meshes left.
- `walls`: `c_wall(0)` to `c_wall(5)`.
- `upper`: every leaf above the finest block, by level and then `j`: `[L, j, c_h(L, j)]`. The refined cell of a
  block is no leaf and is not listed.
- The finest block: `fine_cells` is `27^p`; `fine_fnv` is the FNV-1a 64 of its cells' `h` in the order of `j`,
  eight bytes each, little-endian; `fine` is those `h` when the block has 729 cells or fewer, and `null` for a
  block of 19,683.
- `probe`: for the finest level and then each level above, its first leaf: `[L, j, c_temp(L, j), c_ice(L, j)]`.
- `row13_h` and `row13_ice`, on `front` alone: `c_h` and `c_ice` of the 27 cells of the row `jy = jz = 13`,
  `j = (13·27 + 13)·27 + jx`.

A read reads leaves only, so it changes no word of the clock: `c_refusals` is the same before and after it.
