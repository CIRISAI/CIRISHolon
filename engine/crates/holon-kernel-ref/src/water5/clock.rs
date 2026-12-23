//! The coarse clock's referee (`engine/kernel/briefs/CLOCK.md`): one integer of energy a composite above the
//! window, each level on its own tick, heat between composites that share a face, ice read from the energy.
//!
//! The kernel holds a level as a block table and finds a side's facing leaf by the focus's place in each block
//! (the brief's B3). This file holds the leaves in a map by their level and index in the cube and finds a leaf's
//! neighbour by the composite across its face, walking up to the leaf that holds it. The two must give the same
//! bits: every flux is one double of two values and the step's `K`, and every sum is of integers.

use crate::nucleus3::fnv_bytes;
use std::collections::BTreeMap;

/// One unit of `h` is `2^-40` kJ/mol a molecule.
pub const TWO40: f64 = 1_099_511_627_776.0;
const TWOM40: f64 = 1.0 / 1_099_511_627_776.0;

pub fn pow3(n: i32) -> i64 {
    3i64.pow(n as u32)
}

/// A composite: its level and its index in the cube. Level `l` has `3^(27-l)` composites along each axis. The
/// order is by level, then z, y, x, which is a block's `j`.
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Debug)]
pub struct Cid {
    pub l: i32,
    pub z: i64,
    pub y: i64,
    pub x: i64,
}

impl Cid {
    pub fn parent(self) -> Cid {
        Cid { l: self.l + 1, z: self.z.div_euclid(3), y: self.y.div_euclid(3), x: self.x.div_euclid(3) }
    }
    pub fn child(self, jx: i64, jy: i64, jz: i64) -> Cid {
        Cid { l: self.l - 1, z: 3 * self.z + jz, y: 3 * self.y + jy, x: 3 * self.x + jx }
    }
    /// The composite across side `s`: 0 x-, 1 x+, 2 y-, 3 y+, 4 z-, 5 z+.
    pub fn across(self, s: usize) -> Cid {
        let d = if s & 1 == 1 { 1 } else { -1 };
        let mut c = self;
        match s >> 1 {
            0 => c.x += d,
            1 => c.y += d,
            _ => c.z += d,
        }
        c
    }
    pub fn inside(self) -> bool {
        let n = pow3(27 - self.l);
        (0..n).contains(&self.x) && (0..n).contains(&self.y) && (0..n).contains(&self.z)
    }
}

/// The focus's composite of level `l`, 2 <= l <= 27: the fold's index (SPEC_S5 Amendment 26 item 9).
pub fn p_at(focus: &[i64; 3], l: i32) -> Cid {
    Cid { l, x: focus[0] / pow3(l - 1), y: focus[1] / pow3(l - 1), z: focus[2] / pow3(l - 2) }
}

/// A leaf at a side of its level's block, and what it faces there.
#[derive(Clone, Copy, Debug)]
pub struct Side {
    pub i: u32,
    pub s: u8,
    /// The facing leaf, as (slot of its level, its place there); `None` is the cube's face.
    pub of: Option<(u8, u32)>,
    pub q: f64,
}

/// The leaves of one level.
#[derive(Clone, Debug)]
pub struct Level {
    pub l: i32,
    pub cells: Vec<Cid>,
    /// Each leaf's `j` in its block.
    pub j: Vec<i32>,
    pub h: Vec<i64>,
    /// Faces between two leaves of the level: the lower, the one above it on an axis, and whether the axis is z.
    pub inner: Vec<(u32, u32, bool)>,
    pub sides: Vec<Side>,
    /// The focus's sibling across each side, where the focus's composite is not at that edge of its block.
    pub sib: [Option<u32>; 6],
}

/// What the tests read and the kernel does not hold.
#[derive(Clone, Debug)]
pub struct Stats {
    /// Fluxes formed at each level, and registers delivered from each level.
    pub fluxes: [u64; 28],
    pub deliveries: [u64; 28],
    /// The smallest weight any leaf kept of its own value in one step.
    pub min_weight: f64,
    pub max_abs_h: i64,
    kreg: [[f64; 6]; 28],
}

