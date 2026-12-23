# Brief 2: the coarse clock, with heat and phase on it

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it
works, we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in
place as the build learns. Nothing of it is built when it is first written.

## 1. What it does

Every composite of the cube above the window carries one integer of energy and steps on its own clock. Heat moves
between composites that share a face; ice and liquid are read from the energy. A view of 3, 9 or 27 composites a
side stands around the focus at any level from 2 to 26, and the rest of the 1,578.6 m cube is the 26 siblings of
each ancestor: 1,093 composites for a view of 9 a side at level 11.

- **The demo.** `live(2)`: the cube liquid at melting, a view 330 µm across at level 11 at the cube's x− face, the
  face held 10 K under melting. Ice grows across the view at real time or faster. `front`: the whole cube as 27 × 27 ×
  27 composites, one face held 20 K under melting; the front follows Neumann's solution.
- **Exports.** `c_law`, `c_u`, `c_begin`, `c_face`, `c_paint`, `c_tick`, `c_settle`, `c_place`; the readings
  `c_h`, `c_temp`, `c_ice`, `c_reg`, `c_rem`, `c_book`, `c_wall`, `c_digit`, `c_ticks`, `c_leaves`, `c_digest`,
  `c_refusals`, `c_why`. The page reads the view's cells from memory at `$CFIN5`.
- **Two clocks.** The window keeps the fold's bits and its own 2.5 fs step: at 1.0 to 1.3 ms a step it passes about
  2 ps in a wall second while the coarse clock passes a second or more. The window is a picture of the matter's
  molecules on the molecules' own time. Setting its molecules to their composite's temperature and phase is brief
  3's hand-down.

Not in this capability: momentum, flow, sound and pressure above the window (a clock of its own, ratio 3, after a
sound speed and a viscosity are on the record); the model's own heat constants (brief 5); the page (brief 6).

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| Matter above the window is at rest and takes no heat from it, so heat above the window is a law of its own and the window's bits do not change | no coarse site is written under rule 3 | `S5M_RESULTS.md`, L3 |
| A level's count is a closed form, so one word of energy a molecule serves every level: one unit at level `L + 1` is 27 units at level `L` | `G_L = 16·3^(3L−4)`; the cube `16·3^77`; 1,352 sums close at 52 reads | the fold's W5 |
| Integer sums have no order and compose exactly: every flux is one integer taken from one place and put in another, so the ledger closes to the unit. A register of the fluxes through a fine block's side, handed to the coarser neighbour, is Berger and Colella's | bound 0 | `ScenePopulation.lean`, `pop_comp`; Berger and Colella 1989 (`PRIOR_ART.md` C112) |
| Where one step does not expand a distance, errors add and do not compound. The explicit step is monotone while a composite's own weight stays at or above 0: six faces, a face's factor at most 2 | `12·Fo ≤ 1`; `K = 1` | `Budget.lean`, `horizonBudget_le_of_nonexpansive`; Crandall and Tartar 1980 |
| A level's tick is its own law's. Heat crosses an edge `a` in a time of order `a²/α`, which grows by 9 a level | ratio 9 | `Tier.lean`, `stack` (`hi.step = lo.rate`) |
| A block stepped several times a step of its surroundings is a function of its start and the values held at its sides | replayed by C0 (b) | `MESH_DESIGN.md` §4.2; Berger and Oliger 1984 (`PRIOR_ART.md` C50) |
| Phase read from the energy through one caloric curve leaves no second variable to close | ice fraction `1 − u/ℓ` between 0 and `ℓ` | the enthalpy form of a melting front (`PRIOR_ART.md` C113) |

