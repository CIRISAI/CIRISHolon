# Brief 4: the flow

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it
works, we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in
place as the build learns. Nothing of it is built when it is first written. It is item 2 of `BUILD_MODE.md` §10.

## 1. What it does

Water moves. A composite holds two integers, its mass and its energy, and each of its faces holds one, the
momentum through it. A tick carries mass, energy and momentum across the faces, reads every composite's state from
the sheet (brief 3), pushes the faces with the pressures it read and with gravity, lets steam rise and a heavy
phase sink through a light one, and conducts heat between neighbours and through the box's six faces. Every change
of a store is one integer taken from one place and put in another, or booked to a named account. So five sums
close to the unit after every call: the mass, the energy and the three momenta.

- **The demo.** `wave`: a pool pushed sideways for 8 s swings; its first period stands within 1.1% of the wave
  theory's 45.66 s. `freeze`: the top face at 213 K turns the pool to ice from the top down, all of it by 120 s,
  and the floor at 640 K then melts it from below. `boil`: the floor at 640 K makes steam that rises through the
  pool; the lid condenses it and returns the water. `triple`: at 273.16 K under 0.006 atm ice, water and steam
  stand in the box together, and the pool comes to the triple temperature. `ice6` and `ice7`: the medium pressed
  to 12,000 and 50,000 atmospheres turns the pool to ice VI and to ice VII. `sc`: at 665 K under 260 atmospheres
  the liquid and its steam become one fluid. `pump`: a column 9 cm tall whose vapour is let out under 300 Pa boils,
  cools and freezes through in 36 s, having lost a sixth of its water.
- **Exports.** `f_begin`, `f_pool`, `f_settle`, `f_tick`, `f_ticks`, `f_medium`, `f_pull`, `f_push`, `f_face`,
  `f_heat`, `f_lid`, `f_guard`; the readings `f_dt`, `f_time`, `f_count`, `f_acc`, `f_book`, `f_digest`,
  `f_refusals`, `f_why`, `f_base`. The page reads the composites' arrays from memory (B1).
- **The module.** `kernel_s5f.wasm`: the six fragments the phases module shares, a memory fragment of 1,179
  pages and one new hand-written fragment, `src_s5f/9f_flow5.wat`.

Not in this capability: the page (queue item 3) and the hand-down of a composite to the window's molecules (item
4); viscosity, turbulence and surface tension (the only friction is the squeeze term of §3 item 9, which acts
where water is compressed); the air (the medium is a pressure and nothing else: it has no mass, no wind and no
temperature); dissolved gas; nucleation, supercooling and superheating (a composite's phases are what its totals
say, each tick); a wall that moves or bends; any state off the sheet (under 200 K, over 800 K, over 6.5 GPa); the
model's own constants (item 6). The flow is a declared model inside `TIERS.md`'s fence, as the clock and the
phases are, and no result of the walk.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| Mass and momentum moved between composites by integer fluxes under gravity, with the pressure of the phases | queue item 2 | `BUILD_MODE.md` §10 |
| The fluid element's chart: the density in the composite and the momentum on its faces | closure `D = 0.180 ± 0.058` against the cell chart's 0.31 | `TIERS.md`, the fluid element's row; `standard/registry/tiers.fluid_element.json` |
| Integer sums have no order and compose exactly: every flux is one integer taken from one place and put in another, so the ledger closes to the unit | bound 0 | `ScenePopulation.lean`, `pop_comp`; `CLOCK.md` B4 |
| A composite's temperature, pressure, phases and sound speed read from its volume and energy with no iteration | 32.7 ns a read from a hint; bits equal to the referee on 41 planted faults' gate | `S5P_RESULTS.md` |
| The prototype of the page's engine, in floating point: the page's nine buttons at 15 composites a side | energy books closed within 3.0e-15 to 1.6e-13 of the most held | `conformance/water_observatory/cube_port/README.md` |
| This brief's rules run in JavaScript on whole numbers held in doubles: 26 short scripts, 9 scenes and the bench column | 0 in each of the five ledgers after every tick of 24 short scripts, the scenes and the column's 12.2 million ticks. `off5` and `clip5` drive a store past 2^53, where a double no longer holds an integer, and open there | `conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/f5/` |
| `TIERS.md` fences the cube's dynamics until the rungs beneath certify. The flow stands inside that fence as a declared model | none | `TIERS.md`; `BUILD_MODE.md` §10 |

**What is whose.** The chart is Harlow and Welch's 1965 staggered grid. The donor-cell flux is Courant, Isaacson
and Rees's 1952 upwind difference, and the tick's bound is Courant, Friedrichs and Lewy's 1928. The squeeze term
is von Neumann and Richtmyer's 1950 viscosity with Landshoff's linear part. A composite the water fills in part
is Hirt and Nichols's 1981 volume of fluid. Exact conservation by integers in a fluid model is the lattice gas of
Frisch, Hasslacher and Pomeau 1986, a dynamics carried in integers is Levesque and Verlet's 1993, and in this
repository the coarse clock's register came first (`PRIOR_ART.md` C112).
The first sloshing period is the linear theory of standing waves in a basin (Lamb, *Hydrodynamics*). Water's
surface is brief 3's sources. These are credited in `PRIOR_ART.md` (row C116, "The flow's methods", "A basin's
first wave"); none is called new here.

**The arithmetic that sizes it.** The cube is 27 composites of the lattice's level 24 a side, 1,578.6 m, and a
third taller, 2,104.8 m. A tick is `0.45/(c·kk)`, `c` the fastest signal in the box and `kk` the root of the sum
of the three inverse squared edges. Brief 3's table gives what a composite has each tick when the cube runs at
real time on 27 a side: 144.8 ns in the tightest scene, ice VII, and 874.5 ns in the loosest. The read takes 32.7
ns of it. In a pool that half fills the box 45% of the composites are empty and cost a comparison. The reference
in JavaScript takes 1.1 µs a composite a tick with the reader in JavaScript; the float prototype, 0.28 µs at 27 a
side.

**What was read before this brief** (the reference, 9 composites a side unless said; §6 holds the bars):

| scene | read |
|---|---|
| a settled pool, 2,000 ticks | no level face moves; the fastest z face holds 1 unit of momentum, 9.3e-13 m/s; a full composite's pressure is the weight above it within 8.5e-13 |
| `wave`, 300 s | five periods of 45.17 s to 45.22 s, mean 45.19 s, 1.04% under the theory's 45.66 s; at 15 a side 45.47 s, 0.42% under; at 27 a side 45.54 s, 0.3% under |
| `freeze`, top at 213 K, then floor at 640 K | ice 36.7% at 30 s, 59.1% at 60 s, 80.2% at 90 s, all at 120 s; then 37.4% at 150 s, 10.8% at 180 s, none at 210 s. At 15 a side: 29.4% at 15 s and all ice by 120 s, as the float prototype's record reads |
| `boil`, floor at 640 K | steam 0.47% of the water at 90 s, 0.76% at 120 s, 1.04% at 150 s, in the three top layers and at the floor; the lid returns 3.11% of the water |
| `triple`, six faces at 273.16 K, 0.006 atm | the upper layers flash to steam; at 90 s the top layer is 26% ice and 74% steam by mass over a liquid pool; at 150 s every composite stands between 273.09 K and 273.34 K |
| `ice6`, six faces at 310 K, 12,000 atm | ice VI 21.1% at 90 s, 52.2% at 120 s, 79.5% at 150 s, 95.0% at 180 s, all at 210 s, at 310.0 K to 311.0 K |
| `ice7`, six faces at 450 K, 50,000 atm | ice VII 94.0% at 60 s and all at 150 s, at 450.0 K |
| `sc`, six faces at 665 K, 260 atm | every composite full of one fluid from 90 s; 664.5 K to 668.3 K at 150 s |
| `pump`, a column of 9 composites of 1 cm, water in 3, the lid venting to 300 Pa | 37.6% ice at 12 s with the liquid at 273.2 K to 274.1 K; 84.2% at 24 s; all ice at 264.8 K at 36 s; 16.3% of the water gone at 40 s; 12,204,565 ticks |

In every run: 0 reads off the sheet, 0 amounts refused, and each of the five ledgers 0 after every tick.

## 3. Choices made here

1. **The stores are integers of 64 bits.** `M` counts 2^−40 kg/m³ of a composite's mean density, `E` counts 2^−18
   J/m³ of its energy, and a face's `P` counts 2^−30 kg/m²/s of momentum. In the scenes the largest store is under
   2^51. An integer enters a floating expression by its own conversion, which is exact under 2^53.
2. **Every amount moved is one integer.** `N(x)` is the nearest integer to `x`, ties to even. An amount that is
   not finite or is 2^62 or more moves nothing and is counted.
3. **The energy is the whole energy.** A composite's `E` is its heat, its motion and its height in the pull, and
   for a composite the water fills in part, the medium's pressure times the water's volume as well. The read takes
   the motion and the height off. So a tick's work of gravity and of pressure moves energy between two composites
   and creates none.
4. **A composite is empty, shared or full.** A shared composite holds water at the medium's pressure in part of
   its volume: its state is read by pressure and enthalpy. A full one is read by volume and energy. When a
   composite turns from one to the other its `E` changes by the one integer `QV = N(pamb·2^18)`, and the sum that
   closes is `ΣE + QV·(the number of full composites)`.
5. **Pressure pushes by pairs.** A composite's pressure makes one integer of impulse an axis a tick. A face
   between two composites takes the difference of theirs, and a wall takes its composite's into an account. The
   push's energy is split between the two composites by a remainder, so the pair's sum is exact.
6. **The accounts are integers of 128 bits**, two words each: the walls' impulses pass 2^63 within ten thousand
   ticks at 27 a side.
7. **The top is a lid** in one of three modes: sealed; a condenser, which takes steam's heat at the lid and
   returns the water; a vent, through which steam above the medium's pressure leaves. A condenser with no dense
   phase to return, over the critical pressure, vents.
8. **Heat conducts on a clock of its own.** `f_heat` sets a factor on conduction: at 1 the box conducts as water
   does, and a kilometre of water then takes ten thousand years to feel its faces. The page runs it at 2.0e10.
   The six faces are each free or held at a temperature.
9. **The constants** are the prototype's and are declared: the squeeze term's 2 and 0.3; the exchange's slip
   0.35; conductivities 2.2, 0.6 and 0.03 W/m/K for ice, the liquid and steam; heat capacities 2,100, 4,186 and
   1,900 J/kg/K in the bound on a tick's heat, which is an eighth of what evens the pair; a surface counts from
   a twentieth of liquid or ice by volume; the tick's 0.45 and its floor of 300 m/s on the signal; a composite
   under 2^20 units of mass, 9.5e-7 kg/m³, is emptied into an account.
