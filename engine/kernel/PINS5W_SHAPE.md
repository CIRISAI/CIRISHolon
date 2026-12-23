# kernel/pins5w.json: the shape (written by `crates/holon-kernel-ref/examples/pin5w.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits; every FNV or i64 digest is the same form over its u64; integers are JSON
numbers; `H` below means such a string. An address and a count are decimal text, `D`: an address's integers pass
2^53 and a count is two 64-bit words. Arrays keep the order given. `pin5w` runs under `--release` only and every
script on a fresh `Mirror` of the walk module's sizes (`holon_kernel_ref::water5`, the fold in `water5::walk`,
the scripts in `water5w`). `pin5w --print` writes nothing. The contract is `engine/SCAFFOLD.md` §15.8 and SPEC_S5
Amendment 26 as Amendments 27 and 28 settle it.

```
{
  "profile": "release",
  "side": H, "e": H, "cz": H,
  "gen": { "closes": int, "live": int, "in_elements": int,
           "columns": [ int x 81 ], "cells": [ int x 324 ], "g": [ D x 25 ] },
  "frame_fields": [ str x 21 ],
  "scripts": [ S x 20 ],
  "refuse": [ [ int, int, int, H ] x 76 ]
}
```

## The record (gates W1, W5, W6)

- `side` is `m_side()` of scene 6, `e` is `side / 9.0`, `cz` is `m_walk_cz()`: the same after every script's
  beginning.
- `gen`: the generator's record, read after `m_walk_begin(A0)`. `closes` is `closes5` when it was taken (4);
  `live` the elements alive and `in_elements` the molecules in one; `columns[c]` the record's rows in column
  `c = 9·iy + ix`; `cells[c]` the record's molecules with their home in cell `c`; `g[L − 3]` is `G_L` for `L` = 3
  to 27.

## A script (gates W1, W3 to W7)

```
S = { "name": str, "kind": str, "a": [ D x 3 ], "b": [ D x 3 ],          // "b" on a hop alone
      "ops_fnv": H,
      "begin": { "ret": int, "addr": [ D x 3 ] },
      "looks_n": int, "looks_fnv": H,
      "frames": [ [ 21 values ] ],
      "places": [ { "before": int, "ret": int, "n": int, "bank": int, "bank_digest": H, "touched": int,
                    "walk": H, "legs": int, "work": H, "ground": [ H x 3 ], "addr": [ D x 3 ] } ],
      "counts": [ { "after": int, "addr": [ D x 3 ], "levels": [ [ D … ] x 27 ] } ],
      "ref": { "r": H, "reach_fine": H, "passes": int, "visited": int, "skip_shadow": int, "walk_miss": int,
               "rest_moved": int, "ret_neq": int, "live0": int, "in_elements0": int, "outside_most": int,
               "bank_most": int, "n_most": int, "n_least": int, "fine_most": int } }
```

- The 20 scripts are Amendment 26 item 11's but `refuse`, in its order: `home` at `A0`, `A1`, `A2`, `A3`; `walk`
  at `A0`, `A2`, `A3w`; `cross` at `A0`, `A2`; `hop` at `(A0, A1)`, `(A0, A0z)`, `(A0, A4)`, `(A0, A3)`,
  `(A3, A0)`, `(A0, A0 + (3, 0, 0))`, `(A2, A2 + (3, 0, 0))`; `stay` at `A0`, `A3`; `edge` at `E0`, `E2`. `name`
  is the kind and its addresses: `hop(4,4,0;13,4,0)`. `a` is the address `m_walk_begin` takes and `b` a hop's
  other place.
- Every script begins `m_boot; m_init_m(6, fnv1); m_set_rule(3); m_set_guard(side5 / 9.0); m_walk_begin(a)`:
  `begin.ret` is that last call's return (1) and `begin.addr` the three `m_walk_addr` after it.
