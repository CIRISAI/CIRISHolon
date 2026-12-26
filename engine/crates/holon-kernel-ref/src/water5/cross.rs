//! The crossing (`engine/kernel/briefs/CROSSING.md`, brief 13): the seventh column of the molecule's law, a term on a
//! pair of molecules in the pass. This file holds the term, the row that lays it, and the calls `x_*` on the Mirror.
//!
//! A child of `water5`, as the law is. [`x_term`], [`x_read`] and [`x_contact`] are the kernel's text in Rust, in its
//! order of arithmetic: `src_s5x/9x_cross5.wat` is typed from them, operation for operation. A vector is written for
//! `c` in x, y, z, and its three lines share no number, so x and y take two lanes and z one with the same bits. The
//! one sum that is taken in lanes is the one over the sites, and it is written here in its two lanes.
//!
//! **A contact** is a hydrogen of one molecule, the donor, against the oxygen of the other, the acceptor. A pair has
//! four, in the order of the engine's `ct_pair_contacts` with the pass's `i` as unit A:
//!
//! | k | donor | its hydrogen | acceptor |
//! |---|---|---|---|
//! | 0, 1 | `i` | 1, 2 | `j` |
//! | 2, 3 | `j` | 1, 2 | `i` |
//!
//! **The ways.** A pair out of reach leaves by its O-O distance. A pair that reads one contact takes no weight and no
//! weight's slope: four lengths, three comparisons, one call of [`x_contact`]. In water six pairs in ten take that
//! way. The others form their weights first, so a contact's force is scaled once, before its parts are formed. An Out
//! pair asks for its energy alone, and [`x_contact`] returns before the first slope.
//!
//! **What does not change along a pass**, and leaves the bits alone when a text forms it once: the row's products,
//! and a molecule's own frame, its two arms, its bisector and its normal, which read that molecule's sites alone.
//!
//! **`$XSCR5`**, 768 bytes, the term's work. A contact `k` has 64 bytes at `64 k`; `x_pair` lays its row past them.
//!
//! | at | f64 | holds |
//! |---|---|---|
//! | `64 k` + 0 | 3 | the contact's vector H - O_a (Å) |
//! | `64 k` + 24 | 1 | its length `r` (Å) |
//! | `64 k` + 32 | 1 | its weight `w` |
//! | `64 k` + 40 | 1 | its energy under the switch (hartree) |
//! | 256 | 6 | `x_pair`'s row: `p0` to `p5` in bohr and hartree |
//!
//! **A row of kind 6** is TERM5's row 7: `p0` the unit of energy (kJ/mol), `p1` one over the unit of length (1/Å),
//! `p2` the exponent `c0` and `p3` the blend's rate (one over bohr), `p4` and `p5` the switch's start and the cut
//! (Å). Its `(ta, tb)` is (7, 7), which no site pair takes, and its flags word is the record's `fseam`.

use super::fit5::{self, CON_BYTES, MAP_BYTES, TAB_BYTES};
use super::law::{Record, LBANK_HEAD, LREC_BYTES};
use super::*;

/// The crossing's kind (B7) and its row of TERM5.
pub const CROSS: i32 = 6;
pub const CROSS_ROW: usize = 7;
/// The bits of `x_law`'s mask past the law's seven: the crossing left out, and the shortest contact alone.
pub const COL_CROSS: i32 = 128;
pub const OFF_ARGMIN: i32 = 256;
/// The crossing's cut and its band (bohr), choice 2.
pub const XCUT: f64 = 10.0;
pub const XBAND: f64 = 2.0;
/// Two oxygens this much past the cut hold no contact inside it (Å): it is over a molecule's own O-H.
pub const OO_REACH: f64 = 1.1;
/// A contact whose rate times its length over the shortest's is past this is not read, choice 2.
pub const FAR: f64 = 37.0;
/// The engine's floor under a length.
pub const FLOOR: f64 = 1.0e-9;
/// `$XW5`, `$XSCR5`, `$XTAB5`, `$XCON5` and `$XMAP5` (B1).
pub const XW5_BASE: u32 = 0x540_0000;
pub const XSCR5_BASE: u32 = 0x540_0100;
pub const XTAB5_BASE: u32 = 0x540_0400;
pub const XCON5_BASE: u32 = 0x540_1000;
pub const XMAP5_BASE: u32 = 0x540_2000;
/// The map's head and a row of it (B2), the bank with record 2, and record 2's place.
pub const XMAP_HEAD: usize = 64;
pub const XMAP_ROW: usize = 160;
pub const REC2: usize = LBANK_HEAD + 2 * LREC_BYTES;
pub const LBANK3_BYTES: usize = REC2 + LREC_BYTES;

