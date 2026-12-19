//! The referee of kernel tier L2 (`engine/kernel/SPEC_L2.md`): the band price on the three-frame beat, for any cut.
//!
//! Two modes. [`Trig::Platform`] calls Rust's `sin`, `cos`, `asin`, `atan2`, `exp`: it is route R's instrument
//! (`holon-unify/examples/lorentz3c_formula.rs` over `lorentz3.rs`) written a second time and must equal it bit for bit
//! (gate L2G2(a)). [`Trig::Kernel`] calls the kernel's transcendentals (L1's `sincos`, S4's `exp_k`, S0's `atan`, and
//! SPEC_L2 section 1's `atan2` and `asin`) and must equal the WebAssembly kernel bit for bit (gate L2G1).
//!
//! Every function below is the instrument's function of the same name, with the operations, operands and order of the
//! source at `42ee7cfc` (SPEC_L2 section 1), plant switches off and `mirror_links` false. `C` and `M2` are the
//! instrument's own types, so their arithmetic is the instrument's by construction. No `mul_add` anywhere.

use crate::atom4::exp_k;
use crate::coarse::atan as atan_k;
use crate::loop1;
use holon_unify::lorentz::{gauss_legendre, C, M2};
use std::f64::consts::PI;

/// Which transcendentals the referee calls.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Trig {
    Platform,
    Kernel,
}

/// Faults installed in the referee for the plants of SPEC_L2 section 10 that act on it (all `None` in production).
#[derive(Clone, Copy, PartialEq, Eq, Debug, Default)]
pub enum RefPlant {
    #[default]
    None,
    /// LP7: the first spatial triple product of the contraction formed `A (M B)`.
    TripleRight,
    /// LP8: the table weight `wg[0]` for `n = 5` raised by one ulp.
    WgUlp,
    /// LP16: kernel-mode `asin` written `atan2(x, sqrt(1 - x))`.
    AsinBad,
    /// LP17: the coefficient `S1` of L1's sine moved by `1e-12` relative (kernel mode).
    S1Shift,
    /// JP1 (SPEC_L2_AMEND3 section 6), the referee's side: `fac` multiplied before the clamp.
    FacBeforeClamp,
    /// JP4: the table weight `wg[0]` for `n = 10` raised by one ulp.
    Wg10Ulp,
    /// JP12: the inner rule reading the constant `1e-6` for every `rmin_k`.
    InnerRmin6,
    /// JP13: the inner weight formed `(0.5 (b - a)) (wg_q ((r r) r))`.
    InnerWeightAssoc,
    /// JP8: calibration channel 0 without its second term (kernel and referee alike).
    CalC1First,
    /// JP9: calibration channel 1's `dq` with the factor `9.0` written `3.0` (kernel and referee alike).
    CalDq3,
}

pub const RMIN: f64 = 1e-6;
/// The inner cutoffs of SPEC_L2_AMEND3 section 1, `rmin_k = 3, 4, 5, 6` (the decimal literals `1e-k`).
pub const RMINS: [f64; 4] = [1e-3, 1e-4, 1e-5, 1e-6];
/// The stencil factors `2^-fac_k`, `fac_k = 0, 1, 2, 3` (exact).
pub const FACS: [f64; 4] = [1.0, 0.5, 0.25, 0.125];
/// The Gauss orders the rule accepts (SPEC_L2 section 3 and amendment 3 section 1).
pub const NGS: [usize; 7] = [4, 5, 6, 8, 10, 12, 16];

/// The Gauss-Legendre bits of `n = 10, 12, 16` as `pinl2.rs` wrote them into `engine/kernel/src/c1_table_l2.wat` (the
/// referee's kernel mode reads the table, SPEC_L2_AMEND3 section 2). Panics if the table does not hold them.
fn table_gl(n: usize) -> (Vec<f64>, Vec<f64>) {
    use std::sync::OnceLock;
    static TAB: OnceLock<String> = OnceLock::new();
    let t = TAB.get_or_init(|| {
        let p = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../kernel/src/c1_table_l2.wat");
        std::fs::read_to_string(&p).unwrap_or_default()
    });
    let get = |name: &str| -> f64 {
        let key = format!("(global ${name} f64 ");
        let line = t.lines().find(|l| l.starts_with(&key)).unwrap_or_else(|| panic!("c1_table_l2.wat has no {name}"));
        let h = line.rsplit("bits 0x").next().unwrap().trim();
        f64::from_bits(u64::from_str_radix(h, 16).unwrap())
    };
    let x = (0..n).map(|q| get(&format!("L2_GX{n}_{q}"))).collect();
    let w = (0..n).map(|q| get(&format!("L2_GW{n}_{q}"))).collect();
    (x, w)
}
/// fdlibm's `pi_lo`.
pub const PI_LO: f64 = 1.2246467991473532e-16;
pub const PIO2: f64 = f64::from_bits(0x3FF921FB54442D18);
/// The seven interior points of the quarter grid (bits `b0..b6` of a cut).
pub const CUT_POINTS: [f64; 7] = [0.25, 0.75, 1.25, 1.5, 1.75, 2.25, 2.75];
const FRAME_STEPS: [(f64, f64); 5] = [(0.0, 0.5), (0.5, 1.0), (1.0, 2.0), (2.0, 2.5), (2.5, 3.0)];
const BEAT_ORDERS: [[usize; 3]; 3] = [[2, 0, 1], [1, 2, 0], [0, 1, 2]];

