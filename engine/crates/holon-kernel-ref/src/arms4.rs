//! What a water's arms answer (`engine/kernel/briefs/ARMS.md`, brief 21, B2 to B7): the lowest level of two arms and
//! an angle together on energies that the kernel solved, what a neighbour's pull takes from it, and the function of
//! the two places that gives a pair's answer back.
//!
//! `src_s4d/97d_arms4.wat` is typed from this file, operation for operation.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons, S4's exponential (`atom4::exp_k`, `$b_exp`),
//! L1's sine and cosine (`holon_closure::sincos::sincos`, `$l1_sincos` of `src/b0_loop1.wat`) and Jacobi's turns
//! (`exact4::jacobi`, `$b_jacobi`; its text holds for any count of rows). The parentheses of an expression are its
//! order. A sum starts at +0.0 and takes its terms in rising order, the last index fastest, unless a line says
//! otherwise. No sum is split into lanes; two lanes hold two whole sums. Energies are in hartree, lengths in bohr,
//! angles in radians, masses in the electron's.
//!
//! **The constants.** `U = 1822.888486`, `MH = U`, `MO = 16 U`; `PI`; `LEAST = 2^-80`, where Jacobi's turns end;
//! `HIGH = 64`, the most hartree that a place stands over the least one. A number is finite where `x - x == 0`.
//!
//! # The region
//!
//! `$V4D` = 0x5F280000, the first byte past S4b's 24,360 pages; 20 pages follow, 24,380 in all. Places are in f64
//! from `$V4D`, eight bytes each. A number that no line below writes is 0.
//!
//! | at | name | f64 | holds |
//! |---|---|---|---|
//! | 0 | `HD` | 64 | i32 words: refusals @0, why @4; what stands, 1 or 0: the shape @8, curve 0 @12, curve 1 @16, the lone water @20, the charge @24, the function @28; the rows @32 |
//! | 64 | `PG` | 32 | the page: 18 coordinates, a pair's, O H H O H H, bohr; the host writes them |
//! | 96 | `SH` | 16 | 0 `r_e`, 1 `cos θ_e`, 2 `sin θ_e`, 3 `GA`, 4 `GT`, 5 `q`, 6 the held dipole over the rigid one, 7 the charges' factor |
//! | 112 | `LA` | 16 | the last water: 0 its answer, 1 to 9 its steps, 10 to 12 its mean places |
//! | 128 | `FN` | 64 | the function: 0 the rows of the fit, 1 the rate, 2 the ridge, 3 the root of the mean square left out, 4 at the pairs, 5 the place in the grid, 6 to 45 the grid's mean squares left out, 46 to 59 the fourteen numbers |
//! | 192 | `DG` | 16 | i64: 0 the FNV-1a 64 of `EA`, 1 of `OA`, as they are laid |
//! | 208 | `EN` | 304 | the energies, kind after kind |
//! | 512 | `MK` | 320 | 1.0 where an energy stands, 0.0 where none does; the last 16 are none's |
//! | 832 | `CV` | 256 | two curves of 128: 0 to 6 the levels, 7 the least energy, 8 the lowest state's mean place, 9 its width, 10 `h`, 16 to 22 the seven places, 24 to 72 `D`, rows of seven |
//! | 1,088 | `LN` | 16 | the lone water: 0 to 9 its levels, 10 its least energy |
//! | 1,104 | `XK` | 608 | six squares of 10 x 10: `x` of coordinate 0, 1, 2, then `x²` of 0, 1, 2 |
//! | 1,712 | `GC` | 8 | `cos θ/m_O` at the seven angles |
//! | 1,720 | `GS` | 56 | `sin θ/(m_O r)`, row an arm's place, column an angle's, seven wide |
//! | 1,776 | `G3` | 344 | `G_33` at place `49 a + 7 b + t` |
//! | 2,120 | `KD` | 56 | the arm's own motion, 7 x 7 |
//! | 2,176 | `FI` | 3,440 | ten states of 344: a state's number at place `49 a + 7 b + t` |
//! | 5,616 | `CA` | 256 | scratch: the small matrix |
//! | 5,872 | `CC` | 256 | scratch: what turns with it |
//! | 6,128 | `CB` | 112 | scratch: a curve's seven states, rows of 16 |
//! | 6,240 | `CU` | 112 | scratch: its seven bells, rows of 16 |
//! | 6,352 | `LV` | 352 | scratch: levels to pick from |
//! | 6,704 | `PV` | 208 | scratch: the lone water's 196 energies over the least |
//! | 6,912 | `EA` | 38,416 | scratch: the even block, 196 x 196 |
//! | 45,328 | `EC` | 38,416 | scratch: its states, a row each |
//! | 83,744 | `OA` | 21,756 | scratch: the odd block, 147 rows of 148 |
//! | 105,500 | `OC` | 21,756 | scratch: its states |
//! | 127,488 | `RW` | 12,288 | the function's rows, 24 each: 0 to 17 the coordinates, 18 `E`, 19 `A`, 20 the field `F`; the rest 0 |
//! | 139,776 | `FY` | 512 | scratch of the fit from here on: `w y` |
//! | 140,288 | `FW` | 512 | the weights |
//! | 140,800 | `CO` | 10,240 | the contacts, 20 a row, as `fit5y.rs` lays them |
//! | 151,040 | `FZ` | 7,168 | the columns, 14 a row: `v`, then in place `z` |
//! | 158,208 | `FS` | 16 | the scales |
//! | 158,224 | `NM` | 196 | the normal matrix's lower half: row `i` of column `j` at `14 j + i` |
//! | 158,420 | `GV` | 14 | its right side |
//! | 158,434 | `LF` | 196 | the factor's lower half, laid as `NM` |
//! | 158,630 | `FX` | 26 | the solution |
//! | 158,656 | `EV` | 512 | the errors at the rows |
//! | 159,168 | `FV` | 512 | the errors left out |
//! | 159,680 | `FB` | 512 | the winner's `FV` |
//! | 160,192 | `UU` | 16 | a row that goes down the factor; also `v_part`'s columns |
//!
//! # The places of the energies
//!
//! | kind | body | list | starts in `EN`, `MK` at |
//! |---|---|---|---|
//! | 0 | one water, its first arm moved | 16: the arm by `x_i` | 0 |
//! | 1 | one water, its angle moved | 16: the angle by `x_i` | 16 |
//! | 2 | one water | 201: 0 to 195 the seven places of each, `7 u + t`; 196 at rest; 197, 198 the first arm by `-h`, `+h`; 199, 200 the angle by `-h`, `+h` | 32 |
//! | 3 | a pair | 13: 0 at rest; `1 + 6 w + 2 c + s` water `w`'s coordinate `c` by `-h` (`s` 0) or `+h` (1) | 233 |
//! | 4 | three waters | 19: the same | 246 |
//! | 5, 6, 7 | pairs AB, AC, BC of the three | 13 each: the same, water 0 the first named | 265, 278, 291 |
//!
//! Coordinate 0 is the first arm (to the first hydrogen), 1 the second, 2 the angle; `h` is the coordinate's own
//! curve's. The pair `u` of arms' places runs over `a <= b`: (0, 0), (0, 1) to (0, 6), (1, 1) to (6, 6), 28 in all;
//! the mirror gives the rest.
//!
//! # The calls
//!
//! A refused call adds one to `refusals`, leaves its code in `why`, returns 0 and changes no more unless its line
//! says so. Codes: 1 a place, a kind or a row past its list; 2 something the call reads does not stand; 3 a number
//! that is none, or an energy over `HIGH`; 4 a mean place over two widths off. The first code of a line that holds is
//! taken, in the line's own order.
//!
//! **`v_init(x, z) -> i32`**, an arm's end `(±x, z)` in the water's own frame. Code 3 where either is not finite or
//! `x > 0` fails. It clears f64 0 to 5,615 (so `refusals` and `why` too), then `r = sqrt((x x) + (z z))`, `rr = r r`,
//! `cos = ((z z) - (x x))/rr`, `sin = ((2 x) z)/rr`, `GA = (1/MH) + (1/MO)`,
//! `GT = (2/((MH r) r)) + ((2 (1 - cos))/((MO r) r))`. The shape stands. Returns 1.
//!
//! **`v_put(kind, i, E) -> i32`**. Code 1, then 3 where `E` is not finite. `EN` and `MK = 1.0`. Then: kind 0 or 1
//! takes away its curve and the lone water (the two words 0); kind 2 at `i < 196` the lone water; a kind from 3 on at
//! `i = 0` the marks of its other places. Returns 1.
//!
//! **`v_curve(k) -> i32`** (B3). Code 1; 2 where no shape stands or a place of the kind has no mark; 3 where
//! `!(V <= HIGH)` at a place.
//! 1. `least`: `EN` at place 0, then each place that is `<` it. `V_i = E_i - least`.
//! 2. `d = (hi - lo)/15`, `x_i = lo + (i d)`; the arm `lo = -0.62, hi = 1.0`, the angle `-0.85, 0.85`.
//! 3. `CA`, 16 rows of 16: `t = G/(d d)`; on the diagonal `((t (PI PI))/6) + V_i`; else `n = i - j` and `t/(n n)`,
//!    its sign changed where `n` is odd. `CC` the unit matrix. Jacobi (16, 16, `LEAST`).
//! 4. The levels are the diagonal, copied to `LV`. **The pick**: the first least of `LV`, `<` from +infinity on,
//!    place 0 where none is; `LV` there becomes +infinity. Seven picks give levels 0 to 6, and row `m` of `CB` the
//!    pick's row of `CC`.
//! 5. With `p = u_i u_i` of row 0: `mean = Σ (p x_i)`, `square = Σ ((p x_i) x_i)`;
//!    `width = sqrt(square - (mean mean))`, `h = sqrt(3) width`. Code 3 where the width is not over 0.
//! 6. `CA`, 7 rows of 8: `Σ_i ((CB_m[i] CB_n[i]) x_i)` for `n <= m`, laid both ways, the eighth column 0; `CC` the
//!    unit matrix, 7 rows of 8. Jacobi (7, 8, `LEAST`). Seven picks give the places `ξ_a`, rising, and `R_a`, the
//!    pick's row of `CC`; `CU_a[i] = Σ_m (R_a[m] CB_m[i])`.
//! 7. For `a < b`: `D_ab = (Σ_i (CU_a[i] t_i))/d`, `t_i = Σ_{j != i} (CU_b[j] (s/(i - j)))`, `s` -1 where `i - j` is
//!    odd and 1 else; `D_ba = -D_ab`; `D_aa = 0`.
//! 8. `CV`'s block is laid, the curve stands, the lone water does not, and every mark from kind 2 on is taken away.
//!    So both curves come first. Returns 1.
//!
//! **`v_lone() -> i32`** (B4). Code 2 where a curve does not stand or one of kind 2's first 196 places has no mark; 3
//! as in `v_curve`.
//! 1. `least` and `PV` as in `v_curve`.
//! 2. `r_a = r_e + ξ_a` of curve 0. At angle `t`, `(s, c) = sincos(τ_t)` of curve 1's place:
//!    `sn = (sin_e c) + (cos_e s)`, `cs = (cos_e c) - (sin_e s)`. `GC_t = cs/MO`; `GS_at = sn/(MO r_a)`;
//!    `G3_abt = (GA ((1/(r_a r_a)) + (1/(r_b r_b)))) - ((2 cs)/((MO r_a) r_b))`; `KD_ac = (GA Σ_m (D_ma D_mc)) 0.5`,
//!    `D` curve 0's, `T` below curve 1's.
//! 3. **The element** `e(a, b, t; c, d, s)`, from +0.0, each line where its condition holds:
//!    - `b = d`, `t = s`: `+ KD_ac`
//!    - `a = c`, `t = s`: `+ KD_bd`
//!    - `a = c`, `b = d`: `+ (Σ_m ((T_mt T_ms) G3_abm)) 0.5`
//!    - `t = s`: `- ((D_ac D_bd) GC_t)`
//!    - `b = d`: `+ (((D_ac T_ts) (GS_bt + GS_bs)) 0.5)`
//!    - `a = c`: `+ (((D_bd T_ts) (GS_at + GS_as)) 0.5)`
//! 4. `EA`, 196 x 196: row `7 u + t` of pair `(a, b)`, column `7 v + s` of pair `(c, d)`, column up to the row, laid
//!    both ways: `e(a, b, t; c, d, s) + e(a, b, t; d, c, s)`, then times `sqrt(0.5)` where one of the pairs has
//!    `a = b`, times 0.5 where both have; on the diagonal then `+ PV`. `OA`, 147 rows of 148: the 21 pairs `a < b`,
//!    (0, 1) to (5, 6): `e(...) - e(... d, c ...)`, on the diagonal `+ PV` of the same `a, b, t`; the last column 0.
//! 5. `DG_0`, `DG_1`: FNV-1a 64 of the 38,416 and the 21,756 f64, low byte first. `EC`, `OC` unit matrices. Jacobi
//!    (196, 196, `LEAST`), then (147, 148, `LEAST`).
//! 6. `LV`: the even diagonal, then the odd one. Ten picks give the levels and `FI`'s rows, 0 first. From an even
//!    state's `v` at `7 u + t`: `a = b`: `v` at `(a, a, t)`; else `sqrt(0.5) v` at `(a, b, t)` and `(b, a, t)`. From
//!    an odd one's: `sqrt(0.5) v` at `(a, b, t)` and its negative at `(b, a, t)`.
//! 7. `XK` for `n <= m`, laid both ways: over the places 0 to 342 with `p = (FI_m FI_n) x`, `Σ p` and `Σ (p x)`; `x`
//!    is `ξ_a`, `ξ_b`, `τ_t` for coordinate 0, 1, 2.
//! 8. `LN` is laid, the lone water stands, and `LA` holds its own: 0, the steps `w_n - w_0`, the means `XK_k[0][0]`.
//!    Returns 1.
//!
//! **`v_answer(e0, ... e5) -> f64`** (B5): what a body's energy adds over the same body at rest where a water's
//! coordinate 0 stands at `-h`, `+h`, then 1, then 2. Code 2 where the lone water does not stand or a mark of kind
//! 2's 196 to 200 is missing; 3 where an argument is not finite.
//! 1. For coordinate `k`, `h` its curve's: `l∓ = EN(∓) - EN(196)`, places 197 and 198 for `k` 0 and 1, 199 and 200
//!    for 2; `d- = e(2k) - l-`, `d+ = e(2k+1) - l+`; `g = (d+ - d-)/(2 h)`, `c = (d+ + d-)/(h h)`.
//! 2. `CA`, 10 rows of 10, `n <= m`, laid both ways: from `w_m` on the diagonal and 0.0 off it, for `k` 0 to 2
//!    `+ ((g x) + ((0.5 c) x²))`, `x`, `x²` of `XK`. `CC` the unit matrix. Jacobi (10, 10, `LEAST`).
//! 3. Ten picks from the diagonal: the first gives `low` and the row `r`, the others the steps `level - low`.
//!    `mean_k = Σ_m Σ_n ((r_m r_n) XK_k[m][n])`, one running sum.
//! 4. Code 4 unless `|mean_k - XK_k[0][0]| <= 2 width_k` for each `k`; then `LA` stands as it was. Else `LA` takes
//!    `low - w_0`, the steps, the means. Returns `low - w_0`.
//!
//! **`v_water(kind, w) -> f64`**. Code 1 where the kind is not 3 to 7 or `w` is none of its waters; 2 where its rest
//! or one of its six places has no mark. `v_answer`'s steps on `EN(1 + 6 w + j) - EN(0)`, `j` 0 to 5, and its codes.
//! **`v_pair() -> f64`**: `v_water(3, 0) + v_water(3, 1)`.
//! **`v_third() -> f64`** (B6): from +0.0, for `w` 0 to 2, `+ ((A(4, w) - A(first)) - A(second))`; the pairs, kind
//! and water: `w = 0`: (5, 0), (6, 0); 1: (5, 1), (7, 0); 2: (6, 1), (7, 1). Both stop at the first refusal, counted
//! once.
//!
//! **`v_held(rest, arm-, arm+, angle-, angle+) -> f64`**: the mean over the lone water's lowest state of a quantity
//! read at rest and at its four moved places, the second arm by the mirror. Code 2 where it does not stand, 3 where a
//! number is not finite. `g`, `c` as in `v_answer` step 1 with `d∓ = v∓ - rest`; from `rest`, for `k` 0 to 2 (0 and 1
//! the arm's), `+ ((g XK_k[0][0]) + ((0.5 c) XK_{3+k}[0][0]))`.
//!
//! **`v_charge(q, held, rest) -> i32`**: the law's charge, the held dipole and the rigid one. Code 3 where one is not
//! finite or `rest = 0`. `ratio = held/rest`, the factor `(q q) ((ratio ratio) - 1)`. The charge stands, the function
//! does not.
//!
//! **`v_row(E, A) -> i32`** (B7): the page's pair, its energy less the two alone, its answer. Code 1 at 512 rows; 3
//! where `E`, `A`, a coordinate or the field is not finite. The field, from +0.0, `a` 0 to 2, `b` 0 to 2:
//! `+ ((z_a z_b)/r)`, `z` = -2, 1, 1, `r = sqrt(((dx dx) + (dy dy)) + (dz dz))`, `dx` site `a`'s less site `3 + b`'s.
//! The row is laid, the function does not stand. Returns the rows.
//!
//! **`v_form() -> f64`**. Code 2 where no charge stands or under 15 rows do. `n` the rows.
//! 1. A row's contacts by `fit5y::coordinates`; `w` by `fit5y::weight(E)`; `FY = w (A - (factor F))`.
//! 2. The grid: rates 0.4, 0.6, 0.8, 1.0, 1.3, and within each the ridge `1/t`, `t` from 1e8 down by tens (`t/10`),
//!    eight.
//! 3. At a rate, a row's columns `v` from +0.0, contacts 0 to 3 with `r < 8`: `x = exp_k(-(rate r))`,
//!    `H = [sw x, sw (x x)]`, `T = [1, c, p, w, c c, c p, p p]`; column `7 g + m` takes `+ (H_g T_m)`.
//! 4. The scales `1/sqrt((Σ_i (v v))/n)`, 1.0 where the sum is 0; `z = (v s) w`; `NM` and `GV` row by row; the factor
//!    with `ridge n` on the diagonal; the two triangles; the errors: all as in `fit5y.rs`, 14 for its 136. A pivot
//!    not over 0 is code 3.
//! 5. The mean square left out goes to the grid. Where it is `<` the least so far (+infinity first), the place wins:
//!    `FN`'s words 0 to 5, the numbers `X_j S_j`, `FB`. `FN` is cleared at the start. Where no place wins or a pivot
//!    fails it is cleared again, no function stands: code 3. Returns word 3.
//!
//! **`v_part() -> f64`**: the function and the charges' part at the page's pair. Code 2 where no function stands, 3
//! where a coordinate or the field is not finite. Columns as in step 3 at the winner's rate,
//! `f = Σ_j (number_j v_j)`; returns `f + (factor F)`.
//!
//! **`v_place(kind, i, c) -> f64`**: by how much coordinate `c` of the place's moved water stands off rest. Code 1; 2
//! where the kind is over 1 and a curve does not stand. The water of a place from kind 3 on is `(i - 1)/6`.
//!
//! **The readings** never refuse: past a list, or before what they read stands, they give 0. `v_page() -> i32` the
//! byte address of `PG`; `v_refusals`, `v_why`; `v_stands(k)` the i32 word at `8 + 4 k`, `k` 0 to 6; `v_step(k)`
//! `LA_k`, `k` 0 to 9; `v_mean(k)` `LA_{10+k}`; `v_width(k)`; `v_level(k, j)` curve `k`'s level `j`, or the lone
//! water's ten at `k = 2`; `v_const(k)` `FN_k`, `k` 0 to 63; `v_number(j)` `FN_{46+j}`; `v_left(i)` `FB_i`, a row's
//! left-out error times its weight, where the function stands. `v_width` and the levels read `CV` and `LN` as they
//! lie. `v_stage(k) -> i64`, FNV-1a 64 over f64 runs as they lie, low byte first: 0 `EN`, `MK` (624); 1, 2 the curves
//! (128 each); 3 `LN`, `XK` (624); 4 `GC`, `GS`, `G3`, `KD` (464); 5 `FI` (3,440); 6 `DG` (16); 7 `SH`, `LA` (32); 8
//! `FN` (64); 9 the rows, `24 n`, then `FB`, `n`, `n` the rows that stand. Any other `k` gives 0.
//!
//! The motion is `½ Σ p_i G_ij p_j` alone. The term of the place that a measure of lengths adds is not in it.