impl Stats {
    fn new() -> Stats {
        Stats { fluxes: [0; 28], deliveries: [0; 28], min_weight: 1.0, max_abs_h: 0, kreg: [[0.0; 6]; 28] }
    }
}

#[derive(Clone, Debug)]
pub struct Clock {
    pub law: bool,
    pub on: bool,
    pub refusals: i32,
    pub why: i32,
    pub al_s: f64,
    pub al_l: f64,
    pub ell: f64,
    pub c_s: f64,
    pub c_l: f64,
    pub t_m: f64,
    pub rs: f64,
    pub rl: f64,
    pub focus: [i64; 3],
    pub f: i32,
    pub p: i32,
    pub fo: f64,
    pub kz: f64,
    pub ticks: i64,
    pub face_kind: [i32; 6],
    pub face_u: [f64; 6],
    pub wall: [i64; 6],
    /// By level, 2 to 26.
    pub reg: [[i64; 6]; 28],
    pub rem: [i64; 28],
    pub book: [i64; 28],
    pub digit: [i32; 28],
    pub lev: Vec<Level>,
    pub index: BTreeMap<Cid, (u8, u32)>,
    pub stats: Stats,
    /// A fault planted by a test: 0 none; 1 a side's flux is not put in its register; 2 a step's `K` is taken
    /// 13 times; 3 a side of the finest level reads the leaf after its facing leaf; 4 `fo` is not refused.
    pub plant: u32,
}

impl Default for Clock {
    fn default() -> Self {
        Clock::new()
    }
}

impl Clock {
    pub fn new() -> Clock {
        Clock {
            law: false,
            on: false,
            refusals: 0,
            why: 0,
            al_s: 0.0,
            al_l: 0.0,
            ell: 0.0,
            c_s: 0.0,
            c_l: 0.0,
            t_m: 0.0,
            rs: 0.0,
            rl: 0.0,
            focus: [0; 3],
            f: 0,
            p: 0,
            fo: 0.0,
            kz: 0.0,
            ticks: 0,
            face_kind: [0; 6],
            face_u: [0.0; 6],
            wall: [0; 6],
            reg: [[0; 6]; 28],
            rem: [0; 28],
            book: [0; 28],
            digit: [0; 28],
            lev: Vec::new(),
            index: BTreeMap::new(),
            stats: Stats::new(),
            plant: 0,
        }
    }

    fn refuse(&mut self, code: i32) -> i32 {
        self.refusals += 1;
        self.why = code;
        -1
    }

    // ------------------------------------------------------------------ the law (B4, B7)

    pub fn c_law(&mut self, al_s: f64, al_l: f64, ell: f64, c_s: f64, c_l: f64, t_m: f64) -> i32 {
        let ok = |v: f64| v > 0.0 && v < 1.0e6;
        if !(ok(al_s) && ok(al_l) && ok(ell) && ok(c_s) && ok(c_l) && ok(t_m)) {
            return self.refuse(8);
        }
        self.al_s = al_s;
        self.al_l = al_l;
        self.ell = ell;
        self.c_s = c_s;
        self.c_l = c_l;
        self.t_m = t_m;
        let al = al_s.max(al_l);
        self.rs = al_s / al;
        self.rl = al_l / al;
        self.law = true;
        self.on = false;
        1
    }

    pub fn c_u(&self, t: f64) -> f64 {
        if !self.law {
            0.0
        } else if t > self.t_m {
            self.ell + self.c_l * (t - self.t_m)
        } else {
            self.c_s * (t - self.t_m)
        }
    }

    pub fn u_of(h: i64) -> f64 {
        h as f64 * TWOM40
    }

    pub fn w_u(&self, u: f64) -> f64 {
        if u <= 0.0 {
            self.rs * u
        } else if u < self.ell {
            0.0
        } else {
            self.rl * (u - self.ell)
        }
    }

    pub fn w_of(&self, h: i64) -> f64 {
        self.w_u(Self::u_of(h))
    }