/// `atan2(y, x)` for `y >= +0`: fdlibm `e_atan2.c` on that half plane (SPEC_L2 section 1), with S0's `atan`.
pub fn atan2_k(y: f64, x: f64) -> f64 {
    let hx = (x.to_bits() >> 32) as u32 as i32;
    let lx = x.to_bits() as u32;
    let hy = (y.to_bits() >> 32) as u32 as i32;
    let ly = y.to_bits() as u32;
    let ix = hx & 0x7fffffff;
    let iy = hy & 0x7fffffff;
    let m = ((hy >> 31) & 1) | ((hx >> 30) & 2);
    if (iy as u32 | ly) == 0 {
        return match m {
            0 | 1 => y,
            2 => PI,
            _ => -PI,
        };
    }
    if (ix as u32 | lx) == 0 {
        return if hy < 0 { -PIO2 } else { PIO2 };
    }
    let k = (iy - ix) >> 20;
    let mut m = m;
    let z = if k > 60 {
        m &= 1;
        PIO2 + 0.5 * PI_LO
    } else if hx < 0 && k < -60 {
        0.0
    } else {
        atan_k((y / x).abs())
    };
    match m {
        0 => z,
        1 => -z,
        2 => PI - (z - PI_LO),
        _ => (z - PI_LO) - PI,
    }
}

/// `asin x` for `0 <= x <= 1`: `atan2(x, sqrt((1 - x) (1 + x)))`.
pub fn asin_k(x: f64) -> f64 {
    atan2_k(x, ((1.0 - x) * (1.0 + x)).sqrt())
}

/// L1's `sincos` with `S1` scaled by `1 + 1e-12` (plant LP17 only).
fn sincos_s1(x: f64) -> (f64, f64) {
    assert!(x.abs() < 64.0, "l1_sincos: |x| >= 64 or NaN");
    let c = |n: &str| loop1::constant(n);
    let s = [c("S1") * (1.0 + 1e-12), c("S2"), c("S3"), c("S4"), c("S5"), c("S6")];
    let cc = [c("C1"), c("C2"), c("C3"), c("C4"), c("C5"), c("C6")];
    let n = (x * c("INVPIO2")).round_ties_even();
    let r = x - n * c("PIO2_1");
    let w = n * c("PIO2_1T");
    let y0 = r - w;
    let y1 = (r - y0) - w;
    let z = y0 * y0;
    let v = z * y0;
    let q = s[1] + z * (s[2] + z * (s[3] + z * (s[4] + z * s[5])));
    let ks = y0 - ((z * (0.5 * y1 - v * q) - y1) - v * s[0]);
    let ww = z * z;
    let q = z * (cc[0] + z * (cc[1] + z * cc[2])) + (ww * ww) * (cc[3] + z * (cc[4] + z * cc[5]));
    let hz = 0.5 * z;
    let w1 = 1.0 - hz;
    let kcv = w1 + (((1.0 - w1) - hz) + (z * q - y0 * y1));
    match (n as i64) & 3 {
        0 => (ks, kcv),
        1 => (kcv, -ks),
        2 => (-ks, -kcv),
        _ => (-kcv, ks),
    }
}

/// One sub-step: axis, hop weight, frame label (the instrument's `Sub`).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sub {
    pub axis: usize,
    pub alpha: f64,
    pub frame: usize,
}

/// The eight settings of the point set (SPEC_L2 section 3; amendment 3 section 1 adds `rmin_k` and `fac_k`).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Rule {
    pub m_dir: usize,
    pub ng_dir: usize,
    pub panel: f64,
    pub ng_in: usize,
    pub m_w: usize,
    pub ng_w: usize,
    pub rmin_k: i32,
    pub fac_k: i32,
}

impl Rule {
    /// `l2_rule`'s six settings, with `rmin_k = 6`, `fac_k = 0`.
    pub fn six(m_dir: usize, ng_dir: usize, panel: f64, ng_in: usize, m_w: usize, ng_w: usize) -> Rule {
        Rule { m_dir, ng_dir, panel, ng_in, m_w, ng_w, rmin_k: 6, fac_k: 0 }
    }
    /// All eight settings (`l2_rule2`).
    #[allow(clippy::too_many_arguments)]
    pub fn eight(m_dir: usize, ng_dir: usize, panel: f64, ng_in: usize, m_w: usize, ng_w: usize, rmin_k: i32, fac_k: i32) -> Rule {
        Rule { m_dir, ng_dir, panel, ng_in, m_w, ng_w, rmin_k, fac_k }
    }
    /// The named level `k = 1 .. 6`.
    pub fn level(k: i32) -> Option<Rule> {
        let (m, ng, panel) = match k {
            1 => (6, 4, 1.0),
            2 => (9, 5, 0.5),
            3 => (12, 6, 0.25),
            4 => (15, 6, 0.25),
            5 => (18, 6, 0.25),
            6 => (21, 6, 0.25),
            _ => return None,
        };
        Some(Rule::six(m, ng, panel, ng, m, ng))
    }
}

/// The instrument's `dyadic(m)`: `0, 2^-m, .., 1/2, 1`.
pub fn dyadic(m: usize) -> Vec<f64> {
    let mut e = vec![0.0];
    for i in (0..=m).rev() {
        e.push(0.5f64.powi(i as i32));
    }
    e
}

#[derive(Clone)]
pub struct Beat2 {
    pub trig: Trig,
    pub plant: RefPlant,
    pub kind: i32,
    pub mask: i32,
    pub offset: i32,
    pub list: Vec<Sub>,
    pub runs: usize,
    pub wrapped: bool,
    /// frames `N`
    pub nfr: usize,
    pub j: f64,
    pub r_in: f64,
    pub scan_steps: usize,
    pub rule: Rule,
    pub uw: Vec<(f64, f64)>,
    pub rin: Vec<(f64, f64)>,
    pub ed_w: Vec<f64>,
    pub npan: usize,
    pub refusals: i32,
    /// the rule's `rmin`, `u0 = ln(rmin)`, the tag threshold `8.0 rmin` and `fac` (SPEC_L2_AMEND3 section 1)
    pub rmin: f64,
    pub u0: f64,
    pub tag_r: f64,
    pub fac: f64,
}

/// Everything one point gives (SPEC_L2 `l2_point`, plus the stencil scales of L2G2(b)).
#[derive(Clone, Copy, Debug)]
pub struct PointOut {
    pub v: [f64; 8],
    pub hz: f64,
    pub hp: f64,
    /// largest `|half_tr Sigma|` over the four `Z`-stencil evaluations
    pub s_a: f64,
    /// largest `|comp_j Sigma|` over the four `p_j`-stencil evaluations
    pub s_b: [f64; 3],
}

