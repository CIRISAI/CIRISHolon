//! TRIPLET1: the colour-triplet Higgs sector of the SO(10) (`conformance/unify/TRIPLET1_STAKE.md`).
//!
//! Three arms. **A**: the coloured-Higgs mass `M_HC` fixed by gauge-coupling unification with the
//! triplet threshold, on the engine's two-loop running and a survivor's own superpartner masses.
//! **B**: the Dimopoulos-Wilczek mass matrix, its effective mass `(lambda <45>)^2 / M'`, and the same
//! gauge condition applied to it. **C**: which components of the 10 the conserved charges let the
//! 16 bilinear read ([`read`]).
//!
//! Method. Below the superpartner scale `m_S` the engine's own running ([`crate::running`]); at `m_S`
//! the step to the MSSM, plus the one-loop offsets of the survivor's species ([`species_offsets`]);
//! above, the MSSM with pairs of heavy chiral multiplets switched on at their masses, their one-loop
//! `Db_i` and two-loop `Db_ij` added to the coefficients. A pair above the crossing enters by its
//! one-loop continuation, `+Db_i ln(M/M_G)/(2 pi)` in `1/alpha_i`. Zero dependencies.

use crate::running::{self, Config, State};
use crate::spectrum::{self, Record, Spectrum};
use crate::units::*;
use crate::{finite, proton, Refuse, R};
use std::f64::consts::PI;
use std::sync::OnceLock;

/// Super-Kamiokande's lower limit on `p -> nu-bar K+`, years (arXiv:1408.1195, 90 % CL).
pub const SK_K_NU: f64 = 5.9e33;
/// Hyper-Kamiokande Design Report Table I (arXiv:1805.04163, 1.9 Mton yr): `p -> nu-bar K+`, 90 % CL.
pub const HK_K_NU_90: f64 = 3.2e34;
/// The same, 3 sigma discovery.
pub const HK_K_NU_3SIGMA: f64 = 2.0e34;
/// Hyper-Kamiokande `p -> e+ pi0`, 90 % CL.
pub const HK_E_PI0_90: f64 = 7.8e34;

/// Upper end of the search, GeV: `ln(1e19)`, as in `running.rs`.
const T_MAX: f64 = 43.749_115_281_5;

// =============================== heavy pairs: the coefficients they add ===============================

/// What a heavy chiral pair adds: one-loop `Db_i` and two-loop `Db_ij` (row `i` the coupling, column `j`).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Delta {
    pub b: [f64; 3],
    pub bij: [[f64; 3]; 3],
}

/// One colour-triplet pair `(3,1,-1/3) + (3bar,1,+1/3)`.
pub const TRIPLET_PAIR: Delta = Delta {
    b: [2.0 / 5.0, 0.0, 1.0],
    bij: [[8.0 / 75.0, 0.0, 32.0 / 15.0], [0.0, 0.0, 0.0], [4.0 / 15.0, 0.0, 34.0 / 3.0]],
};
/// One weak-doublet pair `(1,2,+1/2) + (1,2,-1/2)`.
pub const DOUBLET_PAIR: Delta = Delta {
    b: [3.0 / 5.0, 1.0, 0.0],
    bij: [[9.0 / 25.0, 9.0 / 5.0, 0.0], [3.0 / 5.0, 7.0, 0.0], [0.0, 0.0, 0.0]],
};

/// The weight of a set of `Db` in `K = 3/alpha_2 - 2/alpha_3 - 1/alpha_1`: `3 Db_2 - 2 Db_3 - Db_1`.
pub fn k_weight(b: [f64; 3]) -> f64 {
    3.0 * b[1] - 2.0 * b[2] - b[0]
}

/// A chiral multiplet's group-theory numbers: `s[i]` the index `S_i(R)` (with the dimensions of the other
/// factors, and the number of copies, folded in) and `c[j]` the Casimir `C_j(R)`; hypercharge in the
/// GUT normalisation `3/5 Y^2`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Chiral {
    pub s: [f64; 3],
    pub c: [f64; 3],
}

