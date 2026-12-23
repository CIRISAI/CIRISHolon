# kernel/pins5.json: the shape (written by `crates/holon-kernel-ref/examples/pin5.rs`)

One JSON object, written by hand (no serde). Every f64 is the string `"0x"` + 16 lowercase hex digits of its IEEE bits
(`f64::to_bits`); every FNV or i64 digest is the same form over its u64 (a gate prints an export's i64 through
`BigInt.asUintN(64, x)`); integers are JSON numbers; `H` below means such a string; `hex` is lowercase hex with no
separators. Arrays keep the order given. `pin5` runs under `--release` only and every script on a fresh `Mirror`
(SPEC_S5 §9: the gate re-instantiates the module before every script).

```
{
  "profile": "release",
  "table_fnv": H,                          // FNV-1a 64 over CONST5's 4096 bytes as written
  "const5": { "sinh": H, "cosh": H, "x6": H, "x12": H, "fnv0": H, "fnv1": H },          // CONST5 @0..@40
  "const5_report": { "sinh": {"dd": H}, "cosh": {"dd": H},
                     "x6": {"dd": H, "chain": H}, "x12": {"dd": H, "chain": H} },        // SPEC_S5 §1: reported, not asserted
  "regions": [ {"tier": "S0", "name": "HEAD0", "base": int, "end": int}, … ],           // S0 to S5 and SCR5, base ascending
  "scene0": hex,                           // SCENE0's 17,312 bytes (Amendment 7 item 3)
  "tables": { "rows5": hex, "m2_cutoffs": hex, "m2_two_coulomb": hex, "m2_no_bath": hex }, // CONST5 [64, 704), 640 bytes each
  "m2": { "scenes": [ M x 6 ], "tables": [ M x 3 ] },
  "quench5": { "init_ret": int, "f5_init": H,
               "chunks": [ {"steps": int, "state": H, "ekin": H, "epot": H, "temp": H} x 19 ],
               "end": { "rigid": [ H x 2160 ], "temp": H, "side": H, "floor": H, "ceil": H, "state": H, "f5": H } },
  "slab5_0": S, "slab5_1": S, "rows5": S,
  "framed5": { "init_ret": [int, int], "f5_init": [H, H], "cz": H, "frames": [ R x 32 ],
               "end": { "ledger_count": int, "ledger": hex, "asum": H, "bsum": H, "f5": H } },
  "m4": { "E": int },                      // Amendment 7 item 1
  "wall5": W, "wall5b": W,
  "fence5": [ F x 9 ], "fence5_end": { "ledger": hex, "f5": H },
  "report": { … }                          // the referee's own counts, not compared by the gate (below)
}
```

## The top-level fields

- `const5_report`: `dd` is the correctly rounded value (a double-double Taylor sum for `sin` and `cos` of the f64 half
  angle `(0.5·104.52).to_radians()`; exact integer arithmetic on the significand for the powers of `SIGMA/RC`);
  `chain` is the debug build's `__powidf2`: `x2·x4` for 6 and `x4·(x4·x4)` for 12, `x2 = x·x`, `x4 = x2·x2`.
- `regions`: every region of S0 to S5 from `SPEC.md` §3, `SPEC_S1.md` §3, `SPEC_S2.md` §3, `SPEC_S3.md` §1 and §2,
  `SPEC_S4.md` §1 and §2, SPEC_S5 §2 and Amendment 1 item 1 (`SCR5`), `end` exclusive. `HEAD0` is page 0's header,
  `[0, 928)` (S5's last field, `ekmean5`, at 920).
- `tables`: the 640 bytes of CONST5 `[64, 704)` (SPECIES5 then TERM5) of `rows5`'s rewritten table (also `wall5b`'s)
  and of M2's three refused tables, each the default table with one change: the LJ_SF row's cutoff `p2` made 5.5
  against COULOMB_SF's 6.0 (`m2_cutoffs`); a copy of the COULOMB_SF row as row 4 (`m2_two_coulomb`); the BATH row
  (row 3) zeroed (`m2_no_bath`). `rows5`: O charge `−0.8`, H `0.4`; COULOMB_SF `(1389.354576, 5.5)`; LJ_SF O-O
  `(3.0, 0.7, 5.5, x6, x12)` with `x6`, `x12` `(3.0/5.5).powi(6)`, `.powi(12)` on constant operands in the
  `--release` build; WALL `30.0`; BATH `(280.0, 0.3)`; every row DECLARED.
- `scene0`: SCENE0 as the referee builds it from `WaterMd::lattice`'s start, a 32-byte header and 144 rows of 120
  bytes; gate M2 compares the module's SCENE0 with it, header and row by row (SPEC_S5 Amendment 7 item 3).
- `m4.E`: the number of `framed5` steps at whose refresh the transition counter changed, counted by `Mirror`
  (`Report::trans_steps`); gate M4 reads `ledger_count ≤ 2·E` (SPEC_S5 Amendment 7 item 1). Gate M6 reads every
  dir-3 quantity of `fence5_end.ledger` and `framed5.end.ledger` by bits (Amendment 7 item 2).
