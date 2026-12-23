# kernel/pins5r.json: the shape (written by `crates/holon-kernel-ref/examples/pin5r.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits; every FNV or i64 digest is the same form over its u64; integers are JSON
numbers; `H` below means such a string; `hex` is lowercase hex with no separators. Arrays keep the order given.
`pin5r` runs under `--release` only and every script on a fresh `Mirror` (`holon_kernel_ref::water5`, scripts in
`water5r`). `pin5r --print` writes nothing. The contract is SPEC_S5 Amendment 18 as Amendments 19 and 20 settle it.

```
{
  "profile": "release",
  "fence5r": [ F x 2 ],                    // fence5r(1), fence5r(2)
  "free5":   U,
  "floor5":  U,
  "rescue5": [ X x 4 ]                     // rescue5(1, 1), rescue5(1, 2), rescue5(2, 1), rescue5(2, 2)
}
```

## fence5r (gates R1, R3, R4)

```
F = { "k": int, "set_ret": int, "refused_ret": int,
      "recs": [ { "ret": int, "n": int, "live": int, "init_refusals": int, "refusals": int, "across": int,
                  "fine": int, "skip": int, "transitions": int, "ledger_count": int, "state": H, "marks": H,
                  "count": int, "f5": H, "rule": int, "work": H } x 9 ],
      "ledger": hex, "f5": H, "work": H, "bound": H, "referee": T }
```

- The script is `fence5`'s nine calls that return (`PINS5_SHAPE.md`): `m_init(4, 0)`, `m_init(1, fnv1 ^ 1)`,
  `m_init(2, 0)`, then six `m_frame` under the frames of Amendment 18 item 4. `m_set_rule(k)` follows the third
  init and returns `set_ret`; `m_set_rule(0)` follows the first `m_set_frame` and returns `refused_ret`.
- A record is `fence5`'s after the call, with `rule` (`m_rule`) and `work` (`m_work`).
- `ledger`: the ledger's rows after the last call, 32 bytes each. `f5`: the digest of F5. `work`: `m_work` after
  the last call. `bound`: `B` of Amendment 18 item 6, formed by the referee in this run. `referee`: the terms `T`
  below.
- The gate compares `k`, `set_ret`, `refused_ret`, `recs`, `ledger`, `f5` and `work` by bits (R1) and reads
  `|m_work| <= B` with `B` this `bound` (R4).

## free5 and floor5 (gate R1; the unframed half of R5's ratios)

```
U = { "states": [ H x 512 ], "wander": H, "ekin": H, "epot": H, "energy": [ H x 513 ] }
```

- `free5`: `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 512 × `m_frame(1)`. `floor5`: the same with
  `1.0e-10` added to the `x` of R5's site 0 after `m_set_bath`.
- `states`: the state digest after every frame. `wander`, `ekin`, `epot`: `m_wander`, `m_e_kin`, `m_e_pot` after
  the last. `energy`: `m_e_pot + m_e_kin` at the start and after every frame; the gate does not compare it (R5's
  read line quotes its ends).

## rescue5 (gates R1, R3, R4, R5)

```
X = { "k": int, "p": int, "set_ret": int, "cz": H, "centre": [ H, H ], "half": H, "S": [ int … ], "halt": int,
      "frames": { "state": [ H ], "rows": [ int ], "fnv": [ H ], "work": [ H ], "wander": [ H ], "fine": [ int ],
                  "skip": [ int ], "transitions": [ int ], "refusals": [ int ], "across": [ int ], "live": [ int ],
                  "maxdeg": [ int ], "marks": [ H ], "count": [ int ], "fu": [ H ], "uu": [ H ], "ratio": [ H ] },
      "ratio0": [ H x 512 ],
      "window_coarse": int, "window": { "state": [ H x 64 ], "transitions": [ int x 64 ] },
      "window_rows": int, "window_fnv": H,
      "last_state": H, "last_coarse": int, "last_rows": int, "last_fnv": H,
      "work": H, "work_sum": H, "bound": H,
      "referee": { "true0": H, "true": [ H ], "true_end": H, "energy_end": H, "coarse": [ int ],
                   "t_fine": H, "t_true": H, "inside": H, "cc": H, "cf": H, "ff": H, "terms": T } }