// ------------------------------------------------------------------------------------------- the table

/// `$XTAB5` as the term reads it.
#[derive(Clone, Debug)]
pub struct XTab {
    pub n: usize,
    /// One over bohr.
    pub c0: f64,
    pub beta: f64,
    /// The box of the four coordinates: its least corner and its sides.
    pub lo: [f64; 4],
    pub rng: [f64; 4],
    /// The spline's tail: its constant and its four slopes.
    pub tail: [f64; 5],
    /// The sites' four scaled coordinates and their weights, zeros past `n`.
    pub x: [[f64; 64]; 4],
    pub w: [f64; 64],
}

impl XTab {
    pub fn read(b: &[u8]) -> XTab {
        let f = |at: usize| get_f64(b, at);
        let four = |at: usize| [0, 1, 2, 3].map(|j| f(at + 8 * j));
        let column = |j: usize| std::array::from_fn(|i| f(512 + 512 * j + 8 * i));
        XTab {
            n: get_i32(b, 0) as usize,
            c0: f(8),
            beta: f(16),
            lo: four(32),
            rng: four(64),
            tail: std::array::from_fn(|j| f(96 + 8 * j)),
            x: [0, 1, 2, 3].map(column),
            w: column(4),
        }
    }
}

// ------------------------------------------------------------------------------------------- the term (B4, B6)

/// A molecule's three sites, or the forces on them.
pub type Sites = [[f64; 3]; 3];

/// What the term reads along a pass: the table, the row's six numbers, the argmin word and the exponential.
#[derive(Clone, Debug)]
pub struct Served {
    pub t: XTab,
    pub p: [f64; 6],
    pub argmin: bool,
    pub exp: fn(f64) -> f64,
}

pub(super) fn floored(x: f64) -> f64 {
    if x < FLOOR {
        FLOOR
    } else {
        x
    }
}

pub(super) fn cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])]
}

/// `$x_term(ra, rb, shx, shy, out)` (B6): the crossing between molecules `i` and `j`, `sh` the pass's shift. Returns
/// the pair's energy and the sum of its forces' sizes, and adds the forces into the pair's scratch `fi` and `fj`
/// unless the pair is Out.
pub fn x_term(
    s: &Served,
    ri: &Sites,
    rj: &Sites,
    sh: [f64; 2],
    out: bool,
    fi: &mut Sites,
    fj: &mut Sites,
) -> (f64, f64) {
    let ox = (ri[0][0] - rj[0][0]) - sh[0];
    let oy = (ri[0][1] - rj[0][1]) - sh[1];
    let oz = ri[0][2] - rj[0][2];
    let reach = s.p[5] + OO_REACH;
    if ((ox * ox) + (oy * oy)) + (oz * oz) >= reach * reach {
        return (0.0, 0.0);
    }
    x_read(s, ri, rj, sh, out, fi, fj)
}

