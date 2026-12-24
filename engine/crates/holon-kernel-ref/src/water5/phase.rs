//! The phases' referee (`engine/kernel/briefs/PHASES.md`, brief 3): water's state read from a composite's volume
//! and energy on the sheet, one mesh over that plane that holds steam, the liquid and six ices.
//!
//! The kernel holds the sheet's bytes as the host wrote them and finds an element through two grids of buckets
//! (the brief's B4). This file holds the sheet the other way: parsed into records of its own, with no buckets.
//! After the hint and its neighbours a read tests every element in the order of its index at the first width,
//! then every element at the second (B14). The two must give the same bits: every number of a read is one
//! double, formed by `+ - * /`, the square root and `floor`, one operation at a time in the brief's order.

use crate::nucleus3::fnv_bytes;

/// The volume at which the map of volumes changes from even steps to the steps of `lg`, m³/kg (B4).
pub const V0: f64 = 2.0e-3;
/// The two widths of a read (B8) and the width by which an element's box is grown in a grid (B4).
pub const EPS1: f64 = 1.0e-14;
pub const EPS2: f64 = 1.0e-9;
pub const MARGIN: f64 = 1.0e-8;
pub const NN_MAX: u32 = 65_536;
pub const NE_MAX: u32 = 65_536;
pub const LIST_MAX: u64 = 1_048_576;
/// `p_base` and `p_cap` (B11): where the host writes the sheet, and the most bytes it holds.
pub const P_BASE: i32 = 0x023B_1000;
pub const P_CAP: i32 = 4_456_464;
pub const MAGIC: &[u8; 8] = b"HSHEET05";
const TWOM52: f64 = 1.0 / 4_503_599_627_370_496.0;

/// A node of the sheet: `v` m³/kg, `u` J/kg, `T` K, `p` Pa.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Node {
    pub v: f64,
    pub u: f64,
    pub t: f64,
    pub p: f64,
}

/// An element: its nodes `a`, `b`, `c`, `d` (`d` is -1 in a three-node element), its kind, its phases `A`, `B`,
/// `C` and the element across each of its four sides.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Elem {
    pub n: [i32; 4],
    pub kind: u8,
    pub ph: [i8; 3],
    pub nb: [i32; 4],
}

/// `x - x = 0`: a finite number.
pub fn fin(x: f64) -> bool {
    x - x == 0.0
}

/// `lg(x)` of B4, for a double above 0: its exponent and the share of its mantissa, read from its bits.
pub fn lg(x: f64) -> f64 {
    let b = x.to_bits();
    let e = ((b >> 52) & 0x7ff) as i64 - 1023;
    let m = b & 0x000f_ffff_ffff_ffff;
    e as f64 + (m as f64) * TWOM52
}

/// `cl(x)` of B4: a bucket's index from 0 to 63.
pub fn cl(x: f64) -> i32 {
    let y = (x * 64.0 * 0.999999).floor();
    if !(y > 0.0) {
        0
    } else if y > 63.0 {
        63
    } else {
        y as i32
    }
}

fn clamp(x: f64) -> f64 {
    if x < 0.0 {
        0.0
    } else if x > 1.0 {
        1.0
    } else {
        x
    }
}

fn least4(a: f64, b: f64, c: f64, d: f64) -> f64 {
    let mut m = a;
    if b < m {
        m = b;
    }
    if c < m {
        m = c;
    }
    if d < m {
        m = d;
    }
    m
}

fn greatest4(a: f64, b: f64, c: f64, d: f64) -> f64 {
    let mut m = a;
    if b > m {
        m = b;
    }
    if c > m {
        m = c;
    }
    if d > m {
        m = d;
    }
    m
}

/// The reader. The fields named in B2 are the kernel's words; the rest is this file's own holding of the sheet.
#[derive(Clone, Debug)]
pub struct Phases {
    /// `ph5`: a sheet is booted.
    pub booted: bool,
    /// `plast`: the element that answered last, -1 for none. (The kernel's word is 0 before a boot; `p_last`
    /// reads -1 there.)
    pub last: i32,
    pub refusals: i32,
    pub why: i32,
    pub nn: i32,
    pub ne: i32,
    pub tph: f64,
    /// `vmin`, `vmax`, `umin`, `umax`, `pmin`, `pmax`, `hmin`, `hmax`.
    pub bounds: [f64; 8],
    /// `lv0`, `lvd`, `lp0`, `lpd`, `ud`, `vd`, `hd`.
    pub maps: [f64; 7],
    pub out: [f64; 14],
    /// `nhint`, `nnb`, `nsearch`, `npass2`, `nmiss`.
    pub counts: [i64; 5],
    pub nodes: Vec<Node>,
    pub els: Vec<Elem>,
    /// An element's shape: 0 four corners; 1 corners `a` and `d` at one place; 2 corners `b` and `c` at one
    /// place; 3 three nodes.
    pub shape: Vec<u8>,
    pub hlo: Vec<f64>,
    pub hhi: Vec<f64>,
    /// The entries of each grid's lists, as the boot counted them (the kernel's `start[4096]`).
    pub listed: [u64; 2],
    /// The booted sheet's bytes, for the digest.
    bytes: Vec<u8>,
    // a test's scratch: no reading shows it
    s_: f64,
    t_: f64,
    w1: f64,
    w2: f64,
    eps: f64,
    /// The elements a read has tested (the referee's own count; no kernel word).
    pub tests: u64,
    /// A fault planted by a test: 0 none; 1 steam's pressure is interpolated as the other phases' are; 2 the
    /// discriminant of the four-corner inverse is read as `k1 k1 - 2 k0 k2`; 3 the place of a three-corner element
    /// is divided with no guard at its doubled corner; 4 the four-corner inverse tries its second root first.
    pub plant: u32,
}