impl Beat2 {
    /// `l2_init`: P (`Cc00o0`) at level 1.
    pub fn new(trig: Trig) -> Beat2 {
        let mut b = Beat2 {
            trig,
            plant: RefPlant::None,
            kind: 0,
            mask: 0,
            offset: 0,
            list: Vec::new(),
            runs: 0,
            wrapped: false,
            nfr: 0,
            j: 0.0,
            r_in: 1.0,
            scan_steps: 529,
            rule: Rule::level(1).unwrap(),
            uw: Vec::new(),
            rin: Vec::new(),
            ed_w: Vec::new(),
            npan: 0,
            refusals: 0,
            rmin: RMIN,
            u0: 0.0,
            tag_r: 8.0 * RMIN,
            fac: 1.0,
        };
        assert_eq!(b.world(0, 0, 0), 1);
        assert_eq!(b.level(1), 1);
        b
    }
    pub fn with_plant(trig: Trig, plant: RefPlant) -> Beat2 {
        let mut b = Beat2::new(trig);
        b.plant = plant;
        let r = b.rule;
        b.rule(r);
        b
    }

    // ------------------------------------------------------------------ transcendentals

    fn sincos(&self, x: f64) -> (f64, f64) {
        match self.trig {
            Trig::Platform => (x.sin(), x.cos()),
            Trig::Kernel => {
                if self.plant == RefPlant::S1Shift {
                    sincos_s1(x)
                } else {
                    loop1::sincos(x)
                }
            }
        }
    }
    fn sin(&self, x: f64) -> f64 {
        self.sincos(x).0
    }
    fn exp_i(&self, t: f64) -> C {
        let (s, c) = self.sincos(t);
        C { re: c, im: s }
    }
    fn exp(&self, x: f64) -> f64 {
        match self.trig {
            Trig::Platform => x.exp(),
            Trig::Kernel => exp_k(x),
        }
    }
    fn asin(&self, x: f64) -> f64 {
        match self.trig {
            Trig::Platform => x.asin(),
            Trig::Kernel => {
                if self.plant == RefPlant::AsinBad {
                    atan2_k(x, (1.0 - x).sqrt())
                } else {
                    asin_k(x)
                }
            }
        }
    }
    fn atan2(&self, y: f64, x: f64) -> f64 {
        match self.trig {
            Trig::Platform => y.atan2(x),
            Trig::Kernel => atan2_k(y, x),
        }
    }
    /// The kernel's exported `l2_asin` / `l2_atan2` (kernel mode only).
    pub fn l2_asin(&self, x: f64) -> f64 {
        self.asin(x)
    }
    pub fn l2_atan2(&self, y: f64, x: f64) -> f64 {
        self.atan2(y, x)
    }

    // ------------------------------------------------------------------ the list

    /// `l2_world(kind, mask, offset)`: kind 0 = C, 1 = R (`beat_cut_list`), 2 = NU (`beat_frames_list([mask, 0, 0])`).
    pub fn world(&mut self, kind: i32, mask: i32, offset: i32) -> i32 {
        let ok_kind = (0..=2).contains(&kind);
        let ok_mask = (0..=0x7f).contains(&mask);
        if !ok_kind || !ok_mask {
            self.refusals += 1;
            return 0;
        }
        let m = 5 + (mask as u32).count_ones() as usize;
        if offset < 0 || offset as usize >= 3 * m || (kind == 2 && offset != 0) {
            self.refusals += 1;
            return 0;
        }
        let list = build_list(kind, mask as u8, offset as usize);
        let mut h = [0.0f64; 3];
        for s in &list {
            h[s.axis] += s.alpha;
        }
        if !((h[0] - h[1]).abs() < 1e-12 && (h[1] - h[2]).abs() < 1e-12) {
            self.refusals += 1;
            return 0;
        }
        let bl = frame_blocks(&list);
        let wrapped = bl.len() >= 2 && list[bl[0].0].frame == list[bl[bl.len() - 1].0].frame;
        self.kind = kind;
        self.mask = mask;
        self.offset = offset;
        self.runs = bl.len();
        self.wrapped = wrapped;
        self.nfr = bl.len() - wrapped as usize;
        self.j = h[0];
        self.list = list;
        self.r_in = 1.0;
        self.scan_steps = 529;
        1
    }

    // ------------------------------------------------------------------ the rule

    /// The Gauss–Legendre table: the instrument's bits (LP8 raises `wg[0]` of `n = 5` by one ulp).
    pub fn gl(&self, n: usize) -> (Vec<f64>, Vec<f64>) {
        // n = 4, 5, 6, 8: the instrument's function in both modes (L2 as built). n = 10, 12, 16 (amendment 3): platform
        // mode calls it, kernel mode reads the table its bits were written to.
        let (x, mut w) = if n <= 8 || self.trig == Trig::Platform { gauss_legendre(n) } else { table_gl(n) };
        if self.plant == RefPlant::WgUlp && n == 5 {
            w[0] = f64::from_bits(w[0].to_bits() + 1);
        }
        if self.plant == RefPlant::Wg10Ulp && n == 10 {
            w[0] = f64::from_bits(w[0].to_bits() + 1);
        }
        (x, w)
    }

    pub fn level(&mut self, k: i32) -> i32 {
        match Rule::level(k) {
            Some(r) => self.rule(r),
            None => {
                self.refusals += 1;
                0
            }
        }
    }