/// `$x_read`: the contacts of a pair in reach. `x_pair` calls it too, with its own row and no shift.
pub fn x_read(
    s: &Served,
    ri: &Sites,
    rj: &Sites,
    sh: [f64; 2],
    out: bool,
    fi: &mut Sites,
    fj: &mut Sites,
) -> (f64, f64) {
    let [p0, p1, _, p3, _, p5] = s.p;
    let sh = [sh[0], sh[1], 0.0];
    // 1. H - O_a, of the pass's own differences, i's site less j's; z takes no shift
    let mut d = [[0.0f64; 3]; 4];
    for c in 0..3 {
        d[0][c] = (ri[1][c] - rj[0][c]) - sh[c];
        d[1][c] = (ri[2][c] - rj[0][c]) - sh[c];
        d[2][c] = -((ri[0][c] - rj[1][c]) - sh[c]);
        d[3][c] = -((ri[0][c] - rj[2][c]) - sh[c]);
    }
    // 2. the four lengths, two lanes at a time, and the shortest, the first on a tie
    let mut r = [0.0f64; 4];
    for k in 0..4 {
        r[k] = floored(dot(d[k], d[k]).sqrt());
    }
    let (mut km, mut rm) = (0, r[0]);
    for k in 1..4 {
        if r[k] < rm {
            (km, rm) = (k, r[k]);
        }
    }
    // 3. past the cut the term is 0; a NaN takes no exponential and comes back
    if !(rm <= p5) {
        return (if rm > p5 { 0.0 } else { rm }, 0.0);
    }
    // 4. the contacts read: the shortest, and under the blend each whose x is at 37 or under (a NaN is not)
    let rate = p3 * p1;
    let mut x = [0.0f64; 4];
    let mut read = [false; 4];
    for k in 0..4 {
        x[k] = rate * (r[k] - rm);
        read[k] = k == km || (!s.argmin && x[k] <= FAR);
    }
    let mut contact = |k: usize, w: f64| {
        if k < 2 {
            x_contact(s, ri, rj, 1 + k, d[k], r[k], w, out, fi, fj)
        } else {
            x_contact(s, rj, ri, k - 1, d[k], r[k], w, out, fj, fi)
        }
    };
    // 5. the short way: one contact, of weight 1
    if read.iter().filter(|&&on| on).count() == 1 {
        let (e, size) = contact(km, 1.0);
        return (p0 * e, size);
    }
    // 6. the weights over their sum; the shortest's is 1 before the division
    let (mut w, mut z) = ([0.0f64; 4], 0.0f64);
    for k in 0..4 {
        if read[k] {
            w[k] = if k == km { 1.0 } else { (s.exp)(-x[k]) };
            z = z + w[k];
        }
    }
    // 7. each contact's energy and force; one past the cut has none and keeps its weight
    let (mut et, mut e, mut size) = ([0.0f64; 4], 0.0f64, 0.0f64);
    for k in 0..4 {
        if read[k] {
            w[k] = w[k] / z;
            if r[k] <= p5 {
                let (ek, sk) = contact(k, w[k]);
                et[k] = ek;
                size = size + sk;
            }
            e = e + (w[k] * et[k]);
        }
    }
    // 8. the weights' own slope, along each contact: + on its hydrogen, - on its oxygen
    if !out {
        let g = p0 * rate;
        for k in 0..4 {
            if read[k] {
                let q = ((g * w[k]) * (et[k] - e)) / r[k];
                let (fh, fo) = if k < 2 { (&mut fi[1 + k], &mut fj[0]) } else { (&mut fj[k - 1], &mut fi[0]) };
                let mut f = [0.0f64; 3];
                for c in 0..3 {
                    f[c] = d[k][c] * q;
                    fh[c] = fh[c] + f[c];
                    fo[c] = fo[c] - f[c];
                }
                size = size + (2.0 * ((f[0].abs() + f[1].abs()) + f[2].abs()));
            }
        }
    }
    (p0 * e, size)
}

