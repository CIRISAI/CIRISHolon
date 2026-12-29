//! The flow's referee (`engine/kernel/briefs/FLOW.md`, brief 4): mass, energy and momentum moved between
//! composites as whole numbers, with the state of every composite read from the sheet (`phase.rs`).
//!
//! The kernel lays 53 arrays in its memory and walks them pass by pass (the brief's B1). This file holds the flow
//! the other way: vectors of the box's own size, a pass's amounts in vectors of its own, and the accounts and
//! the ledgers in `i128`. The two must give the same bits. Every floating number is one double formed by
//! `+ - * /`, the square root, `floor`, `abs` and `nearest`, one operation at a time in the brief's order; every
//! store is an `i64` whose sums wrap; an integer enters a floating expression by its own conversion.
//!
//! S5h (`engine/kernel/briefs/CELLS.md`, brief 24, B2) reads this flow from the outside, in `beat5.rs`: the read
//! leaves the square of the sound's speed in `c2`, conduction's cap is `f_cap`, an eighth outside a beat, the
//! scratch is laid by a function of its own, and the passes are open to the beat. No bit of a tick turns on it.
//! S6a (`engine/kernel/briefs/TOW.md`, brief 46, T1) asks the exchange for the gross masses that it moves up and down
//! a layer: `gross`, kept where a beat lays one and none elsewhere. No bit of a tick turns on it either.
//! S6c (`engine/kernel/briefs/OPEN.md`, brief 49, O1) lays a bar in the read: `part` and `bar`, the second infinite
//! for every tier before it, which then reads as it did, and `opened`, how often the bar's clause alone let the
//! medium in. It also lets a composite whose read is lost follow the medium: `follows`, off for every tier before it,
//! and `followed`, how often that moved a push.

use super::phase::{fin, Phases};

pub const EMPTY: u8 = 0;
pub const SHARED: u8 = 1;
pub const FULL: u8 = 2;

pub(super) const S40: f64 = 1_099_511_627_776.0;
const S30: f64 = 1_073_741_824.0;
pub(super) const S18: f64 = 262_144.0;
pub(super) const R40: f64 = 1.0 / S40;
const R30: f64 = 1.0 / S30;
const R22: f64 = 1.0 / 4_194_304.0;
const R18: f64 = 1.0 / S18;
const R10: f64 = 1.0 / 1024.0;
/// A composite with no more units of mass than this is empty (2^20 units, 9.5e-7 kg/m³).
pub const MMIN: i64 = 1 << 20;
const MMIN_F: f64 = 1_048_576.0;

const CQ: f64 = 2.0;
const CL: f64 = 0.3;
const SLIP: f64 = 0.35;
/// The flow's six numbers as brief 4 types them, W/m/K and J/kg/K: the conductivities of ice, liquid and vapour, then
/// the heats of the three. The modules before S5v stand on them. S5v's takes six from `f_law` (briefs/SHEET.md, B3).
pub const TYPED: [f64; 6] = [2.2, 0.6, 0.03, 2100.0, 4186.0, 1900.0];
/// `f_law` takes a number over 0.0 and under this one.
pub const LAW_MAX: f64 = 1.0e6;
/// The most of what evens a pair that conduction gives it a tick.
pub(super) const LIM: f64 = 0.125;
const SURF_MIN: f64 = 0.05;
const CFL: f64 = 0.45;
const SFLOOR: f64 = 300.0;

/// The accounts (B2), by their index.
pub const N_ACC: usize = 33;
pub const OUT_M: usize = 0;
pub const LOST_M: usize = 1;
pub const LID_M: usize = 2;
pub const FLOW: usize = 3;
pub const EXT: usize = 4;
pub const VDP: usize = 5;
pub const GUARD: usize = 6;
pub const FACE: usize = 7;
pub const LID: usize = 13;
pub const OUT_E: usize = 14;
pub const LOST_E: usize = 15;
pub const DAMP_E: usize = 16;
pub const PW: usize = 17;
pub const AW: usize = 23;
pub const GP: usize = 26;
pub const TP: usize = 29;
pub const DP: usize = 32;
pub const ACCOUNTS: [&str; N_ACC] = [
    "outM", "lostM", "lidM", "flow", "ext", "vdp", "guard", "face0", "face1", "face2", "face3", "face4", "face5", "lid", "outE", "lostE", "dampE", "pw0", "pw1",
    "pw2", "pw3", "pw4", "pw5", "aw0", "aw1", "aw2", "gp0", "gp1", "gp2", "tp0", "tp1", "tp2", "dp",
];

/// `N(x)` on a flow `$s`: the operand is formed first, then rounded.
macro_rules! n {
    ($s:ident, $x:expr) => {{
        let x: f64 = $x;
        nn(&mut $s.bad, x)
    }};
}

/// FNV-1a 64, fed a value at a time in its little-endian bytes.
pub struct Fnv(pub u64);

impl Default for Fnv {
    fn default() -> Fnv {
        Fnv(0xcbf2_9ce4_8422_2325)
    }
}

impl Fnv {
    pub fn bytes(&mut self, b: &[u8]) {
        for &v in b {
            self.0 = (self.0 ^ v as u64).wrapping_mul(0x0000_0100_0000_01b3);
        }
    }
    pub fn i64(&mut self, x: i64) {
        self.bytes(&x.to_le_bytes());
    }
    pub fn i32(&mut self, x: i32) {
        self.bytes(&x.to_le_bytes());
    }
    pub fn f64(&mut self, x: f64) {
        self.bytes(&x.to_bits().to_le_bytes());
    }
    pub fn u8(&mut self, x: u8) {
        self.bytes(&[x]);
    }
    /// An account or a ledger: its low word, then its high.
    pub fn i128(&mut self, x: i128) {
        self.bytes(&x.to_le_bytes());
    }
}

/// `N(x)` of the brief: the nearest integer, ties to even; an amount of 2^62 or more, or not finite, moves
/// nothing and is counted.
#[inline]
pub(super) fn nn(bad: &mut i64, x: f64) -> i64 {
    if !(x.abs() < 4_611_686_018_427_387_904.0) {
        *bad += 1;
        0
    } else {
        x.round_ties_even() as i64
    }
}

#[inline]
fn clamp(x: f64) -> f64 {
    if x < 0.0 {
        0.0
    } else if x > 1.0 {
        1.0
    } else {
        x
    }
}

/// A pass's amounts: scratch of one tick, never read by a test.
#[derive(Default)]
pub(super) struct Scratch {
    fmx: Vec<i64>,
    fmy: Vec<i64>,
    fmz: Vec<i64>,
    fex: Vec<i64>,
    fey: Vec<i64>,
    fez: Vec<i64>,
    dpx: Vec<i64>,
    dpy: Vec<i64>,
    dpz: Vec<i64>,
    pub(super) wvx: Vec<f64>,
    pub(super) wvy: Vec<f64>,
    pub(super) wvz: Vec<f64>,
    crx: Vec<i64>,
    cry: Vec<i64>,
    crz: Vec<i64>,
    th: Vec<f64>,
    kc: Vec<f64>,
    cc: Vec<f64>,
    hh: Vec<f64>,
    hq: Vec<i64>,
    ix: Vec<i64>,
    iy: Vec<i64>,
    iz: Vec<i64>,
    pub(super) st0: Vec<u8>,
}

/// The gross masses that a beat's exchanges move from each composite to the one over it (`U`) and to the one under it
/// (`W`), in units of `M`: the steam that rises and the light phase go up, the heavy phase goes down. What leaves
/// through the lid counts in neither.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Gross {
    pub up: Vec<i64>,
    pub down: Vec<i64>,
}

/// The flow on its own reader.
pub struct Flow {
    pub ph: Phases,
    pub laid: bool,
    pub refusals: i32,
    pub why: i32,
    pub nx: usize,
    pub ny: usize,
    pub nz: usize,
    pub nc: usize,
    pub sz: usize,
    pub lid: i32,
    pub hold: bool,
    pub has_ret: bool,
    pub offc: i32,
    pub dx: f64,
    pub dy: f64,
    pub dz: f64,
    pub pamb: f64,
    pub g: f64,
    pub gx: f64,
    pub gy: f64,
    pub kk: f64,
    pub time: f64,
    pub heat: f64,
    pub damp: f64,
    pub guard_hot: f64,
    pub guard_cold: f64,
    pub h_ret: f64,
    pub sig: f64,
    pub c2max: f64,
    pub pmax: f64,
    pub qv: i64,
    pub ticks: i64,
    pub off: i64,
    pub guards: i64,
    pub iso_fail: i64,
    pub bad: i64,
    pub face_kind: [i32; 6],
    pub face_t: [f64; 6],
    pub gz: Vec<f64>,
    pub acc: [i128; N_ACC],
    pub base: [i128; 5],
    // the stores
    pub m: Vec<i64>,
    pub e: Vec<i64>,
    pub px: Vec<i64>,
    pub py: Vec<i64>,
    pub pz: Vec<i64>,
    // the kept words of a tick
    pub ux: Vec<f64>,
    pub uy: Vec<f64>,
    pub uz: Vec<f64>,
    pub p: Vec<f64>,
    pub pt: Vec<f64>,
    pub pl: Vec<f64>,
    pub q: Vec<f64>,
    pub t: Vec<f64>,
    pub vs: Vec<f64>,
    pub phi: Vec<f64>,
    pub vw: Vec<f64>,
    pub ks: Vec<f64>,
    pub fl: Vec<f64>,
    pub fi: Vec<f64>,
    pub fv: Vec<f64>,
    pub xv: Vec<f64>,
    pub xi: Vec<f64>,
    pub xl: Vec<f64>,
    pub vl: Vec<f64>,
    pub ul: Vec<f64>,
    pub xh: Vec<f64>,
    pub vh: Vec<f64>,
    pub uh: Vec<f64>,
    pub ml: Vec<f64>,
    pub mh: Vec<f64>,
    pub elv: Vec<i32>,
    pub elp: Vec<i32>,
    pub st: Vec<u8>,
    pub set: Vec<u8>,
    pub ice: Vec<u8>,
    pub lph: Vec<i8>,
    /// The six numbers, in [`TYPED`]'s order, and whether they stand: with none handed `f_begin` refuses.
    pub law: [f64; 6],
    pub handed: bool,
    /// S5h: the square of the sound's speed as the last read used it, and the most of what evens a pair that a pass
    /// of conduction gives it.
    pub c2: Vec<f64>,
    pub f_cap: f64,
    /// S6a: the masses that the exchanges move, summed while a record of them is laid here.
    pub gross: Option<Gross>,
    /// S6c: how far an open composite's own push lies under the medium's before it shares its room as soon as its
    /// water takes less than all of it: by more than `bar`, Pa, under this part of the medium's.
    pub part: f64,
    /// Infinite until a run lays one.
    pub bar: f64,
    /// S6c: how often that clause alone opened a composite that the older window leaves full, since the flow was
    /// made. It is the referee's own word: no reading of a module holds it.
    pub opened: i64,
    /// S6c: whether a composite that was not full takes the medium's pressure where no read answers.
    pub follows: bool,
    /// S6c: how often that moved its push, since the flow was made. It is the referee's own word as well.
    pub followed: i64,
    pub(super) s: Scratch,
    /// The referee's planted faults (`tests/kernel5f_ref.rs`): 0 none; 1 a full composite found empty books
    /// nothing; 2 the sideways carry of z momentum rounds its fourth part on its own; 3 a thin face's velocity is
    /// formed all the same; 4 the heavy phase sinks with a slip of 0.5.
    pub plant: u32,
}