impl Chiral {
    /// A Standard Model multiplet `(colour, weak, 6Y)`, `colour` 1 or 3, `weak` 1 or 2, `count` copies.
    pub fn sm(colour: i64, weak: i64, y6: i64, count: f64) -> Chiral {
        let y = y6 as f64 / 6.0;
        let (col, wk) = (colour as f64, weak as f64);
        let c1 = 0.6 * y * y;
        let c2 = if weak == 2 { 0.75 } else { 0.0 };
        let c3 = if colour == 3 { 4.0 / 3.0 } else { 0.0 };
        let s1 = c1 * col * wk;
        let s2 = if weak == 2 { 0.5 * col } else { 0.0 };
        let s3 = if colour == 3 { 0.5 * wk } else { 0.0 };
        Chiral { s: [count * s1, count * s2, count * s3], c: [c1, c2, c3] }
    }
}

/// Two-loop `b_ij` from the content and the gauge Casimirs `C(G) = (0, 2, 3)`: the supersymmetric rule
/// `b_ij = -6 C(G_i)^2 delta_ij + 2 C(G_i) S_i delta_ij + 4 sum_R S_i(R) C_j(R)` (Martin-Vaughn).
pub fn b_ij_from(content: &[Chiral], cg: [f64; 3]) -> [[f64; 3]; 3] {
    let mut out = [[0.0; 3]; 3];
    for i in 0..3 {
        let s_tot: f64 = content.iter().map(|r| r.s[i]).sum();
        for j in 0..3 {
            let mut v: f64 = content.iter().map(|r| 4.0 * r.s[i] * r.c[j]).sum();
            if i == j { v += -6.0 * cg[i] * cg[i] + 2.0 * cg[i] * s_tot; }
            out[i][j] = v;
        }
    }
    out
}

/// The matter and Higgs chiral content of the MSSM: three generations and two Higgs doublets.
pub fn mssm_chiral_content() -> Vec<Chiral> {
    vec![
        Chiral::sm(3, 2, 1, 3.0),
        Chiral::sm(3, 1, -4, 3.0),
        Chiral::sm(3, 1, 2, 3.0),
        Chiral::sm(1, 2, -3, 3.0),
        Chiral::sm(1, 1, 6, 3.0),
        Chiral::sm(1, 2, 3, 1.0),
        Chiral::sm(1, 2, -3, 1.0),
    ]
}

// =============================== the species of the MSSM minus the SM ===============================

/// One kind of superpartner (or the heavy Higgs doublet): its `Db` and how many families carry it.
#[derive(Debug, Clone, Copy)]
pub struct Species {
    pub name: &'static str,
    pub db: [f64; 3],
    /// 1 for gauginos, higgsino and the heavy doublet; 3 for the five sfermion types (one mass per family).
    pub count: usize,
}

pub fn species() -> Vec<Species> {
    let s = |name, db, count| Species { name, db, count };
    vec![
        s("gluino", [0.0, 0.0, 2.0], 1),
        s("wino", [0.0, 4.0 / 3.0, 0.0], 1),
        s("higgsino", [2.0 / 5.0, 2.0 / 3.0, 0.0], 1),
        s("heavy Higgs", [1.0 / 10.0, 1.0 / 6.0, 0.0], 1),
        s("Q", [1.0 / 30.0, 1.0 / 2.0, 1.0 / 3.0], 3),
        s("u", [4.0 / 15.0, 0.0, 1.0 / 6.0], 3),
        s("d", [1.0 / 15.0, 0.0, 1.0 / 6.0], 3),
        s("L", [1.0 / 10.0, 1.0 / 6.0, 0.0], 3),
        s("e", [1.0 / 5.0, 0.0, 0.0], 3),
    ]
}