impl Default for Phases {
    fn default() -> Self {
        Self::new()
    }
}

impl Phases {
    pub fn new() -> Phases {
        Phases {
            booted: false,
            last: 0,
            refusals: 0,
            why: 0,
            nn: 0,
            ne: 0,
            tph: 0.0,
            bounds: [0.0; 8],
            maps: [0.0; 7],
            out: [0.0; 14],
            counts: [0; 5],
            nodes: Vec::new(),
            els: Vec::new(),
            shape: Vec::new(),
            hlo: Vec::new(),
            hhi: Vec::new(),
            listed: [0; 2],
            bytes: Vec::new(),
            s_: 0.0,
            t_: 0.0,
            w1: 0.0,
            w2: 0.0,
            eps: EPS1,
            tests: 0,
            plant: 0,
        }
    }

    /// A refusal (B11): `prefusals + 1`, `pwhy <- code`, and nothing else changes.
    fn refuse(&mut self, code: i32) -> i32 {
        self.refusals += 1;
        self.why = code;
        -2
    }

    fn xv(&self, v: f64) -> f64 {
        if v < V0 {
            0.5 * (v - self.bounds[0]) / self.maps[5]
        } else {
            0.5 + 0.5 * (lg(v) - self.maps[0]) / self.maps[1]
        }
    }

    fn xp(&self, p: f64) -> f64 {
        if p > 0.0 {
            (lg(p) - self.maps[2]) / self.maps[3]
        } else {
            0.0
        }
    }

    fn yu(&self, u: f64) -> f64 {
        (u - self.bounds[2]) / self.maps[4]
    }

    fn yh(&self, h: f64) -> f64 {
        (h - self.bounds[6]) / self.maps[6]
    }

