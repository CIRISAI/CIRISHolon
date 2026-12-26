# Brief 20: the nuclei's motion held in counts

Build mode. This brief pays the debt that `ROW.md` names "its atoms classical". In the walk a nucleus is a walker like
any other: a motion of frequency `ν` holds its heat in counts of `hν`, and never less than half a count. A number "on
trial" was computed outside the tree, on law 3 with `THIRD.md`'s term in its larger basis, and the build reads none.

## 1. What it does
- **It hears the motions**: the molecules' last 256 readings of travel and turning, how each agrees with itself later,
  and from that the share of the heat at each frequency.
- **It counts.** One call weighs each share by the count over the classical heat, and hands up what that adds to a
  molecule's free energy, energy and heat capacity, and the width it spreads each nucleus by.
- **It moves the row.** `row5n.mjs` puts the count on `c_s`, `c_l`, `ℓ`, `T_m` and the heat of boiling of `ROW.md`.
- **The demo.** `node row5n.mjs hear`: the spectra of ice and liquid at 250 K, side by side, classical and counted.
- **Not in it.** The walk's places, front and flows stay classical (choice 6). The arms are held and not counted.

## 2. Basis and justification
| what the build stands on | number | where |
|---|---|---|
| the walk, its step at 1,200 molecules, and the masses | 2.5 fs, 10.1 ms; 16, 1 and 1 | `S5Y_`, `S3C_RESULTS.md` |
| the unit of action, `ħ² = unit_e·unit_l²·m_e/ACCEL` | 0.0635078 kJ/mol·ps, by the law's units | `9l_table5l.wat` |
| `m_e`, measured, the atom's tier's | 1/1822.888486 of a mass unit | `elements.rs`, `M_E_PER_U` |
| the count's free energy, `h = hν/2kT` | `ln(sinh h/h)`, never past `h²/6` | part 5, owed in Lean |

**Prior art.** The count on a spectrum is Berens, Mackay, White and Wilson's (1983). Its first order in `ħ²` is
Wigner's and Kirkwood's (1932, 1933), exact for any force: the spectrum's second moment is the mean square push over
the mass. On trial the velocities' side and one frame's pushes read 8.04 and 8.44, 6.22 and 5.98, 5.45 and 5.48, 4.12
and 4.25 kJ/mol a molecule, for ice at 200 and 250 K and liquid at 253 and 304 K.

**What it moves, on trial.** 600 molecules, 4 to 9 ps free at three temperatures of ice and four of liquid. The
measured column stands beside and enters nothing.

| a molecule | classical | counted | measured |
|---|---|---|---|
| free energy added, ice and liquid at 250 K, kJ/mol | 0 | 5.37 and 4.80, ± 0.03 | |
| energy added, the same | 0 | 10.29 ± 0.08 and 10.43 ± 0.13 | |
| `c_s` at 250 K, kJ/mol/K | 0.0557 | 0.029; 0.033 with the spectrum held | 0.035 |
| `c_l` at 275 K, kJ/mol/K | 0.087 | 0.059; 0.069 with the spectrum held | 0.0753 |
| `ℓ` at 250 K, kJ/mol | 5.5 ± 0.3 | 5.7 ± 0.3 | 6.01 at 273 K |
| `T_m` | the front's | 26 K under the front's | |
| heat of boiling at 300 K, kJ/mol | 42.6 | 33.6 | 44.0 |
| width added a direction at 300 K, Å | 0 | oxygen 0.028, hydrogen 0.079 | |

Under law 3 alone the free energies are 3.43 and 1.96 at 250 K, and `T_m` moves by −32 K. The spectrum's own move with
temperature gives a fifth of the liquid's energy, so energy is read from the free energy at several temperatures.

**The arithmetic that sizes it.** Six numbers a molecule against 256 kept readings, 14.7 MB, are 1.84 million
multiply-adds at 1,200 molecules: 0.67 ms on trial in C with two lanes. In the module it is over FN1's bar, so every
second reading alone is multiplied in, and two of them in one pass of the ring.

## 3. Choices made here
1. **The count is put on the read, not in the force.** The walk's bits and its step stay.
2. **Six motions a molecule, in its own frame**: travel by the mass, turning about three axes by the three moments.
3. **The turning's own part comes off.** A freely turning molecule's count at first order, less the exact one, is
   `(ħ²/24)·Σ I_a/(I_b·I_c)` = 0.052 kJ/mol at every temperature.
4. **256 readings 5 fs apart**, a window of 1.28 ps, of the molecules between two heights, the column's ends left out.
5. **The function averaged over the width is passed over.** The width moves with temperature, so each temperature owes
   a law of its own. On trial the average moves the energy by +3.15 kJ/mol in liquid at 300 K, 2.56 of it law 3's.
