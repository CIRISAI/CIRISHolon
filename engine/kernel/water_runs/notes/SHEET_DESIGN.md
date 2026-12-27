# sheet_design: one pass of the spread walk, one sheet

A reader's note of the leading session, written 27 December 2026 from the two trees. No web was searched. Nothing was
run longer than a second. Nothing was changed in either tree.

Two trees were read.
- `tip` is main at commit `aba3622151`.
- `b_kept` is the building line's worktree: the same commit with the tier S5g's files as they stood at 22:15 UTC, not
  committed.

A path below starts at `engine/` of the tree named. Line numbers of `b_kept` can move, for that tier is not finished.

## 0. In short

1. The sheet's builder in Rust needs no change for a first sheet from the spread walk.
2. Its fluid function ends, at the thin end, in a gas of classical rigid molecules. The spread walk's thin end is that
   same gas, for a molecule alone feels no push on either side.
3. The book of the push, once it is laid over the spread walk, reads the right pressure with no change. It sums the
   middle's centre times the mean push, so the spread is not stretched.
4. The energy is not right as it stands. `m_e_pot` is the whole potential energy of the nuclei with their width,
   `V_s`. `m_e_kin` is the classical walk's, 3kT a molecule. The motion that the width holds over 3kT is in neither.
5. That missing part is `K = ½ Σ w ∂V_s/∂w`, summed over the four kinds of motion. `∂V_s/∂w` is `½ c·(P⁻ − P⁺)`. The
   referee forms this number over `w` at every step, but only under `g_own`, and it forgets it and exports no mean.
6. The smallest change is 17 new words on the spread's page, read by `g_read(28)` to `g_read(44)`; a module that holds
   both the spread and the book; and a host whose energy adds `K`.
7. The free energy that the spread adds is not the gap's mean alone. For widths that come from springs, the count's
   own part must be added. For a spring at ħω/kT = 5 the gap alone is 13% short.
8. Two phases in one box need each molecule's own widths. One width a kind for all is good for one phase alone.
9. The three conductivities stay the classical walk's. No flow number should be read under fresh draws.

## 1. What the builder takes today

### 1.1 The chain

- The pass is run by two hosts on one module. `kernel/press5v.mjs` runs the boxes, the slabs, the vapour's conduction
  and the warm ice. `kernel/row5s.mjs` runs the row's units over `row5u.mjs`, `row5j.mjs` and `row5k.mjs`.
- That module is the book laid over law 7's fragments, by `kernel/build_s5v.sh OUT --law DIR` (55 lines), with the
  folder from `row5s.mjs fold` (lines 277 to 292). Its sha256 starts `05f5b9df2ec3` (`kernel/s5s_runs/row/row.json`,
  key `kernel_sha256`).
- `kernel_s5s.wasm` itself has no book. Its 245 exports hold no `v_` call and no `f_law` (read from the file's export
  list).
- `press5v.mjs readings` writes `kernel/s5s_runs/press/readings.json` by `readingsOf` (lines 338 to 368).
- `crates/holon-kernel-ref/examples/sheet5v.rs` reads that one file and writes `sheet5v.bin` and `sheet5v.json`. Its
  arithmetic is `crates/holon-kernel-ref/src/water5/fluid5v.rs`.

### 1.2 The readings, key by key

The builder parses these keys and no others (`sheet5v.rs` lines 183 to 243).

| key | what a row holds, with units | who forms it | what the builder makes of it |
|---|---|---|---|
| `T0`, `mass` | the function's own temperature, K (610 for law 7); g/mol (18) | `press5v.mjs` 345 | `τ = T0/T`; `rg`, `mole` (`sheet5v.rs` 314) |
| `W1[]` | `T` K, the walk's own; `rho` [g/cm³, error], the middle half's; `p` [MPa, error], by the book; `e` [kJ/mol, error], optional and not handed today | `press5v.mjs` `place` 162 to 178, `pressed` 134 to 140, `Booked.read` 117 to 129; handed at 346 | a `Pressure` row, and an `Energy` row where `e` stands (`sheet5v.rs` 316 to 327; parsed 195 to 203) |
| `B[]` | `T` K; `B` [cm³/mol, error]; `counted` beside it | `kernel/virial5s.mjs` (lines 1 to 10, 139 to 140) | a `Virial` row (`sheet5v.rs` 328 to 330; `fluid5v.rs` 349 to 352) |
| `R3[]` | `T` K; `rho` [g/cm³, error]; `e` [kJ/mol a molecule, error]; `p` MPa, 1 where absent | `row5j.mjs` `unitR3` 270 to 281 and `reading` 338 to 360; handed at `press5v.mjs` 347 | a `Pressure` row at `p` and an `Energy` row (`sheet5v.rs` 331 to 335; parsed 204 to 212) |
| `W2[]` | `T` K; `p` [MPa, error], steam's over a slab; `rhoL` [g/cm³, error]; `join` | `press5v.mjs` `slab` 179 to 194; handed at 348 | a `Pressure` row and a `Balance` row where `join` is true (`sheet5v.rs` 336 to 340; `fluid5v.rs` 353 to 365) |
| `R1` | `T` K; `rho` [g/cm³, error] of ice where nothing pushes; `K` [GPa, error] | `row5s.mjs` R1 and R1w (`wet`, 158 to 208); `press5v.mjs` `atRest` 319 to 324 and 355 to 358 | ice's `v`, `t1`, `k` (`sheet5v.rs` 349, 350, 352) |
| `R2[]` | `T` K; `e` [kJ/mol, error] of ice; the two warmest are read | `row5j.mjs` `unitR2` 250 to 260 and `reading` 344 to 352; handed at `press5v.mjs` 349 | ice's `e` and its one heat `c`, by the line through the two (`sheet5v.rs` 226, 342, 346, 347) |
| `W4` | `share`; rows of `T` K and `rise` [Å, error], the cells' height | `press5v.mjs` `ice` 226 to 243; handed at 350 | ice's growth `b = 3·grow/rise/share` (`sheet5v.rs` 343, 351) |
| `R7` | [K, error], where ice melts | `row5j.mjs` fronts 372 to 389; `kernel/s5s_runs/row/melt.json` | ice's `tm`, and the tie of ice to the liquid there (`sheet5v.rs` 341; `fluid5v.rs` 611 to 613) |
| `flow` | `kIce`, `kLiq`, `kVap` [W/m/K, error]; `cIce`, `cLiq`, `cVap` null | `press5v.mjs` 351 | the three heats are formed here (`sheet5v.rs` 485 to 493) |
| `count` | `fluid.terms`, `fluid.d`: terms of the function that are known beforehand | `kernel/count5v.mjs` 364 | `Known` terms, taken off each row before the fit (`sheet5v.rs` 231 to 237; `fluid5v.rs` 368 to 380) |
| `form` | `terms`, `ridge`, `smooth` | `count5v.mjs` 362 | the named wide form (`sheet5v.rs` 238 to 241, 378 to 385) |
| `region` | `Tmin`, `Tmax` K; `pmax` MPa | `press5v.mjs` 353 | the sheet's bounds |