    /// `p_boot` (B4): `bytes` is what the host wrote, all `len` of it.
    pub fn p_boot(&mut self, bytes: &[u8]) -> i32 {
        if self.booted {
            return self.refuse(9);
        }
        let len = bytes.len();
        if len < 16 || &bytes[0..8] != MAGIC {
            return self.refuse(3);
        }
        let u32at = |o: usize| u32::from_le_bytes(bytes[o..o + 4].try_into().unwrap());
        let i32at = |o: usize| i32::from_le_bytes(bytes[o..o + 4].try_into().unwrap());
        let f64at = |o: usize| f64::from_le_bytes(bytes[o..o + 8].try_into().unwrap());
        let (nn, ne) = (u32at(8), u32at(12));
        if !(3..=NN_MAX).contains(&nn) || !(1..=NE_MAX).contains(&ne) || len != 16 + 32 * nn as usize + 36 * ne as usize {
            return self.refuse(3);
        }
        let (nn, ne) = (nn as usize, ne as usize);
        let mut nodes = Vec::with_capacity(nn);
        for i in 0..nn {
            let o = 16 + 32 * i;
            let n = Node { v: f64at(o), u: f64at(o + 8), t: f64at(o + 16), p: f64at(o + 24) };
            if !(fin(n.v) && fin(n.u) && fin(n.t) && fin(n.p) && n.v > 0.0 && n.t > 0.0 && n.p > 0.0) {
                return self.refuse(4);
            }
            nodes.push(n);
        }
        let e0 = 16 + 32 * nn;
        let at = |i: i32, j: i32| nodes[i as usize].v == nodes[j as usize].v && nodes[i as usize].u == nodes[j as usize].u;
        let node_ok = |x: i32| x >= 0 && (x as usize) < nn;
        let ph8 = |x: i8| (0..=7).contains(&x);
        let mut els = Vec::with_capacity(ne);
        let mut shape = Vec::with_capacity(ne);
        for e in 0..ne {
            let o = e0 + 36 * e;
            let el = Elem {
                n: [i32at(o), i32at(o + 4), i32at(o + 8), i32at(o + 12)],
                kind: bytes[o + 16],
                ph: [bytes[o + 17] as i8, bytes[o + 18] as i8, bytes[o + 19] as i8],
                nb: [i32at(o + 20), i32at(o + 24), i32at(o + 28), i32at(o + 32)],
            };
            let [a, b, c, d] = el.n;
            let [pa, pb, pc] = el.ph;
            let k = el.kind;
            let fields = k <= 2
                && node_ok(a)
                && node_ok(b)
                && node_ok(c)
                && (if k == 2 { d == -1 } else { node_ok(d) })
                && ph8(pa)
                && match k {
                    0 => pb == -1 && pc == -1,
                    1 => ph8(pb) && pb != pa && pc == -1,
                    _ => ph8(pb) && ph8(pc) && pa != pb && pa != pc && pb != pc,
                }
                && el.nb.iter().all(|&q| q >= -1 && (q as i64) < ne as i64);
            if !fields {
                return self.refuse(5);
            }
            if k == 2 {
                if at(a, b) || at(b, c) || at(a, c) {
                    return self.refuse(6);
                }
                shape.push(3u8);
            } else {
                let (ad, bc) = (at(a, d), at(b, c));
                if at(a, b) || at(c, d) || at(a, c) || at(b, d) || (ad && bc) {
                    return self.refuse(6);
                }
                shape.push(if ad { 1 } else if bc { 2 } else { 0 });
            }
            els.push(el);
        }
        // the bounds: the least and the greatest over the nodes in the order of their index
        let (mut vmin, mut vmax, mut umin, mut umax, mut pmin, mut pmax) = (nodes[0].v, nodes[0].v, nodes[0].u, nodes[0].u, nodes[0].p, nodes[0].p);
        for n in &nodes[1..] {
            if n.v < vmin {
                vmin = n.v;
            }
            if n.v > vmax {
                vmax = n.v;
            }
            if n.u < umin {
                umin = n.u;
            }
            if n.u > umax {
                umax = n.u;
            }
            if n.p < pmin {
                pmin = n.p;
            }
            if n.p > pmax {
                pmax = n.p;
            }
        }
        if !(vmin < V0 && V0 < vmax && umin < umax && pmin < pmax) {
            return self.refuse(7);
        }
        // an element's enthalpies: its nodes' u + p v at the least and at the greatest of its own nodes' pressures
        let (mut hlo, mut hhi) = (Vec::with_capacity(ne), Vec::with_capacity(ne));
        let (mut hmin, mut hmax) = (0.0, 0.0);
        for (e, el) in els.iter().enumerate() {
            let k = if el.n[3] < 0 { 3 } else { 4 };
            let mut pl = nodes[el.n[0] as usize].p;
            let mut ph = pl;
            for j in 1..k {
                let p = nodes[el.n[j] as usize].p;
                if p < pl {
                    pl = p;
                }
                if p > ph {
                    ph = p;
                }
            }
            let (mut lo, mut hi) = (0.0, 0.0);
            for j in 0..k {
                let n = &nodes[el.n[j] as usize];
                let (h1, h2) = (n.u + pl * n.v, n.u + ph * n.v);
                let (a, b) = (if h1 < h2 { h1 } else { h2 }, if h1 < h2 { h2 } else { h1 });
                if j == 0 {
                    lo = a;
                    hi = b;
                } else {
                    if a < lo {
                        lo = a;
                    }
                    if b > hi {
                        hi = b;
                    }
                }
            }
            hlo.push(lo);
            hhi.push(hi);
            if e == 0 {
                hmin = lo;
                hmax = hi;
            } else {
                if lo < hmin {
                    hmin = lo;
                }
                if hi > hmax {
                    hmax = hi;
                }
            }
        }
        if !(hmin < hmax) {
            return self.refuse(7);
        }
        let lv0 = lg(V0);
        let lp0 = lg(pmin);
        let bounds = [vmin, vmax, umin, umax, pmin, pmax, hmin, hmax];
        let maps = [lv0, lg(vmax) - lv0, lp0, lg(pmax) - lp0, umax - umin, V0 - vmin, hmax - hmin];
        // The two grids' lists are counted, grid 0 first. The kernel writes them; this file holds none. The maps
        // read the words the kernel has stored by now, so they are set here and taken back if the boot is refused.
        let (keep_bounds, keep_maps) = (self.bounds, self.maps);
        self.bounds = bounds;
        self.maps = maps;
        let mut listed = [0u64; 2];
        for (grid, total) in listed.iter_mut().enumerate() {
            for (e, el) in els.iter().enumerate() {
                if grid == 1 && shape[e] == 3 {
                    continue;
                }
                let k = if el.n[3] < 0 { 3 } else { 4 };
                let (mut ax, mut bx, mut ay, mut by) = (0.0, 0.0, 0.0, 0.0);
                for j in 0..k {
                    let n = &nodes[el.n[j] as usize];
                    let x = if grid == 0 { n.v } else { n.p };
                    if j == 0 {
                        ax = x;
                        bx = x;
                    } else {
                        if x < ax {
                            ax = x;
                        }
                        if x > bx {
                            bx = x;
                        }
                    }
                    if grid == 0 {
                        if j == 0 {
                            ay = n.u;
                            by = n.u;
                        } else {
                            if n.u < ay {
                                ay = n.u;
                            }
                            if n.u > by {
                                by = n.u;
                            }
                        }
                    }
                }
                if grid == 1 {
                    ay = hlo[e];
                    by = hhi[e];
                }
                let (mx, my) = (MARGIN * (bx - ax), MARGIN * (by - ay));
                let (i0, i1, j0, j1) = if grid == 0 {
                    (cl(self.xv(ax - mx)), cl(self.xv(bx + mx)), cl(self.yu(ay - my)), cl(self.yu(by + my)))
                } else {
                    (cl(self.xp(ax - mx)), cl(self.xp(bx + mx)), cl(self.yh(ay - my)), cl(self.yh(by + my)))
                };
                if i1 >= i0 && j1 >= j0 {
                    *total += (i1 - i0 + 1) as u64 * (j1 - j0 + 1) as u64;
                }
            }
            if *total > LIST_MAX {
                self.bounds = keep_bounds;
                self.maps = keep_maps;
                return self.refuse(8);
            }
        }
        self.nn = nn as i32;
        self.ne = ne as i32;
        self.nodes = nodes;
        self.els = els;
        self.shape = shape;
        self.hlo = hlo;
        self.hhi = hhi;
        self.listed = listed;
        self.bytes = bytes.to_vec();
        self.last = -1;
        self.booted = true;
        self.eps = EPS1;
        ne as i32
    }