    /// `l2_rule2`: the eight settings (SPEC_L2_AMEND3 section 1). `l2_rule` is this with `rmin_k = 6`, `fac_k = 0`.
    pub fn rule2(&mut self, r: Rule) -> i32 {
        self.rule(r)
    }
    /// `l2_rule` / `l2_rule2`: the rule's settings (accepting SPEC_L2 section 5's bounds and amendment 3's).
    pub fn rule(&mut self, r: Rule) -> i32 {
        let panels = [1.0, 0.5, 0.25, 0.125];
        let ok = (1..=24).contains(&r.m_dir)
            && (1..=24).contains(&r.m_w)
            && NGS.contains(&r.ng_dir)
            && NGS.contains(&r.ng_in)
            && NGS.contains(&r.ng_w)
            && panels.contains(&r.panel)
            && (3..=6).contains(&r.rmin_k)
            && (0..=3).contains(&r.fac_k);
        if !ok {
            self.refusals += 1;
            return 0;
        }
        let l = 2 * (r.m_dir + 1) * r.ng_dir;
        let rmin = RMINS[(r.rmin_k - 3) as usize];
        // u0: the platform's bits of ln(1e-k) (kernel mode reads the same bits from the table)
        let u0 = if self.plant == RefPlant::InnerRmin6 { RMIN.ln() } else { rmin.ln() };
        let u1 = 0.0f64; // ln(R_IN) = ln(1.0)
        let npan = ((u1 - u0) / r.panel).ceil() as usize;
        if l > 512 || npan * r.ng_in > 1024 {
            self.refusals += 1;
            return 0;
        }
        // directions' one-dimensional rule
        let (xg, wg) = self.gl(r.ng_dir);
        let ed = dyadic(r.m_dir);
        let mut uw = Vec::with_capacity(l);
        for sg in [-1.0, 1.0] {
            for i in 0..ed.len() - 1 {
                let (a, b) = (ed[i], ed[i + 1]);
                for q in 0..r.ng_dir {
                    uw.push((sg * (0.5 * (xg[q] + 1.0) * (b - a) + a), 0.5 * (b - a) * wg[q]));
                }
            }
        }
        // inner radial rule in u = ln r
        let (xi, wi) = self.gl(r.ng_in);
        let mut rin = Vec::with_capacity(npan * r.ng_in);
        for ip in 0..npan {
            let a = u0 + (u1 - u0) * ip as f64 / npan as f64;
            let b = u0 + (u1 - u0) * (ip + 1) as f64 / npan as f64;
            for q in 0..r.ng_in {
                let u = 0.5 * (xi[q] + 1.0) * (b - a) + a;
                let rr = self.exp(u);
                if self.plant == RefPlant::InnerWeightAssoc {
                    rin.push((rr, (0.5 * (b - a)) * (wi[q] * ((rr * rr) * rr))));
                } else {
                    rin.push((rr, 0.5 * (b - a) * wi[q] * rr * rr * rr));
                }
            }
        }
        self.rule = r;
        self.uw = uw;
        self.rin = rin;
        self.ed_w = dyadic(r.m_w);
        self.npan = npan;
        self.rmin = rmin;
        self.u0 = u0;
        self.tag_r = 8.0 * rmin;
        self.fac = FACS[r.fac_k as usize];
        1
    }

    pub fn ndir(&self) -> usize {
        6 * self.uw.len() * self.uw.len()
    }
    pub fn nrad(&self) -> usize {
        self.rin.len() + (self.ed_w.len() - 1) * self.rule.ng_w
    }

    /// Direction `d`: `(n, w_o)` in the instrument's order of `dirs`.
    pub fn direction(&self, d: usize) -> ([f64; 3], f64) {
        let l = self.uw.len();
        let iv = d % l;
        let iu = (d / l) % l;
        let r = d / (l * l);
        let axis = r / 2;
        let sg = if r % 2 == 0 { -1.0 } else { 1.0 };
        let (u, wu) = self.uw[iu];
        let (v, wv) = self.uw[iv];
        let mut e = [0.0; 3];
        e[axis] = sg;
        e[(axis + 1) % 3] = u;
        e[(axis + 2) % 3] = v;
        let nn = (1.0 + u * u + v * v).sqrt();
        ([e[0] / nn, e[1] / nn, e[2] / nn], wu * wv / (nn * nn * nn))
    }

    // ------------------------------------------------------------------ the walk (lorentz3.rs)