The keys `cool`, `soft`, `own`, `R7_below` and `ice_over` stand in the file for the hosts (`press5v.mjs` 354 to 362).
The builder reads none of them.

Law 7's file holds 37 rows of `W1`, 10 of `B`, 6 of `R3`, 4 of `W2`, 4 of `R2` and 5 of `W4`
(`kernel/s5s_runs/press/readings.json`).

### 1.3 Where a classical motion or a classical heat is assumed

In the builder:

1. `fluid5v.rs` line 16: the fluid is `a/RT = ln ρ − 3 ln T + Σ n δ^i τ^j w_c`. `kernel/briefs/SHEET.md` line 98 says
   that the first two terms are a rigid molecule's six motions.
2. `fluid5v.rs` line 280, `Iso::u`: the energy is `RT (3 + Σ…)`. The 3 is six classical motions at ½RT each.
3. `fluid5v.rs` line 283, `Iso::g`: `− 3 ln T`.
4. `fluid5v.rs` line 290, `Iso::slopes`: `cv = R (3 + Σ…)`.
5. `fluid5v.rs` line 348: an energy's row is `u/(RT) − 3`.
6. `fluid5v.rs` lines 539 to 564, `Ice`: one constant heat `c`, in `c (T − T_m) − T c ln(T/T_m)`. A heat that falls
   toward the cold is not in the form, and no rest energy of the motion is.
7. `sheet5v.rs` line 46: "An energy is a molecule's whole energy, its motion's with it."
8. `sheet5v.rs` lines 485 to 488: `cIce` is ice's `c`, `cLiq` is the slope of `R3`'s energies, `cVap` is the
   function's `cp` of the vapour at the triple point.
9. `kernel/sheetgate5v.mjs` line 406 plants `two_motions_short`, an energy short by RT, and V3 catches it. That test
   holds the six motions.

In the hosts:

10. `kernel/row5k.mjs` line 93: `E() { return this.X.m_e_pot() + this.X.m_e_kin(); }`. Every energy of the pass is
    this sum (`press5v.mjs` line 122; `row5j.mjs` `inside`, 338 to 341).
11. `kernel/row5j.mjs` line 334: `cold = (t) => 6.0 * KB * (t - walks(cool, t))`. The comment at 332 says the energy
    holds `6k(1 − c)` of the bath's too much, "half as motion and half as place". `kernel/briefs/RUNS.md` lines 49 to
    52 state the choice.
12. `kernel/row5j.mjs` line 350: R2's bar is "the slope from 40 to 80 K within 6% of 6·K_B". It read 0.05137 ± 0.00010
    kJ/mol/K on law 7's classical ice (`kernel/s5s_runs/row/row.json`, `bars`).
13. `kernel/count5v.mjs` lines 222 to 224: the host's copy of the function has `u = 3.0` and `− 3 ln T`.
14. `kernel/walk5s.mjs` line 43 and `row5s.mjs` `wet`: the push on ice's sides has `2RT` as its part of motion.
15. `kernel/row5k.mjs` line 438 and `press5v.mjs` 196 to 203: a bin's temperature in a conduction is its kinetic
    energy over its count of motions.
16. `kernel/row5j.mjs` line 364: a diffusivity of heat is `κ/(ρ c)` with the classical `c`.

### 1.4 How the counted sheet adds the count

- The kernel's part is `crates/holon-kernel-ref/src/water5/count5.rs`. `u_count(t)` (line 410) weighs what was heard
  on the classical walk, by `weigh` (lines 200 to 240). `u_read(kind, motion)` (line 431) gives the result.
- The formulas stand at lines 10 to 14 and 221 to 226. With `h = ħω/2kT` and `e = exp(−2h)`: the free energy is
  `h + ln((1 − e)/2h)`, which is `ln(sinh h / h)`; the energy is `h (1 + e)/(1 − e) − 1`, which is `h coth h − 1`; the
  heat is `(2h)² e/(1 − e)² − 1`; the first order is `h²/6`. Each is times the share of the classical heat at that
  frequency.