    /// Four corners (B5): the inverse of `(s, t) -> (x, y)`, corners `a` (0, 0), `b` (1, 0), `c` (1, 1), `d` (0, 1).
    #[allow(clippy::too_many_arguments)]
    fn inv(&mut self, xa: f64, xb: f64, xc: f64, xd: f64, ya: f64, yb: f64, yc: f64, yd: f64, x: f64, y: f64) -> bool {
        let eps = self.eps;
        let (xlo, xhi) = (least4(xa, xb, xc, xd), greatest4(xa, xb, xc, xd));
        let (ylo, yhi) = (least4(ya, yb, yc, yd), greatest4(ya, yb, yc, yd));
        let (dx, dy) = (xhi - xlo, yhi - ylo);
        if !(x >= xlo - eps * dx && x <= xhi + eps * dx && y >= ylo - eps * dy && y <= yhi + eps * dy) {
            return false;
        }
        if !(dx > 0.0 && dy > 0.0) {
            return false;
        }
        let (rx, ry) = (1.0 / dx, 1.0 / dy);
        let (ex, ey, fx, fy) = ((xb - xa) * rx, (yb - ya) * ry, (xd - xa) * rx, (yd - ya) * ry);
        let (gx, gy, hx, hy) = ((xa - xb + xc - xd) * rx, (ya - yb + yc - yd) * ry, (x - xa) * rx, (y - ya) * ry);
        let k2 = gx * fy - gy * fx;
        let k1 = ex * fy - ey * fx + hx * gy - hy * gx;
        let k0 = hx * ey - hy * ex;
        let mut w = k1 * k1 - if self.plant == 2 { 2.0 } else { 4.0 } * k0 * k2;
        if !(w >= 0.0) {
            return false;
        }
        w = w.sqrt();
        let q = -0.5 * (k1 + if k1 < 0.0 { -w } else { w });
        for r in 0..2 {
            let t = if (r == 0) != (self.plant == 4) { k0 / q } else { q / k2 };
            let (qx, qy) = (ex + gx * t, ey + gy * t);
            let s = if qx.abs() > qy.abs() { (hx - fx * t) / qx } else { (hy - fy * t) / qy };
            if s >= -eps && s <= 1.0 + eps && t >= -eps && t <= 1.0 + eps {
                self.s_ = clamp(s);
                self.t_ = clamp(t);
                return true;
            }
        }
        false
    }

    /// Three corners 0, 1, 2 (B5): leaves `W1` and `W2`, the weights of corners 1 and 2.
    #[allow(clippy::too_many_arguments)]
    fn tri(&mut self, x0: f64, y0: f64, x1: f64, y1: f64, x2: f64, y2: f64, x: f64, y: f64) -> bool {
        let eps = self.eps;
        let (bx, by, cx, cy, px, py) = (x1 - x0, y1 - y0, x2 - x0, y2 - y0, x - x0, y - y0);
        let det = bx * cy - by * cx;
        if det == 0.0 {
            return false;
        }
        let rd = 1.0 / det;
        let w1 = (px * cy - py * cx) * rd;
        let w2 = (bx * py - by * px) * rd;
        let w0 = 1.0 - w1 - w2;
        if !(w0 >= -eps && w1 >= -eps && w2 >= -eps) {
            return false;
        }
        self.w1 = clamp(w1);
        self.w2 = clamp(w2);
        true
    }