/// `delta_i = (1/2 pi) sum_s Db_{i,s} ln(m_s / m_S)`, the one-loop offset to `1/alpha_i(m_S)` of the
/// species at their own masses. `mass_of(name, family)` gives the mass, GeV.
pub fn offsets_with(m_s: f64, mass_of: &dyn Fn(&str, usize) -> f64) -> [f64; 3] {
    let mut d = [0.0; 3];
    for sp in species() {
        for f in 0..sp.count {
            let l = (mass_of(sp.name, f) / m_s).ln();
            for i in 0..3 { d[i] += sp.db[i] * l / (2.0 * PI); }
        }
    }
    d
}

/// `L_w = sum_s w_s ln(m_s / m_S)`, `w_s = 3 Db_2 - 2 Db_3 - Db_1`: `2 pi` times the offset in `K`.
pub fn l_w_with(m_s: f64, mass_of: &dyn Fn(&str, usize) -> f64) -> f64 {
    let mut l = 0.0;
    for sp in species() {
        for f in 0..sp.count { l += k_weight(sp.db) * (mass_of(sp.name, f) / m_s).ln(); }
    }
    l
}

/// The masses of a spectrum: gluino, `|M_2|`, `|mu|`, `m_A`, and the sfermion soft masses at `Q`
/// (families 1 and 2 degenerate, family 3 separate).
fn spectrum_mass(sp: &Spectrum) -> impl Fn(&str, usize) -> f64 + '_ {
    move |name: &str, f: usize| {
        let st = &sp.state;
        let sq = |a: f64, b: f64| if f < 2 { a.max(1.0).sqrt() } else { b.max(1.0).sqrt() };
        match name {
            "gluino" => sp.gluino,
            "wino" => st.m[1].abs(),
            "higgsino" => sp.mu.abs(),
            "heavy Higgs" => sp.m_a,
            "Q" => sq(st.mq1, st.mq3),
            "u" => sq(st.mu1, st.mu3),
            "d" => sq(st.md1, st.md3),
            "L" => sq(st.ml1, st.ml3),
            _ => sq(st.me1, st.me3),
        }
    }
}

/// The offsets of a survivor's spectrum relative to the single scale `m_s`.
pub fn species_offsets(sp: &Spectrum, m_s: f64) -> [f64; 3] { offsets_with(m_s, &spectrum_mass(sp)) }
pub fn l_w(sp: &Spectrum, m_s: f64) -> f64 { l_w_with(m_s, &spectrum_mass(sp)) }

// =============================== the running with heavy pairs ===============================

/// A heavy chiral pair at `mass` GeV.
#[derive(Debug, Clone, Copy)]
pub struct Threshold {
    pub mass: f64,
    pub delta: Delta,
}

/// A selectable fault for the plants.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Fault {
    None,
    /// The sign of the triplet pair's `Db_i` flipped.
    FlipTripletSign,
}

/// A run: the engine's configuration, the species offsets at `m_S`, a fault.
#[derive(Debug, Clone)]
pub struct Setup {
    pub cfg: Config,
    pub offsets: [f64; 3],
    pub fault: Fault,
}
impl Setup {
    pub fn new(cfg: Config) -> Setup { Setup { cfg, offsets: [0.0; 3], fault: Fault::None } }
    fn triplet(&self) -> Delta {
        let mut d = TRIPLET_PAIR;
        if self.fault == Fault::FlipTripletSign { for i in 0..3 { d.b[i] = -d.b[i]; } }
        d
    }
}

/// The crossing `1/alpha_1 = 1/alpha_2` and the third coupling there: `D = 1/alpha_3 - 1/alpha_G`.
#[derive(Debug, Clone, Copy)]
pub struct Unif {
    pub m_g: f64,
    pub inv_g: f64,
    pub d: f64,
}

struct Extra {
    b: [f64; 3],
    bij: [[f64; 3]; 3],
}

fn gsq(inv: f64) -> f64 { 4.0 * PI / inv }