- `kernel/hear5v.mjs` `Ear.close` (lines 79 to 93) turns the reads into a row `{T, rho, a, e, c, first, ps}`:
  `a: read(0)·kT`, `e: read(1)·kT`, `c: read(2)·k_B`, `first: read(3)·kT` (line 83). `press5v.mjs --count` hears each
  unit while it is read (lines 28 and 104).
- `kernel/count5v.mjs` `functionsOf` (line 299) fits one function to the rows' free energies. `fluidFit` (line 181)
  fits 13 numbers on `basis` (line 175). `spring` (line 172) is `½y + ln((1 − e^{−y})/y)`. `iceFit` (line 194) fits
  ice's.
- `gains` (line 228) gives what a reading gains from that function: a push gains
  `1000 ρ R T/M · Σ (i − c δ^c) d δ^i τ^j w_c` MPa, an energy gains `R T Σ j d δ^i τ^j w_c` kJ/mol, and `B` gains
  `M/0.30 · Σ d_1j τ^j` cm³/mol.
- `moves` (lines 308 to 334) moves every classical reading by its gain. `dense` (236), `lineAt` (247), `iceGains`
  (269) and `front` (289) move the densities, the steam's line, the ice and the melting.
- `countedReadings` (lines 338 to 366) writes `count.fluid.terms` and `count.fluid.d` and `form` beside the moved
  readings. `readings()` (line 373) writes `s5s_runs/press/counted/readings_counted.json`.
- The builder takes the 28 known terms off every row and fits its own 80 terms to what is left (`fluid5v.rs` 368 to
  380). The counted sheet's fluid has 108 terms (`s5s_runs/press/counted/sheet5v.json`).
- So the counted sheet is two things added: a classical pass, and a function of the count laid over it afterwards. The
  classical ideal part, items 1 to 5 above, is kept, and the count is all in the terms.

For scale, law 7, all from the two readings files. The count moves the liquid's energy by +5.8 kJ/mol at 374 K, +7.6
at 315 K and +9.1 at 275 K. It moves ice's by +10.8 kJ/mol at 216 K and +18.1 at 39 K. The liquid's rows hold a small
part from their moved density. `kernel/COUNTED_RESULTS.md` line 38 says that the count takes too much.

## 2. What the spread walk gives today

### 2.1 The module

- `b_kept` holds `kernel/kernel_s5g.wasm`, 1,817,439 bytes, built by `kernel/build_s5g.sh`. It has 275 exports: S5s's
  245, 13 of the count (`u_start` to `u_digest`) and 17 of the spread.
- It has no book and no `f_law`. `build_s5g.sh` stages the flow with typed numbers, `src_s5f/9f_flow5.wat`, and no
  `src_s5v/` file.
