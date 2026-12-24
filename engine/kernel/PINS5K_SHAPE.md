# kernel/pins5k.json: the shape (written by `crates/holon-kernel-ref/examples/pin5k.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
A count of steps, a bin's two counts, a call's return and the lean are decimal text, `D`. Other integers are JSON
numbers. Arrays keep the order given. `pin5k` runs under `--release` only and every script on a new mirror of the
walk's size (`holon_kernel_ref::water5::Mirror::new_walk`, the bench in `water5::bench`, the scripts in
`water5k`). `pin5k --print` writes nothing. The contract is `engine/kernel/briefs/BENCH.md`, B10 and B11.

`pin5k` writes a second file, `src_s5k/9j_table5k.wat`: the ice table of B3 as one data segment at `$KICE5`,
its first 1,328 bytes, 32 to a line (the rest of the table's 4,096 bytes are zero and are not written).

```
{
  "tier": "S5k", "brief": "engine/kernel/briefs/BENCH.md",
  "ice": { "fnv": H, "cells": [5, 10, 3], "molecules": 1200, "seed": H, "turns": 20000,
           "lean_turns_kept": int, "lean": [ D x 3 ] },
  "column": { "side": H, "rise": H, "head": H },
  "dt": H,
  "call_fields": [ "ret", "why", "refusals", "init_refusals", "state", "kdig", "epot", "ekin",
                   "heat0", "heat1", "heat2", "heat3", "held" ],
  "zone_fields": [ "on", "n", "dof", "lo", "hi", "t0", "tau", "heat", "tz" ],
  "bin_fields": [ "n", "dof", "ke" ],
  "refused": [ [ int, int, int ] x 26 ],
  "scripts": [ S x 6 ]
}
```

- `ice.fnv` is the FNV-1a 64 of the table's 4,096 bytes, the fifth argument of `k_column`. `ice.lean` is the sum
  of every hydrogen's bond on the closed lattice of 5 by 10 by 3 cells, in whole numbers of `(a/2, b/6, c/16)`;
  `lean_turns_kept` is the number of turns of B3 (d) that were kept.
- `column` is the scripts' column: its side, the height of a cell and the room past each end, in ångströms.
- `dt` is the step, 0.0025 ps.
- `refused` is `refuse`'s refused calls: the call's number from 1, its return and its code (B9).

## A script

```
S = { "name": str, "ops": int, "ops_fnv": H,
      "calls": [ [ D, int, int, int, H, H, H, H, H, H, H, H, H ] x ops ],
      "read": R }
R = { "n5": int, "scene5": int, "side5": H, "floor5": H, "ceil5": H, "temp": H, "count": D, "hold": int,
      "zones": [ [ int, int, int, H, H, H, H, H, H ] x 4 ],
      "knb": int, "kblo": H, "kbw": H,
      "bins": [ [ D, D, H ] x knb ] }
```

- `ops_fnv` is the FNV-1a 64 of the script's calls as text (`water5k::ops_text`): each call its name and its
  arguments, integers in decimal and doubles as their 64 bits in `0x` and 16 hex digits, the calls joined by
  `;`. The gate writes the same text from its own list and reads it against this.
- A call's record, read after the call, in `call_fields`' order: its return widened to 64 bits (0 where the
  kernel's call returns nothing); `k_why`; `k_refusals`; `m_init_refusals`; `m_state_digest`; `k_digest`;
  `m_e_pot`; `m_e_kin`; `k_heat(0)` to `k_heat(3)`; `k_held`.
- `read` is the script's last state: the header's `n5`, `scene5`, `side5`, `floor5` and `ceil5`; `m_temp`;
  `k_count`; the hold's word; the four zones in `zone_fields`' order; the bins' count, floor and width; and the
  first `knb` bins in `bin_fields`' order.

The scripts, in order: `col2`, `zone3`, `two3`, `film6`, `col10`, `refuse` (B11).