    fn h_of_u(u: f64) -> i64 {
        (u * TWO40).round_ties_even() as i64
    }

    // ------------------------------------------------------------------ the mesh (B3)

    /// The leaves of the mesh at a focus, level by level: each with its `j` in its block.
    pub fn mesh(focus: &[i64; 3], f: i32, p: i32) -> Vec<(i32, Vec<(Cid, i32)>)> {
        let mut out = Vec::new();
        let n = pow3(p);
        let top = if f + p == 27 { Cid { l: 27, z: 0, y: 0, x: 0 } } else { p_at(focus, f + p) };
        let mut cells = Vec::with_capacity((n * n * n) as usize);
        for jz in 0..n {
            for jy in 0..n {
                for jx in 0..n {
                    let c = Cid { l: f, z: top.z * n + jz, y: top.y * n + jy, x: top.x * n + jx };
                    cells.push((c, ((jz * n + jy) * n + jx) as i32));
                }
            }
        }
        out.push((f, cells));
        for l in (f + p)..=26 {
            let up = p_at(focus, l + 1);
            let own = p_at(focus, l);
            let mut cells = Vec::with_capacity(26);
            for jz in 0..3 {
                for jy in 0..3 {
                    for jx in 0..3 {
                        let c = up.child(jx, jy, jz);
                        if c != own {
                            cells.push((c, ((jz * 3 + jy) * 3 + jx) as i32));
                        }
                    }
                }
            }
            out.push((l, cells));
        }
        out
    }

    /// Takes a mesh and each leaf's `h`, and finds every face.
    fn install(&mut self, focus: [i64; 3], f: i32, p: i32, mesh: Vec<(i32, Vec<(Cid, i32)>)>, hs: Vec<Vec<i64>>) {
        self.focus = focus;
        self.f = f;
        self.p = p;
        self.lev.clear();
        self.index.clear();
        for (k, ((l, cells), h)) in mesh.into_iter().zip(hs).enumerate() {
            for (i, (c, _)) in cells.iter().enumerate() {
                self.index.insert(*c, (k as u8, i as u32));
            }
            self.lev.push(Level {
                l,
                cells: cells.iter().map(|c| c.0).collect(),
                j: cells.iter().map(|c| c.1).collect(),
                h,
                inner: Vec::new(),
                sides: Vec::new(),
                sib: [None; 6],
            });
        }
        for k in 0..self.lev.len() {
            let l = self.lev[k].l;
            let own = if k > 0 { Some(p_at(&self.focus, l)) } else { None };
            let mut inner = Vec::new();
            let mut sides = Vec::new();
            for (i, c) in self.lev[k].cells.iter().enumerate() {
                for s in 0..6usize {
                    let n = c.across(s);
                    if !n.inside() {
                        sides.push(Side { i: i as u32, s: s as u8, of: None, q: 2.0 });
                        continue;
                    }
                    if let Some(&(_, ix)) = self.index.get(&n) {
                        if s & 1 == 1 {
                            inner.push((i as u32, ix, s >= 4));
                        }
                        continue;
                    }
                    if Some(n) == own {
                        continue;
                    }
                    let mut a = n.parent();
                    let found = loop {
                        if let Some(&at) = self.index.get(&a) {
                            break at;
                        }
                        a = a.parent();
                    };
                    let mut of = found;
                    if self.plant == 3 && k == 0 {
                        let m = self.lev[of.0 as usize].cells.len() as u32;
                        of.1 = (of.1 + 1) % m;
                    }
                    sides.push(Side { i: i as u32, s: s as u8, of: Some(of), q: 2.0 / (1.0 + pow3(a.l - l) as f64) });
                }
            }
            let mut sib = [None; 6];
            if let Some(own) = own {
                for (s, slot) in sib.iter_mut().enumerate() {
                    let n = own.across(s);
                    if n.inside() && n.parent() == own.parent() {
                        *slot = Some(self.index[&n].1);
                    }
                }
            }
            self.lev[k].inner = inner;
            self.lev[k].sides = sides;
            self.lev[k].sib = sib;
        }
    }