**The constants.** The record holds none of the declared model's heat constants. The clock runs on the row WATER,
DECLARED: `α_s` 115 Å²/ps, `α_l` 14.0 Å²/ps, `ℓ` 6.0 kJ/mol, `c_s` 0.0375 and `c_l` 0.075 kJ/mol/K, `T_m` 273 K: real
water's values near melting in round numbers. On 2026-12-23 each was read against the published formulations
and credited (`PRIOR_ART.md`, "The declared row WATER"): `ℓ`, `c_s`, `c_l` and `α_s` stand within 1.4% of them at
273.15 K, and `α_l` is liquid water's at 287 K, 4% over its value at 277 K. The formulations' own papers are on
hosts the session cannot reach and are not read. The model's own row is brief 5's and enters through `c_law`
with no change here.

**The arithmetic that sizes it.** An edge is `a_L = 3^(L−1)·E`, `E` = 6.210328 Å. The tick is the finest level's
`Fo·a_f²/α` at `Fo = 1/12`. A tick of a view 9 a side steps `729 + 26·(1/81)·(9/8)` = 729.4 composites. Real time
at level 11 on a view 9 a side needs 133.6 ns a composite or less; the estimate before any run was 40 ns. Read
(`S5T_RESULTS.md`): 1.116, 10.529 and 271.704 µs a tick on views of 3, 9 and 27 a side at level 11, which is 14.4
ns a composite at 9 a side. At those ticks:

| finest level | its edge | the tick | view 3 a side | view 9 a side | view 27 a side |
|---|---|---|---|---|---|
| 9 | 4.07 µm | 1.20 µs | 1.08 | 0.114 | 0.0044 |
| 10 | 12.2 µm | 10.8 µs | 9.70 | 1.03 | 0.040 |
| 11 | 36.7 µm | 97.4 µs | 87.3 | **9.26** | 0.36 |
| 12 | 110 µm | 877 µs | 786 | 83.3 | 3.23 |
| 14 | 0.990 mm | 71.0 ms | 6.37e4 | 6,750 | 261 |
| 22 | 6.50 m | 3.06e6 s | 2.74e12 | 2.90e11 | 1.13e10 |

The entries are seconds of the water's time a wall second.

*What a viewer sees at level 11.* A wall 10 K under melting against liquid at melting: `λ` = 0.174978 on WATER, and
ice is 0.1 mm thick after 0.071 s, 1 mm after 7.1 s and 10 mm after 710 s. At 1 mm the front moves 70 µm/s, 1.9
composites a second across a view of 330 µm.

*The words.* `|u| < 4,096` kJ/mol keeps `h` under `2^52`, exact as a double. Memory `571 571`. The module is 7,117
bytes over the fold's; the estimate before the build was 6,000 to 12,000.

## 3. Choices made here

1. **The ratio between levels is 9.** It is heat's own. A ratio of 3 belongs to the clock that carries momentum.
2. **The water that freezes on the page is WATER, declared**, until brief 5 measures the model's row.
3. **Heat crosses the cube's layers.** The coarse field is a declared continuum, so `kz = 9/16` carries the
   in-plane coefficient to z and is the demo's value. `kz = 0` is the films' own, which conduct nothing across a
   wall, and stays a parameter.
4. **The cost's bar is the product's**: real time at level 11 on a view 9 a side. The referee's time is reported
   beside it and gates nothing; a plain stencil in native code is no measure of this kernel.
5. **The film's own heat capacity and diffusivity are measured in brief 5**, with the drive and the column reading
   that measurement needs. They are no part of this module.

## 4. Build, precisely

**B1. The module.** `kernel_s5t.wasm` is `src_s5t/00_memory.wat`, `src_s5/99_water5.wat`, `src_s5/9a_table5.wat`,
`src_s5/9b_table5b.wat`, `src_s5w/9c_walk5.wat` and `src_s5t/9d_clock5.wat`, built by `build_s5t.sh` as
`build_s5w.sh` builds the walk module. The five shared fragments are not changed. The memory fragment is the
fold's with memory `571 571` and, above `$BANK5`'s end:

