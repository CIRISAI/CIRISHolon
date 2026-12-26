//! The referee of two molecules solved together (`engine/kernel/briefs/PAIR.md`, Brief 12): the energy of each alone,
//! of their two clouds as they stand, of their product made antisymmetric, of the lowest state in which each keeps
//! its own electrons, and of the lowest state of all. The kernel's text is these operations in this order.
//!
//! **The arithmetic** is `exact4.rs`'s: f64 add, sub, mul, div, sqrt, abs and comparisons, each formula grouped by
//! its parentheses, nothing fused. A sum along a packed state runs in that file's two lanes, the even places, the odd
//! places, then the two added: `dot`, `residual`, `direction`, `couplings`, `update`. Every other sum here adds its
//! terms one by one, in the order the loops give them, each number of a row on its own. So the width in lanes, the
//! blocks and the tiles are speed alone, and no bit hangs on them.
//!
//! **The sizes.** The first molecule has `na` orbitals and `ka` pairs of electrons, the second `nb` and `kb`; the
//! pair has `n = na + nb <= 14` orbitals and `k = ka + kb` electrons a spin. The first molecule's orbitals are the
//! pair's 0 to `na - 1`. A string is a mask of `k` full orbitals. A pair of orbitals `i >= j` stands at
//! `i (i + 1) / 2 + j` of a triangle, `np = n (n + 1) / 2`; `st` and `sp` are `n` and `np` rounded up to even.
//!
//! **The strings** stand in three parts, each in rising order of the mask: the `n0` members, which have `ka`
//! electrons in the first molecule's orbitals; those with more, up to `n1`; those with fewer, up to `ns`. For two
//! waters 441, 721 and 1,001. Member `a + sa b` is string `a` of the first molecule beside string `b` of the second,
//! `sa` the count of the first's. A state with no crossing is laid on the members, and the change of orbitals carries
//! it to the first `n1` strings and no further, so its pass runs on those alone.
//!
//! **A state** is a symmetric table over the strings, and it is kept as its half: number `(i, j <= i)` at
//! `row(i) + j`, a row rounded up to even with a 0 of either sign after it. Off the diagonal it holds `sqrt(2)` times
//! the table's number, on it the number itself, so that a sum over the half is the sum over the table. Nothing keeps
//! both halves from one step to the next, so no difference between them can grow.
//!
//! **The change of orbitals.** `L` is Cholesky's factor of the overlap of the two molecules' orbitals, and its first
//! `na` rows are the identity's: orbital `q` of the molecules is the sum over `p <= q` of `L[q][p]` times the pair's.
//! `forth` lays it on the rows of a table one orbital `q` of the second a turn, rising: a string without `q` takes,
//! for each `p < q` that it holds, `L[q][p]` times the row of the string with `q` in `p`'s place, with the sign of
//! the move; then the strings with `q` take the factor `L[q][q]`. `back` is the transpose, step by step in reverse
//! order. A state goes `forth` on its rows, across the diagonal, and `forth` on its rows again.
//!
//! **The stages** as `p_stage` digests them, each an array of little-endian f64. A stage the last solve did not reach
//! has no bytes, so its digest is the FNV's own start, 0xcbf29ce484222325.
//!
//! - **0**, the triangle, `nb` rows of `st`: row `q` holds `L[na + q][p]` for `p` to `na + q`, and 0 after it.
//! - **1**, the integrals over the pair's orbitals, `np + 1` rows of `sp`, as `exact4.rs`'s stage 5.
//! - **2**, the one-spin matrix, `ns` rows of `ne = 1 + k (n - k) + C(k, 2) C(n - k, 2)` numbers: the entries that
//!   are not 0 by the rules, in rising order of the string they stand at.
//! - **3**, the product, the half over the members, `row(n0)` numbers.
//! - **4**, the lowest state with no crossing, the half over the members, of length 1 under the metric.
//! - **5**, the lowest state of all, the half over every string, `row(ns)` numbers, of length 1.
//!
//! **The pass**, `y = H c` on a symmetric table `c`, forms `x` with `y = x + x^T`:
//!
//! - *one spin*, `x = A c`, `A` the matrix of stage 2, eight columns of `c` a turn, laid side by side first;
//! - *the two spins against each other*, over the strings of `k + 1` electrons. Take one electron off `a` and one off
//!   `b`, at the places `q` and `r`, and put them back at `p` and `s`: `c` at `(a - q, b - r)` goes to `x` at
//!   `(a - p, b - s)` with `(pq|rs)` and the sign of the four places. For each `a` its rows of `c` are gathered once,
//!   side by side, and the integrals over its own orbitals; each `b <= a` is then a product of small dense blocks,
//!   and the pair `(r, s)` reads its block once for both of its rows.
//!
//! That order counts `(pq|rs)` with `p = q` over the empty orbitals and not the full ones. What it owes,
//! `sum_r (pq|rr)` over every orbital, stands in the one-electron numbers of `A`, and half of `sum sum (pp|rr)` is
//! taken off each spin's diagonal.
//!
//! **Where this leaves the trial's order (`s4p_runs/trial/pass.wat`), and why.** The times are the least of nine in
//! WebAssembly on one 2.1 GHz machine at two waters.
//!
//! - `$slots` gathers 41 rows for each of 1,001 strings, and `$two` takes one move of the other spin at a time
//!   against them: 0.30 s. The strings of 11 electrons are 364, each gathers 11 rows, and the inner loop reads no
//!   list: 0.19 s.
//! - `$one` takes four entries at a time along a row of 8,008 bytes, 0.077 s. Eight columns, their sums held in
//!   registers over all the entries of a row, take 0.057 s.
//! - The solve with no crossing runs on 721 strings of the 1,001, in under half the time of a pass over all. The
//!   product is its start, so the product's energy takes no pass of its own.
//! - The shears stand grouped by the orbital they empty and run on tiles of columns, the first side's on the members'
//!   columns alone.
//! - No list has padding, so no harmless row stands after the table.
//!
//! **The two solves** are `exact4.rs`'s iteration on three vectors, with its four sums. With no crossing the metric
//! `M` stands beside them: `w` is set at right angles to `x` and `p` under `M`, and `M x`, `M w` and `M p` are
//! carried as `H x`, `H w` and `H p` are. The change of orbitals on `w` is formed once a pass and serves `H w` and
//! `M w`. No fresh pass ends a solve: the carried numbers are the readings.
//!
//! **The memory** at the limits of 14 orbitals and 1,001 strings, in bytes. A table is 1,001 rows of 1,008 numbers,
//! 8,072,064, and there are three. A packed state is 4,016,016, and there are seven: `x`, `hx`, `w`, `hw`, `p`, `hp`
//! and the diagonal. Over the members a state is 1,020,096, for 504 of them, and there are five: `mx`, `mw`, `mp`,
//! the product and the state with no crossing. Stage 2 is 2,490,488, and the strings its entries stand at 1,245,244.

use crate::exact4::{bits, couplings, direction, dot, jacobi, residual, tri, turned, update, Exact4, Limits, CLOSE, M128, PIVOT};
use crate::nucleus3::fnv_bytes;

/// The limits: nuclei and orbitals of one molecule; orbitals and strings a spin of the pair.
pub const SIDE: usize = 10;
pub const ORBITALS: usize = 14;
pub const STRINGS: usize = 1001;
/// The numbers from one row of a table to the next, and of a packed state.
pub const ROW: usize = 1008;
pub const HALF: usize = 502_002;
/// The passes a solve takes at the most.
pub const PASSES: i32 = 100;
/// 2^-36, the square of the stop.
const STOP: f64 = f64::from_bits(0x3db0_0000_0000_0000);
/// sqrt(2) and 1 / sqrt(2).
const R2: f64 = f64::from_bits(0x3ff6_a09e_667f_3bcd);
const R2I: f64 = f64::from_bits(0x3fe6_a09e_667f_3bcd);
/// The most a molecule's state differs from its own mirror: 1e-9.
const MIRROR: f64 = f64::from_bits(0x3e11_2e0b_e826_d695);
/// The columns of a tile, and the side of a block: speed alone.
const TILE: usize = 128;
const BLOCK: usize = 32;
/// What a pair within those limits needs at the most: strings of `k + 1` electrons and the places of all of them;
/// entries of a row of stage 2; the numbers of a packed state over the members, of whom there are 504 at the most;
/// the widest block, 14 places rounded up to a multiple of six.
const HOLES: usize = 2002;
const LEFT: usize = 10_010;
const ENTRIES: usize = 311;
const HELD: usize = 127_512;
const WIDE: usize = 18;