- The fork has three edits (`kernel/briefs/SPREAD.md` B1, lines 69 to 73). Every pass is the new `$m_forces`, which
  calls `$g_pass` where a start and a mode stand. The step's bath runs where `$g_bath` has not
  (`kernel/src_s5g/99_water5.wat` lines 2, 824 and 3918; the referee's `water5.rs` near lines 2542 and 3222).
- The referee is `crates/holon-kernel-ref/src/water5/spread5g.rs`, 812 lines. The fragment is
  `kernel/src_s5g/9z_spread5.wat`, 1,127 lines.
- No gate, no pins, no plants and no host stand yet. `gate5g.mjs`, `pins5g.json`, `plants5g.mjs`, `walk5g.mjs`,
  `map5q.json` and `S5G_RESULTS.md` are absent.

### 2.2 What a pass leaves (`spread5g.rs`)

- `g_pass` (lines 598 to 649), mode 1: the places are kept, each molecule is laid at plus and at minus, the law's pass
  runs on each, and the places go back.
- `g_finish` (lines 555 to 595) puts half the sum of the two sides' pushes in `F5`, after the way back of `g_back`
  (528 to 552).
- At a whole look the potential is set to `V_s`: `self.epot5 = vs` (line 645). So `m_e_pot` is `V_s`, half the sum of
  the two sides' potentials.
- `m_e_kin` is the classical motion of the walk under `V_s`. `g_bath` ends with `self.ekin5 = self.ekin()` (near line
  712).
- At every k-th step a third pass at the middle reads the gap `V_s − V` (line 627) into two sums.
- Mode 2 walks by the middle's pushes and reads the two sides at a look. `g_finish` is not called in mode 2.

### 2.3 What a host can read today

| call | what it gives | unit |
|---|---|---|
| `m_e_pot()`, `m_e_kin()`, `m_temp()`, `m_e_test()` | `V_s`, the classical motion, its temperature, the thermometer's energy | kJ/mol; K |
| `g_read(0)` | the looks | a count |
| `g_read(1)`, `g_read(2)` | the gap's sum and its squares' | kJ/mol, of the whole scene |
| `g_read(3)`, `g_read(4)` | the last `V_s` and `V` | kJ/mol |
| `g_read(5..8)`, `(9..12)`, `(13)` | the four heats, their sums, their count | K |
| `g_read(14..17)` | the widths given | Å, then rad |
| `g_read(18)` | the unit of action, 0.0635078 | kJ/mol·ps |
| `g_read(19..21)`, `(22)` | the moments and the molecule's mass | amu·Å²; amu |
| `g_read(23..26)`, `(27)` | the four baths' shifts and the hold | K; ps |
| `g_width(molecule, kind)` | the width a molecule is laid by | Å or rad |
| `g_side(σ, sx)` | the sites of a side, each molecule carried whole by its middle's centre | Å, in the sides' region |
| `g_base()` | the page's address; the molecules' own sums lie at `+0xB0000` | bytes |

`g_read` is at lines 743 to 762, and its text in the fragment at lines 1068 to 1094. Index 28 and up give 0.0.

Three things differ from the brief or are not in it.

1. `g_baths(on, hold)` takes two numbers in the sources (`spread5g.rs` 371 to 383; `9z_spread5.wat` 949 to 962). Each
   kind's bath stands at the bath plus a shift, and the shift gains `(dt/hold)(T − heat)` (lines 664 to 696). The
   brief's B8 and B11 name no hold.
2. The own sums are kept only under `g_own`: `let own = self.spread.i(OWN) != 0 && read` (line 556) and
   `if !own { continue; }` (line 571).
3. The own sums forget: `o = o·forget + num` (line 591), with `forget = 1 − 1/keep`.

### 2.4 What the brief's host will give for a row

`walk5g.mjs` is task 4 of the brief (`SPREAD.md` line 156) and is not written. By lines 19, 61 to 62, 131 and 141 to
148 it gives, for a walk:

- the density, g/cm³, where nothing pushes on ice's sides, or of a slab's middle;
- the energy, kJ/mol a molecule, as `walk5s.mjs` line 69 prints it: `m_e_pot/n`, the potential alone;
- the bath's temperature and the places' own;
- the push on ice's sides, MPa, at two strained boxes laid by `g_side`;
- the four heats, the widths, and the gap's mean on the spread walk and on the classical one.

On trial, the brief's published ice of 600 molecules at 240 K reads 0.92513 ± 0.00055 g/cm³ spread and 0.9522 ± 0.0005
classical where nothing pushes, and −55.034 ± 0.029 kJ/mol at a side of 22.0 Å (`SPREAD.md` lines 41 to 42). That is
2.8% off the classical density.

### 2.5 What is missing for a sheet's row

1. The pressure by the book: the module has no `v_steps`.
2. The motion's part over 3kT: no call gives it.
3. The energy with its motion: the brief's host prints the potential alone.
4. The slabs, the vapour, the fronts and the row's units under mode 1: no host lays them.
5. The places' own temperature under four baths: `row5j.mjs warm` has not been read under the spread.
6. The second virial number of the spread pair.

## 3. The smallest change

### 3.1 The reasoning, in the walk's own terms

Write `a_q = w_q²` for the square of the width of kind `q`. The kinds are travel, with three directions, and the three
turnings, with one each. Write `g_q` for 3, 1, 1, 1.

The walk draws places under `W(q) = mean over the draws of V_s(q)`. `SPREAD.md` line 33 names the spread potential
with a width found on the walk as Feynman and Kleinert's (1986). Its free energy is

`F = F_cl[W] + N Σ_q g_q φ_q`, with `φ_q = kT ln(sinh f_q / f_q) − ½ k_q a_q` and `f_q = ħ ω_q / 2kT`.

`F_cl[W]` is the classical free energy of rigid molecules under `W`, motion and all. `k_q` is the spring of kind `q`
and `ω_q` its frequency.

The builder does its sum over temperature and over density by one fit. An energy is the slope of `a/RT` in `τ`
(`fluid5v.rs` line 348), and a pressure is its slope in `δ` (lines 342 to 347). So the two readings must be slopes of
this one `F`.

Four facts follow. The first, the third and the fourth were checked by hand on one spring.

1. **`F` stands still in the spring and in the width at the walk's own values.** Its slope in `k_q` is zero where
   `a_q = (kT/k_q)(f_q coth f_q − 1)`. That is `g_wide`'s formula (`spread5g.rs` 164 to 178). Its slope in `a_q` is
   zero where `N g_q k_q = 2 ⟨∂W/∂a_q⟩`. That is the spring that `g_own` reads from the two sides.
2. **The pressure is the push with the spread not stretched.** `−∂F/∂V` at fixed widths is the classical push under
   `W` with each molecule carried whole. No term of `φ` enters it.
3. **The energy is `E = 3NkT + ⟨V_s⟩ + K`, with `K = Σ_q a_q ⟨∂W/∂a_q⟩ = ½ Σ_q ⟨w_q ∂V_s/∂w_q⟩`.** This is
   `∂(F/T)/∂(1/T)` at widths that stand still. `K` is the motion that the width holds over the classical 3kT.
4. **`∂V_s/∂w` is half the draw times the difference of the two sides' pushes.** For travel it is `½ c·(P⁻ − P⁺)`. For
   a turning it is `½ c (N⁻ − N⁺)·e`, to second order in the turn. The referee's own sums hold exactly this over `w`:
   `num[0] = c·(P⁻ − P⁺)/(2 w_0)` (line 580) and `num[1+k] = c (N⁻ − N⁺)·e_k/(2 w)` (line 585). So
   `w ∂V_s/∂w = w² · num`.

The check on a spring `κ`. `V_s = ½κx² + ½κ w² c²`. `⟨V_s⟩ = ½kT + ½kT (f coth f − 1)`, the exact potential energy.
`K = ½ κ a = ½kT (f coth f − 1)`. The sum with the classical ½kT of motion is `kT f coth f`, the exact energy. `F` is
`F_cl + kT ln(sinh f / f)`, the exact free energy.

Where the widths are the host's and not the walk's own, the slope in `a_q` is not zero. Write
`M_q = ⟨∂W/∂a_q⟩ − ½ N g_q k_q`, with `k_q` the spring whose width is the host's. Then

`E = 3NkT + ⟨V_s⟩ + K − Σ_q M_q d(T a_q)/dT`, and `p = p_W − Σ_q M_q (∂a_q/∂V)_T`.

For the free width `T a_q` is constant, so the energy needs no term there. For widths that are the same along an
isotherm the pressure needs none.

So the task's guess is right. The mean of `∂V_s/∂w` for each kind is the one reading that the walk must export. With
it the host forms `K`, the mean spring, and `M_q`.

### 3.2 Why the builder's classical part can stay

- A molecule alone has `V = 0` on both sides. Its `V_s` is 0, its pushes are 0 and its `K` is 0.
- So the spread walk's thin end is the gas of classical rigid molecules: `u = 3RT`, `a/RT = ln ρ − 3 ln T`.
- `K` and the change of `⟨V_s⟩` vanish with the density. They belong in the terms `n δ^i τ^j w_c`, which all have `i`
  of 1 or more.
- So items 1 to 5 of 1.3 stand, and `u/(RT) − 3` is `(⟨V_s⟩ + K)/NkT`, which the terms fit.
- Not in it: a free molecule's own turning, counted in quanta. `count5.rs` near line 236 takes that part off the count
  as well.

### 3.3 The kernel: 17 words

The spread's page has 512 bytes of words, and the last one used ends at byte 368 (`spread5g.rs` lines 34 to 68;
`SHIFT` is at 336 and holds four numbers). 144 bytes are free.

