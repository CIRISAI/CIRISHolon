# The shape of `pinsl1.json` (written by `engine/crates/holon-kernel-ref/examples/pinl1.rs`; scripts of `SPEC_L1.md` section 8)

One JSON object. Every f64 is the string `"0x"` plus 16 lowercase hex digits of its IEEE 754 bits (the NaN input is
`"0x7ff8000000000000"`). Every digest is the same form over its u64. `n` below is a JSON number (modes, images, ids,
counts, returns, nslab, mind, maxd). A gate feeds the f64 bits as given, never recomputing an input.

**Digest.** FNV-1a 64 (offset `0xcbf29ce484222325`, prime `0x100000001b3`, `SPEC.md` section 7) over bytes appended in the
order stated, each f64 as its 8 bytes **little-endian** (`OUT` is the 8 f64 at `HEADL1 + 0x100`, 64 bytes, in index order).

**Order.** Arrays run in script order. All scripts run on one kernel after one `l1_init`, in the order trig, point, special,
corner, tests, base, base2, refuse. No script before `refuse` refuses anything: `refusals` is 0 when `refuse` begins.

```
{ "constants": { "<NAME>": H, .. },
  "trig":    { "xs": [H x 4096], "digest": H,
               "special_args": [H x 11], "special": [ [Hsin, Hcos] x 11 ] },
  "point":   { "points": [ [H,H,H] x 512 ], "settings": [ S x 4 ] },
  "special": { "mode": n, "images": n, "z": H, "p": [H,H,H], "points": [ [H,H,H] x 2 ], "out": [ [H x 8] x 2 ] },
  "corner":  { "mode": n, "images": n, "z": H, "p": [H,H,H], "points": [ [H,H,H] x 16 ],
               "photon": [ [Hq,Hre,Him] x 16 ], "sum_form": [ [Hq,Hre,Him] x 16 ], "out": [ [H x 8] x 16 ] },
  "tests":   { "points": [ [H,H,H] x 128 ], "grid": G, "ids": [0,100,2303], "modes": [ T x 2 ] },
  "base":    { "grid": G, "ids": [0,23,24,100,575,1000,2303,4607], "settings": [ B x 2 ] },
  "base2":   { "runs": [ { "grid": G, "ids": [..], "settings": [ B x 2 ] } x 2 ] },
  "refuse":  { "calls": [ K x 15 ], "refusals": n } }
```

- `constants`: the 26 constants of section 7 as bits, in the table's order (names below).
- `trig.xs`: the 4096 arguments `(g - 0.5) * 40`. `trig.digest`: over `(l1_sin(x), l1_cos(x))` for each `x` in turn, 16 bytes
  each. `special_args`: `0, +pi/4, -pi/4, +pi/2, -pi/2, +pi, -pi, +3, -3, +1e-9, -1e-9`; `special[i]` is `[sin bits, cos bits]`.
- `point.points`: the 256 uniform points then the 256 near points (one stream from the seed). They are the same bits for
  all four settings, so they are listed once. `point.settings` are `(mode, images)` = `(0,1), (0,4), (1,1), (1,4)`.
- `special`: `l1_set(z, p, images, mode)` as given, then `l1_point` at each of the two points; `out[i]` is `OUT` in full.
- `corner` (`SPEC_L1_AMEND1.md` section 2): `l1_set(z = 0.99, p = 0, images 1, mode 0)`, then `l1_point` at each of the sixteen
  points `l_a = PI - d u_a` (f64: `PI - d * u_a`), `d` = 1e-3, 1e-4, 1e-5, 1e-6 outer and `u` = (1,1,1), (1,0.5,0.25),
  (0.3,1,0.7), (0.2,0.6,1) inner; `out[i]` is `OUT` in full. `photon[i]` is the referee's `Loop1::photon(l)` (`q`, `ew.re`,
  `ew.im`; the amended step 4, not exported by the kernel); `sum_form[i]` is the same under `SPEC_L1.md`'s original step 4.
  `photon` and `sum_form` are read by LG8 only; LG1 compares `out`.
- `tests.points`: the first 64 uniform points then the first 64 near points. For each of `modes` (mode 2, then 3):
  `l1_set(z, p, images, mode)`, feed the 128 points (digest of `OUT` after each), then `l1_grid(tests.grid)` and
  `l1_base` for each id of `tests.ids`.
- `base`: for each setting `B` (mode 0 then mode 1, images 4): `l1_set`, `l1_grid(base.grid)`, `l1_base` for each id.
- `base2.runs`: run 0 and run 1; in each run, for each setting `B` (mode 0 then mode 1, images 4): `l1_set`,
  `l1_grid(run.grid)`, `l1_base` for each id of the run.
- `refuse.calls`: the calls in order; each is checked for its return and for `refusals` read AFTER the call; the last
  `refusals` equals `refuse.refusals`.

```
S = { "mode": n, "images": n, "z": H, "p": [H,H,H],
      "digest": H,                     // over OUT's 64 bytes after each of the 512 points, appended in point order
      "first4": [ [H x 8] x 4 ] }      // OUT in full after each of the first four points
T = { "mode": n, "images": 1, "z": H, "p": [H,H,H],
      "digest": H,                     // over OUT's 64 bytes after each of the 128 points
      "base": [ R x 3 ] }              // after l1_grid(tests.grid)
B = { "mode": n, "images": 4, "z": H, "p": [H,H,H], "base": [ R x len(ids) ] }
R = { "id": n, "out": [H x 8], "boxes": n, "capped": n }    // boxes is also l1_base's return value
G = { "t0": H, "t1": H, "nslab": n, "tol": H, "mind": n, "maxd": n }
K = { "op": "set",  "args": [Hz, Hp0, Hp1, Hp2, images n, mode n], "ret": n, "refusals": n }
  | { "op": "grid", "args": [Ht0, Ht1, nslab n, Htol, mind n, maxd n], "ret": n, "refusals": n }
  | { "op": "base", "args": [id n], "ret": n, "refusals": n }
```

For `R` the gate reads `OUT` after `l1_base(id)`, and `boxes` and `capped` from the header (offsets 80 and 88, i64).
`pinl1` panics where no `base2` entry has `capped > 0`.

## The generated fragment `src/b1_table_l1.wat`

One line per constant, in this order, each `(global $L1_<NAME> f64 (f64.reinterpret_i64 (i64.const 0x<16 hex digits>)))`
followed by a `;;` comment with the decimal:

`$L1_INVPIO2, $L1_PIO2_1, $L1_PIO2_1T, $L1_S1, $L1_S2, $L1_S3, $L1_S4, $L1_S5, $L1_S6, $L1_C1, $L1_C2, $L1_C3, $L1_C4,
$L1_C5, $L1_C6, $L1_PI, $L1_TWO_PI, $L1_INV_TWO_PI, $L1_GX0, $L1_GX1, $L1_GX2, $L1_GX3, $L1_GW0, $L1_GW1, $L1_GW2, $L1_GW3`