    fn step(&self, s: &Sub, c: f64, order: u8) -> M2 {
        let a = s.alpha;
        let (sn, cs) = self.sincos(a * c);
        let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(s.axis).sc(C::new(0.0, -sn)));
        match order {
            0 => x,
            1 => M2::sigma(s.axis).mul(x).sc(C::new(0.0, -a)),
            _ => x.sc(C::new(-a * a, 0.0)),
        }
    }
    fn prod_with(&self, c: &[f64], ord: &[u8]) -> M2 {
        let mut r = M2::id();
        for (t, s) in self.list.iter().enumerate() {
            r = r.mul(self.step(s, c[t], ord[t]));
        }
        r
    }
    pub fn walk_matrix(&self, k: [f64; 3]) -> M2 {
        let mut r = M2::id();
        for s in &self.list {
            r = r.mul(self.step(s, k[s.axis], 0));
        }
        r
    }
    fn omega_of(&self, m: M2) -> f64 {
        let (v, s) = vs_of(m);
        self.atan2((v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt(), s)
    }
    fn band_l(&self, k: [f64; 3]) -> (M2, M2, C, C) {
        let (v, s) = vs_of(self.walk_matrix(k));
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
        let mut ns = M2::ZERO;
        for a in 0..3 {
            ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
        }
        let h = C::new(0.5, 0.0);
        let om = self.atan2(vn, s);
        (M2::id().add(ns).sc(h), M2::id().sub(ns).sc(h), self.exp_i(-om), self.exp_i(om))
    }
    fn sub_terms(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
        let list = &self.list;
        let n = list.len();
        let kq = add3(k, q);
        let mut pre = Vec::with_capacity(n + 1);
        pre.push(M2::id());
        for t in 0..n {
            pre.push(pre[t].mul(self.step(&list[t], kq[list[t].axis], 0)));
        }
        let mut suf = vec![M2::id(); n + 1];
        for t in (0..n).rev() {
            suf[t] = self.step(&list[t], k[list[t].axis], 0).mul(suf[t + 1]);
        }
        (0..n)
            .map(|s| {
                let a = list[s].axis;
                pre[s].mul(self.step(&list[s], k[a] + 0.5 * q[a], 1)).mul(suf[s + 1])
            })
            .collect()
    }
    fn w_chain(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
        let list = &self.list;
        let n = list.len();
        let kq = add3(k, q);
        let mut pre = Vec::with_capacity(n + 1);
        pre.push(M2::id());
        for t in 0..n {
            pre.push(pre[t].mul(self.step(&list[t], kq[list[t].axis], 0)));
        }
        let mut suf = vec![M2::id(); n + 1];
        for t in (0..n).rev() {
            suf[t] = self.step(&list[t], k[list[t].axis], 0).mul(suf[t + 1]);
        }
        (0..=n).map(|t| pre[t].mul(suf[t])).collect()
    }
    fn c_part(&self, w: f64, sh: f64, zn: f64, lam: C, d: i64) -> C {
        let df = d as f64;
        let ed = self.exp_i(-w * df);
        let first = if d >= 1 { ed * lam.inv() } else { C::ZERO };
        let an = self.exp_i(self.nfr as f64 * w).scale(zn);
        (first + ed * (an - lam).inv()).scale(0.25 / sh)
    }
    fn c_hole(&self, w: f64, sh: f64, zn: f64, lam: C, d: i64) -> C {
        let df = d as f64;
        let ed = self.exp_i(w * df);
        let bn = self.exp_i(-(self.nfr as f64) * w).scale(zn);
        let inner = if d <= 0 { (lam - bn).inv() } else { bn * (lam * (lam - bn)).inv() };
        -(ed * inner).scale(0.25 / sh)
    }
    /// `loop_impl_w`, `Closing::Inside`, plants off, links at the left edge of each run.
    fn loop_w(&self, zb: f64, p: [f64; 3], w: f64, l: [f64; 3]) -> M2 {
        let bl = frame_blocks(&self.list);
        let ng = bl.len();
        let wrapped = self.wrapped;
        let k = sub3(p, l);
        let (pu, pl, lu, ll) = self.band_l(k);
        let sh = self.sin(w / 2.0);
        let mut mdel = Vec::new();
        for d in -(ng as i64 - 1)..=(ng as i64 - 1) {
            let cu = self.c_part(w, sh, zb, lu, d);
            let cl = self.c_hole(w, sh, zb, ll, d);
            mdel.push(pu.sc(cu).add(pl.sc(cl)));
        }
        let tout = self.sub_terms(l, k);
        let tin = self.sub_terms(neg3(l), p);
        let wout = self.w_chain(l, k);
        let win = self.w_chain(neg3(l), p);
        let mi = C::new(0.0, -1.0);
        let mut phi_out = Vec::new();
        let mut phi_in = Vec::new();
        let mut sp_out = Vec::new();
        let mut sp_in = Vec::new();
        for (b, &(s, e)) in bl.iter().enumerate() {
            if wrapped && b == 0 {
                phi_out.push(M2::ZERO);
                phi_in.push(M2::ZERO);
            } else {
                phi_out.push(wout[s].sc(mi));
                phi_in.push(win[s].sc(mi));
            }
            let mut so = [M2::ZERO; 3];
            let mut si = [M2::ZERO; 3];
            for u in s..e {
                let a = self.list[u].axis;
                so[a] = so[a].sub(tout[u]);
                si[a] = si[a].sub(tin[u]);
            }
            sp_out.push(so);
            sp_in.push(si);
        }
        let mut tot = M2::ZERO;
        let mut first = true;
        for bo in 0..ng {
            for bi in 0..ng {
                let d = bi as i64 - bo as i64;
                let m = mdel[(d + ng as i64 - 1) as usize];
                tot = tot.sub(phi_out[bo].mul(m).mul(phi_in[bi]));
                for a in 0..3 {
                    let t = if first && self.plant == RefPlant::TripleRight {
                        first = false;
                        sp_out[bo][a].mul(m.mul(sp_in[bi][a]))
                    } else {
                        sp_out[bo][a].mul(m).mul(sp_in[bi][a])
                    };
                    tot = tot.add(t);
                }
            }
        }
        tot
    }
    fn contact_w(&self, p: [f64; 3], w: f64, l: [f64; 3]) -> M2 {
        let list = &self.list;
        let d0 = 0.25 / self.sin(w / 2.0);
        let bl = frame_blocks(list);
        let mut a2 = 0.0f64;
        for s in list {
            a2 += s.alpha * s.alpha;
        }
        let mut tot = self.walk_matrix(p).sc(C::new(0.5 * self.nfr as f64 - 0.5 * a2, 0.0));
        let n = list.len();
        let pl = add3(p, l);
        for &(b0, b1) in &bl {
            for s in b0..b1 {
                for sp in s + 1..b1 {
                    if list[s].axis != list[sp].axis {
                        continue;
                    }
                    let a = list[s].axis;
                    let mut c = vec![0.0; n];
                    let mut ord = vec![0u8; n];
                    for t in 0..n {
                        c[t] = if t < s || t > sp { p[list[t].axis] } else { pl[list[t].axis] };
                    }
                    c[s] = p[a] + 0.5 * l[a];
                    c[sp] = p[a] + 0.5 * l[a];
                    ord[s] = 1;
                    ord[sp] = 1;
                    tot = tot.add(self.prod_with(&c, &ord));
                }
            }
        }
        tot.sc(C::new(d0, 0.0))
    }
    /// `photon_w_band`.
    pub fn photon(&self, l: [f64; 3]) -> f64 {
        let m = self.walk_matrix([0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]);
        let (_, s) = vs_of(m);
        2.0 * self.asin((1.0 - s * s).max(0.0).sqrt().min(1.0)) / self.nfr as f64
    }
    /// `sigma_total_band`.
    pub fn sig(&self, zb: f64, p: [f64; 3], l: [f64; 3]) -> M2 {
        let w = self.photon(l);
        let lp = self.loop_w(zb, p, w, l);
        lp.add(self.contact_w(p, w, l))
    }
    /// `l2_sigma`: the instrument's `pt` order, `(Re, Im)` of `comp(Sigma, i)`, `i = 0 .. 3`.
    pub fn sigma(&self, z: f64, p: [f64; 3], l: [f64; 3]) -> [f64; 8] {
        let m = self.sig(z, p, l);
        let mut o = [0.0; 8];
        for i in 0..4 {
            let c = comp(m, i);
            o[2 * i] = c.re;
            o[2 * i + 1] = c.im;
        }
        o
    }

    // ------------------------------------------------------------------ route R (lorentz3c_formula.rs)

    /// `steps(ctx, l, fac)` with the rule's `fac` (SPEC_L2_AMEND3 section 1: the product after the clamp).
    pub fn steps(&self, l: [f64; 3]) -> (f64, f64) {
        let fac = self.fac;
        let nn = self.nfr as f64;
        let wb = nn * self.photon(l);
        let m = self.walk_matrix([-l[0], -l[1], -l[2]]);
        let (v, _) = vs_of(m);
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let t = wb + self.omega_of(m);
        let rho = t.min(2.0 * PI - t).max(0.0);
        if self.plant == RefPlant::FacBeforeClamp {
            return ((0.01 * rho * fac).clamp(1e-13, 0.02), (0.01 * vn.min(rho) * fac).clamp(1e-12, 0.02));
        }
        let hz = (0.01 * rho).clamp(1e-13, 0.02) * fac;
        let hp = (0.01 * vn.min(rho)).clamp(1e-12, 0.02) * fac;
        (hz, hp)
    }
    /// `derivative(ctx, l, fac)` and `g_all`, plus the stencil scales.
    pub fn point(&self, l: [f64; 3]) -> PointOut {
        let (hz, hp) = self.steps(l);
        let bdiv = self.j;
        let fz = |z: f64| half_tr(self.sig(z, [0.0; 3], l));
        let (f1, f2, f3, f4) = (fz(1.0 + 2.0 * hz), fz(1.0 + hz), fz(1.0 - hz), fz(1.0 - 2.0 * hz));
        let s_a = [f1, f2, f3, f4].iter().map(|c| cabs(*c)).fold(0.0, f64::max);
        let dz = st5(f1, f2, f3, f4, hz);
        let mut b = [0.0; 3];
        let mut s_b = [0.0; 3];
        for j in 0..3 {
            let fc = |p: f64| {
                let mut pv = [0.0; 3];
                pv[j] = p;
                comp(self.sig(1.0, pv, l), j + 1)
            };
            let (g1, g2, g3, g4) = (fc(2.0 * hp), fc(hp), fc(-hp), fc(-2.0 * hp));
            s_b[j] = [g1, g2, g3, g4].iter().map(|c| cabs(*c)).fold(0.0, f64::max);
            let dc = st5(g1, g2, g3, g4, hp);
            b[j] = -dc.im / bdiv;
        }
        let a = dz.re;
        let g = [a + b[0], a + b[1], a + b[2]];
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let r5 = r2 * r2 * r2.sqrt();
        let q = |j: usize| 0.25 * (r2 - 3.0 * l[j] * l[j]) / r5;
        PointOut { v: [g[0], g[1], g[2], 1.0, q(0), q(1), q(2), 0.0], hz, hp, s_a, s_b }
    }
    fn sval(&self, l: [f64; 3]) -> f64 {
        vs_of(self.walk_matrix([0.5 * l[0], 0.5 * l[1], 0.5 * l[2]])).1
    }
    /// `fold_radius(ctx, n)` (NaN where the scan finds no zero).
    pub fn fold(&self, n: [f64; 3]) -> f64 {
        let sv = |r: f64| self.sval([r * n[0], r * n[1], r * n[2]]);
        let (mut lo, mut hi) = (self.r_in, self.r_in);
        let mut found = false;
        for _ in 0..self.scan_steps {
            hi = lo + 0.01;
            if sv(hi) <= 0.0 {
                found = true;
                break;
            }
            lo = hi;
        }
        if !found {
            return f64::NAN;
        }
        for _ in 0..80 {
            let m = 0.5 * (lo + hi);
            if sv(m) > 0.0 {
                lo = m
            } else {
                hi = m
            }
            if hi - lo < 1e-14 {
                break;
            }
        }
        0.5 * (lo + hi)
    }
    pub fn fold_dir(&self, d: usize) -> f64 {
        self.fold(self.direction(d).0)
    }
    /// The points of direction `d` in order: `(l, w, tag)`; `None` where the fold search finds no zero.
    pub fn dir_points(&self, d: usize) -> Option<Vec<([f64; 3], f64, u8)>> {
        let (n, wo) = self.direction(d);
        let mut out = Vec::with_capacity(self.nrad());
        for &(r, wr) in &self.rin {
            out.push(([r * n[0], r * n[1], r * n[2]], wo * wr, if r < self.tag_r { 1 } else { 0 }));
        }
        let rf = self.fold(n);
        if !rf.is_finite() {
            return None;
        }
        let (xg, wg) = self.gl(self.rule.ng_w);
        let len = rf - self.r_in;
        let ed = &self.ed_w;
        for i in 0..ed.len() - 1 {
            let (a, b) = (ed[i] * len, ed[i + 1] * len);
            for q in 0..self.rule.ng_w {
                let x = 0.5 * (xg[q] + 1.0) * (b - a) + a;
                let r = rf - x;
                out.push(([r * n[0], r * n[1], r * n[2]], wo * 0.5 * (b - a) * wg[q] * r * r, 2));
            }
        }
        Some(out)
    }
    /// `l2_dir(d)`: `tot[8], inn[8], shell[8]` and the points summed (-1 refused, -2 no fold).
    pub fn dir(&mut self, d: i64) -> ([f64; 24], i64) {
        if d < 0 || d as usize >= self.ndir() {
            self.refusals += 1;
            return ([0.0; 24], -1);
        }
        let pts = match self.dir_points(d as usize) {
            Some(p) => p,
            None => return ([0.0; 24], -2),
        };
        let mut part = [0.0f64; 24];
        for (l, w, tag) in &pts {
            let v = self.point(*l).v;
            for k in 0..8 {
                part[k] += w * v[k];
                if *tag == 1 {
                    part[8 + k] += w * v[k];
                }
                if *tag == 2 {
                    part[16 + k] += w * v[k];
                }
            }
        }
        (part, pts.len() as i64)
    }
    /// Direction `d`'s `u`, `v` (the `uw` nodes) and `nn = sqrt((1 + u u) + v v)`.
    pub fn direction_uv(&self, d: usize) -> (f64, f64, f64) {
        let l = self.uw.len();
        let u = self.uw[(d / l) % l].0;
        let v = self.uw[d % l].0;
        (u, v, (1.0 + u * u + v * v).sqrt())
    }
    /// The eight calibration integrands at one point (SPEC_L2_AMEND3 section 3's table, in its operation order).
    #[allow(clippy::too_many_arguments)]
    pub fn cal_point(&self, l: [f64; 3], x: f64, t: f64, rf: f64, u: f64, v: f64, nn: f64) -> [f64; 8] {
        let jac = ((nn * nn) * nn) / ((((rf * rf) * rf) * t) * t);
        let au = u.abs();
        let av = v.abs();
        let pj = PI / 3.0;
        let y = (x + au) + av;
        let z = (1.0 + au) + av;
        let c0 = if self.plant == RefPlant::CalC1First { (1.0 / (y * y)) * jac } else { (1.0 / (y * y) - 1.0 / (z * z)) * jac };
        let s2 = u * u + v * v;
        let nine = if self.plant == RefPlant::CalDq3 { 3.0 } else { 9.0 };
        let e = (9.0 * (x * x) + s2).sqrt();
        let lam = e + 2.0 * x;
        let rho = (x * x + s2).sqrt();
        let dq = 1.0 / (lam * rho) - (x * (((nine * x) / e + 2.0) * rho + lam * (x / rho))) / ((lam * rho) * (lam * rho));
        let kd = ((3.0 * (t * t)) * x) / (lam * rho) - ((t * t) * t) * dq;
        let c1 = kd * jac;
        let c2 = (1.0 / (x * x + s2) - 1.0 / (1.0 + s2)) * jac;
        let c3 = c0 + 1e-3 * (1.0 / ((y * y) * y.sqrt()) - 1.0 / ((z * z) * z.sqrt())) * jac;
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let d2 = (l[0] - pj) * (l[0] - pj) + l[1] * l[1] + l[2] * l[2];
        [c0, c1, c2, c3, 1.0, 1.0 / (r2 + 0.01), 1.0 / d2, 0.0]
    }
    /// `l2_cal_dir(d)`: the eight test integrands summed over direction `d`'s points in `l2_dir`'s order and weights
    /// (SPEC_L2_AMEND3 section 3). Returns CAL and the points summed (-1 refused, -2 no fold).
    pub fn cal_dir(&mut self, d: i64) -> ([f64; 8], i64) {
        if d < 0 || d as usize >= self.ndir() {
            self.refusals += 1;
            return ([0.0; 8], -1);
        }
        let d = d as usize;
        let (n, wo) = self.direction(d);
        let (u, v, nn) = self.direction_uv(d);
        let rf = self.fold(n);
        if !rf.is_finite() {
            return ([0.0; 8], -2);
        }
        let mut cal = [0.0f64; 8];
        let mut count = 0i64;
        let add = |cal: &mut [f64; 8], w: f64, val: [f64; 8]| {
            for k in 0..8 {
                cal[k] += w * val[k];
            }
        };
        for &(r, wr) in &self.rin {
            let w = wo * wr;
            let l = [r * n[0], r * n[1], r * n[2]];
            let t = r / rf;
            let x = 1.0 - t;
            add(&mut cal, w, self.cal_point(l, x, t, rf, u, v, nn));
            count += 1;
        }
        let (xg, wg) = self.gl(self.rule.ng_w);
        let len = rf - self.r_in;
        let ed = &self.ed_w;
        for i in 0..ed.len() - 1 {
            let (a, b) = (ed[i] * len, ed[i + 1] * len);
            for q in 0..self.rule.ng_w {
                let xa = 0.5 * (xg[q] + 1.0) * (b - a) + a;
                let r = rf - xa;
                let w = wo * 0.5 * (b - a) * wg[q] * r * r;
                let l = [r * n[0], r * n[1], r * n[2]];
                let t = r / rf;
                let x = xa / rf;
                add(&mut cal, w, self.cal_point(l, x, t, rf, u, v, nn));
                count += 1;
            }
        }
        (cal, count)
    }
    /// `l2_vol_dir(d)`: channel 3 with no integrand (`vol = vol + w 1.0`).
    pub fn vol_dir(&mut self, d: i64) -> f64 {
        if d < 0 || d as usize >= self.ndir() {
            self.refusals += 1;
            return -1.0;
        }
        match self.dir_points(d as usize) {
            Some(p) => {
                let mut v = 0.0f64;
                for (_, w, _) in &p {
                    v += w * 1.0;
                }
                v
            }
            None => -1.0,
        }
    }
}