| base | region | bytes |
|---|---|---|
| `$CLK5` 0x22E0000 | the clock's words (B2) | 4,096 |
| `$CFIN5` 0x22E1000 | the finest block: up to 19,683 cells of 16 bytes, `h` i64 at 0 and `dh` i64 at 8 | 314,928 |
| `$CLEV5` 0x232E000 | levels 2 to 26: 27 cells of 16 bytes each, level `L` at `432·(L − 2)` | 10,800 |
| `$CFINN5` 0x2331000 | a placement's new finest block | 314,928 |
| `$CLEVN5` 0x237E000 | a placement's new levels | 10,800 |
| `$CW5` 0x2381000 | `w` of a block's cells, 19,683 f64 | 157,464 |

ending at 0x23A7718. With no clock begun every other export does on this module what it does on the fold's, to
the bit. No `c_*` function reads or writes a byte below 0x22E0000. `m_boot` and the inits do not touch the clock.

**B2. The clock's words**, at `$CLK5`:

| offset | word |
|---|---|
| 0, 4 | `law5`, `clk5` i32 |
| 8, 12 | `crefusals`, `cwhy` i32, which nothing sets back |
| 16 to 56 | the row: `al_s`, `al_l`, `ell`, `c_s`, `c_l`, `t_m` f64 |
| 64, 72 | `rs = al_s/al`, `rl = al_l/al`, `al = f64.max(al_s, al_l)` |
| 80, 88, 96 | the focus `FX`, `FY`, `FZ` i64 |
| 104, 108 | `f`, `p` i32 |
| 112, 120 | `fo`, `kz` f64 |
| 128 | `ticks` i64 |
| 136 | `leaves` i32 |
| 144 | six faces' `kind` i32 |
| 168 | six faces' `u` f64 |
| 216 | `wall[s]`, six i64 |
| 512 + 80·(L − 2), `L` = 2 to 26 | `reg[L][s]` six i64 at 0; `rem[L]` i64 at 48; `book[L]` i64 at 56; `digit[L]` i32 at 64 |

Sides `s`: 0 x−, 1 x+, 2 y−, 3 y+, 4 z−, 5 z+. Every byte not named is 0.

**B3. The mesh.** Levels and indices are the fold's (`SPEC_S5.md` Amendment 26 item 9): a composite of level `L`
has the index `(X div 3^(L−1), Y div 3^(L−1), Z div 3^(L−2))`, and `P_L` is the focus's. *The levels present* are
`f`, then every `L` from `f + p` to 26. The block of level `f` is the `N³` composites of level `f` inside
`P_(f+p)`, `N = 3^p`, cell `j = (jz·N + jy)·N + jx`; every cell is a leaf. The block of a level `L ≥ f + p` is the
27 children of `P_(L+1)`, `j = (jz·3 + jy)·3 + jx`; its cell `P_L` is *refined*, holds `h = 0` and is no leaf. For
`f + p = 27` the block of level `f` is the cube and no other level is present. The level *above* `f` is `f + p`,
and above `L ≥ f + p` it is `L + 1`. *The leaf that faces side `s`* of a level's block: for `M` from the level
above, ascending to 26, if `P_M` is not at the edge `s` of its block it is the sibling of `P_M` across `s`, at
level `M`; with none it is the cube's face `s`.

