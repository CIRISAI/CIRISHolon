# kernel/pins5b.json and kernel/pins5b_h.json: the shape (written by `crates/holon-kernel-ref/examples/pin5b.rs`)

Two files, each one JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string
`"0x"` + 16 lowercase hex digits of its IEEE bits; every FNV or i64 digest is the same form over its u64; integers are
JSON numbers; `H` below means such a string; `hex` is lowercase hex with no separators. Arrays keep the order given.
`pin5b` runs under `--release` only and every script on a fresh `Mirror` (`holon_kernel_ref::water5`, scripts in
`water5b`). The contract is SPEC_S5 §10 as Amendments 13, 14 and 15 settle it.

`pin5b` with no argument writes `src_s5/9b_table5b.wat` (MOLTYPE5's default rows) and `pins5b.json`.
`pin5b --horizon` writes `pins5b_h.json` and nothing else; Amendment 13 item 8 puts that run after S5a's eight gates
and M8, M12, M13 and M9 are green on two runs and the plants of item 11 have run.
`pin5b --probe` writes nothing: it prints the framed half of `horizon5` frame by frame (Amendment 14 item 4,
Amendment 16 item 2; reported, gating nothing).

## pins5b.json

```
{
  "profile": "release",
  "moltype": hex,                          // MOLTYPE5's 672 bytes as 9b_table5b.wat ships them: 4 rows of 168
  "regions": [ {"tier": "S0", "name": "HEAD0", "base": int, "end": int}, … ],   // S5a's 53 and MTYPE5, MOLTYPE5; 55
  "tables": { "types5b_row0": hex,                                               // 168 bytes
              "refused_row1": {"row": 1, "bytes": hex}, "refused_row2": {"row": 2, "bytes": hex} },
  "scene4": { "recs": [ R4 x 15 ], "end": {"ledger": hex, "f5": H} },
  "types5": { "init_ret": int, "init_refusals": int, "f5_init": H, "ext": H, "types": [ int x 144 ],
              "steps": [ {"ekin": H, "epot": H, "etest": H, "elf": H, "temp": H, "state": H} x 64 ],
              "mid": {"rigid": [ H x 45 ], "wander": H, "mom_peak": H, "mom_bound": H, "f5": H},
              "cz": H, "frames": [ R x 6 ],
              "end": {"ledger_count": int, "ledger": hex, "f5": H} },
  "types5b": { "init_ret": int, "ext": H, "states": [ H x 8 ] },
  "refused": [ {"ret": int, "init_refusals": int} x 3 ],
  "alloc5": { "init_ret": int, "cz": H, "frames": [ {"ret": int, "live": int, "ncand": int} x 2 ],
              "calls": [ C x 24 ],
              "mode2": {"call": C, "framed": int, "mode": int, "bath_on": int, "frame_ret": int, "state": H,
                        "live": int, "transitions": int, "refusals": int, "ledger_count": int, "coarse": H,
                        "marks": H, "count": int} },
  "report": { … }                          // the referee's own counts, not compared by the gate (below)
}
```

## The top-level fields

- `moltype`: the four rows of Amendment 13 item 1, each 168 bytes: `nsites` i32 at 0, `ncons` i32 at 4, `flags` i32
  at 8, `species[4]` i32 at 16, `mass[4]` f64 at 32, `mass_total` f64 at 64, constraint `c` at `72 + 16c` as `a` i32,
  `b` i32, `d` f64. Row 0 is water, row 1 the diatomic, row 2 a three-site type of three unequal masses and bonds
  (item 2), row 3 is zero. The gate holds
  MOLTYPE5 on a fresh instance to these bytes (an added reading, under M13): a module whose shipped rows differ from
  the referee's is red before a script runs on it.
- `regions`: `pins5.json`'s 53 regions and the two of S5b, `MTYPE5` `[0x1E8F400, 0x1E8F640)` and `MOLTYPE5`
  `[0x1E8F900, 0x1E8FBA0)`, base ascending, `end` exclusive.
- `tables.types5b_row0`: water's row with `mass[2] = 1.5` and `mass_total` the sum from `0.0` of the three masses
  (`types5b`). `tables.refused_row1`: row 1 with its constraint 0 as `(1, 1, 1.2)`. `tables.refused_row2`: row 2
  with `nsites = 4`.
- `refused`: three fresh instances under `pins5.json`'s `tables.rows5` written at CONST5 `+64`: `refused_row1` at
  MOLTYPE5 `+168` then `m_boot`, `m_init_b(5, fnv1)`; `refused_row2` at MOLTYPE5 `+336` then `m_boot`,
  `m_init_b(5, fnv1)`; `refused_row1` at MOLTYPE5 `+168` then `m_boot`, `m_init(1, fnv1)`. Each entry is the init's
  return and `m_init_refusals`.

## scene4 (gate M12)

`m_boot`; `m_init_b(4, 0)`; `m_set_frame(9.4, 9.0, 0.5, 4.0)`; `m_frame(3)`; `m_set_frame(7.2, 18.3, 0.0, 1.0)`;
8 × `m_advance(1)`; `m_set_frame(9.4, 9.0, 0.5, 4.0)`; `m_frame(1)`. One record after each of the fifteen calls:

```
R4 = { "call": name, "ret": int, "n": int, "live": int, "init_refusals": int, "refusals": int, "across": int,
       "fine": int, "skip": int, "transitions": int, "ledger_count": int, "state": H, "marks": H, "count": int,
       "f5": H, "epot": H, "ekin": H, "work": H, "bath_on": int, "coarse": [int, int] }
```

`ret` is the call's return, 0 where it has none; `count` is `mark_count5`; `f5` is FNV-1a 64 over F5 `[0, 72·n)`;
`bath_on` is header byte 728; `coarse` is `m_coarse(0)`, `m_coarse(1)`. `end.ledger` is the `ledger_count` × 32 bytes
from `0x10000` after the last call. Beyond the pins the gate reads, from the kernel's own memory: the first molecule's
centre of mass against the ceiling at the start; at each of the eight coarse steps both `coarse` flags and `m_e_pot`
against `0.5·K_WALL·δ²` formed from the kernel's sites by bits; the two handover rows' quantities against Amendment
13 item 7's closure bound; the momentum change over the coarse steps less the wall's impulse against `m_mom_bound`;
`bath_on5` after every call; `m_work` against the ledger rows' left-to-right sum.

## types5, types5b (gate M13)

`types5`: `pins5.json`'s `tables.rows5` written at CONST5 `+64`; `m_boot`; `m_init_b(5, fnv1)`; 64 × `m_advance(1)`
with the bath the row gives; `m_rigid` of molecules 0, 2 and 4; `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`,
`cz` the 144 first-site `z` of R5 summed from `0.0` in ascending molecule order and divided by `144.0`;
6 × `m_frame(1)`. `types` is `m_type(m)` for `m = 0..143`; `ext` is header byte 888; a `steps` record follows each
`m_advance(1)` (`m_e_kin`, `m_e_pot`, `m_e_test`, `m_energy`, `m_temp`, `m_state_digest`); `mid.rigid` is the three
`m_rigid` records of 15 f64, each read from ROW5 before the next call; `frames` holds `PINS5_SHAPE.md`'s `R` after
each `m_frame(1)`. Beyond the pins the gate reads: one molecule of type 1 and one of type 2 past the floor at the
start; the largest constraint deviation after the steps and after the frames, under `1e-6`; the marks after each
frame by M7's reading with each molecule's own `nsites`; every site slot at or above a molecule's `nsites` in R5,
V5 and F5 as `+0.0`.

`types5b`: `tables.types5b_row0` written at MOLTYPE5; `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`;
8 × `m_advance(1)`; `states` is `m_state_digest` after every step. Row 0 is not water's by bits, so the lanes are not
taken and every molecule travels by its row.

Reading (viii) of M13, S5a's gates unchanged on S5b's module, is read by running `gate5.mjs` on the module inside
`gate5b.mjs`; its lines are relayed behind `  | ` and M13 is red unless its last line is `S5a kernel gates: 8/8`.

## alloc5 (gate M8)

`m_init(1, fnv1)` on a fresh instance (no `m_boot`); `m_set_bath(0, 300.0, 0.5)`; `m_set_focus(0.5·side, 0.5·side, cz)`;
`m_frame(1)`; twelve `m_alloc` calls; `m_frame(2)`; the same twelve; then `m_alloc(1, 216)`; `m_use_alloc`;
`m_frame(1)`. The twelve are kind 0 (`Ring`) with `budget = 72·j`, `j = 1..6`, then kind 1 (`Bits`) with the same
budgets. `frames` is, after `m_frame(1)` and after `m_frame(2)`, the return, `m_live` and the number of composites.

```
C = { "kind": int, "budget": int, "ret": int, "afine": H, "cand": H, "order": H, "draw": {"ret": int, "afine": H} }
```

`ret` is `m_alloc`'s return, the composites drawn fine; `afine` is FNV-1a 64 over the 144 `afine` bytes (MOL5
`+32m+24`, one byte a molecule); `cand` over CAND5 `[0, 48·ncand)`; `order` over ORDER5 `[0, 4·ncand)`. `draw` is
`holon_draw::alloc`'s `Ring` or `Bits` on `Mirror`'s candidates (`distance = dist`, `work`, `read`, in candidate
order): the count it takes and the digest of the `afine` bytes its selection gives the members. The gate fills
`draw` with the kernel's own `ret` and `afine`, so the comparison holds the kernel to `Mirror` and to the draw crate.
`mode2`: `call` is the `m_alloc(1, 216)` record; `framed`, `mode`, `bath_on` are header bytes 688, 692, 728 after
`m_use_alloc`; then after `m_frame(1)` its return, `m_state_digest`, `m_live`, `m_transitions`, `m_refusals`,
`ledger_count`, FNV-1a 64 over the 144 `coarse` bytes, `m_marks_digest`, `mark_count5`. Beyond the pins the gate
reads that the coarse molecules after the mode 2 frame are the members of an element with `afine = 0` at the
`m_alloc(1, 216)` call.