    /// `st(1)` and `st(2)` (B5): the place of a four-node element two of whose corners are one place.
    fn st(&mut self, shape: u8) {
        let (w1, w2) = (self.w1, self.w2);
        if shape == 1 {
            let r = w1 + w2;
            self.s_ = if r > 1.0 { 1.0 } else { r };
            self.t_ = if r > 0.0 || self.plant == 3 { w2 / r } else { 0.0 };
        } else {
            self.s_ = w1;
            let r = 1.0 - w1;
            let t = if r > 0.0 { w2 / r } else { 0.0 };
            self.t_ = if t > 1.0 { 1.0 } else { t };
        }
    }

    fn corners(&self, e: usize) -> (Node, Node, Node, Node) {
        let n = self.els[e].n;
        let d = if n[3] < 0 { Node::default() } else { self.nodes[n[3] as usize] };
        (self.nodes[n[0] as usize], self.nodes[n[1] as usize], self.nodes[n[2] as usize], d)
    }

    /// The state of a four-node element at `(s, t)` (B5): all fourteen slots.
    fn fill(&mut self, e: usize, s: f64, t: f64) {
        let (a, b, c, d) = self.corners(e);
        let el = self.els[e];
        let o = &mut self.out;
        let (w0, w1, w2, w3) = ((1.0 - s) * (1.0 - t), s * (1.0 - t), s * t, (1.0 - s) * t);
        let v = w0 * a.v + w1 * b.v + w2 * c.v + w3 * d.v;
        o[0] = w0 * a.t + w1 * b.t + w2 * c.t + w3 * d.t;
        o[2] = v;
        o[3] = s;
        o[4] = t;
        if el.kind == 0 {
            o[1] = if el.ph[0] == 0 && self.plant != 1 {
                (w0 * a.p * a.v + w1 * b.p * b.v + w2 * c.p * c.v + w3 * d.p * d.v) / v
            } else {
                w0 * a.p + w1 * b.p + w2 * c.p + w3 * d.p
            };
            o[5] = 1.0;
            o[6] = 0.0;
            o[7] = 0.0;
            o[8] = v;
            o[9] = 0.0;
            o[10] = 0.0;
            o[11] = w0 * a.u + w1 * b.u + w2 * c.u + w3 * d.u;
            o[12] = 0.0;
            o[13] = 0.0;
        } else {
            o[5] = 1.0 - t;
            o[6] = t;
            o[7] = 0.0;
            o[8] = (1.0 - s) * a.v + s * b.v;
            o[9] = (1.0 - s) * d.v + s * c.v;
            o[10] = 0.0;
            o[1] = if el.ph[0] == 0 { ((1.0 - s) * a.p * a.v + s * b.p * b.v) / o[8] } else { (1.0 - s) * a.p + s * b.p };
            o[11] = (1.0 - s) * a.u + s * b.u;
            o[12] = (1.0 - s) * d.u + s * c.u;
            o[13] = 0.0;
        }
    }

    /// An element's test by volume and energy (B6). A test that rejects writes no word.
    pub fn in_vu(&mut self, e: usize, v: f64, u: f64) -> bool {
        self.tests += 1;
        let (a, b, c, d) = self.corners(e);
        let sh = self.shape[e];
        if sh == 3 {
            if !self.tri(a.v, a.u, b.v, b.u, c.v, c.u, v, u) {
                return false;
            }
            let mut w0 = 1.0 - self.w1 - self.w2;
            if w0 < 0.0 {
                w0 = 0.0;
            }
            self.out = [a.t, a.p, v, 0.0, 0.0, w0, self.w1, self.w2, a.v, b.v, c.v, a.u, b.u, c.u];
            return true;
        }
        if sh == 0 {
            if !self.inv(a.v, b.v, c.v, d.v, a.u, b.u, c.u, d.u, v, u) {
                return false;
            }
        } else {
            let z = if sh == 1 { c } else { d };
            if !self.tri(a.v, a.u, b.v, b.u, z.v, z.u, v, u) {
                return false;
            }
            self.st(sh);
        }
        let (s, t) = (self.s_, self.t_);
        self.fill(e, s, t);
        true
    }