    pub fn leaves(&self) -> i32 {
        self.lev.iter().map(|v| v.cells.len() as i32).sum()
    }

    fn slot_of(&self, l: i32) -> Option<usize> {
        self.lev.iter().position(|v| v.l == l)
    }

    /// The leaf at cell `j` of level `l`'s block, as (slot, place).
    fn leaf_at(&self, l: i32, j: i32) -> Option<(usize, usize)> {
        let k = self.slot_of(l)?;
        let i = self.lev[k].j.iter().position(|&v| v == j)?;
        Some((k, i))
    }

    // ------------------------------------------------------------------ begin, faces, paint (B8)

    fn address_ok(x: i64, y: i64, z: i64) -> bool {
        (0..pow3(26)).contains(&x) && (0..pow3(26)).contains(&y) && (0..pow3(25)).contains(&z)
    }

    fn mesh_ok(f: i32, p: i32) -> bool {
        f >= 2 && (1..=3).contains(&p) && f + p <= 27
    }

    #[allow(clippy::too_many_arguments)]
    pub fn c_begin(&mut self, x: i64, y: i64, z: i64, f: i32, p: i32, fo: f64, kz: f64, u0: f64) -> i32 {
        if !self.law {
            return self.refuse(1);
        }
        if !Self::address_ok(x, y, z) {
            return self.refuse(2);
        }
        if !Self::mesh_ok(f, p) {
            return self.refuse(3);
        }
        if !(fo > 0.0 && (12.0 * fo <= 1.0 || self.plant == 4)) {
            return self.refuse(4);
        }
        if !(0.0 <= kz && kz <= 1.0) {
            return self.refuse(5);
        }
        if !(u0.abs() < 4096.0) {
            return self.refuse(6);
        }
        self.fo = fo;
        self.kz = kz;
        self.ticks = 0;
        self.face_kind = [0; 6];
        self.face_u = [0.0; 6];
        self.wall = [0; 6];
        self.reg = [[0; 6]; 28];
        self.rem = [0; 28];
        self.book = [0; 28];
        self.digit = [0; 28];
        self.stats = Stats::new();
        let h0 = Self::h_of_u(u0);
        let mesh = Self::mesh(&[x, y, z], f, p);
        let hs = mesh.iter().map(|(_, c)| vec![h0; c.len()]).collect();
        self.install([x, y, z], f, p, mesh, hs);
        self.on = true;
        self.leaves()
    }

    pub fn c_face(&mut self, s: i32, kind: i32, u: f64) -> i32 {
        if !self.on {
            return self.refuse(1);
        }
        if !((0..=5).contains(&s) && (kind == 0 || kind == 1)) {
            return self.refuse(7);
        }
        if !(u.abs() < 4096.0) {
            return self.refuse(6);
        }
        self.face_kind[s as usize] = kind;
        self.face_u[s as usize] = u;
        0
    }

    pub fn c_paint(&mut self, l: i32, j: i32, u: f64) -> i32 {
        if !self.on {
            return self.refuse(1);
        }
        let Some((k, i)) = self.leaf_at(l, j) else {
            return self.refuse(7);
        };
        if !(u.abs() < 4096.0) {
            return self.refuse(6);
        }
        let h1 = Self::h_of_u(u);
        self.book[l as usize] += h1 - self.lev[k].h[i];
        self.lev[k].h[i] = h1;
        0
    }

    // ------------------------------------------------------------------ the step (B4)

    fn flux(k: f64, d: f64) -> i64 {
        (k * d).round_ties_even() as i64
    }