impl Flow {
    /// A flow with no box laid, on a reader that is booted or not.
    pub fn new(ph: Phases) -> Flow {
        Flow {
            ph,
            laid: false,
            refusals: 0,
            why: 0,
            nx: 0,
            ny: 0,
            nz: 0,
            nc: 0,
            sz: 0,
            lid: 0,
            hold: false,
            has_ret: false,
            offc: 0,
            dx: 0.0,
            dy: 0.0,
            dz: 0.0,
            pamb: 0.0,
            g: 0.0,
            gx: 0.0,
            gy: 0.0,
            kk: 0.0,
            time: 0.0,
            heat: 0.0,
            damp: 0.0,
            guard_hot: 0.0,
            guard_cold: 0.0,
            h_ret: 0.0,
            sig: 0.0,
            c2max: 0.0,
            pmax: 0.0,
            qv: 0,
            ticks: 0,
            off: 0,
            guards: 0,
            iso_fail: 0,
            bad: 0,
            face_kind: [0; 6],
            face_t: [0.0; 6],
            gz: Vec::new(),
            acc: [0; N_ACC],
            base: [0; 5],
            m: Vec::new(),
            e: Vec::new(),
            px: Vec::new(),
            py: Vec::new(),
            pz: Vec::new(),
            ux: Vec::new(),
            uy: Vec::new(),
            uz: Vec::new(),
            p: Vec::new(),
            pt: Vec::new(),
            pl: Vec::new(),
            q: Vec::new(),
            t: Vec::new(),
            vs: Vec::new(),
            phi: Vec::new(),
            vw: Vec::new(),
            ks: Vec::new(),
            fl: Vec::new(),
            fi: Vec::new(),
            fv: Vec::new(),
            xv: Vec::new(),
            xi: Vec::new(),
            xl: Vec::new(),
            vl: Vec::new(),
            ul: Vec::new(),
            xh: Vec::new(),
            vh: Vec::new(),
            uh: Vec::new(),
            ml: Vec::new(),
            mh: Vec::new(),
            elv: Vec::new(),
            elp: Vec::new(),
            st: Vec::new(),
            set: Vec::new(),
            ice: Vec::new(),
            lph: Vec::new(),
            law: TYPED,
            handed: true,
            c2: Vec::new(),
            f_cap: LIM,
            gross: None,
            part: 1.0,
            bar: f64::INFINITY,
            opened: 0,
            follows: false,
            followed: 0,
            s: Scratch::default(),
            plant: 0,
        }
    }

    /// S5v's flow with no box laid: it has no number until `f_law` hands it six (briefs/SHEET.md, B3).
    pub fn new_unhanded(ph: Phases) -> Flow {
        Flow { law: [0.0; 6], handed: false, ..Flow::new(ph) }
    }

    /// `f_law` (briefs/SHEET.md, B3): the conductivities of ice, liquid and vapour, W/m/K, and their heats, J/kg/K.
    /// Refused with code 6 unless each is over 0.0 and under 1.0e6. No box is asked for, and a box laid stays.
    pub fn f_law(&mut self, k_ice: f64, k_liq: f64, k_vap: f64, c_ice: f64, c_liq: f64, c_vap: f64) -> i32 {
        let law = [k_ice, k_liq, k_vap, c_ice, c_liq, c_vap];
        if !law.iter().all(|&x| x > 0.0 && x < LAW_MAX) {
            return self.refuse(6);
        }
        self.law = law;
        self.handed = true;
        0
    }

    pub(super) fn refuse(&mut self, code: i32) -> i32 {
        self.refusals += 1;
        self.why = code;
        -2
    }

    /// The share of a composite's mass that rides its lower z face (B1).
    #[inline]
    pub(super) fn wd(&self, c: usize) -> f64 {
        if self.st[c] == FULL {
            0.5
        } else {
            1.0
        }
    }

    /// `f_begin` (B3).
    #[allow(clippy::too_many_arguments)]
    pub fn f_begin(&mut self, nx: i32, ny: i32, nz: i32, dx: f64, dy: f64, dz: f64, pamb: f64, g: f64) -> i32 {
        if !self.ph.booted {
            return self.refuse(1);
        }
        if !self.handed {
            return self.refuse(7);
        }
        for n in [nx, ny, nz] {
            if !(1..=27).contains(&n) {
                return self.refuse(3);
            }
        }
        if !(fin(dx) && dx > 0.0 && fin(dy) && dy > 0.0 && fin(dz) && dz > 0.0 && fin(pamb) && pamb > 0.0 && fin(g) && g >= 0.0) {
            return self.refuse(2);
        }
        let (nx, ny, nz) = (nx as usize, ny as usize, nz as usize);
        let (nc, sz) = (nx * ny * nz, nx * ny);
        let (nfx, nfy, nfz) = ((nx + 1) * ny * nz, nx * (ny + 1) * nz, nx * ny * (nz + 1));
        let ph = std::mem::take(&mut self.ph);
        let (refusals, why, plant, law) = (self.refusals, self.why, self.plant, self.law);
        let (part, bar, opened, follows, followed) = (self.part, self.bar, self.opened, self.follows, self.followed);
        *self = Flow::new(ph);
        (self.part, self.bar, self.opened, self.follows, self.followed) = (part, bar, opened, follows, followed);
        self.law = law;
        self.refusals = refusals;
        self.why = why;
        self.plant = plant;
        self.laid = true;
        self.nx = nx;
        self.ny = ny;
        self.nz = nz;
        self.nc = nc;
        self.sz = sz;
        self.dx = dx;
        self.dy = dy;
        self.dz = dz;
        self.pamb = pamb;
        self.g = g;
        self.kk = (1.0 / (dx * dx) + 1.0 / (dy * dy) + 1.0 / (dz * dz)).sqrt();
        self.gz = (0..nz).map(|k| g * dz * (k as f64 + 0.5)).collect();
        self.qv = nn(&mut self.bad, pamb * S18);
        self.lid = 1;
        self.offc = -1;
        self.m = vec![0; nc];
        self.e = vec![0; nc];
        self.px = vec![0; nfx];
        self.py = vec![0; nfy];
        self.pz = vec![0; nfz];
        self.ux = vec![0.0; nfx];
        self.uy = vec![0.0; nfy];
        self.uz = vec![0.0; nfz];
        for a in [
            &mut self.p, &mut self.pt, &mut self.pl, &mut self.q, &mut self.t, &mut self.vs, &mut self.phi, &mut self.vw, &mut self.ks, &mut self.fl,
            &mut self.fi, &mut self.fv, &mut self.xv, &mut self.xi, &mut self.xl, &mut self.vl, &mut self.ul, &mut self.xh, &mut self.vh, &mut self.uh,
            &mut self.ml, &mut self.mh, &mut self.c2,
        ] {
            *a = vec![0.0; nc];
        }
        self.elv = vec![-1; nc];
        self.elp = vec![-1; nc];
        self.st = vec![0; nc];
        self.set = vec![0; nc];
        self.ice = vec![0; nc];
        self.lph = vec![-1; nc];
        self.lay_scratch();
        self.lid_return();
        0
    }

    /// The passes' scratch at 0, of the box's own size.
    pub(super) fn lay_scratch(&mut self) {
        let (nx, ny, nz, nc) = (self.nx, self.ny, self.nz, self.nc);
        let (nfx, nfy, nfz) = ((nx + 1) * ny * nz, nx * (ny + 1) * nz, nx * ny * (nz + 1));
        let s = &mut self.s;
        s.fmx = vec![0; nfx];
        s.fex = vec![0; nfx];
        s.dpx = vec![0; nfx];
        s.crx = vec![0; nfx];
        s.wvx = vec![0.0; nfx];
        s.fmy = vec![0; nfy];
        s.fey = vec![0; nfy];
        s.dpy = vec![0; nfy];
        s.cry = vec![0; nfy];
        s.wvy = vec![0.0; nfy];
        s.fmz = vec![0; nfz];
        s.fez = vec![0; nfz];
        s.dpz = vec![0; nfz];
        s.crz = vec![0; nfz];
        s.wvz = vec![0.0; nfz];
        s.th = vec![0.0; nc];
        s.kc = vec![0.0; nc];
        s.cc = vec![0.0; nc];
        s.hh = vec![0.0; nc];
        s.hq = vec![0; nc];
        s.ix = vec![0; nc];
        s.iy = vec![0; nc];
        s.iz = vec![0; nc];
        s.st0 = vec![0; nc];
    }

    /// The lid's return (B11): the dense phase's enthalpy where it stands with its steam at the medium's pressure.
    fn lid_return(&mut self) {
        self.has_ret = false;
        self.h_ret = 0.0;
        if self.ph.p_lens(self.pamb, 0) >= 0 {
            self.has_ret = true;
            self.h_ret = self.ph.out[12] + self.pamb * self.ph.out[9];
        }
    }