use crate::atom4::exp_k;
use crate::exact4::jacobi;
use crate::nucleus3::fnv_bytes;
use crate::water5::fit5y;
use crate::water5::poly5::CUT;
use holon_chem::elements::M_E_PER_U;
use holon_closure::sincos::sincos;

/// The masses (`NUCLEUS.md`): hydrogen's nucleons and oxygen's, in the electron's mass.
pub const MH: f64 = M_E_PER_U;
pub const MO: f64 = 16.0 * M_E_PER_U;
const PI: f64 = std::f64::consts::PI;
/// Where Jacobi's turns end, and the most hartree that a place stands over the least.
pub const LEAST: f64 = 1.0 / ((1u128 << 80) as f64);
pub const HIGH: f64 = 64.0;

/// The region: its first byte, the module's pages, and its f64.
pub const V4D_BASE: u32 = 0x5F28_0000;
pub const PAGES: u32 = 24_380;
pub const PG: usize = 64;
pub const SH: usize = 96;
pub const LA: usize = 112;
pub const FN: usize = 128;
pub const DG: usize = 192;
pub const EN: usize = 208;
pub const MK: usize = 512;
pub const CV: usize = 832;
pub const LN: usize = 1_088;
pub const XK: usize = 1_104;
pub const GC: usize = 1_712;
pub const GS: usize = 1_720;
pub const G3: usize = 1_776;
pub const KD: usize = 2_120;
pub const FI: usize = 2_176;
pub const CA: usize = 5_616;
pub const CC: usize = 5_872;
pub const CB: usize = 6_128;
pub const CU: usize = 6_240;
pub const LV: usize = 6_352;
pub const PV: usize = 6_704;
pub const EA: usize = 6_912;
pub const EC: usize = 45_328;
pub const OA: usize = 83_744;
pub const OC: usize = 105_500;
pub const RW: usize = 127_488;
pub const FY: usize = 139_776;
pub const FW: usize = 140_288;
pub const CO: usize = 140_800;
pub const FZ: usize = 151_040;
pub const FS: usize = 158_208;
pub const NM: usize = 158_224;
pub const GV: usize = 158_420;
pub const LF: usize = 158_434;
pub const FX: usize = 158_630;
pub const EV: usize = 158_656;
pub const FV: usize = 159_168;
pub const FB: usize = 159_680;
pub const UU: usize = 160_192;
pub const WORDS: usize = 160_208;