## report (not compared by the gate)

Per script (`scene4`, `types5`, `types5b`, `alloc5`): `shake_max_sweeps`, `ledger_peak`, `wall_passes`,
`force_passes`. Over all four: `shake_cap_hits`, `round_ties`, `list_misses`. `types5`: `past_floor` (the molecules
past the floor at the start, each with its type and depth), `dev_mid` and `dev_end` (the largest constraint deviation
after the steps and after the frames), `slots_zero`, `trans_steps`.

## pins5b_h.json (gates M5 and M5b)

```
{ "profile": "release", "frames": F, "cz": H, "S": [ int … ],
  "fu": [ H x F ], "uu": [ H x F ], "ratio": [ H x F ], "horizon": int, "halt": int,
  "states_u": [ H x F ], "states_f": [ H x F ],
  "drained": [ {"rows": int, "fnv": H} x F ], "work": H, "work_sum": H }
```

`horizon5` (Amendment 13 item 8, as Amendments 14 and 15 end it). The unframed half: `m_boot`; `m_init(1, fnv1)`;
`m_set_bath(0, 300.0, 0.5)`. The framed half, on a fresh instance: `m_boot`; `m_init(1, fnv1)`;
`m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`. The two advance together: one `m_frame(1)` each, then the framed
half's `m_drain`. `S` is the molecules with every site inside the frame's box at the framed half's start by
SPEC_S5 §5's test, ascending. For a frame `H` (index `H − 1`), with `o` a molecule's site 0, `F` the framed half
and `U` the unframed half: `fu(H) = sqrt(Σ_S |o_F(H) − o_U(H)|² / f64(|S|))` and
`uu(H) = sqrt(Σ_S |o_U(H) − o_U(0)|² / f64(|S|))`, each sum from `0.0` over `S` ascending with the term
`(dx·dx + dy·dy) + dz·dz`; `ratio(H) = fu(H) / uu(H)`.