    /// The velocities (B4).
    pub(super) fn vel(&mut self) {
        let (nx, ny, nz, sz) = (self.nx, self.ny, self.nz, self.sz);
        for k in 0..nz {
            for j in 0..ny {
                for i in 1..nx {
                    let c = (k * ny + j) * nx + i;
                    let f = c + k * ny + j;
                    let m = 0.5 * (self.m[c - 1] as f64 + self.m[c] as f64);
                    if m > MMIN_F || self.plant == 3 {
                        self.ux[f] = self.px[f] as f64 / m * 1024.0;
                    } else {
                        self.ux[f] = 0.0;
                        self.acc[TP] += self.px[f] as i128;
                        self.px[f] = 0;
                    }
                }
            }
        }
        for k in 0..nz {
            for j in 1..ny {
                for i in 0..nx {
                    let c = (k * ny + j) * nx + i;
                    let f = c + k * nx;
                    let m = 0.5 * (self.m[c - nx] as f64 + self.m[c] as f64);
                    if m > MMIN_F {
                        self.uy[f] = self.py[f] as f64 / m * 1024.0;
                    } else {
                        self.uy[f] = 0.0;
                        self.acc[TP + 1] += self.py[f] as i128;
                        self.py[f] = 0;
                    }
                }
            }
        }
        for f in sz..nz * sz {
            let b = f - sz;
            let m = (1.0 - self.wd(b)) * self.m[b] as f64 + self.wd(f) * self.m[f] as f64;
            if m > MMIN_F {
                self.uz[f] = self.pz[f] as f64 / m * 1024.0;
            } else {
                self.uz[f] = 0.0;
                self.acc[TP + 2] += self.pz[f] as i128;
                self.pz[f] = 0;
            }
        }
    }

    /// The transport (B5).
    pub(super) fn carry(&mut self, dt: f64) {
        let (nx, ny, nz, sz) = (self.nx, self.ny, self.nz, self.sz);
        let xw = nx + 1;
        let (dtx, dty, dtz) = (dt / self.dx, dt / self.dy, dt / self.dz);
        let pamb = self.pamb;
        // 1. the level fluxes
        for r in 0..ny * nz {
            for i in 1..nx {
                let (f, c) = (r * xw + i, r * nx + i);
                let mut nu = self.ux[f] * dtx;
                if nu > 0.5 {
                    nu = 0.5;
                } else if nu < -0.5 {
                    nu = -0.5;
                }
                let d = if nu > 0.0 { c - 1 } else { c };
                self.s.fmx[f] = n!(self, nu * self.m[d] as f64);
                self.s.fex[f] = n!(self, nu * self.e[d] as f64);
            }
        }
        for k in 0..nz {
            for j in 1..ny {
                for i in 0..nx {
                    let c = (k * ny + j) * nx + i;
                    let f = c + k * nx;
                    let mut nu = self.uy[f] * dty;
                    if nu > 0.5 {
                        nu = 0.5;
                    } else if nu < -0.5 {
                        nu = -0.5;
                    }
                    let d = if nu > 0.0 { c - nx } else { c };
                    self.s.fmy[f] = n!(self, nu * self.m[d] as f64);
                    self.s.fey[f] = n!(self, nu * self.e[d] as f64);
                }
            }
        }
        // 2. the z fluxes
        for f in sz..nz * sz {
            let b = f - sz;
            let nu = self.uz[f] * dtz;
            let (mut fm, mut d) = (0i64, b);
            if nu < 0.0 && self.st[f] != EMPTY {
                d = f;
                if self.st[f] == SHARED {
                    let q = n!(self, -nu / self.vs[f] * S40);
                    fm = (if self.m[f] < q { self.m[f] } else { q }).wrapping_neg();
                } else {
                    fm = n!(self, (if nu > -0.5 { nu } else { -0.5 }) * self.m[f] as f64);
                }
            } else if self.st[b] == FULL {
                if nu > 0.0 {
                    fm = n!(self, (if nu < 0.5 { nu } else { 0.5 }) * self.m[b] as f64);
                }
            } else if self.st[b] == SHARED && self.set[b] == 0 {
                let w = self.uz[b] * dtz;
                if w > 0.0 {
                    fm = n!(self, (if w < 0.5 { w } else { 0.5 }) * self.m[b] as f64);
                }
            }
            self.s.fmz[f] = fm;
            self.s.fez[f] = if self.m[d] > 0 { n!(self, fm as f64 * self.e[d] as f64 / self.m[d] as f64) } else { 0 };
        }
        // 3. no composite gives more than it holds
        for k in 0..nz {
            for j in 0..ny {
                for i in 0..nx {
                    let r = k * ny + j;
                    let c = r * nx + i;
                    let (fl, fy) = (c + r, c + k * nx);
                    let s = &self.s;
                    let mut out = 0i64;
                    if s.fmx[fl] < 0 {
                        out = out.wrapping_sub(s.fmx[fl]);
                    }
                    if s.fmx[fl + 1] > 0 {
                        out = out.wrapping_add(s.fmx[fl + 1]);
                    }
                    if s.fmy[fy] < 0 {
                        out = out.wrapping_sub(s.fmy[fy]);
                    }
                    if s.fmy[fy + nx] > 0 {
                        out = out.wrapping_add(s.fmy[fy + nx]);
                    }
                    if s.fmz[c] < 0 {
                        out = out.wrapping_sub(s.fmz[c]);
                    }
                    if s.fmz[c + sz] > 0 {
                        out = out.wrapping_add(s.fmz[c + sz]);
                    }
                    self.s.th[c] = if out > self.m[c] { self.m[c] as f64 / out as f64 } else { 1.0 };
                }
            }
        }
        for r in 0..ny * nz {
            for i in 1..nx {
                let (f, c) = (r * xw + i, r * nx + i);
                let th = self.s.th[if self.s.fmx[f] > 0 { c - 1 } else { c }];
                if th < 1.0 {
                    self.s.fmx[f] = n!(self, th * self.s.fmx[f] as f64);
                    self.s.fex[f] = n!(self, th * self.s.fex[f] as f64);
                }
            }
        }
        for k in 0..nz {
            for j in 1..ny {
                for i in 0..nx {
                    let c = (k * ny + j) * nx + i;
                    let f = c + k * nx;
                    let th = self.s.th[if self.s.fmy[f] > 0 { c - nx } else { c }];
                    if th < 1.0 {
                        self.s.fmy[f] = n!(self, th * self.s.fmy[f] as f64);
                        self.s.fey[f] = n!(self, th * self.s.fey[f] as f64);
                    }
                }
            }
        }
        for f in sz..nz * sz {
            let th = self.s.th[if self.s.fmz[f] > 0 { f - sz } else { f }];
            if th < 1.0 {
                self.s.fmz[f] = n!(self, th * self.s.fmz[f] as f64);
                self.s.fez[f] = n!(self, th * self.s.fez[f] as f64);
            }
        }
        // 4. the wet share of each face this tick
        for r in 0..ny * nz {
            for i in 1..nx {
                let (f, c) = (r * xw + i, r * nx + i);
                let sw = self.ux[f] * dtx;
                self.s.wvx[f] = if sw == 0.0 {
                    1.0
                } else {
                    clamp(self.s.fmx[f] as f64 * R40 * self.vs[if self.s.fmx[f] > 0 { c - 1 } else { c }] / sw)
                };
            }
        }
        for k in 0..nz {
            for j in 1..ny {
                for i in 0..nx {
                    let c = (k * ny + j) * nx + i;
                    let f = c + k * nx;
                    let sw = self.uy[f] * dty;
                    self.s.wvy[f] = if sw == 0.0 {
                        1.0
                    } else {
                        clamp(self.s.fmy[f] as f64 * R40 * self.vs[if self.s.fmy[f] > 0 { c - nx } else { c }] / sw)
                    };
                }
            }
        }
        for f in sz..nz * sz {
            let sw = self.uz[f] * dtz;
            self.s.wvz[f] = if sw == 0.0 {
                if self.st[f] == FULL && self.st[f - sz] == FULL {
                    1.0
                } else {
                    0.0
                }
            } else {
                clamp(self.s.fmz[f] as f64 * R40 * self.vs[if self.s.fmz[f] > 0 { f - sz } else { f }] / sw)
            };
        }
        self.s.dpx.iter_mut().for_each(|x| *x = 0);
        self.s.dpy.iter_mut().for_each(|x| *x = 0);
        self.s.dpz.iter_mut().for_each(|x| *x = 0);
        // 5. momentum along x
        for k in 0..nz {
            for j in 0..ny {
                let r = k * ny + j;
                for i in 0..nx {
                    let fl = r * xw + i;
                    let fr = fl + 1;
                    let g = 0.5 * (self.s.fmx[fl] as f64 + self.s.fmx[fr] as f64);
                    let x = n!(self, g * (if g > 0.0 { self.ux[fl] } else { self.ux[fr] }) * R10);
                    if i > 0 {
                        self.s.dpx[fl] = self.s.dpx[fl].wrapping_sub(x);
                    } else {
                        self.acc[AW] += x.wrapping_neg() as i128;
                    }
                    if i < nx - 1 {
                        self.s.dpx[fr] = self.s.dpx[fr].wrapping_add(x);
                    } else {
                        self.acc[AW] += x as i128;
                    }
                }
                for i in 1..nx {
                    let c = r * nx + i;
                    let fl = r * xw + i;
                    if k > 0 {
                        let fd = (r - ny) * xw + i;
                        let g = 0.5 * (self.s.fmz[c - 1] as f64 + self.s.fmz[c] as f64);
                        let x = n!(self, g * (if g > 0.0 { self.ux[fd] } else { self.ux[fl] }) * R10);
                        self.s.dpx[fl] = self.s.dpx[fl].wrapping_add(x);
                        self.s.dpx[fd] = self.s.dpx[fd].wrapping_sub(x);
                    }
                    if j > 0 {
                        let fd = (r - 1) * xw + i;
                        let fy = c + k * nx;
                        let g = 0.5 * (self.s.fmy[fy - 1] as f64 + self.s.fmy[fy] as f64);
                        let x = n!(self, g * (if g > 0.0 { self.ux[fd] } else { self.ux[fl] }) * R10);
                        self.s.dpx[fl] = self.s.dpx[fl].wrapping_add(x);
                        self.s.dpx[fd] = self.s.dpx[fd].wrapping_sub(x);
                    }
                }
            }
        }
        // 6. momentum along y
        for k in 0..nz {
            for j in 0..ny {
                for i in 0..nx {
                    let r = k * ny + j;
                    let c = r * nx + i;
                    let ff = c + k * nx;
                    let fb = ff + nx;
                    let g = 0.5 * (self.s.fmy[ff] as f64 + self.s.fmy[fb] as f64);
                    let x = n!(self, g * (if g > 0.0 { self.uy[ff] } else { self.uy[fb] }) * R10);
                    if j > 0 {
                        self.s.dpy[ff] = self.s.dpy[ff].wrapping_sub(x);
                    } else {
                        self.acc[AW + 1] += x.wrapping_neg() as i128;
                    }
                    if j < ny - 1 {
                        self.s.dpy[fb] = self.s.dpy[fb].wrapping_add(x);
                    } else {
                        self.acc[AW + 1] += x as i128;
                    }
                    if j > 0 {
                        if k > 0 {
                            let fd = ff - sz - nx;
                            let g = 0.5 * (self.s.fmz[c - nx] as f64 + self.s.fmz[c] as f64);
                            let x = n!(self, g * (if g > 0.0 { self.uy[fd] } else { self.uy[ff] }) * R10);
                            self.s.dpy[ff] = self.s.dpy[ff].wrapping_add(x);
                            self.s.dpy[fd] = self.s.dpy[fd].wrapping_sub(x);
                        }
                        if i > 0 {
                            let fx = c + r;
                            let g = 0.5 * (self.s.fmx[fx - xw] as f64 + self.s.fmx[fx] as f64);
                            let x = n!(self, g * (if g > 0.0 { self.uy[ff - 1] } else { self.uy[ff] }) * R10);
                            self.s.dpy[ff] = self.s.dpy[ff].wrapping_add(x);
                            self.s.dpy[ff - 1] = self.s.dpy[ff - 1].wrapping_sub(x);
                        }
                    }
                }
            }
        }
        // 7. momentum along z: a composite's mass rides its two z faces by the shares wd and 1 - wd
        for k in 0..nz {
            for j in 0..ny {
                for i in 0..nx {
                    let r = k * ny + j;
                    let c = r * nx + i;
                    let (lo, up) = (c, c + sz);
                    let wc = self.wd(c);
                    let g = wc * self.s.fmz[up] as f64 + (1.0 - wc) * self.s.fmz[lo] as f64;
                    let x = n!(self, g * (if g > 0.0 { self.uz[lo] } else { self.uz[up] }) * R10);
                    if k > 0 {
                        self.s.dpz[lo] = self.s.dpz[lo].wrapping_sub(x);
                    } else {
                        self.acc[AW + 2] += x.wrapping_neg() as i128;
                    }
                    if k < nz - 1 {
                        self.s.dpz[up] = self.s.dpz[up].wrapping_add(x);
                    } else {
                        self.acc[AW + 2] += x as i128;
                    }
                    for side in 0..2 {
                        if (side == 0 && i == 0) || (side == 1 && j == 0) {
                            continue;
                        }
                        let (fm, st) = if side == 0 { (self.s.fmx[c + r], 1) } else { (self.s.fmy[c + k * nx], nx) };
                        if fm == 0 {
                            continue;
                        }
                        let (d, a) = if fm > 0 { (c - st, c) } else { (c, c - st) };
                        let af = (fm as f64).abs();
                        let (wdd, wda) = (self.wd(d), self.wd(a));
                        let dl = wdd * self.uz[d];
                        let du = (1.0 - wdd) * self.uz[d + sz];
                        let ub = dl + du;
                        let l1 = n!(self, af * dl * R10);
                        let l2 = n!(self, af * du * R10);
                        let g1 = n!(self, af * ub * wda * R10);
                        let g2 = if self.plant == 2 { n!(self, af * ub * (1.0 - wda) * R10) } else { l1.wrapping_add(l2).wrapping_sub(g1) };
                        if k > 0 {
                            self.s.dpz[d] = self.s.dpz[d].wrapping_sub(l1);
                            self.s.dpz[a] = self.s.dpz[a].wrapping_add(g1);
                        } else {
                            self.acc[AW + 2] += g1.wrapping_sub(l1) as i128;
                        }
                        if k < nz - 1 {
                            self.s.dpz[d + sz] = self.s.dpz[d + sz].wrapping_sub(l2);
                            self.s.dpz[a + sz] = self.s.dpz[a + sz].wrapping_add(g2);
                        } else {
                            self.acc[AW + 2] += g2.wrapping_sub(l2) as i128;
                        }
                    }
                }
            }
        }
        // 8. water crossing between a full composite and one that is not takes or leaves the medium's term
        for r in 0..ny * nz {
            for i in 1..nx {
                let (f, c) = (r * xw + i, r * nx + i);
                let fm = self.s.fmx[f];
                self.s.crx[f] = if fm == 0 {
                    0
                } else if fm > 0 {
                    self.cr(c - 1, c, fm, pamb)
                } else {
                    self.cr(c, c - 1, fm, pamb)
                };
            }
        }
        for k in 0..nz {
            for j in 1..ny {
                for i in 0..nx {
                    let c = (k * ny + j) * nx + i;
                    let f = c + k * nx;
                    let fm = self.s.fmy[f];
                    self.s.cry[f] = if fm == 0 {
                        0
                    } else if fm > 0 {
                        self.cr(c - nx, c, fm, pamb)
                    } else {
                        self.cr(c, c - nx, fm, pamb)
                    };
                }
            }
        }
        for f in sz..nz * sz {
            let fm = self.s.fmz[f];
            self.s.crz[f] = if fm == 0 {
                0
            } else if fm > 0 {
                self.cr(f - sz, f, fm, pamb)
            } else {
                self.cr(f, f - sz, fm, pamb)
            };
        }
        // 9. the stores
        for k in 0..nz {
            for j in 0..ny {
                for i in 0..nx {
                    let r = k * ny + j;
                    let c = r * nx + i;
                    let (fl, fy) = (c + r, c + k * nx);
                    let s = &self.s;
                    let (a, b, ya, yb, d, e) = (s.fmx[fl], s.fmx[fl + 1], s.fmy[fy], s.fmy[fy + nx], s.fmz[c], s.fmz[c + sz]);
                    let mut corr = 0i64;
                    if a > 0 {
                        corr = corr.wrapping_add(s.crx[fl]);
                    }
                    if b < 0 {
                        corr = corr.wrapping_add(s.crx[fl + 1]);
                    }
                    if ya > 0 {
                        corr = corr.wrapping_add(s.cry[fy]);
                    }
                    if yb < 0 {
                        corr = corr.wrapping_add(s.cry[fy + nx]);
                    }
                    if d > 0 {
                        corr = corr.wrapping_add(s.crz[c]);
                    }
                    if e < 0 {
                        corr = corr.wrapping_add(s.crz[c + sz]);
                    }
                    let dm = a.wrapping_sub(b).wrapping_add(ya).wrapping_sub(yb).wrapping_add(d).wrapping_sub(e);
                    let de = s.fex[fl]
                        .wrapping_sub(s.fex[fl + 1])
                        .wrapping_add(s.fey[fy])
                        .wrapping_sub(s.fey[fy + nx])
                        .wrapping_add(s.fez[c])
                        .wrapping_sub(s.fez[c + sz])
                        .wrapping_add(corr);
                    self.m[c] = self.m[c].wrapping_add(dm);
                    self.e[c] = self.e[c].wrapping_add(de);
                    self.acc[FLOW] += corr as i128;
                    if self.m[c] < MMIN {
                        self.acc[LOST_M] += self.m[c] as i128;
                        self.acc[LOST_E] += self.e[c] as i128;
                        self.m[c] = 0;
                        self.e[c] = 0;
                    }
                }
            }
        }
        // 10. the momenta
        for f in 0..self.px.len() {
            self.px[f] = self.px[f].wrapping_add(self.s.dpx[f]);
        }
        for f in 0..self.py.len() {
            self.py[f] = self.py[f].wrapping_add(self.s.dpy[f]);
        }
        for f in 0..self.pz.len() {
            self.pz[f] = self.pz[f].wrapping_add(self.s.dpz[f]);
        }
    }