/// The right-hand side of `running.rs` (supersymmetric content) with `extra` added to `b` and `b_ij`.
fn deriv(s: &State, cfg: &Config, ex: &Extra) -> ([f64; 3], [f64; 3]) {
    let co = running::MSSM_2L;
    let mut dinv = [0.0; 3];
    for i in 0..3 {
        dinv[i] = -(co.b[i] + ex.b[i]) / (2.0 * PI);
        if cfg.two_loop {
            for j in 0..3 { dinv[i] -= (co.bij[i][j] + ex.bij[i][j]) / s.inv[j] / (8.0 * PI * PI); }
            if cfg.yukawa {
                let mut yy = 0.0;
                for k in 0..3 {
                    let w = if k == 0 { cfg.top_term } else { 1.0 };
                    yy += w * co.c[i][k] * s.y[k] * s.y[k];
                }
                dinv[i] += yy / (32.0 * PI * PI * PI);
            }
        }
    }
    let mut dy = [0.0; 3];
    if cfg.yukawa {
        let (g1, g2, g3) = (gsq(s.inv[0]), gsq(s.inv[1]), gsq(s.inv[2]));
        let l = 16.0 * PI * PI;
        let (yt, yb, yl) = (s.y[0], s.y[1], s.y[2]);
        dy[0] = yt / l * (6.0 * yt * yt + yb * yb - 16.0 / 3.0 * g3 - 3.0 * g2 - 13.0 / 15.0 * g1);
        dy[1] = yb / l * (yt * yt + 6.0 * yb * yb + yl * yl - 16.0 / 3.0 * g3 - 3.0 * g2 - 7.0 / 15.0 * g1);
        dy[2] = yl / l * (3.0 * yb * yb + 4.0 * yl * yl - 3.0 * g2 - 9.0 / 5.0 * g1);
    }
    (dinv, dy)
}

fn add(s: &State, d: &([f64; 3], [f64; 3]), h: f64) -> State {
    let mut o = *s;
    for i in 0..3 { o.inv[i] += h * d.0[i]; o.y[i] += h * d.1[i]; }
    o
}

fn checked(s: State) -> R<State> {
    for i in 0..3 {
        finite(s.inv[i], "inverse coupling")?;
        finite(s.y[i], "Yukawa coupling")?;
        if s.inv[i] <= 0.0 { return Err(Refuse::NotFinite("gauge coupling at a pole")); }
        if s.y[i].abs() > 20.0 { return Err(Refuse::NotFinite("Yukawa coupling at a pole")); }
    }
    Ok(s)
}

fn rk4(s: &State, cfg: &Config, ex: &Extra, h: f64) -> R<State> {
    let k1 = deriv(s, cfg, ex);
    let k2 = deriv(&add(s, &k1, h / 2.0), cfg, ex);
    let k3 = deriv(&add(s, &k2, h / 2.0), cfg, ex);
    let k4 = deriv(&add(s, &k3, h), cfg, ex);
    let mut o = *s;
    for i in 0..3 {
        o.inv[i] += h / 6.0 * (k1.0[i] + 2.0 * k2.0[i] + 2.0 * k3.0[i] + k4.0[i]);
        o.y[i] += h / 6.0 * (k1.1[i] + 2.0 * k2.1[i] + 2.0 * k3.1[i] + k4.1[i]);
    }
    checked(o)
}