- The calls after the beginning are one program of five calls: a look at `(u, v)`, a frame, the frame away, a
  placement, the counts. As text it is the calls joined by `;`, a look `L<u>,<v>`, a frame `F`, away `A`, a
  placement `P<X>,<Y>,<Z>` and the counts `C`: `L512,512;F;A;P13,4,0;C`. `ops_fnv` is the FNV-1a 64 of that
  text's bytes; the gate writes the program again from item 11 and reads its own text against it. Every script
  but `edge` ends with the counts; `edge` reads them after its look and after each eighth frame.
- A look at `(u, v)` is `m_walk_look((u / 1024.0)·e, (v / 1024.0)·e, cz, half)` with `half = side / 12.0`.
  `looks_n` is the script's looks and `looks_fnv` the FNV-1a 64 over, look by look, the four f64 the call hands
  `m_set_frame` (`fcx`, `fcy`, `fcz`, `fhalf`, read from the header after the call), little-endian.
- `frames`: after each `m_frame(1)`, the 21 values in `frame_fields`' order: `state` (`m_state_digest`), `walk`
  (`m_walk_digest`), `marks` (`m_marks_digest`), `work` (`m_work`), `ground_x`, `ground_y`, `ground_z`
  (`m_ground`), `e_kin`, `e_pot`, `n` (`m_n`), `live`, `fine`, `skip`, `transitions`, `refusals`, `across`,
  `span_x`, `span_y` (`m_walk_span`), `touched` (`m_walk_touched`), `rows` (the ledger's rows before the drain)
  and `rows_fnv` (their bytes' FNV-1a 64). Digests and f64 are `H`; the rest are numbers. `m_drain` follows the
  record.
- `places`: after each `m_walk_place`, `before` the frame that follows it (1-based), `ret` its return, then
  `m_n`, `m_walk_bank`, `m_walk_bank_digest`, `m_walk_touched`, `m_walk_digest`, `m_walk_legs`, `m_walk_work`,
  the three `m_walk_ground` and the three `m_walk_addr`.
- `counts`: a read of every `m_walk_count(L, j, w)` in the order `L`, `j`, `w`, 1,424 words. `after` is the frames
  taken before it and `addr` the focus it was read at. `levels[L − 1]` holds level `L`'s composites' counts, each
  the two words as one number in decimal text: 36 at level 1, 27 at levels 2 to 26, 1 at level 27. A level whose
  composites all read one count is written as that one count alone.
- `ref` is the referee's own (Amendment 26 item 13; Amendment 28 item 2), in the forms of `PINS5M_SHAPE.md`'s
  `G`. `r` is that file's `reach_pair` and `reach_fine` its `reach_fine`: over the framed force passes after
  `m_walk_begin` returns (`passes` of them), the largest `|dx|` or `|dy|`, by the minimum image from the frame's
  centre, of the oxygen of a molecule in an evaluated pair, and of a fine molecule's oxygen (Å). `visited`,
  `skip_shadow`, `walk_miss`: `G`'s, from the scene's start; `rest_moved`: the sites coarse before and after a
  step that moved (0); `ret_neq`: the returned pairs inside a leg whose `u_in` is not `u_out` by bits (0); `live0`,
  `in_elements0`: the record's elements and the molecules in one, right after the beginning; `outside_most`: the
  most stacks the referee held outside the window; `bank_most`: the most of them not their generated form, which
  is the most the kernel banks; `n_most`, `n_least`: the window's molecules after a placement; `fine_most`: the
  most fine molecules after a frame.
- The gate compares by bits everything above `ref` against the walk module (W1). W3 and W4 compare the
  kernel's own records across scripts. W5 adds the children of each ancestor in its own integers. W6 reads
  `ref.r` against the seam's bar and the kernel's spans; W7 the placements' returns and the bank's counts.

## refuse (gates W1, W7)

One record after each of the 76 calls of item 11's `refuse`, on one instance: the call's return (0 for a call
that returns nothing: `m_boot`, `m_advance`), `m_walk_why`, `m_walk_refusals` and `m_walk_digest`. A frame's
return is `m_frame(1)`'s mark count, and `m_drain` follows it before the record. The gate counts the returns and
the codes by hand from item 11 beside these.