**B4. The law.** `u(h) = f64(h)·2^−40`. `w(u)`: `u ≤ 0.0` ? `rs·u` : (`u < ell` ? `0.0` : `rl·(u − ell)`). A step
of level `L` *by the part `e`* (`0 < e ≤ 1`), with `K = (fo·e)·2^40` and on z faces `Kz = ((fo·e)·kz)·2^40`:
(a) `$CW5` takes `w(u(h))` of every leaf of the block; every `dh ← 0`.
(b) Inside faces: a leaf `i` and its neighbour `i′` one up on an axis, both leaves:
`F = i64.trunc_f64_s(f64.nearest(K·(w_i − w_i′)))`, `Kz` for `K` on z; `dh_i − F`, `dh_i′ + F`. A face of the
refined cell is passed over.
(c) Sides: a leaf `i` at side `s` whose facing leaf is of level `M` at `w_o`, or a held face at `w_o = w(u_face)`:
`F = i64.trunc_f64_s(f64.nearest((K·q)·(w_i − w_o)))`, `q = 2.0/(1.0 + f64(3^(M−L)))` or `2.0` for a face, `Kz` for
`K` on sides 4 and 5; `dh_i − F`, `reg[L][s] + F`. An insulated face: nothing.
(d) If `L ≥ f + p`, the level below, `L′`, gives up its registers: for each `s`, `c = floor(reg[L′][s]/D)`,
`D = 27^p` for `L′ = f` and 27 otherwise, floor toward minus infinity; `reg[L′][s] − c·D`; if `P_L` is not at the
edge `s` of its block, `dh + c` for its sibling across `s`; otherwise `reg[L][s] + c`.
(e) Every leaf: `h ← h + dh`.
(f) If `L` is the highest level present: for each `s`, `c = floor(reg[L][s]/D)` with `L`'s own `D` (27, or `27^p`
when `L = f`), `reg[L][s] − c·D`, `wall[s] + c`.
Every `F` is a function of two values and the step's `K`; `dh` adds integers; so no order of faces or cells
changes a bit. A coarser leaf's `h` changes at (e) of its own level's step alone, so the finer levels read it as
it stood at that step's start.

**B5. `c_tick(n i64) → i64`.** Refused with code 1 unless `clk5 = 1`, and with code 7 unless `n ≥ 0`. `n` times:
a step of level `f` by 1; `ticks + 1`; then for the level above, `digit + 1`, and when it reaches `9^p` (for
`f + p`) or 9 it goes to 0, that level steps by 1, and the same is asked of the next level up. Returns `ticks`.

**B6. `c_settle() → i32`.** Refused with code 1 unless `clk5 = 1`. Levels ascending from `f + p`:
`e = (f64(digit) + e_below)/f64(radix)`, `radix` `9^p` or 9, `e_below` 0.0 at `f + p` and otherwise the `e` of the
level below; if `e > 0.0` the level steps by `e` and its `digit ← 0`. Returns the number of levels that stepped.
After it every composite stands at one time.

**B7. `c_law(al_s, al_l, ell, c_s, c_l, t_m: f64) → i32`.** Refused with code 8 unless each is above 0.0 and
under 1.0e6 (a NaN is neither); otherwise the row is stored, `law5 ← 1`, `clk5 ← 0`, and 1.
`c_u(t f64) → f64`: `t > t_m` ? `ell + c_l·(t − t_m)` : `c_s·(t − t_m)`; 0.0 with no row.

**B8. `c_begin(X, Y, Z: i64, f, p: i32, fo, kz, u0: f64) → i32`.** Refused, by the first that applies: code 1
unless `law5 = 1`; code 2 unless `0 ≤ X, Y < 3^26` and `0 ≤ Z < 3^25`; code 3 unless `f ≥ 2`, `1 ≤ p ≤ 3` and
`f + p ≤ 27`; code 4 unless `fo > 0.0` and `12.0·fo ≤ 1.0`; code 5 unless `0.0 ≤ kz ≤ 1.0`; code 6 unless
`|u0| < 4096.0`. Otherwise every word of B2 from offset 80 on is zeroed and both blocks' regions too, the
arguments are stored, every leaf takes `h0 = i64.trunc_f64_s(f64.nearest(u0·2^40))`, every face is insulated,
`clk5 ← 1`; returns the number of leaves, `27^p + 26·(27 − f − p)`.
`c_face(s, kind: i32, u: f64) → i32`: refused with code 1 unless `clk5 = 1`, code 7 unless `0 ≤ s ≤ 5` and `kind`
is 0 (insulated) or 1 (held), code 6 unless `|u| < 4096.0`; otherwise stored, and 0.
`c_paint(L, j: i32, u: f64) → i32`: refused with code 1 unless `clk5 = 1`, code 7 unless `L` is present and `j` a
leaf of its block, code 6 unless `|u| < 4096.0`; otherwise with `h1` formed as `h0` is: `book[L] + (h1 − h)`,
`h ← h1`, and 0.