// ---------------------------------------------------------------------- free helpers (the instrument's)

fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}
fn cabs(c: C) -> f64 {
    (c.re * c.re + c.im * c.im).sqrt()
}
/// `(v, s)` with `m = s - i v.sigma`.
pub fn vs_of(m: M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0] + m.m[1][1]).re;
    let v0 = -0.5 * (m.m[0][1] + m.m[1][0]).im;
    let v1 = 0.5 * (m.m[1][0] - m.m[0][1]).re;
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}
pub fn half_tr(m: M2) -> C {
    m.tr() * C::new(0.5, 0.0)
}
pub fn comp(m: M2, i: usize) -> C {
    let b = if i == 0 { M2::id() } else { M2::sigma(i - 1) };
    half_tr(b.mul(m))
}
fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    (fm2 - fp2 + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 * h))
}
/// Maximal runs of equal frame labels.
pub fn frame_blocks(list: &[Sub]) -> Vec<(usize, usize)> {
    let mut v = Vec::new();
    let mut s = 0;
    for t in 1..=list.len() {
        if t == list.len() || list[t].frame != list[s].frame {
            v.push((s, t));
            s = t;
        }
    }
    v
}
fn frame_pieces(mask: u8, order: [usize; 3], label: usize, out: &mut Vec<Sub>) {
    let axes = [order[0], order[1], order[2], order[1], order[0]];
    let pts: Vec<f64> = (0..7).filter(|i| mask >> i & 1 == 1).map(|i| CUT_POINTS[i]).collect();
    for (i, &(a, b)) in FRAME_STEPS.iter().enumerate() {
        let mut edges = vec![a];
        edges.extend(pts.iter().cloned().filter(|&p| p > a && p < b));
        edges.push(b);
        for w in edges.windows(2) {
            out.push(Sub { axis: axes[i], alpha: w[1] - w[0], frame: label });
        }
    }
}
/// `beat_cut_list(Cut(mask), o, kind)` (kind 0 C, 1 R) and `beat_frames_list([Cut(mask), Cut(0), Cut(0)])` (kind 2).
pub fn build_list(kind: i32, mask: u8, o: usize) -> Vec<Sub> {
    let mut base = Vec::new();
    for (b, order) in BEAT_ORDERS.iter().enumerate() {
        let c = if kind == 2 && b > 0 { 0 } else { mask };
        frame_pieces(c, *order, b, &mut base);
    }
    if kind == 2 {
        return base;
    }
    let n = base.len();
    let m = 5 + mask.count_ones() as usize;
    let rot = o % n;
    let mut list: Vec<Sub> = base[rot..].iter().chain(base[..rot].iter()).cloned().collect();
    if kind == 0 {
        for (i, s) in list.iter_mut().enumerate() {
            s.frame = i / m;
        }
    }
    list
}

