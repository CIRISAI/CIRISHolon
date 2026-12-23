# kernel/pins5m.json: the shape (written by `crates/holon-kernel-ref/examples/pin5m.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits; every FNV or i64 digest is the same form over its u64; integers are JSON
numbers; `H` below means such a string; `hex` is lowercase hex with no separators. Arrays keep the order given.
`pin5m` runs under `--release` only and every script on a fresh `Mirror` (`holon_kernel_ref::water5`, scripts in
`water5m`). `pin5m --print` writes nothing. The contract is `engine/SCAFFOLD.md` §15.7 and SPEC_S5 Amendment 21 as
Amendments 22 and 23 settle them. S is `kernel_s5.wasm`'s sizes (144 molecules) and M is `kernel_s5m.wasm`'s
(1,296); the referee holds both as two sizes of one `Mirror`.

```
{
  "profile": "release",
  "refuse6": { "S": [ [int, int, int] x 3 ], "M": [ [int, int, int] x 3 ] },
  "fence5m": F,
  "lone5":   F,
  "free5":   U,
  "free6":   U,
  "floor6":  U,
  "rest5":   [ X x 2 ],                    // rest5(1), rest5(2)
  "mesh6":   [ X x 2 ],                    // mesh6(1), mesh6(2)
  "walk6":   X,
  "far6":    [ X x 2 ]                     // far6(1), far6(2)
}
```

## refuse6 (gate L1)

`m_boot`; `m_init_m(1, fnv1)`; `m_init_m(6, fnv1 ^ 1)`; `m_init_m(6, fnv1)`. Each triple is the call's return,
`m_n` and `m_init_refusals` after it. S refuses all three; M starts scene 6 at the third (Amendment 22 item 5).

## fence5m and lone5 (gates L1, L3, L4, L6)

```
F = { "set_ret": int, "guard_refused": int, "guard_ret": int,
      "recs": [ { "ret": int, "n": int, "live": int, "init_refusals": int, "refusals": int, "across": int,
                  "fine": int, "skip": int, "transitions": int, "ledger_count": int, "state": H, "marks": H,
                  "count": int, "f5": H, "rule": int, "work": H, "ground": [ H x 3 ], "guard": H } ],
      "ledger": hex, "f5": H, "work": H, "bound": H, "referee": { "terms": T, "mesh": G } }
```

- `fence5m` is `fence5r`'s nine calls that return under `m_set_rule(3)` (`set_ret`), with no guard: 9 records.
  `lone5` is Amendment 21's: `m_init(2, 0)`; `m_set_guard(1.0)` before the rule (`guard_refused`, −1);
  `m_set_rule(3)` (`set_ret`); `m_set_guard(1.0)` (`guard_ret`, 0); five frames: 6 records, the first after the
  init.
- A record is `fence5r`'s after the call, with `ground` (`m_ground(0)`, `m_ground(1)`, `m_ground(2)`) and `guard`
  (`m_guard`).
- `ledger`, `f5`, `work`, `bound`: as `PINS5R_SHAPE.md`'s `F`. `referee.terms` is that file's `T`; `referee.mesh`
  is `G` below.
- The gate compares everything above `bound` by bits (L1), reads the guard and the coarse counts of L3, the
  ground's readings of L4 on `recs[].ground`, and `|m_work| <= B` with `B` this `bound` (L6).

## free5, free6 and floor6 (gate L1; the unframed half of L5's ratios)

```
U = { "ret": int, "states": [ H x 512 ], "wander": H, "ekin": H, "epot": H, "energy": [ H x 513 ] }
```

- `free5` is `PINS5R_SHAPE.md`'s, on scene 1 (`ret` is `m_init`'s). `free6`: `m_boot`; `m_init_m(6, fnv1)` (`ret`);
  `m_set_bath(0, 300.0, 0.5)`; 512 × `m_frame(1)`. `floor6`: the same with `1.0e-10` added to the `x` of R5's
  site 0 after `m_set_bath`.
- `states`, `wander`, `ekin`, `epot`, `energy`: as `PINS5R_SHAPE.md`'s `U`.

## rest5, mesh6, walk6 and far6 (gates L1, L5, L5b, L6, L7)

```
X = { "name": str, "scene": int, "p": int, "rule": int, "init_ret": int, "set_ret": int, "guard_ret": int,
      "guard": H, "cz": H, "centre": [ H, H ], "half": H, "S": [ int … ], "halt": int,
      "frames": { "state": [ H ], "rows": [ int ], "fnv": [ H ], "work": [ H ], "wander": [ H ], "fine": [ int ],
                  "skip": [ int ], "transitions": [ int ], "refusals": [ int ], "across": [ int ], "live": [ int ],
                  "maxdeg": [ int ], "marks": [ H ], "count": [ int ], "fu": [ H ], "uu": [ H ], "ratio": [ H ],
                  "gx": [ H ], "gy": [ H ], "gz": [ H ], "outside": [ H ] },
      "ratio0": [ H … ],
      "far_reach": H, "far_count": int, "far_fnv": H,
      "window_coarse": int, "window": W, "window_rows": int, "window_fnv": H,
      "last": W, "last_coarse": int, "last_rows": int, "last_fnv": H,
      "work": H, "work_sum": H, "bound": H,
      "referee": { "true0": H, "true": [ H ], "true_end": H, "energy_end": H, "coarse": [ int ],
                   "t_fine": H, "t_true": H, "inside": H, "cc": H, "cf": H, "ff": H,
                   "fine_mean": H, "fine_most": int, "touched_mean": H, "touched_most": int, "ever_fine": int,
                   "dp_max": [ H x 3 ], "mesh": G, "terms": T } }
W = { "state": [ H ], "transitions": [ int ], "outside": [ H ], "work": [ H ], "fine": [ int ],
      "gx": [ H ], "gy": [ H ], "gz": [ H ] }
```