/// Where row `i` of a packed state starts.
#[inline(always)]
fn row(i: usize) -> usize {
    2 * (((i + 1) / 2) * ((i / 2) + 1))
}

/// The sign of a move between the orbitals `p < q`: -1 where the electrons of `m` strictly between are odd in number.
#[inline(always)]
fn between(m: u32, p: usize, q: usize) -> f64 {
    sign((m & ((1u32 << q) - (2u32 << p))).count_ones() as usize)
}

/// The sign between two strings that differ: -1 where the electrons under each orbital that one of them alone holds,
/// counted in that one, are odd in number together.
#[inline(always)]
fn swaps(a: u32, b: u32) -> f64 {
    let mut x = a ^ b;
    let mut under = 0;
    while x != 0 {
        let bit = x & x.wrapping_neg();
        under = under ^ ((if (a & bit) != 0 { a } else { b }) & (bit - 1));
        x = x ^ bit;
    }
    sign(under.count_ones() as usize)
}

/// 1 at an even place, -1 at an odd one.
#[inline(always)]
fn sign(place: usize) -> f64 {
    if (place & 1) == 1 {
        -1.0
    } else {
        1.0
    }
}

/// One molecule as `e_solve` leaves it.
#[derive(Default)]
struct Alone {
    /// Its nuclei: the charge, and x, y and z.
    atoms: usize,
    electrons: i32,
    zs: [i32; SIDE],
    at: Vec<f64>,
    /// Its orbitals and their number rounded up to even; its strings a spin and theirs.
    n: usize,
    st: usize,
    ss: usize,
    sst: usize,
    /// The attraction to its own nuclei, its orbitals, its density, its state: stages 2, 4, 8 and 7 of `exact4.rs`.
    pull: Vec<f64>,
    orb: Vec<f64>,
    dens: Vec<f64>,
    x: Vec<f64>,
    energy: f64,
}

/// The packed states.
#[derive(Default)]
struct States {
    x: Vec<f64>,
    hx: Vec<f64>,
    w: Vec<f64>,
    hw: Vec<f64>,
    p: Vec<f64>,
    hp: Vec<f64>,
    /// What the metric makes of the three, over the members.
    mx: Vec<f64>,
    mw: Vec<f64>,
    mp: Vec<f64>,
}

/// The three tables, and what one pass gathers.
#[derive(Default)]
struct Tables {
    c: Vec<f64>,
    x: Vec<f64>,
    y: Vec<f64>,
    /// Eight columns of `c` side by side.
    pan: Vec<f64>,
    /// The rows of `c` a string `a` of `k + 1` electrons names, side by side, signed; what its blocks give back.
    g: Vec<f64>,
    z: Vec<f64>,
    /// The integrals `(rs|pq)` over `a`'s orbitals, a block a pair `rs`.
    u: Vec<f64>,
}

/// The readings.
#[derive(Clone, Copy, Debug, Default)]
pub struct Head {
    pub atoms: i32,
    pub electrons: i32,
    pub strings: i32,
    pub dets: i32,
    /// The passes with no crossing, the product's the first of them, and of the solve of all.
    pub passes: [i32; 2],
    pub refusals: i32,
    pub why: i32,
    /// `E_A`, `E_B`, `E_es`, `E_HL`, `E_no`, `E`.
    pub energy: [f64; 6],
    /// The four steps of the brief's part 1.
    pub step: [f64; 4],
    pub resid: f64,
    pub norm: f64,
}

pub struct Pair4 {
    pub head: Head,
    /// `exact4.rs`'s solver, at 14 orbitals and 20 nuclei: each molecule alone, then the integrals over both.
    e: Exact4,
    side: [Alone; 2],
    /// The bytes of each stage as the last solve left them.
    len: [usize; 6],
    na: usize,
    n: usize,
    ka: usize,
    k: usize,
    /// Stage 0.
    l: Vec<f64>,
    // the strings: the ends of the three parts, the masks, a string by its mask
    n0: usize,
    n1: usize,
    ns: usize,
    mask: Vec<u32>,
    at: Vec<i32>,
    /// The strings of `k + 1` electrons: those with more than `ka` in the first molecule's orbitals up to `h0`, those
    /// with `ka` up to `h1`, all up to `hs`; and the string each of their places leaves, `k + 1` a string.
    h0: usize,
    h1: usize,
    hs: usize,
    hole: Vec<u32>,
    left: Vec<i32>,
    /// Stage 2: the numbers of a row, the numbers, the strings they stand at, and how many of a row stand under `n1`.
    ne: usize,
    own: Vec<f64>,
    who: Vec<i32>,
    cut: Vec<i32>,
    /// The diagonal of the whole, packed; the product; the state with no crossing.
    diag: Vec<f64>,
    prod: Vec<f64>,
    stay: Vec<f64>,
    v: States,
    t: Tables,
}

impl Default for Pair4 {
    fn default() -> Self {
        Self::new()
    }
}

impl Pair4 {
    pub fn new() -> Pair4 {
        let half = || vec![0.0f64; HALF];
        let held = || vec![0.0f64; HELD];
        let table = || vec![0.0f64; STRINGS * ROW];
        let alone = || Alone {
            at: vec![0.0; 3 * SIDE],
            pull: vec![0.0; 56],
            orb: vec![0.0; 100],
            dens: vec![0.0; 56],
            x: vec![0.0; 63_504],
            ..Alone::default()
        };
        let mut p = Pair4 {
            head: Head::default(),
            e: Exact4::with(Limits { atoms: 2 * SIDE, orbitals: ORBITALS }),
            side: [alone(), alone()],
            len: [0; 6],
            na: 0,
            n: 0,
            ka: 0,
            k: 0,
            l: vec![0.0; ORBITALS * ORBITALS],
            n0: 0,
            n1: 0,
            ns: 0,
            mask: vec![0; STRINGS],
            at: vec![-1; 1 << ORBITALS],
            h0: 0,
            h1: 0,
            hs: 0,
            hole: vec![0; HOLES],
            left: vec![0; LEFT],
            ne: 0,
            own: vec![0.0; STRINGS * ENTRIES],
            who: vec![0; STRINGS * ENTRIES],
            cut: vec![0; STRINGS],
            diag: half(),
            prod: held(),
            stay: held(),
            v: States { x: half(), hx: half(), w: half(), hw: half(), p: half(), hp: half(), mx: held(), mw: held(), mp: held() },
            t: Tables {
                c: table(),
                x: table(),
                y: table(),
                pan: vec![0.0; 8 * STRINGS],
                g: vec![0.0; WIDE * STRINGS],
                z: vec![0.0; WIDE * STRINGS],
                u: vec![0.0; (105 * ORBITALS) * WIDE],
            },
        };
        p.init();
        p
    }

    /// `p_init`: no nuclei, every reading 0.
    pub fn init(&mut self) {
        self.head = Head::default();
        self.len = [0; 6];
        self.e.init();
        for s in 0..2 {
            self.side[s].atoms = 0;
            self.side[s].electrons = 0;
        }
    }

    fn refuse(&mut self, code: i32, ret: i32) -> i32 {
        self.head.refusals += 1;
        self.head.why = code;
        ret
    }

    /// `p_atom`: `e_atom`'s rules, for a nucleus of molecule `side`; it keeps clear of the nuclei of both.
    pub fn atom(&mut self, side: i32, z: i32, a: i32, x: f64, y: f64, w: f64) -> i32 {
        let (charge, electrons) = Exact4::count(z, a);
        if charge < 0 {
            return self.refuse(-charge, -1);
        }
        if (side != 0) && (side != 1) {
            return self.refuse(3, -1);
        }
        let s = side as usize;
        let m = self.side[s].atoms;
        if m == SIDE {
            return self.refuse(3, -1);
        }
        if ((x - x) != 0.0) || ((y - y) != 0.0) || ((w - w) != 0.0) {
            return self.refuse(4, -1);
        }
        for t in 0..2 {
            for i in 0..self.side[t].atoms {
                let at = &self.side[t].at;
                let (dx, dy, dz) = (x - at[3 * i], y - at[(3 * i) + 1], w - at[(3 * i) + 2]);
                if (((dx * dx) + (dy * dy)) + (dz * dz)) < CLOSE {
                    return self.refuse(4, -1);
                }
            }
        }
        let me = &mut self.side[s];
        me.zs[m] = charge;
        me.at[3 * m] = x;
        me.at[(3 * m) + 1] = y;
        me.at[(3 * m) + 2] = w;
        me.atoms += 1;
        me.electrons += electrons;
        self.head.atoms += 1;
        self.head.electrons += electrons;
        m as i32
    }