6. **The ring of copies comes later.** Eight copies of the column joined in imaginary time give the liquid's changed
   structure, at eight passes a step; a turning of 800 cm⁻¹ at 250 K stands 4% short in free energy.

## 4. Build, precisely
- **B1, the module.** `kernel_s5n.wasm`: the fragments of the law's module unchanged, S5y's first, with
  `src_s5n/00_memory.wat` and `9v_count5.wat`. `build_s5n.sh [out] [dir] [law]` runs `build_<law>.sh` and moves the
  count to the first page past that module. It takes 226 pages: 1,613 on S5y. Memory's minimum is its maximum.
- **B2, the state.** One global, `$UW5`, is the count's first page. On it: `refusals`, `why`, `gap`, `on` i32 @0 to
  @12; `n`, the molecules named, @16; the steps since a take @20; `taken` i64 @24; `ħ` f64 @32; `1/I_a` and `I_a` @40
  to @80; the frame and the last step heard @88 to @112; `T` @120; from @128 the results, five motions of five f64.
  From `$UW5`: the names @0x200, 1,200 i32; the sums @0x1800, 256 rows of four f64 and a count i64; the cosines
  @0x4000, 2,048 f64; the shares @0x8000, 1,024 rows of four f64; the ring @0x10000, 256 rows. A row holds 96 bytes
  for every two molecules named, six pairs of f64, travel first; an odd last one has 0 beside it.
- **B3, `u_start(gap, lo, hi) → i32`** names the molecules whose oxygen stands from `lo` to `hi`, in order, clears the
  ring and the sums, and forms `ħ = unit_l·sqrt(unit_e/(ACCEL·1822.888486))` from the law's record and the moments
  from the type's row. It returns how many it names. Refused, in this order: 1 no rigid water, 2 `gap` outside 1 to 8,
  4 a bound, 8 law 0, whose record holds no electron's unit, 3 none named or over 1,200.
- **B4, a take, `u_take()`.** From the places and the velocities that led to them: `V = Σ m v/M`; the axes, x across
  the arms, z along the bisector, y = z × x; `L = Σ m d × (v − V)`; `ω_a = L·e_a/I_a`. The six stand in row `taken mod
  256`. Every second reading, `taken` even, is multiplied by the rows `k` before it, molecules ascending, two lanes,
  into travel's sum and the three turnings'. Where `taken mod 4` is 2 one pass, `k` from 0 to `min(taken, 255)`, does
  it for the row just read and, from `k = 2`, the row two before it.
- **B5, `u_steps(n) → i32`** is `k_steps(1)` `n` times with a take after every `gap`-th. Refused: 5 before `u_start`,
  or where another call moved the walk or laid a scene since the last step heard.
- **B6, the table of cosines**, once, at `u_start`: `c(0) = 1`, `c(512) = 0`, `c(1024) = −1`; then by halves, `c(m) =
  (c(m−s) + c(m+s))/(2·sqrt((1 + c(2s))/2))` for `s` from 256 to 1; `c(2048 − m) = c(m)`.