/// The places of a curve, the places and states a coordinate keeps, the states of the lone water.
pub const N: usize = 16;
pub const M: usize = 7;
pub const TEN: usize = 10;
/// The even and the odd states of the mirror, and the odd block's row.
pub const EVEN: usize = 196;
pub const ODD: usize = 147;
const WIDE: usize = 148;
/// The columns of the function, its rows, a row's f64, its grid.
pub const COLS: usize = 14;
pub const ROWS: usize = 512;
pub const ROW: usize = 24;
pub const RATES: [f64; 5] = [0.4, 0.6, 0.8, 1.0, 1.3];
pub const RIDGES: usize = 8;
/// How many places a kind has, and where its list starts.
pub const LISTS: [usize; 8] = [16, 16, 201, 13, 19, 13, 13, 13];
pub const STARTS: [usize; 8] = [0, 16, 32, 233, 246, 265, 278, 291];
const LONE: usize = STARTS[2];

/// The i32 words of the head.
#[derive(Clone, Copy, Debug, Default)]
pub struct Head {
    pub refusals: i32,
    pub why: i32,
    /// The shape, curve 0, curve 1, the lone water, the charge, the function, the rows.
    pub stands: [i32; 7],
}

/// The module: the head's words and the region's f64.
pub struct Arms {
    pub h: Head,
    pub m: Vec<f64>,
}

impl Default for Arms {
    fn default() -> Arms {
        Arms { h: Head::default(), m: vec![0.0; WORDS] }
    }
}

fn finite(x: f64) -> bool {
    x - x == 0.0
}

/// The pick: the first least of the levels, which becomes +infinity.
fn pick(lv: &mut [f64]) -> (usize, f64) {
    let (mut at, mut best) = (0, f64::INFINITY);
    for (i, &v) in lv.iter().enumerate() {
        if v < best {
            best = v;
            at = i;
        }
    }
    let got = lv[at];
    lv[at] = f64::INFINITY;
    (at, got)
}

/// Place `u` of two arms' places, `a <= b`.
pub fn both(u: usize) -> (usize, usize) {
    let (mut a, mut left) = (0, u);
    while left >= M - a {
        left -= M - a;
        a += 1;
    }
    (a, a + left)
}

/// Place `u` of two arms' places, `a < b`.
fn apart(u: usize) -> (usize, usize) {
    let (mut a, mut left) = (0, u);
    while left >= (M - 1) - a {
        left -= (M - 1) - a;
        a += 1;
    }
    (a, (a + 1) + left)
}