    /// A step of the level at `slot` by the part `e` of its tick.
    pub fn step_level(&mut self, slot: usize, e: f64) {
        let l = self.lev[slot].l as usize;
        let fe = self.fo * e;
        let mut k = fe * TWO40;
        let mut kzz = (fe * self.kz) * TWO40;
        if self.plant == 2 {
            k *= 13.0;
            kzz *= 13.0;
        }
        let n = self.lev[slot].cells.len();
        // (a)
        let w: Vec<f64> = self.lev[slot].h.iter().map(|&h| self.w_of(h)).collect();
        let mut dh = vec![0i64; n];
        let mut loss = vec![0.0f64; n];
        // (b)
        for &(i, j, z) in &self.lev[slot].inner {
            let f = Self::flux(if z { kzz } else { k }, w[i as usize] - w[j as usize]);
            dh[i as usize] -= f;
            dh[j as usize] += f;
            let c = if z { fe * self.kz } else { fe };
            loss[i as usize] += c;
            loss[j as usize] += c;
        }
        self.stats.fluxes[l] += self.lev[slot].inner.len() as u64;
        // (c)
        for sd in &self.lev[slot].sides {
            let s = sd.s as usize;
            let wo = match sd.of {
                Some((sl, ix)) => self.w_of(self.lev[sl as usize].h[ix as usize]),
                None => {
                    if self.face_kind[s] != 1 {
                        continue;
                    }
                    self.w_u(self.face_u[s])
                }
            };
            let kk = if s >= 4 { kzz } else { k };
            let f = Self::flux(kk * sd.q, w[sd.i as usize] - wo);
            dh[sd.i as usize] -= f;
            if self.plant != 1 {
                self.reg[l][s] += f;
            }
            let c = (if s >= 4 { fe * self.kz } else { fe }) * sd.q;
            loss[sd.i as usize] += c;
            if sd.of.is_some() {
                self.stats.kreg[l][s] += c;
            }
            self.stats.fluxes[l] += 1;
        }
        // (d)
        if slot > 0 {
            let lb = self.lev[slot - 1].l as usize;
            let d = if slot == 1 { pow3(3 * self.p) } else { 27 };
            for s in 0..6 {
                let c = self.reg[lb][s].div_euclid(d);
                self.reg[lb][s] -= c * d;
                let kc = self.stats.kreg[lb][s] / d as f64;
                self.stats.kreg[lb][s] = 0.0;
                match self.lev[slot].sib[s] {
                    Some(ix) => {
                        dh[ix as usize] += c;
                        loss[ix as usize] += kc;
                    }
                    None => {
                        self.reg[l][s] += c;
                        self.stats.kreg[l][s] += kc;
                    }
                }
                self.stats.deliveries[lb] += 1;
            }
        }
        // (e)
        for i in 0..n {
            let h = self.lev[slot].h[i] + dh[i];
            self.lev[slot].h[i] = h;
            self.stats.max_abs_h = self.stats.max_abs_h.max(h.abs());
            self.stats.min_weight = self.stats.min_weight.min(1.0 - loss[i]);
        }
        // (f)
        if slot + 1 == self.lev.len() {
            let d = if slot == 0 { pow3(3 * self.p) } else { 27 };
            for s in 0..6 {
                let c = self.reg[l][s].div_euclid(d);
                self.reg[l][s] -= c * d;
                self.wall[s] += c;
                self.stats.kreg[l][s] = 0.0;
                self.stats.deliveries[l] += 1;
            }
        }
    }

    // ------------------------------------------------------------------ the odometer (B5, B6)

    /// One tick, with no level above `cap` asked to count: the tests' replay runs a level's steps inside one
    /// step of the level above. `c_tick` has `cap` 26.
    pub fn tick_capped(&mut self, cap: i32) {
        self.step_level(0, 1.0);
        self.ticks += 1;
        let mut slot = 1;
        while slot < self.lev.len() && self.lev[slot].l <= cap {
            let l = self.lev[slot].l as usize;
            let radix = if slot == 1 { pow3(2 * self.p) as i32 } else { 9 };
            self.digit[l] += 1;
            if self.digit[l] < radix {
                break;
            }
            self.digit[l] = 0;
            self.step_level(slot, 1.0);
            slot += 1;
        }
    }

    pub fn c_tick(&mut self, n: i64) -> i64 {
        if !self.on {
            return self.refuse(1) as i64;
        }
        if n < 0 {
            return self.refuse(7) as i64;
        }
        for _ in 0..n {
            self.tick_capped(26);
        }
        self.ticks
    }