/// The crossing of `1/alpha_1` and `1/alpha_2` with the heavy pairs `th` and the setup's offsets.
pub fn unify(s: &Setup, th: &[Threshold]) -> R<Unif> {
    let cfg = &s.cfg;
    if !cfg.supersymmetric { return Err(Refuse::OutOfRange("the thresholds are defined on the supersymmetric running")); }
    let m_start = cfg.m_susy * (1.0 + 1e-12);
    let st0 = running::run_two_loop(cfg, m_start)?;
    let mut st = State { inv: [st0.inv[0] + s.offsets[0], st0.inv[1] + s.offsets[1], st0.inv[2] + s.offsets[2]], y: st0.y };
    let t_start = m_start.ln();
    let mut ths: Vec<(f64, Delta)> = th.iter().map(|x| (x.mass.ln(), x.delta)).collect();
    if ths.iter().any(|(t, _)| !t.is_finite()) { return Err(Refuse::NotFinite("threshold mass")); }
    ths.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    if ths.iter().any(|(t, _)| *t < t_start - 1e-9) {
        return Err(Refuse::OutOfRange("a threshold below the superpartner scale"));
    }
    // the continuation of the pairs still above `t`
    let cont = |t: f64| -> [f64; 3] {
        let mut c = [0.0; 3];
        for (tk, d) in &ths {
            if *tk > t { for i in 0..3 { c[i] += d.b[i] * (tk - t) / (2.0 * PI); } }
        }
        c
    };
    let g = |st: &State, t: f64| -> f64 { let c = cont(t); (st.inv[0] + c[0]) - (st.inv[1] + c[1]) };
    let mut t = t_start;
    loop {
        // the pairs active on this segment
        let mut ex = Extra { b: [0.0; 3], bij: [[0.0; 3]; 3] };
        let mut seg_end = T_MAX;
        for (tk, d) in &ths {
            if *tk <= t + 1e-12 {
                for i in 0..3 {
                    ex.b[i] += d.b[i];
                    for j in 0..3 { ex.bij[i][j] += d.bij[i][j]; }
                }
            } else if *tk < seg_end {
                seg_end = *tk;
            }
        }
        let n = (((seg_end - t) / cfg.step).ceil() as usize).max(1);
        let h = (seg_end - t) / n as f64;
        for _ in 0..n {
            let next = rk4(&st, cfg, &ex, h)?;
            if g(&st, t) > 0.0 && g(&next, t + h) <= 0.0 {
                let (mut lo, mut hi) = (0.0, h);
                for _ in 0..80 {
                    let mid = 0.5 * (lo + hi);
                    let m = rk4(&st, cfg, &ex, mid)?;
                    if g(&m, t + mid) > 0.0 { lo = mid } else { hi = mid }
                }
                let at = rk4(&st, cfg, &ex, 0.5 * (lo + hi))?;
                let tc = t + 0.5 * (lo + hi);
                let c = cont(tc);
                let inv_u = 0.5 * ((at.inv[0] + c[0]) + (at.inv[1] + c[1]));
                return Ok(Unif { m_g: tc.exp(), inv_g: inv_u, d: (at.inv[2] + c[2]) - inv_u });
            }
            st = next;
            t += h;
        }
        t = seg_end;
        if seg_end >= T_MAX { return Err(Refuse::OutOfRange("alpha_1 and alpha_2 do not meet below 1e19 GeV")); }
    }
}

/// Bisection on `x = ln(scale)` for `D = 0` (`D` increases with the scale of the pairs). Returns `x` and the crossing.
fn solve_scale(s: &Setup, build: &dyn Fn(f64) -> Vec<Threshold>, lo: f64, hi: f64) -> R<(f64, Unif)> {
    let d = |x: f64| unify(s, &build(x));
    let (mut a, mut b) = (lo, hi);
    if !(d(a)?.d < 0.0) { return Err(Refuse::OutOfRange("D is not negative at the lower bound of the pair scale")); }
    if !(d(b)?.d > 0.0) { return Err(Refuse::OutOfRange("D is not positive at the upper bound: no solution")); }
    for _ in 0..50 {
        let mid = 0.5 * (a + b);
        if d(mid)?.d < 0.0 { a = mid } else { b = mid }
    }
    let x = 0.5 * (a + b);
    Ok((x, d(x)?))
}

/// Arm A: the one triplet pair mass `M_HC` at which the three couplings meet, and the crossing there.
pub fn solve_m_hc(s: &Setup) -> R<(f64, Unif)> {
    let lo = (s.cfg.m_susy * 1.0001).ln();
    let (x, u) = solve_scale(s, &|x| vec![Threshold { mass: x.exp(), delta: s.triplet() }], lo, 1.0e26f64.ln())?;
    Ok((x.exp(), u))
}