Where the script ends, the first that comes:

- a crossing: `horizon` is the first `H` with `ratio(H) >= 1.0`, and `frames = max(16, horizon)`;
- a halt: the framed half's `m_frame` of frame `halt` holds a cell conversion outside `i32.trunc_f64_s`'s domain
  (a NaN, `x <= −2147483649.0` or `x >= 2147483648.0`; the kernel traps there). That frame is read from neither
  half and `frames = halt − 1`. A halt in frames 1 to 16 writes no file;
- 128 frames.

`horizon` is `-1` with no crossing in the frames read and `halt` is `-1` with no halt. Every array has `frames`
entries. `states_u`, `states_f` are `m_state_digest` after every frame of each half; the first 16 of each are
`framed5`'s, and the gate reads them against `pins5.json`'s. `drained[k]` is the ledger rows read before the
`m_drain` of frame `k + 1`: their count and FNV-1a 64 over their bytes. `work` is the framed half's `m_work` after
the drain of the last frame read; `work_sum` is the left-to-right sum from `0.0` of every drained row's quantity;
the gate reads the two equal by bits. The referee asserts every `fu`, `uu` and `ratio` it writes finite.

The gate runs the same two halves on two fresh instances and ends by the same rule, a trap of the framed half's
`m_frame` being its halt. It also prints, gating nothing, the framed half's `m_temp` after frame 16 and after the
last frame read, its largest over the frames read and its largest rise in one frame.