/// `$x_contact`: one contact at or inside the cut. `don` and `acc` are the donor's and the acceptor's sites, `h` the
/// donor's hydrogen, `d` the vector H - O_a and `r` its length, `w` the contact's weight. Returns its energy under
/// the switch (hartree, without the weight) and the sum of its forces' sizes. Its forces, times the weight and the
/// unit of energy, go into the donor's scratch `fd` and the acceptor's `fa` unless the pair is Out.
#[allow(clippy::too_many_arguments)]
fn x_contact(
    s: &Served,
    don: &Sites,
    acc: &Sites,
    h: usize,
    d: [f64; 3],
    r: f64,
    w: f64,
    out: bool,
    fd: &mut Sites,
    fa: &mut Sites,
) -> (f64, f64) {
    let (t, [p0, p1, p2, _, p4, p5]) = (&s.t, s.p);
    // 1. the switch (LAW.md, B6), its slope in 1/Å
    let (sw, dsw) = if r <= p4 {
        (1.0, 0.0)
    } else {
        let wd = p5 - p4;
        let x = (r - p4) / wd;
        let x2 = x * x;
        let x3 = x2 * x;
        (
            ((1.0 - (10.0 * x3)) + ((15.0 * x3) * x)) - ((6.0 * x3) * x2),
            ((((-30.0) * x2) + (60.0 * x3)) - ((30.0 * x3) * x)) / wd,
        )
    };
    // 2. the donor's arm from H to its oxygen, the acceptor's two arms, its bisector and its normal
    let (mut a, mut v1, mut v2, mut b) = ([0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3]);
    for c in 0..3 {
        a[c] = don[0][c] - don[h][c];
        v1[c] = acc[1][c] - acc[0][c];
        v2[c] = acc[2][c] - acc[0][c];
        b[c] = v1[c] + v2[c];
    }
    let m = cross(v1, v2);
    // one over each length, and the four unit vectors
    let ir = 1.0 / r;
    let ia = 1.0 / floored(dot(a, a).sqrt());
    let ib = 1.0 / floored(dot(b, b).sqrt());
    let im = 1.0 / floored(dot(m, m).sqrt());
    let (mut u, mut ah, mut bh, mut nh) = ([0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3]);
    for c in 0..3 {
        u[c] = d[c] * ir;
        ah[c] = a[c] * ia;
        bh[c] = b[c] * ib;
        nh[c] = m[c] * im;
    }
    // 3. the four coordinates (B4): the length in bohr, the cosine at the hydrogen, the contact along the bisector,
    // and the azimuth
    let mut cd = -dot(ah, u);
    if cd < -1.0 {
        cd = -1.0;
    }
    if cd > 1.0 {
        cd = 1.0;
    }
    let pb = dot(u, bh);
    let un = dot(u, nh);
    let y = [r * p1, cd, pb, (((2.0 * un) * un) + (pb * pb)) - 1.0];
    // 4. the spline: the scaled coordinates, then the sites two at a time, the even places in lane 0
    let mut ys = [0.0f64; 4];
    for j in 0..4 {
        ys[j] = (y[j] - t.lo[j]) / t.rng[j];
    }
    let mut sum = [0.0f64; 2];
    let mut g = [[0.0f64; 2]; 4];
    let mut i = 0;
    while i < t.n {
        for l in 0..2 {
            let d0 = ys[0] - t.x[0][i + l];
            let d1 = ys[1] - t.x[1][i + l];
            let d2 = ys[2] - t.x[2][i + l];
            let d3 = ys[3] - t.x[3][i + l];
            let q = (((d0 * d0) + (d1 * d1)) + (d2 * d2)) + (d3 * d3);
            let k = t.w[i + l] * q.sqrt();
            sum[l] = sum[l] + (k * q);
            g[0][l] = g[0][l] + (k * d0);
            g[1][l] = g[1][l] + (k * d1);
            g[2][l] = g[2][l] + (k * d2);
            g[3][l] = g[3][l] + (k * d3);
        }
        i += 2;
    }
    let tail =
        (((t.tail[0] + (t.tail[1] * ys[0])) + (t.tail[2] * ys[1])) + (t.tail[3] * ys[2])) + (t.tail[4] * ys[3]);
    let shape = tail + (sum[0] + sum[1]);
    // 5. the energy (hartree)
    let ex = (s.exp)(-(p2 * y[0]));
    let se = shape * ex;
    let e = -(sw * se);
    if out {
        return (e, 0.0);
    }
    // 6. the force along each coordinate: the spline's slope on it, its scale, the exponential, the switch, the
    // weight and the unit of energy; on the length also the exponential's own slope and the switch's
    let mut k = [0.0f64; 4];
    for j in 0..4 {
        k[j] = (t.tail[1 + j] + (3.0 * (g[j][0] + g[j][1]))) / t.rng[j];
    }
    let fw = p0 * w;
    let f = (fw * sw) * ex;
    let cr = ((f * p1) * (k[0] - (p2 * shape))) + ((fw * dsw) * se);
    let c1 = f * k[1];
    let c3 = f * k[3];
    // the azimuth is 2 un un + pb pb - 1: its part goes to the two cosines
    let fb = (f * k[2]) + ((2.0 * pb) * c3);
    let fn_ = (4.0 * un) * c3;
    // 7. the parts, each a force
    let fbr = fb * ir;
    let fnr = fn_ * ir;
    let along = (cr - (pb * fbr)) - (un * fnr);
    let (ca, co) = (-(c1 * ia), c1 * ir);
    let (cb, cn) = (fb * ib, fn_ * im);
    let (mut fu, mut fo, mut fc, mut kb, mut kn) = ([0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3], [0.0f64; 3]);
    for c in 0..3 {
        // on H through the contact's length and direction, and its opposite on O_a
        fu[c] = ((u[c] * along) + (bh[c] * fbr)) + (nh[c] * fnr);
        // on the donor's oxygen, and on the acceptor's, through the cosine at H
        fo[c] = (u[c] + (ah[c] * cd)) * ca;
        fc[c] = (ah[c] + (u[c] * cd)) * co;
        // on each hydrogen of the acceptor through its bisector
        kb[c] = (u[c] - (bh[c] * pb)) * cb;
        // the normal's, before its two products
        kn[c] = (u[c] - (nh[c] * un)) * cn;
    }
    let n1 = cross(v2, kn);
    let n2 = cross(kn, v1);
    // 8. the five sites, in the order H, O_a, O_d and the acceptor's two hydrogens
    let mut size = [0.0f64; 3];
    for c in 0..3 {
        let f1 = kb[c] + n1[c];
        let f2 = kb[c] + n2[c];
        let fh = fu[c] - (fo[c] + fc[c]);
        let fx = (fc[c] - fu[c]) - (f1 + f2);
        fd[h][c] = fd[h][c] + fh;
        fa[0][c] = fa[0][c] + fx;
        fd[0][c] = fd[0][c] + fo[c];
        fa[1][c] = fa[1][c] + f1;
        fa[2][c] = fa[2][c] + f2;
        size[c] = (((fh.abs() + fx.abs()) + fo[c].abs()) + f1.abs()) + f2.abs();
    }
    (e, (size[0] + size[1]) + size[2])
}