    /// An element's test by pressure and enthalpy (B7). A test that rejects writes no word.
    pub fn in_ph(&mut self, e: usize, p: f64, h: f64) -> bool {
        self.tests += 1;
        let sh = self.shape[e];
        if sh == 3 {
            return false;
        }
        let eps = self.eps;
        let (a, b, c, d) = self.corners(e);
        let el = self.els[e];
        let steam = el.ph[0] == 0;
        let (ha, hb, hc, hd) = (a.u + p * a.v, b.u + p * b.v, c.u + p * c.v, d.u + p * d.v);
        if el.kind == 1 {
            if a.p == b.p {
                return false;
            }
            let s = if steam {
                let (x, y) = (a.v * (p - a.p), b.v * (b.p - p));
                if x + y == 0.0 {
                    return false;
                }
                x / (x + y)
            } else {
                (p - a.p) / (b.p - a.p)
            };
            if !(s >= -eps && s <= 1.0 + eps) {
                return false;
            }
            let sc = clamp(s);
            let (h_a, h_b) = ((1.0 - sc) * ha + sc * hb, (1.0 - sc) * hd + sc * hc);
            if h_a == h_b {
                return false;
            }
            let t = (h - h_a) / (h_b - h_a);
            if !(t >= -eps) {
                return false;
            }
            if t > 1.0 + eps {
                // the step at the dense side (the brief's section 3, item 6)
                if !steam || hc == hd {
                    return false;
                }
                let q = (h - hd) / (hc - hd);
                if !(q >= -eps && q <= 1.0 + eps) {
                    return false;
                }
                let qc = clamp(q);
                let pl = ((1.0 - qc) * a.p * a.v + qc * b.p * b.v) / ((1.0 - qc) * a.v + qc * b.v);
                let pu = (1.0 - qc) * d.p + qc * c.p;
                if !(p >= pl * (1.0 - 1.0e-12) && p <= pu * (1.0 + 1.0e-12)) {
                    return false;
                }
                self.fill(e, qc, 1.0);
                self.out[1] = p;
                return true;
            }
            self.fill(e, sc, clamp(t));
            return true;
        }
        let (xa, xb, xc, xd, x) = if steam { (a.v * (p - a.p), b.v * (p - b.p), c.v * (p - c.p), d.v * (p - d.p), 0.0) } else { (a.p, b.p, c.p, d.p, p) };
        if sh == 0 {
            if !self.inv(xa, xb, xc, xd, ha, hb, hc, hd, x, h) {
                return false;
            }
        } else {
            let ok = if sh == 1 { self.tri(xa, ha, xb, hb, xc, hc, x, h) } else { self.tri(xa, ha, xb, hb, xd, hd, x, h) };
            if !ok {
                return false;
            }
            self.st(sh);
        }
        let (s, t) = (self.s_, self.t_);
        self.fill(e, s, t);
        true
    }

    fn test(&mut self, grid: usize, e: usize, x: f64, y: f64) -> bool {
        if grid == 0 {
            self.in_vu(e, x, y)
        } else {
            self.in_ph(e, x, y)
        }
    }

    /// Off the sheet (B8): an answer and no refusal.
    fn miss(&mut self) -> i32 {
        self.out = [0.0; 14];
        self.last = -1;
        self.counts[4] += 1;
        -1
    }

    /// B8 from its step (a): the hint, the hint's neighbours, the range, every element at the first width, every
    /// element at the second.
    fn read(&mut self, grid: usize, x: f64, y: f64, hint: i32) -> i32 {
        if hint >= 0 && hint < self.ne {
            if self.test(grid, hint as usize, x, y) {
                self.counts[0] += 1;
                self.last = hint;
                return hint;
            }
            for i in 0..4 {
                let n = self.els[hint as usize].nb[i];
                if n >= 0 && self.test(grid, n as usize, x, y) {
                    self.counts[1] += 1;
                    self.last = n;
                    return n;
                }
            }
        }
        let b = &self.bounds;
        let inside = if grid == 0 { x >= b[0] && x <= b[1] && y >= b[2] && y <= b[3] } else { x >= b[4] && x <= b[5] && y >= b[6] && y <= b[7] };
        if !inside {
            return self.miss();
        }
        self.counts[2] += 1;
        for pass in 0..2 {
            self.eps = if pass == 0 { EPS1 } else { EPS2 };
            for e in 0..self.ne as usize {
                if self.test(grid, e, x, y) {
                    self.eps = EPS1;
                    if pass == 1 {
                        self.counts[3] += 1;
                    }
                    self.last = e as i32;
                    return e as i32;
                }
            }
        }
        self.eps = EPS1;
        self.miss()
    }

    /// `p_vu` (B8).
    pub fn p_vu(&mut self, v: f64, u: f64, hint: i32) -> i32 {
        if !self.booted {
            return self.refuse(1);
        }
        if !(fin(v) && fin(u)) {
            return self.refuse(2);
        }
        self.read(0, v, u, hint)
    }

    /// `p_ph` (B8).
    pub fn p_ph(&mut self, p: f64, h: f64, hint: i32) -> i32 {
        if !self.booted {
            return self.refuse(1);
        }
        if !(fin(p) && fin(h)) {
            return self.refuse(2);
        }
        self.read(1, p, h, hint)
    }