**B9. `c_place(X, Y, Z: i64, f, p: i32) → i32`.** Refused with code 1 unless `clk5 = 1`, then codes 2 and 3 as in
B8. Otherwise: `c_settle`; every register that is not 0 goes to `rem` of its level and is zeroed; the new mesh is
built in `$CFINN5` and `$CLEVN5`, each new leaf taking *the old mesh's value* of its composite; the new mesh is
copied over the old; the focus, `f` and `p` are the new; every `digit ← 0`. `ticks`, `book`, `wall` and the faces
stay; `rem` of a level no longer present stays and is counted. Returns the number of leaves.
*The old mesh's value of a composite* of level `L`: if it lies in an old leaf (of its own level or a higher one),
that leaf's `h` (a hand-down: `G_L·h = 27·G_(L−1)·h` exactly). Otherwise it is the hand-up of its 27 children of
level `L − 1`, each valued the same way: `S` their sum, `h = floor(S/27)`, and `rem[L − 1] + (S − 27·h)`.

**B10. The readings.** `c_h(L, j) → i64`; `c_temp(L, j) → f64` (`u ≤ 0.0` ? `t_m + u/c_s` : (`u < ell` ? `t_m` :
`t_m + (u − ell)/c_l`)); `c_ice(L, j) → f64` (`u ≤ 0.0` ? 1.0 : (`u ≥ ell` ? 0.0 : `1.0 − u/ell`)): refused as
`c_paint`'s index is, returning 0. `c_reg(L, s)`, `c_rem(L)`, `c_book(L)`, `c_wall(s)` `→ i64` and
`c_digit(L) → i32`: 0 outside their range, no refusal. `c_ticks → i64`; `c_leaves → i32`; `c_digest → i64`:
FNV-1a 64 over, levels present ascending, every cell's `h`, then for levels 2 to 26 `reg`, `rem`, `book` and
`digit`, then `wall` and `ticks`. `c_refusals`, `c_why` `→ i32`. A refusal in any `c_*` function returns −1 (B10's
three readings 0), adds 1 to `crefusals`, stores the code and changes nothing else.

**B11. The scripts.** Each runs on a module instantiated for it. WATER is
`c_law(115.0, 14.0, 6.0, 0.0375, 0.075, 273.0)`; EVEN is `c_law(115.0, 115.0, 6.0, 0.0375, 0.075, 273.0)`.
`C2 = (3^25 + 4, 3^25 + 4, 423,644,304,721)` is the fold's `A2`; `C1 = (3^25 − 1, 4, 0)` its `E2`: every ancestor
of `C1` from level 2 to level 25 stands at the x+ side of its block, so a level's x+ side faces a leaf of level 26.
`C3 = (4, 3^25 + 4, 423,644,304,721)` stands at the cube's x− face: every level's x− side is the face.
- `cool(Fo)`, `Fo` 1/12, 1/24, 1/48: EVEN; `c_begin(C1, 22, 1, Fo, 0.5625, c_u(303.0))`; `c_face(0, 1, c_u(283.0))`;
  `c_tick(n)` eight times with `n = 6,561·(1/12)/Fo`: one length of time in all three. Read after the 2nd, 4th and
  8th.
- `front`: WATER; `c_begin(C2, 24, 3, 1/12, 0.0, c_u(277.0))`; `c_face(0, 1, c_u(253.0))`; `c_tick(64)` 67 times;
  read from tick 512 on, 60 reads.