Add four sums of four numbers and a count, at bytes 368 to 503:

| words | each step adds, over the molecules | unit | `g_read` |
|---|---|---|---|
| four at 368 | `w_q² · num_q`, which is `w_q ∂V_s/∂w_q` | kJ/mol | 28 to 31 |
| four at 400 | `num_q` | kJ/mol/Å², kJ/mol/rad² | 32 to 35 |
| four at 432 | `den_q`, the draws' squares | none | 36 to 39 |
| four at 464 | `w_q²` | Å², rad² | 40 to 43 |
| one at 496 | 1 | a count of steps | 44 |

- `g_finish` forms `num` and `den` at every new step of mode 1, and no longer under `g_own` alone. The test at line
  571 moves down to the two lines that forget, 591 and 592.
- The new sums do not forget. They run from `g_start`, and a host takes differences, as it does of the heats' sums.
- They are taken at every step, whole look or not. A beat's weighted pushes add to the plain push over the beat, and
  the sums are straight in the pushes.
- A width of zero leaves `num` and `den` at 0.0 (lines 579 and 584). So widths of zero add 0.0 to every sum, and T1's
  bits stand.
- The digest reads every word of the page past the refusals (`g_digest`, lines 774 to 788), so it holds the new sums
  with no edit.
- `pin5g.rs` line 204 reads `g_read(28)` in the script `refuse` and expects 0.0. That read moves to 45.
- No pins stand yet, so this costs no pin.
- The least that the energy needs is five of the words: the first four and the count. The other twelve serve the
  springs, `Φ` and the bar S7.

From the sums, for a read of `n` steps and `N` molecules, with `Δ` a difference over the read:

- the motion's part a molecule: `K = Σ_q Δ(sum 1)_q / (2 N n)`, kJ/mol;
- the mean spring of a kind: `k_q = Δ(sum 2)_q / Δ(sum 3)_q`;
- the mean square of a width: `a_q = Δ(sum 4)_q / (N n)`;
- the count's part of the free energy a molecule: `Φ = Σ_q g_q [kT ln(sinh f_q/f_q) − ½ k_q a_q]`, by the kinds'
  means.

A way with no change in the kernel exists under `g_own`: a host reads the own sums at `g_base() + 0xB0000` at each
look and forms `½ Σ k a` from them. It gives no reading under widths from the host, it is taken at looks and not at
steps, and it cannot show whether the widths stand still. The 17 words are the better buy while no pin stands.

### 3.4 The build: one module with the spread and the book

- `build_s5v.sh` lays the book over a law's folder and puts the book's page past the law's last (lines 43 to 52).
  S5g's memory is 5,300 pages in one line of that shape (`src_s5g/00_memory.wat` line 189).
- The folder is `row5s.mjs fold`'s, with `src_s5n/9v_count5.wat` and the three files of `src_s5g/` over it.
- The book calls `k_steps(1)` and then reads `F5`, `R5` and `V5` (`crates/holon-kernel-ref/src/water5/press.rs` lines
  32 to 43 and 56 to 86). Under mode 1 `F5` is the mean push and `R5` the middle's places.
- So the book's molecules' sum `Z·(F − w)` (line 80) is the push under `W` with the spread not stretched, along the
  open height. The sum of motion (line 79) is the classical one, which is right for the pressure.
- One small miss stands. The book forms the wall's push `w` at the middle's height (lines 69 to 78), and the pass
  applied the mean of the wall's pushes at the two sides. They differ only for a molecule within its travel's width of
  a wall's edge.
- This build was not run here.

### 3.5 The hosts

| where | today | change |
|---|---|---|
| `row5k.mjs` line 93, `E()` | `m_e_pot + m_e_kin` | add `K` of the read, from `g_read(28..31)` and `g_read(44)` |
| `press5v.mjs` lines 117 to 129, `Booked.read` | a block's `e` is the mean of `E()` at its looks | a block's `K` is by the sums' difference over the block, added to `e` |
| `row5k.mjs` line 90, `bath(on, T)` | `m_set_bath` | where the spread stands, also `g_own(1, T', keep)` with `T'` the walk's own temperature |
| a unit's start | none | `g_start`, `g_own` or `g_widths`, `g_baths`, `g_every`, `g_mode(1)`, all in the unit's list of calls |
| `walk5s.mjs` lines 34 to 44, `pushOf`; `row5s.mjs` 158 to 208, `wet` | the middle's places strained, one pass at each of two strains | `g_side(+1, sx)` and `g_side(−1, sx)` at each strain; `V_s` is half the sum; four passes |
| `press5v.mjs` line 346, `W1` | no `e` | `e` is handed; the builder takes it already |
| `press5v.mjs`, `B` | the classical `B` | the spread pair's, see 3.8 |
| `row5j.mjs` line 350, R2's bar | within 6% of 6·K_B | it is the classical walk's bar; under the spread it is read with widths of zero |
| `row5j.mjs` line 334, `cold` | `6k(1 − c)T` | it stands, if the widths are formed at the walk's own temperature; `c` is read again by `warm` under four baths |
| `press5v.mjs` 338 to 368, `readingsOf` | the law's name | a word that the walk was spread, and a record of the draws, the widths, the springs and `K` a row |