- **B7, `u_count(T) → i32`.** `C_k` is a motion's sum over its count and `w_k = (1 + c(4k))/2`. `S_j = C_0/2 + Σ_k
  w_k·C_k·c(jk mod 2048)`, `S_0` halved, then divided by its sum over `j`; travel weighs 3 and each turning 1. With
  `ω_j = π·j/(1024·gap·DT)`, `h = ħ·ω_j/(2kT)`, `k` here `K_B`, and `e = exp(−2h)`:
  - read 0, the free energy, sums `S_j·(h + ln((1 − e)/(2h)))`, in `kT`;
  - read 1, the energy with the spectrum held, sums `S_j·(h(1 + e)/(1 − e) − 1)`;
  - read 2, its heat, sums `S_j·((2h)²·e/(1 − e)² − 1)`, and read 3, the free energy's first order, `S_j·h²/6`;
  - read 4, the width squared along one direction or axis, is read 1's sum over `ω_j²`, travel's weight off, times
    `kT·ACCEL/m`: Å² for travel, rad² for a turning, and 0 for the whole.
  At `j = 0` the first four are 0 and the last `ħ²/(12·K_B²T²)`. Choice 3's part comes off reads 0 and 1 of the whole.
  Refused: 5 before `u_start`, 6 `T` outside 1 to 10,000 K, 7 fewer than 512 takes, 9 a motion that holds no heat.
- **B8, the reads.** `u_read(kind, motion)`, motion 0 to 3 and 4 for all; `u_power(j, motion)`; `u_wave(j)`, the
  frequency in cm⁻¹; `u_width(site)`, `(3σ_V² + Σ_a σ_a²·(d² − d_a²))/3`; `u_action`, `ħ`; `u_taken`; `u_refusals`,
  `u_why`; `u_digest`, over the first page past the refusals and the ring's last row. Out of range a read is 0.
- **B9, the referee**, `water5/count5.rs`, and `water5n.rs`'s scripts: `hear`, S5x's 120 waters; `odd`, an odd count
  named; `cosine`, a ring the gate writes; `free`, 120 waters far apart that push on nothing; `refuse`, each code.
- **B10, `row5n.mjs`** runs `ROW.md`'s columns under `u_steps`: ice at 160, 200, 225 and 250 K, liquid at 230 to 300 K
  by 14, 20 ps read free after the bath, four layings. `A(T)` is every spectrum's `u_count(T)` free energy, a line
  through the spectra's temperatures. `E = A − T·dA/dT`, `c = dE/dT`. `ℓ` and `c` add these to `ROW.md`'s, and `T_m`
  is where the counted free energies of ice and liquid meet: it moves by `−(A_s − A_l)·T_m/ℓ`.

## 5. Done when
| test | green iff |
|---|---|
| N0, N1 bits | the referee's own checks; the module equals the pins at every record, and the ring's bytes |
| N2 the walk is not moved | after 1,200 steps the state's digest is `k_steps`' own; the law's own gate is green |
| N3 one frequency | a ring of one cosine reads its closed forms within 0.5% at 200, 600 and 1,000 cm⁻¹ |
| N4 the pushes | over 40 frames of liquid the gate's own `(ħ²/24kT)·(F²/M + Σ τ_a²/I_a)` is read 3 within 4% |
| N5 free turning | waters that never meet read `−(ħ²/24)·Σ(2/I_a − I_a/(I_b·I_c))` = −0.033 ± 0.005 kJ/mol |
| N6 the rest | refusals as listed, nothing moved; no imports; memory; part 6's bar of time |

N2's older gate has one red, the test that holds its own module's list of exports. N3 and N4 stand at 250 K. N3's last
four rows are the module's own takes. N5 also holds read 1 to `(ħ²/24)·Σ(3·I_a/(I_b·I_c) − 4/I_a)` = −0.015 ± 0.005.

**The theorem**, `CIRISHolon/Count.lean`: for `h > 0`, `ln(sinh h/h)` lies over 0 and at or under `h²/6`; its slope is
`cosh h/sinh h − 1/h`; the energy `h·cosh h/sinh h` is at least `h`, half a count, and at least 1, the classical one;
the heat `(h/sinh h)²` lies between 0 and 1.

**Planted faults**, one edit each: `ħ` without `ACCEL`'s root; the half count left out; travel weighed 1; two moments
exchanged; the frame's y turned; a row read one take late; the window left out; `S_0` whole; the shares not divided by
their sum; choice 3's part added; the ends' molecules named; a take that writes a velocity; a page more.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FN1 the take over the step, 1,200 molecules | 0.02 to 0.04 | 0.05 | every second reading alone is multiplied in |
| FN2 free energy added at 250 K, kJ/mol | ice 5.3 to 5.5, liquid 4.7 to 4.9 | its error under 0.05 | more layings |
| FN3 the move of `T_m` | −22 to −30 K | its error under 3 K | more layings |
| FN4 `c_s` at 250 K | 0.028 to 0.034 kJ/mol/K | under the classical one by over three errors | reported as read |
| FN5 `ℓ` counted less classical | 0 to +0.4 kJ/mol | its error under 0.3 | more temperatures |

**What is not claimed.** Past the first order the count is of springs, and the liquid's answer to it is the ring's to
read. The heat of boiling moves away from the measured one, and the held arms are a part of why. In STO-3G, on trial,
zero-point motion makes one water's arms 0.018 Å longer; four neighbours of ice make them 0.007 to 0.013 Å shorter and
raise the held motions' half counts by 0.8 to 1.3 kJ/mol. In a pair in aug-cc-pVDZ the given arm grows by 0.006 Å and
its stretch falls by 141 cm⁻¹, 0.8 kJ/mol less of half count. The sign is the basis's, so the wider space comes first.

## 7. Tasks
1. The referee and its pins. 2. `9v_count5.wat` by hand, the gate, its faults, FN1. 3. `Count.lean`. 4. `row5n.mjs` on
the joined law, FN2 to FN5. 5. The results, the statements. 6. The research lead's word on the ring of copies.