// ------------------------------------------------------------------------------------------- the words (B1)

/// `$XW5`'s words, the table, the constants and the map. No boot and no init clears any of them.
#[derive(Clone, Debug)]
pub struct Cross {
    refusals: i32,
    why: i32,
    /// `poly5` reads the first and lays the second.
    pub(super) fitted: i32,
    pub(super) argmin: i32,
    /// `$XTAB5`, `$XCON5` and `$XMAP5`; zero in a module that holds no map. The gate writes into them.
    pub tab: Vec<u8>,
    pub con: Vec<u8>,
    pub map: Vec<u8>,
}

impl Cross {
    pub(super) fn new() -> Cross {
        Cross {
            refusals: 0,
            why: 0,
            fitted: 0,
            argmin: 0,
            tab: vec![0; TAB_BYTES],
            con: vec![0; CON_BYTES],
            map: vec![0; MAP_BYTES],
        }
    }
}

impl Mirror {
    /// A fresh instance of the crossing's module: the law's, with the bank's room for record 2 and the map.
    pub fn new_cross(t: &Table5, l: &law::Table5l, map: &[u8]) -> Mirror {
        assert_eq!(map.len(), MAP_BYTES);
        let mut m = Mirror::new_law(t, l);
        m.laws.bank.resize(LBANK3_BYTES, 0);
        m.cross.map = map.to_vec();
        m
    }