- `deep`: WATER; `c_begin(C1, 2, 1, 1/12, 0.0, c_u(277.0))`; `c_paint(2, 14, c_u(253.0))` (the block's middle cell
  on y and z, at x+); `c_paint(26, 1, c_u(253.0))`, the leaf across the plane from it; `c_tick(729)` nine times;
  `c_settle`; `c_tick(100)`; `c_settle`. All 25 levels are present: 651 leaves.
- `move`: WATER; `c_begin(C2, 20, 2, 1/12, 0.0, c_u(277.0))`; `c_paint(20, 364, c_u(253.0))`; `c_tick(300)`;
  `c_place(C2 + (3^22, 0, 0), 20, 2)`; `c_tick(300)`; `c_place(C2, 20, 2)`; `c_settle` (0);
  `c_place(C2 + (0, 3^25, 0), 23, 1)`; `c_place(C2, 20, 2)`; `c_tick(300)`; `c_place(C2, 11, 2)`; `c_tick(300)`;
  `c_place(C1, 20, 3)`; `c_tick(30)`. The two placements in a row are a hand-over with no tick between.
- `still`: `move`'s calls without its paint.
- `both(g)`, `g` = the fold's `hop(A0, A1)` and `edge(E0)`: WATER and `deep`'s begin and paints before the script;
  `c_tick(81)` after each of its frames.
- `refuse`: `c_begin(C2, 9, 1, 1/12, 0.0, 1.0)` (−1, why 1); `c_tick(1)` (−1, 1); `c_face(0, 1, −0.75)` (−1, 1);
  `c_place(C2, 9, 1)` (−1, 1); `c_law(0.0, 14.0, 6.0, 0.0375, 0.075, 273.0)` (−1, 8); WATER's call with NaN last
  (−1, 8); WATER (1); `c_begin` with one argument of the first call changed: the address `(3^26, 4, 0)` (−1, 2), the
  address `(4, 4, −1)` (−1, 2), `f` 1 (−1, 3), `p` 4 (−1, 3), `f` 25 with `p` 3 (−1, 3), `fo` 0.0 (−1, 4), `fo`
  0.0834 (−1, 4), `kz` −0.5 (−1, 5), `u0` 4096.0 (−1, 6), `u0` NaN (−1, 6); the first call (469);
  `c_face(6, 1, 0.0)` (−1, 7); `c_face(0, 2, 0.0)` (−1, 7); `c_face(0, 1, 4096.0)` (−1, 6); `c_paint(9, 27, 0.0)`
  (−1, 7); `c_paint(12, 9, 0.0)` (−1, 7: the refined child, at `(0, 0, 1)` of its block); `c_paint(27, 0, 0.0)`
  (−1, 7); `c_place((3^26, 4, 0), 9, 1)` (−1, 2); `c_place(C2, 1, 1)` (−1, 3); `c_tick(−1)` (−1, 7). `c_refusals`
  reads 25. After each call: its return, `c_why`, `c_refusals`, `c_digest`.
- `live(p)`, `p` = 1, 2, 3: WATER; `c_begin(C3, 11, p, 1/12, 0.5625, c_u(273.0) + 6.0)`, liquid at melting;
  `c_face(0, 1, c_u(263.0))`, the cube's x− face held 10 K under it; `c_tick(1000)` four times at `p` = 1 and 2 and
  `c_tick(50)` four times at `p` = 3. A painted plane is no wall: one composite 10 K under melting holds 1/16 of
  the heat that freezes its neighbour, so the scene that grows ice is the held face.