    /// The medium's term of a flux `fm` from `d` into `r` (B5, 8).
    fn cr(&mut self, d: usize, r: usize, fm: i64, pamb: f64) -> i64 {
        let pr = if self.st[r] != FULL { pamb } else { 0.0 };
        let pd = if self.st[d] != FULL { pamb } else { 0.0 };
        n!(self, (pr - pd) * self.vs[d] * ((fm as f64).abs() * R22))
    }

    /// The read by volume and energy (B6): -1 unless both are finite.
    fn rvu(&mut self, v: f64, u: f64, hint: i32) -> i32 {
        if !(fin(v) && fin(u)) {
            return -1;
        }
        self.ph.p_vu(v, u, hint)
    }

    /// The read on the medium's isobar (B6); a read that gives no state is counted.
    fn rph(&mut self, h: f64, hint: i32) -> i32 {
        if !fin(h) {
            self.iso_fail += 1;
            return -1;
        }
        let e = self.ph.p_ph(self.pamb, h, hint);
        if e < 0 {
            self.iso_fail += 1;
            return -1;
        }
        e
    }

    /// The phases of the read that element `e` answered (B6).
    fn phases(&mut self, c: usize, e: i32, v: f64) {
        let o = self.ph.out;
        let el = self.ph.els[e as usize];
        let (mut fv, mut fl, mut fi, mut xv, mut xi) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64);
        let (mut xl, mut vl, mut ul, mut xh, mut vh, mut uh) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, f64::INFINITY, 0.0f64);
        let (mut ice, mut pl) = (0u8, -1i8);
        for j in 0..3 {
            let p = el.ph[j];
            if p < 0 {
                continue;
            }
            let x = o[5 + j];
            if !(x > 1e-12) {
                continue;
            }
            let (vp, up) = (o[8 + j], o[11 + j]);
            let f = x * vp / v;
            if p == 0 {
                fv += f;
                xv += x;
            } else if p == 1 {
                fl += f;
            } else {
                fi += f;
                xi += x;
                if f > 1e-9 {
                    ice = p as u8;
                }
            }
            if vp > vl {
                vl = vp;
                xl = x;
                ul = up;
                pl = p;
            }
            if vp < vh {
                vh = vp;
                xh = x;
                uh = up;
            }
        }
        self.fv[c] = fv;
        self.fl[c] = fl;
        self.fi[c] = fi;
        self.ice[c] = ice;
        self.xv[c] = xv;
        self.xi[c] = xi;
        self.xl[c] = xl;
        self.vl[c] = vl;
        self.ul[c] = ul;
        self.lph[c] = pl;
        self.xh[c] = xh;
        self.vh[c] = vh;
        self.uh[c] = uh;
    }

    /// The greatest speed on a composite's six faces.
    fn um(&self, fl: usize, fy: usize, lo: usize, up: usize) -> f64 {
        let mut um = self.ux[fl].abs();
        for a in [self.ux[fl + 1].abs(), self.uy[fy].abs(), self.uy[fy + self.nx].abs(), self.uz[lo].abs(), self.uz[up].abs()] {
            if a > um {
                um = a;
            }
        }
        um
    }

    /// The read (B6): every composite's state from its volume and its energy, in the order of the index.
    pub(super) fn read(&mut self) {
        let (nx, ny, nz, sz) = (self.nx, self.ny, self.nz, self.sz);
        let (dx, dy, dz, pamb, g, qv) = (self.dx, self.dy, self.dz, self.pamb, self.g, self.qv);
        self.s.st0.copy_from_slice(&self.st);
        let (mut c2max, mut pmx, mut smax) = (0.0f64, 0.0f64, 0.0f64);
        for k in 0..nz {
            for j in 0..ny {
                for i in 0..nx {
                    let r = k * ny + j;
                    let c = r * nx + i;
                    let (lo, up) = (c, c + sz);
                    let was = self.st[c];
                    let w0 = if was == FULL { 0.5 } else { 1.0 };
                    let mut now = was;
                    if !(self.m[c] > MMIN) {
                        if was == FULL && self.plant != 1 {
                            self.acc[LOST_E] += qv as i128;
                        }
                        self.st[c] = EMPTY;
                        self.set[c] = 0;
                        self.ice[c] = 0;
                        self.p[c] = pamb;
                        self.pl[c] = pamb;
                        for a in [
                            &mut self.q, &mut self.phi, &mut self.vw, &mut self.fv, &mut self.fl, &mut self.fi, &mut self.xl, &mut self.xh, &mut self.xv,
                            &mut self.xi, &mut self.ml, &mut self.mh,
                        ] {
                            a[c] = 0.0;
                        }
                        self.lph[c] = -1;
                        now = EMPTY;
                    } else {
                        let m = self.m[c] as f64 * R40;
                        let (fl, fy) = (c + r, c + k * nx);
                        let (ua, ub, va, vb, wa, wb) = (self.ux[fl], self.ux[fl + 1], self.uy[fy], self.uy[fy + nx], self.uz[lo], self.uz[up]);
                        let kin = 0.25 * m * (ua * ua + ub * ub) + 0.25 * m * (va * va + vb * vb) + 0.5 * m * (w0 * wa * wa + (1.0 - w0) * wb * wb);
                        let e0 = (self.e[c] as f64 * R18 - kin) / m - self.gz[k];
                        let v = 1.0 / m;
                        let pv = pamb * v;
                        self.ks[c] = kin / m;
                        // -1 off the sheet, 1 shared, 2 full
                        let (mut st, mut ef, mut eu) = (-1i32, -1i32, -1i32);
                        if was == FULL {
                            let open_top = k == nz - 1 || self.st[up] == EMPTY || (self.st[up] == SHARED && (self.set[up] == 0 || self.phi[up] < 0.02));
                            let open = open_top
                                || (k > 0 && self.st[c - sz] != FULL)
                                || (i > 0 && self.s.st0[c - 1] != FULL)
                                || (i < nx - 1 && self.s.st0[c + 1] != FULL)
                                || (j > 0 && self.s.st0[c - nx] != FULL)
                                || (j < ny - 1 && self.s.st0[c + nx] != FULL);
                            ef = self.rvu(v, e0, self.elv[c]);
                            let p0 = if ef >= 0 { self.ph.out[1] } else { pamb };
                            if ef >= 0 && (p0 >= pamb || !open) {
                                st = 2;
                            } else {
                                eu = self.rph(e0 + pv, self.elp[c]);
                                let lacks = p0 < self.part * pamb - self.bar;
                                if eu >= 0 && self.ph.out[2] < (if open_top || lacks { v } else { 0.9 * v }) {
                                    self.opened += (!open_top && !(self.ph.out[2] < 0.9 * v)) as i64;
                                    st = 1;
                                    self.e[c] = self.e[c].wrapping_add(qv);
                                } else if ef >= 0 {
                                    ef = self.rvu(v, e0, ef);
                                    st = 2;
                                }
                            }
                        } else {
                            eu = self.rph(e0, self.elp[c]);
                            if eu >= 0 && self.ph.out[2] < v {
                                st = 1;
                            } else {
                                ef = self.rvu(v, e0 - pv, self.elv[c]);
                                if ef >= 0 {
                                    st = 2;
                                    self.e[c] = self.e[c].wrapping_sub(qv);
                                }
                            }
                        }
                        if st < 0 {
                            self.off += 1;
                            self.offc = c as i32;
                            if self.follows && was != FULL {
                                self.followed += (self.p[c] != pamb) as i64;
                                (self.p[c], self.pt[c], self.pl[c]) = (pamb, pamb, pamb);
                            }
                        } else if st == 2 {
                            let div = (ub - ua) / dx + (vb - va) / dy + (wb - wa) / dz;
                            let c2 = self.ph.p_c2();
                            self.c2[c] = c2;
                            if c2 > c2max {
                                c2max = c2;
                            }
                            let o = self.ph.out;
                            if o[1] > pmx {
                                pmx = o[1];
                            }
                            let cs = if c2 > 0.0 { c2.sqrt() } else { 0.0 };
                            let mut qvis = 0.0;
                            if div < 0.0 {
                                let du = -div * dx;
                                qvis = m * du * (CQ * du + CL * cs);
                            }
                            let qs = if div < 0.0 { CL * cs - CQ * div * dx } else { 0.0 };
                            let um = self.um(fl, fy, lo, up);
                            let sg = qs + (qs * qs + if c2 > 0.0 { c2 } else { 0.0 }).sqrt() + um;
                            if sg > smax {
                                smax = sg;
                            }
                            self.elv[c] = ef;
                            self.st[c] = FULL;
                            self.set[c] = 0;
                            self.t[c] = o[0];
                            let p = o[1] + qvis;
                            self.pt[c] = o[1];
                            self.p[c] = p;
                            self.pl[c] = p;
                            self.q[c] = p;
                            self.vs[c] = v;
                            self.phi[c] = 1.0;
                            self.vw[c] = 1.0;
                            self.phases(c, ef, v);
                            self.ml[c] = self.xl[c] * m;
                            self.mh[c] = self.xh[c] * m;
                            now = FULL;
                        } else {
                            let c2 = self.ph.p_c2();
                            self.c2[c] = c2;
                            if c2 > c2max {
                                c2max = c2;
                            }
                            let o = self.ph.out;
                            let um = self.um(fl, fy, lo, up);
                            let sg = (if c2 > 0.0 { c2.sqrt() } else { 0.0 }) + um;
                            if sg > smax {
                                smax = sg;
                            }
                            self.elp[c] = eu;
                            self.st[c] = SHARED;
                            self.t[c] = o[0];
                            self.vs[c] = o[2];
                            let phi = o[2] / v;
                            self.phi[c] = if phi < 1.0 { phi } else { 1.0 };
                            self.vw[c] = o[2] * m;
                            self.phases(c, eu, v);
                            self.ml[c] = self.xl[c] * m;
                            self.mh[c] = self.xh[c] * m;
                            let sup = g > 0.0 && (k == 0 || self.st[c - sz] == FULL);
                            self.set[c] = sup as u8;
                            self.p[c] = pamb;
                            self.pt[c] = pamb;
                            self.q[c] = 0.0;
                            self.pl[c] = if sup { pamb + 0.5 * g * self.phi[c] * m * dz } else { pamb };
                            now = SHARED;
                        }
                    }
                    // the composite's upper half joins or leaves its lower face
                    let w1 = if now == FULL { 0.5 } else { 1.0 };
                    if w1 != w0 {
                        if w1 == 1.0 {
                            let amt = if k < nz - 1 { n!(self, 0.5 * self.m[c] as f64 * self.uz[up] * R10) } else { 0 };
                            if k < nz - 1 {
                                self.pz[up] = self.pz[up].wrapping_sub(amt);
                            }
                            if k > 0 {
                                self.pz[lo] = self.pz[lo].wrapping_add(amt);
                            } else {
                                self.acc[AW + 2] += amt as i128;
                            }
                        } else {
                            let amt = if k > 0 { n!(self, 0.5 * self.m[c] as f64 * self.uz[lo] * R10) } else { 0 };
                            if k > 0 {
                                self.pz[lo] = self.pz[lo].wrapping_sub(amt);
                            }
                            if k < nz - 1 {
                                self.pz[up] = self.pz[up].wrapping_add(amt);
                            } else {
                                self.acc[AW + 2] += amt as i128;
                            }
                        }
                    }
                }
            }
        }
        self.c2max = c2max;
        self.sig = smax;
        self.pmax = pmx;
    }

    /// A level face of the kick (B7): `f` between `b` below it and `a` above, along axis `ax`.
    #[allow(clippy::too_many_arguments)]
    fn kick_level(&mut self, ax: usize, f: usize, b: usize, a: usize, dt: f64, dta: f64, ga: f64) {
        let (ib, ia) = if ax == 0 { (self.s.ix[b], self.s.ix[a]) } else { (self.s.iy[b], self.s.iy[a]) };
        let pa0 = if ax == 0 { self.px[f] } else { self.py[f] };
        let mc = 0.5 * (self.m[b] as f64 + self.m[a] as f64);
        let thin = |s: &mut Flow| {
            s.acc[TP + ax] += pa0 as i128;
            s.acc[TP + ax] += ib as i128;
            s.acc[TP + ax] += ia.wrapping_neg() as i128;
            if ax == 0 {
                s.px[f] = 0;
            } else {
                s.py[f] = 0;
            }
        };
        if !(mc > 0.0) {
            thin(self);
            return;
        }
        let hb = 0.5 * self.m[b] as f64 / mc;
        let cr = if ax == 0 { self.s.crx[f] } else { self.s.cry[f] };
        let ncr = cr.wrapping_neg();
        if !(mc > MMIN_F) || self.hold {
            thin(self);
            let xb = n!(self, hb * ncr as f64);
            self.e[b] = self.e[b].wrapping_add(xb);
            self.e[a] = self.e[a].wrapping_add(ncr.wrapping_sub(xb));
            self.acc[FLOW] += ncr as i128;
            return;
        }
        let wv = if ax == 0 { self.s.wvx[f] } else { self.s.wvy[f] };
        let m = mc * R40;
        let gi = n!(self, dt * ga * m * S30);
        let jn = ib.wrapping_sub(ia).wrapping_add(gi);
        let u0 = pa0 as f64 * R30 / m;
        if ax == 0 {
            self.px[f] = pa0.wrapping_add(jn);
        } else {
            self.py[f] = pa0.wrapping_add(jn);
        }
        self.acc[GP + ax] += gi as i128;
        let jj = jn as f64 * R30;
        let um = u0 + 0.5 * jj / m;
        let dk = um * jj;
        let dkg = um * (gi as f64 * R30);
        let w = um * dta * wv;
        let h = -(dk - dkg - (self.q[b] - self.q[a]) * w) - cr as f64 * R18;
        let xg = n!(self, dkg * S18);
        let xb = n!(self, (hb * (dk + h) - self.q[b] * w) * S18);
        self.e[b] = self.e[b].wrapping_add(xb);
        self.e[a] = self.e[a].wrapping_add(xg.wrapping_sub(cr).wrapping_sub(xb));
        self.acc[EXT] += xg as i128;
        self.acc[FLOW] += ncr as i128;
    }

    /// The kick (B7): pressure, the pull and the push on every face's momentum, and the work of each.
    pub(super) fn kick(&mut self, dt: f64) {
        let (nx, ny, nz, sz, nc) = (self.nx, self.ny, self.nz, self.sz, self.nc);
        let xw = nx + 1;
        let (dtx, dty, dtz) = (dt / self.dx, dt / self.dy, dt / self.dz);
        let (g, gx, gy, damp) = (self.g, self.gx, self.gy, self.damp);
        for c in 0..nc {
            self.s.ix[c] = n!(self, dtx * self.pl[c] * S30);
            self.s.iy[c] = n!(self, dty * self.pl[c] * S30);
            self.s.iz[c] = n!(self, dtz * self.p[c] * S30);
        }
        for r in 0..ny * nz {
            for i in 1..nx {
                self.kick_level(0, r * xw + i, r * nx + i - 1, r * nx + i, dt, dtx, gx);
            }
            self.acc[PW] += self.s.ix[r * nx] as i128;
            self.acc[PW + 1] += self.s.ix[r * nx + nx - 1] as i128;
        }
        for k in 0..nz {
            for i in 0..nx {
                for j in 1..ny {
                    let a = (k * ny + j) * nx + i;
                    self.kick_level(1, a + k * nx, a - nx, a, dt, dty, gy);
                }
                self.acc[PW + 2] += self.s.iy[k * sz + i] as i128;
                self.acc[PW + 3] += self.s.iy[k * sz + (ny - 1) * nx + i] as i128;
            }
        }
        for f in sz..nz * sz {
            let (a, b) = (f, f - sz);
            let mbc = (1.0 - self.wd(b)) * self.m[b] as f64;
            let mc = mbc + self.wd(a) * self.m[a] as f64;
            let mt = self.m[b] as f64 + self.m[a] as f64;
            let (ib, ia) = (self.s.iz[b], self.s.iz[a]);
            let p0 = self.pz[f];
            if !(mt > 0.0) {
                self.acc[TP + 2] += p0 as i128;
                self.acc[TP + 2] += ib as i128;
                self.acc[TP + 2] += ia.wrapping_neg() as i128;
                self.pz[f] = 0;
                continue;
            }
            let hb = self.m[b] as f64 / mt;
            let cr = self.s.crz[f];
            let ncr = cr.wrapping_neg();
            if !(mc > MMIN_F) {
                self.acc[TP + 2] += p0 as i128;
                self.acc[TP + 2] += ib as i128;
                self.acc[TP + 2] += ia.wrapping_neg() as i128;
                self.pz[f] = 0;
                let xb = n!(self, hb * ncr as f64);
                self.e[b] = self.e[b].wrapping_add(xb);
                self.e[a] = self.e[a].wrapping_add(ncr.wrapping_sub(xb));
                self.acc[FLOW] += ncr as i128;
                continue;
            }
            let m = mc * R40;
            let gi = n!(self, dt * g * m * S30);
            let jn = ib.wrapping_sub(ia).wrapping_sub(gi);
            let u0 = p0 as f64 * R30 / m;
            self.pz[f] = p0.wrapping_add(jn);
            self.acc[GP + 2] += gi.wrapping_neg() as i128;
            let jj = jn as f64 * R30;
            let um = u0 + 0.5 * jj / m;
            let dk = um * jj;
            let sb = mbc / mc;
            let w = um * dtz * self.s.wvz[f];
            let h = -(dk - (self.q[b] - self.q[a]) * w) - cr as f64 * R18;
            let xb = n!(self, (sb * dk - self.q[b] * w + hb * h) * S18);
            self.e[b] = self.e[b].wrapping_add(xb);
            self.e[a] = self.e[a].wrapping_add(ncr.wrapping_sub(xb));
            self.acc[FLOW] += ncr as i128;
            if damp != 0.0 {
                let q0 = self.pz[f];
                let q1 = n!(self, q0 as f64 * (1.0 - damp));
                self.pz[f] = q1;
                self.acc[DP] += q0.wrapping_sub(q1) as i128;
                let (a0, a1) = (q0 as f64 * R30, q1 as f64 * R30);
                let dkd = 0.5 * (a1 * a1 - a0 * a0) / m;
                let xd = n!(self, dkd * S18);
                let xbd = n!(self, sb * dkd * S18);
                self.e[b] = self.e[b].wrapping_add(xbd);
                self.e[a] = self.e[a].wrapping_add(xd.wrapping_sub(xbd));
                self.acc[DAMP_E] += xd as i128;
            }
        }
        for q in 0..sz {
            self.acc[PW + 4] += self.s.iz[q] as i128;
            self.acc[PW + 5] += self.s.iz[(nz - 1) * sz + q] as i128;
        }
    }

    /// The exchange (B8): steam rises out of a full composite, and a heavy phase sinks under a light one.
    pub(super) fn exch(&mut self, dt: f64) {
        let (nz, sz) = (self.nz, self.sz);
        let (dx, dz, g, pamb) = (self.dx, self.dz, self.g, self.pamb);
        let dtz = dt / dz;
        let slip = if self.plant == 4 { 0.5 } else { SLIP };
        for b in 0..nz * sz {
            if self.st[b] != FULL {
                continue;
            }
            let kb = b / sz;
            let top = kb == nz - 1;
            let a = b + sz;
            let pb = self.pt[b];
            if self.lph[b] == 0 && (!top || self.lid != 0) {
                let vv = self.vl[b];
                let full = !top && self.st[a] == FULL;
                let share = if full { self.fv[a] } else { 1.0 };
                let dp = pb - if full { self.pt[a] + 0.5 * g * dz / vv } else { pamb };
                if dp > 0.0 && share > 0.0 {
                    let mut w = (2.0 * dp * vv).sqrt();
                    let cs = (1.3 * pb * vv).sqrt();
                    if w > cs {
                        w = cs;
                    }
                    let ub = if top { 0.0 } else { self.uz[a] };
                    if ub > 0.0 {
                        w -= ub;
                    }
                    if w > 0.0 {
                        let mut dm = share * w * dtz / vv;
                        let r = dp / pb;
                        let cap = self.ml[b] * if r < 0.5 { r } else { 0.5 };
                        if dm > cap {
                            dm = cap;
                        }
                        if full {
                            let cap2 = 0.25 * (self.m[a] as f64 * R40) * self.xv[a] * dp / self.pt[a];
                            if dm > cap2 {
                                dm = cap2;
                            }
                        }
                        let dmi = n!(self, dm * S40);
                        let dmr = dmi as f64 * R40;
                        let de = n!(self, dmr * (self.ul[b] + pb * vv + self.ks[b] + self.gz[kb]) * S18);
                        if !top {
                            self.m[b] = self.m[b].wrapping_sub(dmi);
                            self.m[a] = self.m[a].wrapping_add(dmi);
                            self.e[b] = self.e[b].wrapping_sub(de);
                            self.e[a] = self.e[a].wrapping_add(de);
                            if let Some(g) = &mut self.gross {
                                g.up[b] = g.up[b].wrapping_add(dmi);
                            }
                        } else if self.lid == 1 && self.has_ret {
                            let dr = n!(self, dmr * (self.h_ret + self.ks[b] + self.gz[kb]) * S18);
                            self.e[b] = self.e[b].wrapping_add(dr.wrapping_sub(de));
                            self.acc[LID] += de.wrapping_sub(dr) as i128;
                            self.acc[LID_M] += dmi as i128;
                        } else {
                            self.m[b] = self.m[b].wrapping_sub(dmi);
                            self.e[b] = self.e[b].wrapping_sub(de);
                            self.acc[OUT_M] += dmi as i128;
                            self.acc[OUT_E] += de as i128;
                        }
                    }
                }
            }
            if top || !(g > 0.0) || self.st[a] == EMPTY {
                continue;
            }
            let (vl, vh) = (self.vl[b], self.vh[a]);
            if !(vl > vh * 1.02) {
                continue;
            }
            let al = self.xl[b] * vl / self.vs[b];
            let ah = self.xh[a] * vh / self.vs[a];
            let mut dv = slip * (g * dx * (1.0 - vh / vl)).sqrt() * dtz * al * ah;
            let capl = 0.25 * self.ml[b] * vl;
            let caph = 0.25 * self.mh[a] * vh;
            if dv > capl {
                dv = capl;
            }
            if dv > caph {
                dv = caph;
            }
            let mu = n!(self, dv / vl * S40);
            let md = n!(self, dv / vh * S40);
            let eu = n!(self, mu as f64 * R40 * (self.ul[b] + self.ks[b] + self.gz[kb]) * S18);
            let ed = n!(self, md as f64 * R40 * (self.uh[a] + self.ks[a] + self.gz[kb + 1]) * S18);
            self.m[b] = self.m[b].wrapping_add(md.wrapping_sub(mu));
            self.m[a] = self.m[a].wrapping_add(mu.wrapping_sub(md));
            self.e[b] = self.e[b].wrapping_add(ed.wrapping_sub(eu));
            self.e[a] = self.e[a].wrapping_add(eu.wrapping_sub(ed));
            if let Some(g) = &mut self.gross {
                g.up[b] = g.up[b].wrapping_add(mu);
                g.down[a] = g.down[a].wrapping_add(md);
            }
        }
    }

    /// Heat between two composites (B9).
    fn pair(&mut self, tau: f64, a: usize, b: usize, geo: f64, da: f64, db: f64) {
        let (ka, kb) = (self.s.kc[a], self.s.kc[b]);
        if !(ka > 0.0 && kb > 0.0 && geo > 0.0) {
            return;
        }
        let dt = self.t[a] - self.t[b];
        if dt == 0.0 {
            return;
        }
        let mut q = tau * geo * dt / (da / ka + db / kb);
        let cap = self.f_cap * dt.abs() * self.s.cc[a] * self.s.cc[b] / (self.s.cc[a] + self.s.cc[b]);
        if q > cap {
            q = cap;
        } else if q < -cap {
            q = -cap;
        }
        let x = n!(self, q * S18);
        self.s.hq[a] = self.s.hq[a].wrapping_sub(x);
        self.s.hq[b] = self.s.hq[b].wrapping_add(x);
    }

    /// Heat through face `s` into composite `c` (B9).
    fn touch(&mut self, tau: f64, s: usize, c: usize, geo: f64, d: f64) {
        let kc = self.s.kc[c];
        if !(kc > 0.0 && geo > 0.0 && d > 0.0) {
            return;
        }
        let dt = self.face_t[s] - self.t[c];
        if dt == 0.0 {
            return;
        }
        let mut q = tau * geo * kc * dt / d;
        let cap = self.f_cap * dt.abs() * self.s.cc[c];
        if q > cap {
            q = cap;
        } else if q < -cap {
            q = -cap;
        }
        let x = n!(self, q * S18);
        self.s.hq[c] = self.s.hq[c].wrapping_add(x);
        self.acc[FACE + s] += x as i128;
    }

    /// The composite the top face meets in column `q` (B9): the top one where it is full, else the highest that
    /// holds a twentieth of liquid and ice by volume.
    fn surface(&self, q: usize) -> Option<usize> {
        let t = (self.nz - 1) * self.sz + q;
        if self.st[t] == FULL {
            return Some(t);
        }
        let mut c = t;
        loop {
            if self.st[c] != EMPTY && self.fl[c] + self.fi[c] >= SURF_MIN {
                return Some(c);
            }
            if c < self.sz {
                return None;
            }
            c -= self.sz;
        }
    }

    /// Conduction (B9).
    pub(super) fn cond(&mut self, dt: f64) {
        let tau = self.heat * dt;
        if !(tau > 0.0) {
            return;
        }
        let [k_ice, k_liq, k_vap, c_ice, c_liq, c_vap] = self.law;
        let (nx, ny, nz, sz, nc) = (self.nx, self.ny, self.nz, self.sz, self.nc);
        let (dx, dy, dz) = (self.dx, self.dy, self.dz);
        for c in 0..nc {
            self.s.hq[c] = 0;
            if self.st[c] == EMPTY {
                self.s.kc[c] = 0.0;
                self.s.cc[c] = 0.0;
                self.s.hh[c] = 0.0;
                continue;
            }
            let (fl, fi, fv) = (self.fl[c], self.fi[c], self.fv[c]);
            let s = fl + fi + fv;
            self.s.kc[c] = if s > 0.0 { (fl * k_liq + fi * k_ice + fv * k_vap) / s } else { 0.0 };
            self.s.cc[c] = self.m[c] as f64 * R40 * (self.xi[c] * c_ice + self.xv[c] * c_vap + (1.0 - self.xi[c] - self.xv[c]) * c_liq);
            self.s.hh[c] = if self.st[c] == FULL { 1.0 } else { self.phi[c] };
        }
        for k in 0..nz {
            for j in 0..ny {
                for i in 0..nx {
                    let c = (k * ny + j) * nx + i;
                    if self.st[c] == EMPTY {
                        continue;
                    }
                    let hc = self.s.hh[c];
                    if i > 0 && self.st[c - 1] != EMPTY {
                        let hn = self.s.hh[c - 1];
                        self.pair(tau, c - 1, c, (if hn < hc { hn } else { hc }) / dx, 0.5 * dx, 0.5 * dx);
                    }
                    if j > 0 && self.st[c - nx] != EMPTY {
                        let hn = self.s.hh[c - nx];
                        self.pair(tau, c - nx, c, (if hn < hc { hn } else { hc }) / dy, 0.5 * dy, 0.5 * dy);
                    }
                    if k > 0 && self.st[c - sz] == FULL && (self.st[c] == FULL || self.set[c] != 0) {
                        self.pair(tau, c - sz, c, 1.0 / dz, 0.5 * dz, 0.5 * hc * dz);
                    }
                }
            }
        }
        for k in 0..nz {
            for j in 0..ny {
                let r = (k * ny + j) * nx;
                if self.face_kind[0] == 1 && self.st[r] != EMPTY {
                    self.touch(tau, 0, r, self.s.hh[r] / dx, 0.5 * dx);
                }
                let e = r + nx - 1;
                if self.face_kind[1] == 1 && self.st[e] != EMPTY {
                    self.touch(tau, 1, e, self.s.hh[e] / dx, 0.5 * dx);
                }
            }
            for i in 0..nx {
                let a = k * sz + i;
                let b = a + (ny - 1) * nx;
                if self.face_kind[2] == 1 && self.st[a] != EMPTY {
                    self.touch(tau, 2, a, self.s.hh[a] / dy, 0.5 * dy);
                }
                if self.face_kind[3] == 1 && self.st[b] != EMPTY {
                    self.touch(tau, 3, b, self.s.hh[b] / dy, 0.5 * dy);
                }
            }
        }
        if self.face_kind[4] == 1 {
            for q in 0..sz {
                if self.st[q] != EMPTY {
                    let hq = self.s.hh[q];
                    self.touch(tau, 4, q, (if self.st[q] == FULL || self.set[q] != 0 { 1.0 } else { hq }) / dz, 0.5 * hq * dz);
                }
            }
        }
        if self.face_kind[5] == 1 {
            for q in 0..sz {
                if let Some(c) = self.surface(q) {
                    self.touch(tau, 5, c, 1.0 / dz, 0.5 * self.s.hh[c] * dz);
                }
            }
        }
        for c in 0..nc {
            self.e[c] = self.e[c].wrapping_add(self.s.hq[c]);
        }
    }

    /// The guards (B10): a composite past a guard's temperature gives or takes the heat that brings it back.
    pub(super) fn guard(&mut self) {
        let (hot, cold) = (self.guard_hot, self.guard_cold);
        if !(hot > 0.0 || cold > 0.0) {
            return;
        }
        let c_liq = self.law[4];
        for c in 0..self.nc {
            if self.st[c] == EMPTY {
                continue;
            }
            let t = self.t[c];
            let q = if hot > 0.0 && t > hot {
                self.m[c] as f64 * R40 * c_liq * (hot - t)
            } else if cold > 0.0 && t < cold {
                self.m[c] as f64 * R40 * c_liq * (cold - t)
            } else {
                0.0
            };
            if q != 0.0 {
                let x = n!(self, q * S18);
                self.e[c] = self.e[c].wrapping_add(x);
                self.acc[GUARD] += x as i128;
                self.guards += 1;
            }
        }
    }

    /// A tick (B10).
    fn tick(&mut self, dt: f64) {
        self.vel();
        self.carry(dt);
        self.vel();
        self.read();
        self.kick(dt);
        self.exch(dt);
        if self.heat > 0.0 {
            self.cond(dt);
        }
        self.guard();
        self.time += dt;
        self.ticks += 1;
    }

    // ------------------------------------------------------------------------------------------ the calls (B11)

    /// `f_guard`.
    pub fn f_guard(&mut self, hot: f64, cold: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(hot) && hot >= 0.0 && fin(cold) && cold >= 0.0) {
            return self.refuse(2);
        }
        self.guard_hot = hot;
        self.guard_cold = cold;
        0
    }

    /// `f_lid`: 0 sealed, 1 a condenser that returns the dense phase, 2 a vent.
    pub fn f_lid(&mut self, mode: i32) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(0..=2).contains(&mode) {
            return self.refuse(3);
        }
        self.lid = mode;
        0
    }

    /// `f_heat`: the clock of heat, a factor on conduction.
    pub fn f_heat(&mut self, rate: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(rate) && rate >= 0.0) {
            return self.refuse(2);
        }
        self.heat = rate;
        0
    }

    /// `f_face`: face `s` closed (`kind` 0) or held at `t` (`kind` 1).
    pub fn f_face(&mut self, s: i32, kind: i32, t: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !((0..=5).contains(&s) && (kind == 0 || kind == 1)) {
            return self.refuse(3);
        }
        if kind == 1 && !(fin(t) && t > 0.0) {
            return self.refuse(2);
        }
        self.face_kind[s as usize] = kind;
        self.face_t[s as usize] = if kind == 1 { t } else { 0.0 };
        0
    }

    /// `f_push`: the pull's level parts.
    pub fn f_push(&mut self, gx: f64, gy: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(gx) && fin(gy)) {
            return self.refuse(2);
        }
        self.gx = gx;
        self.gy = gy;
        0
    }

    /// `f_pull`: the pull along z moves, and every composite's energy of height with it.
    pub fn f_pull(&mut self, g1: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(g1) && g1 >= 0.0) {
            return self.refuse(2);
        }
        if g1 != self.g {
            for k in 0..self.nz {
                let z1 = g1 * self.dz * (k as f64 + 0.5);
                let d = z1 - self.gz[k];
                for q in 0..self.sz {
                    let c = k * self.sz + q;
                    if self.m[c] > 0 {
                        let x = n!(self, d * (self.m[c] as f64 * R22));
                        self.e[c] = self.e[c].wrapping_add(x);
                        self.acc[EXT] += x as i128;
                    }
                }
                self.gz[k] = z1;
            }
            self.g = g1;
        }
        0
    }

    /// `f_medium`: the medium's pressure moves, and the water it holds gains its volume times the step.
    pub fn f_medium(&mut self, p: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(p) && p > 0.0) {
            return self.refuse(2);
        }
        if p != self.pamb {
            let q1 = n!(self, p * S18);
            let dp = p - self.pamb;
            for c in 0..self.nc {
                if self.st[c] == SHARED {
                    let x = n!(self, self.vw[c] * dp * S18);
                    self.e[c] = self.e[c].wrapping_add(x);
                    self.acc[VDP] += x as i128;
                } else if self.st[c] == FULL {
                    self.acc[VDP] += q1.wrapping_sub(self.qv) as i128;
                }
            }
            self.pamb = p;
            self.qv = q1;
            self.lid_return();
        }
        0
    }

    /// `f_pool`: water at `t` under the medium, every column filled to the height `h`, at rest on its own weight.
    pub fn f_pool(&mut self, t: f64, h: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(t) && t > 0.0 && fin(h)) {
            return self.refuse(2);
        }
        let (nz, sz, dz, g, pamb) = (self.nz, self.sz, self.dz, self.g, self.pamb);
        let bad0 = self.bad;
        if self.ph.p_tp(t, pamb) < 0 {
            return self.refuse(5);
        }
        let tv = self.ph.out[2];
        let tu = self.ph.tph - pamb * self.ph.out[2];
        let top = nz as f64 * dz;
        let hh = if h < 0.0 {
            0.0
        } else if h > top {
            top
        } else {
            h
        };
        let mut ks = (hh / dz).floor();
        if ks > (nz - 1) as f64 {
            ks = (nz - 1) as f64;
        }
        let phi = hh / dz - ks;
        let (mut cm, mut ce, mut cs) = (vec![0i64; nz], vec![0i64; nz], vec![EMPTY; nz]);
        let (mut p_above, mut m_above, mut w_above) = (pamb, 0.0f64, 1.0f64);
        for k in (0..nz).rev() {
            let kf = k as f64;
            if kf > ks || (kf == ks && phi < 1e-6) {
                continue;
            }
            if kf == ks && phi < 1.0 - 1e-6 {
                let m = phi / tv;
                cm[k] = n!(self, m * S40);
                ce[k] = n!(self, m * (tu + pamb * tv + self.gz[k]) * S18);
                cs[k] = SHARED;
                m_above = m;
                w_above = 1.0;
                p_above = pamb;
                continue;
            }
            let mut p = p_above + g * dz * (0.5 / tv + w_above * m_above);
            let (mut v, mut u) = (tv, tu);
            for it in 0..4 {
                if self.ph.p_tp(t, p) < 0 {
                    self.bad = bad0;
                    return self.refuse(5);
                }
                v = self.ph.out[2];
                u = self.ph.tph - p * self.ph.out[2];
                if it < 3 {
                    p = p_above + g * dz * (0.5 / v + w_above * m_above);
                }
            }
            let m = 1.0 / v;
            cm[k] = n!(self, m * S40);
            ce[k] = n!(self, m * (u + self.gz[k]) * S18);
            cs[k] = FULL;
            p_above = p;
            m_above = m;
            w_above = 0.5;
        }
        for k in 0..nz {
            for q in 0..sz {
                let c = k * sz + q;
                self.m[c] = cm[k];
                self.e[c] = ce[k];
                self.st[c] = cs[k];
                self.vs[c] = tv;
            }
        }
        self.px.iter_mut().for_each(|x| *x = 0);
        self.py.iter_mut().for_each(|x| *x = 0);
        self.pz.iter_mut().for_each(|x| *x = 0);
        self.elv.iter_mut().for_each(|x| *x = -1);
        self.elp.iter_mut().for_each(|x| *x = -1);
        self.vel();
        self.read();
        self.vel();
        self.acc = [0; N_ACC];
        let s = self.sums();
        self.base = [s[0], s[1] + self.qv as i128 * s[5], s[2], s[3], s[4]];
        0
    }

    /// `f_settle`: `steps` ticks with every level face held and every z face damped, then every momentum to 0.
    pub fn f_settle(&mut self, steps: i32, speed: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if steps < 0 {
            return self.refuse(3);
        }
        if !(fin(speed) && speed > 0.0) {
            return self.refuse(2);
        }
        let (t0, n0) = (self.time, self.ticks);
        let dt = CFL / (speed * self.kk);
        self.hold = true;
        self.damp = 0.05;
        for _ in 0..steps {
            self.tick(dt);
        }
        self.hold = false;
        self.damp = 0.0;
        self.time = t0;
        self.ticks = n0;
        for f in 0..self.px.len() {
            self.acc[TP] += self.px[f] as i128;
            self.px[f] = 0;
        }
        for f in 0..self.py.len() {
            self.acc[TP + 1] += self.py[f] as i128;
            self.py[f] = 0;
        }
        for f in 0..self.pz.len() {
            self.acc[TP + 2] += self.pz[f] as i128;
            self.pz[f] = 0;
        }
        self.vel();
        0
    }

    /// `f_tick`: one tick of `dt`.
    pub fn f_tick(&mut self, dt: f64) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if !(fin(dt) && dt > 0.0) {
            return self.refuse(2);
        }
        self.tick(dt);
        0
    }

    /// `f_ticks`: `n` ticks, each of `f_dt()`.
    pub fn f_ticks(&mut self, n: i32) -> i32 {
        if !self.laid {
            return self.refuse(4);
        }
        if n < 0 {
            return self.refuse(3);
        }
        for _ in 0..n {
            let dt = self.f_dt();
            self.tick(dt);
        }
        n
    }

    // ------------------------------------------------------------------------------------------ the readings (B12)

    /// `f_dt`: the tick the fastest signal allows.
    pub fn f_dt(&self) -> f64 {
        if !self.laid {
            return 0.0;
        }
        CFL / ((if self.sig > SFLOOR { self.sig } else { SFLOOR }) * self.kk)
    }

    pub fn f_time(&self) -> f64 {
        if self.laid {
            self.time
        } else {
            0.0
        }
    }

    /// `f_count`: ticks, reads off the sheet, guards, isobar reads with no state, amounts refused.
    pub fn f_count(&self, i: i32) -> i64 {
        if !self.laid {
            return 0;
        }
        match i {
            0 => self.ticks,
            1 => self.off,
            2 => self.guards,
            3 => self.iso_fail,
            4 => self.bad,
            _ => 0,
        }
    }

    pub fn counts(&self) -> [i64; 5] {
        [self.f_count(0), self.f_count(1), self.f_count(2), self.f_count(3), self.f_count(4)]
    }

    /// `f_acc`: an account, in 128 bits.
    pub fn f_acc(&self, i: i32) -> i128 {
        if !self.laid || !(0..N_ACC as i32).contains(&i) {
            return 0;
        }
        self.acc[i as usize]
    }

    /// The sums of the stores in 128 bits: mass, energy, the three momenta, and the number of full composites.
    pub fn sums(&self) -> [i128; 6] {
        let sum = |a: &[i64]| a.iter().map(|&x| x as i128).sum::<i128>();
        [sum(&self.m), sum(&self.e), sum(&self.px), sum(&self.py), sum(&self.pz), self.st.iter().filter(|&&s| s == FULL).count() as i128]
    }

    /// The five ledgers (B12): each is 0 when the integers close.
    pub fn books(&self) -> [i128; 5] {
        if !self.laid {
            return [0; 5];
        }
        self.books_of(&self.sums(), &self.acc, &self.base)
    }

    /// The five ledgers on sums, accounts and bases that are handed.
    pub(super) fn books_of(&self, s: &[i128; 6], a: &[i128; N_ACC], b: &[i128; 5]) -> [i128; 5] {
        let faces: i128 = a[FACE..FACE + 6].iter().sum();
        let qv = self.qv as i128 * s[5];
        [
            s[0] + a[OUT_M] + a[LOST_M] - b[0],
            s[1] + qv - b[1] - (a[FLOW] + a[EXT] + a[VDP] + a[GUARD] + faces - a[LID] - a[OUT_E] - a[LOST_E] + a[DAMP_E]),
            s[2] - b[2] - (a[GP] + a[PW] - a[PW + 1] - a[AW] - a[TP]),
            s[3] - b[3] - (a[GP + 1] + a[PW + 2] - a[PW + 3] - a[AW + 1] - a[TP + 1]),
            s[4] - b[4] - (a[GP + 2] + a[PW + 4] - a[PW + 5] - a[AW + 2] - a[TP + 2] - a[DP]),
        ]
    }

    /// `f_book`: ledger `i`.
    pub fn f_book(&self, i: i32) -> i128 {
        if !(0..5).contains(&i) {
            return 0;
        }
        self.books()[i as usize]
    }

    pub fn f_refusals(&self) -> i32 {
        self.refusals
    }

    pub fn f_why(&self) -> i32 {
        self.why
    }

    /// `f_digest` (B12): the stores, the states, the words a tick hands the next, the accounts and the scalars.
    pub fn f_digest(&self) -> u64 {
        if !self.laid {
            return 0;
        }
        let mut h = Fnv::default();
        for a in [&self.m, &self.e, &self.px, &self.py, &self.pz] {
            a.iter().for_each(|&x| h.i64(x));
        }
        h.bytes(&self.st);
        h.bytes(&self.set);
        self.elv.iter().for_each(|&x| h.i32(x));
        self.elp.iter().for_each(|&x| h.i32(x));
        for a in [&self.phi, &self.vs, &self.vw, &self.t] {
            a.iter().for_each(|&x| h.f64(x));
        }
        self.acc.iter().for_each(|&x| h.i128(x));
        h.f64(self.time);
        h.i64(self.ticks);
        h.f64(self.pamb);
        h.f64(self.g);
        h.f64(self.gx);
        h.f64(self.gy);
        h.i64(self.qv);
        h.i64(self.off);
        h.i64(self.guards);
        h.i64(self.iso_fail);
        h.i64(self.bad);
        h.f64(self.sig);
        h.0
    }

    /// The kept arrays that hold doubles, in B12's order, with their names.
    pub fn kept_f64(&self) -> [(&'static str, &Vec<f64>); 25] {
        [
            ("UX", &self.ux),
            ("UY", &self.uy),
            ("UZ", &self.uz),
            ("P", &self.p),
            ("PT", &self.pt),
            ("PL", &self.pl),
            ("Q", &self.q),
            ("T", &self.t),
            ("VS", &self.vs),
            ("PHI", &self.phi),
            ("VW", &self.vw),
            ("KS", &self.ks),
            ("FL", &self.fl),
            ("FI", &self.fi),
            ("FV", &self.fv),
            ("XV", &self.xv),
            ("XI", &self.xi),
            ("XL", &self.xl),
            ("VL", &self.vl),
            ("UL", &self.ul),
            ("XH", &self.xh),
            ("VH", &self.vh),
            ("UH", &self.uh),
            ("ML", &self.ml),
            ("MH", &self.mh),
        ]
    }

    /// The state hash (B14): FNV-1a 64 over the box's entries of the kept arrays, in B12's order.
    pub fn state_hash(&self) -> u64 {
        let mut h = Fnv::default();
        self.state_into(&mut h);
        h.0
    }

    /// The kept arrays into a hash that goes on.
    pub(super) fn state_into(&self, h: &mut Fnv) {
        for a in [&self.m, &self.e, &self.px, &self.py, &self.pz] {
            a.iter().for_each(|&x| h.i64(x));
        }
        for (_, a) in self.kept_f64() {
            a.iter().for_each(|&x| h.f64(x));
        }
        self.elv.iter().for_each(|&x| h.i32(x));
        self.elp.iter().for_each(|&x| h.i32(x));
        h.bytes(&self.st);
        h.bytes(&self.set);
        h.bytes(&self.ice);
        self.lph.iter().for_each(|&x| h.u8(x as u8));
    }

    /// The kept doubles that are NaN, as (array, index).
    pub fn nans(&self) -> Vec<(&'static str, usize)> {
        let mut out = Vec::new();
        for (name, a) in self.kept_f64() {
            for (i, x) in a.iter().enumerate() {
                if x.is_nan() {
                    out.push((name, i));
                }
            }
        }
        out
    }
}