`sheet5v.json` holds the readings whole, so that record reaches the sheet's own file with no change in the builder.

### 3.6 The builder

No function of `sheet5v.rs` or `fluid5v.rs` must change. The readings keep their shape. The energy handed is the whole
one, as line 46 asks.

Two choices of the host matter more under the spread than before.

- **R2's two warmest temperatures.** Ice's one heat `c` is the line through them. A quantum ice's heat rises with the
  temperature, so the two should stand close under the melting. Law 7's pass read 157 and 216 K, and
  `COUNTED_RESULTS.md` line 32 gives ice's heat from 157 to 216 K as 3,068 ± 14 J/kg/K classical and 2,050 ± 72
  counted.
- **R1's temperature.** Ice's volume is a line in `T` from `t1`. Law 7's pass has `t1` at 59 K. A quantum ice does not
  grow by a line from 59 K, so `R1` should be the warm ice's, which `press5v.mjs` already reads as `loose` (lines 355
  to 358).

One change of the form is held back as a choice: a heat of ice that is a line in `T`. It would change the sheet's
bytes for the classical pass too.

### 3.7 Which widths

- One phase in a box: one width a kind from the host is sound. The term with `M_q` then stands in the energy unless
  the widths are the walk's own.
- Two phases in a box, the slabs of `W2` and the fronts of `R6`: each molecule's own widths are needed. With one width
  for all, the two phases share a width that is neither's, and the count's part `Φ`, which differs between them, is in
  no push. The line would be drawn in the wrong place.
- With own widths the pushes are those at fixed widths, and that is right, for `F` stands still in the width.
- So one pass for one sheet runs under `g_own` in every unit. `M_q` is then a bar, read at every row, and no term.
- `R7` is then read by the fronts under mode 1. `RUNS.md` lines 43 to 45 read a front by the molecules with four
  neighbours, so it needs no energy.
- The second way to the melting, by the free energies of ice and liquid, needs the gap's two ends and `Φ` for both
  phases. So it needs a classical walk beside each, in mode 2.

### 3.8 The second virial number

- `virial5s.mjs` gives `counted` beside `B`: the pair's weight with the nuclei's part at first order, `ħ²/(24 (kT)³)`
  times the pushes' and moments' squares (lines 9 to 10).
- At first order that is the spread pair with the free width. So `counted` can be handed as `B` with no new run.
- At 300 K the two differ much: −1,378.6 ± 6.3 cm³/mol classical and −998.1 ± 8.8 at first order (law 7,
  `readings.json`, `B[0]`). Higher orders are not weighed there.
- The walk's own number is the mean of `exp(−u_s/kT) − 1` over pairs, with `u_s` the pair laid to both sides by the
  free widths. That is a host's new mean, and an open choice.

### 3.9 Tests, with the faults that each must catch

Every bar below is for 240 K, where `kT` is 1.9955 kJ/mol, on T2's scene: 120 waters free of each other, each in its
own spring (`SPREAD.md` line 129). The numbers are the exact ones for a spring, worked by hand.

**S1, the spring's energy.** The host's energy a molecule, `(m_e_kin + m_e_pot)/N + K`, stands within 1% of
`3kT f coth f + (3/2)kT`. The last part is the free turning.

| ħω/kT | exact, kT | exact, kJ/mol | with `K` left out | 
|---|---|---|---|
| 1 | 4.7459 | 9.4704 | 2.6% short |
| 3 | 6.4716 | 12.9138 | 15.2% short |
| 5 | 9.1018 | 18.1623 | 25.3% short |

It is run by a given width and by the molecule's own.

**S2, the spring's free energy.** The mean of the gap's two ends a molecule plus `Φ` stands within 1% of
`3kT ln(sinh f / f)`.

| ħω/kT | exact, kT | the gap alone, kT | the gap alone misses by |
|---|---|---|---|
| 1 | 0.1240 | 0.1230 | 0.8% |
| 3 | 1.0510 | 0.9858 | 6.2% |
| 5 | 2.6514 | 2.3009 | 13.2% |

**S3, one function.** With a width given for a spring twice as stiff, at ħω/kT = 3, the energy of one direction with
the term of `M_q` is 1.704 kT. Without the term it is 1.592 kT, 6.6% short. With the host's spring in the place of the
walk's own it is 1.887 kT, 10.8% over. The exact energy is 1.657 kT. The bar: the energy is the slope of `F/T` in
`1/T`, by two temperatures 5 K apart, within 1%.

**S4, zero widths give the classical sheet by bytes.**
- The kernel: T1 holds the walk's bits (`SPREAD.md` line 128).
- The host: a unit run with `g_start`, `g_widths(0, 0, 0, 0)`, `g_baths(0, 0)` and `g_mode(1)` writes the file that it
  writes without them, but for its list of calls. `K` is `0.0/n`, and a number plus 0.0 keeps its bits.
- The builder: `sheet5v` on `s5s_runs/press/readings.json` with the new record in it writes the bytes of
  `s5s_runs/press/sheet5v.bin`, 37,924 nodes.

