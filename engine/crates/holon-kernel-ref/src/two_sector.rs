//! SPEC_TS (kernel/SPEC_TS.md): the referee of the two-sector tier, in two modes.
//!
//! [`Ts`] holds the header, the three tables and the two `OUT` records, and has one method per export of section 5. It runs
//! sections 2.2 to 2.7 in the bound sources' operation order, with no `mul_add`. Platform mode calls Rust's `exp`, `acos`, `cos`,
//! `sin` (and, for kinds 1, 2 and 4, the frozen `one_read` functions directly); kernel mode differs in the closed list only:
//! (E) `exp` is S4's `exp_k`, (D) kinds 3 and 4 form `(cos theta, sin theta)` as `sqrt(0.5 * (1.0 + e))`, `sqrt(0.5 * (1.0 - e))`.
//!
//! Plants (section 10) are compiled in by the environment variable `TS_PLANT` (`TP8`, `TP9`, `TP10`, `TP20`); none by default.
use ts_closure::one_read::{self, CMat};

/// The plant compiled in, if any.
pub const PLANT: Option<&str> = option_env!("TS_PLANT");
fn plant(p: &str) -> bool {
    PLANT == Some(p)
}

/// Frames the tables hold.
pub const MAXF: usize = 1 << 20;
/// Per-sector equilibrium population per flavour (`N_EQ_PER_FLAVOUR`).
pub const EQ: f64 = 0.5;
/// What a refused f64 export returns (bits `0xFFF0000000000000`).
pub const REFUSED: f64 = f64::NEG_INFINITY;
/// The largest table entry, `kappa` and `|SV|` accepted.
pub const BIG: f64 = 1e300;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Mode {
    Platform,
    Kernel,
}

/// `OUT` slot indices (section 4).
pub mod slot {
    pub const N00RE: usize = 0;
    pub const N00IM: usize = 1;
    pub const N01RE: usize = 2;
    pub const N01IM: usize = 3;
    pub const N10RE: usize = 4;
    pub const N10IM: usize = 5;
    pub const N11RE: usize = 6;
    pub const N11IM: usize = 7;
    pub const EXCESS: usize = 8;
    pub const SRC: usize = 9;
    pub const RDT: usize = 10;
    pub const INJ: usize = 11;
    pub const WORST: usize = 12;
    pub const NET: usize = 13;
    pub const TOTAL: usize = 14;
}

/// One kind-0 read as the walk made it: the state before, `e`, and the state after (for TSG2 (a)'s `apply_sector` row).
pub type ReadRecord = ([f64; 3], f64, [f64; 3]);

pub struct Ts {
    pub mode: Mode,
    pub m: i32,
    pub frames_ok: i32,
    pub params_ok: i32,
    pub kind: i32,
    pub washout: i32,
    pub read: i32,
    pub refusals: i32,
    pub p: f64,
    pub kappa: f64,
    pub t_odd: f64,
    pub decays: f64,
    pub s2: f64,
    pub c2: f64,
    pub om: Vec<f64>,
    pub sv: Vec<f64>,
    pub h: Vec<f64>,
    pub out0: [f64; 16],
    pub out1: [f64; 16],
    /// When `Some`, every kind-0 read of a walk is recorded here.
    pub reads: Option<Vec<ReadRecord>>,
}

impl Ts {
    pub fn new(mode: Mode) -> Ts {
        Ts {
            mode,
            m: 0,
            frames_ok: 0,
            params_ok: 0,
            kind: 0,
            washout: 0,
            read: 0,
            refusals: 0,
            p: 0.0,
            kappa: 0.0,
            t_odd: 0.0,
            decays: 0.0,
            s2: 0.0,
            c2: 0.0,
            om: vec![0.0; MAXF],
            sv: vec![0.0; MAXF],
            h: vec![0.0; MAXF],
            out0: [0.0; 16],
            out1: [0.0; 16],
            reads: None,
        }
    }