    // ---------------------------------------------------------- what the parent reads (B5)

    /// The pass's reading of kind 6: row 7, the argmin word and the table.
    pub(super) fn crossing(&self) -> Option<Box<Served>> {
        let r = self.term_row(CROSS_ROW);
        let argmin = self.cross.argmin != 0;
        (r.kind == CROSS)
            .then(|| Box::new(Served { t: XTab::read(&self.cross.tab), p: r.p, argmin, exp: self.laws.exp }))
    }

    /// B5 item 2: a row of kind 6 fails one of its rules, each written so that a NaN fails it. It stands at row 7
    /// alone and under law 2 alone; its unit of energy is no larger than a kind-5 row's amplitude; its three rates
    /// are over 0; its switch starts at 0 or over; its cut is over that start and at the COULOMB row's or under.
    pub(super) fn cross_rows_bad(&self) -> bool {
        let cut = self.row_of(COULOMB_SF).p[1];
        (0..8).map(|i| (i, self.term_row(i))).filter(|(_, r)| r.kind == CROSS).any(|(i, r)| {
            let [p0, p1, p2, p3, p4, p5] = r.p;
            !(i == CROSS_ROW
                && self.l_now() == 2
                && p0.abs() <= law::AMP_MAX
                && p1 > 0.0
                && p2 > 0.0
                && p3 > 0.0
                && p4 >= 0.0
                && p5 > p4
                && p5 <= cut)
        })
    }

    // ---------------------------------------------------------- the calls (B3, B7)

    /// A refusal: `$XW5`'s count and its code, and −1.
    fn xrefuse(&mut self, code: i32) -> i32 {
        self.cross.refusals += 1;
        self.cross.why = code;
        -1
    }

    /// `x_fit(fnv) -> i32` (B3): the law's numbers from the map, as record 2 of the bank. A refused fit writes
    /// nothing but its refusal.
    pub fn x_fit(&mut self, fnv: u64) -> i32 {
        if self.n5 != 0 {
            return self.xrefuse(1);
        }
        if fnv_bytes(&self.cross.map) != fnv {
            return self.xrefuse(2);
        }
        let Some(f) = fit5::fit(&self.cross.map, &self.laws.bank[LBANK_HEAD + LREC_BYTES..REC2]) else {
            return self.xrefuse(3);
        };
        self.cross.tab = f.tab;
        self.cross.con = f.con;
        self.cross.fitted = 1;
        self.laws.bank[REC2..LBANK3_BYTES].copy_from_slice(&f.rec);
        put_i32(&mut self.laws.bank, 0, 3);
        0
    }