10. **Two guards** keep a hot or cold composite on the sheet: over the hot guard's temperature or under the cold
    one's a composite's energy is moved toward it and booked. The page sets 780 K and 208 K.
11. **A composite whose state is not on the sheet** keeps every word of its last read, is counted, and the tick
    goes on. The scenes count none.
12. **The host keeps what needs a logarithm or an angle**: the rate at which the medium follows a slider, the
    decay of a shove and the tilt's sine and cosine reach the module as arguments of `f_medium`, `f_push` and
    `f_pull`.
13. **A box is at most 27 composites a side**, and its faces are rigid walls that take no momentum along
    themselves.
14. **The cost's bar is brief 3's**: the cube at 27 a side at real time in each of the page's scenes.

The research lead's: whether a scene's faces, clock of heat and guards are the page's defaults; whether the
squeeze term and the slip stay declared or are read from the model's own row (queue item 6); whether `pump` is
shown at the bench's size beside the kilometre cube.

## 4. The build, precisely

**The arithmetic.** Brief 3's: binary64, one IEEE operation at a time, no fused multiply-add, an expression
evaluated as written (products and quotients before sums, operations of one rank from left to right), `fin(x)` is
`x − x = 0`, `clamp(x)` is `x < 0 ? 0 : (x > 1 ? 1 : x)`, a comparison with a NaN is false. Added here: the stores,
the fluxes and the accounts are integers. Integer sums are of 64 bits and wrap. An integer in a floating
expression is converted first, each on its own (`f64.convert_i64_s`); two integers are compared as integers.
`N(x)`: when `abs(x) < 2^62` it is `i64.trunc_f64_s(f64.nearest(x))`; otherwise it is 0 and `bad ← bad + 1`. The
kernel takes it by one addition where `abs(x) < 2^51`: `x + 1.5·2^52` lies in `[2^52, 2^53]`, where a double's last
place is 1, so the sum is rounded to the nearest integer, ties to even, and its bits less those of `1.5·2^52` are
that integer, the same one for every such `x`. An
account is an integer of 128 bits in two words, the low one first: `A += x` adds the 64-bit `x` with its sign
(`lo ← lo + x`; `hi ← hi + (x >>s 63) + (lo <u x ? 1 : 0)`, the comparison after the sum). The only operations are
`+ − × ÷`, the square root, `floor`, `abs`, `nearest` and the conversions.

`S40`, `S30`, `S18` are 2^40, 2^30, 2^18; `R40`, `R30`, `R22`, `R18`, `R10` are 2^−40, 2^−30, 2^−22, 2^−18,
2^−10. `MMIN` is 2^20. The constants: `cq` 2.0, `cl` 0.3, `slip` 0.35, `kIce` 2.2, `kLiq` 0.6, `kVap` 0.03,
`cIce` 2100.0, `cLiq` 4186.0, `cVap` 1900.0, `cG` 4186.0, `lim` 0.125, `surfMin` 0.05, `cfl` 0.45, `sfloor`
300.0.

**B1. The module.** `kernel_s5f.wasm` is `src_s5f/00_memory.wat`, `src_s5/99_water5.wat`, `src_s5/9a_table5.wat`,
`src_s5/9b_table5b.wat`, `src_s5w/9c_walk5.wat`, `src_s5t/9d_clock5.wat`, `src_s5p/9e_phase5.wat` and
`src_s5f/9f_flow5.wat`, built by `build_s5f.sh` as `build_s5p.sh` builds the phases module. The six shared
fragments are not changed. The memory fragment is the phases module's with memory `1179 1179` and, above the
phases' end at 0x4110000:

| base | region | bytes |
|---|---|---|
| `$FW5` 0x4110000 | the flow's words (B2) | 65,536 |
| 0x4120000 to 0x4968000 | 53 arrays of 8 bytes an entry, 163,840 bytes apart, in the order of the list below | 8,683,520 |
| 0x4968000, 0x497C000 | `ELV`, `ELP`: i32 a composite, 81,920 bytes apart | 163,840 |
| 0x4990000 to 0x49A9000 | `ST`, `ST0`, `SET`, `ICE`, `LPH`: a byte a composite, 20,480 bytes apart | 102,400 |

The 53 arrays, in order: `M`, `E` (i64 a composite); `PX`, `PY`, `PZ` (i64 a face); `UX`, `UY`, `UZ` (f64 a
face); `FMX`, `FMY`, `FMZ`, `FEX`, `FEY`, `FEZ`, `DPX`, `DPY`, `DPZ` (i64 a face); `WVX`, `WVY`, `WVZ` (f64 a
face); `CRX`, `CRY`, `CRZ` (i64 a face); then a composite's f64 each: `TH`, `P`, `PT`, `PL`, `Q`, `T`, `VS`,
`PHI`, `VW`, `KS`, `FL`, `FI`, `FV`, `XV`, `XI`, `XL`, `VL`, `UL`, `XH`, `VH`, `UH`, `ML`, `MH`, `KC`, `CC`,
`HH`; then `HQ`, `IX`, `IY`, `IZ` (i64 a composite). So `M` stands at 0x4120000, `E` at 0x4148000, `PX` at
0x4170000, `T` at 0x4580000 and `IZ` at 0x4940000. The memory ends at 0x49B0000. With no box laid every other
export does on this module what it does on the phases', to the bit. No `f_*` function writes a byte below
0x4110000 but through the reader's own calls, and nothing else of the module touches a byte from there up.

A composite's index is `c = (k·ny + j)·nx + i`, `i` along x, `j` along y, `k` up. `SZ = nx·ny`, `NC = SZ·nz`,
`r = k·ny + j`. Its x faces are `fx = c + r` and `fx + 1`; its y faces `fy = c + k·nx` and `fy + nx`; its z faces
`c` and `c + SZ`. The x face `fx(c)` with `i ≥ 1` is *inner*: it stands between `c − 1`, *below* it, and `c`,
*above*. The y face `fy(c)` with `j ≥ 1` stands between `c − nx` and `c`, the z face `c` with `k ≥ 1` between
`c − SZ` and `c`. A face at a wall holds 0 in every array, always. `wd(c)` is 0.5 where `ST[c] = 2` and 1.0
elsewhere: the share of a composite's mass that rides its lower z face. Every pass visits composites in the
order of the index, and an inner face with the composite above it.

**B2. The flow's words**, at `$FW5`:

| offset | word |
|---|---|
| 0, 4, 8 | `fl5` i32, 1 once a box is laid; `frefusals`, `fwhy` i32, which nothing sets back |
| 12 to 28 | `nx`, `ny`, `nz`, `NC`, `SZ` i32 |
| 32, 36, 40, 44 | `lid`, `hold`, `hasRet` i32; `offc` i32, the last composite whose read left the sheet, −1 for none |
| 48 to 104 | `dx`, `dy`, `dz`, `pamb`, `g`, `gx`, `gy`, `kk` f64 |
| 112 to 144 | `time`, `heat`, `damp`, `guardHot`, `guardCold` f64 |
| 152 to 176 | `hRet`, `sig`, `c2max`, `pmax` f64 |
| 184 to 224 | `QV`, `ticks`, `off`, `guards`, `isoFail`, `bad` i64 |
| 232 + 4·s, 256 + 8·s | `faceKind[s]` i32 and `faceT[s]` f64, `s` = 0 to 5: the walls x−, x+, y−, y+, the floor, the top |
| 304 + 8·k | `GZ[k]` f64, `k` = 0 to 26 |
| 520 + 16·a | account `a`, two i64: 0 `outM`, 1 `lostM`, 2 `lidM`, 3 `flow`, 4 `ext`, 5 `vdp`, 6 `guard`, 7 to 12 `face[0..5]`, 13 `lid`, 14 `outE`, 15 `lostE`, 16 `dampE`, 17 to 22 `pw[0..5]`, 23 to 25 `aw[0..2]`, 26 to 28 `gp[0..2]`, 29 to 31 `tp[0..2]`, 32 `dp` |
| 1048 + 16·i | base `i`, two i64: the mass's, the energy's and the three momenta's |
| 1128, 1344, 1560 | the pool's column: `cm[k]`, `ce[k]` i64 and `cs[k]` a byte, `k` = 0 to 26 |

Every byte not named is 0, and before `f_begin` every word is 0.

**B3. `f_begin(nx, ny, nz i32; dx, dy, dz, pamb, g f64) → i32`.** Refused, by the first that applies: 1 unless a
sheet is booted; 3 unless each of `nx`, `ny`, `nz` is from 1 to 27; 2 unless `dx`, `dy`, `dz` and `pamb` are
`fin` and over 0 and `g` is `fin` and at least 0. Then every byte from 0x4110000 to the memory's end, but
`frefusals` and `fwhy`, is set to 0; `fl5 ← 1`; the arguments are stored; `NC` and `SZ`; `kk ← sqrt(1.0/(dx·dx) +
1.0/(dy·dy) + 1.0/(dz·dz))`; `GZ[k] ← g·dz·(k + 0.5)` for `k` under `nz`; `QV ← N(pamb·S18)`; `lid ← 1`; `offc ←
−1`; `ELV`, `ELP` and `LPH` of every composite of the box `← −1`; then the lid's return (B11). Returns 0.

**B4. The velocities**, `vel`. For every inner x face `f` of `c`: `m = 0.5·(M[c − 1] + M[c])`; if `m > MMIN`,
`UX[f] ← PX[f]/m·1024.0`; else `UX[f] ← 0.0`, `tp[0] += PX[f]`, `PX[f] ← 0`. The y faces the same with `c − nx`
and `tp[1]`. For every inner z face `f = c`, `b = c − SZ`: `m = (1.0 − wd(b))·M[b] + wd(c)·M[c]`, the same with
`tp[2]`.

**B5. The transport**, `carry(dt)`; `dtx = dt/dx`, `dty = dt/dy`, `dtz = dt/dz`.

1. *Level fluxes.* For every inner x face `f` of `c`: `nu = UX[f]·dtx`; `nu` over 0.5 is 0.5 and under −0.5 is
   −0.5; `d = nu > 0 ? c − 1 : c`; `FMX[f] ← N(nu·M[d])`; `FEX[f] ← N(nu·E[d])`. The y faces the same.