    /// `p_solve`. The readings are written once every state asked for stands, so a refused solve moves none.
    pub fn solve(&mut self, depth: i32) -> i32 {
        // a molecule has electrons, else 5, and ten orbitals at the most, else 6; then every electron has its pair,
        // else 10, and the pair of molecules is within the limits, else 9
        for s in 0..2 {
            if self.side[s].electrons == 0 {
                return self.refuse(5, 0);
            }
            let mut n = 0;
            for i in 0..self.side[s].atoms {
                n += if self.side[s].zs[i] > 2 { 5 } else { 1 };
            }
            if n > crate::exact4::ORBITALS {
                return self.refuse(6, 0);
            }
            self.side[s].n = n;
        }
        for s in 0..2 {
            if (self.side[s].electrons & 1) == 1 {
                return self.refuse(10, 0);
            }
        }
        self.na = self.side[0].n;
        self.n = self.na + self.side[1].n;
        self.ka = (self.side[0].electrons / 2) as usize;
        self.k = self.ka + ((self.side[1].electrons / 2) as usize);
        if (self.n > ORBITALS) || !self.lay_strings() {
            return self.refuse(9, 0);
        }
        for k in 0..6 {
            self.len[k] = 0;
        }
        for s in 0..2 {
            let why = self.lay_alone(s);
            if why != 0 {
                return self.refuse(why, 0);
            }
        }
        // the integrals over both
        let mut m = 0;
        for s in 0..2 {
            for i in 0..self.side[s].atoms {
                self.e.zs[m] = self.side[s].zs[i];
                for c in 0..3 {
                    self.e.at[(3 * m) + c] = self.side[s].at[(3 * i) + c];
                }
                m += 1;
            }
        }
        self.e.head.atoms = m as i32;
        self.e.head.electrons = self.side[0].electrons + self.side[1].electrons;
        self.e.lay_shells();
        self.e.lay_rows();
        self.e.lay_pull();
        self.e.lay_push();
        let clouds = self.clouds();
        if !self.lay_triangle() {
            return self.refuse(7, 0);
        }
        self.e.lay_over();
        self.len[1] = 8 * ((self.e.np + 1) * self.e.sp);
        self.lay_one();
        self.lay_product();
        // the nuclei of the pair
        let mut rep = 0.0;
        for i in 0..m {
            for j in 0..i {
                let at = &self.e.at;
                let dx = at[3 * i] - at[3 * j];
                let dy = at[(3 * i) + 1] - at[(3 * j) + 1];
                let dz = at[(3 * i) + 2] - at[(3 * j) + 2];
                rep = rep + (((self.e.zs[i] * self.e.zs[j]) as f64) / (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt());
            }
        }
        let mut v = std::mem::take(&mut self.v);
        let mut t = std::mem::take(&mut self.t);
        let out = self.states(depth, &mut v, &mut t);
        self.v = v;
        self.t = t;
        if out.passes[0] == 0 {
            return self.refuse(8, 0);
        }
        let h = &mut self.head;
        h.strings = self.ns as i32;
        h.dets = (self.ns * self.ns) as i32;
        h.passes = out.passes;
        h.resid = out.resid;
        h.norm = out.norm;
        let (ea, eb) = (self.side[0].energy, self.side[1].energy);
        h.energy = [ea, eb, clouds, out.e[0] + rep, 0.0, 0.0];
        h.step = [clouds, ((h.energy[3] - ea) - eb) - clouds, 0.0, 0.0];
        if depth >= 2 {
            h.energy[4] = out.e[1] + rep;
            h.step[2] = h.energy[4] - h.energy[3];
        }
        if depth >= 3 {
            h.energy[5] = out.e[2] + rep;
            h.step[3] = h.energy[5] - h.energy[4];
        }
        1
    }

    /// Molecule `s` solved alone, and what the pair needs of it copied out. A refusal's code, or 0.
    fn lay_alone(&mut self, s: usize) -> i32 {
        let (e, me) = (&mut self.e, &mut self.side[s]);
        e.head.atoms = me.atoms as i32;
        e.head.electrons = me.electrons;
        for i in 0..me.atoms {
            e.zs[i] = me.zs[i];
            for c in 0..3 {
                e.at[(3 * i) + c] = me.at[(3 * i) + c];
            }
        }
        if e.solve() == 0 {
            return e.head.why;
        }
        me.energy = e.head.energy;
        me.st = e.st;
        me.ss = e.a.ns;
        me.sst = (e.a.ns + 1) & !1;
        for i in 0..e.n * e.st {
            me.orb[i] = e.orb[i];
        }
        for i in 0..e.sp {
            me.pull[i] = e.one[(2 * e.sp) + i];
            me.dens[i] = e.dens[i];
        }
        for i in 0..me.ss * me.sst {
            me.x[i] = e.v.x[i];
        }
        // its state is its own mirror
        for i in 0..me.ss {
            for j in 0..i {
                let d = me.x[(i * me.sst) + j] - me.x[(j * me.sst) + i];
                if !(d.abs() <= MIRROR) {
                    return 10;
                }
            }
        }
        0
    }

    /// The two clouds as they stand: each one's electrons in the field of the other's nuclei, the electrons of one
    /// against those of the other, the nuclei against the nuclei. The attraction to the other's nuclei is the pair's
    /// less the molecule's own.
    fn clouds(&self) -> f64 {
        let e = &self.e;
        let mut sum = [0.0f64; 4];
        for s in 0..2 {
            let me = &self.side[s];
            let o = if s == 0 { 0 } else { self.na };
            let mut b = 0;
            for i in 0..me.n {
                for j in 0..=i {
                    let d = if i == j { me.dens[b] } else { me.dens[b] + me.dens[b] };
                    sum[s] = sum[s] + (d * (e.one[(2 * e.sp) + tri(o + i, o + j)] - me.pull[b]));
                    b += 1;
                }
            }
        }
        let (one, two) = (&self.side[0], &self.side[1]);
        let mut a = 0;
        for i in 0..one.n {
            for j in 0..=i {
                let mut f = 0.0;
                let mut b = 0;
                for k in 0..two.n {
                    for l in 0..=k {
                        let d = if k == l { two.dens[b] } else { two.dens[b] + two.dens[b] };
                        f = f + (d * e.two[(tri(self.na + k, self.na + l) * e.sp) + a]);
                        b += 1;
                    }
                }
                let d = if i == j { one.dens[a] } else { one.dens[a] + one.dens[a] };
                sum[2] = sum[2] + (d * f);
                a += 1;
            }
        }
        for i in 0..one.atoms {
            for j in 0..two.atoms {
                let dx = one.at[3 * i] - two.at[3 * j];
                let dy = one.at[(3 * i) + 1] - two.at[(3 * j) + 1];
                let dz = one.at[(3 * i) + 2] - two.at[(3 * j) + 2];
                sum[3] = sum[3] + (((one.zs[i] * two.zs[j]) as f64) / (((dx * dx) + (dy * dy)) + (dz * dz)).sqrt());
            }
        }
        (sum[0] + sum[1]) + (sum[2] + sum[3])
    }

    /// Stage 0 and the pair's orbitals. The first molecule's stand as they are. Row `q` of `l` is what the second's
    /// orbital `q` shares with each of the first's, then Cholesky's factor of what is left; the orbital less those
    /// parts, over its pivot's root, is the pair's. False where a pivot stands under 1e-8.
    fn lay_triangle(&mut self) -> bool {
        let (e, na) = (&mut self.e, self.na);
        let (one, two) = (&self.side[0], &self.side[1]);
        let (nb, st) = (two.n, e.st);
        for v in self.l[..nb * st].iter_mut() {
            *v = 0.0;
        }
        for v in e.orb[..self.n * st].iter_mut() {
            *v = 0.0;
        }
        for p in 0..na {
            for i in 0..na {
                e.orb[(p * st) + i] = one.orb[(p * one.st) + i];
            }
        }
        for q in 0..nb {
            // the overlap of orbital q with the first molecule's functions, then with its orbitals
            let mut f = [0.0f64; ORBITALS];
            for i in 0..na {
                for j in 0..nb {
                    f[i] = f[i] + (two.orb[(q * two.st) + j] * e.one[tri(na + j, i)]);
                }
            }
            for p in 0..na {
                let mut s = 0.0;
                for i in 0..na {
                    s = s + (one.orb[(p * one.st) + i] * f[i]);
                }
                self.l[(q * st) + p] = s;
            }
            for r in 0..=q {
                let mut s = if r == q { 1.0 } else { 0.0 };
                for p in 0..na + r {
                    s = s - (self.l[(q * st) + p] * self.l[(r * st) + p]);
                }
                if r == q {
                    if !(s >= PIVOT) {
                        return false;
                    }
                    self.l[((q * st) + na) + q] = s.sqrt();
                } else {
                    self.l[((q * st) + na) + r] = s / self.l[((r * st) + na) + r];
                }
            }
            let at = (na + q) * st;
            for j in 0..nb {
                e.orb[(at + na) + j] = two.orb[(q * two.st) + j];
            }
            for p in 0..na + q {
                let v = self.l[(q * st) + p];
                for i in 0..self.n {
                    e.orb[at + i] = e.orb[at + i] - (v * e.orb[(p * st) + i]);
                }
            }
            let v = 1.0 / self.l[((q * st) + na) + q];
            for i in 0..self.n {
                e.orb[at + i] = e.orb[at + i] * v;
            }
        }
        self.len[0] = 8 * (nb * st);
        true
    }

    /// The strings of the pair, and those of one electron more. False past 1,001.
    fn lay_strings(&mut self) -> bool {
        let (n, k, ka) = (self.n, self.k, self.ka);
        let low = (1u32 << self.na) - 1;
        let mut count = 0;
        for m in 0..(1u32 << n) {
            self.at[m as usize] = -1;
            if (m.count_ones() as usize) == k {
                count += 1;
            }
        }
        if count > STRINGS {
            return false;
        }
        // a part a turn: ka in the first molecule's orbitals, more, fewer
        let mut c = 0;
        for part in 0..3 {
            for m in 0..(1u32 << n) {
                if (m.count_ones() as usize) != k {
                    continue;
                }
                let a = (m & low).count_ones() as usize;
                let mine = if a == ka { 0 } else if a > ka { 1 } else { 2 };
                if mine == part {
                    self.mask[c] = m;
                    self.at[m as usize] = c as i32;
                    c += 1;
                }
            }
            if part == 0 {
                self.n0 = c;
            } else if part == 1 {
                self.n1 = c;
            }
        }
        self.ns = c;
        // more than ka, ka, fewer
        let mut c = 0;
        for part in 0..3 {
            for m in 0..(1u32 << n) {
                if (m.count_ones() as usize) != (k + 1) {
                    continue;
                }
                let a = (m & low).count_ones() as usize;
                let mine = if a > ka { 0 } else if a == ka { 1 } else { 2 };
                if mine == part {
                    self.hole[c] = m;
                    let mut e = c * (k + 1);
                    for p in 0..n {
                        if ((m >> p) & 1) == 1 {
                            self.left[e] = self.at[(m ^ (1u32 << p)) as usize];
                            e += 1;
                        }
                    }
                    c += 1;
                }
            }
            if part == 0 {
                self.h0 = c;
            } else if part == 1 {
                self.h1 = c;
            }
        }
        self.hs = c;
        true
    }

    /// Stage 2 and the diagonal of the whole. `g` of a pair of orbitals is its sum with every orbital,
    /// `sum_r (pq|rr)`. The entries of a row stand in rising order of the string they stand at: string `i` lays
    /// `(i, j)` in its own row for `j <= i`, and in the row of each `j < i`.
    fn lay_one(&mut self) {
        let e = &self.e;
        let (n, np, sp, ns) = (self.n, self.e.np, self.e.sp, self.ns);
        let over = &e.over;
        let two = |a: usize, b: usize| over[((a + 1) * sp) + b];
        let mut g = [0.0f64; 105];
        let mut h = [0.0f64; 105];
        let mut all = 0.0;
        for a in 0..np {
            for r in 0..n {
                g[a] = g[a] + two(a, tri(r, r));
            }
            h[a] = over[a] + g[a];
        }
        for r in 0..n {
            all = all + g[tri(r, r)];
        }
        let v = n - self.k;
        self.ne = (1 + (self.k * v)) + (((self.k * (self.k - 1)) / 2) * ((v * (v.max(1) - 1)) / 2));
        let ne = self.ne;
        for i in 0..ns {
            self.cut[i] = 0;
        }
        let mut have = [0usize; STRINGS];
        let mut lone = [0.0f64; STRINGS];
        for i in 0..ns {
            let a = self.mask[i];
            for j in 0..=i {
                let b = self.mask[j];
                let x = a ^ b;
                let far = x.count_ones();
                if far > 4 {
                    continue;
                }
                let val = if far == 0 {
                    // each electron, each pair of them
                    let mut d = 0.0;
                    let mut own = 0.0;
                    for p in 0..n {
                        if ((a >> p) & 1) == 0 {
                            continue;
                        }
                        let pp = tri(p, p);
                        own = own + over[pp];
                        d = d + g[pp];
                        for q in 0..p {
                            if ((a >> q) & 1) == 1 {
                                own = own + (two(pp, tri(q, q)) - two(tri(p, q), tri(p, q)));
                            }
                        }
                    }
                    lone[i] = own;
                    own + (d - (0.5 * all))
                } else if far == 2 {
                    let p = (x & a).trailing_zeros() as usize;
                    let q = (x & b).trailing_zeros() as usize;
                    let pq = tri(p, q);
                    let mut d = h[pq];
                    for r in 0..n {
                        if (((a & b) >> r) & 1) == 1 {
                            d = d + (two(pq, tri(r, r)) - two(tri(p, r), tri(r, q)));
                        }
                    }
                    d * swaps(a, b)
                } else {
                    // p1 < p2 of a for q1 < q2 of b
                    let (u, w) = (x & a, x & b);
                    let (p1, p2) = (u.trailing_zeros() as usize, 31 - (u.leading_zeros() as usize));
                    let (q1, q2) = (w.trailing_zeros() as usize, 31 - (w.leading_zeros() as usize));
                    (two(tri(p1, q1), tri(p2, q2)) - two(tri(p1, q2), tri(p2, q1))) * swaps(a, b)
                };
                let o = (i * ne) + have[i];
                self.own[o] = val;
                self.who[o] = j as i32;
                have[i] += 1;
                if j < i {
                    let o = (j * ne) + have[j];
                    self.own[o] = val;
                    self.who[o] = i as i32;
                    have[j] += 1;
                }
            }
            if (i + 1) == self.n1 {
                for j in 0..=i {
                    self.cut[j] = have[j] as i32;
                }
            }
        }
        self.len[2] = 8 * (ns * ne);
        // the diagonal of the whole: the two strings alone, and the field of the one on the other's electrons
        for i in 0..ns {
            let a = self.mask[i];
            let mut f = [0.0f64; ORBITALS];
            for q in 0..n {
                for p in 0..n {
                    if ((a >> p) & 1) == 1 {
                        f[q] = f[q] + two(tri(p, p), tri(q, q));
                    }
                }
            }
            let o = row(i);
            for j in 0..=i {
                let b = self.mask[j];
                let mut s = lone[i] + lone[j];
                for q in 0..n {
                    if ((b >> q) & 1) == 1 {
                        s = s + f[q];
                    }
                }
                self.diag[o + j] = s;
            }
            if (i & 1) == 0 {
                self.diag[(o + i) + 1] = 0.0;
            }
        }
    }

    /// The product: at the members `(a, b)` and `(a', b')` the first's state at `(a, a')` times the second's at
    /// `(b, b')`.
    fn lay_product(&mut self) {
        let (one, two) = (&self.side[0], &self.side[1]);
        for i in 0..self.n0 {
            let (a, b) = (i % one.ss, i / one.ss);
            let o = row(i);
            for j in 0..=i {
                let (a2, b2) = (j % one.ss, j / one.ss);
                let v = one.x[(a * one.sst) + a2] * two.x[(b * two.sst) + b2];
                self.prod[o + j] = if j < i { R2 * v } else { v };
            }
            if (i & 1) == 0 {
                self.prod[(o + i) + 1] = 0.0;
            }
        }
        self.len[3] = 8 * row(self.n0);
    }

    /// The states the depth asks for: the product, the lowest with no crossing, the lowest of all.
    fn states(&mut self, depth: i32, v: &mut States, t: &mut Tables) -> Out {
        let mut out = Out::default();
        let nd = row(self.n0);
        for i in 0..nd {
            v.x[i] = self.prod[i];
        }
        self.image(false, &v.x, &mut v.hx, &mut v.mx, t);
        let s = dot(&v.x[..nd], &v.mx[..nd]);
        out.e[0] = dot(&v.x[..nd], &v.hx[..nd]) / s;
        out.norm = s.sqrt();
        out.passes[0] = 1;
        if depth < 2 {
            return out;
        }
        let k = 1.0 / s.sqrt();
        for i in 0..nd {
            v.x[i] = v.x[i] * k;
            v.hx[i] = v.hx[i] * k;
            v.mx[i] = v.mx[i] * k;
            v.p[i] = 0.0;
            v.hp[i] = 0.0;
            v.mp[i] = 0.0;
        }
        let (passes, e, resid) = self.lowest(false, out.e[0], v, t);
        out.passes[0] = passes;
        out.e[1] = e;
        out.resid = resid;
        if passes == 0 {
            return out;
        }
        for i in 0..nd {
            self.stay[i] = v.x[i];
        }
        self.len[4] = 8 * nd;
        if depth < 3 {
            return out;
        }
        // that state over the pair's strings is the start of the last
        self.across(&self.stay, t);
        let nd = row(self.ns);
        fold(&t.c, self.n1, 0.5, &mut v.x);
        for i in row(self.n1)..nd {
            v.x[i] = 0.0;
        }
        let k = 1.0 / dot(&v.x[..nd], &v.x[..nd]).sqrt();
        for i in 0..nd {
            v.x[i] = v.x[i] * k;
            v.p[i] = 0.0;
            v.hp[i] = 0.0;
        }
        self.image(true, &v.x, &mut v.hx, &mut v.mx, t);
        let e = dot(&v.x[..nd], &v.hx[..nd]);
        let (passes, e, resid) = self.lowest(true, e, v, t);
        if passes == 0 {
            out.passes[0] = 0;
            return out;
        }
        self.len[5] = 8 * nd;
        out.passes[1] = passes;
        out.e[2] = e;
        out.resid = resid;
        out
    }

    /// `exact4.rs`'s iteration from the start in `x`, one pass spent on it, over every string or, `all` false, over
    /// the members under the metric. With no crossing the residual is `H x - e M x` and the right angles are under
    /// `M`: so `M x` and `M p` take the places of `x` and `p` in the sums that set them. What couples `x` to `p` is 0
    /// there.
    fn lowest(&self, all: bool, e0: f64, v: &mut States, t: &mut Tables) -> (i32, f64, f64) {
        let nd = if all { row(self.ns) } else { row(self.n0) };
        let d = &self.diag[..nd];
        let mut passes = 1;
        let (mut e, mut a22) = (e0, 0.0);
        loop {
            let (mx, mp) = if all { (&v.x[..nd], &v.p[..nd]) } else { (&v.mx[..nd], &v.mp[..nd]) };
            let s = residual(e, d, mx, &v.hx[..nd], mp, &mut v.w[..nd]);
            if s[0] < STOP {
                return (passes, e, s[0].sqrt());
            }
            if passes >= PASSES {
                return (0, e, s[0].sqrt());
            }
            let eps = s[1] / s[2];
            let a02 = if all { s[5] } else { 0.0 };
            let r = direction(e, eps, s[3] - (eps * s[4]), mx, &v.hx[..nd], &v.p[..nd], &mut v.w[..nd]);
            self.image(all, &v.w, &mut v.hw, &mut v.mw, t);
            passes += 1;
            let ww = if all { r[0] } else { dot(&v.w[..nd], &v.mw[..nd]) };
            let k = 1.0 / ww.sqrt();
            let a01 = k * r[1];
            let h = couplings(&v.w[..nd], &v.p[..nd], &v.hw[..nd]);
            let a11 = ((k * k) * h[0]) - e;
            let a12 = k * h[1];
            let mut a = [0.0, a01, a02, 0.0, a01, a11, a12, 0.0, a02, a12, a22 - e, 0.0];
            let mut c = [1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0];
            jacobi(&mut a, &mut c, 3, 4, M128);
            let mut i = 0;
            if a[5] < a[0] {
                i = 1;
            }
            if a[10] < a[5 * i] {
                i = 2;
            }
            let (y0, y1, y2) = (c[4 * i], c[(4 * i) + 1], c[(4 * i) + 2]);
            let s = ((y1 * y1) + (y2 * y2)).sqrt();
            let q = y0 / s;
            let y1 = y1 * k;
            let y = [y0, y1, y2, q * y1, q * y2, s];
            let u = update(y, &mut v.x[..nd], &v.w[..nd], &mut v.p[..nd], &mut v.hx[..nd], &v.hw[..nd], &mut v.hp[..nd]);
            let xx = if all {
                u[1]
            } else {
                step(y, &mut v.mx[..nd], &v.mw[..nd], &mut v.mp[..nd]);
                dot(&v.x[..nd], &v.mx[..nd])
            };
            e = u[0] / xx;
            a22 = u[2];
        }
    }

    /// `hv = H v` and, with no crossing, `mv = M v`: there `v` is carried over the pair's strings once, for both, and
    /// each image is read back onto the members.
    fn image(&self, all: bool, v: &[f64], hv: &mut [f64], mv: &mut [f64], t: &mut Tables) {
        if all {
            lay(v, &mut t.c, self.ns);
            self.pass(true, t);
            fold(&t.x, self.ns, 1.0, hv);
            return;
        }
        self.across(v, t);
        self.pass(false, t);
        self.back(&mut t.x, self.n1);
        cross(&t.x, &mut t.y, self.n0, self.n1);
        self.back(&mut t.y, self.n0);
        fold(&t.y, self.n0, 1.0, hv);
        self.back(&mut t.c, self.n1);
        cross(&t.c, &mut t.y, self.n0, self.n1);
        self.back(&mut t.y, self.n0);
        fold(&t.y, self.n0, 0.5, mv);
    }

    /// The members' state `v` over the pair's strings, in `c`: the shears on the rows, the mirror, the shears on the
    /// rows again.
    fn across(&self, v: &[f64], t: &mut Tables) {
        let (n0, n1) = (self.n0, self.n1);
        lay(v, &mut t.y, n0);
        for i in n0..n1 {
            for j in 0..n0 {
                t.y[(i * ROW) + j] = 0.0;
            }
        }
        self.forth(&mut t.y, n0);
        cross(&t.y, &mut t.c, n1, n0);
        for i in n0..n1 {
            for j in 0..n1 {
                t.c[(i * ROW) + j] = 0.0;
            }
        }
        self.forth(&mut t.c, n1);
        mirror(&mut t.c, n1);
    }

    /// The change from the molecules' orbitals to the pair's, on the rows of `t`. The second molecule's orbital `q`
    /// is the pair's times `L[q][q]` and `L[q][p]` of each `p < q`. An orbital a turn, rising: every string without
    /// `q` takes, for each `p` it holds, the row of the string with `q` in the place of `p`; then the rows with `q`
    /// take their factor.
    fn forth(&self, t: &mut [f64], cols: usize) {
        let st = self.e.st;
        let mut lo = 0;
        while lo < cols {
            let hi = (lo + TILE).min(cols);
            for q in self.na..self.n {
                let l = &self.l[(q - self.na) * st..((q - self.na) + 1) * st];
                for j in 0..self.n1 {
                    let m = self.mask[j];
                    if ((m >> q) & 1) == 1 {
                        continue;
                    }
                    let mut y = [0.0f64; TILE];
                    let y = &mut y[..hi - lo];
                    y.copy_from_slice(&t[(j * ROW) + lo..(j * ROW) + hi]);
                    for p in 0..q {
                        if ((m >> p) & 1) == 0 {
                            continue;
                        }
                        let i = self.at[(m ^ ((1u32 << p) | (1u32 << q))) as usize] as usize;
                        if i < self.n1 {
                            more(y, l[p] * between(m, p, q), &t[(i * ROW) + lo..(i * ROW) + hi]);
                        }
                    }
                    t[(j * ROW) + lo..(j * ROW) + hi].copy_from_slice(y);
                }
                for i in 0..self.n1 {
                    if ((self.mask[i] >> q) & 1) == 1 {
                        for x in t[(i * ROW) + lo..(i * ROW) + hi].iter_mut() {
                            *x = *x * l[q];
                        }
                    }
                }
            }
            lo = hi;
        }
    }

    /// The transpose of `forth`, its steps in reverse order.
    fn back(&self, t: &mut [f64], cols: usize) {
        let st = self.e.st;
        let mut lo = 0;
        while lo < cols {
            let hi = (lo + TILE).min(cols);
            for q in (self.na..self.n).rev() {
                let l = &self.l[(q - self.na) * st..((q - self.na) + 1) * st];
                for i in 0..self.n1 {
                    let m = self.mask[i];
                    if ((m >> q) & 1) == 0 {
                        continue;
                    }
                    let mut y = [0.0f64; TILE];
                    let y = &mut y[..hi - lo];
                    for c in 0..hi - lo {
                        y[c] = t[((i * ROW) + lo) + c] * l[q];
                    }
                    for p in 0..q {
                        if ((m >> p) & 1) == 1 {
                            continue;
                        }
                        let j = self.at[(m ^ ((1u32 << p) | (1u32 << q))) as usize] as usize;
                        more(y, l[p] * between(m, p, q), &t[(j * ROW) + lo..(j * ROW) + hi]);
                    }
                    t[(i * ROW) + lo..(i * ROW) + hi].copy_from_slice(y);
                }
            }
            lo = hi;
        }
    }

    /// The numbers of stage `k`, none where the last solve did not reach it.
    pub fn numbers(&self, k: usize) -> &[f64] {
        let a: &[f64] = match k {
            0 => &self.l,
            1 => &self.e.over,
            2 => &self.own,
            3 => &self.prod,
            4 => &self.stay,
            _ => &self.v.x,
        };
        &a[..self.len[k] / 8]
    }

    /// `p_stage`: the FNV-1a 64 of a stage's bytes.
    pub fn stage(&self, k: usize) -> u64 {
        let mut b = Vec::with_capacity(self.len[k]);
        for v in self.numbers(k) {
            b.extend_from_slice(&v.to_le_bytes());
        }
        fnv_bytes(&b)
    }

    /// The last solve's pass again on its last table, over every string or over the first `n1`: `pin4p --cost` times
    /// it.
    pub fn pass_again(&mut self, all: bool) {
        let mut t = std::mem::take(&mut self.t);
        self.pass(all, &mut t);
        self.t = t;
    }

    /// One pass on the symmetric table `c`: `x`, so that `H c = x + x^T`. Over every string, or over the first `n1`.
    fn pass(&self, all: bool, t: &mut Tables) {
        self.pass_one(all, t);
        self.pass_two(all, t);
    }

    /// One spin's electrons alone: `x = A c`, eight columns a turn, a row's entries in their order.
    fn pass_one(&self, all: bool, t: &mut Tables) {
        let m = if all { self.ns } else { self.n1 };
        let ne = self.ne;
        let mut lo = 0;
        while lo < m {
            for j in 0..m {
                let from: &[f64; 8] = t.c[(j * ROW) + lo..((j * ROW) + lo) + 8].try_into().expect("8");
                t.pan[8 * j..(8 * j) + 8].copy_from_slice(from);
            }
            for i in 0..m {
                let count = if all { ne } else { self.cut[i] as usize };
                let who = &self.who[i * ne..(i * ne) + count];
                let own = &self.own[i * ne..(i * ne) + count];
                let mut s = [0.0f64; 8];
                for e in 0..count {
                    let r = 8 * (who[e] as usize);
                    let c: &[f64; 8] = t.pan[r..r + 8].try_into().expect("8");
                    for z in 0..8 {
                        s[z] = s[z] + (own[e] * c[z]);
                    }
                }
                t.x[(i * ROW) + lo..((i * ROW) + lo) + 8].copy_from_slice(&s);
            }
            lo += 8;
        }
    }

    /// The two spins against each other, added to `x`: over the pairs `b <= a` of strings of `k + 1` electrons. The
    /// block of a pair is `t[r][q] = c[b - r][a - q]` with the signs of the places `r` and `q`, and it gives
    /// `y[s][p] = sum_r sum_q (rs|pq) t[r][q]` for `x[a - p][b - s]`; half of it where `b` is `a`, for `x^T` counts
    /// it again. Over the first `n1` strings a hole string with `ka` electrons in the first molecule's orbitals gives
    /// up those of the second alone, its places from `ka` on.
    fn pass_two(&self, all: bool, t: &mut Tables) {
        let m = if all { self.ns } else { self.n1 };
        let count = if all { self.hs } else { self.h1 };
        let (np, sp) = (self.e.np, self.e.sp);
        let k1 = self.k + 1;
        let first = |a: usize| if all || (a < self.h0) { 0 } else { self.ka };
        let mut full = [0usize; ORBITALS];
        let mut hold = [0usize; ORBITALS];
        let mut place = [0usize; ORBITALS * ORBITALS];
        let mut c = [0.0f64; ORBITALS * WIDE];
        let mut y = [0.0f64; ORBITALS * WIDE];
        for a in 0..count {
            let la = first(a);
            let va = k1 - la;
            let w = 6 * ((va + 5) / 6);
            let mut o = 0;
            for p in 0..self.n {
                if ((self.hole[a] >> p) & 1) == 1 {
                    full[o] = p;
                    o += 1;
                }
            }
            let left = &self.left[a * k1..(a + 1) * k1];
            // a's rows of c side by side; a place past the last holds 0
            for q in 0..va {
                let from = &t.c[(left[la + q] as usize) * ROW..((left[la + q] as usize) * ROW) + m];
                let f = sign(la + q);
                for j in 0..m {
                    t.g[(j * w) + q] = f * from[j];
                }
            }
            for j in 0..m {
                for q in va..w {
                    t.g[(j * w) + q] = 0.0;
                }
            }
            for z in t.z[..m * w].iter_mut() {
                *z = 0.0;
            }
            // the integrals over its orbitals, va rows of w a pair rs
            let size = va * w;
            for q in 0..va {
                for p in 0..va {
                    place[(q * va) + p] = tri(full[la + q], full[la + p]);
                }
            }
            for rs in 0..np {
                let g = &self.e.over[(rs + 1) * sp..(rs + 2) * sp];
                let u = &mut t.u[rs * size..(rs + 1) * size];
                for q in 0..va {
                    for p in 0..va {
                        u[(q * w) + p] = g[place[(q * va) + p]];
                    }
                    for p in va..w {
                        u[(q * w) + p] = 0.0;
                    }
                }
            }
            for b in 0..=a {
                let lb = first(b);
                let vb = k1 - lb;
                let mut o = 0;
                for p in 0..self.n {
                    if ((self.hole[b] >> p) & 1) == 1 {
                        hold[o] = p;
                        o += 1;
                    }
                }
                let left = &self.left[b * k1..(b + 1) * k1];
                for r in 0..vb {
                    let from = (left[lb + r] as usize) * w;
                    let g = &t.g[from..from + w];
                    let f = sign(lb + r);
                    let (c, y) = (&mut c[r * w..(r + 1) * w], &mut y[r * w..(r + 1) * w]);
                    for q in 0..w {
                        c[q] = f * g[q];
                        y[q] = 0.0;
                    }
                }
                for s in 0..vb {
                    let os = hold[lb + s];
                    for r in 0..s {
                        let rs = ((os * (os + 1)) / 2) + hold[lb + r];
                        pair(&t.u[rs * size..(rs + 1) * size], w, va, r, s, &c, &mut y);
                    }
                    let rs = ((os * (os + 1)) / 2) + os;
                    let u = &t.u[rs * size..(rs + 1) * size];
                    let mut z = 0;
                    while (z + 12) <= w {
                        lone::<12>(u, w, va, s, z, &c, &mut y);
                        z += 12;
                    }
                    if z < w {
                        lone::<6>(u, w, va, s, z, &c, &mut y);
                    }
                }
                let half = if a == b { 0.5 } else { 1.0 };
                for s in 0..vb {
                    let f = half * sign(lb + s);
                    let to = (left[lb + s] as usize) * w;
                    let (z, y) = (&mut t.z[to..to + w], &y[s * w..(s + 1) * w]);
                    for p in 0..w {
                        z[p] = z[p] + (f * y[p]);
                    }
                }
            }
            for p in 0..va {
                let to = &mut t.x[(left[la + p] as usize) * ROW..((left[la + p] as usize) * ROW) + m];
                let f = sign(la + p);
                for j in 0..m {
                    to[j] = to[j] + (f * t.z[(j * w) + p]);
                }
            }
        }
    }
}

/// What the states leave: passes, energies without the nuclei, the last residual, the product's length under the
/// metric.
#[derive(Clone, Copy, Debug, Default)]
struct Out {
    passes: [i32; 2],
    e: [f64; 3],
    resid: f64,
    norm: f64,
}

/// `y[s] += u c[r]` and `y[r] += u c[s]` for the rows `r < s` of a block, `u` the `va` rows of `w` integrals of the
/// pair of orbitals the two rows name.
#[inline(always)]
fn pair(u: &[f64], w: usize, va: usize, r: usize, s: usize, c: &[f64; ORBITALS * WIDE], y: &mut [f64; ORBITALS * WIDE]) {
    let mut z = 0;
    while z < w {
        let mut ys: [f64; 6] = y[(s * w) + z..((s * w) + z) + 6].try_into().expect("6");
        let mut yr: [f64; 6] = y[(r * w) + z..((r * w) + z) + 6].try_into().expect("6");
        let (cr, cs) = (&c[r * w..(r * w) + va], &c[s * w..(s * w) + va]);
        for q in 0..va {
            let e: &[f64; 6] = u[(q * w) + z..((q * w) + z) + 6].try_into().expect("6");
            for p in 0..6 {
                ys[p] = ys[p] + (cr[q] * e[p]);
                yr[p] = yr[p] + (cs[q] * e[p]);
            }
        }
        y[(s * w) + z..((s * w) + z) + 6].copy_from_slice(&ys);
        y[(r * w) + z..((r * w) + z) + 6].copy_from_slice(&yr);
        z += 6;
    }
}

/// `y[s] += u c[s]`, the `W` columns from `z` on.
#[inline(always)]
fn lone<const W: usize>(u: &[f64], w: usize, va: usize, s: usize, z: usize, c: &[f64; ORBITALS * WIDE], y: &mut [f64; ORBITALS * WIDE]) {
    let o = (s * w) + z;
    let mut ys: [f64; W] = y[o..o + W].try_into().expect("a block");
    let cs = &c[s * w..(s * w) + va];
    for q in 0..va {
        let e: &[f64; W] = u[(q * w) + z..((q * w) + z) + W].try_into().expect("a block");
        for p in 0..W {
            ys[p] = ys[p] + (cs[q] * e[p]);
        }
    }
    y[o..o + W].copy_from_slice(&ys);
}

/// `y += c x`.
#[inline(always)]
fn more(y: &mut [f64], c: f64, x: &[f64]) {
    let x = &x[..y.len()];
    for k in 0..y.len() {
        y[k] = y[k] + (c * x[k]);
    }
}

/// A packed state as a table, both halves.
fn lay(v: &[f64], t: &mut [f64], m: usize) {
    let mut bi = 0;
    while bi < m {
        let mut bj = 0;
        while bj <= bi {
            for i in bi..(bi + BLOCK).min(m) {
                let o = row(i);
                for j in bj..(bj + BLOCK).min(i) {
                    t[(i * ROW) + j] = v[o + j];
                    t[(j * ROW) + i] = v[o + j];
                }
            }
            bj += BLOCK;
        }
        bi += BLOCK;
    }
    for i in 0..m {
        t[(i * ROW) + i] = R2 * v[row(i) + i];
    }
}

/// The half of `c (t + t^T)`.
fn fold(t: &[f64], m: usize, c: f64, v: &mut [f64]) {
    let mut bi = 0;
    while bi < m {
        let mut bj = 0;
        while bj <= bi {
            for i in bi..(bi + BLOCK).min(m) {
                let o = row(i);
                for j in bj..(bj + BLOCK).min(i) {
                    v[o + j] = c * (t[(i * ROW) + j] + t[(j * ROW) + i]);
                }
            }
            bj += BLOCK;
        }
        bi += BLOCK;
    }
    for i in 0..m {
        let d = t[(i * ROW) + i];
        v[row(i) + i] = R2I * (c * (d + d));
        if (i & 1) == 0 {
            v[(row(i) + i) + 1] = 0.0;
        }
    }
}

/// `to[j][i] = from[i][j]` for `rows` rows and `cols` columns of `from`.
fn cross(from: &[f64], to: &mut [f64], rows: usize, cols: usize) {
    let mut bi = 0;
    while bi < rows {
        let mut bj = 0;
        while bj < cols {
            for i in bi..(bi + BLOCK).min(rows) {
                for j in bj..(bj + BLOCK).min(cols) {
                    to[(j * ROW) + i] = from[(i * ROW) + j];
                }
            }
            bj += BLOCK;
        }
        bi += BLOCK;
    }
}

/// The half under the diagonal on both sides of it.
fn mirror(t: &mut [f64], m: usize) {
    let mut bi = 0;
    while bi < m {
        let mut bj = 0;
        while bj <= bi {
            for i in bi..(bi + BLOCK).min(m) {
                for j in bj..(bj + BLOCK).min(i) {
                    t[(j * ROW) + i] = t[(i * ROW) + j];
                }
            }
            bj += BLOCK;
        }
        bi += BLOCK;
    }
}

/// The step of the metric's images: `x <- y0 x + y1 w + y2 p`, `p <- z1 w + z2 p - s x`.
fn step(c: [f64; 6], x: &mut [f64], w: &[f64], p: &mut [f64]) {
    let n = x.len();
    let (w, p) = (&w[..n], &mut p[..n]);
    for i in 0..n {
        let (a, b, d) = (x[i], w[i], p[i]);
        x[i] = ((c[0] * a) + (c[1] * b)) + (c[2] * d);
        p[i] = ((c[3] * b) + (c[4] * d)) - (c[5] * a);
    }
}

// ------------------------------------------------------------------ the scripts and what `pin4p.rs` writes

/// A call of a script; a nucleus as its molecule, its charge, its count, where it stands.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Init,
    Atom(At),
    Solve(i32),
}