/// The closed form of Murayama-Pierce Eq. 3 inverted, one loop, one scale: the `M_HC` for the inputs
/// `1/alpha_i(M_Z)` and a common superpartner scale `m_S`.
pub fn one_loop_m_hc(inv_mz: [f64; 3], m_s: f64) -> f64 {
    let k = 3.0 * inv_mz[1] - 2.0 * inv_mz[2] - inv_mz[0];
    M_Z_GEV * (5.0 / 12.0 * (2.0 * PI * k + 2.0 * (m_s / M_Z_GEV).ln())).exp()
}

// =============================== arm B: the Dimopoulos-Wilczek texture ===============================

/// `W = lambda 10 <45> 10' + (M'/2) 10' 10' + (M_11/2) 10 10`: `m_mix = lambda <45>`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Texture {
    pub m11: f64,
    pub m_mix: f64,
    pub m_prime: f64,
}

impl Texture {
    /// The triplet mass matrix in `(T_1, T_2) x (T-bar_1, T-bar_2)`.
    pub fn matrix(&self) -> [[f64; 2]; 2] { [[self.m11, self.m_mix], [self.m_mix, self.m_prime]] }
    /// The `(T_1, T-bar_1)` element of the inverse: the dimension-five propagator. `None` when the
    /// matrix has no `T_1` mass at all.
    pub fn inverse_11(&self) -> Option<f64> {
        let det = self.m11 * self.m_prime - self.m_mix * self.m_mix;
        if det != 0.0 { return Some(self.m_prime / det); }
        if self.m_mix == 0.0 && self.m11 != 0.0 { return Some(1.0 / self.m11); }
        None
    }
    /// `1 / |(M^-1)_11|`, `None` when the operator is absent (the element is zero).
    pub fn m_eff(&self) -> Option<f64> {
        match self.inverse_11() {
            Some(v) if v != 0.0 => Some(1.0 / v.abs()),
            _ => None,
        }
    }
    /// The doublets of the 10 are massless (the DW texture).
    pub fn doublets_light(&self) -> bool { self.m11 == 0.0 }
    /// Singular values of the triplet matrix, larger first.
    pub fn triplet_masses(&self) -> [f64; 2] {
        let (a, b, c) = (self.m11, self.m_mix, self.m_prime);
        let mid = 0.5 * (a + c);
        let r = (0.25 * (a - c) * (a - c) + b * b).sqrt();
        let (l1, l2) = ((mid + r).abs(), (mid - r).abs());
        if l1 >= l2 { [l1, l2] } else { [l2, l1] }
    }
    /// The heavy pairs for the gauge running: two triplet pairs and the doublet pairs with mass.
    pub fn thresholds(&self, triplet: Delta) -> Vec<Threshold> {
        let x = self.triplet_masses();
        let mut v = vec![Threshold { mass: x[0], delta: triplet }, Threshold { mass: x[1], delta: triplet }];
        for m in [self.m11.abs(), self.m_prime.abs()] {
            if m > 0.0 { v.push(Threshold { mass: m, delta: DOUBLET_PAIR }); }
        }
        v
    }
}

/// The DW solution at a ratio `r = M'/m`: the `m` that makes the three couplings meet.
#[derive(Debug, Clone, Copy)]
pub struct DwSolution {
    pub tex: Texture,
    pub m_eff: f64,
    pub unif: Unif,
}

/// Arm B joined to the gauge condition: at `r = M'/m`, with `M_11 = 0`, find `m` so that the two triplet
/// pairs and the doublet pair of the texture unify the couplings.
pub fn dw_solve(s: &Setup, r: f64) -> R<DwSolution> {
    if !(r > 0.0) { return Err(Refuse::OutOfRange("r = M'/m must be positive")); }
    let f = 0.5 * ((r * r + 4.0).sqrt() - r);
    let lo = (s.cfg.m_susy * 1.001 / f.min(r)).ln();
    let tex = |x: f64| Texture { m11: 0.0, m_mix: x.exp(), m_prime: r * x.exp() };
    let (x, u) = solve_scale(s, &|x| tex(x).thresholds(s.triplet()), lo, 1.0e26f64.ln())?;
    let t = tex(x);
    Ok(DwSolution { tex: t, m_eff: t.m_eff().ok_or(Refuse::OutOfRange("no dimension-five operator"))?, unif: u })
}