    /// The host's write of the tables (bits), from frame 0. Entries past `om.len()` are left as they were.
    pub fn write_tables(&mut self, om: &[f64], sv: &[f64], h: &[f64]) {
        self.om[..om.len()].copy_from_slice(om);
        self.sv[..sv.len()].copy_from_slice(sv);
        self.h[..h.len()].copy_from_slice(h);
    }

    // ------------------------------------------------------------------ the closed list

    /// Entry E.
    pub fn exp(&self, x: f64) -> f64 {
        match self.mode {
            Mode::Platform => x.exp(),
            Mode::Kernel => {
                if plant("TP8") {
                    x.exp()
                } else {
                    crate::atom4::exp_k(x)
                }
            }
        }
    }

    /// Kind 3's `(cos theta, sin theta)` at `e` (entry D in kernel mode; the instrument's trig in platform mode).
    pub fn trig3(&self, e: f64) -> (f64, f64) {
        let d = |e: f64| -> (f64, f64) {
            let sn = if plant("TP20") { (0.5 * (1.0 + e)).sqrt() } else { (0.5 * (1.0 - e)).sqrt() };
            ((0.5 * (1.0 + e)).sqrt(), sn)
        };
        match self.mode {
            Mode::Kernel => d(e),
            Mode::Platform => {
                if plant("TP10") {
                    d(e)
                } else {
                    let theta = 0.5 * e.acos();
                    (theta.cos(), theta.sin())
                }
            }
        }
    }

    // ------------------------------------------------------------------ refusals

    fn refuse_i(&mut self) -> i32 {
        self.refusals += 1;
        0
    }
    fn refuse_f(&mut self) -> f64 {
        self.refusals += 1;
        REFUSED
    }

    // ------------------------------------------------------------------ exports

    pub fn ts_init(&mut self) {
        let (om, sv, h, reads) = (std::mem::take(&mut self.om), std::mem::take(&mut self.sv), std::mem::take(&mut self.h), self.reads.take());
        *self = Ts { om, sv, h, reads, ..Ts::new_header(self.mode) };
    }

    fn new_header(mode: Mode) -> Ts {
        Ts {
            mode,
            m: 0,
            frames_ok: 0,
            params_ok: 0,
            kind: 0,
            washout: 0,
            read: 0,
            refusals: 0,
            p: 0.0,
            kappa: 0.0,
            t_odd: 0.0,
            decays: 0.0,
            s2: 0.0,
            c2: 0.0,
            om: Vec::new(),
            sv: Vec::new(),
            h: Vec::new(),
            out0: [0.0; 16],
            out1: [0.0; 16],
            reads: None,
        }
    }

    pub fn ts_frames(&mut self, m: i32, decays: f64) -> i32 {
        let mut ok = (1..=MAXF as i64).contains(&(m as i64)) && decays.is_finite() && decays > 0.0;
        if ok {
            for k in 0..m as usize {
                let (o, s, w) = (self.om[k], self.sv[k], self.h[k]);
                if !(o.is_finite() && o >= 0.0 && o <= BIG) || !(w.is_finite() && w >= 0.0 && w <= BIG) || !(s.is_finite() && s.abs() <= BIG) {
                    ok = false;
                    break;
                }
            }
        }
        if !ok {
            self.frames_ok = 0;
            self.out0 = [0.0; 16];
            self.out1 = [0.0; 16];
            return self.refuse_i();
        }
        self.m = m;
        self.decays = decays;
        self.frames_ok = 1;
        self.out0 = [0.0; 16];
        self.out1 = [0.0; 16];
        1
    }