/// A nucleus of a script: its molecule, its charge, its count, where it stands.
pub type At = (i32, i32, i32, [f64; 3]);

/// The pairs of the scripts, by script and name.
pub fn pairs() -> Vec<(&'static str, Vec<(&'static str, Vec<At>)>)> {
    let o = [0.0; 3];
    let h = |s: i32, x: f64, y: f64, z: f64| (s, 1, 1, [x, y, z]);
    let two = |x: f64| vec![h(0, 0.0, 0.0, 0.0), h(0, 0.0, 0.0, 1.4), h(1, x, 0.0, 0.0), h(1, x, 0.0, 1.4)];
    let hf = [(0, 9, 19, o), h(0, 0.0, 0.0, 1.75), h(1, 0.7, 0.0, 5.25), h(1, -0.7, 0.0, 5.25)];
    let small = vec![
        ("H2 H2 3", two(3.0)),
        ("H2 H2 4", two(4.0)),
        ("H2 H2 6", two(6.0)),
        ("H2 H2 turned", vec![h(0, 0.0, 0.0, 0.0), h(0, 0.0, 0.0, 1.4), h(1, 4.0, 0.0, 0.7), h(1, 5.4, 0.0, 0.7)]),
        ("HF H2", hf.to_vec()),
        ("HF HF", vec![(0, 9, 19, o), h(0, 0.0, 0.0, 1.75), (1, 9, 19, [0.0, 0.0, 5.25]), h(1, 1.5, 0.0, 6.125)]),
        (
            "H2O H2",
            vec![(0, 8, 16, o), h(0, 1.5, 0.0, 1.25), h(0, -1.5, 0.0, 1.25), h(1, 0.0, 0.0, -4.5), h(1, 0.0, 0.0, -5.9)],
        ),
    ];
    let waters = vec![(
        "linear_R2.9",
        vec![
            (0, 8, 16, o),
            h(0, 0.0, 0.0, 1.94357384),
            h(0, 1.9300704789, 0.0, -0.2287077129),
            (1, 8, 16, [0.0, 0.0, 5.4802057614]),
            h(1, 1.4529262884, 0.0, 6.7711296445),
            h(1, -1.4529262884, 0.0, 6.7711296445),
        ],
    )];
    let far = vec![("H2 HF 40", vec![h(0, 0.7, 0.0, 0.0), h(0, -0.7, 0.0, 0.0), (1, 9, 19, [0.0, 0.0, 40.0]), h(1, 0.0, 0.0, 41.75)])];
    let swapped = vec![
        ("HF H2", hf.to_vec()),
        ("exchanged", hf.map(|(s, z, a, r)| (1 - s, z, a, r)).to_vec()),
        ("moved", hf.map(|(s, z, a, r)| (s, z, a, [r[0] + 1.25, r[1] - 0.5, r[2] + 3.0])).to_vec()),
        ("turned", hf.map(|(s, z, a, r)| (s, z, a, turned(r))).to_vec()),
    ];
    vec![("small", small), ("waters", waters), ("far", far), ("swapped", swapped)]
}