2. *Z fluxes.* For every inner z face `f`, `b = f − SZ`: `nu = UZ[f]·dtz`, `F = 0`, `d = b`.
   - If `nu < 0` and `ST[f] ≠ 0`: `d = f`; where `ST[f] = 1`, `q = N(−nu/VS[f]·S40)` and `F = −(M[f] < q ? M[f] :
     q)` (a layer falls off a shared composite); else `F = N((nu > −0.5 ? nu : −0.5)·M[f])`.
   - Else if `ST[b] = 2`: where `nu > 0`, `F = N((nu < 0.5 ? nu : 0.5)·M[b])`.
   - Else if `ST[b] = 1` and `SET[b] = 0`: `w = UZ[b]·dtz`; where `w > 0`, `F = N((w < 0.5 ? w : 0.5)·M[b])`
     (water in flight rises at its own speed).

   `FMZ[f] ← F`; `FEZ[f] ← M[d] > 0 ? N(F·E[d]/M[d]) : 0`.
3. *No composite gives more than it holds.* For every `c`: `out` is the integer sum of what leaves through its six
   faces (`−FMX[fx]` where that is under 0, `FMX[fx + 1]` where over 0, and so for y and z); `TH[c] ← out > M[c] ?
   M[c]/out : 1.0`. Then for every inner x face: `th = TH[FMX[f] > 0 ? c − 1 : c]`; where `th < 1`, `FMX[f] ←
   N(th·FMX[f])` and `FEX[f] ← N(th·FEX[f])`. The y and z faces the same.
4. *Wet shares.* For every inner x face: `sw = UX[f]·dtx`; `WVX[f] ← 1.0` where `sw = 0`, else
   `clamp(FMX[f]·R40·VS[FMX[f] > 0 ? c − 1 : c]/sw)`. The y faces the same. The z faces the same but where `sw =
   0`: 1.0 if `ST[f] = 2` and `ST[f − SZ] = 2`, else 0.0.
5. `DPX`, `DPY`, `DPZ ← 0`. *Momentum along x.* For every `c`, `fl = fx(c)`, `fr = fl + 1`: `G = 0.5·(FMX[fl] +
   FMX[fr])`; `X = N(G·(G > 0 ? UX[fl] : UX[fr])·R10)`; where `i > 0`, `DPX[fl] −= X`, else `aw[0] += −X`; where
   `i < nx − 1`, `DPX[fr] += X`, else `aw[0] += X`. Where `i ≥ 1` and `k > 0`: `G = 0.5·(FMZ[c − 1] + FMZ[c])`;
   `X = N(G·(G > 0 ? UX[fx(c − SZ)] : UX[fl])·R10)`; `DPX[fl] += X`; `DPX[fx(c − SZ)] −= X`. Where `i ≥ 1` and
   `j > 0`: `G = 0.5·(FMY[fy(c) − 1] + FMY[fy(c)])`; `X = N(G·(G > 0 ? UX[fx(c − nx)] : UX[fl])·R10)`; `DPX[fl] +=
   X`; `DPX[fx(c − nx)] −= X`.
6. *Momentum along y.* For every `c`, `ff = fy(c)`, `fb = ff + nx`: `G = 0.5·(FMY[ff] + FMY[fb])`; `X = N(G·(G > 0
   ? UY[ff] : UY[fb])·R10)`; where `j > 0`, `DPY[ff] −= X`, else `aw[1] += −X`; where `j < ny − 1`, `DPY[fb] +=
   X`, else `aw[1] += X`. Where `j ≥ 1` and `k > 0`: `G = 0.5·(FMZ[c − nx] + FMZ[c])`; `X = N(G·(G > 0 ?
   UY[fy(c − SZ)] : UY[ff])·R10)`; `DPY[ff] += X`; `DPY[fy(c − SZ)] −= X`. Where `j ≥ 1` and `i > 0`: `G =
   0.5·(FMX[fx(c − nx)] + FMX[fx(c)])`; `X = N(G·(G > 0 ? UY[ff − 1] : UY[ff])·R10)`; `DPY[ff] += X`; `DPY[ff − 1]
   −= X`.
7. *Momentum along z.* For every `c`, `lo = c`, `up = c + SZ`: `G = wd(c)·FMZ[up] + (1.0 − wd(c))·FMZ[lo]`; `X =
   N(G·(G > 0 ? UZ[lo] : UZ[up])·R10)`; where `k > 0`, `DPZ[lo] −= X`, else `aw[2] += −X`; where `k < nz − 1`,
   `DPZ[up] += X`, else `aw[2] += X`. Then for the x side (where `i > 0`: `F = FMX[fx(c)]`, `st = 1`) and the y
   side (where `j > 0`: `F = FMY[fy(c)]`, `st = nx`), each where `F ≠ 0`: `D = F > 0 ? c − st : c`; `A = F > 0 ?
   c : c − st`; `aF = abs(F)`; `dl = wd(D)·UZ[D]`; `du = (1.0 − wd(D))·UZ[D + SZ]`; `ub = dl + du`; `L1 =
   N(aF·dl·R10)`; `L2 = N(aF·du·R10)`; `G1 = N(aF·ub·wd(A)·R10)`; `G2 = L1 + L2 − G1`. Where `k > 0`: `DPZ[D] −=
   L1`, `DPZ[A] += G1`; else `aw[2] += G1 − L1`. Where `k < nz − 1`: `DPZ[D + SZ] −= L2`, `DPZ[A + SZ] += G2`;
   else `aw[2] += G2 − L2`.