**S5, the thin end.** In the thinnest box `K` a molecule is under 1% of kT, and the pressure stands on `ρRT (1 + Bρ)`
with the `B` handed, within its errors.

**S6, the book under the spread.** The walk of 240 molecules under the book is `kernel_s5g.wasm`'s by bits, as
`row5s.mjs` lines 321 to 322 test it for S5s. The two gauges agree within their errors in a full box.

**S7, the widths stand still.** In every row the spring read over the spring that the widths are laid by is 1 within
its error, kind by kind.

Planted faults, each an edit of one match:

| fault | caught by |
|---|---|
| `K` left out of the energy | S1 at all three |
| `K` whole, its half left out | S1 |
| the new sums made to forget | S1 by the molecule's own |
| the new sums taken under `g_own` alone | S1 by a given width |
| `Φ` left out of the free energy | S2 at ħω/kT of 3 and 5 |
| the half of `k a` left out of `Φ` | S2 |
| the term of `M_q` left out, widths of a spring twice as stiff | S3 |
| the host's spring in the place of the walk's own | S3 |
| the classical `B` handed with a spread pass | S5 |
| one width for all in a slab or a front | the host refuses the unit |
| the mode left off in a unit | the unit's count of spread steps is not its steps |
| the push with the spread stretched | the brief's own fault (`SPREAD.md` lines 138 to 139) |
| one side only; the moment not sent back | the brief's own |

`sheetgate5v.mjs` line 406 already holds the six motions in the builder, and it stands as it is.

### 3.10 What the change costs and what stays uncertain

- A step of the spread walk costs 2.0 of S5s's on trial, and T6's bar is 2.2 with a third look at every 20th step
  (`SPREAD.md` lines 45 and 133). A pass with no third look saves that look. The gap is needed only for the free
  energies beside the fronts.
- The walk's method is exact for springs. The brief gives its error past springs as of order ħ⁴ (line 27).
- With coins the fourth moment of a draw is 1 and a Gaussian's is 3. The identities of 3.1 hold for either kind of
  draw, for they use only that `W` is the mean of `V_s`.
- The draws make the push noisy. On trial, coins with one bath heat the four kinds by 3.6, 4.7, 1.9 and 4.4% at 10 fs
  (`SPREAD.md` line 49). Four baths hold each kind's mean, and T5's bar is 1 K. What is left inside a kind is not read
  by any test.
- Whether 80 terms fit the quantum readings as they fit the classical ones is not known. The counted sheet's own
  second form turned under its coldest row (`COUNTED_RESULTS.md` line 73), but that was a fit of the count alone on
  few rows.
- The size of `K` is known roughly from the count. Half of the count's moves of 1.4 is the motion's, for springs: near
  3.8 kJ/mol a molecule in the liquid at 315 K and near 5.4 kJ/mol in ice at 216 K. The count takes too much, so these
  are upper marks.
- If `K` is left out, the size of the fault in a heat is known from the count too. The liquid's heat at 300 K is 5,567
  ± 51 J/kg/K classical and 3,486 ± 53 counted (`COUNTED_RESULTS.md` line 24). Half of that fall of 2,081 is the
  motion's, for springs. So the sheet's liquid heat would stand about 1,000 J/kg/K too high.

## 4. The flow numbers

### 4.1 Where they come from today

The flow takes six numbers by `f_law(kIce, kLiq, kVap, cIce, cLiq, cVap)`: three conductivities in W/m/K and three
heats in J/kg/K (`kernel/src_s5v/9f_flow5.wat` lines 132 to 137; `SHEET.md` lines 73 to 77). `kernel/cube5.mjs` lines
43 to 45 and 52 take them from `sheet5v.json`'s `flow`.

| number | law 7, classical walk | regime | how it is read | where |
|---|---|---|---|---|
| `kIce` | 1.571 ± 0.114 W/m/K | ice at 192.1 K, a column of 1,200 molecules, 100 ps | R5: two zones at the ends, the heat that crosses over the bins' slope of temperature; `κ = I/(side²·|slope|)` | `row5k.mjs` 419 to 442 (438); `row5j.mjs` 362 to 370; `s5s_runs/row/row.json` |
| `kLiq` | 0.778 ± 0.100 W/m/K | liquid at 308.7 K, 300 ps; two bars missed | R4, the same | the same; `kernel/S5S_RESULTS.md` line 57 |
| `kVap` | 0.0316 ± 0.0099 W/m/K | steam between zones at 500 and 320 K; its error is 31% and its bar 10% | W3 | `press5v.mjs` 196 to 219; `kernel/S5V_RESULTS.md` line 33 |
| `cIce` | 3,067 J/kg/K | the line through R2's energies at 157 and 216 K | formed by the builder | `sheet5v.rs` 342, 347, 488 |
| `cLiq` | 5,415 J/kg/K | the slope of R3's energies up to 1.4 of the melting's K | formed by the builder | `sheet5v.rs` 485 to 488 |
| `cVap` | 1,855 J/kg/K | the function's `cp` of the vapour at the triple point | formed by the builder | `sheet5v.rs` 488 |

- Two sources differ in the errors. The pass's files give the errors of the table (`s5s_runs/press/readings.json`,
  `flow`; `s5s_runs/press/sheet5v.json`, `flow`). The results' text gives 1.57 ± 0.14, 0.78 ± 0.09 and 0.032 ± 0.011
  W/m/K, and 3,068 ± 14, 5,415 ± 36 and 1,855 ± 1 J/kg/K (`kernel/S5V_RESULTS.md` lines 44 to 45).