    /// `p_c2` (B9): the square of the sound speed of the state last read, m²/s².
    pub fn p_c2(&mut self) -> f64 {
        if !self.booted {
            self.refuse(1);
            return 0.0;
        }
        if self.last < 0 {
            return 0.0;
        }
        let e = self.last as usize;
        let sh = self.shape[e];
        if sh == 3 {
            return 0.0;
        }
        let (a, b, c, d) = self.corners(e);
        let el = self.els[e];
        let steam = el.ph[0] == 0;
        let (s, t, v, p) = (self.out[3], self.out[4], self.out[2], self.out[1]);
        let (pv, pu);
        if el.kind == 0 && sh != 0 {
            let z = if sh == 1 { c } else { d };
            let (bv, bu, cv, cu) = (b.v - a.v, b.u - a.u, z.v - a.v, z.u - a.u);
            let det = bv * cu - bu * cv;
            if det == 0.0 {
                return 0.0;
            }
            let (fa, fb, fc);
            if steam {
                fa = a.p * a.v;
                fb = b.p * b.v - fa;
                fc = z.p * z.v - fa;
            } else {
                fa = a.p;
                fb = b.p - fa;
                fc = z.p - fa;
            }
            let rd = 1.0 / det;
            let fv = (fb * cu - fc * bu) * rd;
            let fu = (bv * fc - cv * fb) * rd;
            if steam {
                pv = (fv - p) / v;
                pu = fu / v;
            } else {
                pv = fv;
                pu = fu;
            }
        } else {
            let vs = (1.0 - t) * (b.v - a.v) + t * (c.v - d.v);
            let vt = (1.0 - s) * (d.v - a.v) + s * (c.v - b.v);
            let us = (1.0 - t) * (b.u - a.u) + t * (c.u - d.u);
            let ut = (1.0 - s) * (d.u - a.u) + s * (c.u - b.u);
            let (ps, pt);
            if el.kind == 1 {
                pt = 0.0;
                ps = if steam { ((b.p * b.v - a.p * a.v) - p * (b.v - a.v)) / self.out[8] } else { b.p - a.p };
            } else if steam {
                let (na, nb, nc, nd) = (a.p * a.v, b.p * b.v, c.p * c.v, d.p * d.v);
                ps = ((1.0 - t) * (nb - na) + t * (nc - nd) - p * vs) / v;
                pt = ((1.0 - s) * (nd - na) + s * (nc - nb) - p * vt) / v;
            } else {
                ps = (1.0 - t) * (b.p - a.p) + t * (c.p - d.p);
                pt = (1.0 - s) * (d.p - a.p) + s * (c.p - b.p);
            }
            let det = vs * ut - vt * us;
            if det == 0.0 {
                return 0.0;
            }
            let rd = 1.0 / det;
            pv = (ps * ut - pt * us) * rd;
            pu = (pt * vs - ps * vt) * rd;
        }
        let r = v * v * (p * pu - pv);
        if r > 0.0 {
            r
        } else {
            0.0
        }
    }

    /// `p_tp` (B10): the coldest state of the isobar `p` that is as warm as `T`.
    pub fn p_tp(&mut self, t: f64, p: f64) -> i32 {
        if !self.booted {
            return self.refuse(1);
        }
        if !(fin(t) && fin(p)) {
            return self.refuse(2);
        }
        let (hmin, hd) = (self.bounds[6], self.maps[6]);
        let (mut lo, mut hi, mut m0) = (0.0, 0.0, 0.0);
        let (mut has_lo, mut has_hi, mut has_m) = (false, false, false);
        for i in 0..=256 {
            let h = hmin + hd * i as f64 / 256.0;
            if self.read(1, p, h, -1) < 0 {
                if !has_lo {
                    m0 = h;
                    has_m = true;
                }
                continue;
            }
            if self.out[0] < t {
                lo = h;
                has_lo = true;
            } else {
                hi = h;
                has_hi = true;
                break;
            }
        }
        if !has_hi {
            return self.miss();
        }
        if !has_lo {
            if !has_m {
                return self.miss();
            }
            let (mut a, mut b) = (m0, hi);
            for _ in 0..60 {
                let m = 0.5 * (a + b);
                if self.read(1, p, m, -1) < 0 {
                    a = m;
                } else {
                    b = m;
                }
            }
            if self.read(1, p, b, -1) < 0 || self.out[0] > t {
                return self.miss();
            }
            lo = b;
        }
        let mut e = -1;
        for _ in 0..80 {
            let m = 0.5 * (lo + hi);
            let q = self.read(1, p, m, e);
            if q < 0 {
                return self.miss();
            }
            e = q;
            if self.out[0] < t {
                lo = m;
            } else {
                hi = m;
            }
        }
        let h = 0.5 * (lo + hi);
        let q = self.read(1, p, h, e);
        if q < 0 {
            return self.miss();
        }
        self.tph = h;
        q
    }

