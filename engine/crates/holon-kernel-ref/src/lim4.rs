//! The referee of the space's own limit (`engine/kernel/briefs/LIMIT.md`, Brief 22, B2 to B6): water solved by the
//! mean field and by second order in three spaces, the widest with f functions, on the repulsion's columns. The
//! kernel's text, `src_s4l/97b_wide4.wat` and `97l_squares4.wat`, is these operations in this order.
//!
//! It is `wide4.rs`, tier S4b, with three changes. The spaces are three and a shell has up to seven functions. The
//! repulsion is a sum of squares, formed once a set of functions; S4b's square of all pairs of functions and its turn
//! to the orbitals are gone. Second order takes the place of the amplitudes. The rest, the shells, the rows, the
//! one-electron numbers, the steps of the mean field and the calls, is S4b's operation by operation, and the head of
//! `wide4.rs` tells it.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt, neg, abs and comparisons, each formula grouped by its
//! parentheses, nothing fused; exponentials by `atom4::exp_k`. `V2` is a vector of two lanes. `dot` runs in two lanes
//! from +0: the even places, the odd places, then the two added. `product` is `a^T b` in tiles of 4 by 4: a number is
//! one sum from +0 over the summed letter in rising order, so no tile's or block's size moves a bit. The larger of
//! two is `if a > b { a } else { b }`, and `over(x)` is `x` where it is over 0 and else 0.
//!
//! **The letters and the sizes.** `n` functions; `st` is `n` rounded up to even and `n4` to a multiple of four. A
//! padded triangle holds a pair `i >= j` at `row(i) + j`, every row rounded up to even, `w = row(n)` in all. `nf`
//! orbitals are frozen, one an oxygen past STO-3G, `o` filled, `v` empty; `o4` and `v4` are multiples of four. `nk`
//! columns, `nk4` a multiple of four. By panels, a matrix stands in blocks of four columns, `n4` rows each, four
//! numbers a row: `panel(r, c, n4)`.
//!
//! **The regions**, each a run of f64 from its first number. After a name stand its length in numbers, then its bytes
//! at the limits, `n = 184`, `w = 17,112`, `o = 12`, `v = 179`, `nk = 1,536`.
//!
//! - `boys`, `19 KNOTS + 154`: 118,120.
//! - `rows`, at the most `ROOM`: 3,360,000.
//! - `one`, `9 w`: 1,232,064. `core`, `fock`, `dp` and `rest`, `w` each: 136,896. `kin`, `w` a side: 410,688. `push`,
//!   `6 w`: 821,376. `ring`, `8 w`: 1,095,168.
//! - `vec`, the columns, `nk` rows of `w`: 210,272,256. The columns in hand are formed in it, after those that stand.
//! - `f`, 49 rows of `COLUMNS`: 602,112.
//! - `orb` and `a`, `n st` each: 270,848. `eps`, `st`.
//! - `low`, `d`, `cross`, `pc`, `pm`, `ph` and `pq`, `n4 n4` each: 270,848. `miss`, `8 n4 n4`: 2,166,784.
//! - `root`, `n4 RANK`, and `x`, as long: 47,104. `z`, `TURN RANK n4`: 1,130,496.
//! - `b`, `o` squares of `nk4` rows and `v4` columns by panels: 26,542,080.
//! - Whole numbers: `sh`, `3 SHELLS`; `bl`, `3 BLOCKS`; `pr`, `2 BLOCKS`; `map`, `98 BLOCKS`, two lanes a function.
//! - `meet` holds 455 vectors of `R`, 4,116 of `x` and 2,401 of `acc`; `lay_pair` 720, 288, 392 and 4,116 numbers;
//!   `lay_squares` two squares of 49 numbers a side.
//!
//! **The regions of S4h**, the same runs in bytes at its limits, `n = 344`, `w = 59,512`, `o = 12`, `v = 339`, `nk =
//! 2,560`, 96 shells, 2,338 blocks.
//!
//! - `boys`, `23 KNOTS + 253` numbers: 143,520. `rows`, at the most its `room`: 16,000,000.
//! - `one`: 4,284,864. `core`, `fock`, `dp` and `rest`: 476,096 each. `kin`, two sides: 952,192. `ring`: 3,808,768.
//!   `push`: none, for no call of two sides solves the parts of a three in its own functions.
//! - `vec`: 1,218,805,760. `f`, 81 rows of 2,560: 1,658,880. `b`: 83,558,400.
//! - `orb`, `a`, `low`, `d`, `cross`, `pc`, `pm`, `ph` and `pq`: 946,688 each. `miss`: 7,573,504. `eps`: 2,752.
//! - `root` and `x`: 88,064 each. `z`: 2,113,536.
//! - Whole numbers: `sh`, `bl` and `pr` as above; `map`, `162` a block.
//! - `meet` holds 969 vectors of `R`, 13,365 of `x` and 6,561 of `acc`; `lay_pair` 1,260, 420, 648 and 13,365
//!   numbers; `lay_squares` two squares of 81 numbers a side.
//!
//! **The integrals** are S4b's to order 12. An f shell's norm is `(4a)(2 sqrt a)` where a d shell's is `4a`. A pair
//! of shells has up to 49 functions, on 84 Hermite places where both are f. `add` and `rec` have 16 bits a number.
//! The Boys table goes from `F_18` down, `F_18` by its series `1/37 + ...`. The places of order 1, 3 and 5, places 1
//! to 3, 10 to 19 and 35 to 55, turn their sign in `meet`. `meet` leaves out the last sum of a first pair's function
//! that the call does not want.
//!
//! **The integrals of S4h** are these to order 16, with a g shell. Its norm is `(4a)(4a)`. It has nine functions of
//! up to six terms. A pair of shells has up to 81 functions on 165 places, and `add` has rows of 165. The Boys
//! table goes from `F_22` down, `F_22` by `1/45 + ...`, each term the last by `2T / 47`, `2T / 49` and on. The
//! places of order 7, 84 to 119, turn their sign as well. The six kinds of a g shell stand before S4l's fifteen. A
//! kind's keys in `lay_rows` are 82, for two shells of nine Gaussians have 81 pairs; S4l's text has 65, and no pair
//! of its spaces has over 64.
//!
//! **The motion**, `lay_axis`. `x^j` on the second shell gives `((2b (2j + 1)) / 2) E_j - ((4bb) / 2) E_(j+2) - s
//! E_(j-2)`, where `s` is `j (j - 1) / 2`: 1 at 2, 3 at 3, 6 at 4. Within `S4H` it is that. The tiers whose highest
//! order is 12 take 1 at 3 as well, as `97b_wide4.wat` does in their folders. That moves the motion between the f
//! shells of two nuclei and nothing else. On one nucleus what is left out has the angle of a p function and meets
//! no f.
//!
//! **The columns**, `lay_squares`. `rest[m]` is what is left of the pair of functions at the place `m` with itself,
//! and `L[k]` the column `k`, a row of `vec`.
//!
//! 1. Every pair of shells, by block and then lane, meets its own block; `rest[m]` is its number `(f, f)`. A pair of
//!    a shell with itself has two functions at one place, `(ij)` and `(ji)`: the first of them stands.
//! 2. `best` is the largest `rest`, read by block, by lane, by function, the first where two are equal. The work ends
//!    where it is not over `BAR`, `2^-17` hartree. `low` is the larger of `BAR` and `best * 0.01`.
//! 3. The members are the functions of that pair of shells whose `rest` is over `low`, in rising order, a place once.
//!    `looked` counts them. `f(c, k) = L[k][m_c]` is copied out for each member `c`.
//! 4. The pair meets its own block again. `g(c, e)` is its number `(c, e)`, for every `c` and `e`, less `f(c, k) f(e,
//!    k)` for each `k`, rising, one after another. `h(c)` is `rest[m_c]`.
//! 5. The picks: the largest `h` of the members not picked, the first where two are equal, while it is over `low`. A
//!    pick `b` has `s = 1 / sqrt(h(b))`. For each member not picked `v(c) = g(b, c) s` and `h(c) = over(h(c) - v(c)
//!    v(c))`, and then `g(c, e)` loses `v(c) v(e)` for each two of them. So a pair of shells knows its columns before
//!    it forms one, and none is formed that is not kept.
//! 6. Past `COLUMNS` columns with the picks the code is 14, before any of them is formed.
//! 7. The pair meets every block, rising, and the picks' columns take their numbers, functions rising, the first lane
//!    before the second. Where a place is written twice the last number stands. A padding place holds 0.
//! 8. Each new column loses `f(c, k) L[k]` for each `k` that stood, rising, one after another. The kernel does it by
//!    chunks of the triangle and by four columns, which moves no bit.
//! 9. In the order of the picks: `s = 1 / sqrt(rest[m])` with `m` the pick's place; the column is multiplied by `s`;
//!    every `rest[i]` becomes `over(rest[i] - L[i] L[i])`; `rest[m]` becomes 0; each later pick's column loses its
//!    number at that pick's place times this column. Then the picks stand, and step 2 comes again.
//!
//! The columns are formed at the first solve of a call that takes a set of sides' functions, and stand for the solves
//! right after it that take the same. No call takes another's.
//!
//! **The density's factor**, `lay_root`: `R` with `R R^T` the density `d`, by panels, a column after another from a
//! copy `a` of `d`: the largest number of the diagonal, the first where two are equal, while it is over `2^-46` and
//! `R` has under 32 columns; the column is `a(i, at) * (1 / sqrt(a(at, at)))`, and `a(i, j)` loses `v(i) v(j)` for
//! every `i` and `j`. A settled density has as many as its filled orbitals.
//!
//! **The matrix**, `lay_fock`. The columns go by `TURN`, 24. For each column, rising: `u = dot(L, dp)`, and `fock`,
//! which starts as `core`, gains `u L` number by number; `L R` is one product. The rows of 24 of them, the column
//! before the column of `R`, stand one under another in `z`, with none of the tile's empty rows, and `z^T z` is one
//! product, on and under the diagonal. `cross` starts as 0 and gains one after another. At the end `fock` loses half
//! of `cross`.
//!
//! **The starts of a three's parts.** In `l_third` the three waters start in the three's functions from their
//! densities alone, as S4b's pair starts. A part that settles leaves `push = fock - core`, of its last matrix. A pair
//! starts from `core + (p(A) + p(B))` and the three from `core + (((p(AB) + p(AC)) + p(BC)) - ((p(A) + p(B)) +
//! p(C)))` in place of the first density and its matrix.
//!
//! **Second order**, `lay_second`. The filled orbitals stand by panels in `root`, the empty ones in `pc`, 0 at the
//! places past them. A column by panels times the filled ones is `x`, `x` turned times the empty ones is `b(i; k,
//! a)`, where a place past `nk` or `v` holds 0. For `i` rising and `j` from 0 to `i`: `(ia|jc)` is one product over
//! the columns; the sum over `a`, then `c`, one after another from 0, of `p (2p - q) / (((e_i + e_j) - e_a) - e_c)`,
//! with `p = (ia|jc)` and `q = (ic|ja)`; the energy gains it once where `i = j`, and else gains `s + s`.
//!
//! **The stages**, as `b_stage` digests them, each an array of little-endian f64 from its first number. A stage that
//! the last solve did not reach has no bytes, so its digest is the FNV's own start, 0xcbf29ce484222325. `init` takes
//! every stage but 0 away, and a solve that is refused leaves those it reached.
//!
//! - **0**, `boys`: `F_0` to `F_18` a knot, 769 knots 1/16 apart; then each shell's exponents and coefficients, the
//!   six elements of `SPACES` one after another, a coefficient with its Gaussian's norm and its function's scale.
//!   S4h's is `F_0` to `F_22` a knot, then eight elements.
//! - **1**, `rows`, and **2**, `one`: as S4b has them.
//! - **3**, `vec`: the `nk` columns, `w` numbers each.
//! - **4**, `orb`, and **6**, `eps`, the levels that are not frozen: as S4b has them.
//! - **5**: none.
//! - **7**, `b`: `o nk4 v4` numbers, from reach 1 on.
//!
//! **The codes.** S4b's 1 to 5, 7, 9, 11 and 12, and 14 past the columns' limit.
//!
//! **The limits** are a field of `Lim4`, the highest order and the spaces with them: `S4L` where none is named, and
//! `S4W` for tier S4w (`kernel/briefs/DEEP.md`, Brief 28), whose text is `src_s4w/`. The sizes above are S4l's but
//! where S4h is named. No size moves a bit of a solve that passes none. The highest order does: the Boys table starts
//! by it, and the motion above goes by it.
//!
//! **Past second order.** `S4N` is tier S4n's (`kernel/briefs/NATURAL.md`, Brief 29), `src_s4n/`. Its limits name the
//! amplitudes' most orbitals, `b_reach` goes to 3, and `d_bar` lays a bar on an empty orbital's electrons, 0 where
//! every one is kept. A solve past reach 1 runs `lay_second`, then `nat4.rs`, whose head tells the rest. Where no
//! amplitudes are named the reach ends at 1.
//!
//! **The next space.** `S4H` is tier S4h's (`kernel/briefs/NEXT.md`, Brief 30), `src_s4h/`: two sides, aug-cc-pVQZ as
//! the space 3, the order 16. `h_pair`, `next_pair` here, is `l_pair`'s two lists in the spaces 2 and 3 with another
//! rule: with `c` the correlation and `f` the field, `T` and `Q` the two spaces, a way goes to `Q.f + (Q.c + ((27 /
//! 37) (Q.c - T.c)))`, and the limit is the way in the pair's functions. A side past the limits' is refused by every
//! call, 3, so `l_third` always is, 5. The rest, the columns, the mean field, second order, is S4l's operation by
//! operation, and a solve starts as S4l's do.
//!
//! **The inner electrons and the light.** `S4I` is tier S4i's (`kernel/briefs/INNER.md`, Brief 36), `src_s4i/`: two
//! sides, the order 16, 154 functions. Space 2 is aug-cc-pwCVTZ on oxygen with aug-cc-pVDZ on hydrogen, and space 3
//! aug-cc-pwCVDZ with the same. No orbital is frozen. `lay_second` gives two sums of one solve: the whole one, and
//! the outer one, whose pairs `(i, j <= i)` have `j` past the oxygens that have their charge. `one` holds eleven
//! triangles. The tenth is the momentum's fourth power, `sum_d Q_d S_e S_f + 8 sum_{d<e} K_d K_e S_f`, with `Q` the
//! fourth derivative along an axis, `K` the motion and `S` the overlap. The eleventh is `sum_A Z_A phi(A) phi(A)^T`
//! over the nuclei that have their charge, by `lay_touch`. `light(s)` lays `s ((MASS P) + (CONTACT C))` into the core
//! of every solve until the next init. A solve's levels are the field, the field with the outer sum, the field with
//! the whole sum, and the light's mean on its density. `inner_pair`, `i_pair`, is `p_solve(4)`'s five solves in
//! space 2 at no share, then the pair and each side in the pair's functions at the shares `+1/4` and `-1/4` on the
//! columns that stand: eleven solves. A pair of powers has 14 orders, a row of powers 9, an axis 45.
//!
//! **Nitrogen.** `S4A` is tier S4a's (`kernel/briefs/NITROGEN.md`, Brief 44), `src_s4a/`: S4h's limits and the shells
//! of `wide4::NITROGEN` after the last of the older ones. The element of a nucleus is 0, 1 or 2 for the charges 1, 8
//! and 7. Where a tier's limits hold no such shells the charge 7 is refused, 2, and stage 0 is what it was.

use crate::atom4::exp_k;
use crate::closed3::Closed3;
use crate::exact4::lanes::V2;
use crate::exact4::{CLOSE, PIVOT};
use crate::nat4::{Nat, Seam};
use crate::wide4::{element, panel, place, product, row, Shell, NITROGEN};
pub use crate::wide4::{
    bond, clock, hydrogen, ring, three_pairs, water, At, KNOTS, NONE, NUCLEI, RING, SIDE, SIDES, STEPS,
};

/// S4l's limits: functions, filled orbitals, empty ones, the two together. The sides and their nuclei are S4b's.
pub const FUNCTIONS: usize = 184;
pub const FILLED: usize = 12;
pub const EMPTY: usize = 179;
pub const ACTIVE: usize = 183;
/// The most shells, for a water has 31 of them in aug-cc-pVTZ; and the most blocks of two of their 2,485 pairs, for
/// each of the fifteen kinds can leave one alone.
pub const SHELLS: usize = 70;
pub const BLOCKS: usize = 1250;
/// The most numbers of stage 1: four oxygens of aug-cc-pVTZ on one spot, 184 functions, have 402,024.
pub const ROOM: usize = 420_000;
/// The most columns of the repulsion.
pub const COLUMNS: usize = 1536;
/// The limits of a tier's solves, each as the constants above name it.
#[derive(Clone, Copy, Debug)]
pub struct Limits {
    pub functions: usize,
    pub filled: usize,
    pub empty: usize,
    pub active: usize,
    pub shells: usize,
    pub blocks: usize,
    pub room: usize,
    pub columns: usize,
    /// The amplitudes' most filled orbitals and most empty ones, 0 where the tier has none.
    pub cluster: [usize; 2],
    /// The bar of the squares, in hartree: `BAR` in every tier.
    pub least: f64,
    /// The sides that a call may name.
    pub sides: usize,
    /// The highest order of the Hermite integrals, 12 with f shells and 16 with g shells; the spaces, by `b_basis`.
    pub order: usize,
    pub spaces: &'static [[&'static [Shell]; 2]],
    /// Nitrogen's shells by `b_basis`, none where the tier refuses the charge 7.
    pub nitrogen: &'static [&'static [Shell]],
    /// Whether the tier holds the light's integrals and freezes no orbital: `S4I` alone.
    pub light: bool,
}
pub const S4L: Limits = Limits {
    functions: FUNCTIONS,
    filled: FILLED,
    empty: EMPTY,
    active: ACTIVE,
    shells: SHELLS,
    blocks: BLOCKS,
    room: ROOM,
    columns: COLUMNS,
    cluster: [0; 2],
    least: BAR,
    sides: SIDES,
    order: 12,
    spaces: SPACES.split_at(3).0,
    nitrogen: &[],
    light: false,
};
/// S4w's: three waters in aug-cc-pVTZ, 276 functions, of which one water's electrons leave 271 empty and one frozen.
pub const S4W: Limits = Limits {
    functions: 276,
    filled: 12,
    empty: 271,
    active: 275,
    shells: 93,
    blocks: 2193,
    room: 905_000,
    columns: 2048,
    ..S4L
};
/// S4n's: S4l's, and coupled cluster on 8 filled orbitals and 180 empty ones, of which 184 functions leave 179.
pub const S4N: Limits = Limits { cluster: [8, 180], ..S4L };
/// S4h's: two waters in aug-cc-pVQZ, 344 functions and 94 shells, of which one water's electrons leave 339 empty and
/// one frozen. 96 shells have 4,656 pairs, which take a block more for every two of the 21 kinds that end alone.
pub const S4H: Limits = Limits {
    functions: 344,
    filled: 12,
    empty: 339,
    active: 343,
    shells: 96,
    blocks: 2338,
    room: 2_000_000,
    columns: 2560,
    cluster: [0; 2],
    least: BAR,
    sides: 2,
    order: 16,
    spaces: &SPACES,
    nitrogen: &[],
    light: false,
};
/// Tier S4a's (`kernel/briefs/NITROGEN.md`, Brief 44): S4h's, with nitrogen. Two N2 have 320 functions, 76 shells and
/// 10 filled orbitals past the frozen, and one's electrons in the functions of both leave 313 empty.
pub const S4A: Limits = Limits { nitrogen: &NITROGEN, ..S4H };
/// S4i's: two waters in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen, 154 functions and 56 shells, of which
/// one water's electrons leave 149 empty. No orbital is frozen. 58 shells have 1,711 pairs, which take a block more
/// for every two of the 21 kinds that end alone. Two oxygens and four hydrogens on one spot have 185,816 numbers of
/// stage 1, the most of any nuclei within these limits.
pub const S4I: Limits = Limits {
    functions: 154,
    filled: 10,
    empty: 149,
    active: 154,
    shells: 58,
    blocks: 866,
    room: 200_000,
    columns: 1280,
    cluster: [0; 2],
    least: BAR,
    sides: 2,
    order: 16,
    spaces: &SPACES_I,
    nitrogen: &[],
    light: true,
};
/// The most columns of the density's factor, and of the repulsion in one product.
pub const RANK: usize = 32;
pub const TURN: usize = 24;
/// The most functions of a pair of shells, nine by nine; seven by seven, 49, where no shell is a g shell.
pub const WIDE: usize = 81;
/// The highest order in any tier; the most Hermite places of a pair of shells, and of two; the most numbers of a knot
/// of the Boys table, which are `order + 7`.
const TOP: usize = 16;
const PAIRED: usize = 165;
const FOUR: usize = 969;
const KNOT: usize = TOP + 7;
/// The most pairs of Gaussians of two shells, and one more: a kind's keys in `lay_rows`.
const KEYS: usize = 82;
/// The powers of the axis tables: `POW i + j` for `x^i` on the first shell and `x^j` on the second; an axis of them;
/// the orders of a pair of powers, one more than the recursion reads. The second's powers go four past its shell's
/// where the momentum's fourth power is formed, so a row of them has nine and a pair of powers fourteen orders. The
/// tiers that stop two past their shell's use the front of each, and no bit of theirs moves by it.
const POW: usize = 9;
const LINE: usize = 5 * POW;
const ORDERS: usize = 14;
/// The Boys table's end; past the same number a pair of Gaussians is left out, for `e^-48` is 1.4e-21.
const END: f64 = 48.0;
/// pi, pi/4, 2/pi.
const PI: f64 = f64::from_bits(0x4009_21fb_5444_2d18);
const PI_4: f64 = f64::from_bits(0x3fe9_21fb_5444_2d18);
const TWO_PI: f64 = f64::from_bits(0x3fe4_5f30_6dc9_c883);
/// sqrt(2 pi^(5/2)): a pair of Gaussians carries it over p, so that two pairs give the repulsion's factor.
const K2: f64 = f64::from_bits(0x4017_a8ed_2790_4870);
/// pi^(3/2) and 2 pi over it: what the overlap and the attraction still owe.
const KS: f64 = f64::from_bits(0x3fee_1feb_0eaf_ec2c);
const KV: f64 = f64::from_bits(0x3ff0_fefb_e1c2_b6c9);
/// 1/3, 1/5, 1/6, 4/3.
const I3: f64 = f64::from_bits(0x3fd5_5555_5555_5555);
const I5: f64 = f64::from_bits(0x3fc9_9999_9999_999a);
const I6: f64 = f64::from_bits(0x3fc5_5555_5555_5555);
const F43: f64 = f64::from_bits(0x3ff5_5555_5555_5555);
/// 1/(2 sqrt 3) and 1/sqrt 3: what a d shell's functions along z^2 hold of the squares.
const D1: f64 = f64::from_bits(0x3fd2_79a7_4590_331c);
const D2: f64 = f64::from_bits(0x3fe2_79a7_4590_331c);
/// 1/sqrt 15 and 1.5 times it, 1/sqrt 40 and 4 times it, 1/sqrt 24 and 3 times it: what an f shell's functions hold.
const F1: f64 = f64::from_bits(0x3fd0_8654_a2d4_f6db);
const F2: f64 = f64::from_bits(0x3fd8_c97e_f43f_7248);
const F3: f64 = f64::from_bits(0x3fc4_3d13_6248_490f);
const F4: f64 = f64::from_bits(0x3fe4_3d13_6248_490f);
const F5: f64 = f64::from_bits(0x3fca_20bd_700c_2c3e);
const F6: f64 = f64::from_bits(0x3fe3_988e_1409_212e);
/// 1/sqrt 105 and 3/8, 3/4 and 3 times it, 3/sqrt 168 and 4/sqrt 168, 1/sqrt 336 and 6 times it, 1/sqrt 84 and 6
/// times it, 1/sqrt 192 and 6 times it: what a g shell's functions hold beside `D1`, `F5` and `F6`.
const G1: f64 = f64::from_bits(0x3fb8_fba8_a1bf_6f96);
const G2: f64 = f64::from_bits(0x3fa2_bcbe_794f_93b1);
const G3: f64 = f64::from_bits(0x3fb2_bcbe_794f_93b1);
const G4: f64 = f64::from_bits(0x3fd2_bcbe_794f_93b1);
const G5: f64 = f64::from_bits(0x3fcd_a051_7950_1504);
const G6: f64 = f64::from_bits(0x3fd3_c036_50e0_0e03);
const G7: f64 = f64::from_bits(0x3fab_ee90_56fb_9c39);
const G8: f64 = f64::from_bits(0x3fd4_f2ec_413c_b52b);
const G9: f64 = f64::from_bits(0x3fbb_ee90_56fb_9c39);
const G10: f64 = f64::from_bits(0x3fe4_f2ec_413c_b52b);
const G11: f64 = f64::from_bits(0x3fb2_79a7_4590_331c);
const G12: f64 = f64::from_bits(0x3fdb_b67a_e858_4caa);
/// 1.5 * 2^52: a number under 2^31 added to it stands rounded in the sum's low 32 bits.
const NEAR: f64 = 6755399441055744.0;
/// 2^-60, 2^-80, 2^-44, 2^-20.
const M60: f64 = f64::from_bits(0x3c30_0000_0000_0000);
const M80: f64 = f64::from_bits(0x3af0_0000_0000_0000);
const M44: f64 = f64::from_bits(0x3d30_0000_0000_0000);
const M20: f64 = f64::from_bits(0x3eb0_0000_0000_0000);
/// 2^-46 and 2^-17: where the density's factor ends, and the bar of the squares, in hartree.
const M46: f64 = f64::from_bits(0x3d10_0000_0000_0000);
pub const BAR: f64 = f64::from_bits(0x3ee0_0000_0000_0000);
/// The fine-structure number, 7.2973525693e-3; what the momentum's fourth power takes of it, `-(a a) / 8`, the mass
/// that grows with the speed; and what the cloud at a nucleus takes for each unit of its charge, `(pi (a a)) / 2`.
pub const ALPHA: f64 = f64::from_bits(0x3f7d_e3d4_2a1e_d29d);
pub const MASS: f64 = -((ALPHA * ALPHA) * 0.125);
pub const CONTACT: f64 = (PI * (ALPHA * ALPHA)) * 0.5;