**B12. The records** (`PINS5T_SHAPE.md`). After each `c_*` call of a script: its return, `c_why`, `c_refusals` and
`c_digest`. At every read: `c_ticks`, `c_leaves`, every `reg`, `rem`, `book` and `digit` of levels 2 to 26, every
`wall`, the `h` of every leaf above the finest block, the finest block's `h` when it has 729 cells or fewer and an
FNV-1a 64 of them always, and `c_temp` and `c_ice` of one leaf a level. `front`: the 27 `h` and the 27 `c_ice` of
the row `jy = jz = 13`; that the 729 rows are equal the test reads from memory. `both`: the fold's records and the
clock's. The reads: `cool` after the 2nd, 4th and 8th of its ticks; `front` from tick 512 on; `deep` after each
call from its second paint; `move` and `still` after each call from the begin; the others at the end. A read
reads leaves only, so it changes no word.

**B13. The referee.** `Mirror` gains the clock in `src/water5/clock.rs`, held the other way: leaves in a map by
their level and index in the cube, a leaf's neighbour found by the composite across its face, and no block
tables. `examples/pin5t.rs` writes `kernel/pins5t.json`; `tests/kernel5t_ref.rs` is C0.

**B14. The cost's programs.** `step_time5t.mjs`: `live(p)`'s law, begin and face, 10,000 ticks not timed at `p` = 1
and 2 and 100 at `p` = 3, then as many timed in one call. `examples/step_time5t.rs`: the same calls on the
referee, under release. Five runs each in turn, each in a process of its own, with nothing else of the session's
running; the medians are read.

## 5. Done when

`gate5t.mjs`; C0 is `cargo test --release -p holon-kernel-ref --test kernel5t_ref`.