    pub fn ts_params(&mut self, p: f64, kappa: f64, t_odd: f64, kind: i32, washout: i32, read: i32) -> i32 {
        let ok = p >= 0.0
            && p <= 1.0
            && kappa >= 0.0
            && kappa <= BIG
            && t_odd.is_finite()
            && (0..=4).contains(&kind)
            && (washout == 0 || washout == 1)
            && (read == 0 || read == 1)
            && !(kind >= 3 && (washout == 0 || read == 0))
            && !(kind <= 2 && t_odd != 0.0);
        if !ok {
            self.params_ok = 0;
            return self.refuse_i();
        }
        self.p = p;
        self.kappa = kappa;
        self.t_odd = t_odd;
        self.kind = kind;
        self.washout = washout;
        self.read = read;
        self.s2 = 2.0 * (p * (1.0 - p)).sqrt();
        self.c2 = 2.0 * p - 1.0;
        self.params_ok = 1;
        self.out0 = [0.0; 16];
        self.out1 = [0.0; 16];
        1
    }

    fn ready(&self) -> bool {
        self.frames_ok == 1 && self.params_ok == 1
    }

    fn order_ok(&self, order: i32) -> bool {
        (0..=2).contains(&order) && !(order == 0 && self.kind != 0)
    }

    pub fn ts_sector(&mut self, order: i32) -> f64 {
        if !self.ready() || !self.order_ok(order) {
            return self.refuse_f();
        }
        match self.walk(order) {
            Ok(r) => {
                self.out0 = r;
                r[slot::EXCESS]
            }
            Err(()) => {
                self.out0 = [0.0; 16];
                self.refuse_f()
            }
        }
    }

    pub fn ts_net(&mut self, lo: i32, ao: i32) -> f64 {
        if !self.ready() || !self.order_ok(lo) || !self.order_ok(ao) {
            return self.refuse_f();
        }
        let l = self.walk(lo);
        let a = if l.is_ok() { self.walk(ao) } else { Err(()) };
        match (l, a) {
            (Ok(mut l), Ok(a)) => {
                let net = (l[slot::EXCESS] - a[slot::EXCESS]) / self.decays;
                let tot = (l[slot::EXCESS] + a[slot::EXCESS]) / self.decays;
                l[slot::NET] = net;
                l[slot::TOTAL] = tot;
                self.out0 = l;
                self.out1 = a;
                net
            }
            _ => {
                self.out0 = [0.0; 16];
                self.out1 = [0.0; 16];
                self.refuse_f()
            }
        }
    }

    pub fn ts_sixteen(&mut self, j: i32, b: i32) -> f64 {
        if !self.ready() || !(0..=3).contains(&j) || !(0..=1).contains(&b) || self.kind >= 3 || self.washout != 1 || self.read != 1 {
            return self.refuse_f();
        }
        match self.sixteen(j as usize, b as usize) {
            Ok(y) => self.finish_y(y),
            Err(()) => {
                self.out0 = [0.0; 16];
                self.refuse_f()
            }
        }
    }

    pub fn ts_word(&mut self, mask: i32) -> f64 {
        if !self.ready() || !(0..=0xFFFF).contains(&mask) || self.kind >= 3 || self.washout != 1 || self.read != 1 {
            return self.refuse_f();
        }
        match self.word(mask as u32) {
            Ok(y) => self.finish_y(y),
            Err(()) => {
                self.out0 = [0.0; 16];
                self.refuse_f()
            }
        }
    }

    pub fn ts_refusals(&self) -> i32 {
        self.refusals
    }

    fn finish_y(&mut self, y: [f64; 3]) -> f64 {
        let mut r = [0.0; 16];
        r[slot::N00RE] = y[0];
        r[slot::N01RE] = y[2];
        r[slot::N11RE] = y[1];
        r[slot::EXCESS] = y[0] + y[1] - 2.0 * EQ;
        self.out0 = r;
        r[slot::EXCESS]
    }

    // ------------------------------------------------------------------ section 2.2: the travel

    fn travel_sv(&self, k: usize) -> f64 {
        if self.mode == Mode::Platform && plant("TP9") {
            self.sv.get(k + 1).copied().unwrap_or(0.0)
        } else {
            self.sv[k]
        }
    }