```

- The script is Amendment 18 item 4's: `m_boot`; `m_init(1, fnv1)`; `m_set_rule(k)` (`set_ret`);
  `m_set_frame(cx, cy, cz, half)` with `cz` the mean `z` of the sites as `horizon5` takes it, `centre` `(cx, cy)`
  (`0.5·side` twice for `p = 1`; `0.25·side`, `0.75·side` for `p = 2`) and `half = 0.25·side`; then 512 frames, each
  `m_frame(1)` and `m_drain`; 64 × `m_advance(1)` and `m_drain`; `m_set_frame(0, 0, 0, +∞)`, `m_advance(1)`,
  `m_drain`.
- `S`: the molecules with every site inside the box after `m_set_frame`, ascending.
- `halt`: −1, or the frame whose `m_frame` holds a cell conversion outside `i32.trunc_f64_s`'s domain. Every array
  under `frames`, and `referee.true` and `referee.coarse`, holds one entry per frame read: 512 when `halt` is −1.
  Nothing after `frames` is read on a run that halts.
- `frames`, one entry per frame, after the frame's `m_frame(1)`: `rows` and `fnv`, the count the frame's `m_drain`
  returns and the FNV-1a of those rows' bytes; then, after the drain, `state` (the state digest), `work`
  (`m_work`), `wander` (`m_wander`), `fine`, `skip`, `transitions`, `refusals`, `across`, `live`, `maxdeg` (the
  kernel's counters), `marks` and `count` (the marks' digest and count), and `fu`, `uu`, `ratio` of Amendment 18
  item 4 against `free5` over `S`.
- `ratio0`: `ratio0(H)` for `H` 1 to 512, `floor5` against `free5` over this run's `S`.
- `window_coarse`: the coarse molecules before the first single step. `window`: the state digest and
  `m_transitions` after each of the 64. `window_rows`, `window_fnv`: the drain after them, as a frame's.
- `last_state`, `last_coarse`, `last_rows`, `last_fnv`: after the frame is opened and one step taken.
- `work`: `m_work` after the last step. `work_sum`: the sum from `0.0`, in order, of every drained row's
  quantity. `bound`: `B`, the referee's.
- The gate compares every field above `bound` by bits (R1), `ratio0` formed from its own `free5` and `floor5`, and
  reads R4 against `bound`. `referee` is the referee's own and is quoted in R5's read lines:
  - `true0`, `true`, `true_end`: `U_all + K_true` of Amendment 18 item 6 at the start, after every frame, and
    after the last step. `energy_end`: `m_e_pot + m_e_kin` after the last step, nothing then being coarse.
  - `coarse`: the coarse molecules after every frame.
  - `t_fine`, `t_true`, `inside`: over frames 17 to 512, the fine molecules' temperature, the mean temperature of
    the true kinetic energy and the mean number of molecules with every site inside the box.
  - `cc`, `cf`, `ff`: the smallest oxygen-oxygen distance over all frames between two coarse molecules of
    different elements, a coarse and a fine molecule, and two fine molecules (Å).

## T, the referee's terms of `B` and item 6's counts (not compared by the gate)

```
T = { "x": H, "n_in": int, "n_out": int, "ret_n": int, "ret_sum": H, "ret_max": H, "u_in_max": H,
      "near_min": H, "t_max": int, "delta_max": H, "over_bar": int, "shift_moved": int, "delta_over": int,
      "unmatched": int, "unmatched_over": int, "vel_split": int, "b_ret": H, "b_3": H, "b_k": H, "q_abs": H,
      "rows": int }
```

- `x`: `X`, the largest of the box side and every `|coordinate|` of R5 at every force pass under a rule. `n_in`,
  `n_out`: the `In` pairs and the `Out` pairs of the hand-overs. `ret_n`: the pairs that returned, each matched to
  the record of its leaving; `ret_sum` and `ret_max`: the sum and the largest of `|u_in − u_out|` over them;
  `u_in_max`: the largest `u_in`; `near_min`: the smallest site-site distance of a returned pair; `t_max`: the
  most steps a pair was skipped; `delta_max`: the largest `δ`.
- Item 6's counts, each 0 in every pinned run (R0 (c)): `over_bar` (a returned pair past its own bar),
  `shift_moved` (its minimum image is not its record's), `delta_over` (`δ > 2^-31`), `unmatched_over` (an
  unmatched pair past `2^-50 + 2^-47·a`), `vel_split` (a coarse molecule whose sites do not hold its element's
  one velocity by bits at a force pass). `unmatched`: the `In` pairs with no record, and the records held when
  nothing is coarse at the close.
- `b_ret`, `b_3`, `b_k`: the three sums of `B`. `q_abs`: the sum of `|quantity|` over the rows posted under a
  rule, and `rows` their count.
  `B = b_ret + (n_in + n_out)·2^-50 + 2^-52·(b_3 + b_k + rows·q_abs)`.