    /// `x_law(k, off, fnv) -> i32` (B7): `l_law(k, off & 127, fnv)`, then TERM5's row 7 and the mask's nine bits.
    pub fn x_law(&mut self, k: i32, off: i32, fnv: u64) -> i32 {
        if off & !511 != 0 {
            return self.xrefuse(4);
        }
        if self.l_law(k, off & 127, fnv) != 0 {
            return -1;
        }
        self.laws.off = off;
        self.cross.argmin = (off >> 8) & 1;
        let at = TERM5_OFF + 64 * CROSS_ROW;
        self.const5[at..at + 64].fill(0);
        if k < 2 || off & COL_CROSS != 0 {
            return 0;
        }
        let r = Record::read(&self.laws.bank[REC2..]);
        let l = r.unit_l;
        for (o, x) in [(0, CROSS), (4, 7), (8, 7), (12, r.fseam)] {
            put_i32(&mut self.const5, at + o, x);
        }
        let (c0, beta) = (get_f64(&self.cross.tab, 8), get_f64(&self.cross.tab, 16));
        for (i, x) in [r.unit_e, 1.0 / l, c0, beta, (XCUT - XBAND) * l, XCUT * l].into_iter().enumerate() {
            put_f64(&mut self.const5, at + 16 + 8 * i, x);
        }
        0
    }

    /// `x_pair(k) -> f64` (B7): the crossing of the map's pair `k` (hartree), read in bohr by the rule the mask
    /// names. Refused with code 5, and 0.0, for a row that is no pair's or before a fit.
    pub fn x_pair(&mut self, k: i32) -> f64 {
        if self.cross.fitted == 0 || k as u32 >= get_i32(&self.cross.map, 0) as u32 {
            self.xrefuse(5);
            return 0.0;
        }
        let at = XMAP_HEAD + XMAP_ROW * k as usize;
        let site = |i: usize| [0, 1, 2].map(|c| get_f64(&self.cross.map, at + 24 * i + 8 * c));
        let (don, acc) = ([site(0), site(1), site(2)], [site(3), site(4), site(5)]);
        let t = XTab::read(&self.cross.tab);
        let p = [1.0, 1.0, t.c0, t.beta, XCUT - XBAND, XCUT];
        let s = Served { t, p, argmin: self.cross.argmin != 0, exp: self.laws.exp };
        let (mut fi, mut fj) = ([[0.0; 3]; 3], [[0.0; 3]; 3]);
        x_read(&s, &don, &acc, [0.0, 0.0], true, &mut fi, &mut fj).0
    }

    /// `x_const(k) -> f64`: word `k` of `$XCON5`, 0.0 past its 48.
    pub fn x_const(&self, k: i32) -> f64 {
        if k as u32 >= 48 {
            return 0.0;
        }
        get_f64(&self.cross.con, 8 * k as usize)
    }

    /// `x_site(i, j) -> f64`: site `i`'s scaled coordinate `j`, its weight for `j` 4, 0.0 past the 64 places or the
    /// five columns.
    pub fn x_site(&self, i: i32, j: i32) -> f64 {
        if i as u32 >= 64 || j as u32 >= 5 {
            return 0.0;
        }
        get_f64(&self.cross.tab, 512 + 512 * j as usize + 8 * i as usize)
    }

    /// `x_knots() -> i32`: the table's sites.
    pub fn x_knots(&self) -> i32 {
        get_i32(&self.cross.tab, 0)
    }

    /// `x_source() -> i32`: the map's word, 0 for the engine's record and 1 for the kernel's own pairs.
    pub fn x_source(&self) -> i32 {
        get_i32(&self.cross.map, 12)
    }

    /// `x_hash() -> i64` (B7): one FNV-1a 64 over `$XTAB5` and record 2.
    pub fn x_hash(&self) -> u64 {
        fnv_bytes(&[&self.cross.tab[..], &self.laws.bank[REC2..LBANK3_BYTES]].concat())
    }
    pub fn x_refusals(&self) -> i32 {
        self.cross.refusals
    }
    pub fn x_why(&self) -> i32 {
        self.cross.why
    }

    /// The fit's five digests, the words the gate reads at `$XCON5` + 512.
    pub fn x_digests(&self) -> [u64; 5] {
        std::array::from_fn(|s| get_u64(&self.cross.con, 512 + 8 * s))
    }
}