    /// `(A, X)` after the travel of frame `k`, washout `om`.
    fn travel(&self, y: &mut [f64; 3], k: usize, om: f64) {
        y[0] = EQ + (y[0] - EQ) * self.exp(-om) + self.travel_sv(k);
        y[2] *= self.exp(-0.5 * om);
    }

    // ------------------------------------------------------------------ sections 2.3, 2.4: the reads of kinds 0 to 2

    /// One read of width `w` on `(A, B, X)` by the current kind (0, 1 or 2). Kind 0's bookkeeping (`rdt`, `inj`) is returned.
    fn read_y(&mut self, y: &mut [f64; 3], w: f64) -> Result<(f64, f64), ()> {
        let (s2, c2) = (self.s2, self.c2);
        let e = self.exp(-self.kappa * w);
        match self.kind {
            0 => {
                let before = *y;
                let vec3 = [s2, -s2, c2];
                let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
                let f = (e - 1.0) * c;
                let tr0 = y[0] + y[1];
                for j in 0..3 {
                    y[j] += f * vec3[j];
                }
                if let Some(r) = self.reads.as_mut() {
                    r.push((before, e, *y));
                }
                Ok((y[0] + y[1] - tr0, f * vec3[0]))
            }
            1 => {
                let n = [s2, 0.0, -c2];
                if !kraus_ok(&one_read::pauli_dot(n), e) {
                    return Err(());
                }
                let b = one_read::bloch(n, e);
                let half = 0.5 * (y[0] + y[1]);
                let u = one_read::read_bloch(&b, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
                *y = [half + u[2], half - u[2], u[0]];
                Ok((0.0, 0.0))
            }
            2 => {
                let n = [s2, 0.0, -c2];
                let beta = 1.0 - e;
                if !bmi_ok(&one_read::pauli_dot(n), beta) {
                    return Err(());
                }
                let d = one_read::bloch_minus_identity(n, beta);
                let du = one_read::read_bloch(&d, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
                y[0] = y[0] + du[2];
                y[1] = y[1] - du[2];
                y[2] = y[2] + du[0];
                Ok((0.0, 0.0))
            }
            _ => Err(()),
        }
    }

    // ------------------------------------------------------------------ section 2.5: the walks

    fn walk(&mut self, order: i32) -> Result<[f64; 16], ()> {
        match self.kind {
            0..=2 => self.walk_y(order),
            3 => self.walk3(order == 1),
            _ => self.walk4(order == 1),
        }
    }

    /// `sector_walk` (kind 0) and its kinds 1 and 2.
    fn walk_y(&mut self, order: i32) -> Result<[f64; 16], ()> {
        let m = self.m as usize;
        let kind0 = self.kind == 0;
        let (washout, read) = (self.washout == 1, self.read == 1);
        let mut y = [EQ, EQ, 0.0f64];
        let (mut src, mut rdt, mut inj) = (0.0f64, 0.0f64, 0.0f64);
        for k in 0..m {
            let om = if washout { self.om[k] } else { 0.0 };
            if order != 1 {
                self.travel(&mut y, k, om);
                src += self.travel_sv(k);
                inj += self.travel_sv(k);
            }
            if read {
                let w = match order {
                    0 => 0.5 * (self.h[k] + if k + 1 < m { self.h[k + 1] } else { 0.0 }),
                    _ => self.h[k],
                };
                let (d, i) = self.read_y(&mut y, w)?;
                rdt += d;
                inj += i;
            }
            if order == 1 {
                self.travel(&mut y, k, om);
                src += self.travel_sv(k);
                inj += self.travel_sv(k);
            }
        }
        let mut r = [0.0; 16];
        r[slot::N00RE] = y[0];
        r[slot::N01RE] = y[2];
        r[slot::N11RE] = y[1];
        r[slot::EXCESS] = y[0] + y[1] - 2.0 * EQ;
        if kind0 {
            r[slot::SRC] = src;
            r[slot::RDT] = rdt;
            r[slot::INJ] = inj;
        }
        Ok(r)
    }

    /// `frame_sixteen.rs` `trace` with `p`, `kappa` and the read kind from the header.
    fn sixteen(&mut self, j: usize, b: usize) -> Result<[f64; 3], ()> {
        let m = self.m as usize;
        let width = |s: &Ts, k: usize| -> f64 {
            if k < m {
                s.h[k..(k + 3).min(m)].iter().sum()
            } else {
                0.0
            }
        };
        let mut y = [EQ, EQ, 0.0f64];
        let mut k = 0;
        while k < m {
            let q = 3.min(m - k);
            let w = width(self, k + 3 * b);
            let at = j.min(q);
            for i in 0..q {
                if i == at {
                    self.read_y(&mut y, w)?;
                }
                self.travel(&mut y, k + i, self.om[k + i]);
            }
            if at == q {
                self.read_y(&mut y, w)?;
            }
            k += q;
        }
        Ok(y)
    }

    /// `frame_words.rs` `trace`: bit `j` of `mask` is the word's character `j`.
    fn word(&mut self, mask: u32) -> Result<[f64; 3], ()> {
        let m = self.m as usize;
        let set: Vec<usize> = (0..16).filter(|j| mask >> j & 1 == 1).collect();
        let mut y = [EQ, EQ, 0.0f64];
        for k in 0..m {
            self.travel(&mut y, k, self.om[k]);
            if !set.is_empty() {
                let hh = set.iter().map(|&j| if k + j < m { self.h[k + j] } else { 0.0 }).sum::<f64>() / set.len() as f64;
                self.read_y(&mut y, hh)?;
            }
        }
        Ok(y)
    }

    // ------------------------------------------------------------------ section 2.7: the dilated reads

    /// Kind 3: `dilated_read.rs` `sector`, `(cs, sn)` by [`Ts::trig3`].
    fn walk3(&mut self, anti: bool) -> Result<[f64; 16], ()> {
        let (s2, c2, t_odd, kappa) = (self.s2, self.c2, self.t_odd, self.kappa);
        let eq = EQ;
        let mut n = [[Cx(eq, 0.0), Z], [Z, Cx(eq, 0.0)]];
        let mut worst_id: f64 = 0.0;
        let m = self.m as usize;
        for k in 0..m {
            let om = self.om[k];
            let e = self.exp(-kappa * self.h[k]);
            let (cs, sn) = self.trig3(e);
            let ul = read_unitary(s2, c2, t_odd, cs, sn);
            let u = if anti {
                let ua = conj(&dag(&ul));
                let d = maxdiff(&ua, &ul);
                if d > worst_id {
                    worst_id = d;
                }
                ua
            } else {
                ul
            };
            let sv = self.travel_sv(k);
            let (e1, e2a, e2b) = (self.exp(-om), self.exp(-0.5 * om), self.exp(-0.5 * om));
            let evolve = |n: &mut [[Cx; 2]; 2]| {
                n[0][0] = Cx(eq + (n[0][0].0 - eq) * e1 + sv, n[0][0].1);
                n[0][1] = Cx(n[0][1].0 * e2a, n[0][1].1 * e2b);
                n[1][0] = n[0][1].c();
            };
            if anti {
                n = apply(&u, &n);
                evolve(&mut n);
            } else {
                evolve(&mut n);
                n = apply(&u, &n);
            }
        }
        let mut r = [0.0; 16];
        let flat = [n[0][0].0, n[0][0].1, n[0][1].0, n[0][1].1, n[1][0].0, n[1][0].1, n[1][1].0, n[1][1].1];
        r[..8].copy_from_slice(&flat);
        r[slot::EXCESS] = n[0][0].0 + n[1][1].0 - 2.0 * eq;
        r[slot::WORST] = worst_id;
        Ok(r)
    }

    /// Kind 4: `one_read::dilation` and `reduce`.
    fn walk4(&mut self, anti: bool) -> Result<[f64; 16], ()> {
        let (s2, c2, t_odd, kappa) = (self.s2, self.c2, self.t_odd, self.kappa);
        let eq = EQ;
        let nrm = (1.0 + t_odd * t_odd).sqrt();
        let (a, b, t) = (s2 / nrm, -c2 / nrm, t_odd / nrm);
        let gen = one_read::pauli_dot([a, t, b]);
        let mut n = CMat::zeros(2);
        n.set(0, 0, [eq, 0.0]);
        n.set(1, 1, [eq, 0.0]);
        let mut worst: f64 = 0.0;
        let m = self.m as usize;
        for k in 0..m {
            let om = self.om[k];
            let e = self.exp(-kappa * self.h[k]);
            let u = match self.mode {
                Mode::Platform if !plant("TP10") => one_read::dilation(&gen, 0.5 * e.acos()),
                _ => {
                    let (cs, sn) = self.trig3(e);
                    dilation_cs(&gen, cs, sn)
                }
            };
            let u = if anti {
                let ua = u.dag().conj();
                let d = ua.max_diff(&u);
                if d > worst {
                    worst = d;
                }
                ua
            } else {
                u
            };
            let sv = self.travel_sv(k);
            let (e1, e2a, e2b) = (self.exp(-om), self.exp(-0.5 * om), self.exp(-0.5 * om));
            let evolve = |n: &mut CMat| {
                let n00 = n.at(0, 0);
                n.set(0, 0, [eq + (n00[0] - eq) * e1 + sv, n00[1]]);
                let n01 = n.at(0, 1);
                n.set(0, 1, [n01[0] * e2a, n01[1] * e2b]);
                let n01 = n.at(0, 1);
                n.set(1, 0, [n01[0], -n01[1]]);
            };
            if anti {
                n = one_read::reduce(&u, &n);
                evolve(&mut n);
            } else {
                evolve(&mut n);
                n = one_read::reduce(&u, &n);
            }
        }
        let mut r = [0.0; 16];
        for (i, (x, y)) in [(0, 0), (0, 1), (1, 0), (1, 1)].iter().enumerate() {
            let v = n.at(*x, *y);
            r[2 * i] = v[0];
            r[2 * i + 1] = v[1];
        }
        r[slot::EXCESS] = n.at(0, 0)[0] + n.at(1, 1)[0] - 2.0 * eq;
        r[slot::WORST] = worst;
        Ok(r)
    }
}

// ---------------------------------------------------------------------- one_read's checks, without its panics

/// `kraus`'s three checks: it refuses where `e` is outside `[0, 1]`, or a `max_diff` exceeds `GENERATOR_TOL`.
pub fn kraus_ok(a: &CMat, e: f64) -> bool {
    if !(0.0..=1.0).contains(&e) {
        return false;
    }
    if a.max_diff(&a.dag()) > one_read::GENERATOR_TOL {
        return false;
    }
    let a2 = a.mul(a);
    !(a2.mul(&a2).max_diff(&a2) > one_read::GENERATOR_TOL)
}

/// `bloch_minus_identity`'s two asserts.
pub fn bmi_ok(a: &CMat, beta: f64) -> bool {
    (0.0..=1.0).contains(&beta) && a.mul(a).max_diff(&CMat::identity(2)) <= one_read::GENERATOR_TOL
}

/// `one_read::dilation` with `(c, s)` given in place of `theta` (entry D's transcription; every other operation as written).
pub fn dilation_cs(a: &CMat, c: f64, s: f64) -> CMat {
    let n = a.n;
    let a2 = a.mul(a);
    let mut u = CMat::identity(2 * n);
    for i in 0..n {
        for j in 0..n {
            for k in 0..2 {
                for l in 0..2 {
                    let mut v = u.at(2 * i + k, 2 * j + l);
                    if k == l {
                        let x = a2.at(i, j);
                        let sc = -(1.0 - c);
                        v = [v[0] + x[0] * sc, v[1] + x[1] * sc];
                    } else {
                        let x = a.at(i, j);
                        // cmul([0.0, -s], x)
                        let w = [0.0 * x[0] - (-s) * x[1], 0.0 * x[1] + (-s) * x[0]];
                        v = [v[0] + w[0], v[1] + w[1]];
                    }
                    u.set(2 * i + k, 2 * j + l, v);
                }
            }
        }
    }
    u
}

// ---------------------------------------------------------------------- dilated_read.rs, transcribed (lines 9 to 36, 38 to 45)

#[derive(Clone, Copy, Debug)]
pub struct Cx(pub f64, pub f64);
impl Cx {
    fn m(self, o: Cx) -> Cx {
        Cx(self.0 * o.0 - self.1 * o.1, self.0 * o.1 + self.1 * o.0)
    }
    fn a(self, o: Cx) -> Cx {
        Cx(self.0 + o.0, self.1 + o.1)
    }
    fn c(self) -> Cx {
        Cx(self.0, -self.1)
    }
}
type M4 = [[Cx; 4]; 4];
const Z: Cx = Cx(0.0, 0.0);
fn mm(a: &M4, b: &M4) -> M4 {
    let mut r = [[Z; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            for k in 0..4 {
                r[i][j] = r[i][j].a(a[i][k].m(b[k][j]));
            }
        }
    }
    r
}
fn dag(a: &M4) -> M4 {
    let mut r = [[Z; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            r[i][j] = a[j][i].c();
        }
    }
    r
}
fn conj(a: &M4) -> M4 {
    let mut r = [[Z; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            r[i][j] = a[i][j].c();
        }
    }
    r
}
/// `maxdiff`, with `f64::max` written as the comparison the kernel uses (equal on these non-negative finite operands).
fn maxdiff(a: &M4, b: &M4) -> f64 {
    let mut d: f64 = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            let x = (a[i][j].0 - b[i][j].0).abs();
            if x > d {
                d = x;
            }
            let y = (a[i][j].1 - b[i][j].1).abs();
            if y > d {
                d = y;
            }
        }
    }
    d
}
/// `read_unitary` with `(cs, sn)` handed in.
fn read_unitary(s2: f64, c2: f64, t_odd: f64, cs: f64, sn: f64) -> M4 {
    let nrm = (1.0 + t_odd * t_odd).sqrt();
    let (a, b, t) = (s2 / nrm, -c2 / nrm, t_odd / nrm);
    let sys = [[Cx(b, 0.0), Cx(a, -t)], [Cx(a, t), Cx(-b, 0.0)]];
    let mut u = [[Z; 4]; 4];
    for i in 0..2 {
        for j in 0..2 {
            for k in 0..2 {
                for l in 0..2 {
                    let g = if k != l { sys[i][j] } else { Z };
                    let id = if i == j && k == l { Cx(cs, 0.0) } else { Z };
                    u[2 * i + k][2 * j + l] = id.a(Cx(0.0, -sn).m(g));
                }
            }
        }
    }
    u
}
fn apply(u: &M4, n: &[[Cx; 2]; 2]) -> [[Cx; 2]; 2] {
    let mut rho = [[Z; 4]; 4];
    for i in 0..2 {
        for j in 0..2 {
            rho[2 * i][2 * j] = n[i][j];
        }
    }
    let r = mm(&mm(u, &rho), &dag(u));
    let mut out = [[Z; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = r[2 * i][2 * j].a(r[2 * i + 1][2 * j + 1]);
        }
    }
    out
}