    fn settle(&mut self) -> i32 {
        let mut below = 0.0f64;
        let mut count = 0;
        for slot in 1..self.lev.len() {
            let l = self.lev[slot].l as usize;
            let radix = if slot == 1 { pow3(2 * self.p) } else { 9 };
            let e = (self.digit[l] as f64 + below) / radix as f64;
            if e > 0.0 {
                self.step_level(slot, e);
                self.digit[l] = 0;
                count += 1;
            }
            below = e;
        }
        count
    }

    pub fn c_settle(&mut self) -> i32 {
        if !self.on {
            return self.refuse(1);
        }
        self.settle()
    }

    // ------------------------------------------------------------------ the placement (B9)

    /// The old mesh's value of a composite.
    fn value(&mut self, c: Cid) -> i64 {
        let mut a = c;
        loop {
            if let Some(&(k, i)) = self.index.get(&a) {
                return self.lev[k as usize].h[i as usize];
            }
            if a.l == 27 {
                break;
            }
            a = a.parent();
        }
        let mut s = 0i64;
        for jz in 0..3 {
            for jy in 0..3 {
                for jx in 0..3 {
                    s += self.value(c.child(jx, jy, jz));
                }
            }
        }
        let h = s.div_euclid(27);
        self.rem[(c.l - 1) as usize] += s - 27 * h;
        h
    }

    pub fn c_place(&mut self, x: i64, y: i64, z: i64, f: i32, p: i32) -> i32 {
        if !self.on {
            return self.refuse(1);
        }
        if !Self::address_ok(x, y, z) {
            return self.refuse(2);
        }
        if !Self::mesh_ok(f, p) {
            return self.refuse(3);
        }
        self.settle();
        for l in 2..=26 {
            for s in 0..6 {
                self.rem[l] += self.reg[l][s];
                self.reg[l][s] = 0;
            }
        }
        let mesh = Self::mesh(&[x, y, z], f, p);
        let mut hs = Vec::with_capacity(mesh.len());
        for (_, cells) in &mesh {
            let mut h = Vec::with_capacity(cells.len());
            for (c, _) in cells {
                h.push(self.value(*c));
            }
            hs.push(h);
        }
        self.install([x, y, z], f, p, mesh, hs);
        self.digit = [0; 28];
        self.leaves()
    }

    // ------------------------------------------------------------------ the readings (B10)

    pub fn c_h(&mut self, l: i32, j: i32) -> i64 {
        if !self.on {
            self.refuse(1);
            return 0;
        }
        match self.leaf_at(l, j) {
            Some((k, i)) => self.lev[k].h[i],
            None => {
                self.refuse(7);
                0
            }
        }
    }

    pub fn temp_of(&self, h: i64) -> f64 {
        let u = Self::u_of(h);
        if u <= 0.0 {
            self.t_m + u / self.c_s
        } else if u < self.ell {
            self.t_m
        } else {
            self.t_m + (u - self.ell) / self.c_l
        }
    }

    pub fn ice_of(&self, h: i64) -> f64 {
        let u = Self::u_of(h);
        if u <= 0.0 {
            1.0
        } else if u >= self.ell {
            0.0
        } else {
            1.0 - u / self.ell
        }
    }

    pub fn c_temp(&mut self, l: i32, j: i32) -> f64 {
        if !self.on {
            self.refuse(1);
            return 0.0;
        }
        match self.leaf_at(l, j) {
            Some((k, i)) => self.temp_of(self.lev[k].h[i]),
            None => {
                self.refuse(7);
                0.0
            }
        }
    }

    pub fn c_ice(&mut self, l: i32, j: i32) -> f64 {
        if !self.on {
            self.refuse(1);
            return 0.0;
        }
        match self.leaf_at(l, j) {
            Some((k, i)) => self.ice_of(self.lev[k].h[i]),
            None => {
                self.refuse(7);
                0.0
            }
        }
    }

    pub fn c_reg(&self, l: i32, s: i32) -> i64 {
        if (2..=26).contains(&l) && (0..=5).contains(&s) {
            self.reg[l as usize][s as usize]
        } else {
            0
        }
    }