- The liquid's heat at 300 K by the function is another number than `cLiq`: 5,567 ± 51 J/kg/K (`COUNTED_RESULTS.md`
  line 24).
- The counted sheet hands the same three conductivities and its own heats, 2,050, 3,341 and 1,856 J/kg/K
  (`s5s_runs/press/counted/sheet5v.json`, `flow`). `COUNTED_RESULTS.md` line 126 says so: "the flow's conductivities
  are the classical ones".
- The page's own six are 2.2, 0.6 and 0.03 W/m/K and 2,100, 4,186 and 1,900 J/kg/K (`cube5.mjs` line 29; typed in
  `kernel/src_s5f/9f_flow5.wat` lines 2298 to 2312).
- **Viscosity.** No call and no run reads it. `SHEET.md` line 21: "the boxes' shear waves give 0.17 ± 0.03 mPa·s on
  trial at 290 K". No file of that trial is in the tree. The flow has no viscosity: its only friction is the squeeze
  term (`kernel/briefs/FLOW.md` line 31).
- **Declared numbers of the flow.** The squeeze term's 2 and 0.3 and the slip's 0.35 (`FLOW.md` lines 110 to 111).
  `S5V_RESULTS.md` line 111 keeps the slip declared.
- **Diffusion of heat.** The clock's row has `α_s` and `α_l`, `κ/(ρ c)`: 53.9 ± 3.9 Å²/ps in ice at 192 K and 14.0 ±
  1.8 Å²/ps in the liquid at 309 K (`row5j.mjs` line 364; `S5S_RESULTS.md` lines 57 to 58).
- **Diffusion of the molecules.** No unit of law 7's pass reads it.
- **Sums over time.** `SHEET.md` line 57 passed over the sums of Green and Kubo, "which add to 0 on an open column".
- **The clock of heat.** The page conducts at `f_heat`'s 2.0e10, so its seconds are the scene's (`FLOW.md` lines 107
  to 108; `S5V_RESULTS.md` line 78).

### 4.2 What the brief should say when the walk has draws and baths

`SPREAD.md` line 21 says: "No flow number is read from this walk under its baths." That is right and can be said more
exactly. A wording:

1. **A number of rest and a number of flow are told apart.** A density, a pressure, an energy, a heat and a melting
   are means over places. The spread walk gives them. A conduction, a viscosity and a diffusion are the walk's own
   motion in time. The spread walk does not give them.
2. **Why.** A fresh draw at each step is a push that no law gives. It keeps the whole's momentum but for the walls,
   for each side's pass does. It does not keep the energy, and the four baths take its heat out again. A flow number
   read there is the draws' and the baths' as much as the water's.
3. **With the baths off the draws heat the column.** A conduction by two zones needs a column that keeps the zones'
   heat (`kernel/briefs/ROW.md` lines 43 to 45, and its test Q2 at line 84: under 0.2 kJ/mol a ps not kept over 40
   ps). Under draws the column has a source of heat all along it.
4. **The three conductivities of the spread sheet are the classical walk's of the same law**, from R4, R5 and W3 with
   widths of zero. The sheet's `flow` says so in a word.
5. **The three heats are the spread sheet's own.** The builder forms them from the spread pass's energies.
6. **So a diffusivity of heat on this sheet joins two walks**: `κ` of the classical walk over `ρ c` of the spread one.
   The row says so beside the number.
7. **A bar stands before any flow number is ever read under the spread**: two zones and a column at one temperature,
   baths off, mode 1, and what the column does not keep. If it is missed, none is read.
8. **Mode 2 is the classical walk with the sides read.** Its motion is the classical one. A flow number can be read
   there in the same run that reads the gap.
9. **The viscosity and the molecules' own diffusion stay unread**, as today. If they are read, it is on the classical
   walk.
10. **Past this brief.** Even with no draw and no bath, a walk under a spread potential gives a flow number that is an
    estimate and not the nuclei's own motion. A ring of copies has the same limit. The brief should not promise more.

## 5. Open choices

1. The 17 words in the kernel, or the host's read of the own sums' region with no change in the kernel.
2. Own widths in every unit of the pass, or one width a kind in the one-phase units with the term of `M_q`.
3. `B` at first order, which stands in the readings already, or the spread pair's own mean.
4. `W1`'s energies handed to the builder or not. Today they are not.
5. R2's two warmest temperatures and R1's temperature under the spread.
6. A heat of ice that is a line in `T`, at the price of the classical sheet's bytes.
7. The third look in the pass or not. It costs up to a tenth of a step and serves the free energies alone.
8. Coins or three values for the pass. The brief's T3 picks.

## 6. For the lead

1. `kernel_s5g.wasm` cannot run the sheet's pass as built: it has no book. The module of the pass is `build_s5v.sh`
   over a folder with S5g's three files.
2. The brief's "free energy the spread adds, by the mean of two ends" (`SPREAD.md` line 148) is the whole of it only
   for the free width. For widths from springs the count's part `Φ` must be added, and S2 gives the size.
3. The sources have `g_baths(on, hold)` and four shifts. The brief's B8 and B11 do not.
4. The brief's first widths, one a kind from the host, cannot be used in a slab or a front.
5. `pin5g.rs` line 204 must read past index 44 once the sums stand.
6. Under the spread, R2's bar on `6·K_B` is no bar of the walk. It is the classical walk's.

## 7. What was not done

- No build and no walk was run. Every statement on the spread walk's numbers is from the brief's trial lines or from
  arithmetic by hand.
- The identities of 3.1 were checked on one spring by hand, in two forms that agree. They were not checked on a walk.
- The turnings' `∂V_s/∂w` equals the referee's own sum to second order in the turn. The size of the rest was not
  worked out.