// ------------------------------------------------------------------ the declared spaces

/// The shells of the four spaces, STO-3G, aug-cc-pVDZ, aug-cc-pVTZ and aug-cc-pVQZ, first hydrogen's and then
/// oxygen's. A shell is 0 s, 1 p, 2 d, 3 f or 4 g; its functions along the radius; its Gaussians; its numbers; the
/// start's electrons. S4l, S4w and S4n read the first three.
///
/// The first two are S4b's, `wide4::SPACES`. aug-cc-pVTZ and aug-cc-pVQZ are of the same two papers: 4s3p2d and
/// 5s4p3d2f for hydrogen, 5s4p3d2f and 6s5p4d3f2g for oxygen, the numbers as published. The published contractions
/// end with exponents that also stand alone; those members are left out here, and the functions span the same space.
pub const SPACES: [[&[Shell]; 2]; 4] = [
    [
        &[(0, 1, 3, &[3.42525091, 0.62391373, 0.16885540, 0.15432897, 0.53532814, 0.44463454], [1.0, 0.0])],
        &[
            (0, 1, 3, &[130.70932140, 23.80886605, 6.44360831, 0.15432897, 0.53532814, 0.44463454], [2.0, 0.0]),
            (0, 1, 3, &[5.03315132, 1.16959612, 0.38038896, -0.09996723, 0.39951283, 0.70011547], [2.0, 0.0]),
            (1, 1, 3, &[5.03315132, 1.16959612, 0.38038896, 0.15591627, 0.60768372, 0.39195739], [F43, 0.0]),
        ],
    ],
    [
        &[
            (0, 1, 3, &[13.01, 1.962, 0.4446, 0.019685, 0.137977, 0.478148], [1.0, 0.0]),
            (0, 1, 1, &[0.122, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.02974, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.727, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.141, 1.0], [0.0, 0.0]),
        ],
        &[
            (
                0,
                2,
                8,
                &[
                    11720.0, 1759.0, 400.8, 113.7, 37.03, 13.27, 5.025, 1.013, // the exponents
                    0.00071, 0.00547, 0.027837, 0.1048, 0.283062, 0.448719, 0.270952, 0.015458, // 1s
                    -0.00016, -0.001263, -0.006267, -0.025716, -0.070924, -0.165411, -0.116955, 0.557368, // 2s
                ],
                [2.0, 2.0],
            ),
            (0, 1, 1, &[0.3023, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.07896, 1.0], [0.0, 0.0]),
            (1, 1, 3, &[17.7, 3.854, 1.046, 0.043018, 0.228913, 0.508728], [F43, 0.0]),
            (1, 1, 1, &[0.2753, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.06856, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[1.185, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.332, 1.0], [0.0, 0.0]),
        ],
    ],
    [
        &[
            (0, 1, 3, &[33.87, 5.095, 1.159, 0.006068, 0.045308, 0.202822], [1.0, 0.0]),
            (0, 1, 1, &[0.3258, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.1027, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.02526, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[1.407, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.388, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.102, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[1.057, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.247, 1.0], [0.0, 0.0]),
        ],
        &[
            (
                0,
                2,
                8,
                &[
                    15330.0, 2299.0, 522.4, 147.3, 47.55, 16.76, 6.207, 0.6882, // the exponents
                    0.000508, 0.003929, 0.020243, 0.079181, 0.230687, 0.433118, 0.35026, -0.008154, // 1s
                    -0.000115, -0.000895, -0.004636, -0.018724, -0.058463, -0.136463, -0.17574, 0.603418, // 2s
                ],
                [2.0, 2.0],
            ),
            (0, 1, 1, &[1.752, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.2384, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.07376, 1.0], [0.0, 0.0]),
            (1, 1, 3, &[34.46, 7.749, 2.28, 0.015928, 0.09974, 0.310492], [F43, 0.0]),
            (1, 1, 1, &[0.7156, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.214, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.05974, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[2.314, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.645, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.214, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[1.428, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[0.5, 1.0], [0.0, 0.0]),
        ],
    ],
    [
        &[
            (0, 1, 3, &[82.64, 12.41, 2.824, 0.002006, 0.015343, 0.075579], [1.0, 0.0]),
            (0, 1, 1, &[0.7977, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.2581, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.08989, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.02363, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[2.292, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.838, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.292, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.0848, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[2.062, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.662, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.19, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[1.397, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[0.36, 1.0], [0.0, 0.0]),
        ],
        &[
            (
                0,
                2,
                9,
                &[
                    61420.0, 9199.0, 2091.0, 590.9, 192.3, 69.32, 26.97, 11.1, 4.682, // the exponents
                    0.00009, 0.000698, 0.003664, 0.015218, 0.052423, 0.145921, 0.305258, 0.398508, 0.21698, // 1s
                    -0.00002, -0.000159, -0.000829, -0.003508, -0.012156, -0.036261, -0.082992, -0.15209,
                    -0.115331, // 2s
                ],
                [2.0, 2.0],
            ),
            (0, 1, 1, &[1.428, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.5547, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.2067, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.06959, 1.0], [0.0, 0.0]),
            (1, 1, 3, &[63.42, 14.66, 4.459, 0.006044, 0.041799, 0.161143], [F43, 0.0]),
            (1, 1, 1, &[1.531, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.5302, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.175, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.05348, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[3.775, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[1.3, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.444, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.154, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[2.666, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[0.859, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[0.324, 1.0], [0.0, 0.0]),
            (4, 1, 1, &[1.846, 1.0], [0.0, 0.0]),
            (4, 1, 1, &[0.714, 1.0], [0.0, 0.0]),
        ],
    ],
];

/// S4i's four spaces: STO-3G; aug-cc-pVDZ; aug-cc-pwCVTZ on oxygen with aug-cc-pVDZ on hydrogen; aug-cc-pwCVDZ on
/// oxygen with the same. The first two are `SPACES`' own. Oxygen's third is aug-cc-pVTZ as `SPACES` has it, then the
/// tight shells of cc-pwCVTZ as published, two s, two p and a d; its fourth is aug-cc-pVDZ, then those of cc-pwCVDZ,
/// an s and a p.
pub const SPACES_I: [[&[Shell]; 2]; 4] = [
    SPACES[0],
    SPACES[1],
    [
        SPACES[1][0],
        &[
            (
                0,
                2,
                8,
                &[
                    15330.0, 2299.0, 522.4, 147.3, 47.55, 16.76, 6.207, 0.6882, // the exponents
                    0.000508, 0.003929, 0.020243, 0.079181, 0.230687, 0.433118, 0.35026, -0.008154, // 1s
                    -0.000115, -0.000895, -0.004636, -0.018724, -0.058463, -0.136463, -0.17574, 0.603418, // 2s
                ],
                [2.0, 2.0],
            ),
            (0, 1, 1, &[1.752, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.2384, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.07376, 1.0], [0.0, 0.0]),
            (1, 1, 3, &[34.46, 7.749, 2.28, 0.015928, 0.09974, 0.310492], [F43, 0.0]),
            (1, 1, 1, &[0.7156, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.214, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.05974, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[2.314, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.645, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.214, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[1.428, 1.0], [0.0, 0.0]),
            (3, 1, 1, &[0.5, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[15.381, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[6.245, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[38.484, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[10.216, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[10.238, 1.0], [0.0, 0.0]),
        ],
    ],
    [
        SPACES[1][0],
        &[
            (
                0,
                2,
                8,
                &[
                    11720.0, 1759.0, 400.8, 113.7, 37.03, 13.27, 5.025, 1.013, // the exponents
                    0.00071, 0.00547, 0.027837, 0.1048, 0.283062, 0.448719, 0.270952, 0.015458, // 1s
                    -0.00016, -0.001263, -0.006267, -0.025716, -0.070924, -0.165411, -0.116955, 0.557368, // 2s
                ],
                [2.0, 2.0],
            ),
            (0, 1, 1, &[0.3023, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[0.07896, 1.0], [0.0, 0.0]),
            (1, 1, 3, &[17.7, 3.854, 1.046, 0.043018, 0.228913, 0.508728], [F43, 0.0]),
            (1, 1, 1, &[0.2753, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[0.06856, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[1.185, 1.0], [0.0, 0.0]),
            (2, 1, 1, &[0.332, 1.0], [0.0, 0.0]),
            (0, 1, 1, &[5.459, 1.0], [0.0, 0.0]),
            (1, 1, 1, &[13.32, 1.0], [0.0, 0.0]),
        ],
    ],
];

// ------------------------------------------------------------------ the fixed tables

/// The Hermite places up to order 0 to 16: `(L + 1)(L + 2)(L + 3) / 6`.
pub const PLACES: [usize; 17] = [1, 4, 10, 20, 35, 56, 84, 120, 165, 220, 286, 364, 455, 560, 680, 816, 969];

/// The 25 components of an s, a p, a d, an f and a g shell: s; x, y, z; z^2, xz, yz, x^2 - y^2, xy; f's z^3, xz^2,
/// yz^2, z(x^2 - y^2), xyz, x(x^2 - 3y^2), y(3x^2 - y^2); and g's z^4, xz^3, yz^3, z^2(x^2 - y^2), xyz^2, xz(x^2 -
/// 3y^2), yz(3x^2 - y^2), x^4 - 6x^2y^2 + y^4, xy(x^2 - y^2). A component is up to six terms, a power of x, of y and
/// of z and a factor. Where a shell's components start, and how many it has. The first sixteen have three terms at
/// the most.
pub const TERMS: [usize; 25] = [1, 1, 1, 1, 3, 1, 1, 2, 1, 3, 3, 3, 2, 1, 2, 2, 6, 3, 3, 4, 3, 2, 2, 3, 2];
pub const POWER: [[usize; 18]; 25] = [
    [0; 18],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 3, 2, 0, 1, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 0, 2, 3, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 2, 2, 1, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 0, 1, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 1, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 4, 2, 0, 2, 0, 2, 2, 4, 0, 0, 2, 2, 0, 0, 4, 0],
    [1, 0, 3, 3, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 3, 2, 1, 1, 0, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 0, 2, 0, 2, 2, 4, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 2, 3, 1, 0, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [2, 1, 1, 0, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [4, 0, 0, 2, 2, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 1, 0, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
pub const FACTOR: [[f64; 6]; 25] = [
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [-D1, -D1, D2, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.5, -0.5, 0.0, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [F1, -F2, -F2, 0.0, 0.0, 0.0],
    [F4, -F3, -F3, 0.0, 0.0, 0.0],
    [F4, -F3, -F3, 0.0, 0.0, 0.0],
    [0.5, -0.5, 0.0, 0.0, 0.0, 0.0],
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [F5, -F6, 0.0, 0.0, 0.0, 0.0],
    [F6, -F5, 0.0, 0.0, 0.0, 0.0],
    [G1, -G4, -G4, G2, G3, G2],
    [G6, -G5, -G5, 0.0, 0.0, 0.0],
    [G6, -G5, -G5, 0.0, 0.0, 0.0],
    [G8, -G8, -G7, G7, 0.0, 0.0],
    [G10, -G9, -G9, 0.0, 0.0, 0.0],
    [F5, -F6, 0.0, 0.0, 0.0, 0.0],
    [F6, -F5, 0.0, 0.0, 0.0, 0.0],
    [G11, -G12, G11, 0.0, 0.0, 0.0],
    [D1, -D1, 0.0, 0.0, 0.0, 0.0],
];
pub const FROM: [usize; 5] = [0, 1, 4, 9, 16];
pub const MANY: [usize; 5] = [1, 3, 5, 7, 9];

/// The 21 kinds of a pair of shells, in the order in which the pairs stand: the first shell's order and the
/// second's, then the functions along the radius of each. The first six have a g shell; a tier whose highest order
/// is 12 has the fifteen after them.
pub const KINDS: [[usize; 4]; 21] = [
    [4, 4, 1, 1],
    [4, 3, 1, 1],
    [4, 2, 1, 1],
    [4, 1, 1, 1],
    [4, 0, 1, 2],
    [4, 0, 1, 1],
    [3, 3, 1, 1],
    [3, 2, 1, 1],
    [3, 1, 1, 1],
    [3, 0, 1, 2],
    [3, 0, 1, 1],
    [2, 2, 1, 1],
    [2, 1, 1, 1],
    [2, 0, 1, 2],
    [2, 0, 1, 1],
    [1, 1, 1, 1],
    [1, 0, 1, 2],
    [1, 0, 1, 1],
    [0, 0, 2, 2],
    [0, 0, 2, 1],
    [0, 0, 1, 1],
];

/// What the index tables hold, laid out as `98b_table4l.wat` and `98b_table4h.wat` have them.
pub struct Tables {
    /// The kinds of the tier, the last fifteen of `KINDS` or all of them.
    pub kinds: &'static [[usize; 4]],
    /// The Hermite places of a pair of shells at the most, 84 where the highest order of two pairs is 12 and 165
    /// where it is 16.
    pub places: usize,
    /// The powers `(t, u, v)` of the 455 or 969 Hermite places: the lower order first, in it the higher `t`, then
    /// `u`.
    pub herm: Vec<[u8; 3]>,
    /// `add[places u + t]`: the place of the sum of the powers at places `u` and `t`, both under `places`.
    pub add: Vec<u16>,
    /// A place's step: the place one lower along an axis, the place two lower, the axis, and the factor of the
    /// second. The axis is the first along which the power is 1, else the first along which it is not 0. Where the
    /// power is 1 the second place and the factor are 0.
    pub rec: Vec<[u16; 4]>,
    /// A kind's sizes: its order, its Hermite places, its functions, its coefficients, where its lists start in
    /// `count` and in `at`.
    pub kind: Vec<[usize; 6]>,
    /// A function of a kind after another: how many coefficients it has. Then the Hermite place of each.
    pub count: Vec<u8>,
    pub at: Vec<u8>,
}

/// The place of the powers `(t, u, v)`.
fn hermite_place(t: usize, u: usize, v: usize) -> usize {
    let n = (t + u) + v;
    let w = u + v;
    ((((n * (n + 1)) * (n + 2)) / 6) + ((w * (w + 1)) / 2)) + v
}

/// The tables of a tier by the highest order of its Hermite integrals, four times its highest shell's.
pub fn tables(order: usize) -> Tables {
    let (places, all) = (PLACES[order / 2], PLACES[order]);
    let kinds = &KINDS[KINDS.iter().take_while(|k| k[0] > (order / 4)).count()..];
    let mut t = Tables {
        kinds,
        places,
        herm: vec![[0; 3]; all],
        add: vec![0; places * places],
        rec: vec![[0; 4]; all],
        kind: vec![],
        count: vec![],
        at: vec![],
    };
    for n in 0..=order {
        for w in 0..=n {
            for v in 0..=w {
                t.herm[hermite_place(n - w, w - v, v)] = [(n - w) as u8, (w - v) as u8, v as u8];
            }
        }
    }
    for u in 0..places {
        for k in 0..places {
            let (a, b) = (t.herm[u], t.herm[k]);
            t.add[(places * u) + k] =
                hermite_place((a[0] + b[0]) as usize, (a[1] + b[1]) as usize, (a[2] + b[2]) as usize) as u16;
        }
    }
    for k in 1..all {
        let h = t.herm[k];
        let mut d = 0;
        while (d < 3) && (h[d] != 1) {
            d += 1;
        }
        if d == 3 {
            d = 0;
            while h[d] == 0 {
                d += 1;
            }
        }
        let mut p = [h[0] as usize, h[1] as usize, h[2] as usize];
        p[d] -= 1;
        t.rec[k][0] = hermite_place(p[0], p[1], p[2]) as u16;
        t.rec[k][2] = d as u16;
        if p[d] > 0 {
            t.rec[k][3] = p[d] as u16;
            p[d] -= 1;
            t.rec[k][1] = hermite_place(p[0], p[1], p[2]) as u16;
        }
    }
    for &[la, lb, ca, cb] in kinds {
        let l = la + lb;
        let (first, start) = (t.count.len(), t.at.len());
        for _ in 0..ca * cb {
            for ma in FROM[la]..FROM[la] + MANY[la] {
                for mb in FROM[lb]..FROM[lb] + MANY[lb] {
                    let mut n = 0;
                    for u in 0..PLACES[l] {
                        // a coefficient that some term of the two components reaches along every axis
                        let mut hit = false;
                        for ta in 0..TERMS[ma] {
                            for tb in 0..TERMS[mb] {
                                let mut all = true;
                                for d in 0..3 {
                                    if (t.herm[u][d] as usize) > (POWER[ma][(3 * ta) + d] + POWER[mb][(3 * tb) + d]) {
                                        all = false;
                                    }
                                }
                                hit = hit || all;
                            }
                        }
                        if hit {
                            t.at.push(u as u8);
                            n += 1;
                        }
                    }
                    t.count.push(n);
                }
            }
        }
        t.kind.push([l, PLACES[l], t.count.len() - first, t.at.len() - start, first, start]);
    }
    t
}

// ------------------------------------------------------------------ small matrices and long vectors

/// The sum of the products of two vectors of even length: the even places, the odd places, then the two.
#[inline(always)]
fn dot(a: &[f64], b: &[f64]) -> f64 {
    let n = a.len();
    let b = &b[..n];
    let mut s = V2::both(0.0);
    for i in 0..n / 2 {
        s = s + (V2::at(a, 2 * i) * V2::at(b, 2 * i));
    }
    s.sum()
}

/// Jacobi's rotations of the symmetric `n x n` matrix `a`, the rows of `c` turned with it; both `st` wide. A turn
/// takes every pair of rows once, and the turns end when the squares off the diagonal sum to `least` or less.
/// `exact4.rs`'s, line for line.
#[inline(never)]
fn jacobi(a: &mut [f64], c: &mut [f64], n: usize, st: usize, least: f64) {
    crate::exact4::jacobi(a, c, n, st, least)
}

/// A number that is over 0, else 0.
#[inline(always)]
fn over(x: f64) -> f64 {
    if x > 0.0 {
        x
    } else {
        0.0
    }
}

/// `y -= sum over the columns k of f(k) L_k`, one column after another, for each row of `y`; `pick` names the row of
/// `f` that a row takes, `wide` numbers each. The triangle goes 512 numbers at a time and the columns by four, which
/// moves no bit.
#[inline(never)]
fn take(l: &[f64], nk: usize, w: usize, (f, wide): (&[f64], usize), pick: &[usize], y: &mut [f64]) {
    for o in (0..w).step_by(512) {
        let len = (w - o).min(512);
        let at = |k: usize| &l[(k * w) + o..((k * w) + o) + len];
        let mut k = 0;
        while (k + 4) <= nk {
            let (l0, l1, l2, l3) = (at(k), at(k + 1), at(k + 2), at(k + 3));
            for (p, &c) in pick.iter().enumerate() {
                let f = &f[(c * wide) + k..((c * wide) + k) + 4];
                let y = &mut y[(p * w) + o..((p * w) + o) + len];
                for ((((y, a), b), c), d) in y.iter_mut().zip(l0).zip(l1).zip(l2).zip(l3) {
                    *y = (((*y - (f[0] * *a)) - (f[1] * *b)) - (f[2] * *c)) - (f[3] * *d);
                }
            }
            k += 4;
        }
        while k < nk {
            for (p, &c) in pick.iter().enumerate() {
                let f = f[(c * wide) + k];
                for (y, a) in y[(p * w) + o..((p * w) + o) + len].iter_mut().zip(at(k)) {
                    *y = *y - (f * *a);
                }
            }
            k += 1;
        }
    }
}

// ------------------------------------------------------------------ the Boys function and the Hermite integrals

/// `F_0` to `F_m` where both lanes stand under 48: seven terms of Taylor's series from the nearest knot, each order.
#[inline(always)]
fn near((tab, knot): (&[f64], usize), m: usize, t: V2, f: &mut [V2; TOP + 1]) {
    let u = (t * V2::both(16.0)) + V2::both(NEAR);
    let r0 = knot * (u.lo().to_bits() as u32 as usize);
    let r1 = knot * (u.hi().to_bits() as u32 as usize);
    let d = ((u - V2::both(NEAR)) * V2::both(0.0625)) - t;
    let d2 = d * V2::both(0.5);
    let d3 = d * V2::both(I3);
    let d4 = d * V2::both(0.25);
    let d5 = d * V2::both(I5);
    let d6 = d * V2::both(I6);
    let (a, b) = (&tab[r0..r0 + knot], &tab[r1..r1 + knot]);
    let mut c = [V2::both(0.0); KNOT];
    for k in 0..m + 7 {
        c[k] = V2::two(a[k], b[k]);
    }
    for k in 0..=m {
        let mut s = c[k + 5] + (d6 * c[k + 6]);
        s = c[k + 4] + (d5 * s);
        s = c[k + 3] + (d4 * s);
        s = c[k + 2] + (d3 * s);
        s = c[k + 1] + (d2 * s);
        f[k] = c[k] + (d * s);
    }
}

/// `F_0` to `F_m` where both lanes stand at 48 or over: `F_(k+1) = (2 k + 1) F_k / (2 T)`.
#[inline(always)]
fn far(m: usize, t: V2, f: &mut [V2; TOP + 1]) {
    let i = V2::both(1.0) / t;
    let h = V2::both(0.5) * i;
    f[0] = (V2::both(PI_4) * i).sqrt();
    for k in 0..m {
        f[k + 1] = (V2::both(((2 * k) + 1) as f64) * h) * f[k];
    }
}

/// The Boys function at two arguments, each lane by its own branch.
#[inline(always)]
fn boys(tab: (&[f64], usize), m: usize, t: V2, f: &mut [V2; TOP + 1]) {
    let (a, b) = (t.lo(), t.hi());
    if (a < END) && (b < END) {
        near(tab, m, t, f);
    } else if (a >= END) && (b >= END) {
        far(m, t, f);
    } else {
        let mut g = [V2::both(0.0); TOP + 1];
        near(tab, m, V2::two(if a < END { a } else { 0.0 }, if b < END { b } else { 0.0 }), f);
        far(m, V2::two(if a < END { END } else { a }, if b < END { END } else { b }), &mut g);
        for k in 0..=m {
            f[k] = V2::two(if a < END { f[k].lo() } else { g[k].lo() }, if b < END { f[k].hi() } else { g[k].hi() });
        }
    }
}

/// The Hermite integrals `R` up to order `m` at the exponent `al` and the distance `d`, times `th`. `R` with `k` more
/// powers of `-2 al` in it stands in `r` after the turn `k`, up to order `m - k`. A turn goes from the last place to
/// the first, so what it reads is the turn before's.
#[inline(always)]
fn hermite(
    tab: (&[f64], usize),
    rec: &[[u16; 4]],
    m: usize,
    al: V2,
    d: &[V2; 3],
    th: V2,
    r: &mut [V2; FOUR],
) {
    let mut f = [V2::both(0.0); TOP + 1];
    boys(tab, m, al * (((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2])), &mut f);
    let w = al * V2::both(-2.0);
    let mut s = th;
    f[0] = f[0] * s;
    for k in 1..=m {
        s = s * w;
        f[k] = f[k] * s;
    }
    r[0] = f[m];
    let mut k = m;
    while k > 0 {
        k -= 1;
        let mut i = PLACES[m - k] - 1;
        while i > 0 {
            let [a, b, x, c] = rec[i];
            let v = d[(x & 3) as usize] * r[a as usize];
            r[i] = if c == 0 { v } else { v + (V2::both(c as f64) * r[b as usize]) };
            i -= 1;
        }
        r[0] = f[k];
    }
}

// ------------------------------------------------------------------ the solver

/// The readings. `level[j]` is solve `j` of the last call by the mean field and by second order, 0 past its reach;
/// its two other places, S4b's coupled cluster, stay 0.
#[derive(Clone, Copy, Debug, Default)]
pub struct Head {
    pub atoms: i32,
    pub electrons: i32,
    pub functions: i32,
    pub solves: i32,
    pub refusals: i32,
    pub why: i32,
    /// The last solve's steps of the mean field and the amplitudes' cycles, then the last call's.
    pub steps: [i32; 2],
    pub sums: [i32; 2],
    pub level: [[f64; 4]; 7],
    pub energy: [f64; 7],
    pub third: f64,
    pub repulsion: f64,
    pub resid: f64,
    pub dipole: [f64; 3],
    pub trace: f64,
    pub arm: [f64; 2],
    pub slope: [f64; 2],
    pub charge: f64,
    pub response: [f64; 7],
    pub alpha: [f64; 3],
    /// What `l_pair`, `h_pair` or `l_third` ended in, and the last solve's columns, kept and looked at.
    pub part: [f64; 12],
    pub squares: [i32; 2],
    /// What `d_pair` ended in; the last solve's kept orbitals, the electrons left out, second order in the kept ones.
    pub step: [f64; 12],
    pub kept: [f64; 3],
    /// `e_light`: the last solve's mean of the mass on its density and of the contact, at a whole share.
    pub light: [f64; 2],
}

/// What one solve leaves beside its energies.
#[derive(Clone, Copy, Debug, Default)]
struct Left {
    level: [f64; 4],
    functions: i32,
    steps: [i32; 2],
    repulsion: f64,
    resid: f64,
    dipole: [f64; 3],
    trace: f64,
    squares: [i32; 2],
    kept: [f64; 3],
    light: [f64; 2],
}

pub struct Lim4 {
    pub head: Head,
    /// What bounds a solve, and what the arrays hold.
    pub limits: Limits,
    /// `b_basis`, `b_reach`, `d_bar`, `b_field`: the space, how far a solve goes, the electrons over which an empty
    /// orbital is kept past second order, 0 where every one is, the field `F` and its slopes `G`.
    pub basis: usize,
    pub reach: u32,
    pub bar: f64,
    pub field: [f64; 6],
    /// `b_light`: the share of the light's matrix in the one-electron numbers, 0 after an `init`.
    pub light: f64,
    /// The index tables, `98b_table4l.wat`, or `98b_table4h.wat` where the highest order is 16.
    pub tab: Tables,
    /// Stage 0: the Boys table, then the numbers of the spaces, each coefficient with its Gaussian's norm and
    /// its function's scale in it. The shells of a space's element: the first and how many; a shell's order,
    /// functions along the radius, Gaussians, first number, and the electrons its functions take at the start.
    pub boys: Vec<f64>,
    of: Vec<[[usize; 2]; 3]>,
    kept: Vec<[usize; 4]>,
    given: Vec<[f64; 2]>,
    /// The nuclei by side: charge, and three coordinates each.
    count: [usize; SIDES],
    charge: [[i32; SIDE]; SIDES],
    at: [[f64; 3 * SIDE]; SIDES],
    // the solve in hand: its nuclei, each with the charge its functions belong to and the charge it has, and its
    // place
    nuclei: usize,
    zf: [i32; NUCLEI],
    zs: [i32; NUCLEI],
    r: [f64; 3 * NUCLEI],
    // its shells: the nucleus, the shell of the space, the first function
    shells: usize,
    sh: Vec<[usize; 3]>,
    // the sizes: functions; rounded up to even; to a multiple of four; a padded triangle; the frozen, the filled and
    // the empty orbitals
    pub n: usize,
    st: usize,
    n4: usize,
    pub w: usize,
    pub nf: usize,
    pub o: usize,
    pub v: usize,
    /// The inner orbitals, the lowest of the filled, which second order's outer sum leaves out: one an oxygen that
    /// has its charge past STO-3G, where the tier freezes nothing, and else none.
    pub inner: usize,
    // each function at the nucleus in hand
    touch: Vec<f64>,
    // the blocks of two pairs of shells: the kind, the rows, the first number; the two pairs; their functions' places
    blocks: usize,
    bl: Vec<[usize; 3]>,
    pr: Vec<[usize; 2]>,
    map: Vec<usize>,
    /// Stages 1, 2, 3, 4, 6 and 7, and the numbers of each stage.
    pub rows: Vec<f64>,
    pub one: Vec<f64>,
    pub vec: Vec<f64>,
    pub orb: Vec<f64>,
    pub eps: Vec<f64>,
    pub b: Vec<f64>,
    len: [usize; 8],
    // the columns that stand, the members looked at for them, and the sides whose functions they are of; what is left
    // of each pair of functions with itself; the columns at the members in hand
    pub columns: usize,
    looked: usize,
    laid: usize,
    rest: Vec<f64>,
    f: Vec<f64>,
    // the mean field: Cholesky's factor by panels, the one-electron numbers, the density, square and as a triangle
    // with a pair of two functions twice, the exchange, the matrix, the rings of matrices and residuals, the matrices
    // that the parts of a three settled on less their one-electron numbers
    low: Vec<f64>,
    core: Vec<f64>,
    d: Vec<f64>,
    dp: Vec<f64>,
    cross: Vec<f64>,
    pub fock: Vec<f64>,
    ring: Vec<f64>,
    miss: Vec<f64>,
    push: Vec<f64>,
    // the density's factor by panels, its product with a column, and `TURN` of those
    root: Vec<f64>,
    x: Vec<f64>,
    z: Vec<f64>,
    // scratch by panels, square, and the matrix that turns to its diagonal
    pc: Vec<f64>,
    pm: Vec<f64>,
    ph: Vec<f64>,
    pq: Vec<f64>,
    a: Vec<f64>,
    /// Each side's functions, and its density alone as a triangle.
    alone: [usize; SIDES],
    kin: [Vec<f64>; SIDES],
    /// Past second order: the kept orbitals, the turned integrals, the amplitudes; and `Left::kept` of each solve of
    /// the last call.
    pub nat: Nat,
    pub each: [[f64; 3]; 7],
    /// Seconds of the rows, the squares, the mean field and second order, for the measurements.
    pub time: [f64; 4],
    /// Seconds of what is past second order.
    pub past: f64,
}

impl Default for Lim4 {
    fn default() -> Self {
        Self::new()
    }
}

/// `v` holds `n` zeros.
fn clear(v: &mut Vec<f64>, n: usize) {
    v.clear();
    v.resize(n, 0.0);
}

/// The solves of a pair: each side alone, the two, then each side's electrons in the functions of both.
const PAIR: [[usize; 2]; 5] = [[1, 1], [2, 2], [3, 3], [3, 1], [3, 2]];
/// 8/19: `2^3 / (3^3 - 2^3)`, the cube rule's share of the last step between the two spaces.
const CUBE: f64 = 8.0 / 19.0;
/// 27/37: `3^3 / (4^3 - 3^3)`, the same share between aug-cc-pVTZ and aug-cc-pVQZ.
const NEXT: f64 = 27.0 / 37.0;

/// What the three add to their pairs, of the numbers `e` of A, B, C, AB, AC, BC and ABC.
fn third(e: impl Fn(usize) -> f64) -> f64 {
    (((((e(6) - e(3)) - e(4)) - e(5)) + e(0)) + e(1)) + e(2)
}

impl Lim4 {
    pub fn new() -> Lim4 {
        Lim4::within(S4L)
    }

    /// A tier with other limits.
    pub fn within(limits: Limits) -> Lim4 {
        let mut k = Lim4 {
            head: Head::default(),
            limits,
            basis: 1,
            reach: 1,
            bar: 0.0,
            field: [0.0; 6],
            light: 0.0,
            tab: tables(limits.order),
            boys: vec![],
            of: vec![],
            kept: vec![],
            given: vec![],
            count: [0; SIDES],
            charge: [[0; SIDE]; SIDES],
            at: [[0.0; 3 * SIDE]; SIDES],
            nuclei: 0,
            zf: [0; NUCLEI],
            zs: [0; NUCLEI],
            r: [0.0; 3 * NUCLEI],
            shells: 0,
            sh: vec![[0; 3]; limits.shells],
            n: 0,
            st: 0,
            n4: 0,
            w: 0,
            nf: 0,
            o: 0,
            v: 0,
            inner: 0,
            touch: vec![0.0; limits.functions],
            blocks: 0,
            bl: vec![[0; 3]; limits.blocks],
            pr: vec![[NONE; 2]; limits.blocks],
            map: vec![NONE; (2 * WIDE) * limits.blocks],
            rows: vec![],
            one: vec![],
            vec: vec![0.0; limits.columns * row(limits.functions)],
            orb: vec![],
            eps: vec![],
            b: vec![0.0; ((limits.filled * limits.columns) * (limits.empty + 3)) & !3],
            len: [0; 8],
            columns: 0,
            looked: 0,
            laid: 0,
            rest: vec![],
            f: vec![0.0; WIDE * limits.columns],
            low: vec![],
            core: vec![],
            d: vec![],
            dp: vec![],
            cross: vec![],
            fock: vec![],
            ring: vec![],
            miss: vec![],
            push: vec![0.0; if limits.sides > 2 { 6 * row(limits.functions) } else { 0 }],
            root: vec![],
            x: vec![0.0; RANK * limits.functions],
            z: vec![0.0; (TURN * RANK) * limits.functions],
            pc: vec![],
            pm: vec![],
            ph: vec![],
            pq: vec![],
            a: vec![],
            alone: [0; SIDES],
            kin: [vec![], vec![], vec![]],
            nat: Nat::within(limits.cluster),
            each: [[0.0; 3]; 7],
            time: [0.0; 4],
            past: 0.0,
        };
        k.init();
        k
    }

    /// `e_init`, `p_init`, `t_init`: no nuclei, no field, every reading 0, stage 0 laid. The space, the reach and the
    /// bar stand.
    pub fn init(&mut self) {
        self.head = Head::default();
        self.field = [0.0; 6];
        self.light = 0.0;
        self.count = [0; SIDES];
        self.len = [0; 8];
        self.nat.clear();
        self.lay_boys();
        self.lay_spaces();
        self.len[0] = self.boys.len();
    }

    /// `b_basis`: 0 is STO-3G, 2 aug-cc-pVTZ, 3 aug-cc-pVQZ where the limits have it, any other number aug-cc-pVDZ;
    /// then `init`.
    pub fn space(&mut self, k: i32) {
        self.basis = if (k >= 0) && ((k as usize) < self.limits.spaces.len()) { k as usize } else { 1 };
        self.init();
    }

    /// `b_reach`: 0 the mean field alone, 1 second order; under 0 it is 0, past 1 it is 1. With amplitudes 2 is CCSD
    /// and 3 CCSD(T), and past 3 it is 3.
    pub fn far(&mut self, k: i32) {
        self.reach = k.clamp(0, if self.limits.cluster[1] > 0 { 3 } else { 1 }) as u32;
    }

    /// `d_bar`: 0 keeps every empty orbital; `k` from 1 to 60 those that hold more than `2^-k` of an electron. Under 0
    /// it is 0, past 60 it is 60.
    pub fn over(&mut self, k: i32) {
        self.bar = if k <= 0 { 0.0 } else { f64::from_bits(((1023 - k.min(60)) as u64) << 52) };
    }

    /// The Boys table: the highest, `F_18` or `F_22`, by its series, then down.
    fn lay_boys(&mut self) {
        let top = self.limits.order + 6;
        clear(&mut self.boys, KNOTS * (top + 1));
        for k in 0..KNOTS {
            let t = (k as f64) * 0.0625;
            let e = exp_k(-t);
            let t2 = t + t;
            let mut term = 1.0 / (((2 * top) + 1) as f64);
            let mut sum = term;
            let mut d = ((2 * top) + 3) as f64;
            while term > (sum * M60) {
                term = term * (t2 / d);
                sum = sum + term;
                d = d + 2.0;
            }
            let o = (top + 1) * k;
            self.boys[o + top] = e * sum;
            let mut m = top;
            while m > 0 {
                self.boys[(o + m) - 1] = ((t2 * self.boys[o + m]) + e) / (((2 * m) - 1) as f64);
                m -= 1;
            }
        }
    }

    /// The spaces after the Boys table: a shell's exponents, then its coefficients. A coefficient takes its
    /// Gaussian's norm, `(2a/pi)^(3/4)` times `(4a)^(l/2)`, and then its function's scale to unit overlap with
    /// itself.
    fn lay_spaces(&mut self) {
        self.kept.clear();
        self.given.clear();
        self.of.clear();
        for space in self.limits.spaces {
            let first = self.kept.len();
            self.of.push([[first, space[0].len()], [first + space[0].len(), space[1].len()], [0; 2]]);
            for shell in space.iter().copied().flatten() {
                self.lay_shell(shell);
            }
        }
        for (s, shells) in self.limits.nitrogen.iter().enumerate() {
            self.of[s][2] = [self.kept.len(), shells.len()];
            for shell in *shells {
                self.lay_shell(shell);
            }
        }
    }

    /// One shell after the last: its row, the start's electrons, its numbers.
    fn lay_shell(&mut self, &(l, nc, np, x, given): &Shell) {
        let o = self.boys.len();
        self.kept.push([l, nc, np, o]);
        self.given.push(given);
        for i in 0..np {
            self.boys.push(x[i]);
        }
        for k in 0..nc {
            let c = o + (np * (k + 1));
            for i in 0..np {
                let a = x[i];
                let u = (a * TWO_PI).sqrt();
                let mut d = x[(np * (k + 1)) + i] * (u * u.sqrt());
                if l == 1 {
                    d = d * (2.0 * a.sqrt());
                } else if l == 2 {
                    d = d * (4.0 * a);
                } else if l == 3 {
                    d = d * ((4.0 * a) * (2.0 * a.sqrt()));
                } else if l == 4 {
                    d = d * ((4.0 * a) * (4.0 * a));
                }
                self.boys.push(d);
            }
            let mut raw = 0.0;
            for i in 0..np {
                for j in 0..np {
                    let p = x[i] + x[j];
                    let q = PI / p;
                    let mut s = q * q.sqrt();
                    for _ in 0..l {
                        s = s / (p + p);
                    }
                    raw = raw + ((self.boys[c + i] * self.boys[c + j]) * s);
                }
            }
            let k = 1.0 / raw.sqrt();
            for i in 0..np {
                self.boys[c + i] = self.boys[c + i] * k;
            }
        }
    }

    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.head.refusals += 1;
        self.head.why = code;
        ret
    }

    /// The charge of a nucleus from its words, or a refusal's code, negative: 1 where they do not close to it, 2
    /// where it is neither hydrogen nor oxygen, nor nitrogen where the limits have its shells. The nucleus's
    /// electrons are as many.
    fn words(&self, z: i32, a: i32) -> i32 {
        let mut c = Closed3::default();
        if c.nucleus(z, a) == 0 {
            return -1;
        }
        let charge = c.q6 / 6;
        if (charge != 1) && (charge != 8) && ((charge != 7) || self.limits.nitrogen.is_empty()) {
            return -2;
        }
        charge
    }

    /// `e_atom` on side 0, `p_atom` on sides 0 and 1, `t_atom` on 0 to 2: `sides` is how many the call knows. The
    /// index of the nucleus on its side, or -1. No call names a side past the limits'.
    pub fn atom(&mut self, sides: i32, side: i32, z: i32, a: i32, x: f64, y: f64, w: f64) -> i32 {
        let charge = self.words(z, a);
        if charge < 0 {
            return self.refuse(-charge, -1);
        }
        if (side < 0) || (side >= sides.min(self.limits.sides as i32)) || (self.count[side as usize] == SIDE) {
            return self.refuse(3, -1);
        }
        if ((x - x) != 0.0) || ((y - y) != 0.0) || ((w - w) != 0.0) {
            return self.refuse(4, -1);
        }
        for s in 0..SIDES {
            for i in 0..self.count[s] {
                let (dx, dy, dz) = (x - self.at[s][3 * i], y - self.at[s][(3 * i) + 1], w - self.at[s][(3 * i) + 2]);
                if (((dx * dx) + (dy * dy)) + (dz * dz)) < CLOSE {
                    return self.refuse(4, -1);
                }
            }
        }
        let s = side as usize;
        let m = self.count[s];
        self.charge[s][m] = charge;
        self.at[s][3 * m] = x;
        self.at[s][(3 * m) + 1] = y;
        self.at[s][(3 * m) + 2] = w;
        self.count[s] += 1;
        self.head.atoms += 1;
        self.head.electrons += charge;
        m as i32
    }

    // ---------------------------------------------------------------- the shells and the pairs of Gaussians

    /// The nuclei, the shells and the sizes of a solve: the sides of `with` give functions, those of `on` their
    /// charge and their electrons. A refusal's code, 5 with no electron and 11 past a limit or with an odd electron,
    /// or 0.
    fn lay_shells(&mut self, with: usize, on: usize) -> i32 {
        let (mut m, mut s, mut n, mut e, mut heavy) = (0, 0, 0, 0, 0);
        for side in 0..SIDES {
            if ((with >> side) & 1) == 0 {
                continue;
            }
            let before = n;
            for i in 0..self.count[side] {
                let z = self.charge[side][i];
                let has = ((on >> side) & 1) == 1;
                self.zf[m] = z;
                self.zs[m] = if has { z } else { 0 };
                for k in 0..3 {
                    self.r[(3 * m) + k] = self.at[side][(3 * i) + k];
                }
                if has {
                    e += z as usize;
                    if z > 1 {
                        heavy += 1;
                    }
                }
                let [first, many] = self.of[self.basis][element(z)];
                for k in first..first + many {
                    if s < self.limits.shells {
                        self.sh[s] = [m, k, n];
                    }
                    s += 1;
                    n += self.kept[k][1] * MANY[self.kept[k][0]];
                }
                m += 1;
            }
            self.alone[side] = n - before;
        }
        if e == 0 {
            return 5;
        }
        self.nuclei = m;
        self.shells = s;
        self.n = n;
        self.st = (n + 1) & !1;
        self.n4 = (n + 3) & !3;
        self.w = row(n);
        let heavy = if self.basis > 0 { heavy } else { 0 };
        (self.nf, self.inner) = if self.limits.light { (0, heavy) } else { (heavy, 0) };
        let full = (e / 2) - self.nf.min(e / 2);
        let most = &self.limits;
        if ((e & 1) == 1)
            || (s > most.shells)
            || (n > most.functions)
            || (full > most.filled)
            || (n > ((full + most.empty) + self.nf))
            || (n > (most.active + self.nf))
        {
            return 11;
        }
        self.o = full;
        self.v = (n - self.nf) - full;
        0
    }

    /// The kind of a pair of shells, and the two as they stand in it: the higher order first, then the one of more
    /// functions along the radius, then `i`.
    fn kind(&self, i: usize, j: usize) -> (usize, usize, usize) {
        let ([li, ci, _, _], [lj, cj, _, _]) = (self.kept[self.sh[i][1]], self.kept[self.sh[j][1]]);
        let over = (lj > li) || ((lj == li) && (cj > ci));
        let want = if over { [lj, li, cj, ci] } else { [li, lj, ci, cj] };
        let mut k = 0;
        while self.tab.kinds[k] != want {
            k += 1;
        }
        if over {
            (k, j, i)
        } else {
            (k, i, j)
        }
    }

    /// The square of the distance between the nuclei of two shells.
    fn apart(&self, a: usize, b: usize) -> f64 {
        let (ca, cb) = (self.sh[a][0], self.sh[b][0]);
        let dx = self.r[3 * ca] - self.r[3 * cb];
        let dy = self.r[(3 * ca) + 1] - self.r[(3 * cb) + 1];
        let dz = self.r[(3 * ca) + 2] - self.r[(3 * cb) + 2];
        ((dx * dx) + (dy * dy)) + (dz * dz)
    }

    /// How many pairs of Gaussians of two shells stand under the end; of one shell with itself, `(i, j <= i)`.
    fn near_pairs(&self, a: usize, b: usize) -> usize {
        let ([_, _, na, xa], [_, _, nb, xb]) = (self.kept[self.sh[a][1]], self.kept[self.sh[b][1]]);
        let r2 = self.apart(a, b);
        let mut k = 0;
        for i in 0..na {
            for j in 0..(if a == b { i + 1 } else { nb }) {
                let (ea, eb) = (self.boys[xa + i], self.boys[xb + j]);
                if ((ea * (eb * (1.0 / (ea + eb)))) * r2) <= END {
                    k += 1;
                }
            }
        }
        k
    }

    /// The triangles of stage 2: the overlap, the kinetic energy, the attraction and the six moments; in a tier of
    /// the light the momentum's fourth power and the contact after them.
    fn triangles(&self) -> usize {
        if self.limits.light {
            11
        } else {
            9
        }
    }

    /// The blocks: the pairs of shells by kind, in a kind by falling count of rows, then as `(i, j <= i)` run; two
    /// neighbours of a kind are a block, and the last of an odd kind stands alone in one. Then stage 1 and the
    /// overlap, the kinetic energy and the six moments of stage 2.
    fn lay_rows(&mut self) {
        // a key a pair, `KEYS` a kind: how many pairs have it, then where each goes
        let mut many = [0usize; KEYS * KINDS.len()];
        for i in 0..self.shells {
            for j in 0..=i {
                let (kind, a, b) = self.kind(i, j);
                many[((KEYS * kind) + (KEYS - 1)) - self.near_pairs(a, b)] += 1;
            }
        }
        let mut next = 0;
        for k in 0..many.len() {
            if (k % KEYS) == 0 {
                next = (next + 1) & !1;
            }
            let c = many[k];
            many[k] = next;
            next += c;
        }
        self.blocks = (next + 1) / 2;
        for b in 0..self.blocks {
            self.pr[b] = [NONE, NONE];
        }
        for i in 0..self.shells {
            for j in 0..=i {
                let (kind, a, b) = self.kind(i, j);
                let nr = self.near_pairs(a, b);
                let key = ((KEYS * kind) + (KEYS - 1)) - nr;
                let p = many[key];
                many[key] += 1;
                self.pr[p / 2][p & 1] = (self.limits.shells * a) + b;
                if (p & 1) == 0 {
                    self.bl[p / 2] = [kind, nr, 0];
                }
            }
        }
        let mut base = 0;
        for b in 0..self.blocks {
            self.bl[b][2] = base;
            base += self.bl[b][1] * (2 * (4 + self.tab.kind[self.bl[b][0]][3]));
        }
        clear(&mut self.rows, base);
        let many = self.triangles() * self.w;
        clear(&mut self.one, many);
        for b in 0..self.blocks {
            for lane in 0..2 {
                self.lay_pair(b, lane);
            }
        }
        self.len[1] = base;
    }

    /// One lane of a block: a pair of shells' rows, a pair of Gaussians each. A row is `p = a + b`, the centre and
    /// the coefficients, each times `K2 / p` and `e^(-ab|AB|^2/p)`; past the pair's last row `p` is 1 and the rest 0.
    fn lay_pair(&mut self, block: usize, lane: usize) {
        let [kind, nr, base] = self.bl[block];
        let [_, _, nfun, ne, gc, ga] = self.tab.kind[kind];
        let wide = 2 * (4 + ne);
        if self.pr[block][lane] == NONE {
            for f in 0..nfun {
                self.map[(((2 * WIDE) * block) + (2 * f)) + lane] = NONE;
            }
            for r in 0..nr {
                self.rows[(base + (r * wide)) + lane] = 1.0;
            }
            return;
        }
        let (a, b) = (self.pr[block][lane] / self.limits.shells, self.pr[block][lane] % self.limits.shells);
        let ([ca, ka, fa], [cb, kb, fb]) = (self.sh[a], self.sh[b]);
        let ([la, nca, na, xa], [lb, ncb, nb, xb]) = (self.kept[ka], self.kept[kb]);
        let (wa, wb) = (MANY[la], MANY[lb]);
        for f in 0..nfun {
            // a function: its two shells' functions along the radius, then their components
            let (q, c) = (f / (wa * wb), f % (wa * wb));
            let (i, j) = ((fa + ((q / ncb) * wa)) + (c / wb), (fb + ((q % ncb) * wb)) + (c % wb));
            self.map[(((2 * WIDE) * block) + (2 * f)) + lane] = place(i, j);
        }
        let (ra, rb) = (
            [self.r[3 * ca], self.r[(3 * ca) + 1], self.r[(3 * ca) + 2]],
            [self.r[3 * cb], self.r[(3 * cb) + 1], self.r[(3 * cb) + 2]],
        );
        let ab = [ra[0] - rb[0], ra[1] - rb[1], ra[2] - rb[2]];
        let r2 = self.apart(a, b);
        // e[ORDERS (LINE d + POW i + j) + t]: the Hermite numbers of x^i on the first and x^j on the second along the
        // axis d
        let mut e = [0.0f64; ORDERS * (3 * LINE)];
        // 3 LINE a kind, LINE an axis, POW i + j: the overlap, the kinetic energy, the first moment, the second, and
        // in a tier of the light the fourth derivative
        let mut u = [0.0f64; 5 * (3 * LINE)];
        // WIDE a kind: the overlap, the kinetic energy, the six moments, the momentum's fourth power
        let mut sum = [0.0f64; 9 * WIDE];
        let light = self.limits.light;
        let mut geo = [0.0f64; WIDE * PAIRED];
        let mut r = 0;
        for i in 0..na {
            for j in 0..(if a == b { i + 1 } else { nb }) {
                let (ea, eb) = (self.boys[xa + i], self.boys[xb + j]);
                let p = ea + eb;
                let ip = 1.0 / p;
                let t = (ea * (eb * ip)) * r2;
                if !(t <= END) {
                    continue;
                }
                let h = 0.5 * ip;
                let cc = (K2 * ip) * exp_k(-t);
                let o = (base + (r * wide)) + lane;
                self.rows[o] = p;
                for d in 0..3 {
                    let pa = -((eb * ip) * ab[d]);
                    let pb = (ea * ip) * ab[d];
                    let c = ra[d] + pa;
                    self.rows[(o + 2) + (2 * d)] = c;
                    self.lay_axis(&mut e, &mut u, d, la, lb, pa, pb, c, eb, h);
                }
                // the coefficients of the shells' components, without their factors along the radius
                let s0 = KS * ip.sqrt();
                let mut n0 = 0;
                let mut f0 = 0;
                for ma in FROM[la]..FROM[la] + wa {
                    for mb in FROM[lb]..FROM[lb] + wb {
                        let mut s = [0.0f64; 9];
                        for k in n0..n0 + (self.tab.count[gc + f0] as usize) {
                            geo[k] = 0.0;
                        }
                        for ta in 0..TERMS[ma] {
                            for tb in 0..TERMS[mb] {
                                let c = FACTOR[ma][ta] * FACTOR[mb][tb];
                                let x = (POW * POWER[ma][3 * ta]) + POWER[mb][3 * tb];
                                let y = LINE + ((POW * POWER[ma][(3 * ta) + 1]) + POWER[mb][(3 * tb) + 1]);
                                let z = (2 * LINE) + ((POW * POWER[ma][(3 * ta) + 2]) + POWER[mb][(3 * tb) + 2]);
                                for k in n0..n0 + (self.tab.count[gc + f0] as usize) {
                                    let q = self.tab.herm[self.tab.at[ga + k] as usize];
                                    let ex = e[(ORDERS * x) + (q[0] as usize)];
                                    let ey = e[(ORDERS * y) + (q[1] as usize)];
                                    let ez = e[(ORDERS * z) + (q[2] as usize)];
                                    geo[k] = geo[k] + (c * ((ex * ey) * ez));
                                }
                                let u = |k: usize, p: usize| u[(k * (3 * LINE)) + p];
                                let (sx, sy, sz) = (u(0, x), u(0, y), u(0, z));
                                let (yz, xz, xy) = (sy * sz, sx * sz, sx * sy);
                                s[0] = s[0] + (c * (sx * yz));
                                s[1] = s[1] + (c * (((u(1, x) * yz) + (u(1, y) * xz)) + (u(1, z) * xy)));
                                s[2] = s[2] + (c * (u(2, x) * yz));
                                s[3] = s[3] + (c * (u(2, y) * xz));
                                s[4] = s[4] + (c * (u(2, z) * xy));
                                s[5] = s[5] + (c * (u(3, x) * yz));
                                s[6] = s[6] + (c * (u(3, y) * xz));
                                s[7] = s[7] + (c * (u(3, z) * xy));
                                if light {
                                    // the fourth derivative along each axis, and the motions of two axes eight times
                                    let (kx, ky, kz) = (u(1, x), u(1, y), u(1, z));
                                    let own = ((u(4, x) * yz) + (u(4, y) * xz)) + (u(4, z) * xy);
                                    let two = ((kx * ky) * sz) + (((kx * kz) * sy) + ((ky * kz) * sx));
                                    s[8] = s[8] + (c * (own + (8.0 * two)));
                                }
                            }
                        }
                        // the factors along the radius; two Gaussians of one shell stand for both of their orders
                        for qa in 0..nca {
                            for qb in 0..ncb {
                                let mut c =
                                    self.boys[(xa + (na * (qa + 1))) + i] * self.boys[(xb + (nb * (qb + 1))) + j];
                                if (a == b) && (i != j) {
                                    c = c
                                        + (self.boys[(xa + (na * (qa + 1))) + j]
                                            * self.boys[(xb + (nb * (qb + 1))) + i]);
                                }
                                let c = c * cc;
                                let q = (qa * ncb) + qb;
                                let m = q * (ne / (nca * ncb));
                                for k in n0..n0 + (self.tab.count[gc + f0] as usize) {
                                    self.rows[(o + 8) + (2 * (m + k))] = c * geo[k];
                                }
                                let f = (q * (wa * wb)) + f0;
                                let c = c * s0;
                                for k in 0..if light { 9 } else { 8 } {
                                    sum[(WIDE * k) + f] = sum[(WIDE * k) + f] + (c * s[k]);
                                }
                            }
                        }
                        n0 += self.tab.count[gc + f0] as usize;
                        f0 += 1;
                    }
                }
                r += 1;
            }
        }
        while r < nr {
            self.rows[(base + (r * wide)) + lane] = 1.0;
            r += 1;
        }
        for f in 0..nfun {
            let m = self.map[(((2 * WIDE) * block) + (2 * f)) + lane];
            for k in 0..8 {
                // the third matrix is the attraction's
                let o = if k < 2 { k } else { k + 1 };
                self.one[(o * self.w) + m] = sum[(WIDE * k) + f];
            }
            if light {
                self.one[(9 * self.w) + m] = sum[(WIDE * 8) + f];
            }
        }
    }

    /// One axis of a pair of Gaussians: `e` by the two steps `E(i + 1, j; t) = h E(t - 1) + pa E(t) + (t + 1) E(t +
    /// 1)` and the same in `j` with `pb`, to `la` and `lb + 2`; then the overlap, the kinetic energy, whose third
    /// power the head tells of, and the two moments. A tier of the light goes to `lb + 4` and forms the fourth
    /// derivative of `x^j exp(-b x^2)` on the second shell: with `B = 2b`, `((3 BB) (2jj + 2j + 1)) E_j - (((BB) B)
    /// (4j + 6)) E_(j+2) + ((BB)(BB)) E_(j+4) - (B (2j (j - 1)(2j - 1))) E_(j-2) + (j (j - 1)(j - 2)(j - 3))
    /// E_(j-4)`, a term after another in that order, the last two from `j = 2` and `j = 4` on.
    #[allow(clippy::too_many_arguments)]
    fn lay_axis(
        &self,
        e: &mut [f64; ORDERS * (3 * LINE)],
        u: &mut [f64; 5 * (3 * LINE)],
        d: usize,
        la: usize,
        lb: usize,
        pa: f64,
        pb: f64,
        c: f64,
        eb: f64,
        h: f64,
    ) {
        let of = |i: usize, j: usize| ORDERS * ((LINE * d) + ((POW * i) + j));
        e[of(0, 0)] = 1.0;
        let light = self.limits.light;
        for i in 0..=la {
            for j in 0..=lb + if light { 4 } else { 2 } {
                if (i + j) == 0 {
                    continue;
                }
                let (from, s) = if j == 0 { (of(i - 1, 0), pa) } else { (of(i, j - 1), pb) };
                let to = of(i, j);
                e[to] = (s * e[from]) + e[from + 1];
                for t in 1..=i + j {
                    e[to + t] =
                        ((h * e[(from + t) - 1]) + (s * e[from + t])) + (((t + 1) as f64) * e[(from + t) + 1]);
                }
            }
        }
        for i in 0..=la {
            for j in 0..=lb {
                let k = of(i, j);
                let q = k / ORDERS;
                let b2 = eb + eb;
                let mut t = ((b2 * (((2 * j) + 1) as f64)) * 0.5) * e[k];
                t = t - (((b2 * b2) * 0.5) * e[of(i, j + 2)]);
                if j > 1 {
                    // j (j - 1) / 2; the tiers without g shells have 1 at 3 as well, and their bits stand
                    let share = if self.limits.order > 12 { (j * (j - 1)) / 2 } else { 1 };
                    t = t - ((share as f64) * e[of(i, j - 2)]);
                }
                u[q] = e[k];
                u[(3 * LINE) + q] = t;
                u[(6 * LINE) + q] = e[k + 1] + (c * e[k]);
                u[(9 * LINE) + q] = (2.0 * e[k + 2]) + (((2.0 * c) * e[k + 1]) + (((c * c) + h) * e[k]));
                if light {
                    let b4 = b2 * b2;
                    let mut f = ((3.0 * b4) * ((((2 * j) * j) + ((2 * j) + 1)) as f64)) * e[k];
                    f = f - (((b4 * b2) * (((4 * j) + 6) as f64)) * e[of(i, j + 2)]);
                    f = f + ((b4 * b4) * e[of(i, j + 4)]);
                    if j > 1 {
                        f = f - ((b2 * ((((2 * j) * (j - 1)) * ((2 * j) - 1)) as f64)) * e[of(i, j - 2)]);
                    }
                    if j > 3 {
                        f = f + (((((j * (j - 1)) * (j - 2)) * (j - 3)) as f64) * e[of(i, j - 4)]);
                    }
                    u[(12 * LINE) + q] = f;
                }
            }
        }
    }

    // ---------------------------------------------------------------- the integrals

    /// The Boys table and the numbers of a knot.
    #[inline(always)]
    fn knots(&self) -> (&[f64], usize) {
        (&self.boys, self.limits.order + 7)
    }

    /// Each function at the nucleus `c`: a shell's sum of its Gaussians there, a coefficient times `e^(-a r^2)` from
    /// 0 on, times the component's sum of its terms, a factor times the powers of the three distances, each power by
    /// its multiplications from 1.
    fn lay_touch(&mut self, c: usize) {
        for s in 0..self.shells {
            let [m, k, first] = self.sh[s];
            let [l, nc, np, x] = self.kept[k];
            let d = [
                self.r[3 * c] - self.r[3 * m],
                self.r[(3 * c) + 1] - self.r[(3 * m) + 1],
                self.r[(3 * c) + 2] - self.r[(3 * m) + 2],
            ];
            let r2 = ((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]);
            for q in 0..nc {
                let mut radial = 0.0;
                for i in 0..np {
                    radial = radial + (self.boys[(x + (np * (q + 1))) + i] * exp_k(-(self.boys[x + i] * r2)));
                }
                for f in 0..MANY[l] {
                    let ma = FROM[l] + f;
                    let mut sum = 0.0;
                    for t in 0..TERMS[ma] {
                        let mut p = [1.0f64; 3];
                        for a in 0..3 {
                            for _ in 0..POWER[ma][(3 * t) + a] {
                                p[a] = p[a] * d[a];
                            }
                        }
                        sum = sum + (FACTOR[ma][t] * ((p[0] * p[1]) * p[2]));
                    }
                    self.touch[(first + (q * MANY[l])) + f] = radial * sum;
                }
            }
        }
    }

    /// The attraction to the nuclei that have their charge, stage 2's third matrix; and the one-electron numbers with
    /// the field in them, an electron's charge -1: `T + V + F r + (G / 2) r^2`. In a tier of the light the contact
    /// stands as the eleventh matrix, `sum of Z phi(A) phi(A)^T` over the nuclei that have their charge, rising, and
    /// the one-electron numbers gain the share times `(MASS P) + (CONTACT C)`.
    fn lay_pull(&mut self) {
        let mut r = [V2::both(0.0); FOUR];
        for b in 0..self.blocks {
            let [kind, nr, base] = self.bl[b];
            let [l, _, nfun, ne, gc, ga] = self.tab.kind[kind];
            let wide = 2 * (4 + ne);
            let mut x = [V2::both(0.0); WIDE];
            for c in 0..self.nuclei {
                if self.zs[c] == 0 {
                    continue;
                }
                let th = V2::both(-((self.zs[c] as f64) * KV));
                let at = [V2::both(self.r[3 * c]), V2::both(self.r[(3 * c) + 1]), V2::both(self.r[(3 * c) + 2])];
                for q in 0..nr {
                    let row = &self.rows[base + (q * wide)..base + ((q + 1) * wide)];
                    let d = [V2::at(row, 2) - at[0], V2::at(row, 4) - at[1], V2::at(row, 6) - at[2]];
                    hermite(self.knots(), &self.tab.rec, l, V2::at(row, 0), &d, th, &mut r);
                    let mut k = 0;
                    for f in 0..nfun {
                        for _ in 0..self.tab.count[gc + f] {
                            x[f] = x[f] + (V2::at(row, 8 + (2 * k)) * r[self.tab.at[ga + k] as usize]);
                            k += 1;
                        }
                    }
                }
            }
            for f in 0..nfun {
                for lane in 0..2 {
                    let m = self.map[(((2 * WIDE) * b) + (2 * f)) + lane];
                    if m != NONE {
                        self.one[(2 * self.w) + m] = if lane == 0 { x[f].lo() } else { x[f].hi() };
                    }
                }
            }
        }
        let light = self.limits.light;
        if light {
            let (n, w) = (self.n, self.w);
            for c in 0..self.nuclei {
                if self.zs[c] == 0 {
                    continue;
                }
                self.lay_touch(c);
                let z = self.zs[c] as f64;
                for i in 0..n {
                    let zi = z * self.touch[i];
                    for j in 0..=i {
                        let m = ((10 * w) + row(i)) + j;
                        self.one[m] = self.one[m] + (zi * self.touch[j]);
                    }
                }
            }
        }
        self.len[2] = self.triangles() * self.w;
        clear(&mut self.core, self.w);
        for m in 0..self.w {
            let one = |k: usize| self.one[(k * self.w) + m];
            let mut s = one(1) + one(2);
            for k in 0..3 {
                s = s + (self.field[k] * one(3 + k));
            }
            for k in 0..3 {
                s = s + ((0.5 * self.field[3 + k]) * one(6 + k));
            }
            if light {
                s = s + (self.light * ((MASS * one(9)) + (CONTACT * one(10))));
            }
            self.core[m] = s;
        }
    }

    /// Stage 3, the repulsion's columns: `(ij|kl)` is the sum over them of a column's `(ij)` by its `(kl)`. While the
    /// largest number of a pair of functions with itself is over `BAR`, its pair of shells is taken. That pair's own
    /// square says which of its members will stand over `low` and in which order; those columns alone are formed. The
    /// code 14 past the limit of them, or 0.
    fn lay_squares(&mut self) -> i32 {
        let (w, wide) = (self.w, self.limits.columns);
        let mut acc = [V2::both(0.0); WIDE * WIDE];
        let mut x = vec![V2::both(0.0); PAIRED * WIDE];
        self.columns = 0;
        self.looked = 0;
        clear(&mut self.rest, w);
        for bi in 0..self.blocks {
            let nf = self.tab.kind[self.bl[bi][0]][2];
            for lane in 0..2 {
                if self.pr[bi][lane] == NONE {
                    continue;
                }
                self.meet(bi, lane, bi, &[true; WIDE], &mut x, &mut acc);
                // two functions that change places have one place; the first one stands
                for f in (0..nf).rev() {
                    let v = acc[(f * nf) + f];
                    let m = self.map[(((2 * WIDE) * bi) + (2 * f)) + lane];
                    self.rest[m] = if lane == 0 { v.lo() } else { v.hi() };
                }
            }
        }
        loop {
            // the largest that is left, the first where two are equal
            let (mut best, mut bi, mut lane) = (0.0, 0, 0);
            for b in 0..self.blocks {
                for l in 0..2 {
                    if self.pr[b][l] == NONE {
                        continue;
                    }
                    for f in 0..self.tab.kind[self.bl[b][0]][2] {
                        let v = self.rest[self.map[(((2 * WIDE) * b) + (2 * f)) + l]];
                        if v > best {
                            (best, bi, lane) = (v, b, l);
                        }
                    }
                }
            }
            if !(best > self.limits.least) {
                self.len[3] = self.columns * w;
                return 0;
            }
            let part = best * 0.01;
            let low = if self.limits.least > part { self.limits.least } else { part };
            // the members over it, each place once
            let nf = self.tab.kind[self.bl[bi][0]][2];
            let (mut of, mut at, mut want, mut nc) = ([0usize; WIDE], [0usize; WIDE], [false; WIDE], 0);
            for f in 0..nf {
                let m = self.map[(((2 * WIDE) * bi) + (2 * f)) + lane];
                if (self.rest[m] > low) && !at[..nc].contains(&m) {
                    (of[nc], at[nc], want[f]) = (f, m, true);
                    nc += 1;
                }
            }
            self.looked += nc;
            let nk = self.columns;
            for c in 0..nc {
                for k in 0..nk {
                    self.f[(c * wide) + k] = self.vec[(k * w) + at[c]];
                }
            }
            // what is left of the members with each other, and the order in which it is taken off
            self.meet(bi, lane, bi, &want, &mut x, &mut acc);
            let mut g = [[0.0f64; WIDE]; WIDE];
            for c in 0..nc {
                for e in 0..nc {
                    let v = acc[(of[c] * nf) + of[e]];
                    let mut s = if lane == 0 { v.lo() } else { v.hi() };
                    let (x, y) = (&self.f[c * wide..(c * wide) + nk], &self.f[e * wide..(e * wide) + nk]);
                    for k in 0..nk {
                        s = s - (x[k] * y[k]);
                    }
                    g[c][e] = s;
                }
            }
            let (mut h, mut out) = ([0.0f64; WIDE], [false; WIDE]);
            for c in 0..nc {
                h[c] = self.rest[at[c]];
            }
            let (mut pick, mut np) = ([0usize; WIDE], 0);
            loop {
                let mut b = NONE;
                for c in 0..nc {
                    if !out[c] && ((b == NONE) || (h[c] > h[b])) {
                        b = c;
                    }
                }
                if (b == NONE) || !(h[b] > low) {
                    break;
                }
                (out[b], pick[np]) = (true, b);
                np += 1;
                let s = 1.0 / h[b].sqrt();
                let mut v = [0.0f64; WIDE];
                for c in 0..nc {
                    if !out[c] {
                        v[c] = g[b][c] * s;
                        h[c] = over(h[c] - (v[c] * v[c]));
                    }
                }
                for c in 0..nc {
                    for e in 0..nc {
                        if !out[c] && !out[e] {
                            g[c][e] = g[c][e] - (v[c] * v[e]);
                        }
                    }
                }
            }
            if (nk + np) > wide {
                return 14;
            }
            // the picked columns, as the integrals have them; the last one written is the one that stands
            want = [false; WIDE];
            for p in 0..np {
                want[of[pick[p]]] = true;
            }
            for bj in 0..self.blocks {
                self.meet(bi, lane, bj, &want, &mut x, &mut acc);
                let nfj = self.tab.kind[self.bl[bj][0]][2];
                for p in 0..np {
                    let y = &mut self.vec[(nk + p) * w..((nk + p) + 1) * w];
                    for g in 0..nfj {
                        let v = acc[(of[pick[p]] * nfj) + g];
                        y[self.map[((2 * WIDE) * bj) + (2 * g)]] = v.lo();
                        let m = self.map[(((2 * WIDE) * bj) + (2 * g)) + 1];
                        if m != NONE {
                            y[m] = v.hi();
                        }
                    }
                }
            }
            for p in 0..np {
                for i in (0..self.n).step_by(2) {
                    self.vec[((nk + p) * w) + ((row(i) + i) + 1)] = 0.0;
                }
            }
            // less the squares that stand
            let (kept, new) = self.vec.split_at_mut(nk * w);
            take(kept, nk, w, (&self.f, wide), &pick[..np], new);
            for p in 0..np {
                let m = at[pick[p]];
                let (y, later) = new[p * w..].split_at_mut(w);
                let s = 1.0 / self.rest[m].sqrt();
                for (v, d) in y.iter_mut().zip(self.rest.iter_mut()) {
                    *v = *v * s;
                    *d = over(*d - (*v * *v));
                }
                self.rest[m] = 0.0;
                for q in p + 1..np {
                    let g = y[at[pick[q]]];
                    for (x, v) in later[((q - p) - 1) * w..(q - p) * w].iter_mut().zip(y.iter()) {
                        *x = *x - (g * *v);
                    }
                }
            }
            self.columns += np;
        }
    }

    /// The repulsion in full, `w` rows of `w`, `(ij|kl)` by `meet`, for the last solve's functions. L0 reads it; the
    /// kernel has no such call.
    pub fn in_full(&self) -> Vec<f64> {
        let w = self.w;
        let mut out = vec![0.0; w * w];
        self.each_four(&vec![true; w], |i, j, v| out[(i * w) + j] = v);
        out
    }

    /// The repulsion between the pairs of functions whose places `kept` holds: each two places and their number.
    pub fn each_four(&self, kept: &[bool], mut put: impl FnMut(usize, usize, f64)) {
        let mut acc = [V2::both(0.0); WIDE * WIDE];
        let mut x = vec![V2::both(0.0); PAIRED * WIDE];
        let place = |b: usize, f: usize, lane: usize| self.map[(((2 * WIDE) * b) + (2 * f)) + lane];
        let many = |b: usize| self.tab.kind[self.bl[b][0]][2];
        let holds = |b: usize, lane: usize| (0..many(b)).any(|f| kept[place(b, f, lane)]);
        for bi in 0..self.blocks {
            for lane in (0..2).filter(|&l| (self.pr[bi][l] != NONE) && holds(bi, l)) {
                for bj in (0..self.blocks).filter(|&b| (0..2).any(|l| (self.pr[b][l] != NONE) && holds(b, l))) {
                    let nfj = many(bj);
                    self.meet(bi, lane, bj, &[true; WIDE], &mut x, &mut acc);
                    for (f, g) in (0..many(bi) * nfj).map(|x| (x / nfj, x % nfj)) {
                        let (i, v) = (place(bi, f, lane), acc[(f * nfj) + g]);
                        for (l, v) in [v.lo(), v.hi()].into_iter().enumerate() {
                            let j = place(bj, g, l);
                            if (j != NONE) && kept[i] && kept[j] {
                                put(i, j, v);
                            }
                        }
                    }
                }
            }
        }
    }

    /// The shells, the rows and the one-electron numbers of all the nuclei, without a solve; a refusal's code, or 0.
    /// H0 reads them; the kernel has no such call.
    pub fn lay_numbers(&mut self) -> i32 {
        let here = (0..SIDES).filter(|&s| self.count[s] > 0).map(|s| 1 << s).sum();
        let code = self.lay_shells(here, here);
        if code == 0 {
            self.lay_rows();
            self.lay_pull();
        }
        code
    }

    /// One pair of shells, a lane of the block `bi`, against the two of the block `bj`, one a lane. For each row of
    /// the first: the sum over the second's rows of `R` by the second's coefficients, by the first's Hermite places
    /// and the second's functions; then that by the first's coefficients, the odd orders with their sign turned, for
    /// the first's functions that `want` holds.
    #[inline(never)]
    #[allow(clippy::too_many_arguments)]
    fn meet(
        &self,
        bi: usize,
        lane: usize,
        bj: usize,
        want: &[bool; WIDE],
        x: &mut [V2],
        acc: &mut [V2; WIDE * WIDE],
    ) {
        let ([ki, nri, basei], [kj, nrj, basej]) = (self.bl[bi], self.bl[bj]);
        let ([li, nt, nfi, nei, gci, gai], [lj, _, nfj, nej, gcj, gaj]) = (self.tab.kind[ki], self.tab.kind[kj]);
        let (widei, widej) = (2 * (4 + nei), 2 * (4 + nej));
        let m = li + lj;
        for v in acc[..nfi * nfj].iter_mut() {
            *v = V2::both(0.0);
        }
        let (counti, countj) = (&self.tab.count[gci..gci + nfi], &self.tab.count[gcj..gcj + nfj]);
        let (ati, atj) = (&self.tab.at[gai..gai + nei], &self.tab.at[gaj..gaj + nej]);
        let mut r = [V2::both(0.0); FOUR];
        let places = self.tab.places;
        for a in 0..nri {
            let bra = &self.rows[(basei + (a * widei)) + lane..];
            let p = V2::both(bra[0]);
            let at = [V2::both(bra[2]), V2::both(bra[4]), V2::both(bra[6])];
            for v in x[..nt * nfj].iter_mut() {
                *v = V2::both(0.0);
            }
            for row in self.rows[basej..basej + (nrj * widej)].chunks_exact(widej) {
                let q = V2::at(row, 0);
                let s = V2::both(1.0) / (p + q);
                let d = [V2::at(row, 2) - at[0], V2::at(row, 4) - at[1], V2::at(row, 6) - at[2]];
                hermite(self.knots(), &self.tab.rec, m, (p * q) * s, &d, s.sqrt(), &mut r);
                for t in 0..nt {
                    let mut k = 0;
                    for g in 0..nfj {
                        let mut v = x[(t * nfj) + g];
                        for _ in 0..countj[g] {
                            let to = self.tab.add[(places * (atj[k] as usize)) + t] as usize;
                            v = v + (V2::at(row, 8 + (2 * k)) * r[to]);
                            k += 1;
                        }
                        x[(t * nfj) + g] = v;
                    }
                }
            }
            let mut k = 0;
            for f in 0..nfi {
                if !want[f] {
                    k += counti[f] as usize;
                    continue;
                }
                for _ in 0..counti[f] {
                    let t = ati[k] as usize;
                    // the places of order 1, of order 3, of order 5 and of order 7
                    let odd = ((t > 0) && (t < 4))
                        || ((t > 9) && (t < 20))
                        || ((t > 34) && (t < 56))
                        || ((t > 83) && (t < 120));
                    let c = bra[8 + (2 * k)];
                    let c = V2::both(if odd { -c } else { c });
                    for g in 0..nfj {
                        acc[(f * nfj) + g] = acc[(f * nfj) + g] + (c * x[(t * nfj) + g]);
                    }
                    k += 1;
                }
            }
        }
    }

    // ---------------------------------------------------------------- the mean field

    /// Cholesky's factor of the overlap, by panels, and the rows of its inverse, the first orthonormal set. False
    /// where a pivot stands under 1e-8.
    fn lay_factor(&mut self) -> bool {
        let (n, st, n4) = (self.n, self.st, self.n4);
        clear(&mut self.low, n4 * n4);
        clear(&mut self.orb, n * st);
        // the factor by rows, in the region that the levels take after it
        clear(&mut self.a, n * st);
        for i in 0..n {
            for j in 0..i {
                let mut s = self.one[place(i, j)];
                for k in 0..j {
                    s = s - (self.a[(i * st) + k] * self.a[(j * st) + k]);
                }
                self.a[(i * st) + j] = s / self.a[(j * st) + j];
            }
            let mut d = self.one[place(i, i)];
            for k in 0..i {
                d = d - (self.a[(i * st) + k] * self.a[(i * st) + k]);
            }
            if !(d >= PIVOT) {
                return false;
            }
            let r = d.sqrt();
            self.a[(i * st) + i] = r;
            self.orb[(i * st) + i] = 1.0;
            for k in 0..i {
                let v = self.a[(i * st) + k];
                for m in 0..=k {
                    self.orb[(i * st) + m] = self.orb[(i * st) + m] - (v * self.orb[(k * st) + m]);
                }
            }
            for m in 0..=i {
                self.orb[(i * st) + m] = self.orb[(i * st) + m] / r;
            }
            for k in 0..=i {
                self.low[panel(i, k, n4)] = self.a[(i * st) + k];
            }
        }
        true
    }

    /// The density of the filled orbitals and the frozen, twice each: `d` square, `dp` a triangle that holds a pair
    /// of two functions twice.
    fn lay_density(&mut self) {
        let (n, st) = (self.n, self.st);
        for i in 0..n {
            for j in 0..=i {
                let mut s = 0.0;
                for p in 0..self.nf + self.o {
                    s = s + (self.orb[(p * st) + i] * self.orb[(p * st) + j]);
                }
                self.put_density(i, j, s + s);
            }
        }
    }

    fn put_density(&mut self, i: usize, j: usize, s: f64) {
        self.d[(i * self.st) + j] = s;
        self.d[(j * self.st) + i] = s;
        self.dp[row(i) + j] = if i == j { s } else { s + s };
    }

    /// The first density. One side alone: each function takes what the space gives it. Sides together: each side's
    /// own density beside the others'. A side without its electrons takes none.
    fn lay_start(&mut self, with: usize, on: usize) {
        let together = (with & (with - 1)) != 0;
        self.d.iter_mut().for_each(|v| *v = 0.0);
        self.dp.iter_mut().for_each(|v| *v = 0.0);
        if !together {
            for s in 0..self.shells {
                let [_, k, first] = self.sh[s];
                let [l, nc, _, _] = self.kept[k];
                for f in 0..nc * MANY[l] {
                    self.put_density(first + f, first + f, self.given[k][f / MANY[l]]);
                }
            }
            return;
        }
        let mut o = 0;
        for side in 0..SIDES {
            if ((with >> side) & 1) == 0 {
                continue;
            }
            if ((on >> side) & 1) == 1 {
                for i in 0..self.alone[side] {
                    for j in 0..=i {
                        self.put_density(o + i, o + j, self.kin[side][row(i) + j]);
                    }
                }
            }
            o += self.alone[side];
        }
    }

    /// The mean field's matrix, a triangle: the one-electron numbers, the repulsion by the density, less half the
    /// exchange. A column `L` of the repulsion adds `L (L . D)` to the first and `(L R)(L R)^T` to the second, `R`
    /// the density's own factor; `TURN` columns go to one product.
    #[inline(never)]
    fn lay_fock(&mut self) {
        let (n, n4, w) = (self.n, self.n4, self.w);
        let r = self.lay_root();
        let r4 = (r + 3) & !3;
        self.fock.copy_from_slice(&self.core);
        self.cross.iter_mut().for_each(|v| *v = 0.0);
        let mut k = 0;
        while k < self.columns {
            let many = (self.columns - k).min(TURN);
            let nz = many * r;
            for q in 0..many {
                let l = &self.vec[(k + q) * w..((k + q) + 1) * w];
                let g = dot(l, &self.dp);
                for m in 0..w {
                    self.fock[m] = self.fock[m] + (g * l[m]);
                }
                spread(l, n, n4, &mut self.pm);
                product(&self.root, n4, &self.pm, n4, n, r, n, false, &mut self.x);
                // the rows of `L R` under those of the columns before, without the tile's empty ones
                for c in (0..n).step_by(4) {
                    let o = (c * nz) + ((q * r) * 4);
                    self.z[o..o + (4 * r)].copy_from_slice(&self.x[c * r4..(c * r4) + (4 * r)]);
                }
            }
            product(&self.z, nz, &self.z, nz, nz, n, n, true, &mut self.ph);
            for (s, v) in self.cross.iter_mut().zip(&self.ph) {
                *s = *s + *v;
            }
            k += many;
        }
        for i in 0..n {
            for j in 0..=i {
                let m = row(i) + j;
                self.fock[m] = self.fock[m] - (0.5 * self.cross[panel(i, j, n4)]);
            }
        }
    }

    /// `R` by panels with `R R^T` the density: Cholesky's factor of it, the largest number first, the first where two
    /// are equal, until none is over `2^-46`. Its columns.
    fn lay_root(&mut self) -> usize {
        let (n, st, n4) = (self.n, self.st, self.n4);
        self.a.copy_from_slice(&self.d[..n * st]);
        self.root.iter_mut().for_each(|v| *v = 0.0);
        let mut r = 0;
        while r < RANK {
            let (mut best, mut at) = (M46, NONE);
            for i in 0..n {
                if self.a[(i * st) + i] > best {
                    best = self.a[(i * st) + i];
                    at = i;
                }
            }
            if at == NONE {
                break;
            }
            let s = 1.0 / best.sqrt();
            let mut v = vec![0.0f64; n];
            for i in 0..n {
                v[i] = self.a[(i * st) + at] * s;
                self.root[panel(i, r, n4)] = v[i];
            }
            for i in 0..n {
                for j in 0..n {
                    self.a[(i * st) + j] = self.a[(i * st) + j] - (v[i] * v[j]);
                }
            }
            r += 1;
        }
        r
    }

    /// A pair or the three in the three's functions starts from the matrices that its parts settled on, of which the
    /// repulsion's share is kept in `push`: a pair's is the sum of its two waters', the three's the sum of the three
    /// pairs' less that of the three waters'.
    fn lay_sum(&mut self, part: usize) {
        let w = self.w;
        for m in 0..w {
            let p = |k: usize| self.push[(k * w) + m];
            let s = match part {
                3 => p(0) + p(1),
                4 => p(0) + p(2),
                5 => p(1) + p(2),
                _ => ((p(3) + p(4)) + p(5)) - ((p(0) + p(1)) + p(2)),
            };
            self.fock[m] = self.core[m] + s;
        }
    }

    /// `out = C f C^T` by panels, the first `m` rows and columns whole: `f` a triangle over the functions, `C` the
    /// orbitals from the first.
    fn lay_turned(&mut self, f: usize) {
        let (n, st, n4) = (self.n, self.st, self.n4);
        for i in 0..n {
            for j in 0..=i {
                let v = if f == NONE { self.fock[row(i) + j] } else { self.ring[(f * self.w) + (row(i) + j)] };
                self.pm[panel(i, j, n4)] = v;
                self.pm[panel(j, i, n4)] = v;
            }
            for p in 0..n {
                self.pc[panel(i, p, n4)] = self.orb[(p * st) + i];
            }
        }
        product(&self.pm, n4, &self.pc, n4, n, n, n, false, &mut self.ph);
        product(&self.ph, n4, &self.pc, n4, n, n, n, false, &mut self.pq);
    }

    /// The matrix over the orbitals turned to its diagonal, the orbitals with it; then the lowest first. `eps` holds
    /// the levels.
    fn lay_levels(&mut self) {
        let (n, st, n4) = (self.n, self.st, self.n4);
        self.a.iter_mut().for_each(|v| *v = 0.0);
        for i in 0..n {
            for j in 0..=i {
                let v = self.pq[panel(i, j, n4)];
                self.a[(i * st) + j] = v;
                self.a[(j * st) + i] = v;
            }
        }
        jacobi(&mut self.a, &mut self.orb, n, st, M80);
        for i in 0..n {
            self.eps[i] = self.a[(i * st) + i];
        }
        // the lowest first; the rows between move down one place, so that equal ones keep their order
        for i in 0..n {
            let mut best = i;
            for j in i + 1..n {
                if self.eps[j] < self.eps[best] {
                    best = j;
                }
            }
            while best > i {
                self.eps.swap(best, best - 1);
                for m in 0..st {
                    self.orb.swap((best * st) + m, ((best - 1) * st) + m);
                }
                best -= 1;
            }
        }
    }

    /// The mean field: stages 4 and 6 and the energy without the nuclei. The residual of a step is the block of its
    /// matrix between the filled orbitals and the empty, turned to the first orthonormal set, and the next matrix is
    /// the sum of the last eight whose residuals sum to the shortest. `part` is the part of a three, or `NONE`: its
    /// pairs and the three start from the matrices of the parts before. A refusal's code, 7 or 12, or 0.
    fn lay_mean(&mut self, with: usize, on: usize, part: usize, left: &mut Left) -> i32 {
        let (n, st, n4, w) = (self.n, self.st, self.n4, self.w);
        if !self.lay_factor() {
            return 7;
        }
        let full = self.nf + self.o;
        clear(&mut self.d, n4 * n4);
        clear(&mut self.dp, w);
        clear(&mut self.cross, n4 * n4);
        clear(&mut self.fock, w);
        clear(&mut self.ring, RING * w);
        clear(&mut self.miss, RING * (n4 * n4));
        clear(&mut self.pc, n4 * n4);
        clear(&mut self.pm, n4 * n4);
        clear(&mut self.ph, n4 * n4);
        clear(&mut self.pq, n4 * n4);
        clear(&mut self.root, n4 * RANK);
        clear(&mut self.a, n * st);
        clear(&mut self.eps, st);
        let mut gram = [0.0f64; RING * RING];
        let sum = (part != NONE) && (part > 2);
        if sum {
            self.lay_sum(part);
        } else {
            self.lay_start(with, on);
        }
        let mut held = 0;
        for step in 1..=STEPS {
            if (step > 1) || !sum {
                self.lay_fock();
            }
            if step > 1 {
                self.lay_turned(NONE);
                let mut s = 0.0;
                for i in 0..full {
                    for a in full..n {
                        let v = self.pq[panel(a, i, n4)];
                        s = s + (v * v);
                    }
                }
                if s < M60 {
                    left.steps[0] = step;
                    left.resid = s.sqrt();
                    if part < 6 {
                        for m in 0..w {
                            self.push[(part * w) + m] = self.fock[m] - self.core[m];
                        }
                    }
                    self.lay_end(left);
                    return 0;
                }
                let at = ((step as usize) - 2) % RING;
                self.lay_miss(at);
                self.ring[at * w..(at + 1) * w].copy_from_slice(&self.fock);
                held = (held + 1).min(RING);
                for k in 0..held {
                    let (x, y) = (at * (n4 * n4), k * (n4 * n4));
                    let s = dot(&self.miss[x..x + (n4 * n4)], &self.miss[y..y + (n4 * n4)]);
                    gram[(RING * at) + k] = s;
                    gram[(RING * k) + at] = s;
                }
                let c = mix(&gram, at, held);
                for m in 0..w {
                    let mut s = c[0] * self.ring[(at * w) + m];
                    for k in 1..held {
                        s = s + (c[k] * self.ring[(((at + RING) - k) % RING * w) + m]);
                    }
                    self.fock[m] = s;
                }
            }
            self.lay_turned(NONE);
            self.lay_levels();
            self.lay_density();
        }
        12
    }

    /// A step's residual, `U_f^T M U_e`: `M` the matrix between the filled and the empty, `U` the orbitals over the
    /// first orthonormal set, which is `C L`.
    fn lay_miss(&mut self, at: usize) {
        let (n, st, n4) = (self.n, self.st, self.n4);
        let full = self.nf + self.o;
        // the block, a column a filled orbital, the filled rows 0
        for i in 0..full {
            for a in 0..n {
                self.pm[panel(a, i, n4)] = if a < full { 0.0 } else { self.pq[panel(a, i, n4)] };
            }
        }
        for i in 0..n {
            for p in 0..n {
                self.pc[panel(i, p, n4)] = self.orb[(p * st) + i];
            }
        }
        product(&self.pc, n4, &self.low, n4, n, n, n, false, &mut self.pq);
        product(&self.pm, n4, &self.pq, n4, n, full, n, false, &mut self.ph);
        let o = at * (n4 * n4);
        product(&self.pq, n4, &self.ph, (full + 3) & !3, full, n, n, false, &mut self.miss[o..o + (n4 * n4)]);
    }

    /// The settled mean field: its energy, its density's readings, its orbitals on the last matrix, their signs.
    fn lay_end(&mut self, left: &mut Left) {
        let (n, st, w) = (self.n, self.st, self.w);
        let mut e = 0.0;
        for m in 0..w {
            e = e + (self.dp[m] * (self.core[m] + self.fock[m]));
        }
        left.level[0] = 0.5 * e;
        if self.limits.light {
            let (mass, contact) = (dot(&self.dp, &self.one[9 * w..10 * w]), dot(&self.dp, &self.one[10 * w..]));
            left.light = [MASS * mass, CONTACT * contact];
            left.level[3] = left.light[0] + left.light[1];
        }
        left.trace = dot(&self.dp, &self.one[..w]);
        for k in 0..3 {
            left.dipole[k] = -dot(&self.dp, &self.one[(3 + k) * w..(4 + k) * w]);
        }
        self.lay_levels();
        // each orbital's largest member, the first where two are equal, is positive
        for p in 0..n {
            let mut best = 0;
            for m in 1..n {
                if self.orb[(p * st) + m].abs() > self.orb[(p * st) + best].abs() {
                    best = m;
                }
            }
            if self.orb[(p * st) + best] < 0.0 {
                for m in 0..n {
                    self.orb[(p * st) + m] = -self.orb[(p * st) + m];
                }
            }
        }
        self.len[4] = n * st;
        // the levels that are not frozen
        for m in self.nf..n {
            self.eps[m - self.nf] = self.eps[m];
        }
        self.len[6] = self.o + self.v;
    }

    // ---------------------------------------------------------------- second order

    /// Stage 7 and second order's energy. Each column turns its first function to the filled orbitals and its second
    /// to the empty: `b(i; k, a)`. The products over the columns are `(ia|jb)`. Two sums come of it: the outer, of
    /// the pairs `(i, j <= i)` whose `j` is past the inner orbitals, and the whole. They are one number where no
    /// orbital is an inner one.
    fn lay_second(&mut self) -> [f64; 2] {
        let (n, st, n4, w, o, v) = (self.n, self.st, self.n4, self.w, self.o, self.v);
        let (nk, nk4, o4, v4) = (self.columns, (self.columns + 3) & !3, (o + 3) & !3, (v + 3) & !3);
        self.root.iter_mut().for_each(|x| *x = 0.0);
        self.pc.iter_mut().for_each(|x| *x = 0.0);
        for i in 0..n {
            for p in 0..o {
                self.root[panel(i, p, n4)] = self.orb[((self.nf + p) * st) + i];
            }
            for p in 0..v {
                self.pc[panel(i, p, n4)] = self.orb[(((self.nf + o) + p) * st) + i];
            }
        }
        let size = nk4 * v4;
        self.b[..o * size].iter_mut().for_each(|x| *x = 0.0);
        for k in 0..nk {
            spread(&self.vec[k * w..(k + 1) * w], n, n4, &mut self.pm);
            product(&self.pm, n4, &self.root, n4, n, n, o, false, &mut self.x);
            product(&self.x, n4, &self.pc, n4, n, o, v, false, &mut self.pq);
            for i in 0..o {
                for a in 0..v {
                    self.b[(i * size) + panel(k, a, nk4)] = self.pq[panel(i, a, o4)];
                }
            }
        }
        self.len[7] = o * size;
        let (mut outer, mut sum) = (0.0, 0.0);
        for i in 0..o {
            for j in 0..=i {
                let (x, y) = (&self.b[i * size..(i + 1) * size], &self.b[j * size..(j + 1) * size]);
                product(x, nk4, y, nk4, nk, v, v, false, &mut self.pq);
                let e = self.eps[i] + self.eps[j];
                let mut s = 0.0;
                for a in 0..v {
                    for c in 0..v {
                        // (ia|jc) and (ic|ja)
                        let (p, q) = (self.pq[panel(a, c, v4)], self.pq[panel(c, a, v4)]);
                        s = s + ((p * ((2.0 * p) - q)) / ((e - self.eps[o + a]) - self.eps[o + c]));
                    }
                }
                let s = if i == j { s } else { s + s };
                sum = sum + s;
                if j >= self.inner {
                    outer = outer + s;
                }
            }
        }
        [outer, sum]
    }

    // ---------------------------------------------------------------- one solve

    /// One solve: the sides of `with` give their functions, those of `on` their electrons and their charge. The
    /// columns stand from the solve before where it took the same functions. What it leaves goes to `left`. A
    /// refusal's code, or 0.
    fn whole(&mut self, with: usize, on: usize, reach: u32, part: usize, left: &mut Left) -> i32 {
        *left = Left::default();
        for k in 1..8 {
            self.len[k] = 0;
        }
        self.nat.clear();
        let code = self.lay_shells(with, on);
        if code != 0 {
            return code;
        }
        let start = clock();
        self.lay_rows();
        self.lay_pull();
        self.time[0] += clock() - start;
        let start = clock();
        if with == self.laid {
            self.len[3] = self.columns * self.w;
        } else {
            self.laid = 0;
            let code = self.lay_squares();
            if code != 0 {
                return code;
            }
            self.laid = with;
        }
        self.time[1] += clock() - start;
        let start = clock();
        let code = self.lay_mean(with, on, part, left);
        self.time[2] += clock() - start;
        if code != 0 {
            return code;
        }
        // the nuclei against each other and in the field
        let mut rep = 0.0;
        for i in 0..self.nuclei {
            let z = self.zs[i] as f64;
            for j in 0..i {
                let dx = self.r[3 * i] - self.r[3 * j];
                let dy = self.r[(3 * i) + 1] - self.r[(3 * j) + 1];
                let dz = self.r[(3 * i) + 2] - self.r[(3 * j) + 2];
                rep = rep + (((self.zs[i] * self.zs[j]) as f64) / (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt());
            }
            for k in 0..3 {
                let x = self.r[(3 * i) + k];
                rep = rep - (z * ((self.field[k] * x) + ((0.5 * self.field[3 + k]) * (x * x))));
                left.dipole[k] = left.dipole[k] + (z * x);
            }
        }
        left.functions = self.n as i32;
        left.squares = [self.columns as i32, self.looked as i32];
        left.repulsion = rep;
        left.level[0] = left.level[0] + rep;
        if reach > 0 {
            let start = clock();
            let [outer, sum] = self.lay_second();
            left.level[1] = left.level[0] + outer;
            if self.limits.light {
                left.level[2] = left.level[0] + sum;
            }
            self.time[3] += clock() - start;
        }
        if reach > 1 {
            let start = clock();
            let seam = Seam {
                n: self.n,
                nf: self.nf,
                o: self.o,
                v: self.v,
                nk: self.columns,
                w: self.w,
                vec: &self.vec,
                orb: &self.orb,
                eps: &self.eps,
                b: &self.b,
            };
            let alone = (with & (with - 1)) == 0;
            let got = self.nat.solve(&seam, self.bar, self.limits.cluster[1], reach, alone);
            self.past += clock() - start;
            left.steps[1] = got.cycles;
            if got.code != 0 {
                return got.code;
            }
            left.kept = [self.nat.kept as f64, self.nat.lost, got.e2];
            left.level[2] = left.level[1] + (got.ecc - got.e2);
            if reach > 2 {
                left.level[3] = left.level[2] + got.et;
            }
        }
        0
    }

    /// What a solve left becomes the readings.
    fn read(&mut self, left: &Left) {
        let h = &mut self.head;
        h.functions = left.functions;
        h.steps = left.steps;
        h.repulsion = left.repulsion;
        h.resid = left.resid;
        h.dipole = left.dipole;
        h.trace = left.trace;
        h.squares = left.squares;
        h.kept = left.kept;
        h.light = left.light;
    }

    /// The solves of a call, one after another, each its sides with functions and with electrons. A set of sides that
    /// hold nuclei and were solved before, or none, takes that solve's numbers. `parts` holds for the seven parts of
    /// a three in its own functions. A refused call writes no reading.
    fn solves(&mut self, list: &[[usize; 2]], reach: u32, parts: bool) -> i32 {
        self.laid = 0;
        self.solves_on(list, reach, parts)
    }

    /// The same, the columns of the solves before standing where they are of the same sides' functions: `i_pair`'s
    /// later shares, between which no nucleus and no space moves.
    fn solves_on(&mut self, list: &[[usize; 2]], reach: u32, parts: bool) -> i32 {
        let mut level = [[0.0f64; 4]; 7];
        let mut energy = [0.0f64; 7];
        let mut sums = [0i32; 2];
        let mut each = [[0.0f64; 3]; 7];
        let mut left = Left::default();
        let mut here = 0;
        for s in 0..SIDES {
            if self.count[s] > 0 {
                here = here | (1 << s);
            }
        }
        // every solve's sizes stand before the first one runs
        for &[with, on] in list {
            if (with & here) != 0 {
                let code = self.lay_shells(with & here, on & here);
                if code != 0 {
                    return self.refuse(code, 0);
                }
                if (reach > 1) && (self.o > self.limits.cluster[0]) {
                    return self.refuse(11, 0);
                }
            }
        }
        for (j, &[with, on]) in list.iter().enumerate() {
            if (with & here) == 0 {
                continue;
            }
            let mut same = NONE;
            for (k, &[a, b]) in list[..j].iter().enumerate() {
                if ((a & here) == (with & here)) && ((b & here) == (on & here)) {
                    same = k;
                }
            }
            if same != NONE {
                level[j] = level[same];
                energy[j] = energy[same];
                each[j] = each[same];
                continue;
            }
            let code = self.whole(with & here, on & here, reach, if parts { j } else { NONE }, &mut left);
            if code != 0 {
                return self.refuse(code, 0);
            }
            level[j] = left.level;
            energy[j] = left.level[reach as usize];
            each[j] = left.kept;
            sums[0] += left.steps[0];
            sums[1] += left.steps[1];
            self.head.solves += 1;
            for s in 0..SIDES {
                if (with & here) == (1 << s) {
                    self.kin[s].clear();
                    for m in 0..self.w {
                        self.kin[s].push(self.dp[m]);
                    }
                    for i in 0..self.n {
                        for j in 0..i {
                            self.kin[s][row(i) + j] = 0.5 * self.dp[row(i) + j];
                        }
                    }
                }
            }
        }
        self.read(&left);
        self.head.level = level;
        self.head.energy = energy;
        self.head.sums = sums;
        self.each = each;
        1
    }

    // ---------------------------------------------------------------- the calls

    /// `b_field`: every charge `q` at `r` takes the energy `-q (F r) - (q / 2) sum of G_k r_k^2`, until the next
    /// `init`.
    pub fn lay_field(&mut self, field: [f64; 6]) {
        self.field = field;
    }

    /// `b_light`: the share of the light's matrix in every solve, until the next `init`.
    pub fn lay_light(&mut self, share: f64) {
        self.light = share;
    }

    /// `i_pair`, tier S4i's: `p_solve(4)` by second order in its third space at the share 0, then the pair and each
    /// side in the pair's functions at the shares 1/4 and -1/4 on the same columns, whatever the space, the reach and
    /// the share stand at; the space and the share stand again at the end. Each part is the pair less its two sides
    /// in the pair's functions: 5 the field, 6 the outer sum, 7 the whole sum, 4 the light's mean on the field's
    /// density, all at the share 0; 1 the whole sum less the outer; 3 the field's slope in the share, twice what the
    /// two shares differ by; 2 the same of the field with the whole sum; 0 the sum of 1 and 2.
    pub fn inner_pair(&mut self) -> i32 {
        if (self.count[0] == 0) || (self.count[1] == 0) {
            return self.refuse(5, 0);
        }
        let (basis, share) = (self.basis, self.light);
        self.basis = 2;
        let mut part = [0.0f64; 12];
        let mut p = [[0.0f64; 2]; 3];
        for s in 0..3 {
            self.light = [0.0, 0.25, -0.25][s];
            let ret = if s == 0 {
                self.solves(&PAIR, 1, false)
            } else {
                self.solves_on(&[[3, 3], [3, 1], [3, 2]], 1, false)
            };
            if ret == 0 {
                self.basis = basis;
                self.light = share;
                return 0;
            }
            let e = self.head.level;
            let (ab, a, b) = if s == 0 { (2, 3, 4) } else { (0, 1, 2) };
            p[s] = [(e[ab][0] - e[a][0]) - e[b][0], (e[ab][2] - e[a][2]) - e[b][2]];
            if s == 0 {
                let o = |j: usize| e[j][1] - e[j][0];
                let w = |j: usize| e[j][2] - e[j][0];
                part[4] = (e[2][3] - e[3][3]) - e[4][3];
                part[5] = p[0][0];
                part[6] = (o(2) - o(3)) - o(4);
                part[7] = (w(2) - w(3)) - w(4);
                part[1] = part[7] - part[6];
            }
        }
        part[3] = (p[1][0] - p[2][0]) * 2.0;
        part[2] = (p[1][1] - p[2][1]) * 2.0;
        part[0] = part[1] + part[2];
        self.basis = basis;
        self.light = share;
        self.head.part = part;
        1
    }

    /// `e_solve`: the nuclei of side 0.
    pub fn solve_one(&mut self) -> i32 {
        if self.count[0] == 0 {
            return self.refuse(5, 0);
        }
        self.solves(&[[1, 1]], self.reach, false)
    }

    /// `p_solve`: each side alone and the two together; from depth 4 on, each side's electrons in the functions of
    /// both.
    pub fn solve_pair(&mut self, depth: i32) -> i32 {
        if (self.count[0] == 0) || (self.count[1] == 0) {
            return self.refuse(5, 0);
        }
        self.solves(&PAIR[..if depth > 3 { 5 } else { 3 }], self.reach, false)
    }

    /// `t_solve`: the sides alone, two by two and all together.
    pub fn solve_three(&mut self) -> i32 {
        if self.head.electrons == 0 {
            return self.refuse(5, 0);
        }
        let ret = self.solves(&[[1, 1], [2, 2], [4, 4], [3, 3], [5, 5], [6, 6], [7, 7]], self.reach, false);
        if ret == 1 {
            let e = self.head.energy;
            self.head.third = third(|j| e[j]);
        }
        ret
    }

    /// `l_pair`: `p_solve(4)` by second order in aug-cc-pVDZ and then in aug-cc-pVTZ, whatever the space and the
    /// reach stand at, and the rule that takes the two to the limit. The space stands again at the end.
    pub fn limit_pair(&mut self) -> i32 {
        if (self.count[0] == 0) || (self.count[1] == 0) {
            return self.refuse(5, 0);
        }
        let Some([d, t]) = self.two_spaces(1) else { return 0 };
        let part = &mut self.head.part;
        part[1] = ((t[0] + t[2]) * 0.5) + (t[3] + (0.75 * (t[3] - d[3])));
        part[0] = part[1] - (d[0] + d[1]);
        for k in 0..2 {
            let (f, c) = (2 * k, (2 * k) + 1);
            part[2 + k] = t[f] + (t[c] + (CUBE * (t[c] - d[c])));
        }
        for k in 0..4 {
            part[4 + k] = d[k];
            part[8 + k] = t[k];
        }
        1
    }

    /// `p_solve(4)` by second order in the space `first` and then in the next. A row a space: the field and the
    /// correlation as solved, then in the pair's functions; none where a solve is refused. The space stands again at
    /// the end.
    fn two_spaces(&mut self, first: usize) -> Option<[[f64; 4]; 2]> {
        let stood = self.basis;
        let mut p = [[0.0f64; 4]; 2];
        for s in 0..2 {
            self.basis = first + s;
            if self.solves(&PAIR, 1, false) == 0 {
                self.basis = stood;
                return None;
            }
            let e = self.head.level;
            let f = |j: usize| e[j][0];
            let c = |j: usize| e[j][1] - e[j][0];
            p[s] = [(f(2) - f(0)) - f(1), (c(2) - c(0)) - c(1), (f(2) - f(3)) - f(4), (c(2) - c(3)) - c(4)];
        }
        self.basis = stood;
        Some(p)
    }

    /// `h_pair`, tier S4h's: `p_solve(4)` by second order in aug-cc-pVTZ and then in aug-cc-pVQZ, whatever the space
    /// and the reach stand at. Each way goes to its limit on the wider space's field, its correlation by the cubes of
    /// the two spaces, and the limit is the one in the pair's functions.
    pub fn next_pair(&mut self) -> i32 {
        if (self.count[0] == 0) || (self.count[1] == 0) {
            return self.refuse(5, 0);
        }
        let Some([t, q]) = self.two_spaces(2) else { return 0 };
        let part = &mut self.head.part;
        for k in 0..2 {
            let (f, c) = (2 * k, (2 * k) + 1);
            part[2 + k] = q[f] + (q[c] + (NEXT * (q[c] - t[c])));
        }
        part[1] = part[3];
        part[0] = part[1] - (t[0] + t[1]);
        for k in 0..4 {
            part[4 + k] = t[k];
            part[8 + k] = q[k];
        }
        1
    }

    /// `d_pair`, tier S4n's: `p_solve(4)` by CCSD(T) in aug-cc-pVTZ, whatever the space and the reach stand at, and
    /// what it adds to second order, both ways. The space stands again at the end.
    pub fn deep_pair(&mut self) -> i32 {
        if (self.count[0] == 0) || (self.count[1] == 0) {
            return self.refuse(5, 0);
        }
        let stood = self.basis;
        self.basis = 2;
        let ret = self.solves(&PAIR, 3, false);
        self.basis = stood;
        if ret == 0 {
            return 0;
        }
        let (e, d) = (self.head.level, self.each);
        // the pair less its sides as solved, and less its sides in the functions of both
        let two = |f: &dyn Fn(usize) -> f64| [(f(2) - f(0)) - f(1), (f(2) - f(3)) - f(4)];
        let s = two(&|j| e[j][3] - e[j][1]);
        let c = two(&|j| e[j][2] - e[j][1]);
        let whole = two(&|j| e[j][1] - e[j][0]);
        let inside = two(&|j| d[j][2]);
        self.head.step = [
            (s[0] + s[1]) * 0.5,
            s[0],
            s[1],
            c[0],
            c[1],
            d[2][0],
            d[2][1],
            whole[0],
            whole[1],
            inside[0],
            inside[1],
            0.0,
        ];
        1
    }

    /// `l_third`: the third by second order in aug-cc-pVDZ. The three waters alone by the mean field, for the starts;
    /// then their seven parts in the three's functions. The space stands again at the end.
    pub fn limit_third(&mut self) -> i32 {
        if self.count.contains(&0) {
            return self.refuse(5, 0);
        }
        let stood = self.basis;
        self.basis = 1;
        let mut ret = self.solves(&[[1, 1], [2, 2], [4, 4]], 0, false);
        if ret == 1 {
            ret = self.solves(&[[7, 1], [7, 2], [7, 4], [7, 3], [7, 5], [7, 6], [7, 7]], 1, true);
        }
        self.basis = stood;
        if ret == 1 {
            let e = self.head.level;
            self.head.third = third(|j| e[j][1]);
            self.head.part = [0.0; 12];
            self.head.part[0] = self.head.third;
            self.head.part[1] = third(|j| e[j][0]);
            self.head.part[2] = third(|j| e[j][1] - e[j][0]);
        }
        ret
    }

    /// `w_third`, tier S4w's: the three sides as `l_third` solves them, in aug-cc-pVDZ and then in aug-cc-pVTZ,
    /// whatever the space and the reach stand at, and the rule that takes the two to the limit. The space stands
    /// again at the end.
    pub fn wide_third(&mut self) -> i32 {
        if self.count.contains(&0) {
            return self.refuse(5, 0);
        }
        let stood = self.basis;
        // a row a space: the third, the field's, the correlation's
        let mut p = [[0.0f64; 3]; 2];
        for s in 0..2 {
            self.basis = s + 1;
            let mut ret = self.solves(&[[1, 1], [2, 2], [4, 4]], 0, false);
            if ret == 1 {
                ret = self.solves(&[[7, 1], [7, 2], [7, 4], [7, 3], [7, 5], [7, 6], [7, 7]], 1, true);
            }
            if ret == 0 {
                self.basis = stood;
                return 0;
            }
            let e = self.head.level;
            p[s] = [third(|j| e[j][1]), third(|j| e[j][0]), third(|j| e[j][1] - e[j][0])];
        }
        self.basis = stood;
        let [d, t] = p;
        let part = &mut self.head.part;
        *part = [0.0; 12];
        part[1] = t[1] + (t[2] + (0.75 * (t[2] - d[2])));
        part[0] = part[1] - d[0];
        for k in 0..3 {
            part[2 + k] = d[k];
            part[5 + k] = t[k];
        }
        self.head.third = part[1];
        1
    }

    /// `t_bend`: side 0 in fields of `2^-7` along each axis and against it, then at rest.
    pub fn bend(&mut self) -> i32 {
        if self.count[0] == 0 {
            return self.refuse(5, 0);
        }
        let h = 0.0078125;
        let mut e = [0.0f64; 6];
        let mut sums = [0i32; 2];
        for k in 0..7 {
            self.field = [0.0; 6];
            if k < 6 {
                self.field[k / 2] = if (k & 1) == 0 { h } else { -h };
            }
            if self.solves(&[[1, 1]], self.reach, false) == 0 {
                self.field = [0.0; 6];
                return 0;
            }
            sums[0] += self.head.sums[0];
            sums[1] += self.head.sums[1];
            if k < 6 {
                e[k] = self.head.energy[0];
            }
        }
        self.head.sums = sums;
        for k in 0..3 {
            self.head.alpha[k] = -(((e[2 * k] + e[(2 * k) + 1]) - (2.0 * self.head.energy[0])) * 16384.0);
        }
        1
    }

    /// `e_bent`: S4e's steps to the shape of least energy, to a step under `2^-20`; then the molecule there in ten
    /// fields, `2^-8` along x and along y, along z and against it, and each `G` both ways; then at rest. Side 0 holds
    /// its three nuclei from there on and the other sides none.
    pub fn bent(&mut self, za: i32, aa: i32, zb: i32, ab: i32, x0: f64, z0: f64) -> i32 {
        let ca = self.words(za, aa);
        if ca < 0 {
            return self.refuse(-ca, 0);
        }
        let cb = self.words(zb, ab);
        if cb < 0 {
            return self.refuse(-cb, 0);
        }
        let (mut x, mut z) = (x0, z0);
        if ((x - x) != 0.0) || ((z - z) != 0.0) || (((x * x) + (z * z)) < CLOSE) || ((4.0 * (x * x)) < CLOSE) {
            return self.refuse(4, 0);
        }
        self.count = [3, 0, 0];
        self.charge[0][0] = ca;
        self.charge[0][1] = cb;
        self.charge[0][2] = cb;
        self.at[0] = [0.0; 3 * SIDE];
        self.head.atoms = 3;
        self.head.electrons = (ca + cb) + cb;
        self.field = [0.0; 6];
        let mut sums = [0i32; 2];
        let h = 0.00390625;
        const DX: [f64; 11] = [1.0, -1.0, 2.0, -2.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, -1.0];
        const DZ: [f64; 11] = [0.0, 0.0, 0.0, 0.0, 1.0, -1.0, 2.0, -2.0, 0.0, 1.0, -1.0];
        let mut settled = false;
        let mut step = 0;
        let (mut gx, mut gz) = (0.0, 0.0);
        while !settled {
            if step == 12 {
                return self.refuse(9, 0);
            }
            let mut e = [0.0f64; 11];
            for k in 0..11 {
                if self.stand(x + (h * DX[k]), z + (h * DZ[k]), &mut sums) == 0 {
                    return 0;
                }
                e[k] = self.head.energy[0];
            }
            gx = ((8.0 * (e[0] - e[1])) - (e[2] - e[3])) / (12.0 * h);
            gz = ((8.0 * (e[4] - e[5])) - (e[6] - e[7])) / (12.0 * h);
            let hh = h * h;
            let fxx = (((16.0 * (e[0] + e[1])) - (e[2] + e[3])) - (30.0 * e[8])) / (12.0 * hh);
            let fzz = (((16.0 * (e[4] + e[5])) - (e[6] + e[7])) - (30.0 * e[8])) / (12.0 * hh);
            let fxz = ((((e[9] + e[10]) - (e[0] + e[1])) - (e[4] + e[5])) + (2.0 * e[8])) / (2.0 * hh);
            let det = (fxx * fzz) - (fxz * fxz);
            if !(fxx > 0.0) || !(det > 0.0) {
                return self.refuse(9, 0);
            }
            let dx = ((fxz * gz) - (fzz * gx)) / det;
            let dz = ((fxz * gx) - (fxx * gz)) / det;
            x = x + dx;
            z = z + dz;
            settled = (dx.abs() < M20) && (dz.abs() < M20);
            step += 1;
        }
        // the axis of each field and its sign: x, y, z twice, then the three slopes twice each
        const AXIS: [usize; 10] = [0, 1, 2, 2, 3, 3, 4, 4, 5, 5];
        let mut e = [0.0f64; 10];
        for k in 0..10 {
            self.field = [0.0; 6];
            self.field[AXIS[k]] = if (k > 1) && ((k & 1) == 1) { -h } else { h };
            let ret = self.stand(x, z, &mut sums);
            self.field = [0.0; 6];
            if ret == 0 {
                return 0;
            }
            e[k] = self.head.energy[0];
        }
        if self.stand(x, z, &mut sums) == 0 {
            return 0;
        }
        let (e0, h2) = (self.head.energy[0], h + h);
        let head = &mut self.head;
        head.sums = sums;
        head.arm = [x, z];
        head.slope = [gx, gz];
        // the dipole along z; the bending along x, y and z; the second moments of the charge along x, y and z
        head.response[0] = (e[3] - e[2]) / h2;
        head.response[1] = ((e0 - e[0]) * 2.0) / (h * h);
        head.response[2] = ((e0 - e[1]) * 2.0) / (h * h);
        head.response[3] = ((e0 + e0) - (e[2] + e[3])) / (h * h);
        head.response[4] = (e[5] - e[4]) / h;
        head.response[5] = (e[7] - e[6]) / h;
        head.response[6] = (e[9] - e[8]) / h;
        head.charge = head.response[0] / (z + z);
        1
    }

    /// A solve with the two arms at `(x, 0, z)` and `(-x, 0, z)`.
    fn stand(&mut self, x: f64, z: f64, sums: &mut [i32; 2]) -> i32 {
        self.at[0][3] = x;
        self.at[0][5] = z;
        self.at[0][6] = -x;
        self.at[0][8] = z;
        let ret = self.solve_one();
        sums[0] += self.head.sums[0];
        sums[1] += self.head.sums[1];
        ret
    }

    /// The numbers of stage `k`, 0 to 7; none where the last solve did not reach it, and none at 5.
    pub fn numbers(&self, k: usize) -> &[f64] {
        let a: &[f64] = match k {
            0 => &self.boys,
            1 => &self.rows,
            2 => &self.one,
            3 => &self.vec,
            4 => &self.orb,
            6 => &self.eps,
            _ => &self.b,
        };
        &a[..self.len[k]]
    }

    /// `b_stage`: the FNV-1a 64 of a stage's bytes. Stages 8 to 11 are the amplitudes', 12 to 17 `nat4.rs`'s.
    pub fn stage(&self, k: usize) -> u64 {
        if (k > 7) && (k < 12) && self.nat.amped {
            return self.nat.work.stage(k - 8);
        }
        let numbers = match k {
            0..=7 => self.numbers(k),
            8..=11 => &[],
            _ => self.nat.numbers(k),
        };
        let mut h = 0xcbf2_9ce4_8422_2325u64;
        for v in numbers {
            for b in v.to_le_bytes() {
                h = (h ^ (b as u64)).wrapping_mul(0x100_0000_01b3);
            }
        }
        h
    }
}

/// A row of pairs of functions laid as a square by panels.
#[inline(never)]
pub(crate) fn spread(line: &[f64], n: usize, n4: usize, m: &mut [f64]) {
    for i in 0..n {
        let o = row(i);
        for j in 0..=i {
            let v = line[o + j];
            m[panel(i, j, n4)] = v;
            m[panel(j, i, n4)] = v;
        }
    }
}

/// The weights of the held steps, the newest first: those that make the sum of their residuals shortest, adding to 1.
/// The residuals' products are scaled to 1 on the diagonal and factored from the newest on, and a step whose pivot
/// stands under `2^-44` ends the list: it and the older ones weigh 0.
fn mix(gram: &[f64; RING * RING], at: usize, held: usize) -> [f64; RING] {
    let mut l = [0.0f64; RING * RING];
    let mut d = [0.0f64; RING];
    let mut y = [0.0f64; RING];
    let mut c = [0.0f64; RING];
    let mut many = 0;
    while many < held {
        let i = many;
        let p = ((at + RING) - i) % RING;
        d[i] = 1.0 / gram[(RING * p) + p].sqrt();
        for j in 0..i {
            let q = ((at + RING) - j) % RING;
            let mut s = (gram[(RING * p) + q] * d[i]) * d[j];
            for k in 0..j {
                s = s - (l[(RING * i) + k] * l[(RING * j) + k]);
            }
            l[(RING * i) + j] = s / l[(RING * j) + j];
        }
        let mut s = 1.0;
        for k in 0..i {
            s = s - (l[(RING * i) + k] * l[(RING * i) + k]);
        }
        if !(s >= M44) {
            break;
        }
        l[(RING * i) + i] = s.sqrt();
        // forward: l y = d
        let mut s = d[i];
        for k in 0..i {
            s = s - (l[(RING * i) + k] * y[k]);
        }
        y[i] = s / l[(RING * i) + i];
        many += 1;
    }
    if many == 0 {
        c[0] = 1.0;
        return c;
    }
    let mut sum = 0.0;
    let mut i = many;
    while i > 0 {
        i -= 1;
        let mut s = y[i];
        for k in i + 1..many {
            s = s - (l[(RING * k) + i] * c[k]);
        }
        c[i] = s / l[(RING * i) + i];
    }
    for i in 0..many {
        c[i] = c[i] * d[i];
        sum = sum + c[i];
    }
    for i in 0..many {
        c[i] = c[i] / sum;
    }
    c
}

// ------------------------------------------------------------------ the scripts and what the pins' writers write

/// One call of a script: a tier's letter with its `init`, a nucleus with its side, a solve with its depth.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Basis(i32),
    Reach(i32),
    Bar(i32),
    Field([f64; 6]),
    Light(f64),
    Init(char),
    Atom(char, At),
    Solve(char, i32),
    Pair,
    Third,
    Wide,
    Deep,
    Next,
    Inner,
    Bend,
    Bent([i32; 4], [f64; 2]),
}

/// A molecule or more on their sides, from a tier's `init` to its solve.
fn lay(calls: &mut Vec<Call>, tier: char, list: &[At], depth: i32) {
    calls.push(Call::Init(tier));
    for &n in list {
        calls.push(Call::Atom(tier, n));
    }
    calls.push(Call::Solve(tier, depth));
}

/// The scripts of the brief's B6.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let o = [0.0; 3];
    let mut with = water(0, o);
    with.extend(hydrogen(1, [0.0, 0.0, -5.9]));
    let mut out = Vec::new();
    // one molecule at both reaches, then in a field; then two, each in the functions of both as well
    for (name, basis) in [("small", 0), ("wide", 1), ("wider", 2)] {
        let mut c = vec![Basis(basis)];
        for m in [hydrogen(0, o), water(0, o)] {
            c.push(Reach(0));
            lay(&mut c, 'e', &m, 0);
            c.extend([Reach(1), Solve('e', 0)]);
        }
        if basis < 2 {
            c.extend([Field([0.01, -0.02, 0.03, 0.004, -0.005, 0.006]), Solve('e', 0)]);
            lay(&mut c, 'p', &with, 4);
            lay(&mut c, 'p', &bond(), 4);
        }
        out.push((name, c));
    }
    // two of hydrogen's pairs as they are, their sides exchanged, moved, turned; then two waters
    let two = [hydrogen(0, o), vec![(1, 1, 1, [0.4, 0.3, 5.6]), (1, 1, 1, [1.4, -0.2, 6.4])]].concat();
    let mut c = Vec::new();
    for k in 0..4 {
        let m: Vec<At> = two
            .iter()
            .map(|&(s, z, a, r)| match k {
                1 => (1 - s, z, a, r),
                2 => (s, z, a, [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0]),
                3 => (s, z, a, crate::exact4::turned(r)),
                _ => (s, z, a, r),
            })
            .collect();
        c.push(Init('p'));
        c.extend(m.into_iter().map(|n| Atom('p', n)));
        c.push(Pair);
    }
    out.push(("turned", c));
    let mut c = vec![Init('p')];
    c.extend(bond().into_iter().map(|n| Atom('p', n)));
    c.push(Pair);
    out.push(("limit", c));
    let three = |d: f64| -> Vec<At> {
        let mut m = hydrogen(0, o);
        m.extend(hydrogen(1, [d, 0.0, 0.7]));
        m.extend(hydrogen(2, [0.0, d + 0.5, -0.7]));
        m
    };
    let mut c = vec![Basis(0)];
    lay(&mut c, 't', &three(4.0), 0);
    // three waters in STO-3G freeze nothing: 15 filled orbitals, 11
    lay(&mut c, 't', &ring(), 0);
    c.push(Init('t'));
    c.extend(water(0, o).into_iter().map(|n| Atom('t', n)));
    c.extend([Bend, Basis(1)]);
    lay(&mut c, 't', &three(4.0), 0);
    c.push(Third);
    out.push(("three", c));
    let mut c = vec![Init('t')];
    c.extend(ring().into_iter().map(|n| Atom('t', n)));
    c.push(Third);
    out.push(("third", c));
    let from = |x: [f64; 2]| [Init('e'), Bent([8, 16, 1, 1], x)];
    let mut c = vec![Basis(0)];
    c.extend(from([1.5, 1.0]));
    c.extend(from([1.4, 1.3]));
    out.push(("bent", c));
    let h = |s: i32, x: f64, y: f64, w: f64| Atom('p', (s, 1, 1, [x, y, w]));
    let at = |s: i32, z: i32, a: i32, w: f64| Atom('p', (s, z, a, [0.0, 0.0, w]));
    let mut c = vec![
        // no electron, 5; none on the second side, 5; then two of hydrogen's pairs stand, and what is refused after
        // them moves no reading
        Basis(0),
        Solve('e', 0),
        Solve('p', 3),
        Solve('t', 0),
        Pair,
        Third,
        Bend,
        h(0, 0.0, 0.0, 0.0),
        h(0, 0.0, 0.0, 1.4),
        Solve('p', 3),
        h(1, 3.0, 0.0, 0.0),
        h(1, 3.0, 0.0, 1.4),
        Reach(-1),
        Solve('p', 0),
        Reach(9),
        Solve('p', 9),
        Solve('t', 0),
        // no third side for the three, 5
        Third,
        // words, 1; no row in the spaces, 2; no such side, 3; a place that is no number, an endless
        // one, one 1/128 of a bohr from a nucleus of its own side and one as near to another's, 4
        at(0, 2, 1, 4.0),
        at(0, 0, 1, 4.0),
        at(1, 9, 19, 4.0),
        h(2, 0.0, 0.0, 4.0),
        h(-1, 0.0, 0.0, 4.0),
        Atom('t', (3, 1, 1, [0.0, 0.0, 4.0])),
        h(0, f64::NAN, 0.0, 4.0),
        h(1, 0.0, f64::INFINITY, 4.0),
        h(0, 0.0078125, 0.0, 0.0),
        h(0, 3.0078125, 0.0, 0.0),
        // a third hydrogen leaves an odd electron, 11
        h(0, 0.0, 3.0, 0.0),
        Solve('p', 3),
        Solve('e', 0),
        // the shape: 1, 2, 4 before anything is set; then 4 where the arms meet, 11 with an odd electron, and 9
        Bent([2, 1, 1, 1], [1.5, 1.0]),
        Bent([8, 16, 0, 1], [1.5, 1.0]),
        Bent([8, 16, 1, 1], [f64::NAN, 1.0]),
        Bent([8, 16, 1, 1], [0.0, 1.5]),
        Bent([1, 1, 1, 1], [1.5, 1.0]),
        Bent([8, 16, 1, 1], [0.5, 0.5]),
        // two of hydrogen's pairs across each other in 1/64 of a bohr, 7
        Init('p'),
        h(0, 0.0078125, 0.0, 0.0),
        h(0, -0.0078125, 0.0, 0.0),
        h(1, 0.0, 0.0078125, 0.0),
        h(1, 0.0, -0.0078125, 0.0),
        Solve('p', 3),
        // a field without an end leaves no mean field, 12, and `init` takes it away
        Init('e'),
        at(0, 1, 1, 0.0),
        at(0, 1, 1, 1.4),
        Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]),
        Solve('e', 0),
        Init('e'),
        at(0, 1, 1, 0.0),
        at(0, 1, 1, 1.4),
        Solve('e', 0),
        // ten oxygens fill a side, an eleventh is refused, 3, and they are past the filled, 11
        Init('p'),
    ];
    c.extend((0..11).map(|i| at(0, 8, 16, 3.0 * (i as f64))));
    c.push(Solve('e', 0));
    // two oxygens on each of three sides have 18 filled orbitals, 11
    c.push(Basis(1));
    c.extend(
        (0..3).flat_map(|s| (0..2).map(move |i| Atom('t', (s, 8, 16, [6.0 * (s as f64), 0.0, 3.0 * (i as f64)])))),
    );
    c.push(Solve('t', 0));
    // two of hydrogen's pairs and three have 230 functions in aug-cc-pVTZ: `l_pair` is refused in its second space,
    // 11
    c.push(Init('p'));
    for i in 0..5 {
        c.extend([h(i / 3, 5.0 * (i as f64), 0.0, 0.0), h(i / 3, 5.0 * (i as f64), 0.0, 1.4)]);
    }
    c.push(Pair);
    out.push(("refuse", c));
    out
}

/// The scripts of `kernel/briefs/DEEP.md`, B3, on S4w's limits.
pub fn scripts_w() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let near = |m: &[At]| -> Vec<Call> { m.iter().map(|&n| Atom('t', n)).collect() };
    let mut out = Vec::new();
    // three of hydrogen's pairs as they are, moved, turned
    let mut c = Vec::new();
    for k in 0..3 {
        let m: Vec<At> = three_pairs()
            .into_iter()
            .map(|(s, z, a, r)| match k {
                1 => (s, z, a, [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0]),
                2 => (s, z, a, crate::exact4::turned(r)),
                _ => (s, z, a, r),
            })
            .collect();
        c.push(Init('t'));
        c.extend(near(&m));
        c.push(Wide);
    }
    out.push(("three", c));
    // STO-3G and reach 0 stand before `w_third` and after it: `t_solve` reads them, then S4l's two calls
    let mut c = vec![Basis(0), Reach(0)];
    c.extend(near(&three_pairs()));
    c.extend([Wide, Solve('t', 0), Pair, Third]);
    out.push(("after", c));
    // no nucleus, 5; no third side, 5; a lone hydrogen on it, 11; a field without an end, 12
    let m = three_pairs();
    let mut c = vec![Init('t'), Wide];
    c.extend(near(&m[..4]));
    c.push(Wide);
    c.extend(near(&m[4..5]));
    c.push(Wide);
    c.extend(near(&m[5..]));
    c.extend([Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]), Wide]);
    // two pairs across each other in 1/64 of a bohr, 7
    c.push(Init('t'));
    let r = [[0.0078125, 0.0], [-0.0078125, 0.0], [0.0, 0.0078125], [0.0, -0.0078125]];
    c.extend((0..4).map(|i| Atom('t', ((i / 2) as i32, 1, 1, [r[i][0], r[i][1], 0.0]))));
    c.extend(near(&hydrogen(2, [6.0, 0.0, 0.0])));
    c.push(Wide);
    // six pairs have 108 shells in aug-cc-pVTZ: refused in the second space, 11
    c.push(Init('t'));
    for i in 0..6 {
        c.extend(near(&hydrogen(i / 2, [5.0 * f64::from(i), 0.0, 0.0])));
    }
    c.push(Wide);
    out.push(("refuse", c));
    out
}

/// The scripts of `kernel/briefs/NATURAL.md`, B6, on S4n's limits.
pub fn scripts_n() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let near = |m: &[At]| -> Vec<Call> { m.iter().map(|&n| Atom('p', n)).collect() };
    let two = &three_pairs()[..4];
    let moved = |k: usize| -> Vec<At> {
        let to = |r: [f64; 3]| match k {
            1 => [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0],
            2 => crate::exact4::turned(r),
            _ => r,
        };
        two.iter().map(|&(s, z, a, r)| (s, z, a, to(r))).collect()
    };
    let mut out = Vec::new();
    // two of hydrogen's pairs in general position as they are, moved, turned
    let mut c = Vec::new();
    for k in 0..3 {
        c.push(Init('p'));
        c.extend(near(&moved(k)));
        c.push(Deep);
    }
    out.push(("deep", c));
    // the same two in aug-cc-pVDZ at every reach past the field, then `d_pair` from there and the space again
    let mut c = vec![Basis(1)];
    c.extend(near(two));
    for reach in 1..4 {
        c.extend([Reach(reach), Solve('p', 4)]);
    }
    c.extend([Reach(2), Deep, Solve('p', 3)]);
    out.push(("pair", c));
    // the same two over a bar on an orbital's electrons, which an init keeps; none holds half of one; then no bar
    let mut c = vec![Basis(1), Reach(3), Bar(17)];
    c.extend(near(two));
    c.extend([Solve('p', 4), Bar(9), Init('p')]);
    c.extend(near(two));
    c.extend([Solve('p', 4), Deep, Bar(1), Solve('p', 4), Bar(0), Solve('p', 4)]);
    out.push(("bar", c));
    // one water in aug-cc-pVDZ
    let mut c = vec![Basis(1)];
    c.extend(water(0, [0.0; 3]).into_iter().map(|n| Atom('e', n)));
    for reach in 2..4 {
        c.extend([Reach(reach), Solve('e', 0)]);
    }
    out.push(("water", c));
    // STO-3G: a water with hydrogen's pair, 6 filled; two waters freeze nothing there, 10 filled: 11 past reach 1
    let mut c = vec![Basis(0)];
    c.extend(near(&water(0, [0.0; 3])));
    c.extend(near(&hydrogen(1, [0.0, 0.0, -5.9])));
    for reach in 2..4 {
        c.extend([Reach(reach), Solve('p', 4)]);
    }
    c.push(Init('p'));
    c.extend(near(&bond()));
    c.extend([Solve('p', 4), Reach(1), Solve('p', 4)]);
    out.push(("small", c));
    // S4l's own two calls
    let mut c = vec![Init('t')];
    c.extend(three_pairs().into_iter().map(|n| Atom('t', n)));
    c.extend([Pair, Third]);
    out.push(("older", c));
    // no nucleus, 5; one side, 5; an odd electron, 11; the reach's ends and the bar's; an endless field, 12
    let mut c = vec![Init('p'), Deep];
    c.extend(near(&two[..2]));
    c.push(Deep);
    c.extend(near(&two[2..3]));
    c.push(Deep);
    c.extend(near(&two[3..]));
    c.extend([Basis(0)]);
    c.extend(near(two));
    c.extend([Reach(-1), Solve('p', 3), Reach(9), Solve('p', 3)]);
    c.extend([Bar(2000), Solve('p', 3), Bar(-7), Solve('p', 3)]);
    c.extend([Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]), Deep]);
    // two pairs across each other in 1/64 of a bohr, 7
    c.push(Init('p'));
    let r = [[0.0078125, 0.0], [-0.0078125, 0.0], [0.0, 0.0078125], [0.0, -0.0078125]];
    c.extend((0..4).map(|i| Atom('p', ((i / 2) as i32, 1, 1, [r[i][0], r[i][1], 0.0]))));
    c.push(Deep);
    // nine of hydrogen's pairs have 9 filled in STO-3G, past the amplitudes' 8: 11 at reach 3; at reach 1 they stand
    c.push(Init('p'));
    for i in 0..9 {
        c.extend(near(&hydrogen(i / 5, [5.0 * f64::from(i), 0.0, 0.0])));
    }
    c.extend([Solve('p', 3), Reach(1), Solve('p', 3)]);
    // five pairs have 230 functions in aug-cc-pVTZ, 11
    c.push(Init('p'));
    for i in 0..5 {
        c.extend(near(&hydrogen(i / 3, [5.0 * f64::from(i), 0.0, 0.0])));
    }
    c.push(Deep);
    out.push(("refuse", c));
    out
}

/// The scripts of `kernel/briefs/NEXT.md`, B5, on S4h's limits.
pub fn scripts_h() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let near = |m: &[At]| -> Vec<Call> { m.iter().map(|&n| Atom('p', n)).collect() };
    let two = &three_pairs()[..4];
    let mut out = Vec::new();
    // two of hydrogen's pairs in general position as they are, moved, turned
    let mut c = Vec::new();
    for k in 0..3 {
        let to = |r: [f64; 3]| match k {
            1 => [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0],
            2 => crate::exact4::turned(r),
            _ => r,
        };
        c.push(Init('p'));
        c.extend(two.iter().map(|&(s, z, a, r)| Atom('p', (s, z, a, to(r)))));
        c.push(Next);
    }
    out.push(("next", c));
    // one water by the mean field in the three narrower spaces, and to second order in the fourth
    let mut c = Vec::new();
    for basis in 0..4 {
        c.extend([Basis(basis), Reach(i32::from(basis == 3))]);
        lay(&mut c, 'e', &water(0, [0.0; 3]), 0);
    }
    out.push(("water", c));
    // an oxygen and a hydrogen's pair, all out of line: every kind of a pair of shells; then two oxygens, so that two
    // g shells and two f shells stand on two places
    let mut c = vec![Basis(3), Reach(0)];
    lay(&mut c, 'e', &[(0, 8, 16, [0.0; 3]), (0, 1, 1, [1.1, -1.4, 0.6]), (0, 1, 1, [-0.8, 0.5, 1.7])], 0);
    lay(&mut c, 'e', &[(0, 8, 16, [0.0; 3]), (0, 8, 16, [1.3, -1.1, 1.6])], 0);
    out.push(("kinds", c));
    // STO-3G at reach 0 stands before `h_pair` and after it: `p_solve` reads them; then S4l's calls
    let mut c = vec![Basis(0), Reach(0)];
    c.extend(near(two));
    c.extend([Next, Solve('p', 4), Pair, Reach(1), Solve('t', 0), Bend]);
    c.extend([Field([0.01, -0.02, 0.03, 0.004, -0.005, 0.006]), Solve('p', 3)]);
    lay(&mut c, 'p', &bond(), 4);
    c.extend([Init('e'), Bent([8, 16, 1, 1], [1.5, 1.0])]);
    out.push(("after", c));
    let h = |s: i32, x: f64, y: f64, w: f64| Atom('p', (s, 1, 1, [x, y, w]));
    let at = |s: i32, z: i32, a: i32, w: f64| Atom('p', (s, z, a, [0.0, 0.0, w]));
    let mut c = vec![
        // no nucleus, 5; one side, 5; no third side for the three, 5
        Init('p'),
        Next,
        Solve('e', 0),
        h(0, 0.0, 0.0, 0.0),
        h(0, 0.0, 0.0, 1.4),
        Next,
        h(1, 3.0, 0.0, 0.0),
        // an odd electron, 11
        Next,
        h(1, 3.0, 0.0, 1.4),
        Third,
        // words, 1; no row in the spaces, 2; no such side for any call, 3; a place that is no number, an endless one,
        // one 1/128 of a bohr from a nucleus, 4
        at(0, 2, 1, 4.0),
        at(0, 0, 1, 4.0),
        at(1, 9, 19, 4.0),
        h(2, 0.0, 0.0, 4.0),
        h(-1, 0.0, 0.0, 4.0),
        Atom('t', (2, 1, 1, [0.0, 0.0, 4.0])),
        h(0, f64::NAN, 0.0, 4.0),
        h(1, 0.0, f64::INFINITY, 4.0),
        h(0, 3.0078125, 0.0, 0.0),
        // the shape: 1, 2, 4, then 9 in STO-3G
        Basis(0),
        Bent([2, 1, 1, 1], [1.5, 1.0]),
        Bent([8, 16, 0, 1], [1.5, 1.0]),
        Bent([8, 16, 1, 1], [0.0, 1.5]),
        Bent([8, 16, 1, 1], [0.5, 0.5]),
        // the reach's ends, and the spaces'
        Reach(-1),
        Reach(9),
        Basis(4),
        h(0, 0.0, 0.0, 0.0),
        h(0, 0.0, 0.0, 1.4),
        Solve('e', 0),
        Basis(-1),
        // two of hydrogen's pairs across each other in 1/64 of a bohr, 7
        h(0, 0.0078125, 0.0, 0.0),
        h(0, -0.0078125, 0.0, 0.0),
        h(1, 0.0, 0.0078125, 0.0),
        h(1, 0.0, -0.0078125, 0.0),
        Next,
        // a field without an end leaves no mean field, 12
        Init('p'),
    ];
    c.extend(near(two));
    c.extend([Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]), Next]);
    // ten oxygens fill a side, an eleventh is refused, 3
    c.push(Init('p'));
    c.extend((0..11).map(|i| at(0, 8, 16, 3.0 * f64::from(i))));
    c.push(Solve('e', 0));
    // four pairs have 368 functions in aug-cc-pVQZ: `h_pair` is refused in its second space, 11
    c.push(Init('p'));
    for i in 0..4 {
        c.extend(near(&hydrogen(i / 2, [5.0 * f64::from(i), 0.0, 0.0])));
    }
    c.push(Next);
    out.push(("refuse", c));
    out
}

/// The scripts of `NITROGEN.md`'s B3 on S4a's limits. The last is place 302 whole, which the gate leaves to a quiet
/// machine.
pub fn scripts_a() -> Vec<(&'static str, Vec<Call>)> {
    use crate::wide4::{lone_n2, mixed, two_n2};
    use Call::*;
    let near = |m: &[At]| -> Vec<Call> { m.iter().map(|&n| Atom('p', n)).collect() };
    let mut out = Vec::new();
    // a lone N2 in the four spaces by second order
    let mut c = Vec::new();
    for basis in 0..4 {
        c.push(Basis(basis));
        lay(&mut c, 'e', &lone_n2(), 0);
    }
    out.push(("lone", c));
    // the three elements in one molecule: by second order in the three narrower spaces, by the mean field in the next
    let mut c = Vec::new();
    for basis in 0..4 {
        c.extend([Basis(basis), Reach(i32::from(basis < 3))]);
        lay(&mut c, 'e', &mixed(), 0);
    }
    out.push(("mixed", c));
    // two N2 in aug-cc-pVDZ, both ways, as they are and with the sides exchanged
    let mut c = Vec::new();
    lay(&mut c, 'p', &two_n2(), 4);
    let turned: Vec<At> = two_n2().iter().map(|&(s, z, a, r)| (1 - s, z, a, r)).collect();
    lay(&mut c, 'p', &turned, 4);
    out.push(("pair", c));
    // N2 beside a hydrogen's pair by `h_pair`
    let mut c = vec![Init('p')];
    c.extend(near(&two_n2()[..2]));
    c.extend(near(&hydrogen(1, [0.4, -0.7, 6.1])));
    c.push(Next);
    out.push(("next", c));
    // what stands beside the charge 7: 6 and 9 have no row, 2; 7 with no neutron and with too many as `nucleus` says,
    // 1 or its index; a lone nitrogen is an odd electron, 11; two N2 in STO-3G have 14 filled orbitals, 11
    let n = |s: i32, z: i32, a: i32, w: f64| Atom('p', (s, z, a, [0.0, 0.0, w]));
    let mut c = vec![Basis(1), n(0, 6, 12, 0.0), n(0, 9, 19, 0.0), n(0, 7, 0, 0.0), n(0, 7, 6, 0.0)];
    c.extend([n(0, 7, 513, 0.0), n(2, 7, 14, 0.0), n(0, 7, 14, 0.0), n(1, 7, 14, 0.0), Solve('e', 0)]);
    c.extend([n(1, 7, 14, 6.0), n(0, 7, 14, 1.0), Solve('p', 3), Basis(0)]);
    c.extend(near(&two_n2()));
    c.push(Solve('p', 3));
    out.push(("refuse", c));
    let mut c = vec![Init('p')];
    c.extend(near(&two_n2()));
    c.push(Next);
    out.push(("place", c));
    out
}

/// The scripts of `INNER.md`'s B5, S4i's.
pub fn scripts_i() -> Vec<(&'static str, Vec<Call>)> {
    use Call::*;
    let on = |tier: char, m: &[At]| -> Vec<Call> { m.iter().map(|&n| Atom(tier, n)).collect() };
    let mut out = Vec::new();
    // one water in the third space to second order at the three shares, then at a moved shape, one arm longer and
    // out of the plane; in the fourth space; by the mean field in the two narrower
    let mut c = vec![Basis(2), Reach(1)];
    for share in [0.0, 0.25, -0.25] {
        c.push(Init('e'));
        c.extend(on('e', &water(0, [0.0; 3])));
        c.extend([Light(share), Solve('e', 0)]);
    }
    lay(&mut c, 'e', &[(0, 8, 16, [0.3, -0.2, 0.1]), (0, 1, 1, [1.9, 0.1, 1.2]), (0, 1, 1, [-1.1, 0.3, 1.25])], 0);
    c.push(Basis(3));
    lay(&mut c, 'e', &water(0, [0.0; 3]), 0);
    for basis in 0..2 {
        c.extend([Basis(basis), Reach(0)]);
        lay(&mut c, 'e', &water(0, [0.0; 3]), 0);
    }
    out.push(("water", c));
    // the bond in the fourth space with a quarter of the light: each water beside the other without its charge
    let mut c = vec![Basis(3), Reach(1), Init('p')];
    c.extend(on('p', &bond()));
    c.extend([Light(0.25), Solve('p', 4)]);
    out.push(("beside", c));
    // a water and a hydrogen's pair out of every plane of it, by `i_pair`: as they are, moved, turned
    let mut two = water(0, [0.0; 3]);
    two.extend([(1, 1, 1, [0.4, 3.9, 0.9]), (1, 1, 1, [1.1, 4.6, 1.9])]);
    let mut c = Vec::new();
    for k in 0..3 {
        let to = |r: [f64; 3]| match k {
            1 => [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0],
            2 => crate::exact4::turned(r),
            _ => r,
        };
        c.push(Init('p'));
        c.extend(two.iter().map(|&(s, z, a, r)| Atom('p', (s, z, a, to(r)))));
        c.push(Inner);
    }
    out.push(("pair", c));
    // the bond by `i_pair`; STO-3G, the mean field alone and half of the light stand before it and after it:
    // `p_solve` reads them; then S4l's calls with that half
    let mut c = vec![Basis(0), Reach(0), Init('p')];
    c.extend(on('p', &bond()));
    c.extend([Light(0.5), Inner, Solve('p', 4), Reach(1), Solve('t', 0), Bend]);
    c.extend([Field([0.01, -0.02, 0.03, 0.004, -0.005, 0.006]), Solve('p', 3)]);
    c.extend([Init('e'), Bent([8, 16, 1, 1], [1.5, 1.0])]);
    out.push(("bond", c));
    let h = |s: i32, x: f64, y: f64, w: f64| Atom('p', (s, 1, 1, [x, y, w]));
    let at = |s: i32, z: i32, a: i32, w: f64| Atom('p', (s, z, a, [0.0, 0.0, w]));
    let pairs = &three_pairs()[..4];
    let mut c = vec![
        // no nucleus, 5; one side, 5
        Init('p'),
        Inner,
        Solve('e', 0),
        h(0, 0.0, 0.0, 0.0),
        h(0, 0.0, 0.0, 1.4),
        Inner,
        h(1, 3.0, 0.0, 0.0),
        // an odd electron, 11
        Inner,
        h(1, 3.0, 0.0, 1.4),
        // words, 1; no row in the spaces, 2; no such side for any call, 3; a place that is no number, an endless one,
        // one 1/128 of a bohr from a nucleus, 4
        at(0, 2, 1, 4.0),
        at(0, 0, 1, 4.0),
        at(1, 9, 19, 4.0),
        h(2, 0.0, 0.0, 4.0),
        h(-1, 0.0, 0.0, 4.0),
        Atom('t', (2, 1, 1, [0.0, 0.0, 4.0])),
        h(0, f64::NAN, 0.0, 4.0),
        h(1, 0.0, f64::INFINITY, 4.0),
        h(0, 3.0078125, 0.0, 0.0),
        // the shape: 1, 2, 4, then 9 in STO-3G
        Basis(0),
        Bent([2, 1, 1, 1], [1.5, 1.0]),
        Bent([8, 16, 0, 1], [1.5, 1.0]),
        Bent([8, 16, 1, 1], [0.0, 1.5]),
        Bent([8, 16, 1, 1], [0.5, 0.5]),
        // the reach's ends, and the spaces'
        Reach(-1),
        Reach(9),
        Basis(4),
        h(0, 0.0, 0.0, 0.0),
        h(0, 0.0, 0.0, 1.4),
        Solve('e', 0),
        Basis(-1),
        // two of hydrogen's pairs across each other in 1/64 of a bohr, 7
        h(0, 0.0078125, 0.0, 0.0),
        h(0, -0.0078125, 0.0, 0.0),
        h(1, 0.0, 0.0078125, 0.0),
        h(1, 0.0, -0.0078125, 0.0),
        Inner,
        // a field without an end leaves no mean field, 12; a share that is no number as well
        Init('p'),
    ];
    c.extend(on('p', pairs));
    c.extend([Field([0.0, 0.0, f64::INFINITY, 0.0, 0.0, 0.0]), Inner, Init('p')]);
    c.extend(on('p', pairs));
    c.extend([Light(f64::NAN), Solve('p', 3)]);
    // ten oxygens fill a side, an eleventh is refused, 3; their forty filled orbitals pass the limit, 11
    c.push(Init('p'));
    c.extend((0..11).map(|i| at(0, 8, 16, 3.0 * f64::from(i))));
    c.push(Solve('e', 0));
    // a water beside two has 231 functions in the third space: `i_pair` is refused before its first solve, 11
    c.push(Init('p'));
    for i in 0..3 {
        c.extend(on('p', &water(i32::from(i > 0), [0.0, 6.0 * f64::from(i), 0.0])));
    }
    c.push(Inner);
    out.push(("refuse", c));
    out
}

/// Run one call; one that returns nothing has 0 in its record.
pub fn run(k: &mut Lim4, c: Call) -> i32 {
    match c {
        Call::Basis(b) => {
            k.space(b);
            0
        }
        Call::Reach(r) => {
            k.far(r);
            0
        }
        Call::Bar(b) => {
            k.over(b);
            0
        }
        Call::Field(f) => {
            k.lay_field(f);
            0
        }
        Call::Light(s) => {
            k.lay_light(s);
            0
        }
        Call::Init(_) => {
            k.init();
            0
        }
        Call::Atom('e', (_, z, a, r)) => k.atom(1, 0, z, a, r[0], r[1], r[2]),
        Call::Atom(t, (s, z, a, r)) => k.atom(if t == 'p' { 2 } else { 3 }, s, z, a, r[0], r[1], r[2]),
        Call::Solve('e', _) => k.solve_one(),
        Call::Solve('p', depth) => k.solve_pair(depth),
        Call::Solve(..) => k.solve_three(),
        Call::Pair => k.limit_pair(),
        Call::Third => k.limit_third(),
        Call::Wide => k.wide_third(),
        Call::Deep => k.deep_pair(),
        Call::Next => k.next_pair(),
        Call::Inner => k.inner_pair(),
        Call::Bend => k.bend(),
        Call::Bent(n, x) => k.bent(n[0], n[1], n[2], n[3], x[0], x[1]),
    }
}

fn hex(v: f64) -> String {
    format!("\"0x{:016x}\"", v.to_bits())
}

/// The record after a call that returned `ret`; `engine/kernel/PINS4L_SHAPE.md` names its fields, and where the tier
/// has amplitudes `PINS4N_SHAPE.md` those after them.
pub fn record(k: &Lim4, ret: i32) -> String {
    let h = &k.head;
    let whole = [
        ret,
        h.atoms,
        h.electrons,
        h.functions,
        h.solves,
        h.refusals,
        h.why,
        h.steps[0],
        h.steps[1],
        h.sums[0] + h.sums[1],
    ];
    let mut out: Vec<String> = whole.iter().map(|v| v.to_string()).collect();
    out.extend(h.level.iter().flatten().map(|&v| hex(v)));
    out.extend(h.energy.iter().map(|&v| hex(v)));
    out.extend([h.third, h.repulsion, h.resid, h.dipole[0], h.dipole[1], h.dipole[2], h.trace].map(hex));
    out.extend([h.arm[0], h.arm[1], h.slope[0], h.slope[1], h.charge].map(hex));
    out.extend(h.response.map(hex));
    out.extend(h.alpha.map(hex));
    out.extend(h.part.map(hex));
    out.extend(h.squares.map(|v| v.to_string()));
    out.extend((0..8).map(|i| format!("\"0x{:016x}\"", k.stage(i))));
    if k.limits.cluster[1] > 0 {
        out.extend(h.kept.map(hex));
        out.extend(h.step.map(hex));
        out.extend((8..18).map(|i| format!("\"0x{:016x}\"", k.stage(i))));
    }
    if k.limits.light {
        out.extend(h.light.map(hex));
    }
    format!("[{}]", out.join(","))
}

/// A call as `pins4l.json` gives it: the export, then its arguments, a whole number as it is and an f64 by its bits.
fn call_json(c: Call) -> String {
    let three = |r: [f64; 3]| r.map(hex).join(",");
    match c {
        Call::Basis(b) => format!("[\"b_basis\",{b}]"),
        Call::Reach(r) => format!("[\"b_reach\",{r}]"),
        Call::Bar(b) => format!("[\"d_bar\",{b}]"),
        Call::Field(f) => format!("[\"b_field\",{}]", f.map(hex).join(",")),
        Call::Light(s) => format!("[\"b_light\",{}]", hex(s)),
        Call::Init(t) => format!("[\"{t}_init\"]"),
        Call::Atom('e', (_, z, a, r)) => format!("[\"e_atom\",{z},{a},{}]", three(r)),
        Call::Atom(t, (s, z, a, r)) => format!("[\"{t}_atom\",{s},{z},{a},{}]", three(r)),
        Call::Solve('p', depth) => format!("[\"p_solve\",{depth}]"),
        Call::Solve(t, _) => format!("[\"{t}_solve\"]"),
        Call::Pair => "[\"l_pair\"]".to_string(),
        Call::Third => "[\"l_third\"]".to_string(),
        Call::Wide => "[\"w_third\"]".to_string(),
        Call::Deep => "[\"d_pair\"]".to_string(),
        Call::Next => "[\"h_pair\"]".to_string(),
        Call::Inner => "[\"i_pair\"]".to_string(),
        Call::Bend => "[\"t_bend\"]".to_string(),
        Call::Bent(n, x) => format!("[\"e_bent\",{},{},{},{},{},{}]", n[0], n[1], n[2], n[3], hex(x[0]), hex(x[1])),
    }
}

/// A script's records, one after every call.
pub fn records(calls: &[Call]) -> String {
    records_in(S4L, calls)
}

/// The same within other limits.
pub fn records_in(limits: Limits, calls: &[Call]) -> String {
    let mut k = Lim4::within(limits);
    let list: Vec<String> = calls
        .iter()
        .map(|&c| {
            let ret = run(&mut k, c);
            record(&k, ret)
        })
        .collect();
    list.join(",\n")
}

/// `engine/kernel/pins4l.json` from the records of every script.
pub fn pins_json(records: &[String]) -> String {
    pins_of(&scripts(), records)
}

/// The object of some scripts and their records: a script's name with its records, then `"calls"`.
pub fn pins_of(all: &[(&'static str, Vec<Call>)], records: &[String]) -> String {
    let mut out = String::from("{\n");
    for ((name, _), r) in all.iter().zip(records) {
        out.push_str(&format!("\"{name}\":[\n{r}\n],\n"));
    }
    out.push_str("\"calls\":{\n");
    let lists: Vec<String> = all
        .iter()
        .map(|(name, calls)| {
            format!("\"{}\":[\n{}\n]", name, calls.iter().map(|&c| call_json(c)).collect::<Vec<_>>().join(",\n"))
        })
        .collect();
    out.push_str(&lists.join(",\n"));
    out.push_str("\n}\n}\n");
    out
}

/// Where the table stands in the kernel's memory, and what stands where in it, bytes from its start: the declared
/// numbers, f64, a shell's exponents and then its coefficients, 154 of them; the electrons a shell's functions take
/// at the start, two f64 a shell, 39 shells; `FACTOR`, 48 f64; the shells, four i32 each: the order, the functions
/// along the radius, the Gaussians, the first of its numbers; the shells of a space's element, two i32 each, the
/// first and how many, STO-3G's hydrogen and oxygen and then the others'; `Tables::kind`, six i32 a kind; then
/// `KINDS`, four bytes a kind; `TERMS`, `POWER` and `Tables::herm`, bytes; `rec`, four u16 a place, and `add`, u16;
/// `count` and `at`, bytes.
pub const TABLE_AT: usize = 0x700_2000;
pub type Parts = [(&'static str, usize); 14];
pub const PARTS: Parts = [
    ("the declared numbers", 0),
    ("the start's electrons", 0x4D0),
    ("FACTOR", 0x740),
    ("the shells", 0x8C0),
    ("the elements' shells", 0xB30),
    ("kind", 0xB60),
    ("KINDS", 0xCC8),
    ("TERMS", 0xD10),
    ("POWER", 0xD20),
    ("herm", 0xDB0),
    ("rec", 0x1310),
    ("add", 0x2150),
    ("count", 0x5870),
    ("at", 0x5940),
];
/// The same parts of S4h's table, `98b_table4h.wat`, which starts at `TABLE_AT` as well: 253 declared numbers, 72
/// shells, 25 components of six terms, so that `FACTOR` has six f64 and `POWER` eighteen bytes a component, 21 kinds
/// and 969 places, `add` 165 rows of 165.
pub const PARTS_H: Parts = [
    ("the declared numbers", 0),
    ("the start's electrons", 0x7F0),
    ("FACTOR", 0xC70),
    ("the shells", 0x1120),
    ("the elements' shells", 0x15A0),
    ("kind", 0x15E0),
    ("KINDS", 0x17E0),
    ("TERMS", 0x1840),
    ("POWER", 0x1860),
    ("herm", 0x1A30),
    ("rec", 0x2590),
    ("add", 0x43E0),
    ("count", 0x118A0),
    ("at", 0x11A70),
];

/// S4a's, `98b_table4a.wat`: S4h's index tables where S4h has them, and behind the last of them the four parts that
/// grow with nitrogen: 432 declared numbers, 115 shells, three elements a space. S4h's own places of the four hold 0.
pub const PARTS_A: Parts = [
    ("the declared numbers", 0x16590),
    ("the start's electrons", 0x17310),
    ("FACTOR", 0xC70),
    ("the shells", 0x17A40),
    ("the elements' shells", 0x18170),
    ("kind", 0x15E0),
    ("KINDS", 0x17E0),
    ("TERMS", 0x1840),
    ("POWER", 0x1860),
    ("herm", 0x1A30),
    ("rec", 0x2590),
    ("add", 0x43E0),
    ("count", 0x118A0),
    ("at", 0x11A70),
];

/// The table's bytes, S4l's; what is between the parts is 0. No part reaches the next.
pub fn table_bytes() -> Vec<u8> {
    bytes_of(&S4L, &PARTS)
}

/// The bytes of a tier's table. A tier without g shells has the components of the first sixteen, three terms each.
pub fn bytes_of(limits: &Limits, places: &Parts) -> Vec<u8> {
    let t = tables(limits.order);
    let (components, terms) = if limits.order > 12 { (25, 6) } else { (16, 3) };
    let mut parts: Vec<Vec<u8>> = vec![vec![]; 14];
    let word = |v: usize| (v as u32).to_le_bytes();
    // the shells one after another, nitrogen's after the last of the older ones; then a space's elements
    let older = limits.spaces.iter().flat_map(|space| space.iter().copied());
    let (mut number, mut shell) = (0usize, 0usize);
    let mut first: Vec<[usize; 2]> = vec![];
    for shells in older.chain(limits.nitrogen.iter().copied()) {
        first.push([shell, shells.len()]);
        for &(l, nc, np, x, given) in shells {
            parts[3].extend([word(l), word(nc), word(np), word(number)].concat());
            parts[1].extend(given.map(f64::to_le_bytes).concat());
            for v in x {
                parts[0].extend(v.to_le_bytes());
                number += 1;
            }
            shell += 1;
        }
    }
    let spaces = limits.spaces.len();
    for s in 0..spaces {
        let nitrogen = first.get((2 * spaces) + s);
        for of in first[2 * s..(2 * s) + 2].iter().chain(nitrogen) {
            parts[4].extend(of.map(word).concat());
        }
    }
    for c in 0..components {
        for v in &FACTOR[c][..terms] {
            parts[2].extend(v.to_le_bytes());
        }
        parts[7].push(TERMS[c] as u8);
        parts[8].extend(POWER[c][..3 * terms].iter().map(|&v| v as u8));
    }
    for (kind, k) in t.kind.iter().zip(t.kinds) {
        parts[5].extend(kind.map(word).concat());
        parts[6].extend(k.map(|v| v as u8));
    }
    for (herm, rec) in t.herm.iter().zip(&t.rec) {
        parts[9].extend(herm);
        parts[10].extend(rec.map(u16::to_le_bytes).concat());
    }
    for v in &t.add {
        parts[11].extend(v.to_le_bytes());
    }
    parts[12].extend(&t.count);
    parts[13].extend(&t.at);
    let end = places.iter().zip(&parts).map(|((_, at), part)| at + part.len()).max().unwrap_or(0);
    let (mut b, mut taken) = (vec![0u8; end], vec![false; end]);
    for ((name, at), part) in places.iter().zip(&parts) {
        let here = *at..at + part.len();
        assert!(!taken[here.clone()].contains(&true), "{name} stands on another part");
        taken[here.clone()].fill(true);
        b[here].copy_from_slice(part);
    }
    b
}

/// `engine/kernel/src_s4l/98b_table4l.wat`.
pub fn table_wat() -> String {
    wat_of(
        ";; generated by holon-kernel-ref examples/pin4l.rs: STO-3G, aug-cc-pVDZ and aug-cc-pVTZ for hydrogen and \
         oxygen as published, and the index tables of lim4.rs, laid out as its TABLE_AT says\n",
        &table_bytes(),
    )
}

/// `engine/kernel/src_s4h/98b_table4h.wat`.
pub fn table_wat_h() -> String {
    wat_of(
        ";; generated by holon-kernel-ref examples/pin4h.rs: STO-3G, aug-cc-pVDZ, aug-cc-pVTZ and aug-cc-pVQZ for \
         hydrogen and oxygen as published, and the index tables of lim4.rs, laid out as its PARTS_H says\n",
        &bytes_of(&S4H, &PARTS_H),
    )
}

/// `engine/kernel/src_s4i/98b_table4i.wat`: S4i's four spaces in the layout of `PARTS_H`, whose index tables it
/// shares with S4h: 216 declared numbers and 55 shells stand in the room of S4h's 253 and 72.
pub fn table_wat_i() -> String {
    wat_of(
        ";; generated by holon-kernel-ref examples/pin4i.rs: STO-3G and aug-cc-pVDZ for hydrogen and oxygen, \
         aug-cc-pwCVTZ and aug-cc-pwCVDZ for oxygen with aug-cc-pVDZ for hydrogen, as published, and the index \
         tables of lim4.rs, laid out as its PARTS_H says\n",
        &bytes_of(&S4I, &PARTS_H),
    )
}

/// `engine/kernel/src_s4a/98b_table4a.wat`.
pub fn table_wat_a() -> String {
    wat_of(
        ";; generated by holon-kernel-ref examples/pin4a.rs: STO-3G, aug-cc-pVDZ, aug-cc-pVTZ and aug-cc-pVQZ for \
         hydrogen, oxygen and nitrogen as published, and the index tables of lim4.rs, laid out as its PARTS_A says\n",
        &bytes_of(&S4A, &PARTS_A),
    )
}

fn wat_of(head: &str, bytes: &[u8]) -> String {
    let mut out = String::from(head);
    out.push_str(&format!("(data (i32.const 0x{TABLE_AT:X}) \""));
    for v in bytes {
        out.push_str(&format!("\\{v:02x}"));
    }
    out.push_str("\")\n");
    out
}

/// Tier S4g, the electrons' lag behind the nuclei (`kernel/briefs/LAG.md`, Brief 37): `src/lim4/lag4.rs`.
pub mod lag4;