    pub fn c_rem(&self, l: i32) -> i64 {
        if (2..=26).contains(&l) {
            self.rem[l as usize]
        } else {
            0
        }
    }

    pub fn c_book(&self, l: i32) -> i64 {
        if (2..=26).contains(&l) {
            self.book[l as usize]
        } else {
            0
        }
    }

    pub fn c_wall(&self, s: i32) -> i64 {
        if (0..=5).contains(&s) {
            self.wall[s as usize]
        } else {
            0
        }
    }

    pub fn c_digit(&self, l: i32) -> i32 {
        if (2..=26).contains(&l) {
            self.digit[l as usize]
        } else {
            0
        }
    }

    pub fn c_ticks(&self) -> i64 {
        self.ticks
    }

    pub fn c_leaves(&self) -> i32 {
        if self.on {
            self.leaves()
        } else {
            0
        }
    }

    /// FNV-1a 64 over: each present level's block ascending, every cell's `h` in the order of `j` (the refined
    /// cell 0); then for levels 2 to 26 the six registers, `rem`, `book` and `digit`; then the six walls and
    /// `ticks`. Integers are little-endian, `digit` of four bytes and the rest of eight.
    pub fn c_digest(&self) -> u64 {
        let mut b: Vec<u8> = Vec::new();
        for (k, v) in self.lev.iter().enumerate() {
            let cells = if k == 0 { pow3(3 * self.p) as usize } else { 27 };
            let mut block = vec![0i64; cells];
            for (i, &j) in v.j.iter().enumerate() {
                block[j as usize] = v.h[i];
            }
            for h in block {
                b.extend_from_slice(&h.to_le_bytes());
            }
        }
        for l in 2..=26 {
            for s in 0..6 {
                b.extend_from_slice(&self.reg[l][s].to_le_bytes());
            }
            b.extend_from_slice(&self.rem[l].to_le_bytes());
            b.extend_from_slice(&self.book[l].to_le_bytes());
            b.extend_from_slice(&self.digit[l].to_le_bytes());
        }
        for s in 0..6 {
            b.extend_from_slice(&self.wall[s].to_le_bytes());
        }
        b.extend_from_slice(&self.ticks.to_le_bytes());
        fnv_bytes(&b)
    }

    pub fn c_refusals(&self) -> i32 {
        self.refusals
    }

    pub fn c_why(&self) -> i32 {
        self.why
    }

    // ------------------------------------------------------------------ for the tests

    /// The ledger's coefficient of each level's unit: for levels 2 to 26 the sum of `h`, the registers and `rem`
    /// less `book`; at 27 the walls. One unit of level `L + 1` is 27 of level `L`.
    pub fn ledger(&self) -> [i128; 28] {
        let mut c = [0i128; 28];
        for v in &self.lev {
            c[v.l as usize] += v.h.iter().map(|&h| h as i128).sum::<i128>();
        }
        for l in 2..=26 {
            c[l] += self.reg[l].iter().map(|&r| r as i128).sum::<i128>() + self.rem[l] as i128 - self.book[l] as i128;
        }
        c[27] = self.wall.iter().map(|&w| w as i128).sum();
        c
    }

    /// The ledger carried up to the cube's unit: every digit of levels 2 to 26 and the cube's count.
    pub fn ledger_carried(&self) -> [i128; 28] {
        let mut c = self.ledger();
        for l in 2..=26 {
            let up = c[l].div_euclid(27);
            c[l] -= 27 * up;
            c[l + 1] += up;
        }
        c
    }

    /// The leaf that faces each side of level `l`'s block; `None` is the cube's face.
    pub fn facing(&self, l: i32) -> [Option<Cid>; 6] {
        let mut out = [None; 6];
        let k = self.slot_of(l).expect("a present level");
        for sd in &self.lev[k].sides {
            if let Some((sl, ix)) = sd.of {
                out[sd.s as usize] = Some(self.lev[sl as usize].cells[ix as usize]);
            }
        }
        out
    }
}