/// The field of the nine site pairs, the charges -2, 1, 1.
pub fn field(c: &[f64]) -> f64 {
    let z = [-2.0, 1.0, 1.0];
    let mut f = 0.0;
    for a in 0..3 {
        for b in 0..3 {
            let dx = c[3 * a] - c[9 + 3 * b];
            let dy = c[3 * a + 1] - c[(9 + 3 * b) + 1];
            let dz = c[3 * a + 2] - c[(9 + 3 * b) + 2];
            let r = (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt();
            f = f + ((z[a] * z[b]) / r);
        }
    }
    f
}

/// The fourteen columns of a pair's contacts at a rate.
pub fn columns(co: &[f64], rate: f64, v: &mut [f64]) {
    v[..COLS].fill(0.0);
    for k in 0..4 {
        let r = co[5 * k];
        if r < 8.0 {
            let (c, p, w, sw) = (co[(5 * k) + 1], co[(5 * k) + 2], co[(5 * k) + 3], co[(5 * k) + 4]);
            let x = exp_k(-(rate * r));
            let h = [sw * x, sw * (x * x)];
            let t = [1.0, c, p, w, c * c, c * p, p * p];
            for g in 0..2 {
                for m in 0..M {
                    v[(M * g) + m] = v[(M * g) + m] + (h[g] * t[m]);
                }
            }
        }
    }
}

impl Arms {
    pub fn new() -> Arms {
        Arms::default()
    }

    fn refuse(&mut self, why: i32) -> i32 {
        self.h.refusals += 1;
        self.h.why = why;
        0
    }

    /// Every place from `from` up to `to` of the marks stands.
    fn marked(&self, from: usize, to: usize) -> bool {
        self.m[MK + from..MK + to].iter().all(|&v| v != 0.0)
    }

    pub fn init(&mut self, x: f64, z: f64) -> i32 {
        self.init_of(x, z, MH)
    }

    /// `v_init` for a water whose two light nuclei weigh `mh` each, in the electron's mass
    /// (`briefs/HEAVY.md`, B1): `MH` is hydrogen's, and twice it deuterium's by the hadron's count.
    pub fn init_of(&mut self, x: f64, z: f64, mh: f64) -> i32 {
        if !(finite(x) && finite(z) && x > 0.0) {
            return self.refuse(3);
        }
        self.m[..CA].fill(0.0);
        self.h = Head::default();
        let rr0 = (x * x) + (z * z);
        let r = rr0.sqrt();
        let rr = r * r;
        let cos = ((z * z) - (x * x)) / rr;
        let sin = ((2.0 * x) * z) / rr;
        let s = &mut self.m[SH..SH + 16];
        s[0] = r;
        s[1] = cos;
        s[2] = sin;
        s[3] = (1.0 / mh) + (1.0 / MO);
        s[4] = (2.0 / ((mh * r) * r)) + ((2.0 * (1.0 - cos)) / ((MO * r) * r));
        self.h.stands[0] = 1;
        1
    }

    pub fn put(&mut self, kind: i32, i: i32, e: f64) -> i32 {
        if !(0..8).contains(&kind) || i < 0 || i as usize >= LISTS[kind as usize] {
            return self.refuse(1);
        }
        if !finite(e) {
            return self.refuse(3);
        }
        let (kind, i) = (kind as usize, i as usize);
        self.m[EN + STARTS[kind] + i] = e;
        self.m[MK + STARTS[kind] + i] = 1.0;
        if kind < 2 {
            self.h.stands[1 + kind] = 0;
            self.h.stands[3] = 0;
        } else if kind == 2 {
            if i < EVEN {
                self.h.stands[3] = 0;
            }
        } else if i == 0 {
            let from = MK + STARTS[kind];
            self.m[from + 1..from + LISTS[kind]].fill(0.0);
        }
        1
    }

    /// The energies of a list over their least, into `to`. False where one stands over [`HIGH`].
    fn over(&mut self, from: usize, n: usize, to: usize) -> Option<f64> {
        let mut least = self.m[EN + from];
        for i in 1..n {
            let e = self.m[EN + from + i];
            if e < least {
                least = e;
            }
        }
        let mut good = true;
        for i in 0..n {
            let v = self.m[EN + from + i] - least;
            self.m[to + i] = v;
            good &= v <= HIGH;
        }
        good.then_some(least)
    }

    /// Where a curve's places begin and how far apart they stand.
    pub fn steps(k: usize) -> (f64, f64) {
        let (lo, hi) = if k == 0 { (-0.62, 1.0) } else { (-0.85, 0.85) };
        (lo, (hi - lo) / 15.0)
    }

    /// The unit matrix in `CC`, then Jacobi's turns of `CA`.
    fn small(&mut self, n: usize, st: usize) {
        self.m[CC..CC + n * st].fill(0.0);
        for i in 0..n {
            self.m[CC + (i * st) + i] = 1.0;
        }
        let (a, c) = self.m[CA..CB].split_at_mut(CC - CA);
        jacobi(&mut a[..n * st], &mut c[..n * st], n, st, LEAST);
        for i in 0..n {
            self.m[LV + i] = self.m[CA + (i * st) + i];
        }
    }

    pub fn curve(&mut self, k: i32) -> i32 {
        if !(0..2).contains(&k) {
            return self.refuse(1);
        }
        let k = k as usize;
        if self.h.stands[0] == 0 || !self.marked(STARTS[k], STARTS[k] + N) {
            return self.refuse(2);
        }
        let Some(least) = self.over(STARTS[k], N, PV) else {
            return self.refuse(3);
        };
        let (lo, d) = Arms::steps(k);
        let x: [f64; N] = std::array::from_fn(|i| lo + ((i as f64) * d));
        let t = self.m[SH + 3 + k] / (d * d);
        for i in 0..N {
            for j in 0..N {
                self.m[CA + (N * i) + j] = if i == j {
                    ((t * (PI * PI)) / 6.0) + self.m[PV + i]
                } else {
                    let n = i as f64 - j as f64;
                    let v = t / (n * n);
                    if (i + j) % 2 == 1 { -v } else { v }
                };
            }
        }
        self.small(N, N);
        let mut out = [0.0f64; 128];
        for m in 0..M {
            let (at, level) = pick(&mut self.m[LV..LV + N]);
            out[m] = level;
            self.m.copy_within(CC + (N * at)..CC + (N * at) + N, CB + (N * m));
        }
        let (mut mean, mut square) = (0.0f64, 0.0f64);
        for i in 0..N {
            let u = self.m[CB + i];
            let q = (u * u) * x[i];
            mean = mean + q;
            square = square + (q * x[i]);
        }
        let width = (square - (mean * mean)).sqrt();
        if !(width > 0.0) {
            return self.refuse(3);
        }
        out[7] = least;
        out[8] = mean;
        out[9] = width;
        out[10] = 3.0f64.sqrt() * width;
        // the seven places
        self.m[CA..CA + 56].fill(0.0);
        for m in 0..M {
            for n in 0..=m {
                let mut s = 0.0f64;
                for i in 0..N {
                    s = s + ((self.m[CB + (N * m) + i] * self.m[CB + (N * n) + i]) * x[i]);
                }
                self.m[CA + (8 * m) + n] = s;
                self.m[CA + (8 * n) + m] = s;
            }
        }
        self.small(M, 8);
        for a in 0..M {
            let (at, xi) = pick(&mut self.m[LV..LV + M]);
            out[16 + a] = xi;
            for i in 0..N {
                let mut s = 0.0f64;
                for m in 0..M {
                    s = s + (self.m[CC + (8 * at) + m] * self.m[CB + (N * m) + i]);
                }
                self.m[CU + (N * a) + i] = s;
            }
        }
        // the slope between them
        for a in 0..M {
            for b in a + 1..M {
                let mut s = 0.0f64;
                for i in 0..N {
                    let mut t = 0.0f64;
                    for j in 0..N {
                        if j != i {
                            let sg = if (i + j) % 2 == 1 { -1.0 } else { 1.0 };
                            t = t + (self.m[CU + (N * b) + j] * (sg / (i as f64 - j as f64)));
                        }
                    }
                    s = s + (self.m[CU + (N * a) + i] * t);
                }
                let v = s / d;
                out[24 + (M * a) + b] = v;
                out[24 + (M * b) + a] = -v;
            }
        }
        self.m[CV + 128 * k..CV + 128 * (k + 1)].copy_from_slice(&out);
        self.h.stands[1 + k] = 1;
        self.h.stands[3] = 0;
        self.m[MK + LONE..MK + 304].fill(0.0);
        1
    }

    pub fn lone(&mut self) -> i32 {
        if self.h.stands[1] == 0 || self.h.stands[2] == 0 || !self.marked(LONE, LONE + EVEN) {
            return self.refuse(2);
        }
        let Some(least) = self.over(LONE, EVEN, PV) else {
            return self.refuse(3);
        };
        self.factors();
        self.levels(least);
        1
    }

    /// Step 2 of `v_lone`: `GC`, `GS`, `G3` and `KD`.
    pub fn factors(&mut self) {
        let [re, cose, sine, ga] = [0, 1, 2, 3].map(|k| self.m[SH + k]);
        let r: [f64; M] = std::array::from_fn(|a| re + self.m[CV + 16 + a]);
        for t in 0..M {
            let (s, c) = sincos(self.m[CV + 128 + 16 + t]);
            let sn = (sine * c) + (cose * s);
            let cs = (cose * c) - (sine * s);
            self.m[GC + t] = cs / MO;
            for a in 0..M {
                self.m[GS + (M * a) + t] = sn / (MO * r[a]);
                for b in 0..M {
                    self.m[G3 + (49 * a) + (7 * b) + t] = (ga * ((1.0 / (r[a] * r[a])) + (1.0 / (r[b] * r[b]))))
                        - ((2.0 * cs) / ((MO * r[a]) * r[b]));
                }
            }
        }
        for a in 0..M {
            for c in 0..M {
                let mut s = 0.0f64;
                for m in 0..M {
                    s = s + (self.m[CV + 24 + (M * m) + a] * self.m[CV + 24 + (M * m) + c]);
                }
                self.m[KD + (M * a) + c] = (ga * s) * 0.5;
            }
        }
    }

    /// Step 3 of `v_lone`: the motion between two places.
    pub fn element(&self, [a, b, t]: [usize; 3], [c, d, s]: [usize; 3]) -> f64 {
        let arm = |i: usize, j: usize| self.m[CV + 24 + (M * i) + j];
        let turn = |i: usize, j: usize| self.m[CV + 128 + 24 + (M * i) + j];
        let gs = |i: usize, j: usize| self.m[GS + (M * i) + j];
        let mut v = 0.0f64;
        if b == d && t == s {
            v = v + self.m[KD + (M * a) + c];
        }
        if a == c && t == s {
            v = v + self.m[KD + (M * b) + d];
        }
        if a == c && b == d {
            let mut q = 0.0f64;
            for m in 0..M {
                q = q + ((turn(m, t) * turn(m, s)) * self.m[G3 + (49 * a) + (7 * b) + m]);
            }
            v = v + (q * 0.5);
        }
        if t == s {
            v = v - ((arm(a, c) * arm(b, d)) * self.m[GC + t]);
        }
        if b == d {
            v = v + (((arm(a, c) * turn(t, s)) * (gs(b, t) + gs(b, s))) * 0.5);
        }
        if a == c {
            v = v + (((arm(b, d) * turn(t, s)) * (gs(a, t) + gs(a, s))) * 0.5);
        }
        v
    }

    /// Steps 4 to 8 of `v_lone`.
    pub fn levels(&mut self, least: f64) {
        let half = 0.5f64.sqrt();
        for i in 0..EVEN {
            let ((a, b), t) = (both(i / M), i % M);
            for j in 0..=i {
                let ((c, d), s) = (both(j / M), j % M);
                let mut v = self.element([a, b, t], [c, d, s]) + self.element([a, b, t], [d, c, s]);
                if a == b && c == d {
                    v = v * 0.5;
                } else if a == b || c == d {
                    v = v * half;
                }
                if i == j {
                    v = v + self.m[PV + i];
                }
                self.m[EA + (EVEN * i) + j] = v;
                self.m[EA + (EVEN * j) + i] = v;
            }
        }
        self.m[OA..OA + ODD * WIDE].fill(0.0);
        for i in 0..ODD {
            let ((a, b), t) = (apart(i / M), i % M);
            for j in 0..=i {
                let ((c, d), s) = (apart(j / M), j % M);
                let mut v = self.element([a, b, t], [c, d, s]) - self.element([a, b, t], [d, c, s]);
                if i == j {
                    // the same places of the even list: its row a begins after the a longer ones
                    let u = ((M * a) - ((a * (a + 1)) / 2)) + b;
                    v = v + self.m[PV + (M * u) + t];
                }
                self.m[OA + (WIDE * i) + j] = v;
                self.m[OA + (WIDE * j) + i] = v;
            }
        }
        self.m[DG] = f64::from_bits(self.digest(&[(EA, EVEN * EVEN)]));
        self.m[DG + 1] = f64::from_bits(self.digest(&[(OA, ODD * WIDE)]));
        self.m[EC..EC + EVEN * EVEN].fill(0.0);
        self.m[OC..OC + ODD * WIDE].fill(0.0);
        for i in 0..EVEN {
            self.m[EC + (EVEN * i) + i] = 1.0;
        }
        for i in 0..ODD {
            self.m[OC + (WIDE * i) + i] = 1.0;
        }
        let (a, c) = self.m[EA..OA].split_at_mut(EC - EA);
        jacobi(a, c, EVEN, EVEN, LEAST);
        let (a, c) = self.m[OA..OC + ODD * WIDE].split_at_mut(OC - OA);
        jacobi(a, c, ODD, WIDE, LEAST);
        for i in 0..EVEN {
            self.m[LV + i] = self.m[EA + (EVEN * i) + i];
        }
        for i in 0..ODD {
            self.m[LV + EVEN + i] = self.m[OA + (WIDE * i) + i];
        }
        // the ten lowest, over the 343 places
        self.m[FI..FI + TEN * 344].fill(0.0);
        for n in 0..TEN {
            let (at, level) = pick(&mut self.m[LV..LV + EVEN + ODD]);
            self.m[LN + n] = level;
            let to = FI + 344 * n;
            if at < EVEN {
                for i in 0..EVEN {
                    let ((a, b), t) = (both(i / M), i % M);
                    let v = self.m[EC + (EVEN * at) + i];
                    let v = if a == b { v } else { half * v };
                    self.m[to + (49 * a) + (7 * b) + t] = v;
                    self.m[to + (49 * b) + (7 * a) + t] = v;
                }
            } else {
                for i in 0..ODD {
                    let ((a, b), t) = (apart(i / M), i % M);
                    let v = half * self.m[OC + (WIDE * (at - EVEN)) + i];
                    self.m[to + (49 * a) + (7 * b) + t] = v;
                    self.m[to + (49 * b) + (7 * a) + t] = -v;
                }
            }
        }
        self.m[LN + 10] = least;
        for k in 0..3 {
            for m in 0..TEN {
                for n in 0..=m {
                    let (mut one, mut two) = (0.0f64, 0.0f64);
                    for g in 0..343 {
                        let x = self.m[match k {
                            0 => CV + 16 + g / 49,
                            1 => CV + 16 + (g / 7) % 7,
                            _ => CV + 128 + 16 + g % 7,
                        }];
                        let p = (self.m[FI + (344 * m) + g] * self.m[FI + (344 * n) + g]) * x;
                        one = one + p;
                        two = two + (p * x);
                    }
                    for (from, v) in [(XK + 100 * k, one), (XK + 100 * (3 + k), two)] {
                        self.m[from + (TEN * m) + n] = v;
                        self.m[from + (TEN * n) + m] = v;
                    }
                }
            }
        }
        self.h.stands[3] = 1;
        self.m[LA] = 0.0;
        for n in 1..TEN {
            self.m[LA + n] = self.m[LN + n] - self.m[LN];
        }
        for k in 0..3 {
            self.m[LA + 10 + k] = self.m[XK + 100 * k];
        }
    }

    /// The slope and the curve of three places, the outer ones less the one at rest, `h` apart.
    fn pull(minus: f64, plus: f64, h: f64) -> (f64, f64) {
        ((plus - minus) / (2.0 * h), (plus + minus) / (h * h))
    }

    /// `v_answer` as the module's own calls read it: `None` where it is refused.
    pub fn answer(&mut self, e: [f64; 6]) -> Option<f64> {
        if self.h.stands[3] == 0 || !self.marked(LONE + 196, LONE + 201) {
            self.refuse(2);
            return None;
        }
        if !e.iter().all(|&v| finite(v)) {
            self.refuse(3);
            return None;
        }
        let rest = EN + LONE + 196;
        let mut gc = [(0.0f64, 0.0f64); 3];
        for k in 0..3 {
            let at = if k < 2 { rest + 1 } else { rest + 3 };
            let minus = e[2 * k] - (self.m[at] - self.m[rest]);
            let plus = e[(2 * k) + 1] - (self.m[at + 1] - self.m[rest]);
            gc[k] = Arms::pull(minus, plus, self.m[CV + 128 * (k / 2) + 10]);
        }
        for m in 0..TEN {
            for n in 0..=m {
                let mut v = if m == n { self.m[LN + m] } else { 0.0 };
                for k in 0..3 {
                    let (x, x2) = (self.m[XK + 100 * k + (TEN * m) + n], self.m[XK + 100 * (3 + k) + (TEN * m) + n]);
                    v = v + ((gc[k].0 * x) + ((0.5 * gc[k].1) * x2));
                }
                self.m[CA + (TEN * m) + n] = v;
                self.m[CA + (TEN * n) + m] = v;
            }
        }
        self.small(TEN, TEN);
        let (at, low) = pick(&mut self.m[LV..LV + TEN]);
        let mut out = [0.0f64; 13];
        out[0] = low - self.m[LN];
        for v in out[1..TEN].iter_mut() {
            *v = pick(&mut self.m[LV..LV + TEN]).1 - low;
        }
        let mut good = true;
        for k in 0..3 {
            let mut s = 0.0f64;
            for m in 0..TEN {
                for n in 0..TEN {
                    let p = self.m[CC + (TEN * at) + m] * self.m[CC + (TEN * at) + n];
                    s = s + (p * self.m[XK + 100 * k + (TEN * m) + n]);
                }
            }
            out[10 + k] = s;
            good &= (s - self.m[XK + 100 * k]).abs() <= 2.0 * self.m[CV + 128 * (k / 2) + 9];
        }
        if !good {
            self.refuse(4);
            return None;
        }
        self.m[LA..LA + 13].copy_from_slice(&out);
        Some(out[0])
    }

    pub fn water(&mut self, kind: i32, w: i32) -> Option<f64> {
        if !(3..8).contains(&kind) || w < 0 || w >= if kind == 4 { 3 } else { 2 } {
            self.refuse(1);
            return None;
        }
        let from = STARTS[kind as usize];
        let at = (from + 1) + (6 * w as usize);
        if !self.marked(from, from + 1) || !self.marked(at, at + 6) {
            self.refuse(2);
            return None;
        }
        self.answer(std::array::from_fn(|j| self.m[EN + at + j] - self.m[EN + from]))
    }

    pub fn pair(&mut self) -> Option<f64> {
        Some(self.water(3, 0)? + self.water(3, 1)?)
    }

    pub fn third(&mut self) -> Option<f64> {
        let mut s = 0.0f64;
        for (w, [a, b]) in [[(5, 0), (6, 0)], [(5, 1), (7, 0)], [(6, 1), (7, 1)]].into_iter().enumerate() {
            let three = self.water(4, w as i32)?;
            let one = three - self.water(a.0, a.1)?;
            s = s + (one - self.water(b.0, b.1)?);
        }
        Some(s)
    }

    /// `v_held`: rest, the arm's two, the angle's two.
    pub fn held(&mut self, v: [f64; 5]) -> Option<f64> {
        if self.h.stands[3] == 0 {
            self.refuse(2);
            return None;
        }
        if !v.iter().all(|&v| finite(v)) {
            self.refuse(3);
            return None;
        }
        let mut s = v[0];
        for k in 0..3 {
            let c = k / 2;
            let (g, q) = Arms::pull(v[1 + 2 * c] - v[0], v[2 + 2 * c] - v[0], self.m[CV + 128 * c + 10]);
            s = s + ((g * self.m[XK + 100 * k]) + ((0.5 * q) * self.m[XK + 100 * (3 + k)]));
        }
        Some(s)
    }

    pub fn charge(&mut self, q: f64, held: f64, rest: f64) -> i32 {
        if !(finite(q) && finite(held) && finite(rest)) || rest == 0.0 {
            return self.refuse(3);
        }
        let ratio = held / rest;
        self.m[SH + 5] = q;
        self.m[SH + 6] = ratio;
        self.m[SH + 7] = (q * q) * ((ratio * ratio) - 1.0);
        self.h.stands[4] = 1;
        self.h.stands[5] = 0;
        1
    }

    pub fn row(&mut self, e: f64, a: f64) -> i32 {
        let n = self.h.stands[6] as usize;
        if n >= ROWS {
            return self.refuse(1);
        }
        let f = field(&self.m[PG..PG + 18]);
        if !(finite(e) && finite(a) && self.m[PG..PG + 18].iter().all(|&v| finite(v)) && finite(f)) {
            return self.refuse(3);
        }
        let at = RW + (ROW * n);
        self.m[at..at + ROW].fill(0.0);
        self.m.copy_within(PG..PG + 18, at);
        self.m[at + 18] = e;
        self.m[at + 19] = a;
        self.m[at + 20] = f;
        self.h.stands[6] += 1;
        self.h.stands[5] = 0;
        self.h.stands[6]
    }

    pub fn form(&mut self) -> Option<f64> {
        let n = self.h.stands[6] as usize;
        if self.h.stands[4] == 0 || n <= COLS {
            self.refuse(2);
            return None;
        }
        self.h.stands[5] = 0;
        self.m[FN..FN + 64].fill(0.0);
        let factor = self.m[SH + 7];
        for i in 0..n {
            let row: [f64; 20] = self.m[RW + (ROW * i)..][..20].try_into().unwrap();
            let w = fit5y::weight(row[18]);
            self.m[FW + i] = w;
            self.m[FY + i] = w * (row[19] - (factor * self.m[RW + (ROW * i) + 20]));
            self.m[CO + (20 * i)..][..20].copy_from_slice(&fit5y::coordinates(&row, CUT));
        }
        let mut best = f64::INFINITY;
        for (i, rate) in RATES.into_iter().enumerate() {
            for g in 0..n {
                let (low, z) = self.m.split_at_mut(FZ);
                columns(&low[CO + (20 * g)..][..20], rate, &mut z[COLS * g..][..COLS]);
            }
            self.normal(n);
            let mut tens = 1.0e8;
            for l in 0..RIDGES {
                let ridge = 1.0 / tens;
                if !self.solve(ridge * (n as f64)) {
                    self.m[FN..FN + 64].fill(0.0);
                    self.refuse(3);
                    return None;
                }
                let [left, at] = self.errors(n);
                self.m[FN + 6 + ((RIDGES * i) + l)] = left;
                if left < best {
                    best = left;
                    let win = [n as f64, rate, ridge, left.sqrt(), at.sqrt(), ((RIDGES * i) + l) as f64];
                    self.m[FN..FN + 6].copy_from_slice(&win);
                    for j in 0..COLS {
                        self.m[FN + 46 + j] = self.m[FX + j] * self.m[FS + j];
                    }
                    self.m.copy_within(FV..FV + n, FB);
                }
                tens = tens / 10.0;
            }
        }
        if !(best < f64::INFINITY) {
            self.m[FN..FN + 64].fill(0.0);
            self.refuse(3);
            return None;
        }
        self.h.stands[5] = 1;
        Some(self.m[FN + 3])
    }

    /// The scales, `z` in place, and the normal matrix with its right side.
    fn normal(&mut self, n: usize) {
        self.m[FS..FX].fill(0.0);
        for i in 0..n {
            for j in 0..COLS {
                let v = self.m[FZ + (COLS * i) + j];
                self.m[FS + j] = self.m[FS + j] + (v * v);
            }
        }
        for j in 0..COLS {
            let s = self.m[FS + j];
            self.m[FS + j] = if s == 0.0 { 1.0 } else { 1.0 / (s / (n as f64)).sqrt() };
        }
        for i in 0..n {
            for j in 0..COLS {
                self.m[FZ + (COLS * i) + j] = (self.m[FZ + (COLS * i) + j] * self.m[FS + j]) * self.m[FW + i];
            }
            for j in 0..COLS {
                let z = self.m[FZ + (COLS * i) + j];
                self.m[GV + j] = self.m[GV + j] + (z * self.m[FY + i]);
                for k in j..COLS {
                    let at = NM + (COLS * j) + k;
                    self.m[at] = self.m[at] + (z * self.m[FZ + (COLS * i) + k]);
                }
            }
        }
    }

    /// The factor with `add` on its diagonal, and the two triangles. False where a pivot is not over 0.
    fn solve(&mut self, add: f64) -> bool {
        let at = |i: usize, j: usize| LF + (COLS * j) + i;
        for j in 0..COLS {
            for i in j..COLS {
                self.m[at(i, j)] = self.m[NM + (COLS * j) + i];
            }
            self.m[at(j, j)] = self.m[at(j, j)] + add;
            for k in 0..j {
                let ljk = self.m[at(j, k)];
                for i in j..COLS {
                    self.m[at(i, j)] = self.m[at(i, j)] - (self.m[at(i, k)] * ljk);
                }
            }
            if !(self.m[at(j, j)] > 0.0) {
                return false;
            }
            let root = self.m[at(j, j)].sqrt();
            self.m[at(j, j)] = root;
            for i in j + 1..COLS {
                self.m[at(i, j)] = self.m[at(i, j)] / root;
            }
        }
        self.m.copy_within(GV..GV + COLS, FX);
        for k in 0..COLS {
            self.m[FX + k] = self.m[FX + k] / self.m[at(k, k)];
            let xk = self.m[FX + k];
            for i in k + 1..COLS {
                self.m[FX + i] = self.m[FX + i] - (self.m[at(i, k)] * xk);
            }
        }
        for i in (0..COLS).rev() {
            let mut t = self.m[FX + i];
            for k in i + 1..COLS {
                t = t - (self.m[at(k, i)] * self.m[FX + k]);
            }
            self.m[FX + i] = t / self.m[at(i, i)];
        }
        true
    }

    /// Each row's error and its error left out; the mean square of the second and of the first.
    fn errors(&mut self, n: usize) -> [f64; 2] {
        let (mut left, mut at) = (0.0f64, 0.0f64);
        for i in 0..n {
            let z = FZ + (COLS * i);
            let mut s = 0.0f64;
            for j in 0..COLS {
                s = s + (self.m[z + j] * self.m[FX + j]);
            }
            self.m.copy_within(z..z + COLS, UU);
            let mut h = 0.0f64;
            for k in 0..COLS {
                let t = self.m[UU + k] / self.m[LF + (COLS * k) + k];
                h = h + (t * t);
                for i in k + 1..COLS {
                    self.m[UU + i] = self.m[UU + i] - (self.m[LF + (COLS * k) + i] * t);
                }
            }
            let e = s - self.m[FY + i];
            let f = e / (1.0 - h);
            self.m[EV + i] = e;
            self.m[FV + i] = f;
            left = left + (f * f);
            at = at + (e * e);
        }
        [left / (n as f64), at / (n as f64)]
    }

    pub fn part(&mut self) -> Option<f64> {
        if self.h.stands[5] == 0 {
            self.refuse(2);
            return None;
        }
        let f = field(&self.m[PG..PG + 18]);
        if !(self.m[PG..PG + 18].iter().all(|&v| finite(v)) && finite(f)) {
            self.refuse(3);
            return None;
        }
        let mut row = [0.0f64; 20];
        row[..18].copy_from_slice(&self.m[PG..PG + 18]);
        let co = fit5y::coordinates(&row, CUT);
        let rate = self.m[FN + 1];
        columns(&co, rate, &mut self.m[UU..UU + COLS]);
        let mut s = 0.0f64;
        for j in 0..COLS {
            s = s + (self.m[FN + 46 + j] * self.m[UU + j]);
        }
        Some(s + (self.m[SH + 7] * f))
    }

    pub fn place(&mut self, kind: i32, i: i32, c: i32) -> Option<f64> {
        if !(0..8).contains(&kind) || i < 0 || i as usize >= LISTS[kind as usize] || !(0..3).contains(&c) {
            self.refuse(1);
            return None;
        }
        let (kind, i, c) = (kind as usize, i as usize, c as usize);
        if kind < 2 {
            let (lo, d) = Arms::steps(kind);
            return Some(if c == 2 * kind { lo + ((i as f64) * d) } else { 0.0 });
        }
        if self.h.stands[1] == 0 || self.h.stands[2] == 0 {
            self.refuse(2);
            return None;
        }
        let h = |c: usize| self.m[CV + 128 * (c / 2) + 10];
        let moved = |c0: usize, s: usize| if c != c0 { 0.0 } else if s == 0 { -h(c) } else { h(c) };
        Some(if kind == 2 {
            if i < EVEN {
                let (a, b) = both(i / M);
                match c {
                    0 => self.m[CV + 16 + a],
                    1 => self.m[CV + 16 + b],
                    _ => self.m[CV + 128 + 16 + (i % M)],
                }
            } else if i == EVEN {
                0.0
            } else {
                moved(2 * ((i - 197) / 2), (i - 197) % 2)
            }
        } else if i == 0 {
            0.0
        } else {
            moved(((i - 1) / 2) % 3, (i - 1) % 2)
        })
    }

    // the readings

    pub fn stands(&self, k: i32) -> i32 {
        if (0..7).contains(&k) { self.h.stands[k as usize] } else { 0 }
    }
    pub fn step(&self, k: i32) -> f64 {
        if (0..10).contains(&k) { self.m[LA + k as usize] } else { 0.0 }
    }
    pub fn mean(&self, k: i32) -> f64 {
        if (0..3).contains(&k) { self.m[LA + 10 + k as usize] } else { 0.0 }
    }
    pub fn width(&self, k: i32) -> f64 {
        if (0..2).contains(&k) { self.m[CV + 128 * k as usize + 9] } else { 0.0 }
    }
    pub fn level(&self, k: i32, j: i32) -> f64 {
        match (k, j) {
            (0..=1, 0..=6) => self.m[CV + 128 * k as usize + j as usize],
            (2, 0..=9) => self.m[LN + j as usize],
            _ => 0.0,
        }
    }
    pub fn constant(&self, k: i32) -> f64 {
        if (0..64).contains(&k) { self.m[FN + k as usize] } else { 0.0 }
    }
    pub fn number(&self, j: i32) -> f64 {
        if (0..14).contains(&j) { self.m[FN + 46 + j as usize] } else { 0.0 }
    }
    pub fn left(&self, i: i32) -> f64 {
        if self.h.stands[5] == 1 && (0..self.h.stands[6]).contains(&i) { self.m[FB + i as usize] } else { 0.0 }
    }

    fn digest(&self, runs: &[(usize, usize)]) -> u64 {
        let mut b = Vec::new();
        for &(from, n) in runs {
            for v in &self.m[from..from + n] {
                b.extend_from_slice(&v.to_le_bytes());
            }
        }
        fnv_bytes(&b)
    }

    pub fn stage(&self, k: i32) -> u64 {
        let n = self.h.stands[6] as usize;
        match k {
            0 => self.digest(&[(EN, 624)]),
            1 => self.digest(&[(CV, 128)]),
            2 => self.digest(&[(CV + 128, 128)]),
            3 => self.digest(&[(LN, 624)]),
            4 => self.digest(&[(GC, 464)]),
            5 => self.digest(&[(FI, 3_440)]),
            6 => self.digest(&[(DG, 16)]),
            7 => self.digest(&[(SH, 32)]),
            8 => self.digest(&[(FN, 64)]),
            9 => self.digest(&[(RW, ROW * n), (FB, n)]),
            _ => 0,
        }
    }
}

// ------------------------------------------------------------------ the scripts of `pins4d.json`

/// An argument of a call.
#[derive(Clone, Copy, Debug)]
pub enum Arg {
    I(i32),
    F(f64),
}
use Arg::{F, I};

/// A call by its name in the module, or by a name of the gate's own, which begins with `@`.
pub type Call = (&'static str, Vec<Arg>);

/// Makes a call. What it returns, in the call's own form.
pub fn run(k: &mut Arms, (name, args): &Call) -> Arg {
    let i = |n: usize| match args[n] {
        I(v) => v,
        F(_) => panic!("{name}: argument {n} is a whole number"),
    };
    let f = |n: usize| match args[n] {
        F(v) => v,
        I(_) => panic!("{name}: argument {n} is an f64"),
    };
    let real = |v: Option<f64>| F(v.unwrap_or(0.0));
    match *name {
        "v_init" => I(k.init(f(0), f(1))),
        "v_put" => I(k.put(i(0), i(1), f(2))),
        "v_curve" => I(k.curve(i(0))),
        "v_lone" => I(k.lone()),
        "v_answer" => real(k.answer(std::array::from_fn(f))),
        "v_water" => real(k.water(i(0), i(1))),
        "v_pair" => real(k.pair()),
        "v_third" => real(k.third()),
        "v_held" => real(k.held(std::array::from_fn(f))),
        "v_charge" => I(k.charge(f(0), f(1), f(2))),
        "v_row" => I(k.row(f(0), f(1))),
        "v_form" => real(k.form()),
        "v_part" => real(k.part()),
        "v_place" => real(k.place(i(0), i(1), i(2))),
        "@page" => {
            (0..18).for_each(|c| k.m[PG + c] = f(c));
            I(0)
        }
        "@list" => I((2..args.len()).map(|n| k.put(i(0), i(1) + n as i32 - 2, f(n))).sum()),
        "@row" => {
            (0..18).for_each(|c| k.m[PG + c] = f(c));
            I(k.row(f(18), f(19)))
        }
        _ => panic!("{name} is no call"),
    }
}

/// An f64 or a digest as the pins hold it.
pub fn hex(bits: u64) -> String {
    format!("\"0x{bits:016x}\"")
}

fn said(a: Arg) -> String {
    match a {
        I(v) => v.to_string(),
        F(v) => hex(v.to_bits()),
    }
}

/// The record after a call, 42 fields (`PINS4D_SHAPE.md`).
pub fn record(k: &Arms, back: Arg) -> String {
    let mut r = vec![said(back), k.h.refusals.to_string(), k.h.why.to_string()];
    r.extend((0..7).map(|q| k.stands(q).to_string()));
    r.extend((0..2).map(|q| said(F(k.width(q)))));
    r.push(said(F(k.level(2, 0))));
    r.extend((0..10).map(|q| said(F(k.step(q)))));
    r.extend((0..3).map(|q| said(F(k.mean(q)))));
    r.extend((0..6).map(|q| said(F(k.constant(q)))));
    r.extend((0..10).map(|q| hex(k.stage(q))));
    format!("[{}]", r.join(","))
}

/// The energies that the scripts lay, one water's: a function of what its two arms and its angle stand off rest.
pub type Water<'a> = &'a mut dyn FnMut(f64, f64, f64) -> f64;

/// Two Morse curves, a spring that softens, and what joins them, in hartree.
pub fn model(a: f64, b: f64, t: f64) -> f64 {
    let morse = |x: f64| {
        let e = 1.0 - exp_k(-(1.2 * x));
        0.19 * (e * e)
    };
    let bend = ((0.079 * t) * t) * (1.0 - (0.1 * t));
    ((morse(a) + morse(b)) + bend) + (((0.02 * (a + b)) * t) - ((0.006 * a) * b)) - 75.0
}

/// One water in STO-3G by `exact4.rs`, its arms at the engine's pin and its places laid as the shape file says.
pub fn solved() -> impl FnMut(f64, f64, f64) -> f64 {
    use crate::exact4::{Exact4, PIN_X, PIN_Z};
    let mut k = Exact4::new();
    move |a, b, t| {
        let r = ((PIN_X * PIN_X) + (PIN_Z * PIN_Z)).sqrt();
        let (s, c) = sincos(0.5 * t);
        let (s0, c0) = (PIN_X / r, PIN_Z / r);
        let (sn, cs) = ((s0 * c) + (c0 * s), (c0 * c) - (s0 * s));
        k.init();
        assert!(k.atom(8, 16, 0.0, 0.0, 0.0) >= 0);
        assert!(k.atom(1, 1, (r + a) * sn, 0.0, (r + a) * cs) >= 0);
        assert!(k.atom(1, 1, -((r + b) * sn), 0.0, (r + b) * cs) >= 0);
        assert_eq!(k.solve(), 1);
        k.head.energy
    }
}

/// A script as it is written. Its calls are made on a referee as they are laid, so that a call reads a place of it.
struct Script {
    k: Arms,
    calls: Vec<Call>,
}

impl Script {
    fn new(x: f64, z: f64) -> Script {
        let mut s = Script { k: Arms::new(), calls: Vec::new() };
        s.call("v_init", vec![F(x), F(z)]);
        s
    }

    fn call(&mut self, name: &'static str, args: Vec<Arg>) {
        let c = (name, args);
        run(&mut self.k, &c);
        self.calls.push(c);
    }

    fn at(&mut self, kind: i32, i: usize) -> [f64; 3] {
        [0, 1, 2].map(|c| self.k.place(kind, i as i32, c).expect("a place"))
    }

    /// A list of a kind's places from `from` to `to`.
    fn list(&mut self, kind: i32, from: usize, to: usize, e: Water) {
        let mut args = vec![I(kind), I(from as i32)];
        for i in from..to {
            let [a, b, t] = self.at(kind, i);
            args.push(F(e(a, b, t)));
        }
        self.call("@list", args);
    }

    /// The two curves, the lone water and its five places.
    fn lone(&mut self, e: Water) {
        for k in 0..2 {
            self.list(k, 0, N, e);
            self.call("v_curve", vec![I(k)]);
        }
        self.list(2, 0, 201, e);
        self.call("v_lone", vec![]);
    }

    /// A body: its energy at rest, and each water's places by the lone water's energy, a slope and a curve a
    /// coordinate.
    fn body(&mut self, kind: i32, rest: f64, pull: &[[(f64, f64); 3]], e: Water) {
        let zero = e(0.0, 0.0, 0.0);
        let mut args = vec![I(kind), I(0), F(rest)];
        for i in 1..LISTS[kind as usize] {
            let p = self.at(kind, i);
            let mut v = e(p[0], p[1], p[2]) - zero;
            for (x, (g, c)) in p.into_iter().zip(pull[(i - 1) / 6]) {
                v = v + ((g * x) + (((0.5 * c) * x) * x));
            }
            args.push(F(rest + v));
        }
        self.call("@list", args);
    }

    fn answers(&mut self, e: Water) {
        let mut six = |s: &mut Script, pull: [(f64, f64); 3]| {
            let zero = e(0.0, 0.0, 0.0);
            let args = (0..6).map(|j| {
                let p = s.at(3, 1 + j);
                let mut v = e(p[0], p[1], p[2]) - zero;
                for (x, (g, c)) in p.into_iter().zip(pull) {
                    v = v + ((g * x) + (((0.5 * c) * x) * x));
                }
                F(v)
            });
            let args = args.collect();
            s.call("v_answer", args);
        };
        // nothing, a given arm, the other arm, the angle, all three
        six(self, [(0.0, 0.0); 3]);
        six(self, [(-0.01, -0.02), (0.0, 0.0), (0.0, 0.0)]);
        six(self, [(0.0, 0.0), (-0.01, -0.02), (0.0, 0.0)]);
        six(self, [(0.0, 0.0), (0.0, 0.0), (0.004, 0.01)]);
        six(self, [(-0.012, -0.03), (0.003, 0.004), (-0.003, 0.012)]);
    }
}

const BENT: (f64, f64) = (1.4386, 1.1253);

/// The pairs of `s4d_runs/places4d.json`: 18 coordinates and `E - E_A - E_B`.
pub fn places() -> Vec<([f64; 18], f64)> {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/s4d_runs/places4d.json");
    let text = std::fs::read_to_string(path).expect("read places4d.json");
    let pairs = &text[text.find("\"pairs\"").unwrap()..text.find("\"thirds\"").unwrap()];
    let list = |from: &str, key: &str| -> Vec<String> {
        let at = from.find(key).unwrap();
        let open = at + from[at..].find('[').unwrap();
        let shut = open + from[open..].find(']').unwrap();
        from[open + 1..shut].split(',').map(|v| v.trim().trim_matches('"').to_string()).collect()
    };
    pairs
        .split("\"src\"")
        .skip(1)
        .map(|p| {
            let c: Vec<f64> = list(p, "\"c\"").iter().map(|v| v.parse().unwrap()).collect();
            let e: Vec<f64> = list(p, "\"e\"")
                .iter()
                .map(|v| f64::from_bits(u64::from_str_radix(v.trim_start_matches("0x"), 16).unwrap()))
                .collect();
            (c.try_into().unwrap(), (e[2] - e[0]) - e[1])
        })
        .collect()
}

/// An answer that the scripts give a pair of the places: a tenth of a millihartree and what its field pulls.
fn given(c: &[f64; 18], e: f64) -> f64 {
    let d = [0, 1, 2].map(|k| c[k] - c[9 + k]);
    let r = (((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2])).sqrt();
    (0.02 * e) - ((2.0e-4 * exp_k(-(0.8 * (r - 5.0)))) * (1.0 + (0.3 * field(c))))
}

/// The scripts of `pins4d.json`.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let mut out = Vec::new();
    // the known levels: Morse's curve and a spring, then two springs
    let mut s = Script::new(BENT.0, BENT.1);
    s.list(0, 0, N, &mut |a, _, _| model(a, 0.0, 0.0) + 0.0);
    s.call("v_curve", vec![I(0)]);
    s.list(1, 0, N, &mut |_, _, t| (0.08 * t) * t);
    s.call("v_curve", vec![I(1)]);
    s.list(0, 0, N, &mut |a, _, _| (0.3 * a) * a);
    s.call("v_curve", vec![I(0)]);
    out.push(("known", s.calls));

    // the lone water on the model, what it answers, a pair, a third, a held quantity
    let mut e = model;
    let mut s = Script::new(BENT.0, BENT.1);
    s.lone(&mut e);
    s.answers(&mut e);
    let some = [(0, 3, 0), (1, 5, 2), (2, 9, 1), (2, 196, 2), (2, 198, 0), (2, 199, 2), (3, 4, 1), (4, 17, 2)];
    for (kind, i, c) in some {
        s.call("v_place", vec![I(kind), I(i), I(c)]);
    }
    let two = [
        [(-0.011, -0.025), (0.001, 0.002), (0.002, 0.004)],
        [(0.0005, -0.003), (0.0007, -0.002), (-0.003, 0.02)],
    ];
    s.body(3, -150.01, &two, &mut e);
    s.call("v_water", vec![I(3), I(1)]);
    s.call("v_pair", vec![]);
    let sum = |a: [(f64, f64); 3], b: [(f64, f64); 3], by: f64| -> [(f64, f64); 3] {
        std::array::from_fn(|c| ((a[c].0 + b[c].0) * by, (a[c].1 + b[c].1) * by))
    };
    let (g, t) = (two[0], two[1]);
    s.body(4, -225.03, &[sum(g, g, 0.55), sum(t, g, 1.1), sum(t, t, 0.9)], &mut e);
    s.body(5, -150.01, &[g, t], &mut e);
    s.body(6, -150.012, &[g, t], &mut e);
    s.body(7, -150.008, &[g, t], &mut e);
    s.call("v_third", vec![]);
    s.call("v_held", [0.73, 0.725, 0.74, 0.8, 0.65].map(F).to_vec());
    out.push(("lone", s.calls));

    // the same on one water's exact energies in STO-3G
    let mut e = solved();
    let mut s = Script::new(crate::exact4::PIN_X, crate::exact4::PIN_Z);
    s.lone(&mut e);
    s.answers(&mut e);
    s.body(3, -149.95, &two, &mut e);
    s.call("v_pair", vec![]);
    out.push(("water", s.calls));

    // the function on the 120 places, then its part at some of them and at a far pair
    let mut s = Script::new(BENT.0, BENT.1);
    s.call("v_charge", vec![F(0.33), F(0.7402), F(0.739)]);
    let list = places();
    for (n, (c, e)) in list.iter().enumerate() {
        let mut args: Vec<Arg> = c.iter().map(|&v| F(v)).collect();
        args.push(F(*e));
        args.push(F(given(c, *e)));
        s.call("@row", args);
        if n == 42 {
            s.call("v_form", vec![]);
        }
    }
    s.call("v_form", vec![]);
    for n in [0, 37, 80, 119] {
        s.call("@page", list[n].0.iter().map(|&v| F(v)).collect());
        s.call("v_part", vec![]);
    }
    let mut far = list[0].0;
    (0..3).for_each(|a| far[9 + 3 * a] += 30.0);
    s.call("@page", far.iter().map(|&v| F(v)).collect());
    s.call("v_part", vec![]);
    out.push(("form", s.calls));

    out.push(("refuse", refusals()));
    out
}

/// Every code of every call.
fn refusals() -> Vec<Call> {
    let (none, endless) = (f64::from_bits(0x7ff8_0000_0000_0000), f64::INFINITY);
    let mut e = model;
    let mut s = Script { k: Arms::new(), calls: Vec::new() };
    let zeros = |n: usize| vec![F(0.0); n];
    s.call("v_curve", vec![I(0)]);
    s.call("v_init", vec![F(none), F(1.0)]);
    s.call("v_init", vec![F(-1.0), F(1.0)]);
    s.call("v_init", vec![F(BENT.0), F(endless)]);
    s.call("v_init", vec![F(BENT.0), F(BENT.1)]);
    for (kind, i) in [(-1, 0), (8, 0), (0, 16), (1, -1), (2, 201), (3, 13), (4, 19), (7, 13)] {
        s.call("v_put", vec![I(kind), I(i), F(0.0)]);
    }
    s.call("v_put", vec![I(0), I(0), F(none)]);
    s.call("v_put", vec![I(0), I(0), F(endless)]);
    s.call("v_curve", vec![I(2)]);
    s.call("v_curve", vec![I(0)]);
    s.list(0, 0, 15, &mut e);
    s.call("v_curve", vec![I(0)]);
    s.call("v_put", vec![I(0), I(15), F(-10.0)]);
    s.call("v_curve", vec![I(0)]);
    s.call("v_place", vec![I(2), I(0), I(0)]);
    s.call("v_place", vec![I(0), I(0), I(3)]);
    s.call("v_place", vec![I(3), I(13), I(0)]);
    s.call("v_lone", vec![]);
    s.call("v_answer", zeros(6));
    s.call("v_held", zeros(5));
    s.lone(&mut e);
    s.call("v_answer", [none, 0.0, 0.0, 0.0, 0.0, 0.0].map(F).to_vec());
    // an angle pulled past two widths, and what a refused call leaves
    s.call("v_answer", [0.018, 0.01, 0.018, 0.01, 0.4, -0.4].map(F).to_vec());
    s.call("v_held", [0.0, 0.0, endless, 0.0, 0.0].map(F).to_vec());
    for (kind, w) in [(2, 0), (8, 0), (3, 2), (4, 3), (3, -1), (3, 0)] {
        s.call("v_water", vec![I(kind), I(w)]);
    }
    s.call("v_pair", vec![]);
    s.call("v_third", vec![]);
    s.body(3, -150.0, &[[(0.0, 0.0); 3]; 2], &mut e);
    s.call("v_pair", vec![]);
    // a new rest takes the other places away; a new place of a curve takes the lone water
    s.call("v_put", vec![I(3), I(0), F(-150.0)]);
    s.call("v_pair", vec![]);
    s.call("v_put", vec![I(2), I(0), F(100.0)]);
    s.call("v_lone", vec![]);
    s.call("v_put", vec![I(1), I(3), F(-74.9)]);
    s.call("v_lone", vec![]);
    // the function
    s.call("v_form", vec![]);
    s.call("v_part", vec![]);
    s.call("v_charge", vec![F(none), F(1.0), F(1.0)]);
    s.call("v_charge", vec![F(0.3), F(1.0), F(0.0)]);
    s.call("v_row", vec![F(0.0), F(0.0)]);
    let list = places();
    let row = |c: &[f64; 18], e: f64, a: f64| -> Vec<Arg> { c.iter().copied().chain([e, a]).map(F).collect() };
    s.call("@row", row(&list[0].0, none, 0.0));
    s.call("@row", row(&list[0].0, 0.0, endless));
    for (c, e) in &list[..15] {
        s.call("@row", row(c, *e, given(c, *e)));
    }
    s.call("v_form", vec![]);
    s.call("v_charge", vec![F(0.33), F(0.741), F(0.739)]);
    s.call("v_form", vec![]);
    s.call("v_part", vec![]);
    let mut c = list[0].0;
    c[4] = none;
    s.call("@page", c.iter().map(|&v| F(v)).collect());
    s.call("v_part", vec![]);
    s.call("v_row", vec![F(0.0), F(0.0)]);
    // an answer past every number's square: no place of the grid wins
    s.call("@row", row(&list[15].0, 0.0, 1.0e200));
    s.call("v_form", vec![]);
    s.calls
}

/// The whole file.
pub fn pins_json() -> String {
    let (mut calls, mut records) = (Vec::new(), Vec::new());
    for (name, list) in scripts() {
        let mut k = Arms::new();
        let (mut said_calls, mut rows) = (Vec::new(), Vec::new());
        for c in &list {
            let args: String = c.1.iter().map(|&a| format!(",{}", said(a))).collect();
            said_calls.push(format!("[\"{}\"{args}]", c.0));
            let back = run(&mut k, c);
            rows.push(record(&k, back));
        }
        calls.push(format!("\"{name}\":[\n{}\n]", said_calls.join(",\n")));
        records.push(format!("\"{name}\":[\n{}\n]", rows.join(",\n")));
    }
    format!("{{\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}}}\n", calls.join(",\n"), records.join(",\n"))
}