- `name` is the script's. `rest5(p)` is `rescue5(3, p)` on scene 1 with no guard, against `free5`. `mesh6(p)`,
  `walk6` and `far6(p)` are §15.7's on scene 6, against `free6`: `m_init_m(6, fnv1)` (`init_ret`);
  `m_set_rule(3)` (`set_ret`); `m_set_guard(side5/9.0)` (`guard_ret`, and `guard` is `m_guard` after it; on
  `rest5` no call is made and both read 0); `m_set_frame(cx, cy, cz, half)` with `half = 0.25·s`,
  `s = side5/3.0` on scene 6 and the side on scene 1, `cz` the mean `z` of the oxygens, `centre` `(cx, cy)`
  (`1.5·s` twice for `p = 1` and `1.25·s`, `1.75·s` for `p = 2` on scene 6; `rescue5`'s on scene 1). Then 512
  frames, each `m_frame(1)` and `m_drain`; 64 × `m_advance(1)` and one `m_drain`; `m_set_frame(0, 0, 0, +∞)`, one
  `m_advance(1)` and `m_drain`. `walk6` calls `m_set_frame(cx + f64(f)·(s/512.0), cy, cz, half)` before frame
  `f` = 0 to 511.
- `S`: the molecules with every site inside the box at the start. `halt`: −1, or the frame a run did not return
  from (every pinned run reads −1).
- `frames`: `PINS5R_SHAPE.md`'s columns, then `gx`, `gy`, `gz` (the three `m_ground` after the frame's drain) and
  `outside`: the FNV-1a of `R5` and then `V5` of the molecules outside the far set, ascending, in
  `m_state_digest`'s form; 0 where the run takes no far set (`rest5`, `walk6`).
- `ratio0`: on scene 6, `floor6` against `free6` over this run's `S` for `H` 1 to 512; empty on `rest5`.
- The far set (`mesh6`, `far6`): after frame 16 and its drain, the molecules whose oxygen's minimum image from
  `(cx, cy)` has `|dx|` or `|dy|` above `far_reach = 0.25·s + 2.0·(side5/9.0) + R_MOL`. `far_count` is their
  number and `far_fnv` the FNV-1a of their indices as little-endian i32. `far6(p)` then adds 0.25 to the `x` of
  every site of the set, and writes the set's `x` bytes back after the 64 single steps and their drain, before
  the box is opened. `mesh6(p)` moves nothing and pins the same set.
- `window_coarse`: the coarse molecules before the first single step. `window`: after each of the 64 single
  steps, the state digest, `m_transitions`, the outside digest, `m_work`, `m_fine` and the three `m_ground`.
  `window_rows`, `window_fnv`: the drain after them. `last`: the same eight readings after the frame is opened and
  one step taken (lists of one), with `last_coarse`, `last_rows`, `last_fnv`.
- `work`, `work_sum`, `bound`: as `PINS5R_SHAPE.md`'s.
- The gate compares every field above `bound` by bits against M (L1; `rest5` against S too). L5 and L5b read
  `ratio` at 16 and at 32 to 512 frames. L6 reads `work` against `work_sum` by bits, `ledger_count` in the
  window, `last_coarse` and `|work| <= bound`. L7 compares `far6(p)` with `mesh6(p)` from frame 17 on:
  `outside`, `work`, `rows`, `fnv`, `fine`, `transitions`, `gx`, `gy`, `gz`, in `frames`, `window` and `last`,
  each by bits, and reads `far_count >= 100` and the reach under `far_reach`.
- `referee` is the referee's own and is quoted in the read lines: `PINS5R_SHAPE.md`'s fields, then
  `fine_mean`, `fine_most` (the fine molecules a frame, frames 17 to 512), `touched_mean`, `touched_most` (the
  coarse molecules with a pair evaluated at the frame's last pass), `ever_fine` (the molecules fine at the end
  of any frame from the fourth on), and `dp_max`: per axis, the largest
  `|(p + ACCEL·m_ground + M_far·V_far) − p_0|` over the frames, the momentum the liquid and the ground hold
  together against the start's (`M_far` is 0 under rule 3).

## G, the referee's readings of the mesh (not compared by the gate; L0 (e) and (f) read them)

```
G = { "skip_shadow": int, "visited": int, "walk_miss": int, "rest_moved": int, "ret_neq": int,
      "reach_fine": H, "reach_pair": H, "reach_passes": int }
```

- `skip_shadow`: under rule 3, the pairs inside `R_MOL` of two molecules coarse now and at the last pass, which
  the kernel's walk does not visit. `visited`: the pairs inside `R_MOL` that are not those.
- Each 0 in every pinned run: `walk_miss` (a visited pair with no molecule fine now or at the last pass),
  `rest_moved` (a site coarse before and after a step whose `R5` or `V5` changed), `ret_neq` (a returned pair whose
  `u_in` is not `u_out` by bits).
- `reach_fine`, `reach_pair`: over the framed force passes from frame 17 on (`reach_passes` of them), the largest
  `|dx|` or `|dy|`, by the minimum image from the frame's centre, of a fine molecule's oxygen, and of the oxygen
  of a molecule in an evaluated pair (Å). L7 reads both under `far_reach`.

`T` is `PINS5R_SHAPE.md`'s.