/// The scripts shared by the pin writer and the referee gate (SPEC_L2 section 8).
pub mod scripts {
    use super::Beat2;
    use std::f64::consts::PI;

/// The pinned worlds of SPEC_L2 section 8: (name, kind, mask, offset).
pub const W: [(&str, i32, i32, i32); 22] = [
    ("Cc00o0", 0, 0x00, 0),
    ("Cc08o0", 0, 0x08, 0),
    ("Cc14o0", 0, 0x14, 0),
    ("Cc55o0", 0, 0x55, 0),
    ("Cc01o0", 0, 0x01, 0),
    ("Cc40o0", 0, 0x40, 0),
    ("Cc2ao0", 0, 0x2a, 0),
    ("Cc7fo0", 0, 0x7f, 0),
    ("Cc00o1", 0, 0x00, 1),
    ("Cc00o4", 0, 0x00, 4),
    ("Cc08o3", 0, 0x08, 3),
    ("Cc55o8", 0, 0x55, 8),
    ("Cc7fo11", 0, 0x7f, 11),
    ("Rc00o1", 1, 0x00, 1),
    ("Rc00o4", 1, 0x00, 4),
    ("Rc08o5", 1, 0x08, 5),
    ("Rc14o2", 1, 0x14, 2),
    ("Rc55o7", 1, 0x55, 7),
    ("Rc7fo13", 1, 0x7f, 13),
    ("NUc01", 2, 0x01, 0),
    ("NUc40", 2, 0x40, 0),
    ("NUc7f", 2, 0x7f, 0),
];
/// The legacy names and their census worlds.
pub const NAMED: [(&str, &str); 4] = [("P", "Cc00o0"), ("d6", "Cc08o0"), ("d7", "Cc14o0"), ("d9", "Cc55o0")];

/// L1's generator (SPEC_L1 section 8).
pub struct G(u64);
impl G {
    pub fn new(seed: u64) -> G {
        G(seed)
    }
    pub fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}
pub const SEED: u64 = 0x4C32_2026;
pub const SEED_B: u64 = 0x4C32_2027;

/// The sigma script's 64 points of one world: `l`, then `z` by `floor(5 g)`, then `p = 0` where `g < 0.5`, else
/// `p_j = (g - 0.5) 0.04` with `j = floor(3 g)` (draw order recorded in SPEC_L2_RULINGS_DRAFT.md, R1).
pub fn sigma_points() -> Vec<(f64, [f64; 3], [f64; 3])> {
    let zs = [1.0, 1.0 + 1e-3, 1.0 - 1e-3, 1.0 + 2e-3, 1.0 - 2e-3];
    let mut g = G::new(SEED);
    let mut v = Vec::new();
    for _ in 0..64 {
        let l = [(g.g() - 0.5) * 2.4, (g.g() - 0.5) * 2.4, (g.g() - 0.5) * 2.4];
        let z = zs[((5.0 * g.g()).floor() as usize).min(4)];
        let mut p = [0.0; 3];
        if g.g() >= 0.5 {
            let val = (g.g() - 0.5) * 0.04;
            let j = ((3.0 * g.g()).floor() as usize).min(2);
            p[j] = val;
        }
        v.push((z, p, l));
    }
    v
}

/// The point script's points of one world (the referee given at level 1): 64 drawn inside F, then the specials.
pub fn point_points(b: &Beat2, seed: u64, count: usize) -> Vec<[f64; 3]> {
    let mut g = G::new(seed);
    let nd = b.ndir();
    let mut v = Vec::new();
    for _ in 0..count {
        let d = ((g.g() * nd as f64).floor() as usize).min(nd - 1);
        let gr = g.g();
        let (n, _) = b.direction(d);
        let r = gr * b.fold(n);
        v.push([r * n[0], r * n[1], r * n[2]]);
    }
    v
}
pub fn special_points() -> Vec<[f64; 3]> {
    let mut v = vec![[1e-6, 0.0, 0.0], [1e-6, 1e-6, 1e-6]];
    for a in 0..3 {
        let mut l = [0.0; 3];
        l[a] = PI / 3.0 - 1e-7;
        v.push(l);
    }
    v.push([0.0, 0.5, 0.0]);
    v.push([0.3, 0.0, 0.2]);
    v
}

}