| test | green iff |
|---|---|
| C0 the referee | (a) every pin file from `pins5.json` to `pins5w.json`, written again by the changed referee, is byte-unchanged (`kernel5w_ref`'s W0 on this referee), and `pins5t.json` is what this clock computes; (b) *replay*: in `deep` for levels 2 to 6 and in `cool(1/12)` for levels 22 to 25, the steps a level takes inside one step of the level above, run again with every leaf above it scrambled but the six it faces (B3's rule, in the test's own arithmetic), give the same `h` and the same registers by bits; (c) *errors add*: two runs of `cool(1/12)`, the second with one composite of each level painted 1 kJ/mol off at the start (+1 at levels 22, 24 and 26, −1 at 23 and 25), never move apart: at the end of each of the eight calls, where every level has just stepped, `Σ G_L·abs(h − h′)`, the walls and what the registers hold counted, is no more than it was at the call before plus three units a flux and `2·D` units a delivery of the steps between (two units for a flux's two roundings, under one for its doubles, and a delivery's remainder); (d) no `abs(h)` reaches `2^53` and no composite's own weight falls below 0 in any script |
| C1 bits | the module equals the referee's pins after every call of every script of B11 |
| C2 nothing moved | the three older modules and their fragments are the committed bytes; `gate5w.mjs --no-cost` on `kernel_s5t.wasm` reads W1 and W3 to W7 green; in `both(g)` the fold's records are `pins5w.json`'s and the clock's digests are those of the same ticks on an instance with no window |
| C3 the ledger closes to the unit | at every read of every script the test's own integers give `Σ_L G_L·(Σ h + Σ reg + rem − book) + G_27·Σ wall` = the starting `h` times `G_27`, difference 0. In `move`, a composite handed down and handed up with no tick between holds its `h` by bits, and so does every other leaf the two meshes share. `still`: every `h` is its start's by bits at every read |
| C4 each level's clock is its law's | `cool(Fo)` against the test's own solution of the mesh's equations, continuous in time (the mesh built from the addresses in the test's text; fourth-order Runge–Kutta at a quarter tick, the same at an eighth differing by under 1e-3 of `e(1/48)`): the relative distance `e(Fo) = Σ G_L·abs(u − u_ref)/Σ G_L·abs(u_0 − u_ref)` at the three reads has `e(1/24) ≤ (2/3)·e(1/12)` and `e(1/48) ≤ (2/3)·e(1/24)`. A clock that is the law's halves its error with the tick; one that is not keeps it |
| C5 the front | `front`: at each of the 60 reads the ice of a row along x is within half a composite of `2λ·sqrt(α_s·t)`, `λ` = 0.236344 (the root of `λ·sqrt(π) = (c_s·20/ℓ)·e^(−λ²)/erf(λ) − sqrt(α_l/α_s)·(c_l·4/ℓ)·e^(−λ²·α_s/α_l)/erfc(λ·sqrt(α_s/α_l))`), and the 729 rows are equal by bits. Half a composite is the bar because the scheme knows of a front only that it is in a composite |
| C6 the refusals | `refuse`: every return, `c_why` and `c_refusals` as B11 counts them, and `c_digest` unchanged by each refused call |
| C7 regime | no imports; the validator's flags pass; memory `571 571`; every base B1's; every region pairwise disjoint and inside the memory |
| C8 cost | the median wall time a tick of `live(2)` on the module is at most 97.4 µs: the view 330 µm across, with the cube around it, runs at real time or faster |

**Planted faults** (`plants5t.mjs`; caught when any test is red; a plant nothing catches is a missing test):
a register emptied when it is delivered; a side's flux taken from the composite and not put in the register; a
register delivered with the divisor 26; a hand-up's remainder dropped; a hand-down gives a child the parent's `h`
plus one unit; a settle steps a level by its whole step; a level above the finest exchanges with its equals at
`Fo/9`; the distance to a coarser leaf read as `a_L`; a held wall read at a whole edge; a coarser leaf's value
read after its step; the latent heat read as `1.5·ℓ`; the solid's `w` read with the liquid's `α`; `Fo` above 1/12
not refused; a refined child painted; the clock's words written over the bank's last record; a tick writes
`epot5`. Three more are in `plants5t.mjs`, so that each part of C2 and C8 has a fault that turns it red: an older
module with one byte changed; the fold's bank moved inside the clock module, read with `gate5w.mjs`; an idle loop
in every tick, read with the cost.

## 6. First measurements

| number | before any run | its bar | if it is missed | read (`S5T_RESULTS.md`) |
|---|---|---|---|---|
| wall time a composite a tick | 40 ns, an estimate | 133.6 ns (C8) | the live level is the one the measured tick gives, and the table of §2 is written with it | 14.44 and 14.22 ns on a view 9 a side; the table of §2 is the measured one |
| `e(1/12)`, `e(1/24)`, `e(1/48)` | none | the two ratios of C4 | a fault of this build; fixed here | ratios 0.4547 to 0.4934 at three reads, under 2/3 |
| the front's distance from Neumann's, in composites | under 0.5 by the argument of C5 | 0.5 | a fault of this build; fixed here | 0.0538 at most, at 60 reads |
| the module's bytes | 6,000 to 12,000 over the fold's | none | reported | 7,117 |

Measured after the build and not a test: what the mesh costs a front that nears a side of the view where a
composite 27 times wider stands (`S5T_RESULTS.md`, "What the mesh costs a front"). A reader of a front keeps it in
the near half of the view and away from those sides, or widens the view.

## 7. Tasks

1. Referee: `src/water5/clock.rs` (the row, the mesh by index, the step, the odometer, settle, place, the
   readings); the scripts; `tests/kernel5t_ref.rs` (C0 a to d); C0 green.
2. Pins: `examples/pin5t.rs`; `pins5t.json`; `PINS5T_SHAPE.md`.
3. Kernel text, by hand: `src_s5t/00_memory.wat`; `src_s5t/9d_clock5.wat`; `build_s5t.sh`.
4. Tests: `gate5t.mjs` (C1 to C7 with its own integers and its own solution of the mesh's equations);
   `step_time5t.mjs` and `examples/step_time5t.rs`; C8 on a quiet machine.
5. Planted faults: `plants5t.mjs`, run once.
6. Ship: the live table at the measured tick; the CI block; the register's statement; `CAMPAIGNS.md` 152; the
   sources of WATER read and credited.