    /// `p_lens` (B10): the two-phase element that the pressure `p` crosses, by the least index.
    pub fn p_lens(&mut self, p: f64, mode: i32) -> i32 {
        if !self.booted {
            return self.refuse(1);
        }
        if !(fin(p) && (mode == 0 || mode == 1)) {
            return self.refuse(2);
        }
        for e in 0..self.ne as usize {
            let el = self.els[e];
            if el.kind != 1 {
                continue;
            }
            let (pa, pb) = (el.ph[0], el.ph[1]);
            let taken = if mode == 0 { pa == 0 } else { (pa == 1 && pb >= 2) || (pb == 1 && pa >= 2) };
            if !taken {
                continue;
            }
            let (a, b) = (self.nodes[el.n[0] as usize], self.nodes[el.n[1] as usize]);
            if a.p == b.p {
                continue;
            }
            let s = if pa == 0 {
                let (x, y) = (a.v * (p - a.p), b.v * (b.p - p));
                if x + y == 0.0 {
                    continue;
                }
                x / (x + y)
            } else {
                (p - a.p) / (b.p - a.p)
            };
            if !(s >= -EPS1 && s <= 1.0 + EPS1) {
                continue;
            }
            self.fill(e, clamp(s), 0.0);
            self.last = e as i32;
            return e as i32;
        }
        self.miss()
    }

    /// The words of B2 but `prefusals` and `pwhy`, as bits: `ph5`, `plast`, `nn`, `ne`, `tph`, the eight bounds,
    /// the seven words of the maps, the fourteen `OUT` and the five counts. A test reads that a refusal moves none.
    pub fn words(&self) -> Vec<u64> {
        let mut w = vec![self.booted as u64, self.last as u32 as u64, self.nn as u64, self.ne as u64, self.tph.to_bits()];
        w.extend(self.bounds.iter().chain(self.maps.iter()).chain(self.out.iter()).map(|x| x.to_bits()));
        w.extend(self.counts.iter().map(|c| *c as u64));
        w
    }

    // ------------------------------------------------------------------------------------ the readings (B11)

    pub fn p_out(&self, i: i32) -> f64 {
        if (0..14).contains(&i) {
            self.out[i as usize]
        } else {
            0.0
        }
    }

    pub fn p_tph(&self) -> f64 {
        self.tph
    }

    pub fn p_bound(&self, i: i32) -> f64 {
        if (0..8).contains(&i) {
            self.bounds[i as usize]
        } else {
            0.0
        }
    }

    pub fn p_count(&self, i: i32) -> i64 {
        if (0..5).contains(&i) {
            self.counts[i as usize]
        } else {
            0
        }
    }

    pub fn p_nn(&self) -> i32 {
        self.nn
    }

    pub fn p_ne(&self) -> i32 {
        self.ne
    }

    pub fn p_refusals(&self) -> i32 {
        self.refusals
    }

    pub fn p_why(&self) -> i32 {
        self.why
    }

    pub fn p_last(&self) -> i32 {
        if self.booted {
            self.last
        } else {
            -1
        }
    }

    pub fn p_kind(&self) -> i32 {
        if self.booted && self.last >= 0 {
            self.els[self.last as usize].kind as i32
        } else {
            -1
        }
    }

    pub fn p_phase(&self, i: i32) -> i32 {
        if self.booted && self.last >= 0 && (0..3).contains(&i) {
            self.els[self.last as usize].ph[i as usize] as i32
        } else {
            -1
        }
    }

    pub fn p_base(&self) -> i32 {
        P_BASE
    }

    pub fn p_cap(&self) -> i32 {
        P_CAP
    }

    /// `p_digest` (B11): FNV-1a 64 over the sheet's bytes, the shapes, every `HLO`, every `HHI`, `nn`, `ne`, the
    /// eight bounds and the seven words of the maps.
    pub fn p_digest(&mut self) -> i64 {
        if !self.booted {
            self.refuse(1);
            return 0;
        }
        let mut b = Vec::with_capacity(self.bytes.len() + 17 * self.shape.len() + 128);
        b.extend_from_slice(&self.bytes);
        b.extend_from_slice(&self.shape);
        for x in &self.hlo {
            b.extend_from_slice(&x.to_le_bytes());
        }
        for x in &self.hhi {
            b.extend_from_slice(&x.to_le_bytes());
        }
        b.extend_from_slice(&self.nn.to_le_bytes());
        b.extend_from_slice(&self.ne.to_le_bytes());
        for x in self.bounds.iter().chain(self.maps.iter()) {
            b.extend_from_slice(&x.to_le_bytes());
        }
        fnv_bytes(&b) as i64
    }
}