- `m2`: `M = {"ret": int, "init_refusals": int}`. `scenes`: one fresh instance, `m_boot`, then `m_init(2, 1)`,
  `m_init(3, 1)`, `m_init(0, fnv0)`, `m_init(1, fnv1)`, `m_init(2, 0)`, `m_init(3, 0)`. `tables`: per table (in the
  order of `tables`, `rows5` excluded) a fresh instance, the 640 bytes written at CONST5 `+64`, `m_boot`,
  `m_init(1, fnv1)`.

## quench5

`m_boot`; `m_init(0, fnv0)`; `m_run(dt, tau, 1000)` × 6, 5, 8 with `(0.0005, 0.01)`, `(0.001, 0.1)`, `(0.0025, 0.5)`;
a chunk record after each call (`m_steps`, `m_state_digest`, `m_e_kin`, `m_e_pot`, `m_temp`); `m_swap_top`;
`end.rigid` = `m_rigid(m)`'s 15 f64 for `m = 0..143`, each read from ROW5 before the next call; `m_temp`; `m_side`;
`floor`, `ceil` from header bytes 656 and 664; `state` = `m_state_digest`; `f5` = FNV-1a 64 over F5 `[0, 72·n)`.
`f5_init` is the same FNV after `m_init` (Amendment 2 item 4).

## S (`slab5_0`, `slab5_1`, `rows5`)

```
{ "init_ret": int, "f5_init": H,
  "steps": [ {"ekin": H, "epot": H, "etest": H, "elf": H} x N ],    // after every m_advance(1)
  "states": [ H … ],                                                // m_state_digest
  "end": {"wander": H, "mom_peak": H, "mom_bound": H, "f5": H, "ledger_count": int} }
```

`N` = 2500, 2000, 64. `states` after every 50th step for `slab5_0` (50 entries) and `slab5_1` (40), after every step
for `rows5` (64). Getters: `m_e_kin`, `m_e_pot`, `m_e_test`, `m_energy`, `m_state_digest`, `m_wander`, `m_mom_peak`,
`m_mom_bound`. Scripts: `slab5_0` is `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 2500 × `m_advance(1)`.
`slab5_1` is `m_init(1, fnv1)`; 2000 × `m_advance(1)` (the default bath). `rows5` is `tables.rows5` written at CONST5
`+64`; `m_init(1, fnv1)`; 64 × `m_advance(1)` (the bath the row gives).

## framed5

`m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 16 × `m_frame(1)`; `m_init(1, fnv1)`;
`m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`, `cz` the 144 oxygen `z` of R5 after the second `m_init` summed from
0.0 in ascending molecule order, then divided by 144.0; 16 × `m_frame(1)`.

```
R = { "ret": int, "state": H, "ekin": H, "epot": H, "work": H, "elf": H, "wander": H, "fine": int, "skip": int,
      "transitions": int, "refusals": int, "across": int, "live": int, "maxdeg": int, "marks": H, "count": int }
```

after every `m_frame(1)`: `frames[0..16)` the unframed run, `frames[16..32)` the framed run. `ret` is `m_frame`'s
return; `marks` is `m_marks_digest`; `count` is `mark_count5`. `end.asum`, `end.bsum` from header bytes 896 and 904;
`end.ledger` the `ledger_count` × 32 bytes from `0x10000`.

## W (`wall5`, `wall5b`)

```
{ "init_ret": int, "f5_init": H, "epot0": H,
  "steps": [ {"state": H, "epot": H, "ekin": H, "pz": H} x 8 ],
  "end": {"f5": H} }
```

`m_boot`; `m_init(3, 0)`; `m_set_bath(0, 300.0, 0.5)`; 8 × `m_advance(1)`. `epot0` = `m_e_pot` after `m_init(3, 0)`;
`pz` = `Σ_s MASS[k]·v_z` from 0.0, sites ascending, read from V5. `wall5b` writes `tables.rows5` at CONST5 `+64` first.

## F (`fence5`)

```
{ "ret": int, "n": int, "live": int, "init_refusals": int, "refusals": int, "across": int, "fine": int,
  "skip": int, "transitions": int, "ledger_count": int, "state": H, "marks": H, "count": int, "f5": H }
```

after each call that returns: `m_init(4, 0)`, `m_init(1, fnv1 ^ 1)`, `m_init(2, 0)`, then the six `m_frame` calls of
SPEC_S5 §9 (`m_set_frame` returns nothing and is not recorded). `ret` is the call's return; `count` is
`mark_count5`. Before a scene is loaded (`n = 0`), `state` and `marks` are FNV-1a 64 of the empty range,
`0xcbf29ce484222325`, and `f5` the same. `fence5_end.ledger` is the ledger bytes after the last call.

## report (not compared by the gate)

`shake_max_sweeps` (the largest sweep count of one `$m_shake` call over all scripts), `shake_cap_hits` (calls that ran
all 200 sweeps), `round_ties` (`$m_round` arguments whose fraction is exactly ±0.5), `ledger_peak` (per script, the
largest `ledger_count`), `list_misses` (0: the shadow list was complete at every force pass), `list_rebuilds`,
`moved_peak2` (H: the largest squared oxygen displacement from its listing at a pass that kept the list),
`wall_passes` and `force_passes` (per script), `max_calls`, `ekmean_sums`. `Report::trans_steps` is not in `report`;
`framed5`'s is `m4.E`.