/// The five scripts of the brief's B9.
pub fn scripts() -> Vec<(&'static str, Vec<Call>)> {
    let mut out: Vec<(&'static str, Vec<Call>)> = Vec::new();
    for (name, list) in pairs() {
        let mut calls = Vec::new();
        for (_, m) in list {
            calls.push(Call::Init);
            calls.extend(m.into_iter().map(Call::Atom));
            calls.push(Call::Solve(3));
        }
        out.push((name, calls));
    }
    let at = |s: i32, z: i32, a: i32, x: f64, y: f64, w: f64| Call::Atom((s, z, a, [x, y, w]));
    let h = |s: i32, x: f64, y: f64, w: f64| Call::Atom((s, 1, 1, [x, y, w]));
    let mut refuse = vec![
        // no electron, 5; none on the second side, 5; then two of hydrogen's pairs stand at depths 1, 2 and 3, and
        // what is refused after them moves no reading
        Call::Init, Call::Solve(3), h(0, 0.0, 0.0, 0.0), h(0, 0.0, 0.0, 1.4), Call::Solve(3),
        h(1, 3.0, 0.0, 0.0), h(1, 3.0, 0.0, 1.4), Call::Solve(0), Call::Solve(2), Call::Solve(9),
        // more charge than nucleons, 1; no row in the table, 2; no such side, 3; a place that is no number, an
        // endless one, one 1/128 of a bohr from a nucleus of its own molecule and one as near to the other's, 4
        at(0, 2, 1, 0.0, 0.0, 4.0), at(0, 0, 1, 0.0, 0.0, 4.0), at(1, 11, 23, 0.0, 0.0, 4.0), h(2, 0.0, 0.0, 4.0), h(-1, 0.0, 0.0, 4.0),
        h(0, f64::NAN, 0.0, 4.0), h(1, 0.0, f64::INFINITY, 4.0), h(0, 0.0078125, 0.0, 0.0), h(0, 3.0078125, 0.0, 0.0),
        // a third hydrogen leaves an electron without its pair, 10; three oxygens beside them are 18 orbitals, 6
        h(0, 0.0, 3.0, 0.0), Call::Solve(3),
        at(0, 8, 16, 0.0, 0.0, 6.0), at(0, 8, 16, 0.0, 0.0, 9.0), at(0, 8, 16, 0.0, 0.0, 12.0), Call::Solve(3),
        // two of nitrogen's pairs are 20 orbitals, 9; two BeH2 are 14 and 3,003 strings, 9
        Call::Init, at(0, 7, 14, 0.0, 0.0, 0.0), at(0, 7, 14, 0.0, 0.0, 2.0625), at(1, 7, 14, 6.0, 0.0, 0.0), at(1, 7, 14, 6.0, 0.0, 2.0625),
        Call::Solve(1),
        Call::Init, at(0, 4, 9, 0.0, 0.0, 0.0), h(0, 0.0, 0.0, 2.5), h(0, 0.0, 0.0, -2.5), at(1, 4, 9, 6.0, 0.0, 0.0), h(1, 6.0, 0.0, 2.5),
        h(1, 6.0, 0.0, -2.5), Call::Solve(1),
        // two of hydrogen's pairs across each other in 1/64 of a bohr, 7
        Call::Init, h(0, 0.0078125, 0.0, 0.0), h(0, -0.0078125, 0.0, 0.0), h(1, 0.0, 0.0078125, 0.0), h(1, 0.0, -0.0078125, 0.0),
        Call::Solve(1),
        // oxygen with two hydrogens 4 bohr off, which `e_solve` refuses, 8
        Call::Init, h(0, 0.0, 0.0, -6.0), h(0, 0.0, 0.0, -7.4), at(1, 8, 16, 0.0, 0.0, 0.0), h(1, 4.0, 0.0, 0.0), h(1, 0.0, 4.0, 0.0),
        Call::Solve(1),
        // CH2, whose lowest state is not its own mirror, 10
        Call::Init, at(0, 6, 12, 0.0, 0.0, 0.0), h(0, 1.5, 0.0, 1.25), h(0, -1.5, 0.0, 1.25), h(1, 0.0, 0.0, -4.5), h(1, 0.0, 0.0, -5.9),
        Call::Solve(1),
        // ten hydrogens fill a side, an eleventh is refused, 3, and beside hydrogen's pair they give the most members
        Call::Init,
    ];
    refuse.extend((0..11).map(|i| h(0, 0.0, 0.0, 1.5 * (i as f64))));
    refuse.extend([h(1, 4.0, 0.0, 0.0), h(1, 4.0, 0.0, 1.4), Call::Solve(1)]);
    out.push(("refuse", refuse));
    out
}

/// Run one call; `p_init` returns nothing, and its record says 0.
pub fn run(p: &mut Pair4, c: Call) -> i32 {
    match c {
        Call::Init => {
            p.init();
            0
        }
        Call::Atom((s, z, a, r)) => p.atom(s, z, a, r[0], r[1], r[2]),
        Call::Solve(depth) => p.solve(depth),
    }
}

/// The record after a call that returned `ret`; `engine/kernel/PINS4P_SHAPE.md` names its fields.
pub fn record(p: &Pair4, ret: i32) -> String {
    let h = &p.head;
    let whole = [ret, h.atoms, h.electrons, h.strings, h.dets, h.passes[0] + h.passes[1], h.refusals, h.why];
    let mut out: Vec<String> = whole.iter().map(|v| v.to_string()).collect();
    out.extend(h.energy.iter().map(|&v| bits(v)));
    out.extend(h.step.iter().map(|&v| bits(v)));
    out.extend([bits(h.resid), bits(h.norm)]);
    out.extend((0..6).map(|k| format!("\"0x{:016x}\"", p.stage(k))));
    format!("[{}]", out.join(","))
}

/// A call as `pins4p.json` gives it: the export, then its arguments, a whole number as it is and an f64 by its bits.
fn call_json(c: Call) -> String {
    match c {
        Call::Init => "[\"p_init\"]".to_string(),
        Call::Atom((s, z, a, r)) => format!("[\"p_atom\",{s},{z},{a},{},{},{}]", bits(r[0]), bits(r[1]), bits(r[2])),
        Call::Solve(depth) => format!("[\"p_solve\",{depth}]"),
    }
}

/// `engine/kernel/pins4p.json`.
pub fn pins_json() -> String {
    let all = scripts();
    let mut out = String::from("{\n");
    for (name, calls) in &all {
        let mut p = Pair4::new();
        let recs: Vec<String> = calls
            .iter()
            .map(|&c| {
                let ret = run(&mut p, c);
                record(&p, ret)
            })
            .collect();
        out.push_str(&format!("\"{}\":[\n{}\n],\n", name, recs.join(",\n")));
    }
    out.push_str("\"calls\":{\n");
    let lists: Vec<String> = all
        .iter()
        .map(|(name, calls)| format!("\"{}\":[\n{}\n]", name, calls.iter().map(|&c| call_json(c)).collect::<Vec<_>>().join(",\n")))
        .collect();
    out.push_str(&lists.join(",\n"));
    out.push_str("\n}\n}\n");
    out
}