8. *The medium's term.* For a flux `F ≠ 0` from `D` into `R`: `cr = N(((ST[R] ≠ 2 ? pamb : 0.0) − (ST[D] ≠ 2 ?
   pamb : 0.0))·VS[D]·(abs(F)·R22))`. For every inner face, `CR ← 0` where `F = 0`, else `cr` with `D` the
   composite the flux leaves.
9. *The stores.* For every `c`, with `a`, `b` its lower and upper x fluxes, `ya`, `yb` the y ones, `d`, `e` the
   z ones: `corr` is the sum of the `CR` of its faces through which water came in (the lower face where its
   flux is over 0, the upper where under 0); `M[c] += a − b + ya − yb + d − e`; `E[c] += FEX[fx] − FEX[fx + 1] +
   FEY[fy] − FEY[fy + nx] + FEZ[c] − FEZ[c + SZ] + corr`; `flow += corr`. Then where `M[c] < MMIN`: `lostM +=
   M[c]`, `lostE += E[c]`, `M[c] ← 0`, `E[c] ← 0`.
10. `PX[f] += DPX[f]` for every face, and so `PY` and `PZ`.

**B6. The read**, `read`. `ST0 ← ST`; `c2max`, `pmax`, `smax ← 0.0`. Two reads of the sheet: `rvu(v, u, hint)`
is −1 unless `fin(v)` and `fin(u)`, else brief 3's read by volume and energy; `rph(h, hint)` is brief 3's read by
`pamb` and `h` where `fin(h)`, and where it is not, or the read is under 0, `isoFail ← isoFail + 1` and −1. `O`
is the reader's `OUT`. For every `c`, `fl = fx(c)`, `fy = fy(c)`, `lo = c`, `up = c + SZ`, `was = ST[c]`:

*Empty.* Where `!(M[c] > MMIN)`: if `was = 2`, `lostE += QV`. `ST`, `SET`, `ICE ← 0`; `P`, `PL ← pamb`; `Q`,
`PHI`, `VW`, `FV`, `FL`, `FI`, `XL`, `XH`, `XV`, `XI`, `ML`, `MH ← 0.0`; `LPH ← −1`. The composite's new state
is 0.

*Else.* `m = M[c]·R40`; `K = 0.25·m·(UX[fl]·UX[fl] + UX[fl + 1]·UX[fl + 1]) + 0.25·m·(UY[fy]·UY[fy] + UY[fy +
nx]·UY[fy + nx]) + 0.5·m·(w0·UZ[lo]·UZ[lo] + (1.0 − w0)·UZ[up]·UZ[up])`, `w0 = wd(c)`; `e0 = (E[c]·R18 − K)/m −
GZ[k]`; `v = 1.0/m`; `pv = pamb·v`; `KS[c] ← K/m`.

- *It was full.* `openTop` holds where `k = nz − 1`, or `ST[up] = 0`, or `ST[up] = 1` and (`SET[up] = 0` or
  `PHI[up] < 0.02`). `open` holds where `openTop`, or `k > 0` and `ST[c − SZ] ≠ 2`, or a level neighbour that
  exists has `ST0 ≠ 2`. `eF = rvu(v, e0, ELV[c])`; `P0 = eF ≥ 0 ? O[1] : pamb`. If `eF ≥ 0` and (`P0 ≥ pamb` or
  not `open`): full. Else `eU = rph(e0 + pv, ELP[c])`; if `eU ≥ 0` and `O[2] < (openTop ? v : 0.9·v)`: shared,
  and `E[c] += QV`; else if `eF ≥ 0`: `eF = rvu(v, e0, eF)`, full; else off.
- *It was not.* `eU = rph(e0, ELP[c])`; if `eU ≥ 0` and `O[2] < v`: shared. Else `eF = rvu(v, e0 − pv,
  ELV[c])`; if `eF ≥ 0`: full, and `E[c] −= QV`; else off.

*Full.* `div = (UX[fl + 1] − UX[fl])/dx + (UY[fy + nx] − UY[fy])/dy + (UZ[up] − UZ[lo])/dz`; `c2` is the reader's
sound speed squared of this read; `c2max` and `pmax` take `c2` and `O[1]` where greater; `cs = c2 > 0 ? sqrt(c2) :
0.0`; `qv = 0.0`, and where `div < 0`: `du = −div·dx`, `qv = m·du·(cq·du + cl·cs)`; `Qs = div < 0 ? cl·cs −
cq·div·dx : 0.0`; `um` is the greatest of the `abs` of `UX[fl]`, `UX[fl + 1]`, `UY[fy]`, `UY[fy + nx]`, `UZ[lo]`,
`UZ[up]`; `sg = Qs + sqrt(Qs·Qs + (c2 > 0 ? c2 : 0.0)) + um`; `smax` takes `sg` where greater. `ELV[c] ← eF`;
`ST ← 2`; `SET ← 0`; `T ← O[0]`; `PT ← O[1]`; `P`, `PL`, `Q ← O[1] + qv`; `VS ← v`; `PHI`, `VW ← 1.0`; the
phases (below); `ML ← XL·m`; `MH ← XH·m`.

*Shared.* `c2`, `c2max` and `um` as above; `sg = (c2 > 0 ? sqrt(c2) : 0.0) + um`. `ELP[c] ← eU`; `ST ← 1`; `T ←
O[0]`; `VS ← O[2]`; `phi = O[2]/v`; `PHI ← phi < 1 ? phi : 1.0`; `VW ← O[2]·m`; the phases; `ML`, `MH` as above;
`sup` holds where `g > 0` and (`k = 0` or `ST[c − SZ] = 2`); `SET ← sup`; `P`, `PT ← pamb`; `Q ← 0.0`; `PL ← sup ?
pamb + 0.5·g·PHI[c]·m·dz : pamb`.

*Off.* `off ← off + 1`; `offc ← c`. The composite keeps its state and every word but `KS[c]`, written above.

*The phases* of a read that answered with element `e`: `fv`, `fl`, `fi`, `xv`, `xi`, `xl`, `ul`, `xh`, `uh ←
0.0`; `vl ← 0.0`; `vh ← +∞`; `ice ← 0`; `pl ← −1`. For `j` = 0, 1, 2 with `p` the element's phase `A`, `B`, `C`:
skip where `p < 0` or `!(O[5 + j] > 1e-12)`; `x = O[5 + j]`, `vp = O[8 + j]`, `up = O[11 + j]`, `f = x·vp/v`;
steam (`p = 0`) adds `f` to `fv` and `x` to `xv`; the liquid (`p = 1`) adds `f` to `fl`; an ice adds `f` to `fi`
and `x` to `xi`, and `ice ← p` where `f > 1e-9`; where `vp > vl`: `vl`, `xl`, `ul`, `pl ← vp`, `x`, `up`, `p`;
where `vp < vh`: `vh`, `xh`, `uh ← vp`, `x`, `up`. Stored to `FV`, `FL`, `FI`, `ICE`, `XV`, `XI`, `XL`, `VL`,
`UL`, `LPH`, `XH`, `VH`, `UH`.

*The share moves.* With `w1` the new `wd(c)`, where `w1 ≠ w0`: if `w1 = 1.0`, `amt = k < nz − 1 ?
N(0.5·M[c]·UZ[up]·R10) : 0`; where `k < nz − 1`, `PZ[up] −= amt`; where `k > 0`, `PZ[lo] += amt`, else `aw[2] +=
amt`. If `w1 = 0.5`, `amt = k > 0 ? N(0.5·M[c]·UZ[lo]·R10) : 0`; where `k > 0`, `PZ[lo] −= amt`; where `k < nz −
1`, `PZ[up] += amt`, else `aw[2] += amt`.

After the last composite `sig ← smax`.

**B7. The kick**, `kick(dt)`. For every `c`: `IX[c] ← N(dtx·PL[c]·S30)`; `IY[c] ← N(dty·PL[c]·S30)`; `IZ[c] ←
N(dtz·P[c]·S30)`.

*A level face* `f` between `b` below it and `a` above, along x (`PA` is `PX`, `I` is `IX`, `CR` is `CRX`, `WV` is
`WVX`, `dta = dtx`, `ga = gx`, `n = 0`) or along y (`PY`, `IY`, `CRY`, `WVY`, `dty`, `gy`, `n = 1`). `mc =
0.5·(M[b] + M[a])`, the sum of the two converted.

- Where `!(mc > 0)`: `tp[n]` takes `PA[f]`, `I[b]` and `−I[a]`, each on its own; `PA[f] ← 0`.
- Else `hb = 0.5·M[b]/mc`, `cr = CR[f]`, and where `!(mc > MMIN)` or `hold = 1`: `tp[n]` takes the same three;
  `PA[f] ← 0`; `Xb = N(hb·(−cr))`; `E[b] += Xb`; `E[a] += −cr − Xb`; `flow += −cr`.
- Else `m = mc·R40`; `G = N(dt·ga·m·S30)`; `J = I[b] − I[a] + G`; `u0 = PA[f]·R30/m`; `PA[f] += J`; `gp[n] += G`;
  `jj = J·R30`; `um = u0 + 0.5·jj/m`; `dK = um·jj`; `dKg = um·(G·R30)`; `w = um·dta·WV[f]`; `H = −(dK − dKg − (Q[b]
  − Q[a])·w) − cr·R18`; `Xg = N(dKg·S18)`; `Xb = N((hb·(dK + H) − Q[b]·w)·S18)`; `E[b] += Xb`; `E[a] += Xg − cr −
  Xb`; `ext += Xg`; `flow += −cr`.

*A z face* `f` between `b = f − SZ` and `a = f`. `mbc = (1.0 − wd(b))·M[b]`; `mc = mbc + wd(a)·M[a]`; `mt = M[b] +
M[a]`, the sum of the two converted.

- Where `!(mt > 0)`: `tp[2]` takes `PZ[f]`, `IZ[b]` and `−IZ[a]`; `PZ[f] ← 0`.
- Else `hb = M[b]/mt`, `cr = CRZ[f]`, and where `!(mc > MMIN)`: `tp[2]` takes the same three; `PZ[f] ← 0`; `Xb =
  N(hb·(−cr))`; `E[b] += Xb`; `E[a] += −cr − Xb`; `flow += −cr`.
- Else `m = mc·R40`; `G = N(dt·g·m·S30)`; `J = IZ[b] − IZ[a] − G`; `u0 = PZ[f]·R30/m`; `PZ[f] += J`; `gp[2] += −G`;
  `jj = J·R30`; `um = u0 + 0.5·jj/m`; `dK = um·jj`; `sb = mbc/mc`; `w = um·dtz·WVZ[f]`; `H = −(dK − (Q[b] − Q[a])·w)
  − cr·R18`; `Xb = N((sb·dK − Q[b]·w + hb·H)·S18)`; `E[b] += Xb`; `E[a] += −cr − Xb`; `flow += −cr`. Then where
  `damp ≠ 0`: `p0 = PZ[f]`; `p1 = N(p0·(1.0 − damp))`; `PZ[f] ← p1`; `dp += p0 − p1`; `a0 = p0·R30`; `a1 = p1·R30`;
  `dKd = 0.5·(a1·a1 − a0·a0)/m`; `Xd = N(dKd·S18)`; `Xbd = N(sb·dKd·S18)`; `E[b] += Xbd`; `E[a] += Xd − Xbd`;
  `dampE += Xd`.

*The walls.* `pw[0] += IX[c]` for every `c` with `i = 0` and `pw[1] += IX[c]` with `i = nx − 1`; `pw[2]` and
`pw[3]` take `IY[c]` with `j = 0` and `j = ny − 1`; `pw[4]` and `pw[5]` take `IZ[c]` with `k = 0` and `k = nz − 1`.

The kick reads no `E` and writes no `M`, so its faces have no order.

**B8. The exchange**, `exch(dt)`. For every `b` with `ST[b] = 2`, `kb` its layer, `top` where `kb = nz − 1`, `a =
b + SZ`, `pb = PT[b]`:

*Steam rises.* Where `LPH[b] = 0`, and at the top `lid ≠ 0`: `vv = VL[b]`; `full` holds where not `top` and `ST[a]
= 2`; `share = full ? FV[a] : 1.0`; `dP = pb − (full ? PT[a] + 0.5·g·dz/vv : pamb)`. Where `dP > 0` and `share >
0`: `w = sqrt(2.0·dP·vv)`; `cs = sqrt(1.3·pb·vv)`; `w ← cs` where `w > cs`; `ub = top ? 0.0 : UZ[a]`; `w ← w − ub`
where `ub > 0`. Where `w > 0`: `dm = share·w·dtz/vv`; `r = dP/pb`; `cap = ML[b]·(r < 0.5 ? r : 0.5)`; `dm ← cap`
where `dm > cap`; where `full`, `cap2 = 0.25·(M[a]·R40)·XV[a]·dP/PT[a]` and `dm ← cap2` where `dm > cap2`. `Dm =
N(dm·S40)`; `dmr = Dm·R40`; `De = N(dmr·(UL[b] + pb·vv + KS[b] + GZ[kb])·S18)`.

- Not at the top: `M[b] −= Dm`; `M[a] += Dm`; `E[b] −= De`; `E[a] += De`.
- At the top with `lid = 1` and `hasRet = 1`: `Dr = N(dmr·(hRet + KS[b] + GZ[kb])·S18)`; `E[b] += Dr − De`; `lid
  += De − Dr`; `lidM += Dm`.
- Else at the top: `M[b] −= Dm`; `E[b] −= De`; `outM += Dm`; `outE += De`.

*The heavy sinks.* Where not `top`, `g > 0` and `ST[a] ≠ 0`: `vl = VL[b]`; `vh = VH[a]`; and where `vl > vh·1.02`:
`al = XL[b]·vl/VS[b]`; `ah = XH[a]·vh/VS[a]`; `dV = slip·sqrt(g·dx·(1.0 − vh/vl))·dtz·al·ah`; `capl =
0.25·ML[b]·vl`; `caph = 0.25·MH[a]·vh`; `dV ← capl` where `dV > capl`, then `dV ← caph` where `dV > caph`; `Mu =
N(dV/vl·S40)`; `Md = N(dV/vh·S40)`; `Eu = N(Mu·R40·(UL[b] + KS[b] + GZ[kb])·S18)`; `Ed = N(Md·R40·(UH[a] + KS[a] +
GZ[kb + 1])·S18)`; `M[b] += Md − Mu`; `M[a] += Mu − Md`; `E[b] += Ed − Eu`; `E[a] += Eu − Ed`.

Composites are taken in the order of the index. The one store the pass reads, `M[a]` in `cap2`, is read before
the pass has changed it.

**B9. Conduction**, `cond(dt)`, run where `heat > 0`. `tau = heat·dt`; nothing where `!(tau > 0)`. For every `c`:
`HQ[c] ← 0`; where `ST[c] = 0`, `KC`, `CC`, `HH ← 0.0`; else `s = FL[c] + FI[c] + FV[c]`; `KC[c] ← s > 0 ?
(FL[c]·kLiq + FI[c]·kIce + FV[c]·kVap)/s : 0.0`; `CC[c] ← M[c]·R40·(XI[c]·cIce + XV[c]·cVap + (1.0 − XI[c] −
XV[c])·cLiq)`; `HH[c] ← ST[c] = 2 ? 1.0 : PHI[c]`.

*A pair* `(a, b, geo, da, db)`: nothing unless `KC[a] > 0`, `KC[b] > 0` and `geo > 0`; `dT = T[a] − T[b]`; nothing
where `dT = 0`; `q = tau·geo·dT/(da/KC[a] + db/KC[b])`; `cap = lim·abs(dT)·CC[a]·CC[b]/(CC[a] + CC[b])`; `q ← cap`
where `q > cap`, else `q ← −cap` where `q < −cap`; `x = N(q·S18)`; `HQ[a] −= x`; `HQ[b] += x`. For every `c` with
`ST[c] ≠ 0`: where `i > 0` and `ST[c − 1] ≠ 0`, the pair `(c − 1, c, min/dx, 0.5·dx, 0.5·dx)`, `min` the lesser of
`HH[c − 1]` and `HH[c]` (`HH[c − 1] < HH[c] ? HH[c − 1] : HH[c]`); where `j > 0` and `ST[c − nx] ≠ 0`, the pair
`(c − nx, c, min/dy, 0.5·dy, 0.5·dy)` with `HH[c − nx]`; where `k > 0`, `ST[c − SZ] = 2` and (`ST[c] = 2` or
`SET[c] = 1`), the pair `(c − SZ, c, 1.0/dz, 0.5·dz, 0.5·HH[c]·dz)`.

*A face's touch* `(s, c, geo, d)`: nothing unless `KC[c] > 0`, `geo > 0` and `d > 0`; `dT = faceT[s] − T[c]`;
nothing where `dT = 0`; `q = tau·geo·KC[c]·dT/d`; `cap = lim·abs(dT)·CC[c]`; `q` held to `±cap` as above; `x =
N(q·S18)`; `HQ[c] += x`; `face[s] += x`. Where `faceKind[0] = 1`: for every `c` with `i = 0` and `ST[c] ≠ 0`, the
touch `(0, c, HH[c]/dx, 0.5·dx)`; face 1 the same with `i = nx − 1`; faces 2 and 3 with `j = 0` and `j = ny − 1`,
`dy` for `dx`. Where `faceKind[4] = 1`: for every `c` with `k = 0` and `ST[c] ≠ 0`, the touch `(4, c, (ST[c] = 2
or SET[c] = 1 ? 1.0 : HH[c])/dz, 0.5·HH[c]·dz)`. Where `faceKind[5] = 1`: for every column, `c` is the column's
top composite where that is full; else the highest composite of the column with `ST ≠ 0` and `FL + FI ≥ surfMin`;
with none the column is passed over; the touch `(5, c, 1.0/dz, 0.5·HH[c]·dz)`.

Then `E[c] += HQ[c]` for every `c`.

**B10. The guards and the tick.** `guard`: nothing unless `guardHot > 0` or `guardCold > 0`. For every `c` with
`ST[c] ≠ 0`, `t = T[c]`: where `guardHot > 0` and `t > guardHot`, `q = M[c]·R40·cG·(guardHot − t)`; else where
`guardCold > 0` and `t < guardCold`, `q = M[c]·R40·cG·(guardCold − t)`; else `q = 0.0`. Where `q ≠ 0`: `x =
N(q·S18)`; `E[c] += x`; `guard += x`; `guards ← guards + 1`.

A tick of `dt`: `vel`; `carry(dt)`; `vel`; `read`; `kick(dt)`; `exch(dt)`; `cond(dt)` where `heat > 0`; `guard`;
`time ← time + dt`; `ticks ← ticks + 1`.

**B10a. The layers at rest** (the kernel's way through a tick; the referee runs every layer, and the two give the
same bits). A layer is *still* when every composite of it has `M = 0`, `E = 0`, `ST = 0` and `LPH = −1`, and every
face of it, its lower z faces and its level faces, has momentum 0 and velocity `+0.0`. When a tick begins, a layer
is *at rest* where it and the two layers on each side of it, those the box has, are still. The tick leaves a layer
at rest out of every pass and does for it what the passes would: in the read, `P ← pamb` and `PL ← pamb` for each
of its composites; in the kick, `pw0 += IX` and `pw1 += IX` once for each of its `ny` rows, `pw2 += IY` and
`pw3 += IY` once for each of its `nx` columns, `pw4 += IZ` once for each composite where it is the floor's layer
and `pw5 += IZ` where it is the top's, with `IX = N(dt/dx·pamb·S30)`, `IY = N(dt/dy·pamb·S30)` and `IZ =
N(dt/dz·pamb·S30)`. Two scratch arrays are set for the layers beside it: the fluxes `FMZ` and `FEZ` through its
lower z faces are 0 where the layer under it is not at rest, and its `IZ` is the value above where the layer over
it is not at rest. Conduction's `E += HQ` leaves the layer out. The set of layers at rest is in no word of memory
and is empty outside a tick.

Why no bit moves. A pass at a still composite whose neighbours are still adds 0 to every store and to every
account but the walls': its faces carry no mass, so every flux, every carried momentum and every medium's term is
`N(0)`; a thin face's momentum, 0, goes to `tp` with the two impulses of its composites, which are equal and
cancel; the read writes an empty composite's words again, of which only `P` and `PL` follow the medium; an empty
composite conducts nothing and no guard holds it. Within one tick water reaches at most two layers past a layer
that is not still: the transport moves it one layer, and steam leaves a composite the read has just found full
for the one above. Momentum reaches the faces of those two layers: a composite the read finds full moves half its
mass to its upper face, and the kick acts on a face with mass on either side. Falling water reaches one layer.
So a layer with two still layers on each side sees still neighbours through the whole tick.

Read. `rest5f.mjs` builds the kernel's text with no layer ever at rest and runs both modules on random scripts
(boxes of 1 to 3 a side and 9 to 27 layers, pools, lids, held faces, the medium aimed from 0.5 Pa to 260 atm,
pulls and pushes): at every record of 3,000 scripts the two digests are equal. With one still layer on each side
in place of two, 6 of the first 1,200 part; with `IZ` not filled, 54 of them. The gate's own scripts for the rule
are `shallow5`, `aloft` and `rise` (B13).

**B11. The calls.** Each is refused with code 4 unless `fl5 = 1`, but `f_begin` (B3); then with code 3 for an
integer out of its range; then with code 2 for a number.

- *The lid's return*, done by `f_begin` and by `f_medium` when the pressure moves: `hasRet ← 0`; `hRet ← 0.0`; `q ←
  p_lens(pamb, 0)`; where `q ≥ 0`: `hasRet ← 1`; `hRet ← O[12] + pamb·O[9]`, the dense phase's enthalpy where it
  stands with its steam.
- `f_guard(hot, cold f64) → i32`: 2 unless both are `fin` and at least 0. Stores them. 0.
- `f_lid(mode i32) → i32`: 3 unless `mode` is 0, 1 or 2. 0.
- `f_heat(rate f64) → i32`: 2 unless `fin` and at least 0. 0.
- `f_face(s, kind i32; T f64) → i32`: 3 unless `s` is from 0 to 5 and `kind` is 0 or 1; 2 where `kind = 1` unless
  `T` is `fin` and over 0. `faceKind[s] ← kind`; `faceT[s] ← kind = 1 ? T : 0.0`. 0.
- `f_push(gx, gy f64) → i32`: 2 unless both are `fin`. Stores them. 0.
- `f_pull(g1 f64) → i32`: 2 unless `fin` and at least 0. Where `g1 ≠ g`: for every layer `k`, `z1 = g1·dz·(k +
  0.5)`, `d = z1 − GZ[k]`; for every composite of the layer with `M[c] > 0`: `x = N(d·(M[c]·R22))`; `E[c] += x`;
  `ext += x`; then `GZ[k] ← z1`. `g ← g1`. 0.
- `f_medium(p f64) → i32`: 2 unless `fin` and over 0. Where `p ≠ pamb`: `Q1 = N(p·S18)`; `dp = p − pamb`; for
  every `c`: where `ST[c] = 1`, `x = N(VW[c]·dp·S18)`, `E[c] += x`, `vdp += x`; where `ST[c] = 2`, `vdp += Q1 −
  QV`. `pamb ← p`; `QV ← Q1`; the lid's return. 0.
- `f_pool(T, h f64) → i32`: 2 unless `T` is `fin` and over 0 and `h` is `fin`. A column is laid in the words'
  `cm`, `ce`, `cs`, with any read under 0 refusing the call with code 5:

  ```
  p_tp(T, pamb);  tv ← O[2];  tu ← tph − pamb·O[2]
  hh ← h < 0 ? 0.0 : (h > nz·dz ? nz·dz : h);  ks ← floor(hh/dz), at most nz − 1;  phi ← hh/dz − ks
  pA ← pamb;  mA ← 0.0;  wA ← 1.0
  for k ← nz − 1 down to 0:
      k > ks, or k = ks and phi < 1e-6:   cm[k] ← 0;  ce[k] ← 0;  cs[k] ← 0
      k = ks and phi < 1.0 − 1e-6:        m ← phi/tv;  cm[k] ← N(m·S40);  ce[k] ← N(m·(tu + pamb·tv + GZ[k])·S18)
                                          cs[k] ← 1;  mA ← m;  wA ← 1.0;  pA ← pamb
      otherwise:   p ← pA + g·dz·(0.5/tv + wA·mA)
                   four times:  p_tp(T, p);  v ← O[2];  u ← tph − p·O[2];  but the fourth:  p ← pA + g·dz·(0.5/v + wA·mA)
                   m ← 1.0/v;  cm[k] ← N(m·S40);  ce[k] ← N(m·(u + GZ[k])·S18);  cs[k] ← 2;  pA ← p;  mA ← m;  wA ← 0.5
  ```

  Then for every composite of layer `k`: `M ← cm[k]`, `E ← ce[k]`, `ST ← cs[k]`, `VS ← tv`; every `PX`, `PY`, `PZ
  ← 0`; every `ELV`, `ELP ← −1`; `vel`; `read`; `vel`; every account `← 0`; the bases: `ΣM`; `ΣE` and `QV` once
  for every full composite; `ΣPX`; `ΣPY`; `ΣPZ`, each in 128 bits. Every other array keeps what it held, and so do
  the time and the counts. 0. A refused pool has changed the reader's words and the column, and nothing else:
  `bad` is set back to what it was before the column.
- `f_settle(steps i32; speed f64) → i32`: 3 unless `steps ≥ 0`; 2 unless `speed` is `fin` and over 0. `hold ← 1`;
  `damp ← 0.05`; `steps` ticks of `cfl/(speed·kk)`; `hold ← 0`; `damp ← 0.0`; `time` and `ticks` are set back to
  what they were; for every face, `tp[0] += PX[f]` and `PX[f] ← 0`, and so `PY` with `tp[1]` and `PZ` with
  `tp[2]`; `vel`. 0.
- `f_tick(dt f64) → i32`: 2 unless `dt` is `fin` and over 0. One tick. 0.
- `f_ticks(n i32) → i32`: 3 unless `n ≥ 0`. `n` times: a tick of `f_dt()`. Returns `n`.
- `f_dt() → f64`: `cfl/((sig > sfloor ? sig : sfloor)·kk)`.

**B12. The readings, the refusals and the digest.** `f_time → f64`. `f_count(i i32) → i64`: `ticks`, `off`,
`guards`, `isoFail`, `bad` for `i` = 0 to 4. `f_acc(i, w i32) → i64`: word `w` of account `i`, 0 the low one.
`f_book(i, w i32) → i64`: word `w` of ledger `i`, each summed in 128 bits:

```
0  ΣM + outM + lostM − base[0]
1  ΣE + QV·(the number of full composites) − base[1] − (flow + ext + vdp + guard + face[0..5] − lid − outE − lostE + dampE)
2  ΣPX − base[2] − (gp[0] + pw[0] − pw[1] − aw[0] − tp[0])
3  ΣPY − base[3] − (gp[1] + pw[2] − pw[3] − aw[1] − tp[1])
4  ΣPZ − base[4] − (gp[2] + pw[4] − pw[5] − aw[2] − tp[2] − dp)
```

`f_base → i32`: 0x4110000. `f_refusals`, `f_why → i32`. No reading refuses; with no box laid, or an index outside
its range, each of the others reads 0. `f_digest → i64`, 0 with no box laid: FNV-1a 64 (`h ←
0xcbf29ce484222325`; for each byte `h ← (h xor byte)·0x100000001b3`) over, in turn and each in its little-endian
bytes: `M` and `E` of every composite; `PX`, `PY` and `PZ` of every face, the walls' with them; `ST`, then `SET`,
a byte each; `ELV`, then `ELP`; `PHI`, `VS`, `VW`, `T`; the 33 accounts, low word then high; then `time`, `ticks`,
`pamb`, `g`, `gx`, `gy`, `QV`, `off`, `guards`, `isoFail`, `bad`, `sig`.

A refusal returns −2, adds 1 to `frefusals`, stores the code in `fwhy` and changes nothing else. Codes: 1 no sheet
booted; 2 a number that is not finite or is outside its range; 3 an integer outside its range; 4 no box laid; 5
the pool has no state on the sheet.

*Kept and scratch.* The arrays a tick hands to the next, or to the page, are kept: `M`, `E`, `PX`, `PY`, `PZ`,
`UX`, `UY`, `UZ`, `P`, `PT`, `PL`, `Q`, `T`, `VS`, `PHI`, `VW`, `KS`, `FL`, `FI`, `FV`, `XV`, `XI`, `XL`, `VL`,
`UL`, `XH`, `VH`, `UH`, `ML`, `MH`, `ELV`, `ELP`, `ST`, `SET`, `ICE`, `LPH`. The other nineteen are a pass's
scratch: the module is free in how it holds them, and no test reads them.

**B13. The scripts** (`scripts5f.mjs`, one file for the gate and the referee's own copy in Rust). `ATM =
101325.0`; `G0 = 9.80665`; `A24 = 94143178827.0·6.210328e-10`, the edge of a composite of level 24; a cube of `n`
a side has `dx = dy = 27.0·A24/n` and `dz = dx·4.0/3.0`. The steps:

- `box`: `f_begin(nx, ny, nz, dx, dy, dz, ATM, G0)`, then `f_guard(780.0, 208.0)`; the script's `pamb ← ATM`, `aim
  ← ATM`.
- `pool T, layers`: `f_pool(T, layers·dz)`. `settle steps, speed`. `heat rate`. `lid mode`. `push gx, gy`. `pull
  g`. `guard hot, cold`. `face s, kind, T`. `faces mask, T`: `f_face(s, the mask's s-th digit, T)` for `s` = 0 to
  5. `tick dt`: `f_tick(dt)`.
- `aim p, factor`: the script's `aim ← p`, `factor ← factor`.
- A *step of the script*: where `pamb ≠ aim`: `r = aim/pamb`; `pamb ← r > factor ? pamb·factor : (r·factor < 1.0
  ? pamb/factor : aim)`; `f_medium(pamb)`. Then `f_ticks(1)`.
- `ticks n, every`: `n` steps, with a record after every `every`-th but the last, and one after the last.
- `until t, every`: steps while `f_time() < t`, with a record after every `every`-th, and one at the end.

A record is also taken after `box`, `pool`, `settle` and `tick`. `start(n)` is `box` of the cube of `n` a side,
`pool 300.0` of half the layers, `settle 300, 1700.0`. `HEAT` is 2.0e10.

*The short scripts*, every rule of the build at 5 a side, each after `start(5)` unless said:

| script | steps |
|---|---|
| `rest5` | `ticks 200, 50` |
| `freeze5` | `heat HEAT`; `faces 000001, 213.0`; `ticks 1500, 250`; `faces 000010, 640.0`; `ticks 1500, 250` |
| `boil5` | `heat HEAT`; `faces 000010, 640.0`; `ticks 2500, 250` |
| `triple5` | `heat HEAT`; `faces 111111, 273.16`; `aim 0.006·ATM, 1.02`; `ticks 1500, 250` |
| `ice6_5` | `heat HEAT`; `faces 111111, 310.0`; `aim 12000.0·ATM, 1.02`; `ticks 1500, 250` |
| `ice7_5` | `heat HEAT`; `faces 111111, 450.0`; `aim 50000.0·ATM, 1.02`; `ticks 2000, 250` |
| `sc5` | `heat HEAT`; `faces 111111, 665.0`; `aim 260.0·ATM, 1.02`; `ticks 1500, 250` |
| `sc5b` | `heat HEAT`; `faces 111111, 700.0`; `aim 260.0·ATM, 1.02`; `ticks 3000, 500` |
| `slosh5` | `push 0.5, 0.3`; `ticks 300, 100`; `push 0.0, 0.0`; `ticks 900, 150` |
| `pull5` | `pull 0.0`; `ticks 300, 100`; `pull G0`; `ticks 300, 100`; `pull 4.0`; `ticks 200, 100` |
| `vent5` | `lid 2`; `aim 0.006·ATM, 1.02`; `ticks 800, 200` |
| `vacuum5` | `lid 2`; `heat HEAT`; `faces 000001, 260.0`; `aim 0.5, 1.05`; `ticks 3000, 500` |
| `seal5` | `lid 0`; `heat HEAT`; `faces 000010, 640.0`; `ticks 1500, 250` |
| `hot5` | `lid 0`; `heat HEAT`; `faces 000010, 799.0`; `ticks 2500, 250` |
| `cold5` | `heat HEAT`; `faces 000001, 201.0`; `ticks 6000, 500` |
| `walls5` | `heat HEAT`; `face 0, 1, 213.0`; `face 1, 1, 400.0`; `face 2, 1, 250.0`; `face 3, 1, 350.0`; `ticks 1200, 200`; `face 0, 0, 0.0`; `ticks 300, 100` |
| `odd` | in place of `start`: `box 3, 4, 6, 100.0, 130.0, 90.0`; `pool 300.0, 3.3`; `settle 300, 1700.0`. Then `heat HEAT`; `push 0.4, −0.3`; `face 1, 1, 230.0`; `face 4, 1, 500.0`; `ticks 600, 100`; `push 0.0, 0.0`; `ticks 600, 100` |
| `bench` | in place of `start`: `box 1, 1, 9, 0.01, 0.01, 0.01`; `pool 300.0, 3.0`; `settle 300, 1700.0`. Then `lid 2`; `aim 300.0, 1.02`; `ticks 3000, 500` |
| `resettle5` | `push 2.0, 1.0`; `ticks 300, 100`; `push 0.0, 0.0`; `settle 60, 1700.0`; `ticks 100, 50` |
| `repool5` | `push 1.0, 0.5`; `ticks 100, 50`; `pool 350.0, 5.0`; `ticks 100, 50`; `guard 0.0, 0.0`; `pool 280.0, 0.0`; `ticks 3, 0`; `push 0.0, 0.0`; `pool 300.0, 1.2`; `heat HEAT`; `faces 000010, 500.0`; `ticks 300, 100` |
| `big5` | `heat HEAT`; `faces 000010, 640.0`; `ticks 1500, 500`; `tick 8.0`; `ticks 200, 50` |
| `off5` | `aim 7.0e9, 1.5`; `ticks 150, 50`; `aim ATM, 1.5`; `ticks 150, 50` |
| `clip5` | `push 5.0, 3.0`; `ticks 100, 50`; `push 0.0, 0.0`; `tick 8.0`; `ticks 200, 50` |
| `shallow5` | in place of `start`: `box` of the cube of 5; `pool 300.0, 4.5`; `settle 300, 1700.0`. Then `heat HEAT`; `faces 111111, 350.0`; `ticks 40, 0`; `pool 300.0, 0.5`; `settle 300, 1700.0`; `ticks 60, 20` |
| `aloft` | in place of `start`: `box 1, 1, 18, 0.01, 0.01, 0.01`; `pool 274.0, 1.5`; `settle 300, 1700.0`. Then `heat HEAT`; `faces 111111, 450.0`; `aim 10.0·ATM, 1.05`; `ticks 300, 100` |
| `rise` | in place of `start`: `box 1, 1, 9, 0.01, 0.01, 0.01`; `pool 274.0, 1.0`; `settle 300, 1700.0`. Then `heat HEAT`; `faces 000001, 201.0`; `aim 0.5, 1.05`; `ticks 300, 100` |

`big5`, `off5` and `clip5` are there to break things: a tick three hundred times too long, a medium pressed past
the sheet's end, a push of half a pull. In them composites leave the sheet, amounts are refused and empty
composites fill in one tick; the ledgers stay 0.

`shallow5`, `aloft` and `rise` are there for the layers at rest (B10a) and for a held floor under a shared
composite. In `shallow5` the pool is laid again half a layer deep with every face held: the layers the water left
are at rest and their scratch holds the heat of their last tick, and the floor touches a composite that is not
full. In `aloft` the medium rises over a tall column and water is left at the lid over empty layers: a layer at
rest has a layer over it that is not. In `rise` the medium falls to 0.5 Pa over a column with a cold top: at tick
250 water flies from the third layer into the fourth, the read finds the fourth full of steam, the steam leaves
for the fifth, and the fifth's lower face takes its momentum, two layers past the layers that were not still.
They were found by running three planted modules beside the unplanted one on random scripts, each record's
digest against the other's: one layer of margin, `IZ` not filled, the stale heat added.

*The scenes*, each after `start(9)` unless said:

| scene | steps |
|---|---|
| `rest9` | `ticks 2000, 500` |
| `wave9` | `push 0.5, 0.0`; `until 8.0, 0`; `push 0.0, 0.0`; `until 300.0, 2000` |
| `wave15` | the same after `start(15)`, with `until 300.0, 4000` |
| `freeze9` | `heat HEAT`; `faces 000001, 213.0`; `until` 30.0, 60.0, 90.0, 120.0; `faces 000010, 640.0`; `until` 150.0, 180.0, 210.0 |
| `boil9` | `heat HEAT`; `faces 000010, 640.0`; `until` 90.0, 120.0, 150.0 |
| `triple9` | `heat HEAT`; `faces 111111, 273.16`; `aim 0.006·ATM, 1.005`; `until` 30.0, 60.0, 90.0, 120.0, 150.0 |
| `ice6_9` | `heat HEAT`; `faces 111111, 310.0`; `aim 12000.0·ATM, 1.005`; `until` 60.0, 90.0, 120.0, 150.0, 180.0, 210.0 |
| `ice7_9` | `heat HEAT`; `faces 111111, 450.0`; `aim 50000.0·ATM, 1.005`; `until` 30.0, 60.0, 150.0 |
| `sc9` | `heat HEAT`; `faces 111111, 665.0`; `aim 260.0·ATM, 1.005`; `until` 60.0, 90.0, 150.0 |
| `pump` | `box 1, 1, 9, 0.01, 0.01, 0.01`; `pool 300.0, 3.0`; `settle 300, 1700.0`; `lid 2`; `aim 300.0, 1.02`; `until` 12.0, 24.0, 36.0, 40.0 |

A scene's `faces` with the mask 000010 after 000001 frees the top and holds the floor.

*`refuse`*, by calls, each with its return and `fwhy`. On a module with no sheet booted: `f_begin(5, 5, 5, 1.0,
1.0, 1.0, ATM, G0)` (−2, 1); `f_pool(300.0, 1.0)`, `f_settle(1, 1700.0)`, `f_tick(1.0)`, `f_ticks(1)`,
`f_medium(ATM)`, `f_pull(1.0)`, `f_push(0.0, 0.0)`, `f_face(0, 0, 0.0)`, `f_heat(1.0)`, `f_lid(1)`, `f_guard(0.0,
0.0)` (each −2, 4); `f_dt()`, `f_time()` (0.0), `f_digest()`, `f_count(0)` (0). The sheet is booted. `f_begin`
with the same arguments but, one at a time: `nx = 0`, `nx = 28`, `ny = 28`, `ny = 0`, `nz = −1`, `nz = 28` (each
−2, 3); `dx = 0.0`, `dy = NaN`,
`dz = −1.0`, `pamb = 0.0`, `pamb = +∞`, `g = −1.0`, `g = NaN` (each −2, 2); `f_pool(300.0, 1.0)` (−2, 4). Then
`box` of the cube of 5, `pool 300.0, 2.5`, `f_settle(50, 1700.0)`, `f_ticks(20)`: a state is held. Refused, each
leaving the digest as it was: `f_pool(NaN, 1.0)`, `f_pool(0.0, 1.0)`, `f_pool(300.0, NaN)` (−2, 2); `f_pool(900.0,
100.0)`, `f_pool(150.0, 100.0)` (−2, 5); `f_settle(−1, 1700.0)` (−2, 3); `f_settle(1, 0.0)`, `f_settle(1, NaN)`
(−2, 2); `f_tick(0.0)`, `f_tick(NaN)`, `f_tick(−1.0)` (−2, 2); `f_ticks(−1)` (−2, 3); `f_medium(0.0)`,
`f_medium(NaN)`, `f_medium(−5.0)` (−2, 2); `f_pull(−1.0)`, `f_pull(NaN)` (−2, 2); `f_push(NaN, 0.0)`, `f_push(0.0,
+∞)` (−2, 2); `f_face(6, 0, 0.0)`, `f_face(−1, 1, 300.0)`, `f_face(0, 2, 300.0)` (−2, 3); `f_face(0, 1, 0.0)`,
`f_face(0, 1, NaN)` (−2, 2); `f_heat(−1.0)`, `f_heat(NaN)` (−2, 2); `f_lid(3)`, `f_lid(−1)` (−2, 3);
`f_guard(−1.0, 0.0)`, `f_guard(0.0, NaN)` (−2, 2). Then a box so tall that a pool's first full layer has no
state: `f_begin(1, 1, 3, 1.0, 1.0, 1.0e7, ATM, G0)` (0) and `f_pool(300.0, 2.5e7)` (−2, 5), the digest as
`f_begin` left it. Then answers that are no refusal: `f_pull(G0)` and `f_medium(ATM)`, which change nothing;
`f_face(0, 0, NaN)`; `f_ticks(0)`; `f_settle(0, 1700.0)`; `f_pool(300.0, −5.0)`, an empty box (each 0);
`f_ticks(2)` (2). 74 calls; `f_refusals` reads 57 at the end. Records after the boot, with the state held, after
the thirty refused calls, after the tall box, after its refused pool and at the end.

**B14. The records** (`PINS5F_SHAPE.md`). For every short script and for `refuse`, the *chain*: one FNV-1a 64
that takes, after each call, its return (four bytes; a reading's eight), `fwhy`, `frefusals` (four bytes each) and
`f_digest` (eight), recorded at every record and at the end. At every record of every script and scene, *in full*:
`f_digest`; `f_time`'s bits; the five counts; the 33 accounts and the five ledgers, two words each; and the *state
hash*, FNV-1a 64 over the box's entries of the kept arrays in B12's order, each in its little-endian bytes. The
scenes and `pump` have no chain.

**B15. The referee.** The flow is `Flow` in `src/water5/flow.rs`, held the other way: vectors of the box's own
size and no memory laid, a pass's amounts in vectors of its own, the accounts and the ledgers in `i128`. It calls
its own reader (`phase.rs`). The scripts and `refuse` are `src/water5f.rs`; `examples/pin5f.rs` writes
`kernel/pins5f.json`; `tests/kernel5f_ref.rs` is F0. The referee has four planted faults of its own, one for each
of F0's parts: a full composite found empty and not booked, and the fourth part of a sideways carry rounded on its
own (a ledger opens); a velocity formed on a face with no mass (a NaN); a slip of 0.5 (the digest leaves the
reference's with every ledger at 0). Before the referee the brief's rules were run once in JavaScript, integers
held in doubles (`conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/f5/`); its digests at
every record are `kernel/ref5f.json`, written by that folder's `ref5f.mjs` on the kernel's own reader, and they
stand for every script whose stores stay under 2^53: all but `off5` and `clip5`.

**B16. The cost's program.** `step_time5f.mjs` lays the cube at 27 a side and runs nine scripts to the water's
150 s: the scenes `rest9`, `wave9`, `freeze9`, `boil9`, `triple9`, `ice6_9`, `ice7_9` and `sc9` on `start(27)`,
and `thaw`: `freeze9`'s steps to 120 s, then its floor at 640 K to 270 s, timed from 120 s. A tick at 27 a side is
a third of a tick at 9, so an aiming step's factor is taken a third as far, `1.0 + (factor − 1.0)·(9.0/27.0)`:
the medium's pressure moves as fast in the water's time as in the scene. It records, for each, the ticks, the
host's seconds a second of the water in windows of 10 s of the water, the time a composite a tick, and the three
counts `off`, `isoFail` and `bad`. The host's seconds are the process's own processor time, so three scripts can
be timed at once on a host of four cores: F14 runs three processes, `ice7_9`, `rest9`, `wave9` in one, `freeze9`,
`boil9`, `sc9` in the next, `ice6_9`, `triple9`, `thaw` in the third. (Still water timed alone read 277.6 ns a
composite a tick, and beside two others 276.4 and 288.7.) `--side n` lays the cube at another side from 3 to 27,
the pool's depth and the aim's factor taken with it: a probe, and F14 reads 27.

## 5. Done when

`gate5f.mjs` (`--no-cost` leaves F14 unread, `--no-phases` leaves out F2's run of `gate5p.mjs`, `--first` stops
at the first red test; the last two are the planted faults'); F0 is `cargo test --release -p holon-kernel-ref
--test kernel5f_ref`. The scenes' readings are
`scenes5f.mjs` and their tests `checks5f.mjs`: a layer's ice and steam by mass, the centre of mass along x, the
weight law, the periods between a series' upward crossings of zero. Each was green on the reference before this
brief; its reading is beside it.

| test | green iff |
|---|---|
| F0 the referee | (a) `pins5f.json` is what this flow computes, and `pins5p.json`, written again by the changed referee, is byte-unchanged (the pin files from `pins5.json` to `pins5t.json` are written again by W0, C0 and the CI blocks of their tiers); (b) each of the five ledgers is 0 after every call of every script, scene and `refuse`, in the referee's own 128 bits; (c) at every record of every script and scene but `off5` and `clip5` the digest and the ticks are `ref5f.json`'s; (d) no kept number is a NaN after any call of any script but `off5` and `clip5`. Beside them: `refuse` gives B13's returns and codes and no refused call moves a kept number, and the referee's four planted faults (B15) are caught |
| F1 bits | the module equals the referee's pins: the chain at every record of every short script and of `refuse`; every record in full, of every script and scene |
| F2 nothing moved | the five older modules and their fragments are the committed bytes (`pins5f.sha256`); `gate5p.mjs --no-cost` on `kernel_s5f.wasm` reads P1 to P6 green (its P7 is the phases module's regime, 1,041 pages and its own exports; this module's is F13); in every script the memory below 0x4110000 is, after the last call, what it was after the boot but for the reader's words at `$PH5`; every byte of the flow's words that B2 does not name is 0; every entry of a kept array past the box's is 0 |
| F3 the ledgers | after every call of every short script, and at every record of every scene: the five ledgers summed by the gate in its own integers from the stores, the accounts and the bases in memory are each 0, and `f_book` reads the same |
| F4 rest | `rest9` at its end: every `PX` and `PY` is 0; no `PZ` is over 2 units in size (1); `weightLaw ≤ 1e-10` (8.5e-13): a face at rest leaves its two pressures apart by under 1.5 units of impulse a tick, 1.4e-5 Pa, which over the pool's faces is under 1e-10 of the least pressure; every composite within 1e-6 K of 300 K (1.1e-12 K) |
| F5 waves | `wave9` and `wave15`, with `x` the centre of mass after every tick and `bar = 0.5·(π/n)²`, half the square of the wave's phase across one composite (6.1% and 2.2%): five periods or more after 8 s; their mean within `bar` of `T = 2π/sqrt(G0·κ·tanh(κ·H))`, `κ = π/L`, `L = n·dx`, `H = 0.5·n·dz`, 45.663 s (1.04% and 0.42% under); every period within `bar` of the mean; the greatest `abs(x)` of the first `T` after 8 s within `bar` of `(0.5/G0)·L²/(12·H)·(96/π⁴)·sqrt(2·(1 − cos(2π·8/T)))`, the first mode of a basin pushed for 8 s, 10.372 m (10.321 m and 10.363 m); the greatest of the sixth `T` at least half the first's (0.81 and 0.86); no ice, no steam, every composite within 1 K of 300 K |
| F6 freeze and melt | `freeze9`: the ice's share by mass rises over 30, 60, 90 and 120 s (36.7%, 59.1%, 80.2%, 100%); at 30, 60 and 90 s every layer above one that holds ice is 99% ice or more, and at 30 s the floor's layer holds none; at 120 s it is 99.9% or more, no composite under 213 K nor over 273.16 K (218.9 K to 263.7 K); it falls over 150, 180 and 210 s (37.4%, 10.8%, 0); at 150 and 180 s every layer under one with no ice has none; at 210 s there is none; the only ice is phase 2; no steam at any record |
| F7 boil | `boil9`: steam's share by mass is 0.1% or more at 90 s and rises over 120 and 150 s (0.47%, 0.76%, 1.04%); at each a layer from the sixth up holds steam; the lid has returned between 1% and 10% of the water at 150 s (3.11%); no ice; no composite over 640 K |
| F8 the triple point | `triple9`: the medium at `0.006·ATM`; at 90 s a layer is 20% ice or more and 50% steam or more by mass (26% and 74%) while the five lowest hold neither; at 150 s some composite holds ice, some is more than half steam, some is liquid alone (28, 93, 324), and every composite is within 0.2 K of 273.16 K (0.183 K) |
| F9 dense ices, one fluid | `ice6_9`: the medium at `12000.0·ATM`; the ice's share rises over the six records (1.8%, 21.1%, 52.2%, 79.5%, 95.0%, 100%); 99.9% or more at 210 s; the only ice is phase 4; every composite within 1 K of 310 K (310.00 K to 310.95 K). `ice7_9`: the medium at `50000.0·ATM`; 90% ice or more at 60 s (94.0%) and 99.9% or more at 150 s; the only ice is phase 5; every composite within 0.05 K of 450 K (449.981 K to 450.011 K). `sc9`: the medium at `260.0·ATM`; steam at 60 s; at 90 and 150 s all 729 composites full; at 150 s the lightest phase's share is 1 within 1e-9 in every composite, and each is within 5 K of 665 K (664.5 K to 668.3 K) |
| F10 the pump | `pump`: the medium at 300 Pa; the ice's share rises over 12, 24 and 36 s (37.6%, 84.2%, 100%); at 36 s it is 99.9% or more and no composite is at 273.15 K or over (264.80 K to 264.84 K); the six faces' accounts and `lid` are 0 and `outE` is over 0; the water gone at 36 s, `outM/(outM + ΣM)`, is within a tenth of `q/(q + Lv)`, the heat that cooling and freezing a kilogram gives over what a kilogram of vapour takes: `q = 4186·(300 − 273.15) + 333,600 + 2100·(273.15 − T)`, `T` the warmest composite, `Lv = 2,501,000 − 4186·(300 − 273.15)` (16.26% against 16.25%) |
| F11 kept and clean | in every scene but `pump`, `vent5`'s kind: `outM` is 0 and `lostM` is under a millionth of the water (6.3e-8 at most); in every scene `off`, `isoFail` and `bad` are 0 |
| F12 the refusals | `refuse`: every return, `fwhy` and `frefusals` as B13 counts them; the thirty calls refused with a state held leave the digest, every kept array and every word of the flow but those two and the pool's column as they were; so does the tall box's refused pool |
| F13 regime | no imports; the validator's flags pass; memory `1179 1179`; every base B1's; every region pairwise disjoint and inside the memory; the exports are the phases' and §1's |
| F14 cost | B16's nine scripts at 27 a side: in each, the host's seconds are at most the water's, over the whole script and in every window of 10 s |

**Planted faults** (`plants5f.mjs`; caught when any test is red; a plant nothing catches is a missing test).
Sixty-eight, in the kernel's text, one at a time. The velocities and the transport (B4, B5): the velocity of a z
face with both shares 0.5; a thin face's momentum dropped and not booked; the Courant clip at 0.6; the donor taken
downwind; a falling layer's flux without the water's volume; flying water rising at the face's speed; the limiter
not applied to the energy; a z face at rest between two full composites counted dry; x momentum carried with the
far face's speed; y momentum carried with the far face's speed; a wall's carried momentum not booked; `G2`
rounded on its own; the medium's term with its sign turned; an emptied composite's energy not booked; the carried
z momentum not added to its face. The read (B6): the read's motion with 0.5 on a level face; the height left in
the energy read; an open top not seen under a shared composite in flight; a full composite under the medium's
pressure kept full though open; `E += QV` left out when a full composite turns shared; `lostE += QV` left out
when a full one is found empty; the squeeze term without its linear part; a settled shared composite's level
pressure without its half weight; the moved share's momentum not booked at the floor. The kick (B7): `IZ` from
the level pressure; the pull added on a z face; a push's work not booked; a wall's impulse not booked; a held
face keeping its momentum; the damp's energy not booked. The exchange (B8): steam's speed not capped; steam
rising though the face already rises faster; the condenser returning at the steam's own enthalpy; a sealed lid
venting; the heavy phase sinking from 1.0 and not 1.02; the sinking phase's energy at the lower layer's height.
Conduction and the guards (B9, B10): a pair's heat not capped; a pair's heat added to both; the floor's touch with
the composite's full height; the top's touch on an empty top composite; the hot guard with its sign turned; a
guard counted and no energy moved. The layers at rest (B10a): a layer at rest with one still layer on each side;
a layer over the floor's counted still whatever it holds; the fluxes under a layer at rest not cleared; a layer
at rest keeping the old medium's pressure; the walls' impulses of a layer at rest not booked; the impulse of a
layer at rest not left for the layer over it; a layer at rest given the heat an earlier tick left; the layers at
rest kept past the tick. The arithmetic: `N` by one addition up to 2^53; an account's carry dropped. The calls
and the readings (B11, B12): `f_medium` not moving a shared composite's energy; `f_medium` keeping the old `QV`;
`f_pull` not booked; `f_pool` keeping the momentum; `f_pool` keeping the accounts; `f_settle` keeping its time;
`f_ticks` with the tick before's `dt`; `f_dt` without its floor; `f_begin` laying 28 composites along x; a
refused call changing the lid; the digest without the accounts; `f_book` without the full composites' `QV`. Four
more, so that each part of F2 and F14 has a fault that turns it red: an older module with one byte changed; a
tick writing a byte below the flow's words and outside the reader's; an entry past the box written; an idle loop
of 256 turns for each composite of the box in every tick, read with the cost. The idle loop is read against the
unplanted module's own cost: it is caught when F14 is red and a script the unplanted module runs under the
water's time runs over it.

The first run of the faults, the idle loop left out, caught 62 of 67. Five were missed, and each was a missing test: the floor's
touch at full height (no held floor stood under a shared composite); one still layer on each side, the impulse
not left, the stale heat added (no script had water two layers past the moving water in one tick, water over
empty layers, or a layer at rest that had held heat); and 28 composites along x (`refuse` asked 28 of `ny`
alone). `shallow5`, `aloft`, `rise` and three calls of `refuse` are those tests (B13).

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| the module's time of a composite's tick in the tightest scene, ice VII at 27 a side | 100 ns to 200 ns, an estimate; the reference in JavaScript takes 1.1 µs at 9 a side and the float prototype 0.28 µs at 27 | 144.8 ns: real time (F14) | in this order, each keeping every bit: a pass leaves an empty composite by its state byte; passes that walk the same arrays are one loop; the level passes take two lanes at a time. If the bar still stands unmet the page runs that scene at the ratio read, and the result says so |
| the other eight scenes at 27 a side | under the water's time, estimates from the same | real time (F14) | the same |
| the wave's mean period on the module | the referee's, to the bit: 45.188 s at 9 a side, 45.470 s at 15 | within `0.5·(π/n)²` of 45.663 s (F5) | the test is red and the build stops |
| the ledgers of `off5` and `clip5` on 64-bit integers | 0, expected: the reference's doubles opened them, and its largest store was 2^60.7 | 0 (F0, F3) | the script's push or pressure is lowered until no store passes 2^62, and the brief says what size the ledgers hold to |
| the referee's F0, wall time | 4 minutes, an estimate: the pump's 12.2 million ticks | none | reported |
| the gate's wall time | 3 minutes, an estimate | none | reported |
| the module's bytes over the phases' | 12,000 to 20,000 | none | reported |

**Read** (`S5F_RESULTS.md`; two runs of the gate on one rented machine). A composite's tick in ice VII at 27 a
side takes 307 to 311 ns, over the estimate, and the script runs at 1.98 to 2.01 of the water's time, 2.87 to
2.95 in its worst window of 10 s: the bar is missed and stays. Of the other eight, still water and waves run
under the water's time (0.67 to 0.76) and six run over it (1.04 to 1.69). Of the remedies, the first was made
wider than written: a layer at rest is left out of every pass (B10a), and with it `N` is one addition where the
number is under 2^51 (§4); both keep every bit. Timed alone over the first ten seconds at 27 a side, three runs
each, still water takes 0.64 to 0.65 of the water's time with the layers' rule and 0.86 to 1.09 on the text built
without it; ice VII's first ten seconds read alike on the two, 1.63 to 2.20 and 1.67 to 2.11. The other two were
not made: a profile of ice VII at 27 a side
is flat, the transport 20.2% of the processor, the read 11.6%, the reader of the phases 18.2%, no other function
8%, so no pass made twice as fast brings the scene to the water's time. The brief's last line for a miss stands:
the page runs a scene at the ratio read. `step_time5f.mjs --side n` reads what a smaller cube costs: at 18 a
side every script is under the water's time in every window, the worst at 0.585; at 21, all but ice VII's worst
window, 1.375; at 24, five of nine over in a window. The wave's mean periods are the reference's, 45.188 s
and 45.470 s. The ledgers of `off5` and `clip5` are 0 on 64-bit integers. F0 takes 134 s. The gate takes 95 to
107 s without the phases' run and the cost, the phases' gate on this module 85 to 89 s more, and the cost's three
processes 815 to 820 s. The module is 23,234 bytes over the phases', above the estimate.

## 7. Tasks

1. Referee: `src/water5/flow.rs` (the stores, the passes of B4 to B10, the calls, the readings, the digest), the
   scripts and `refuse` in Rust, `examples/pin5f.rs`, `tests/kernel5f_ref.rs` (F0), `kernel/pins5f.json`,
   `PINS5F_SHAPE.md`.
2. `scripts5f.mjs`, `scenes5f.mjs`, `checks5f.mjs` and `refuse5f.mjs` moved beside the gate; `ref5f.json` written by
   the reference.
3. Kernel: `src_s5f/00_memory.wat`, `src_s5f/9f_flow5.wat`, `build_s5f.sh`, `kernel_s5f.wasm`.
4. `gate5f.mjs` (F1 to F13), `plants5f.mjs`, `step_time5f.mjs` (F14).
5. Two runs of the gate and of the cost; `S5F_RESULTS.md`.
6. The register's statement (`standard/registry/kernel.water_flow.json`), `CAMPAIGNS.md`, `BUILD_MODE.md`,
   `README.md`, `PRIOR_ART.md` and the CI block in one batch; the checks before a merge; a pull request to main.