// =============================== survivors and lifetimes ===============================

/// SPECTRUM-1's survivors (`Grid::stake()`, `tan beta = 48.9`), computed once.
pub fn survivors() -> &'static Vec<Record> {
    static SV: OnceLock<Vec<Record>> = OnceLock::new();
    SV.get_or_init(|| {
        let tab = spectrum::UnifTable::build(48.9).expect("unification table");
        spectrum::scan(&spectrum::Grid::stake(), &tab, &spectrum::Opts::standard()).survivors
    })
}

/// The engine's configuration for a survivor: `tan beta = 48.9`, `m_S = T_SUSY`, and its species offsets.
pub fn setup_for(r: &Record) -> Setup {
    Setup {
        cfg: Config { tan_beta: 48.9, ..Config::stake(r.t_susy) },
        offsets: species_offsets(&r.sp, r.t_susy),
        fault: Fault::None,
    }
}

/// `tau(p -> K+ nu-bar)` of a survivor with the coloured-Higgs(ino) mass `m_hc` (`W = 0.049` GeV^2, `A_S = 1.25`).
pub fn tau_k_nu(r: &Record, m_hc: f64) -> R<f64> {
    spectrum::proton_k_nu_years(&spectrum::ProtonInput { m_hc, ..spectrum::proton_input(&r.sp, r.m_u, 0.049) })
}

/// The `M_HC` (or `M_eff`) at which a survivor's `K+ nu-bar` lifetime equals `limit`: `tau` scales as `M_HC^2`.
pub fn m_hc_to_clear(r: &Record, limit: f64) -> R<f64> {
    Ok(r.m_u * (limit / tau_k_nu(r, r.m_u)?).sqrt())
}

/// `tau(p -> e+ pi0)` by the bare formula at a crossing.
pub fn tau_e_pi0(u: &Unif) -> R<f64> { proton::lifetime_years(u.m_g, u.inv_g, 1.0) }

/// Murayama-Pierce's point for the lifetime half of the plant: `M_HC = 7.6e16`, `tan beta = 2.1`.
pub fn mp_point_tau(w: f64) -> R<f64> {
    let cb = 1.0 / (1.0 + 2.1f64 * 2.1).sqrt();
    let ys = 0.0545 / (174.0 * cb);
    spectrum::proton_k_nu_years(&spectrum::ProtonInput {
        m_hc: 7.6e16, y_t: 0.95, y_tau: 0.012, y_s: ys, mu: 500.0, m_stop_r2: 1.0e6, m_stau_r2: 1.0e6, w, a_s: 1.25,
    })
}

/// Murayama-Pierce's central spectrum and inputs for the gauge half of the plant. Returns `M_HC` at
/// `alpha_s`, at `alpha_s + dalpha` and at `alpha_s - dalpha`.
pub fn mp_gauge_point(alpha_s: f64, dalpha: f64) -> R<(f64, f64, f64)> {
    let mass = |name: &str, fam: usize| -> f64 {
        match (name, fam) {
            ("wino", _) => 200.0,
            ("higgsino", _) => 500.0,
            ("gluino", _) => 700.0,
            ("Q", 2) => 800.0,
            ("u", 2) => 400.0,
            _ => 1000.0,
        }
    };
    let m_s = 1000.0;
    let run = |a: f64| -> R<f64> {
        let cfg = Config {
            inputs: running::Inputs { inv_alpha_em: 127.943, sin2_theta_w: 0.23117, alpha_s: a },
            tan_beta: 2.1,
            ..Config::stake(m_s)
        };
        let s = Setup { offsets: offsets_with(m_s, &mass), ..Setup::new(cfg) };
        Ok(solve_m_hc(&s)?.0)
    };
    Ok((run(alpha_s)?, run(alpha_s + dalpha)?, run(alpha_s - dalpha)?))
}

