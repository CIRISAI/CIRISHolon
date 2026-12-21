# The kernel, tier READER: the walk a hop at a time, the view 27 to 1, and what a reader at a tier and a phase is shown. The contract every fragment is written against

FROZEN 2026-12-21 after one adversarial review (`SPEC_READER_REVIEW.md`: FIX-THEN-FREEZE; its 0 blockers, 8 faults and 13 notes applied in one pass, answered in the same file). It is committed before any fragment, reference, host or pin of the tier is in the repository. A prototype written by this contract's author exists outside the repository; every number marked "prototype" was printed by it and binds nothing. Names, offsets and operation order are binding: the gates compare bits.

**What it is for.** Two pages draw from marks this tier writes: the water cube (`docs/water-cube/`) and the reader page (`docs/reader/`). One staked campaign uses it as a second kernel (`TAGGED-RETURN-1`, gate G-TR6). The tier is one module, `engine/kernel/kernel_reader_simd.wasm`, built by `engine/kernel/build_reader_simd.sh` from the relational SIMD family's three fragments, read where they are (`engine/kernel/src_relational_simd/00_memory_simd.wat`, `20_encounter_simd.wat`, `50_marks_simd.wat`), and two of its own (`engine/kernel/src_reader_simd/60_reader_simd.wat`, `70_reader_marks_simd.wat`). The reference is `engine/kernel/reader_ref.mjs`, written from this text by a second author who does not read the fragments, bit for bit. A Rust referee (`engine/crates/holon-kernel-ref/src/reader.rs`) is owed and is not part of this contract's freeze; the tier ships after it (G-RD12).

The family's field walk steps a whole beat and holds one field. A reader has a place inside the beat (its phase) and a width it reads at (its tier). This tier adds exactly that: one hop at a time, forward and back; a stack of up to four fields of sides `L`, `L/3`, `L/9`, `L/27`, each walking its own beat at its own clock; the view of each tier from the one below, 27 sites to 1, with what the view keeps, what it summed and what it dropped; the price of a view over a walk; a density and spin read at a wave vector; a transverse kick; the read as one reader branch sees it; and marks of one tier, heaviest first.

**What it rests on.**

- One cell a frame, five hops a frame, three frames a beat: `StraightLine.step1_one_cell_per_frame`, `StraightLine.frame_length`, `StraightLine.beat_length`, `StraightLine.span_beat`, `StraightLine.beat_list`, `StraightLine.step2_three_frames_one_beat`; `CubeWalk.frame_in_cell`, `CubeWalk.beat_three_cells`.
- A hop of three cells keeps a site's class, and each class carries the walk: `ForcedThree.step_three_keeps_class`, `ForcedThree.step_three_is_the_walk_on_a_class`, `ForcedThree.frame_spans_three_cells`, `ForcedThree.three_copies`. A walk whose hops are three times as long is the walk at three times the mode: `ForcedThree.tripled_is_driven`, `Drive.driven_frame_scaled_mode` (in `DriveProgram.lean`). Gate G-RD4 is this statement on the kernel: the 27-to-1 view of the driven fine frame is the coarse frame.
- A stack of views is closed by composition: `Tiers.closed_comp`, `Tier.stack`, `Tier.rate_agree`.
- The six pulses of a beat: `RelationalEndToEnd.six_pulse_geometry`.
- What a view drops and what returns: `RelationalEndToEnd.closure_iff`, `RelationalEndToEnd.relational_closure_witness`. The dropped norm `D` and the defect of section 4 are the kernel's numbers for `Q` and for `P T Q`.
- The read and its reader: `ReadStack.kept_stack`, `ReadStack.kept_three_thirds`; the mirror of a hop and of a read: `WalkCPT.cpt_travel`, `WalkCPT.cpt_read`.

The fine law is the family's, used as it stands: the weighted conditional shift `$shift` and the two-layer pulse `$fd_encounter` of `20_encounter_simd.wat`. The family has no SPEC of its own (`GANTT.md` A14); Appendix R states the two operations in full, and they are part of this contract.

## 1. The regime

The family's SIMD regime as `build_relational_simd.sh` enforces it, in its unshared form:

- WebAssembly core with fixed-width SIMD. Validated with `--features=-relaxed-simd,-bulk-memory,-threads,-reference-types`.
- No imports, no start function, no table, no data segment, no element segment (prototype: 0 of each in the printed module).
- One memory, the module's own: `(memory (export "memory") 549 549)`, unshared, fixed.
- The printed module contains `f64x2.mul` and `f32x4.demote_f64x2_zero`, and none of `memory.copy`, `memory.fill`, `memory.init`, `data.drop`, `relaxed_`, `atomic.`.
- 59 exports: the family's 42, unchanged in name, order and signature, then 17 with the prefix `rd_` (section 7).

**Numbers.** All values are little-endian. A complex number is two f64, real then imaginary, and is carried as one `v128`. Every `f64x2` instruction is the f64 instruction of the same name on each lane, so a scalar reference gives the same bits. There is no fused multiply-add: a product then a sum are two rounded operations. A product binds before a sum; a bracket is taken first; every chain runs left to right as written; every sum over sites starts from `+0.0` and adds the first site first. Integers compare unsigned except where a rule says signed. f64 to f32 is one demotion, round to nearest even (`f32x4.demote_f64x2_zero`; `Math.fround`).

Five forms, used by name below, for complex `a = (ar, ai)`, `b = (br, bi)`:

| form | value |
|---|---|
| `sq(a)` | `ar*ar + ai*ai` |
| `dot(a, b)` | `ar*br + ai*bi` |
| `ti(a)` | `(ai * -1, ar)` (times `i`; exact) |
| `conj(a)` | `(ar, ai * -1)` (exact) |
| `cmul(a, b)` | `(ar*br + (ai * -1)*bi, ai*br + ar*bi)` |

**Refusals.** `bounded(x)` is `abs(x) <= 1e100` and `angle_ok(x)` is `abs(x) <= 1048576`; both are false for a NaN. An export that refuses returns its code and writes nothing, except where its own rule says otherwise (`rd_marks`).

## 2. Memory

Pages 0 to 47 are the family's and keep its map. The reader reads and writes these family regions and no other byte below `0x300000`:

| address | what | who writes it among the `rd_` exports |
|---|---|---|
| `16` | i32, count of marks | `rd_marks` (through the family's `$marks_begin`, `$put52`) |
| `20` | i32, the cap of the last marks call | `rd_marks` |
| `0x15000`, 208 bytes | the marks' staging rows | `rd_marks` |
| `0x20000`, 2,048 records of 52 bytes | the marks | `rd_marks` |
| `0x2e8000`, 48 bytes | `TW`: `[cos, sin]` of the box's twist for axes x, y, z | `rd_init` (sets all three to `[1, 0]`); a host sets a twist with the family's `fd_set_twist` |
| `0x2e8040`, 64 bytes | `ROT`: two rows of four f64, row 0 `rot(theta*q)` and row 1 `rot(theta*mix)` of 3.1, each `[t, s, sign, 0]` | `rd_init` |
| globals | the family's schedule, charge, theta and mix | `rd_init` |

The schedule, the two rotation rows and the twist are one set for the module. `fd_init` and `rd_init` both set them, and both walks read them. The family's field globals (side, volume, the two field pointers) are the `fd_` field's alone: every `rd_` export returns with them as it found them.

Pages 48 to 548 are the reader's:

| base | end | what | stride |
|---|---|---|---|
| `0x300000` | `0x300100` | `RDH`, the header | below |
| `0x301000` | `0x301360` | `RDTAB`, the phase table: up to 54 entries `[cos, sin]` | 16 |
| `0x302000` | `0x30a010` | `RDHEAP`, the marks' rank entries: 2,049 of them | 16 |
| `0x310000` | `0x310600` | view of tier 3 (side 2) | 192 |
| `0x310800` | `0x310b00` | field A of tier 3 | 96 |
| `0x310c00` | `0x310f00` | field B of tier 3 | 96 |
| `0x311000` | `0x31b200` | view of tier 2 (side up to 6) | 192 |
| `0x31c000` | `0x321100` | field A of tier 2 | 96 |
| `0x322000` | `0x327100` | field B of tier 2 | 96 |
| `0x330000` | `0x441600` | view of tier 1 (side up to 18) | 192 |
| `0x450000` | `0x4d8b00` | field A of tier 1 | 96 |
| `0x4e0000` | `0x568b00` | field B of tier 1 | 96 |
| `0x570000` | `0x13da900` | field A of tier 0 (side up to 54) | 96 |
| `0x13e0000` | `0x224a900` | field B of tier 0 | 96 |

The module ends at `0x2250000`, 549 pages, 35,979,264 bytes. A tier's bases are fixed whatever its side: tier `j` of a smaller stack uses the first bytes of tier `j`'s regions.

**A field site** is 96 bytes, twelve f64: component `c = 3*spin + copy` (spin 0 up, 1 down; copy 0, 1, 2) at offset `16*c`, real then imaginary. Site `(x, y, z)` of a tier of side `l` is at index `x + l*(y + l*z)`. This is the family's layout.

**A view record** is 192 bytes: the six kept amplitudes `a_c` at `16*c`, as a field site; `W_c` f64 at `96 + 8*c`; `D_c` f64 at `144 + 8*c`. The first 96 bytes of a view record are a field site.

**The header**, 256 bytes at `0x300000`:

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | magic | `0x31304452` (bytes `52 44 30 31`, "RD01") after a successful `rd_init`; `0` before |
| 4 | i32 | tiers | 1 to 4; `0` before the first `rd_init` |
| 8 | i32 | beats | whole beats of tier 0 since `rd_init`, signed |
| 12 | i32 | encmask | bit `j`: tier `j` takes the pulse on its scheduled hops |
| 16 | i32 | lit | sites above the floor at the last `rd_marks` |
| 20 | 12 bytes | 0 | |
| 32, 40, 48, 56 | f64 | res0 to res3 | the results of the last `rd_defect` or `rd_mode` |
| 64 + 48 j | 48 bytes | tier `j`'s record | below |

**A tier record**, 48 bytes at `0x300040 + 48*j`:

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | side | `L / 3^j` |
| 4 | i32 | hop | the tier's place in its own beat, 0 to 14: the hop it takes next |
| 8 | i32 | sub | fine hops since the tier's last hop, 0 to `3^j - 1` |
| 12 | i32 | period | `3^j` |
| 16 | i32 | src | the address of the tier's field now |
| 20 | i32 | dst | the address of its other buffer |
| 24 | i32 | view | the address of its view; `0` for tier 0 |
| 28, 32, 36 | i32 | ox, oy, oz | where its blocks begin in the tier below, each 0, 1 or 2 |
| 40 | i32 | volume | `side^3` |
| 44 | i32 | 0 | |

A hop exchanges `src` and `dst`. A host asks `rd_field_ptr(j)` again after every call that hops.

## 3. The walk on a tier

**3.1 The circle functions.** Every cosine and sine in the module is the family's `cis`, which returns `(cos x, sin x)`:

```
cis(x):
  n = nearest(x * 0.63661977236758134308)                  nearest: f64.nearest, ties to even, sign of zero kept
  r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11
  q = trunc_s(n) and 3
  u = r * r;  c = 1;  s = 1
  for k = 12 down to 1:   d = 2 k   (as f64)
      c = 1 - (u * c) / (d * (d - 1))
      s = 1 - (u * s) / (d * (d + 1))
  v = (c, r * s)
  if q and 1:  v = ti(v)
  if q and 2:  v = (-v.re, -v.im)
  return v
```

The three decimal constants are the doubles nearest to the strings written. `cis` is called with arguments of modulus at most `1048576 + 7`. `nearest` keeps the sign of zero: `f64.nearest(-0.3)` is `-0`. With `theta = 0` and `q < 0`, `rot(theta*q)` is `rot(-0)` and `ROT` row 0 is `[+0, +0, 1, 0]`; a `nearest` written as `floor(x + 0.5)` gives `[-0, -0, 1, 0]`.

A rotation row is `rot(alpha)`: `(c, s) = cis(alpha)`; `sign = 1`; if `c < 0` then `c = -c`, `s = -s`, `sign = -1`; the row is `[s / (1 + c), s, sign, 0]`.

Prototype: a Node twin of `cis` and `rot` written from these lines gives 0 differing bytes against the tier's tables over 20,021 angles (from `1e-300` to `1048576`), 2,000 twist triples, 2,000 rotation rows, 5 wave tables and 200 kick tables (`W/t_cis.mjs`). The largest difference between `cis` and the host's `Math.cos`, `Math.sin` over the 20,021 angles is 1.110e-16.

**3.2 The beat, the hop and the pulse (the family's).** The beat is fifteen hops. Hop `p` (0 to 14) moves along axis `a_p` by `w_p` sites:

| p | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| axis | 0 | 1 | 2 | 1 | 0 | 1 | 2 | 0 | 2 | 1 | 2 | 0 | 1 | 0 | 2 |
| weight | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 |
| code `4*axis + weight` | 1 | 5 | 10 | 5 | 1 | 5 | 9 | 2 | 9 | 5 | 9 | 1 | 6 | 1 | 9 |

A site is half a cell: a frame's five hops total six sites, two along each axis, one cell in each direction (`ForcedThree.frame_spans_three_cells`).

`hit(schedule, p)`: schedule 2: every hop. Schedule 0: bit `p` of `0x4a52` (hops 1, 4, 6, 9, 11, 14). Schedule 1: bit `p` of `0x318c` (hops 2, 3, 7, 8, 12, 13).

The pulse follows hop `p`, after `p + 1` sub-steps of the beat. Within a frame, position `i` is the place after `i` of its five hops: 0 a corner, 1 an edge middle, 2 and 3 face middles, 4 an edge middle, 5 the far corner. Schedule 0 pulses at positions 2 and 5, schedule 1 at positions 3 and 4. `RelationalEndToEnd.six_pulse_geometry` lists the same numbers as sub-steps taken (`CubeWalk.pos n` is the place after the first `n` sub-steps), so Lean's `pairA` falls at positions 1 and 4 (edge middles) and `pairB` at 2 and 3 (face middles), one sub-step before this table's pulses. This contract follows the family's `fd_beat`, which G-RD2 pins on bits. The offset between the family's field walk and Lean's strata is put to the research lead as a question on the family's `fd_beat`, outside this contract.

`shift(field, l, axis, w, TW, inv)` and `pulse(field, ROT, inv)` are the two operations of Appendix R. A shift writes the tier's other buffer and exchanges the two; a pulse works in place.

**3.3 `rd_init(side i32, tiers i32, encmask i32, schedule i32, theta f64, q f64, mix f64) -> i32`.** Tests in this order, returning the code of the first that fails:

| code | refused when |
|---|---|
| 1 | `side < 2`, or `side > 54`, or `side` odd |
| 2 | `tiers < 1`, or `tiers > 4`, or `side` not divisible by `3^(tiers-1)` |
| 3 | `encmask >> tiers` is not zero |
| 4 | `schedule > 2` |
| 5 | `theta`, `q` or `mix` not `bounded`, or `theta*q` or `theta*mix` not `angle_ok` |

Then: the family's schedule, charge, theta and mix are set; `TW` is set to `cis(0)` on the three axes; `ROT` row 0 is `rot(theta*q)` and row 1 is `rot(theta*mix)`; the 256 header bytes are zeroed and magic, tiers and encmask written; for `j = 0` to `tiers - 1` the tier record is written (side `side / 3^j`, hop 0, sub 0, period `3^j`, src = field A's base, dst = field B's base, view = the view's base or 0 for tier 0, origin 0, volume) and both of its field buffers and its view are zeroed over the tier's volume. `RDTAB` and `RDHEAP` are left as they are. Returns 0.

**3.4 `rd_hop(n i32) -> i32` and `rd_hop_inv(n i32) -> i32`.** With no stack both return 0 and do nothing. `n` is signed; `n <= 0` takes no hop. Both return tier 0's `hop` after the call.

`rd_hop`: for each of `n` fine hops, for `j = 0` up to `tiers - 1`: `s = sub_j + 1`; if `s = period_j` then `sub_j = 0` and `step(j)`, else `sub_j = s`.

`step(j)`, with `h = hop_j`: `shift(tier j, a_h, w_h, forward)`; then, if bit `j` of encmask is set and `hit(schedule, h)`, `pulse(tier j, forward)`; then `h = h + 1`; if `h = 15` then `h = 0` and, for `j = 0`, `beats = beats + 1`; `hop_j = h`.

`rd_hop_inv`: for each of `n` fine hops, for `j = tiers - 1` down to 0: if `sub_j = 0` then `sub_j = period_j - 1` and `unstep(j)`, else `sub_j = sub_j - 1`.

`unstep(j)`, with `h = hop_j`: if `h = 0` then `h = 14` and, for `j = 0`, `beats = beats - 1`; else `h = h - 1`. Then, if bit `j` of encmask is set and `hit(schedule, h)`, `pulse(tier j, inverse)`; then `shift(tier j, a_h, w_h, inverse)`; `hop_j = h`.

So tier `j` takes one hop of its own beat for every `3^j` fine hops, on the fine hop that completes the count; its beat is `15 * 3^j` fine hops. A tier's hop of weight `w` moves its field `w` of its own sites, which are `3^j` fine sites each.

**3.5 `rd_shift(j i32, axis i32, w i32, inv i32) -> i32` and `rd_encounter(j i32, inv i32) -> i32`.** One bare operation on tier `j`: no clock moves, no schedule is asked. `rd_shift` returns 1 and does nothing when `j >= tiers`, `axis > 2`, `inv > 1`, `w = 0` or `w > side_j`; else `shift(tier j, axis, w, inv)` and 0. `rd_encounter` returns 1 when `j >= tiers` or `inv > 1`; else `pulse(tier j, inv)` and 0. These are how a host takes a walk the beat does not hold: a frame with every hop three times as long (gate G-RD4), a double hop as two unit moves, a pulse at a hop of its choosing.

**3.6 Pointers.** `rd_header_ptr() -> i32` is `0x300000`. `rd_field_ptr(j) -> i32` is `src_j`, or 0 when `j >= tiers`. `rd_view_ptr(j) -> i32` is `view_j` (0 for tier 0), or 0 when `j >= tiers`. `rd_hopcode(p i32) -> i32` is the code of hop `p` in the table of 3.2, or `-1` when `p > 14` (unsigned).

## 4. The view: 27 sites to 1, stacked

**4.1 The view of tier `j` (1 to `tiers - 1`) from the tier below.** The source is tier 0's field (`src_0`, stride 96) for `j = 1`, and tier `j-1`'s view records (stride 192) for `j >= 2`. Let `lc = side_j`, `lf = 3*lc`, `(ox, oy, oz)` tier `j`'s origin. Coarse sites are taken in raster order, `X` fastest, then `Y`, then `Z`; at each, components `c = 0` to 5 in order:

```
sum = (0, 0);  total = 0
for dz = 0, 1, 2:   z = 3*Z + oz + dz;   wz = (z >= lf);   if wz: z = z - lf
  for dy = 0, 1, 2:   y = 3*Y + oy + dy;   wy = (y >= lf);   if wy: y = y - lf
    for dx = 0, 1, 2:   x = 3*X + ox + dx;   wx = (x >= lf);   if wx: x = x - lf
      v = the child's amplitude c at source site x + lf*(y + lf*z)
      total = total + (sq(v) when j = 1;  the child's W_c when j >= 2)
      if wx: v = cmul(v, TW_x);   if wy: v = cmul(v, TW_y);   if wz: v = cmul(v, TW_z)      in this order
      sum = sum + v
a_c = sum * 0.19245008972987526          each lane
W_c = total
D_c = total - sq(a_c)
```

`0.19245008972987526` is the family's `INVROOT27`. `total` takes the child before the twist turns it. `D_c` is the rounded difference and is not clamped: the identity `D_c = W_c - sq(a_c)` holds on bits, and a `D_c` of a block that drops nothing can be a rounding below zero.

In words a reader can retell: `a` is what a reader three times as wide holds of the 27 sites, `W` is everything that was there, `D` is what that reader cannot see. With origin 0 no child is past the box edge and no twist enters.

**4.2 `rd_view() -> i32`.** Returns 1 with no stack. Else takes the views of tiers 1, 2, ... in that order, each from the one below, and returns 0. No field and no clock changes.

**4.3 `rd_set_origin(j i32, ox i32, oy i32, oz i32) -> i32`.** Returns 1 when `j = 0`, `j >= tiers` or a value is above 2; else stores the three and returns 0. It takes effect at the next view.

**4.4 `rd_sync() -> i32`.** The readers begin. Returns 1 with no stack. Else: `rd_view`'s work; then for `j = 1` to `tiers - 1`, the six amplitudes of each view record are copied to the same site of tier `j`'s field (`src_j`), and `hop_j = 0`, `sub_j = 0`. Tier 0's field and clock are left as they are. A reader's phase is tier 0's `hop` at the call.

**4.5 `rd_defect(j i32) -> i32`.** The price of tier `j`'s view over the walk since the sync. Returns 1 when `j = 0` or `j >= tiers`. Else: `rd_view`'s work; then, over tier `j`'s sites in raster order and components 0 to 5 in order, with `a` the view's amplitude and `f` the tier's own field's:

```
res0 = res0 + sq(a - f)        the difference lane by lane, then sq
res1 = res1 + sq(a)
res2 = res2 + W_c
res3 = res3 + sq(f)
```

each from `+0.0`; the four are stored at header 32, 40, 48, 56. Returns 0. `sqrt(res0 / res1)` is the distance between what the tier sees of the fine walk and what its own walk made of what it saw, per unit of kept norm. `res1 / res2` is the kept share.

## 5. The reads and the turns

**5.1 The wave table.** `wave(l, chi)`: `step = 6.283185307179586 / l` (the f64 nearest to `2 pi`, bits `0x401921fb54442d18`, divided by `l` as f64); entry `t` (0 to `l - 1`) of `RDTAB` is `cis(t * step + chi)`. A mode number `m` (signed) is brought into `0 .. l-1` by `((m rem l) + l) rem l`, signed remainders. The phase index of site `(x, y, z)` is `(mx*x + my*y + mz*z) rem l`.

**5.2 `rd_mode(j i32, mx i32, my i32, mz i32, axis i32) -> i32`.** Returns 1 when `j >= tiers` or `axis > 2`. Else `wave(side_j, 0)`, and over tier `j`'s own field in raster order, with `u_k`, `d_k` the up and down amplitudes of copy `k` and `(co, si)` the site's table entry:

```
c_k = sq(u_k) + sq(d_k)                       k = 0, 1, 2
rho = c_0 + (c_1 + c_2)
s   = ((0 + t_0) + t_1) + t_2,   t_k = 2 * dot(u_k, d_k)          axis 0
                                  t_k = 2 * dot(ti(u_k), d_k)      axis 1
                                  t_k = sq(u_k) - sq(d_k)          axis 2
res0 = res0 + rho * co;   res1 = res1 - rho * si
res2 = res2 + s * co;     res3 = res3 - s * si
```

each from `+0.0`; stored at header 32 to 56; returns 0. So `res0 + i res1` is the density at the wave vector `2 pi (mx, my, mz) / l`, the sum of `rho(x) exp(-i k.x)`, and `res2 + i res3` is the same for the spin along the axis. No field and no clock changes; `RDTAB` is overwritten.

**5.3 `rd_kick(j i32, axis i32, mx i32, my i32, mz i32, s f64, chi f64) -> i32`.** Returns 1 when `j >= tiers` or `axis > 2`; then 2 when `s` or `chi` is not `angle_ok`. Else `wave(side_j, chi)`; then every entry `t` becomes `cis(s * (the entry's cosine))`; then at every site in raster order, for copies 0, 1, 2 in order, with `(co, si)` the site's entry and `u`, `d` the copy's old amplitudes:

```
axis 0:  u' = u*co + ti(d)*si          d' = ti(u)*si + d*co
axis 1:  u' = u*co + d*si              d' = d*co - u*si
axis 2:  u' = cmul(u, (co, si))        d' = cmul(d, (co, -si))
```

lane by lane, in place. Returns 0. This is `exp(i phi sigma_axis)` on the spin of every copy, with `phi = s cos(2 pi (mx x + my y + mz z) / l + chi)` at the site: a link pulse across the wave. It moves no clock. A host places it between two hops.

**5.4 `rd_read(j i32, nx f64, ny f64, nz f64, angle f64) -> i32`.** The read as one reader branch sees it. Returns 1 when `j >= tiers`; then 2 when a component is not `bounded`, the angle is not `angle_ok`, or `r = sqrt((nx*nx + ny*ny) + nz*nz)` is below `1e-150` (a shorter axis can square into the subnormals, and the axis it gives is not unit: `(1e-160, 0, 0)` would give `ax = 1.0000055664551362`). Else `ax = nx / r`, `ay = ny / r`, `az = nz / r`, `(co, si) = cis(angle)`; these are stored at `RDTAB + 0` (`co`), 8 (`si`), 16 (`ax`), 24 (`ay`), 32 (`az`) and 40 (`az` again); then at every site in raster order, for copies 0, 1, 2 in order:

```
au = u*az + cmul(d, (ax, -ay))
ad = cmul(u, (ax, ay)) - d*az
u' = u*co - ti(au)*si
d' = d*co - ti(ad)*si
```

lane by lane, in place, both from the old `u` and `d`. Returns 0. This is `cos(angle) psi - i sin(angle) (n.sigma) psi`. A reader that reads with strength `theta` holds two branches, `eps = +1` and `-1`; an instance carries one, and the host passes `angle = eps * theta` after the hops it reads at. The cadence and the order of travel and read are the host's.

## 6. Marks

**`rd_marks(cap i32, j i32, what i32, scale f64) -> i32`** writes the marks of one tier into the family's buffer (`rs_marks_ptr()`, `rs_mark_count()`), heaviest first, and returns the count written.

1. The family's `$marks_begin(cap)`: the count is zeroed and the cap is clipped to 2,048 (unsigned). Header `lit` is zeroed.
2. Zero marks are written, and 0 returned, when `j >= tiers`, `what > 2`, or `j = 0` with `what` not 0.
3. `what = 0`: the tier's own field (`src_j`, stride 96). `what = 1` and `2`: the tier's view records (stride 192) as they were last taken; `rd_view`, `rd_sync` or `rd_defect` takes them.
4. The weight of a site, with `c_k = sq(u_k) + sq(d_k)` over its first 96 bytes: `what = 0, 1`: `w = c_0 + (c_1 + c_2)`. `what = 2`: `w = ((((D_0 + D_1) + D_2) + D_3) + D_4) + D_5`.
5. A site is lit when `w > 1e-8` (the family's floor). `lit` is the count of lit sites, whatever the cap.
6. The marks are the `min(cap, lit)` heaviest lit sites, heaviest first; of two sites with the same weight the lower raster index comes first. A cap of 0 writes nothing and still counts `lit`.
7. Each mark is one call of the family's `$put52`, the 52-byte record: f32 `pos` at 0, 4, 8; f32 `size` at 12, 16, 20; f32 `aux` at 24, 28, 32; f32 `angle` at 36; bytes R, G, B, A at 40 to 43; i32 `tag` at 44; u8 `kind` 48, `detail` 49, `flags` 50, `variant` 51. Every float is computed in f64 and demoted once.

| field | value |
|---|---|
| `kind` | 7, a sphere |
| `pos` | for each axis, with `X` the site's coordinate, `P = 3^j`, `O = sum over i = 1..j of 3^(i-1) * origin_i` on that axis, `inv = 1 / side_0`: `p = ((P*X + O) as f64 + 0.5*P) * inv - 0.5`; if `p >= 0.5` then `p - 1`. The box is the unit cube about the origin. |
| `size` | `(sqrt(w) * scale, P * inv, 0)`: the radius, and the block's edge in box units |
| `aux` | `(kept, fine, lost)`: `kept = c_0 + (c_1 + c_2)`; `fine` the six `W_c` summed left to right; `lost` the six `D_c` summed left to right; `fine = lost = 0` for `what = 0` |
| `angle` | 0 |
| R, G, B, A | `what = 2`: `f4 3f 5e ff`. Else by the heaviest copy: copy 0 when `c_0 >= c_1` and `c_0 >= c_2`: `38 bd f8 ff`; else copy 1 when `c_1 >= c_2`: `f5 9e 0b ff`; else copy 2: `34 d3 99 ff` |
| `tag` | the site's raster index plus one |
| `detail` | `j` |
| `flags` | `2` when this call writes more than 512 marks, else `0`. The byte is the drawer's, in the copy the pages load (`docs/holon-draw/draw.js`, whose header reads `u8 flags @50 (bit 0 pinned, bit 1 coarse)`): bit 1 asks for its coarse sphere, which `docs/holon-draw/kernel.js` `tile()` gives a batch whose every record sets it; bit 0 is its pin and stays 0. The kind of weight is not in the record: the host passed it. |
| `variant` | 0 |

The family's `fd_scene_marks` stores its copy colours as the i32 constants `0xFF38BDF8`, `0xFFF59E0B` and `0xFF34D399`, the bytes `f8 bd 38`, `0b 9e f5` and `99 d3 34`: the reader's three colours with R and B exchanged. A page that draws both shows each copy in two colours. The reader's bytes are the ones in the table, straight RGBA as the drawer reads them.

8. `lit` is stored at header 16. The call ends with the family's `$marks_end`: the records written are in the buffer when it returns. No field, view or clock changes. `RDHEAP` is scratch. `scale` is not tested: the host passes a scale with `sqrt(w) * scale` below `3.4e38` (a larger product demotes to f32 infinity, which `kernel.js` `refusal()` refuses: `rd_marks(2048, 0, 0, 1e300)` on G-RD8's field gives "float 3 is not finite" at record 0).
9. After the call the family's buffer stays open at the cap passed (clipped to 2,048): `$marks_end` leaves the cap (the i32 at address 20) as it was, so the family's `rs_put52` still appends. A host adds records of its own, such as the box's twelve lines, with the family's `rs_put52`, which writes one record and returns 1 while the count is below that cap, and returns 0 and writes nothing at the cap; then one `rs_marks_end()`, which returns the count. A host that wants `B` blocks and twelve lines finds a tier with `lit <= B` and calls `rd_marks(B + 12, j, what, scale)`.

A host finds the tier that fits a budget with count-only calls: for `j` from 0 up when `what = 0`, and from 1 up when `what` is 1 or 2 (rule 2 writes nothing at `j = 0` for those, and `lit` reads 0 there), `rd_marks(0, j, what, scale)` and header `lit`; the first tier with `lit <= budget` is drawn with a second call.

## 7. Exports, all of them

The family's 42, as in `kernel_relational_simd.wasm` (sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`), in this order: `memory rs_marks_ptr rs_cube_ptr rs_contacts_ptr rs_nodes_ptr rs_style_ptr rs_points_ptr rs_mark_count rs_events rs_turn rs_pulses rs_hit rs_completed rs_prefix_pulses rs_kept_turn rs_init rs_origin rs_amplitude rs_coincident rs_begin rs_step rs_beat rs_reduce fd_field_ptr fd_side fd_volume fd_field_bytes fd_set_twist fd_init fd_set_cell fd_get_re fd_get_im fd_beat fd_beat_inv fd_norm2 fd_copy_norm2 fd_charge_current rs_marks_begin rs_marks_end rs_put52 rs_scene_marks fd_scene_marks`.

Then the reader's 17, in this order:

| export | signature | codes | section |
|---|---|---|---|
| `rd_header_ptr` | `() -> i32` | | 3.6 |
| `rd_field_ptr` | `(j i32) -> i32` | 0: no such tier | 3.6 |
| `rd_view_ptr` | `(j i32) -> i32` | 0: no such tier, or tier 0 | 3.6 |
| `rd_init` | `(side i32, tiers i32, encmask i32, schedule i32, theta f64, q f64, mix f64) -> i32` | 1 side, 2 tiers, 3 mask, 4 schedule, 5 angles | 3.3 |
| `rd_set_origin` | `(j i32, ox i32, oy i32, oz i32) -> i32` | 1 | 4.3 |
| `rd_hop` | `(n i32) -> i32` | returns tier 0's place | 3.4 |
| `rd_hop_inv` | `(n i32) -> i32` | returns tier 0's place | 3.4 |
| `rd_shift` | `(j i32, axis i32, w i32, inv i32) -> i32` | 1 | 3.5 |
| `rd_encounter` | `(j i32, inv i32) -> i32` | 1 | 3.5 |
| `rd_view` | `() -> i32` | 1: no stack | 4.2 |
| `rd_sync` | `() -> i32` | 1: no stack | 4.4 |
| `rd_defect` | `(j i32) -> i32` | 1 | 4.5 |
| `rd_mode` | `(j i32, mx i32, my i32, mz i32, axis i32) -> i32` | 1 | 5.2 |
| `rd_kick` | `(j i32, axis i32, mx i32, my i32, mz i32, s f64, chi f64) -> i32` | 1 tier or axis, 2 angle | 5.3 |
| `rd_read` | `(j i32, nx f64, ny f64, nz f64, angle f64) -> i32` | 1 tier, 2 axis or angle | 5.4 |
| `rd_hopcode` | `(p i32) -> i32` | -1: no such hop | 3.6 |
| `rd_marks` | `(cap i32, j i32, what i32, scale f64) -> i32` | returns the count | 6 |

The fragments call these internal functions of the family and no others. From `00`: `$zero16 $complex $cis $cmul $conj $times_i $sqnorm $dot $angle_ok $bounded`. From `20`: `$hopcode $shift $fd_hit $fd_encounter $fd_set_twist $prepare_rotation`. From `50`: `$marks_begin $put52 $marks_end`. They read and set these globals of the family: `$L $L2 $V $FSIZE $SRC $DST` (kept and given back around every use), `$SCHEDULE $CHARGE $FDTHETA $MIX` (set by `rd_init`), `$TW $ROT $INVROOT27` (read).

## 8. Gates (each compares the kernel with the reference, with the family, or with a derived number)

`u = 2^-53`. A gate that throws or traps is that gate RED. A red gate means no pin is taken and nothing ships.

**The rounding count the bars are made of.** First order in `u`, worst case: every f64 sum, difference, product, quotient and root is the exact result times `1 + e` with `abs(e) <= u`; halving, negation and copying are exact; errors add in absolute value; a sum of moduli becomes a norm by Cauchy and Schwarz. Relative to the 2-norm of the field an operation acts on:

| operation | count | why |
|---|---|---|
| a hop, no twist, axes 0 and 1 | `2 u` | one rounded sum in the projection, one in the recombination; the two projections carry half the squared norm and the recombination has norm `sqrt 2` |
| a hop, no twist, axis 2 | 0 | a copy; and with a zero twist the table is exactly `(1, 0)` and the wrap product is exact |
| a hop under a twist | `5 u` | the wrap product is two products and a sum on each lane, `2 sqrt 2 u < 3 u` more |
| a pulse | `8 u` | two layers of three shears, each a product and a sum, with shear coefficients below 0.05 |
| a view at origin 0 | `27 u` of the norm below | 26 rounded sums and the scale |
| a view at an origin under a twist | `36 u` | up to three wrap products on a child |
| a sum of `n` terms of one sign | `(n - 1) u` relative | sequential sum |
| `sq` | `2 u` relative | two products and a sum |
| `cis` | `4 u` absolute on each of the two | the reduced angle within `u`; the nested series within `3 u`; measured `1.0 u` against the host at 20,021 angles |
| entry `t` of `wave(l, 0)` | `4 u + 2.36 u * (2 pi t / l)` absolute on each of the two | the angle `t * step` within `2.36 u` relative (`fl(2 pi)` within `0.351 u`, the quotient and the product one `u` each), then `cis`; `17.6 u` at `l = 12`, `t <= 11`; measured `6.50 u` on `wave(12, 0)` against the exact cosine and sine |

These counts are this author's. The second author derives them again from the contract; a count that comes out larger replaces the one here by an amendment committed before any pin.

- **G-RD0, the build and the census.** EXACT. `build_reader_simd.sh` exits 0 and prints `imports=0`, `exports=59`, `pages=549`; the 59 export names are those of section 7 in that order; `sha256sum -c pins_reader_simd.sha256` passes. Prototype: 18,362 bytes, sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a` (the review's N2 changed one comparison in `rd_read`; the draft's bytes were `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`).
- **G-RD1, the family is unchanged.** EXACT. One script of family calls is run on the committed `kernel_relational_simd.wasm` and on this tier, the tier's run with reader calls in between: `rs_init(729, 1)`, `rs_beat(0)`, `rs_beat(1)`, `rs_reduce()`, `rs_scene_marks(2048, 0)`, `rs_mark_count()`, `rs_events()`, `rs_pulses()`, `rs_turn()`, `fd_init(12, 1, pi/24, -1/3, 0.25)`; [tier only: `rd_init(18, 3, 1, 1, pi/24, -1/3, 0.25)`, the random state of seed 8 written to tier 0, `rd_sync()`]; `fd_set_twist(0.3, -0.7, 1.1)`; the random state of seed 7 written to the `fd_` field; `fd_beat(1)`; [tier only: `rd_hop(7)`, `rd_view()`, `rd_defect(2)`, `rd_mode(0, 1, 2, 3, 1)`, `rd_kick(0, 2, 0, 1, 0, 0.3, 0.1)`, `rd_shift(1, 2, 2, 0)`, `rd_encounter(2, 1)`, `rd_hop_inv(3)`, `rd_set_origin(1, 1, 1, 1)`]; then `fd_side()`, `fd_volume()`, `fd_field_bytes()`, `fd_field_ptr()`, `fd_beat(1)`, `fd_beat_inv(1)`, `fd_norm2()`, `fd_copy_norm2(1)`, `fd_charge_current(0)`, `fd_charge_current(2)`, `fd_scene_marks(2048, 0.055)`. Every return is the same value on both, and pages 0 to 47 are the same bytes. Prototype: 0 differing bytes, 0 differing returns.
- **G-RD2, fifteen hops are one beat.** EXACT. For sides 6, 12, 18, 24, schedules 0, 1, 2 and twists `(0, 0, 0)`, `(0.3, -0.7, 1.1)`, `(1.9, 0.4, -2.2)` (36 cases): `fd_init(L, s, pi/24, -1/3, 0.25)`, `rd_init(L, 1, 1, s, pi/24, -1/3, 0.25)`, the twist, the random state of seed `100 + case` in both fields; fifteen `rd_hop(1)`, each returning `(h + 1) mod 15`; `fd_beat(1)`; the two fields are the same bytes; `fd_beat_inv(1)` and `rd_hop_inv(15)`; the same bytes again; `fd_side`, `fd_volume`, `fd_field_bytes` as before. Prototype: 0 forward, 0 backward, 0 against the hop reference of Appendix R after every hop (sides 6 and 12) and after the fifteenth (all), 0 family globals moved.
- **G-RD3, the reference, bit for bit.** EXACT. `reader_ref.mjs` and the kernel run the same script on four stacks, counted from 0 in this order, each with `theta, q, mix = pi/24, -1/3, 0.25`: side 18 with 3 tiers, mask 5, schedule 1, twist `(0.3, -0.7, 1.1)`, origins `(1, 2, 0)` and `(2, 0, 1)`; side 18 with 3 tiers, mask 7, schedule 0, no twist; side 12 with 2 tiers, mask 1, schedule 2, twist `(1.9, 0.4, -2.2)`, origin `(2, 2, 2)`; side 54 with 4 tiers, mask 0, schedule 1, twist `(0.05, 0.02, -0.03)`, origins `(1, 0, 2)`, `(0, 1, 1)`, `(2, 2, 0)`. The script: `rd_init`, the twist, the origins, the random state of seed `4000 + stack`; `rd_view`; `rd_sync`; `rd_hop(22)` (9 at side 54); `rd_defect(j)` for every `j >= 1`; `rd_mode(j, m, axis)` for every tier and `(m, axis)` in `((0,0,0), 0)`, `((1,-2,3), 1)`, `((0,1,0), 2)`, `((-5,7,40), 0)`; `rd_kick(j, a, 1, -2, 3, 0.37 - 0.1 a, 0.2 a)` for `j = 0, 1` and `a = 0, 1, 2`; `rd_read(0, 0.3, -1.1, 0.7, 0.37)` and `rd_read(1, 1, 1, 1, -0.05)`; `rd_hop_inv(31)` (5 at side 54); then G-RD8's fourteen `rd_marks` calls in its order, without its `rd_sync` and `rd_hop(4)`: `(64, 0, 0, 0.055)`, `(5000, 0, 0, 0.055)`, `(512, 0, 0, 0.055)`, `(513, 0, 0, 0.055)`, `(2048, 1, 1, 0.1)`, `(100, 1, 2, 0.1)`, `(2048, 2, 1, 0.1)`, `(3, 2, 2, 0.1)`, `(2048, 1, 0, 0.1)`, `(2048, 2, 0, 0.1)`, `(0, 0, 0, 0.055)`, `(10, 3, 0, 1)`, `(10, 0, 1, 1)`, `(10, 1, 3, 1)`. After every step these bytes are compared: the header, bytes 0 to 255; both buffers of every tier, and every view, over the tier's volume; `TW` and `ROT`; after `rd_mode` and `rd_kick`, `RDTAB` entries 0 to `l - 1`, `l` the tier's side; after `rd_read`, `RDTAB` bytes 0 to 47; after `rd_marks`, the records written and the family's count (address 16) and cap (address 20); and every return. `RDHEAP` and the staging rows at `0x15000` are not compared, and neither are `RDTAB`'s entries past the last call's `l`. Not run: no second author exists. Prototype: this contract's author's twin, which takes nothing from kernel memory and models every byte listed (`W/t_twin.mjs`): 0 differing bytes at every step and 0 differing returns on the four stacks. The same twin against the plant P-RD3's build, the view's scale as a division, finds 6,082,647 differing bytes, 36,216 of them at the first `rd_view`.
- **G-RD4, the driven frame closes.** For sides 6, 12, 18, each with (no pulse, no twist) and (pulse, twist `(0.3, -0.7, 1.1)`), and each of the beat's three frames `c` (18 cases): `rd_init(L, 2, 0, 1, pi/24, -1/3, 0.25)`, the twist, the random state of seed `300 + case`, `rd_sync()`; for the five hops `h = 5c .. 5c + 4`: `rd_shift(0, a_h, 3 w_h, 0)` and `rd_shift(1, a_h, w_h, 0)`, and in the pulsed cases `rd_encounter(0, 0)` and `rd_encounter(1, 0)` when `hit(1, h)`; `rd_defect(1)`. With `d = sqrt(res0 / res1)` and `kappa = sqrt(res2 / res1)`: `d <= (95 kappa + 41) u`. Count: the fine path is five hops and two pulses (`5*5 + 2*8 = 41`) and a view (27), all per unit of fine norm; the coarse path is a view (27) per unit of fine norm and 41 per unit of kept norm. Prototype: largest `d` 4.417e-16; largest `kappa` 5.695, bar there 6.462e-14; the largest value is 0.0073 of its bar.
- **G-RD5, the third-order law, and the second order inside a frame.** Side 18 to 6, free walk (mask 0). For the directions `(1,0,0)`, `(1,1,0)/sqrt 2`, `(1,1,1)/sqrt 3`, `(2,1,-1)/sqrt 6`, `(0.36, 0.48, 0.8)` and `r` in 0.4, 0.1, 0.0125 (15 cases, counted from 0, the directions outermost), `kappa = r * direction`: `rd_init(18, 2, 0, 1, pi/24, -1/3, 0.25)`, `fd_set_twist(18 kappa)`, the plane wave of seed `500 + case`, `rd_sync()`, `rd_hop(15)`, `rd_defect(1)`, `d = sqrt(res0 / res1)`. Then the reader that begins after hop `p`, for `p` from 1 to 14 with the same directions and `r` (210 cases, counted from 0, `p` outermost, then the directions, then `r`): `rd_init(18, 2, 0, 1, pi/24, -1/3, 0.25)`, `fd_set_twist(18 kappa)`, `rd_hop(p)` on the zero field, the plane wave of seed `600 + case` written at `rd_field_ptr(0)`, `rd_sync()`, `rd_hop(15)`, `rd_defect(1)`, the same `d`. The algebra: on a plane wave a hop along axis `a` by `w` sites is the 2 by 2 matrix `exp(-i kappa_a w sigma_a)`; `A` is the product of the fifteen fine hops `p` to `p + 14`, taken mod 15 (`p = 0` for the first 15 cases); `B` is the product of the first frame's five hops at three times the angle (`rd_sync` starts the coarse tier at its hop 0; in fifteen fine hops it takes its first five, and one of its sites is three fine sites); `alg = norm_F(A - B) / sqrt 2`. Bar, on all 225 cases: `abs(d - alg) <= (560 + 1306 alg) u`. Count, the same for every `p`: the two lattice paths `(129 kappa_n + 25)` with `kappa_n <= 1.056` the fine norm over the kept norm (fifteen fine hops and a view, 102; a view, 27; five coarse hops, 25), 162; the host's plane wave 9; the twist table against the wave 55; the host's twenty matrix products 334; the two sums of 1,296 terms `1306 alg`. Prototype: largest difference 1.577e-14, 0.0686 of its bar (6.217e-14 at `alg = 0`, 2.506e-13 at the largest `alg`, 1.2995). Pinned with it at `r = 0.0125`, to four decimals: `d / r^3` after the sync at hop 0, `(1,0,0)` 0.0000, `(1,1,0)` 27.1913, `(1,1,1)` 31.2935, `(2,1,-1)` 23.7702, `(0.36, 0.48, 0.8)` 30.9561; `d / r^2` on `(0.36, 0.48, 0.8)` after the sync at hop `p` = 1 to 14, 3.7683, 5.8666, 5.6707, 4.3053, 0.3873, 5.3620, 4.3558, 3.7106, 4.7467, 0.3858, 5.6817, 4.7814, 5.3219, 5.8464 (at the frame boundaries 5 and 10 the price is third order: 0.3873 and 0.3858 are `d / r^3` of 30.98 and 30.86). A note with no bar, the order in `r` on `(0.36, 0.48, 0.8)` (the plane wave of seed 79 walked `p` hops, then `rd_sync()`, `rd_hop(15)`, `rd_defect(1)`; log2 of `d(2r) / d(r)` at `r = 0.0125` and `0.00625`): hop 0 2.998, 3.000; hop 1 1.903, 1.951; hop 2 2.030, 2.014; hop 5 3.000, 3.000; hop 7 2.105, 2.055; hop 10 2.994, 2.998.
- **G-RD6, the view and its ledger.** (a) EXACT: at every record and component `D_c` is `W_c - sq(a_c)` on bits (inside G-RD3). (b) Side 18, 3 tiers, the random state of seed 900: `abs(sum W_j - 1)` and `abs(sum sq(a_j) + sum D_j - sum W_j)` for `j = 1, 2`, and for the plane wave `kappa = (0.036, 0.048, 0.08)` of seed 901 under its twist, `abs(sum D_1 - (1 - F(1)))` and `abs(sum D_2 - (1 - F(1) F(3)))` with `F(m) = product over axes of ((1 + 2 cos(m kappa_a)) / 3)^2`: each `<= (13 V + 124) u` with `V = 5832`, which is 8.431e-12 (the host's normalising sum of `12 V` squares and the ledger's sums; 124 for the wave and two views). (c) One site of amplitude 1 at `(9, 9, 9)`, component 0: the kept norm is `1/27` at tier 1 and `1/729` at tier 2 and the dropped `26/27` and `728/729`, each within `2 u`. (d) An origin is a translation: with twist `(0.3, -0.7, 1.1)` and origin `(1, 2, 0)`, the view of a field equals the view at origin 0 of the same field moved by the origin, the host turning the wrapped sites by `TW` with `cmul` in the order x, y, z: the amplitudes EXACT, and every `W_c` within `108 u W_c` (three wrap products at `17.1 u` on the squared modulus, the two `sq`, the two sums of 27). Prototype: (b) 1.565e-14; (c) 6.939e-18; (d) 0 differing bytes and 3.54 in units of `u W`.
- **G-RD7, the kick and the mode read.** Side 12, every stack `rd_init(12, 1, 0, 1, pi/24, -1/3, 0.25)`, `V = 1728`. (a) For each axis, the random state of seed `40 + axis`, `rd_kick(0, axis, 1, -2, 3, 0.37, 0.2)`: the weight `sq(u) + sq(d)` of every site and copy is kept within 23 units of `u` times itself, and the field moved (largest change above 1e-3). Count: the table's `cis`, `4 u` on each of `co` and `si`, `8 sqrt 2`; the kick's products and sums `4 sqrt 2`; the host's two weights 6; 22.97. (b) Then `rd_kick` with `-0.37`: every component is back within 17 units of `u` times the 2-norm `sqrt(sq(u) + sq(d))` of its site and copy. Count: `cis(-x)` is `conj(cis(x))` on bits, so the second table is the first one conjugated; the table's departure from unit modulus `8 sqrt 2`; the two kicks' products and sums `2 sqrt 2`; the host's difference 2; 16.14. (c) Mode zero against the family: the random state of seed 50 in the `fd_` field, after `fd_init(12, 1, pi/24, -1/3, 0.25)`, and in tier 0; `rd_mode(0, 0, 0, 0, a)` gives `res0 = fd_norm2()` within `(7 V + 5) u`, 1.343e-12, and `res2 = fd_charge_current(a)` within `(4 V + 4) u`, 7.678e-13, for `a = 0, 1` and within `(4 V + 6) u` for `a = 2`; and `res1 = res3 = 0` on bits (the table's entry 0 is `cis(0) = (1, +0)`). Count, relative to the norm: `fd_norm2` adds the `6 V` squares of each lane in one f64x2 accumulator and then the two lanes, `(6 V + 1) u`, and `res0` adds `V` site densities of five roundings each, `(V + 4) u`; `fd_charge_current` adds `3 V` terms of mixed sign in one chain, `(3 V + 1) u`, and `rd_mode` adds three a site and then `V` sites, `(V + 3) u`; along z `sq(u) - sq(d)` rounds once more on a path, `(3 V + 2) u` and `(V + 4) u`. (d) A density wave: the real part of component 1 (`u_1`) with squared modulus `(1 + cos theta) / V`, `theta = 2 pi m.x / 12` in the host's `Math`, for `m = (1,0,0)`, `(1,1,-1)`, and `(1 + sin theta) / V` for `m = (0,2,0)`, every other number 0: `rd_mode(0, m, 2)` reads `1/2`, and `-i/2` for the sine, in density and in spin along z, within `(V + 51) u`, 1.975e-13. Count: the sum of `V` terms and its product, `V`; the table 17.6; the host's cosine 28.2 (the angle within `2.36 u` relative, `Math.PI` 0.36 and the product and the division one each, on `abs(theta) <= 2 pi 22 / 12 = 11.52`, and `Math.cos` 1); the host's `1 + cos`, division by `V` and root, and the kernel's square, 5; `V + 50.8`. (e) The Bessel identity, on unit states of copy 0: a uniform spin along x (up and down each `sqrt(1/(2V))`), `rd_kick(0, 2, 0, 1, 0, s, 0)` for `s = 0.1, 0.4`; `rd_mode(0, 0, 1, 0, 1)` reads `res2 = -(J_1(2s) - J_11(2s) + J_13(2s))` (on a side of 12 the harmonics 11 and 13 fold onto 1), `res3 = res0 = res1 = 0`, and `rd_mode(0, 0, 0, 0, 0)` reads `res2 = J_0(2s) + 2 J_12(2s)`; the same about x (a spin along y, up `sqrt(1/(2V))` and down `i sqrt(1/(2V))`, `rd_kick(0, 0, 0, 0, 1, s, 0)`, read along z, wave `(0,0,1)`) and about y (a spin along z, up `sqrt(1/V)`, `rd_kick(0, 1, 1, 0, 0, s, 0)`, read along x, wave `(1,0,0)`) at `s = 0.3`; each within `(V + 55) u`, 1.980e-13, with the host's `J_n` a power series of 40 terms. Count: the sum, `V`; the read's table 17.6; at each site 33.2, relative (the kick's and the read's roundings 7, the kick table's `cis` `8 sqrt 2 = 11.3`, the kick's angle `2 x 18.6 x 0.4 = 14.9`); the host's Bessel sums 3.5; `V + 54.3`. Prototype: (a) 5.28, (b) 2.90, (c) 9.992e-16, (d) 4.552e-15, (e) 4.330e-15 about z and 2.609e-15 about x and y.
- **G-RD8, the marks.** EXACT. `rd_init(18, 3, 0, 1, pi/24, -1/3, 0.25)`, the random state of seed 60 with four sites of one equal weight (sites 5, 700, 701, 4000: each site's twelve numbers zeroed, then the real part of component 1 set to 0.25, weight 0.0625) and a heavy site in each copy (one real part overwritten and the site's other eleven numbers left: site 3000 component 0, copy 0, at 0.5; site 3001 component 2, copy 2, at 0.4; site 17 component 4, copy 1, at 0.3), with no renormalising; origins `(1, 0, 2)` and `(2, 1, 0)`, `rd_view()`. The records of `rd_marks(64, 0, 0, 0.055)`, `rd_marks(5000, 0, 0, 0.055)`, `rd_marks(512, 0, 0, 0.055)`, `rd_marks(513, 0, 0, 0.055)` (the edge of the coarse sphere: `flags` 0 on all 512, 2 on all 513), `rd_marks(2048, 1, 1, 0.1)`, `rd_marks(100, 1, 2, 0.1)`, `rd_marks(2048, 2, 1, 0.1)`, `rd_marks(3, 2, 2, 0.1)`, then after `rd_sync()` and `rd_hop(4)`, `rd_marks(2048, 1, 0, 0.1)`, `rd_marks(2048, 2, 0, 0.1)`, and `rd_marks(0, 0, 0, 0.055)`, are the rule of section 6 field by field, and `lit` is the rule's count; `rd_marks(10, 3, 0, 1)`, `rd_marks(10, 0, 1, 1)`, `rd_marks(10, 1, 3, 1)` write nothing and leave `lit` 0; an empty field (`rd_init(18, 2, 0, 1, pi/24, -1/3, 0.25)` and nothing written) gives `rd_marks(10, 0, 0, 1) = 0`. (e) A host's records (rule 9), each case on a fresh `rd_init(18, 3, 0, 1, pi/24, -1/3, 0.25)` with its field written and `rd_view()`: with the random state of seed 61: `rd_marks(228, 1, 1, 0.1)`, `rd_marks(216, 1, 1, 0.1)`, `rd_marks(220, 1, 1, 0.1)`; with five sites lit on a field of zeros (sites 5, 700, 701, 4000, 3000: the real part of component 0 at 0.4): `rd_marks(64, 0, 0, 0.055)`, `rd_marks(14, 0, 0, 0.055)`; with the random state again: `rd_marks(2048, 2, 1, 0.1)`. After each, twelve calls `rs_put52(2, -0.5 + 0.01 i, 0.5, -0.5, 0.004, 0, 0, 0.5, 0.5 - 0.02 i, -0.5, 0, 0xffc7b08f, 0, 0, 0, 0)` for `i = 0` to 11 and one `rs_marks_end()`. The marks written are 216, 216, 216, 5, 5, 8 and the records appended 12, 0, 4, 12, 9, 12; `rs_marks_end()` and `rs_mark_count()` return their sum; no byte of the marks written before moves; each appended record is the family's 52 bytes for those sixteen values (kind 2, colour bytes `8f b0 c7 ff`, tag 0). Prototype: written and lit 64 of 5832, 2048 of 5832, 512 of 5832, 513 of 5832, 216 of 216, 100 of 216, 8 of 8, 3 of 8, 216 of 216, 8 of 8, 0 of 5832; 0 wrong marks, 0 wrong counts, 0 of the six append cases off; the first seven tags 3001, 3002, 18, 6, 701, 702, 4001.
- **G-RD9, a view, a price, a mode read and a draw move nothing.** EXACT. `fd_init(12, 1, pi/24, -1/3, 0.25)` with the random state of seed 71 in the `fd_` field; `rd_init(18, 3, 1, 1, pi/24, -1/3, 0.25)` with the random state of seed 70 in tier 0, `rd_sync()` and `rd_hop(7)`. A hash of the walk (header bytes 0 to 15, 20 to 31 and 64 to 255, and both buffers of every tier), of the family's pages (`0x40000` to `0x300000`, and bytes 0 to 15 and 24 to `0x15000`), and of the views. `rd_view` leaves the walk and the family as they were; `rd_defect(1)`, `rd_defect(2)`, `rd_mode(0, 1, 2, 3, 0)`, `rd_mode(2, 1, 0, 0, 2)`, and `rd_marks(2048, 0, 0, 0.05)`, `rd_marks(2048, 1, 1, 0.05)`, `rd_marks(2048, 2, 2, 0.05)` leave walk, family and views as they were. Then `rd_hop(8)`: the walk equals the walk of a fresh stack (the same `rd_init` and seed 70) taken through `rd_sync()` and `rd_hop(15)` with no call between. `rd_read` and `rd_kick` turn the field and are not in this gate. Prototype: 0 calls moved something; the two walks are equal.
- **G-RD10, the clocks.** `rd_init(18, 3, 1, 1, pi/24, -1/3, 0.25)`, the random state of seed 31, `rd_sync()`. After every one of 150 `rd_hop(1)`, after `rd_hop(75)`, and after every one of 225 `rd_hop_inv(1)`: `hop_j = floor(n / 3^j) mod 15`, `sub_j = n mod 3^j`, `beats = floor(n / 15)`, EXACT. Back at `n = 0` the three fields equal their start: tier 0 in 2-norm, and the largest component over the three, within `2040 u`, 2.265e-13 (30 beats of tier 0 at ten two-count hops and six pulses each). The count holds for this call: schedule 1 pulses six times a beat, and the shear coefficients of `ROT`, `tan(alpha/2)` and `sin alpha` at `alpha = theta*q = -0.0436` and `theta*mix = 0.0327`, are below 0.05; schedule 2 would pulse fifteen times a beat, `30 x (10 x 2 + 15 x 8) = 4200 u`. One more `rd_hop_inv(1)`: `beats = -1`, `hop_0 = 14`, `hop_1 = 14`, `sub_1 = 2`, `sub_2 = 8`, EXACT. Prototype: 0 wrong clock words; 1.437e-15 in 2-norm, 2.342e-17 largest component.
- **G-RD11, the refusals.** EXACT. `rd_init` with side 1, 56, 7; tiers 0, 5, and 3 at side 12; mask 4 at 2 tiers; schedule 3; theta 1e101; `theta*q = 1e7`; and `rd_init(54, 4, 15, 2, ...)` returns 1, 1, 1, 2, 2, 2, 3, 4, 5, 5, 0. On that largest stack the header reads magic, 4 tiers, tier 3 of side 2 and period 27, tier 0 of volume 157,464. Then: `rd_set_origin(0,..)`, `(4,..)`, `(1, 3, 0, 0)`, `(3, 2, 2, 2)` return 1, 1, 1, 0; `rd_shift(4, 0, 1, 0)`, `(0, 3, 1, 0)`, `(0, 0, 0, 0)`, `(3, 0, 3, 0)`, `(0, 0, 54, 2)` return 1 each; `rd_encounter(4, 0)`, `(0, 2)`; `rd_defect(0)`, `(4)`; `rd_mode(4, ..)`, `(0, 0, 0, 0, 3)`; `rd_kick(4, ..)`, `(0, 3, ..)` return 1 each; `rd_kick(0, 0, 0, 0, 0, 1e7, 0)` returns 2; `rd_field_ptr(4)`, `rd_view_ptr(4)`, `rd_view_ptr(0)` return 0; `rd_read(4, 1, 1, 1, 0.1)` returns 1; `rd_read` with the axis `(0, 0, 0)`, `(1e101, 0, 0)`, `(NaN, 0, 1)`, `(1e-160, 0, 0)` and with the angle 1e7 returns 2; `rd_read(3, 1, 1, 1, 0.1)` returns 0; `rd_hopcode(15)` and `rd_hopcode(-1)` return -1; `rd_hopcode(0..14)` is the table of 3.2. Prototype: 0 wrong codes.
- **G-RD12, the cost.** On a quiet machine, best of 5; left out of CI by `--no-cost`. (a) At side 24, `fd_init(24, 1, pi/24, -1/3, 0.25)` and `rd_init(24, 1, 1, 1, pi/24, -1/3, 0.25)` with the random state of seed 5 in both fields: one call `rd_hop(300)`, 300 fine hops, costs at most 1.24 times one call `fd_beat(20)`, twenty beats. The two are the same shifts and pulses. 1.24 is a placed bar, not a derived one: the geometric middle of 1 and 1.537, the lowest ratio the plant P-RD12 showed on the prototype before the review. It is put to the research lead as a ruling with this freeze. (b) The staked benchmark against the reference: fifteen hops at side 54 with four tiers, pulses on tier 0 (`rd_init(54, 4, 1, 1, pi/24, -1/3, 0.25)`, the random state of seed 6, `rd_sync()`, then `rd_hop(15)`), are faster in the kernel than fifteen hops of tier 0 alone in the Node reference. The ship rule (CLAUDE.md, "Kernel and referee") names the referee: the tier ships after the Rust referee matches it bit for bit and the race is run against the referee. Prototype before the review: ratio 0.939, 0.953, 0.995 and 0.978 on four runs; reference over kernel 2.05, 2.38, 1.88 and 2.71 (on the last run 113.7 ms against 308.0 ms); the views of the largest stack 5.1 ms; 2,048 marks 7.1 ms. After the review, on the rebuilt prototype: the first full run of the gates read 1.950 and 0.85 (RED: `rd_hop(300)` 291 ms against 149 ms for `fd_beat(20)`, load average 0.19); G-RD12 alone then read 0.925 and 2.53, 1.178 and 2.03, 1.074 and 2.09, and the next two full runs 1.035 and 2.13, 0.951 and 2.69 (on the last, `rd_hop(300)` 166.9 ms against 175.6 ms, fifteen hops of the largest stack 98.4 ms against the reference's 264.5 ms, its views 8.2 ms, 2,048 marks 9.7 ms).
- **G-RD13, the read.** (a) EXACT against the reference: `rd_init(12, 1, 0, 1, 0, -1/3, 0)`, the random state of seed 130, `rd_read(0, 0.3, -1.1, 0.7, 0.37)`: the field and the table's first five numbers (`co`, `si`, `ax`, `ay`, `az`). (b) The same field against the closed form `cos(angle) psi - i sin(angle) (n.sigma) psi` with the host's functions: every component within 23 units of `u` times the largest site amplitude `abs(u) + abs(d)`. Count: the kernel 13 (the table 8, the axis 1.3, the products and sums 3.7), the host 10. (c) Then `rd_read` with `-0.37`: back within 20 units. Count: `cis(-x)` is `conj(cis(x))` on bits, so the two reads compose to `(co^2 + si^2 abs(n)^2)` times the field, within 11.3 of it (`8 (cos 0.37 + sin 0.37) + 7 sin^2 0.37`); the first read's products and sums, carried by the second, 4.7 (`2 sqrt 2 + 3 sqrt 3 sin 0.37` of the copy's 2-norm); the second read's on its largest component 3.7 (`2 (cos 0.37 + sin 0.37) + 3 sin 0.37`); 19.7. Then four `rd_read(0, 1, 1, 1, pi/2)`: back within 30 units. Count: the inputs over the four turns 7.1 (`cis(fl(pi/2))` is `(6.12323399538461e-17, 1)` on bits, `4 abs(co) = 2.21 u`; the axis is `ax = ay = az = 0.5773502691896258`, `3 ax^2 - 1 = 2.42 u`, and four quarter turns give `abs(n)^4`, `2 x 2.42 u`); the first three turns' products and sums, each `1 + 3 sqrt 3 = 6.2` of the copy's 2-norm and carried by the turns after it, 18.6; the fourth turn's on its largest component, `1 + sqrt(22 / 3) = 3.7`, taken as 4; 29.7. (d) Against an independent program, the read-walk explorer's `conformance/unify/reader_explore/read-walk/field_reader.mjs`: `rd_init(28, 1, 0, 1, 0, -1/3, 0)`, a free walk (mask 0, no twist); the site `(14, 14, 14)` at amplitude 1 in copy 0, spin up (component 0) on one start and spin down (component 3) on the other; fifteen times `rd_hop(1)` then `rd_read(0, 1, 1, 1, eps * pi/60)`, on two instances `eps = +1, -1`: the overlap `<psi_+|psi_->`, the sum over every component of `conj(psi_+) psi_-` (the sign of its imaginary part follows this order), is `0.885684 + 0.045337 i` for spin up, and the spreads, the weight times `((x - 14) / 2)^2` summed over sites and the same in y and z, in cells, averaged over the two spins and the two branches, are `1.280761 2.088295 1.253129`, each within 5e-7, half a unit of the last decimal the explorer prints. Prototype: (a) 0 and 0 bytes; (b) 0.96; (c) 0.96 and 4.82; (d) 4.42e-7.

The random state of seed `s` on side `L`: the stream `g` is mulberry32 (`a = a + 0x6D2B79F5`; `t = imul(a xor a >>> 15, 1 or a)`; `t = t + imul(t xor t >>> 7, 61 or t) xor t`; the value `((t xor t >>> 14) >>> 0) / 4294967296`); the `12 L^3` numbers `g() - 0.5` in memory order, then scaled by one over the root of their sum of squares taken in that order. The plane wave of seed `s`: twelve numbers `chi_i = g() - 0.5`; at a site, `ph = kappa_x x + kappa_y y + kappa_z z`, component `k` is `(chi_2k cos ph - chi_2k+1 sin ph, chi_2k sin ph + chi_2k+1 cos ph)`; then scaled the same way.

The fixtures behind the printed numbers. Every gate but G-RD7(e), whose identity holds on a unit state, passes on any choice of them; a rerun of the printed numbers needs these. A case number counts from 0, the first-named list outermost. G-RD2: seed `100 + case`, sides, then schedules, then twists. G-RD4: seed `300 + case`, sides, then (no pulse, no twist) and (pulse, twist), then `c`. G-RD5: seeds `500 + case` and `600 + case`, as stated there. G-RD6: (b) and (c) on `rd_init(18, 3, 0, 1, pi/24, -1/3, 0.25)`, the random state of seed 900, and the plane wave of seed 901 under `fd_set_twist(18 kappa)`; (d) on `rd_init(18, 2, 0, 1, pi/24, -1/3, 0.25)`, the random state of seed 902. G-RD1, G-RD3 and G-RD7 to G-RD13: as stated there.

## 9. Plants (each must turn its gate red)

Each plant is one exact replacement of text that occurs once in its fragment (white space free), built into a copy. The unplanted copy is built and gated first and must be all GREEN: that is the control. `A` is `60_reader_simd.wat`, `M` is `70_reader_marks_simd.wat`. The last column is what the prototype printed.

| plant | fragment | the text | becomes | gate | shown |
|---|---|---|---|---|---|
| P-RD0 | A | `(call $zero16 (global.get $RDH) (i32.const 256))` | `(memory.fill (global.get $RDH) (i32.const 0) (i32.const 256))` | G-RD0 | the build stops: "bulk memory support is not enabled" |
| P-RD1 | A | `(global.set $SRC (global.get $rd_keep_src))` | `(global.set $SRC (global.get $rd_keep_dst))` | G-RD1 | 181,883 bytes, 5 returns |
| P-RD2 | A | `(if (call $fd_hit (local.get $h)) (then (call $fd_encounter (i32.const 0))))` | `(if (call $fd_hit (i32.add (local.get $h) (i32.const 1))) (then (call $fd_encounter (i32.const 0))))` | G-RD2 | 10,755,248 bytes forward |
| P-RD2b | A | `(call $fd_encounter (i32.const 1))` | `(call $fd_encounter (i32.const 0))` | G-RD2 | 0 forward, 16,392,581 backward |
| P-RD3 | A | `(f64x2.mul (local.get $sum) (f64x2.splat (global.get $INVROOT27)))` | `(f64x2.div (local.get $sum) (f64x2.splat (f64.const 5.196152422706632)))` | G-RD3 | 6,082,647 bytes against the twin, 36,216 of them at the first `rd_view` |
| P-RD4 | A | `(call $shift (local.get $axis) (local.get $w) (local.get $inv))` | `(call $shift (local.get $axis) (i32.const 1) (local.get $inv))` | G-RD4 | `d` = 1.501 |
| P-RD5 | A | `(i32.store offset=4 (local.get $t) (i32.const 0))` | `(i32.store offset=4 (local.get $t) (i32.const 5))` | G-RD5 | 5.329e-1 |
| P-RD6 | A | `(else (f64.load offset=96 (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 3)))))` | `(else (call $sqnorm (local.get $v)))` | G-RD6 | ledger 9.641e-1 |
| P-RD6b | A | `(call $cmul (local.get $v) (v128.load (global.get $TW)))` | `(call $cmul (local.get $v) (call $conj (v128.load (global.get $TW))))` | G-RD6 | 3,044 amplitude bytes |
| P-RD7 | A | `(call $cmul (local.get $d) (call $conj (local.get $rot)))` | `(call $cmul (local.get $d) (local.get $rot))` | G-RD7 | Bessel 3.688e-1 |
| P-RD7b | A | `(f64.sub (local.get $r1) (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph))))` | `(f64.add (local.get $r1) (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph))))` | G-RD7 | the sine wave 1.000 |
| P-RD8 | M | `(f64.lt (local.get $wa) (local.get $wb))` | `(f64.gt (local.get $wa) (local.get $wb))` | G-RD8 | 3,688 wrong marks |
| P-RD8b | M | `(call $put52 (i32.const 7)` | `(call $put52 (i32.load offset=12 (global.get $STYLE))` | G-RD8 | 3,688 wrong marks |
| P-RD8c | M | `(local.set $lit (i32.add (local.get $lit) (i32.const 1)))` | `(local.set $lit (local.get $n))` | G-RD8 | 11 wrong counts |
| P-RD8d | M | `(i32.store offset=16 (global.get $RDH) (local.get $lit))` | `(i32.store offset=16 (global.get $RDH) (local.get $lit)) (i32.store (i32.const 20) (local.get $lit))` | G-RD8 (e) | 5 of the six append cases off; every other marks check GREEN |
| P-RD8e | M | `(i32.gt_u (local.get $n) (i32.const 512))` | `(i32.ge_u (local.get $n) (i32.const 512))` | G-RD8 | 512 wrong marks |
| P-RD9 | A | `(f64.store offset=32 (global.get $RDH) (local.get $d0))` | `(f64.store offset=8 (global.get $RDH) (local.get $d0))` | G-RD9 | 3 call groups moved the walk; the two walks differ |
| P-RD10 | A | `(local.set $h (i32.const 14))` | `(local.set $h (i32.const 13))` | G-RD10 | 691 clock words, 1.416 |
| P-RD11 | A | `(i32.gt_u (local.get $side) (i32.const 54))` | `(i32.gt_u (local.get $side) (i32.const 56))` | G-RD11 | "memory access out of bounds" |
| P-RD11b | A | `(if (i32.gt_u (local.get $p) (i32.const 14))` | `(if (i32.gt_u (local.get $p) (i32.const 15))` | G-RD11 | 1 wrong code |
| P-RD12 | A | `(call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))` | `(call $fd_encounter (i32.const 0)) (call $fd_encounter (i32.const 1)) (call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))` | G-RD12 | ratio 2.334 and 1.739 on the two runs after the review; 1.537, 1.594, 1.626, 1.649, 1.736, 1.795 on six runs before it |
| P-RD13 | A | `(local.set $up (call $complex (local.get $ax) (f64.neg (local.get $ay))))` | `(local.set $up (call $complex (local.get $ax) (local.get $ay)))` | G-RD13 | 73,792 bytes |

P-RD2 is the schedule one sub-step early: under schedule 0 its pulses follow hops 0, 3, 5, 8, 10 and 13, at frame positions 1 and 4, where Lean's `pairA` falls (3.2).

Prototype, rebuilt after the review: control all GREEN; 22 of 22 caught. Each plant names the gate it must turn and is nonzero in the sector the plant acts on.

## 10. What the tier states, and what it does not

**It states:**

1. The family's field walk taken one hop at a time is the family's beat, on bits, forward and back (G-RD2).
2. The 27-to-1 view of a frame whose hops are three times as long is the frame one tier up, to the rounding count (G-RD4). This is `ForcedThree.tripled_is_driven` on the kernel.
3. On the free walk a reader that begins at a frame boundary (phase 0, 5 or 10: tier 0's `hop` at `rd_sync`) pays at third order in the wave number, and one that begins inside a frame pays at second order (G-RD5, which syncs at all fifteen phases, and its pinned decimals: `d / r^3` at phase 0, `d / r^2` at phases 1 to 14). Regime: side 18 to 6, plane waves, `r` from 0.0125 to 0.4 radians a site.
4. The ledger: at every block and component what is dropped is the rounded difference of what was there and what is kept, on bits (G-RD6(a), inside G-RD3); summed over a tier, kept plus dropped is what was there within G-RD6(b)'s bar.
5. A view, a price, a mode read and a draw change no field and no clock (G-RD9).
6. The read on one branch is a unitary turn of every site's spin about the stated axis (G-RD13), for an axis of length at least `1e-150`; a shorter one is refused (5.4, G-RD11).

**It does not state:**

1. A viscosity, a rent or a return. Those are the stakes' reads, on the committed walker kernel (`conformance/unify/TAGGED_RETURN1_STAKE.md`, `conformance/unify/TRIPLE_CELL1_STAKE.md`).
2. That the tier map closes under the present pulse. The tier-reader explorer measured that it does not (`conformance/unify/reader_explore/tier-reader/REPORT.md`, section 2e): the price `d` of the view over one fine beat, per unit of kept norm, side 18 to 6, `theta = pi/24`, `q = -1/3`, schedule 0 or 1, on a uniform state with one random spin and copy vector at every site, is 0.2207 with the coarse pulse at the same angle, and 1.203e-2 with it tripled at mix 0.25, a failure at zeroth order in the wave number. At mix 0 tripled the uniform state closes (8.167e-16), and a plane wave pays at first order off the y axis: `d / r` 1.0906 along `(0.36, 0.48, 0.8)` and 0.2957 along x at `r = 0.0125`, and 4e-16 along y. The mask lets a host pulse a coarse tier; what law a coarse tier's pulse obeys is campaign work, not this contract.
3. Water. No export names an atom or a molecule.
4. A kept reader inside the kernel. An instance is one branch; the reader's record is host arithmetic over two instances.
5. Anything about more than one walker. The field is one walker's amplitude.
6. A Rust referee, a GPU tier or a native tier. The Rust referee is owed before this tier ships (G-RD12); a GPU tier and a native tier are owed after it ships.

**What was cut, and the smallest change that brings each back:**

| cut | why | the change |
|---|---|---|
| a mixed-tier allocator with boxes, a phase hue, a heading colour, bubbles and an info record | it is the pages' own law, and it has not been run in WebAssembly. Its call takes seven arguments (`cap, j, eps, mode, rho_ref, px_site, px`) against `rd_marks`'s four, with six mode bits, twelve phase-hue sectors, a split test by a block's width on the screen, a second branch, bubbles and a 64-byte info record | a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment; it moves no byte and no export of this contract. Its second branch needs a second field and a second set of views: 249 pages more, 798 in all. Until then a page's host allocates from the view records of section 4 and appends its marks through the family's `rs_put52` |
| the reader's cadence and order inside `rd_hop` | the turn is the kernel's; when it falls is a loop in the host, and one more clock in the kernel needs its own reference | none needed: `rd_hop(1)` and `rd_read` |
| `rd_conj`, the mirror as an export | the mirror is a byte rule on the field and a negated twist, both reachable | host: `(u, d) <- (conj d, -conj u)` on the bytes at `rd_field_ptr(0)`, and `fd_set_twist` negated |
| `rd_half`, `rd_drive` | `rd_shift` is both | none needed |
| `rd_phase_reset`, `rd_set_phase` | a scene starts with `rd_init`; a reader begins with `rd_sync` | none needed |
| `rd_set_cell`, `rd_seed_*` | the field is in memory at a stated layout | host writes |
| `rd_tiers`, `rd_beats`, `rd_lit` as exports | header words 4, 8, 16 | three one-line exports if a page wants names |
| a clamp on `D` | it would break the ledger on bits | the host clamps where it draws |
| the few-walker tensor, a word or a reader bit on a walker | the committed `kernel_walkers_simd.wasm` is that instrument | none |
| a twist and rotation rows for each tier | no choice of the present pulse's angle and mix closes the tier map (above); the free walk needs none | campaign work |
| sides above 54 | 54 is the largest even side divisible by 27 whose two fields fit the pages asked | a tier of its own |
| action at a distance, a weight plane filled by the host | not needed by a read here | none |

## Appendix R. The inherited hop and pulse (part of the contract)

The family has no SPEC of its own (`GANTT.md` A14: "there is no one kernel to pin"). The reader tier calls the family's `$shift` and `$fd_encounter` as they stand in `engine/kernel/src_relational_simd/20_encounter_simd.wat` (sha256 `a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0`). This appendix states the two operations so that the reference can be written without that file.

Evidence that the text below is the family's operation on bits: the JavaScript of R.3, run a hop at a time, gives 0 differing bytes against `fd_beat(1)` and against fifteen `rd_hop(1)` on 36 cases (sides 6, 12, 18, 24; schedules 0, 1, 2; twists `(0, 0, 0)`, `(0.3, -0.7, 1.1)`, `(1.9, 0.4, -2.2)`; after every hop at sides 6 and 12 and after the fifteenth at all four), forward and backward: the prototype's G-RD2.

Notation is section 1's: a site holds, for each copy `k = 0, 1, 2`, an up amplitude `u_k` and a down amplitude `d_k`, each complex; `cmul`, `ti` as in section 1; every lane is one rounded f64 operation.

### R.1 `shift(field, l, axis, w, TW, inv)`

Reads the tier's field `src` and writes its other buffer `dst`; then the two are exchanged. `1 <= w <= l`.

```
stride = 1, l, l*l            for axis 0, 1, 2
delta  = stride * w
period = stride * l
(c, s) = TW[axis]             the box's twist on that axis, [cos, sin]
forward:  fp = (c, -s)   fm = (c,  s)
inverse:  fp = (c,  s)   fm = (c, -s)

for every site i in raster order, with coord its coordinate on the axis:
  lo = (coord < w)            hi = (coord + w >= l)
  pl = i - delta, plus period when lo
  ph = i + delta, minus period when hi
  forward:  pp = pl   pm = ph   wp = lo   wm = hi
  inverse:  pp = ph   pm = pl   wp = hi   wm = lo

  for k = 0, 1, 2, with u(x), d(x) copy k's amplitudes at site x of src:
    axis 2:   plus  = u(pp)
              minus = d(pm)
    axis 0:   plus  = 0.5 * (u(pp) + d(pp))
              minus = 0.5 * (u(pm) - d(pm))
    axis 1:   e(x)  = (d(x).im, -d(x).re)                      that is -i d(x); exact
              plus  = 0.5 * (u(pp) + e(pp))
              minus = 0.5 * (u(pm) - e(pm))
    if wp:    plus  = cmul(plus, fp)
    if wm:    minus = cmul(minus, fm)
    axis 2:   u'(i) = plus            d'(i) = minus
    axis 0:   u'(i) = plus + minus    d'(i) = plus - minus
    axis 1:   u'(i) = plus + minus    o = plus - minus    d'(i) = (-o.im, o.re)     that is i o; exact
```

Every sum and difference is lane by lane. `0.5 *` is exact. In words: the spin is split along the hop's axis; the part pointing forward arrives from `w` sites behind, the part pointing back from `w` sites ahead, and an amplitude that crossed the box edge is turned by the box's twist. The inverse takes each part back the way it came and turns it the other way.

### R.2 `pulse(field, ROT, inv)`

In place. `ROT` row `r` is `[t_r, s_r, sign_r, 0]` (section 3.1's `rot`): row 0 for the angle `theta*q`, row 1 for `theta*mix`.

```
layer(r):                                       r = 0 or 1
  t = t_r;  s = s_r;  if inv:  t = -t;  s = -s
  for every site in raster order:
    for k = 0, 1, 2:
      a = u_k                                   the up amplitude of copy k
      b = d_((k + r) mod 3)                     the down amplitude of copy k (r = 0) or of the next copy (r = 1)
      on each of the two lanes, in this order:
        a = a - t * b
        b = b + s * a
        a = a - t * b
        a = a * sign_r
        b = b * sign_r
      store a and b

forward:  layer(0) then layer(1)
inverse:  layer(1) then layer(0)
```

Each layer is a plane rotation by its angle, written as three shears, between a copy's up amplitude and a down amplitude: its own (row 0) or the next copy's (row 1). Within a site the three pairs of a layer share no amplitude.

### R.3 The same two operations as run (JavaScript)

From the tier-reader explorer's `fdref.mjs` (sha256 `b192783fc401c442ff18bc596702628973bf33f8b719f5c11917817c4db2beb8`), unchanged. Layout: twelve f64 a site, component `2*(3*spin + copy)`, real then imaginary. `tw` is `[cx, sx, cy, sy, cz, sz]`; `rot` is `[t0, s0, sign0, t1, s1, sign1]`. In the reference these two tables come from section 3.1's `cis` and `rot`, never from the host's `Math.cos` and `Math.sin`.

```js
export function shift(src, L, axis, w, tw, inv = false) {
  const V = L * L * L, dst = new Float64Array(12 * V);
  const stride = axis === 0 ? 1 : (axis === 1 ? L : L * L);
  const delta = stride * w, period = stride * L;
  const c = tw[2 * axis], s = tw[2 * axis + 1];
  const fpr = c, fpi = inv ? s : -s, fmr = c, fmi = inv ? -s : s; // forward: fp = conj(phase), fm = phase
  for (let i = 0; i < V; i++) {
    const coord = Math.floor(i / stride) % L;
    const lo = coord < w, hi = coord + w >= L;
    const pl = i - delta + (lo ? period : 0), ph = i + delta - (hi ? period : 0);
    const pp = inv ? ph : pl, pm = inv ? pl : ph, wp = inv ? hi : lo, wm = inv ? lo : hi;
    const bp = 12 * pp, bm = 12 * pm, o = 12 * i;
    for (let cpy = 0; cpy < 3; cpy++) {
      const up = 2 * cpy, dn = 6 + 2 * cpy;
      let plr, pli, mnr, mni;
      if (axis === 2) { plr = src[bp + up]; pli = src[bp + up + 1]; mnr = src[bm + dn]; mni = src[bm + dn + 1]; }
      else {
        let ur = src[bp + up], ui = src[bp + up + 1], dr = src[bp + dn], di = src[bp + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        plr = 0.5 * (ur + dr); pli = 0.5 * (ui + di);
        ur = src[bm + up]; ui = src[bm + up + 1]; dr = src[bm + dn]; di = src[bm + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        mnr = 0.5 * (ur - dr); mni = 0.5 * (ui - di);
      }
      if (wp) { const r = plr * fpr + (-pli) * fpi, im = pli * fpr + plr * fpi; plr = r; pli = im; }
      if (wm) { const r = mnr * fmr + (-mni) * fmi, im = mni * fmr + mnr * fmi; mnr = r; mni = im; }
      if (axis === 2) { dst[o + up] = plr; dst[o + up + 1] = pli; dst[o + dn] = mnr; dst[o + dn + 1] = mni; }
      else {
        dst[o + up] = plr + mnr; dst[o + up + 1] = pli + mni;
        let odr = plr - mnr, odi = pli - mni;
        if (axis === 1) { const t = odr; odr = -odi; odi = t; }
        dst[o + dn] = odr; dst[o + dn + 1] = odi;
      }
    }
  }
  return dst;
}

export function encounter(f, rot, inv = false) { // in place
  const n = f.length / 12;
  const layer = (cross) => {
    const k = cross ? 3 : 0; let t = rot[k], s = rot[k + 1]; const sg = rot[k + 2];
    if (inv) { t = -t; s = -s; }
    for (let i = 0; i < n; i++) {
      const b = 12 * i;
      for (let c = 0; c < 3; c++) {
        const pa = b + 2 * c, pb = b + 6 + 2 * ((c + cross) % 3);
        for (let l = 0; l < 2; l++) {
          let a = f[pa + l], bb = f[pb + l];
          a = a - t * bb; bb = bb + s * a; a = a - t * bb;
          f[pa + l] = a * sg; f[pb + l] = bb * sg;
        }
      }
    }
  };
  if (inv) { layer(1); layer(0); } else { layer(0); layer(1); }
}
```

---