// =============================== arm C: what the conserved charges let the 16 read ===============================

pub mod read {
    //! The 16 bilinear read by the components of the 10. A coupling `16_a 16_b 10_c` is allowed when the
    //! colour triality, the weak parity, `6 Y` and `3 (B - L)` of the three chiral fields all sum to zero.

    use crate::charges::Colour;
    use crate::group::{Algebra, Labels, WtList};
    use std::collections::HashMap;

    /// A chiral multiplet's charges: colour, weak dimension, `6 Y`, `3 (B - L)`.
    #[derive(Debug, Clone, Copy)]
    pub struct Member {
        pub name: &'static str,
        pub colour: Colour,
        pub weak: i64,
        pub y6: i64,
        pub b3l: i64,
    }

    const fn m(name: &'static str, colour: Colour, weak: i64, y6: i64, b3l: i64) -> Member { Member { name, colour, weak, y6, b3l } }

    /// `(Q, u^c, d^c, L, e^c, N^c)`.
    pub fn sixteen() -> [Member; 6] {
        [
            m("Q", Colour::Triplet, 2, 1, 1),
            m("u^c", Colour::AntiTriplet, 1, -4, -1),
            m("d^c", Colour::AntiTriplet, 1, 2, -1),
            m("L", Colour::Singlet, 2, -3, -3),
            m("e^c", Colour::Singlet, 1, 6, 3),
            m("N^c", Colour::Singlet, 1, 0, 3),
        ]
    }

    /// The components of the 10: `T = (3,1,-1/3)`, `T-bar`, and the doublets `D = (1,2,+1/2)`, `D-bar`.
    pub fn ten() -> [Member; 4] {
        [
            m("T", Colour::Triplet, 1, -2, -2),
            m("Tbar", Colour::AntiTriplet, 1, 2, 2),
            m("D", Colour::Singlet, 2, 3, 0),
            m("Dbar", Colour::Singlet, 2, -3, 0),
        ]
    }

    /// The unordered pairs `(a, b)`, `a <= b`, of 16 members that read the component `c`.
    pub fn couplings(c: &Member, s16: &[Member; 6]) -> Vec<(usize, usize)> {
        let mut out = Vec::new();
        for a in 0..6 {
            for b in a..6 {
                let (x, y) = (&s16[a], &s16[b]);
                let y6 = x.y6 + y.y6 + c.y6;
                let b3l = x.b3l + y.b3l + c.b3l;
                let tri = x.colour.sign() + y.colour.sign() + c.colour.sign();
                let doublets = [x.weak, y.weak, c.weak].iter().filter(|&&w| w == 2).count();
                if y6 == 0 && b3l == 0 && tri.rem_euclid(3) == 0 && doublets % 2 == 0 { out.push((a, b)); }
            }
        }
        out
    }

    /// `16 x 16` of SO(10) (`D_5`, same chirality) by weights: `(dimension, multiplicity)` of each irreducible part.
    pub fn sixteen_squared() -> Vec<(i128, i128)> {
        let alg = Algebra::simple('D', 5).expect("D5");
        let hw = [0i64, 0, 0, 0, 1];
        let w = alg.weights(&hw);
        let mut prod: HashMap<Labels, i128> = HashMap::new();
        for a in &w {
            for b in &w {
                let l: Labels = a.labels.iter().zip(&b.labels).map(|(x, y)| x + y).collect();
                *prod.entry(l).or_insert(0) += a.mult * b.mult;
            }
        }
        let mut cache: HashMap<Labels, WtList> = HashMap::new();
        let parts = alg.decompose(&prod, &mut cache).expect("decomposition");
        parts.iter().map(|(l, k)| (alg.weyl_dim(l), *k)).collect()
    }
}
