//! TRIPLET-C1: one boundary removes the colour triplet, and what the couplings then fix
//! (`conformance/unify/TRIPLET_C1_STAKE.md`).
//!
//! SO(10) in five dimensions on one interval. One wall keeps SO(10); the horizon wall keeps Pati-Salam.
//! The parities of the 10 and the 45 come from the boundary element acting on weights ([`parity`]
//! half: integer bookkeeping). The tower of Kaluza-Klein levels between `M_c` and the cutoff `M_s`
//! enters the engine's own running ([`crate::triplet::unify`]) as thresholds, and the solve finds the
//! `(M_c, M_s)` at which the three couplings meet ([`solve_tower`]). Zero dependencies.

use crate::spectrum::Record;
use crate::split::Verdict;
use crate::triplet::{self, Delta, Setup, Threshold, Unif, DOUBLET_PAIR, TRIPLET_PAIR};
use crate::units::*;
use crate::{proton, Refuse, R};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;

/// The solve refuses with this when `D` moves away from zero as the tower lengthens (`S_req <= 0`).
pub const NO_TOWER: &str = "no tower: M_HC > M_G";
/// The solve refuses with this when the root would need `M_s` above the Planck mass.
pub const ABOVE_PLANCK: &str = "cutoff above the Planck mass";

// =============================== 1. the parity bookkeeping (integers) ===============================

/// A weight of SO(10) in the orthogonal basis `(a_1, ..., a_5)`: the vector is `+-e_i`, a root `+-e_i +-e_j`.
pub type Wt = [i32; 5];

/// The ten weights `+-e_i` of the vector.
pub fn vector_weights() -> Vec<Wt> {
    let mut v = Vec::new();
    for i in 0..5 {
        for s in [1, -1] {
            let mut w = [0; 5];
            w[i] = s;
            v.push(w);
        }
    }
    v
}

/// The 45 weights of the adjoint: 40 roots `+-e_i +-e_j` and the 5 zero weights of the Cartan.
pub fn adjoint_weights() -> Vec<Wt> {
    let mut v = Vec::new();
    for i in 0..5 {
        for j in (i + 1)..5 {
            for si in [1, -1] {
                for sj in [1, -1] {
                    let mut w = [0; 5];
                    w[i] = si;
                    w[j] = sj;
                    v.push(w);
                }
            }
        }
    }
    for _ in 0..5 { v.push([0; 5]); }
    v
}

/// The six colour-triplet components of the 10: the weights `+-e_1, +-e_2, +-e_3` (the SO(6) block).
pub fn triplet_weights() -> Vec<Wt> {
    vector_weights().into_iter().filter(|w| w[3] == 0 && w[4] == 0).collect()
}

/// A boundary element, both in the Cartan torus, so that it acts on a weight by a phase.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Element {
    /// `P' = diag(-1 x 6, +1 x 4)` on the vector: rotation by `pi` in three planes. Eigenvalue `i^phase`,
    /// `phase = 2 (a_1 + a_2 + a_3)` mod 4.
    PatiSalam,
    /// The order-4 element `J` with `J^2 = -1` on the vector (commutant `U(5)`): `phase = a_1 + ... + a_5` mod 4.
    J,
}

impl Element {
    /// The power of `i` by which the element acts on weight `w`, in `0..4`.
    pub fn phase(self, w: &Wt) -> i32 {
        match self {
            Element::PatiSalam => (2 * (w[0] + w[1] + w[2])).rem_euclid(4),
            Element::J => (w[0] + w[1] + w[2] + w[3] + w[4]).rem_euclid(4),
        }
    }
}

/// How many weights of a representation sit in each phase class `i^0, i^1, i^2, i^3`.
pub fn phase_classes(el: Element, ws: &[Wt]) -> [usize; 4] {
    let mut c = [0usize; 4];
    for w in ws { c[el.phase(w) as usize] += 1; }
    c
}

/// Whether some union of phase classes of the 10 is exactly the six colour triplets.
pub fn triplets_separated(el: Element) -> bool {
    let v = vector_weights();
    let mut tri = triplet_weights();
    tri.sort();
    for mask in 1u32..16 {
        let mut set: Vec<Wt> = v.iter().filter(|w| mask & (1 << el.phase(w)) != 0).cloned().collect();
        set.sort();
        if set == tri { return true; }
    }
    false
}

/// The sign (`+1` even, `-1` odd) of `P'` on a weight; defined only where the phase is real.
pub fn p_prime_sign(w: &Wt) -> i8 {
    match Element::PatiSalam.phase(w) {
        0 => 1,
        2 => -1,
        _ => unreachable!("P' has real eigenvalues"),
    }
}

/// The generators of the 45 odd under `P'`: the 24 of `(6,2,2)`.
pub fn coset_generators() -> usize {
    adjoint_weights().iter().filter(|w| p_prime_sign(w) == -1).count()
}

/// The four kinds of component of a bulk vector and hypermultiplet.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    /// The vector `V`.
    V,
    /// The adjoint chiral `Sigma`.
    Sigma,
    /// The hypermultiplet half `H`.
    H,
    /// The other half `H^c`.
    Hc,
}

/// `(P, P')` of a component whose group element `P'` has sign `s`: `V` and `H` are even under `P`,
/// `Sigma` and `H^c` odd, and the last two carry the opposite sign under `P'`.
pub fn parities(kind: Kind, s: i8) -> (i8, i8) {
    match kind {
        Kind::V | Kind::H => (1, s),
        Kind::Sigma | Kind::Hc => (-1, -s),
    }
}

/// Only `(+,+)` has a zero mode.
pub fn has_zero_mode(par: (i8, i8)) -> bool { par == (1, 1) }

/// The mass index (in units of `M_c`) of the `n`th level: `(+,+)` `2n`, `(+,-)` and `(-,+)` `2n+1`, `(-,-)` `2n+2`.
pub fn kk_mass_index(par: (i8, i8), n: u32) -> u32 {
    match par {
        (1, 1) => 2 * n,
        (-1, -1) => 2 * n + 2,
        _ => 2 * n + 1,
    }
}

/// The two walls.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Wall {
    So10,
    Horizon,
}

/// A component is nonzero on a wall only if it is even there: `P` at the SO(10) wall, `P'` at the horizon.
pub fn nonzero_on_wall(par: (i8, i8), wall: Wall) -> bool {
    match wall {
        Wall::So10 => par.0 == 1,
        Wall::Horizon => par.1 == 1,
    }
}

/// The `(6,2,2)` vector states (generator, level `n <= max_n`) nonzero on the horizon wall.
pub fn horizon_even_gauge_states(max_n: u32) -> usize { wall_gauge_states(max_n, Wall::Horizon) }

/// The same on the SO(10) wall.
pub fn so10_wall_gauge_states(max_n: u32) -> usize { wall_gauge_states(max_n, Wall::So10) }

fn wall_gauge_states(max_n: u32, wall: Wall) -> usize {
    let mut count = 0;
    for w in adjoint_weights() {
        let s = p_prime_sign(&w);
        if s != -1 { continue; }
        let par = parities(Kind::V, s);
        for n in 0..=max_n {
            let _level = kk_mass_index(par, n);
            if nonzero_on_wall(par, wall) { count += 1; }
        }
    }
    count
}

// =============================== 2. the level coefficients ===============================

/// The Casimir of the adjoint of each factor: `U(1)` 0, `SU(2)` 2, `SU(3)` 3.
pub const C_G: [f64; 3] = [0.0, 2.0, 3.0];
/// The SO(10) adjoint has index 8 under each factor.
pub const T_ADJ: f64 = 8.0;

/// The odd-level vectors: the 33 outside the Standard Model, `-2 (8 - C(G_i))`.
pub fn vec_odd() -> [f64; 3] { [-2.0 * (T_ADJ - C_G[0]), -2.0 * (T_ADJ - C_G[1]), -2.0 * (T_ADJ - C_G[2])] }
/// The even-level vectors: the Standard Model adjoint, `-2 C(G_i)`.
pub fn vec_even() -> [f64; 3] { [-2.0 * C_G[0], -2.0 * C_G[1], -2.0 * C_G[2]] }

/// The weight of a set of `Db` in `K = 3/alpha_2 - 2/alpha_3 - 1/alpha_1`.
pub fn k_weight(b: [f64; 3]) -> f64 { triplet::k_weight(b) }
/// The weight in `L = 5/alpha_1 - 3/alpha_2 - 2/alpha_3`.
pub fn l_weight(b: [f64; 3]) -> f64 { 5.0 * b[0] - 3.0 * b[1] - 2.0 * b[2] }

fn scale(d: Delta, f: f64) -> Delta {
    let mut o = d;
    for i in 0..3 {
        o.b[i] *= f;
        for j in 0..3 { o.bij[i][j] *= f; }
    }
    o
}

fn plus(a: Delta, b: Delta) -> Delta {
    let mut o = a;
    for i in 0..3 {
        o.b[i] += b.b[i];
        for j in 0..3 { o.bij[i][j] += b.bij[i][j]; }
    }
    o
}

/// The Higgs content of a level in the stake's assignment: odd, two triplet pairs; even, two doublet pairs.
pub fn higgs_pairs(odd: bool) -> Delta {
    if odd { scale(TRIPLET_PAIR, 2.0) } else { scale(DOUBLET_PAIR, 2.0) }
}

/// The assignments and faults of the plants.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Variant {
    /// The stake: triplets `(+,-)`, doublets `(+,+)`.
    Standard,
    /// P-zero-mode: triplets `(+,+)`, doublets `(+,-)`. A triplet pair is light at `m_S`, the doublet pair is not.
    ZeroMode,
    /// P-complete: every component of the 10 and the 45 at every level.
    Complete,
    /// P-sign: every level's `Db` with its sign flipped.
    Sign,
    /// P-double: arm A's triplet pair left in at `m_hc` beside the tower.
    Double { m_hc: f64 },
}

/// The one-loop `Db` and two-loop `Db_ij` of the `k`th level (`k = 1, 2, ...`, mass `k M_c`). The vector
/// levels carry one loop only; the Higgs levels carry twice the pair's two-loop coefficients.
pub fn level_delta(k: u32, v: Variant) -> Delta {
    let odd = k % 2 == 1;
    let (vb, higgs) = match v {
        Variant::Complete => ([-16.0; 3], plus(scale(TRIPLET_PAIR, 2.0), scale(DOUBLET_PAIR, 2.0))),
        Variant::ZeroMode => (if odd { vec_odd() } else { vec_even() }, higgs_pairs(!odd)),
        _ => (if odd { vec_odd() } else { vec_even() }, higgs_pairs(odd)),
    };
    let mut d = Delta { b: [vb[0] + higgs.b[0], vb[1] + higgs.b[1], vb[2] + higgs.b[2]], bij: higgs.bij };
    // P-complete is a one-loop statement (the stake, third amendment)
    if v == Variant::Complete { d.bij = [[0.0; 3]; 3]; }
    if v == Variant::Sign { d = scale(d, -1.0); }
    d
}

/// Thresholds that belong to the variant and not to the tower, above `m_susy`.
pub fn base_thresholds(v: Variant, m_susy: f64) -> Vec<Threshold> {
    match v {
        // a triplet pair massless at m_S, and the doublet pair of the MSSM removed
        Variant::ZeroMode => vec![
            Threshold { mass: m_susy * (1.0 + 1e-9), delta: TRIPLET_PAIR },
            Threshold { mass: m_susy * (1.0 + 1e-9), delta: scale(DOUBLET_PAIR, -1.0) },
        ],
        Variant::Double { m_hc } => vec![Threshold { mass: m_hc, delta: TRIPLET_PAIR }],
        _ => Vec::new(),
    }
}

/// The levels `k M_c` with `k < x` (`x = M_s/M_c`) as thresholds. None when `x <= 1`.
pub fn thresholds(m_c: f64, x: f64, v: Variant) -> Vec<Threshold> {
    let mut out = Vec::new();
    let mut k: u32 = 1;
    while (k as f64) < x && k < 2_000_000 {
        out.push(Threshold { mass: k as f64 * m_c, delta: level_delta(k, v) });
        k += 1;
    }
    out
}

/// The crossing of the engine's running with the tower of `(M_c, x)` switched on.
pub fn crossing_with(s: &Setup, m_c: f64, x: f64, v: Variant) -> R<Unif> {
    let mut th = base_thresholds(v, s.cfg.m_susy);
    th.extend(thresholds(m_c, x, v));
    triplet::unify(s, &th)
}

// =============================== 3. the tower sums ===============================

/// The sharp rule: `S(x) = sum_{k < x} (-1)^(k+1) ln(x/k)`.
pub fn s_sharp(x: f64) -> f64 {
    let mut s = 0.0;
    let mut k: u32 = 1;
    while (k as f64) < x && k < 2_000_000 {
        let t = (x / k as f64).ln();
        if k % 2 == 1 { s += t } else { s -= t }
        k += 1;
    }
    s
}

/// The zeta rule, the sharp rule's smooth envelope: `S(x) = (1/2) ln(pi x / 2)`.
pub fn s_zeta(x: f64) -> f64 { 0.5 * (PI * x / 2.0).ln() }

/// The number of levels `k M_c` strictly below `M_s = x M_c`.
pub fn levels_below(x: f64) -> u32 {
    let mut k: u32 = 0;
    while ((k + 1) as f64) < x && k < 2_000_000 { k += 1; }
    k
}

/// The smallest `x` with `S_sharp(x) = s` (`S` does not decrease). `None` for `s <= 0`.
pub fn x_for_s_sharp(s: f64) -> Option<f64> {
    if !(s > 0.0) { return None; }
    let mut hi = 2.0f64;
    let mut guard = 0;
    while s_sharp(hi) < s {
        hi *= 2.0;
        guard += 1;
        if guard > 22 { return None; }
    }
    let (mut lo_l, mut hi_l) = (0.0f64, hi.ln());
    for _ in 0..90 {
        let mid = 0.5 * (lo_l + hi_l);
        if s_sharp(mid.exp()) < s { lo_l = mid } else { hi_l = mid }
    }
    Some(hi_l.exp())
}

/// The one-loop tower arithmetic of the stake's section 2 from `(M_HC, M_G)` of arm A.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Analytic {
    /// `S_req = (3/4) ln(M_G/M_HC)` (E3).
    pub s_req: f64,
    /// The sharp rule's `x = M_s/M_c`.
    pub x_sharp: f64,
    /// `M_s = M_HC e^{2 S_req}` (E1), the same under both rules.
    pub m_s: f64,
    /// `M_c = M_s/x` under the sharp rule.
    pub m_c: f64,
    /// The levels below `M_s` under the sharp rule.
    pub levels: u32,
    /// The zeta rule's `x = M_s / M_c,zeta`.
    pub x_zeta: f64,
    /// The zeta rule's `M_c = (pi/2) M_HC`.
    pub m_c_zeta: f64,
}

/// (E1) to (E3). Refuses with [`NO_TOWER`] when `S_req <= 0`.
pub fn analytic(m_hc: f64, m_g: f64) -> R<Analytic> {
    let s_req = 0.75 * (m_g / m_hc).ln();
    if !(s_req > 0.0) { return Err(Refuse::OutOfRange(NO_TOWER)); }
    let x = x_for_s_sharp(s_req).ok_or(Refuse::OutOfRange(ABOVE_PLANCK))?;
    let m_s = m_hc * (2.0 * s_req).exp();
    let m_c_zeta = 0.5 * PI * m_hc;
    Ok(Analytic { s_req, x_sharp: x, m_s, m_c: m_s / x, levels: levels_below(x), x_zeta: m_s / m_c_zeta, m_c_zeta })
}

// =============================== 4. the e+ pi0 lifetime ===============================

/// `sum_{odd k < x} 1/k^2`: the tree sum of the `(6,2,2)` exchange over the levels below the cutoff
/// (the exchange is `2 g^2 sum 1/(k M_c)^2`; the whole tower gives `pi^2/8`).
pub fn sum_odd_inverse_squares(x: f64) -> f64 {
    let mut s = 0.0;
    let mut k: u32 = 1;
    while (k as f64) < x && k < 4_000_000 {
        s += 1.0 / (k as f64 * k as f64);
        k += 2;
    }
    s
}

/// `M_eff` with the sum over the odd levels below the cutoff: `M_c / sqrt(2 sum)`. `None` with no level.
pub fn m_eff_sharp(m_c: f64, x: f64) -> Option<f64> {
    let s = sum_odd_inverse_squares(x);
    if s > 0.0 { Some(m_c / (2.0 * s).sqrt()) } else { None }
}

/// `M_eff` over the whole tower: `(2/pi) M_c`.
pub fn m_eff_full_tower(m_c: f64) -> f64 { 2.0 / PI * m_c }

/// The bare formula (`proton::lifetime_years`, `k = 1`) at an effective gauge-boson mass.
pub fn tau_e_pi0(m_eff: f64, inv_alpha: f64) -> R<f64> { proton::lifetime_years(m_eff, inv_alpha, 1.0) }

/// The `e+ pi0` lifetimes of one survivor, matter on the SO(10) wall, at the solve's own `1/alpha`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Lifetimes {
    /// Sharp rule, the odd levels below `M_s` (staked).
    pub sharp: f64,
    /// Sharp rule's `M_c`, the whole tower (reported).
    pub sharp_full_tower: f64,
    /// Sharp rule's `M_c`, the level `k = 1` only (reported).
    pub sharp_k1: f64,
    /// Zeta rule, the whole tower at `M_c,zeta = (pi/2) M_HC`.
    pub zeta: f64,
    pub m_c_zeta: f64,
    pub x_zeta: f64,
}

/// The lifetimes at a solved tower and arm A's `M_HC`.
pub fn lifetimes(t: &Tower, m_hc: f64) -> R<Lifetimes> {
    let a = t.unif.inv_g;
    let sharp = match m_eff_sharp(t.m_c, t.x) {
        Some(m) => tau_e_pi0(m, a)?,
        None => f64::INFINITY,
    };
    let m_c_zeta = 0.5 * PI * m_hc;
    Ok(Lifetimes {
        sharp,
        sharp_full_tower: tau_e_pi0(m_eff_full_tower(t.m_c), a)?,
        sharp_k1: tau_e_pi0(t.m_c / 2f64.sqrt(), a)?,
        zeta: tau_e_pi0(m_eff_full_tower(m_c_zeta), a)?,
        m_c_zeta,
        x_zeta: t.m_s / m_c_zeta,
    })
}

// =============================== 5. the engine solve ===============================

/// A solved tower: the compactification scale, the cutoff, their ratio, the levels below the cutoff and
/// the crossing (at `M_s`) with the unified coupling.
#[derive(Debug, Clone, Copy)]
pub struct Tower {
    pub m_c: f64,
    pub m_s: f64,
    pub x: f64,
    pub levels: u32,
    pub unif: Unif,
}

/// Smallest `x` the outer search starts from: one level a hair below the cutoff.
const X_LO: f64 = 1.0 + 1e-9;
/// The probe for the direction in which `D` moves with the tower's length.
const X_PROBE: f64 = 1.5;
/// The largest `x` the search covers (the Planck mass over `m_S` bounds it; this is above `M_PLANCK/M_c` at every survivor).
const X_CAP: f64 = 3000.0;
/// `|D|` below which a tower is a root.
const D_TOL: f64 = 1e-6;

/// Illinois (modified regula falsi) on a bracket with `fa > 0 >= fb` or the reverse.
fn illinois(f: &mut dyn FnMut(f64) -> R<f64>, mut a: f64, mut b: f64, mut fa: f64, mut fb: f64, tol: f64) -> R<f64> {
    if fa == 0.0 { return Ok(a); }
    if fb == 0.0 { return Ok(b); }
    let mut side = 0i32;
    let mut c = 0.5 * (a + b);
    for _ in 0..60 {
        c = if fa != fb { (fa * b - fb * a) / (fa - fb) } else { 0.5 * (a + b) };
        if !(c > a.min(b) && c < a.max(b)) { c = 0.5 * (a + b); }
        let fc = f(c)?;
        if fc.abs() <= tol || (b - a).abs() < 1e-12 { return Ok(c); }
        if fc * fb > 0.0 {
            b = c;
            fb = fc;
            if side == -1 { fa *= 0.5; }
            side = -1;
        } else {
            a = c;
            fa = fc;
            if side == 1 { fb *= 0.5; }
            side = 1;
        }
    }
    Ok(c)
}

/// At a fixed `x = M_s/M_c`: the `M_c` for which the 1-2 crossing sits at `M_s = x M_c`, and the crossing
/// there (its `d` is `D`). `None` when that would need `M_s` above the Planck mass.
pub fn solve_fixed_x(s: &Setup, v: Variant, x: f64) -> R<Option<(f64, Unif)>> {
    if !(x > 1.0) { return Err(Refuse::OutOfRange("x = M_s/M_c must exceed 1")); }
    let lo = (s.cfg.m_susy * 1.0001).ln();
    let hi = (M_PLANCK_GEV / x).ln();
    if !(hi > lo) { return Ok(None); }
    let lnx = x.ln();
    let mut f = |ln_mc: f64| -> R<f64> {
        match crossing_with(s, ln_mc.exp(), x, v) {
            Ok(u) => Ok(u.m_g.ln() - ln_mc - lnx),
            // no crossing below 1e19 GeV: the crossing lies above the cutoff
            Err(Refuse::OutOfRange(_)) => Ok(1.0),
            // a tower switched on far below the meeting drives a coupling to a pole before the couplings meet:
            // the meeting is not below the cutoff there either
            Err(Refuse::NotFinite(_)) => Ok(1.0),
            Err(e) => Err(e),
        }
    };
    let fa = f(lo)?;
    let fb = f(hi)?;
    if fb > 0.0 { return Ok(None); }
    if !(fa > 0.0) { return Err(Refuse::OutOfRange("no crossing above the cutoff at the lowest compactification scale")); }
    let root = illinois(&mut f, lo, hi, fa, fb, 1e-9)?;
    let u = crossing_with(s, root.exp(), x, v)?;
    Ok(Some((root.exp(), u)))
}

fn make_tower(m_c: f64, x: f64, u: Unif) -> Tower {
    Tower { m_c, m_s: m_c * x, x, levels: if x <= 1.0 + 1e-6 { 0 } else { levels_below(x) }, unif: u }
}

/// The engine's solve: `(M_c, x)` with `1/alpha_1 = 1/alpha_2 = 1/alpha_3` at `M_s = x M_c`, sharp rule.
/// For each `x` the inner search puts the 1-2 crossing at `x M_c`; the outer bisection on `ln x` sets `D = 0`
/// there. Refuses with [`NO_TOWER`] when `D` moves away from zero as the tower lengthens (`S_req <= 0`), and
/// with [`ABOVE_PLANCK`] when the root would need `M_s > M_PLANCK_GEV`.
pub fn solve_tower(s: &Setup, v: Variant) -> R<Tower> {
    // a coupling pole at some x is an x the tower cannot be tested at
    let at = |lnx: f64| -> R<Option<(f64, Unif)>> {
        match solve_fixed_x(s, v, lnx.exp()) {
            Err(Refuse::NotFinite(_)) => Ok(None),
            other => other,
        }
    };
    let ln_lo = X_LO.ln();
    let (mc0, u0) = match at(ln_lo)? {
        Some(r) => r,
        None => return Err(Refuse::OutOfRange(ABOVE_PLANCK)),
    };
    let a = u0.d;
    // no tower to speak of: the base content already unifies (P-double)
    if a.abs() <= D_TOL { return Ok(make_tower(mc0, X_LO, u0)); }
    // which way does D move as the tower lengthens? Away from zero: S_req <= 0
    if let Some((_, ub)) = at(X_PROBE.ln())? {
        if ub.d * a > 0.0 && ub.d.abs() > a.abs() { return Err(Refuse::OutOfRange(NO_TOWER)); }
    }
    let (mut lo, mut hi) = (ln_lo, X_CAP.ln());
    for _ in 0..40 {
        let mid = 0.5 * (lo + hi);
        match at(mid)? {
            Some((_, u)) if u.d * a > 0.0 => lo = mid,
            _ => hi = mid,
        }
    }
    let xm = 0.5 * (lo + hi);
    match at(xm)? {
        Some((mc, u)) if u.d.abs() < D_TOL => Ok(make_tower(mc, xm.exp(), u)),
        _ => Err(Refuse::OutOfRange(ABOVE_PLANCK)),
    }
}

/// C2b: at fixed `x`, the `alpha_s(M_Z)` for which the couplings meet (`D = 0`) with the tower switched on.
pub fn alpha_s_at_fixed_x(s: &Setup, v: Variant, x: f64) -> R<f64> {
    let mut f = |a: f64| -> R<f64> {
        let mut s2 = s.clone();
        s2.cfg.inputs.alpha_s = a;
        match solve_fixed_x(&s2, v, x)? {
            Some((_, u)) => Ok(u.d),
            None => Err(Refuse::OutOfRange(ABOVE_PLANCK)),
        }
    };
    let (a0, a1) = (0.085, 0.140);
    let (f0, f1) = (f(a0)?, f(a1)?);
    if !(f0 > 0.0 && f1 < 0.0) { return Err(Refuse::OutOfRange("D does not change sign over alpha_s in [0.085, 0.140]")); }
    illinois(&mut f, a0, a1, f0, f1, 1e-10)
}

/// TRIPLET1's representatives, as `examples/triplet1.rs` builds them: median, shortest and longest SPECTRUM-1
/// lifetime, lowest and highest `T_SUSY`.
pub fn representatives(sv: &[Record]) -> [(&'static str, usize); 5] {
    let mut by_tau: Vec<usize> = (0..sv.len()).collect();
    by_tau.sort_by(|&a, &b| sv[a].tau_k_nu.partial_cmp(&sv[b].tau_k_nu).unwrap());
    let mut by_t: Vec<usize> = (0..sv.len()).collect();
    by_t.sort_by(|&a, &b| sv[a].t_susy.partial_cmp(&sv[b].t_susy).unwrap());
    [
        ("median tau", by_tau[by_tau.len() / 2]),
        ("shortest tau", by_tau[0]),
        ("longest tau", by_tau[by_tau.len() - 1]),
        ("lowest T_SUSY", by_t[0]),
        ("highest T_SUSY", by_t[by_t.len() - 1]),
    ]
}

// =============================== 6. C5: the kaon channel is zero ===============================

/// A field of the Standard Model superpotential: `Z_4^R` superfield charge, colour triality (0, 1, 2),
/// whether it is a weak doublet, `6Y`, `3B`, and the number of flavours.
#[derive(Debug, Clone, Copy)]
pub struct Field {
    pub name: &'static str,
    pub r: i64,
    pub tri: i64,
    pub doublet: bool,
    pub y6: i64,
    pub b3: i64,
    pub flavours: usize,
}

const fn fd(name: &'static str, r: i64, tri: i64, doublet: bool, y6: i64, b3: i64, flavours: usize) -> Field {
    Field { name, r, tri, doublet, y6, b3, flavours }
}

/// `Q, u^c, d^c, L, e^c, N^c` (R charge 1, three flavours) and `H_u, H_d` (R charge 0).
pub const FIELDS: [Field; 8] = [
    fd("Q", 1, 1, true, 1, 1, 3),
    fd("uc", 1, 2, false, -4, -1, 3),
    fd("dc", 1, 2, false, 2, -1, 3),
    fd("L", 1, 0, true, -3, 0, 3),
    fd("ec", 1, 0, false, 6, 0, 3),
    fd("Nc", 1, 0, false, 0, 0, 3),
    fd("Hu", 0, 0, true, 3, 0, 1),
    fd("Hd", 0, 0, true, -3, 0, 1),
];

/// The monomials found, by flavour.
#[derive(Debug, Clone, PartialEq)]
pub struct MonomialCount {
    pub total: usize,
    /// The distinct field types, e.g. `"Q uc Hu"`.
    pub types: Vec<String>,
    /// `(type, flavour monomials)`.
    pub per_type: Vec<(String, usize)>,
    pub b_violating: usize,
    /// The distinct types among the baryon-violating monomials.
    pub b_types: usize,
    pub hu_hd: usize,
}

fn passes(atoms: &[(usize, usize)], cur: &[usize], z4r: bool) -> bool {
    let (mut r, mut t, mut d, mut y) = (0i64, 0i64, 0usize, 0i64);
    for &i in cur {
        let f = &FIELDS[atoms[i].0];
        r += f.r;
        t += f.tri;
        if f.doublet { d += 1; }
        y += f.y6;
    }
    if t.rem_euclid(3) != 0 || d % 2 != 0 || y != 0 { return false; }
    if z4r && r.rem_euclid(4) != 2 { return false; }
    // exactly two doublets, the same field and flavour: the SU(2) singlet vanishes
    let dbl: Vec<usize> = cur.iter().cloned().filter(|&i| FIELDS[atoms[i].0].doublet).collect();
    if dbl.len() == 2 && atoms[dbl[0]] == atoms[dbl[1]] { return false; }
    // exactly three coloured SU(2)-singlet fields with two the same field and flavour: the epsilon contraction vanishes
    let col: Vec<usize> = cur.iter().cloned().filter(|&i| FIELDS[atoms[i].0].tri != 0).collect();
    if col.len() == 3 && col.iter().all(|&i| !FIELDS[atoms[i].0].doublet) {
        let set: BTreeSet<(usize, usize)> = col.iter().map(|&i| atoms[i]).collect();
        if set.len() < 3 { return false; }
    }
    true
}

fn rec(atoms: &[(usize, usize)], start: usize, cur: &mut Vec<usize>, z4r: bool, out: &mut Vec<Vec<usize>>) {
    if !cur.is_empty() && passes(atoms, cur, z4r) { out.push(cur.clone()); }
    if cur.len() == 4 { return; }
    for i in start..atoms.len() {
        cur.push(i);
        rec(atoms, i, cur, z4r, out);
        cur.pop();
    }
}

/// C5(a): the superpotential monomials of degree 1 to 4 in `Q, u^c, d^c, L, e^c, N^c, H_u, H_d` (matter by
/// flavour) with colour triality 0, an even number of doublets, `sum 6Y = 0`, and, if `z4r`, `Z_4^R`
/// charge 2 mod 4; the two vanishing contractions dropped.
pub fn count_monomials(z4r: bool) -> MonomialCount {
    let mut atoms: Vec<(usize, usize)> = Vec::new();
    for (fi, f) in FIELDS.iter().enumerate() {
        for g in 0..f.flavours { atoms.push((fi, g)); }
    }
    let mut found: Vec<Vec<usize>> = Vec::new();
    let mut cur: Vec<usize> = Vec::new();
    rec(&atoms, 0, &mut cur, z4r, &mut found);
    let mut by_type: BTreeMap<Vec<usize>, usize> = BTreeMap::new();
    let mut b_types: BTreeSet<Vec<usize>> = BTreeSet::new();
    let mut b_violating = 0usize;
    let mut hu_hd = 0usize;
    for m in &found {
        let ty: Vec<usize> = m.iter().map(|&i| atoms[i].0).collect();
        let b: i64 = ty.iter().map(|&f| FIELDS[f].b3).sum();
        if b != 0 {
            b_violating += 1;
            b_types.insert(ty.clone());
        }
        if ty == vec![6, 7] { hu_hd += 1; }
        *by_type.entry(ty).or_insert(0) += 1;
    }
    let name = |ty: &Vec<usize>| ty.iter().map(|&f| FIELDS[f].name).collect::<Vec<_>>().join(" ");
    MonomialCount {
        total: found.len(),
        types: by_type.keys().map(&name).collect(),
        per_type: by_type.iter().map(|(k, v)| (name(k), *v)).collect(),
        b_violating,
        b_types: b_types.len(),
        hu_hd,
    }
}

/// C5(b): the monomials of a 16 bilinear with any of the ten components of `H^c` (R charge 2) at charge 2 mod 4.
pub fn bilinear_hc_count() -> usize {
    let r_hc = 2i64;
    let mut n = 0;
    for a in 0..6 {
        for b in a..6 {
            for _component in 0..10 {
                if (FIELDS[a].r + FIELDS[b].r + r_hc).rem_euclid(4) == 2 { n += 1; }
            }
        }
    }
    n
}

/// C5(c): the triplet mass matrix truncated at `levels` levels, rows `(T_H, T^c)` and columns `(Tbar_H, Tbar^c)`
/// per level, `T_H` at the even positions. The only bulk masses pair `H` with `H^c`: the level `(2n+1) M_c`
/// couples `T_H` to `Tbar^c` and `T^c` to `Tbar_H`. `zero_mode` is P-zero-mode's assignment: a massless
/// `(T_H, Tbar_H)` at position 0 and the levels `2 M_c, 4 M_c, ...`. `eps` is a brane mass `eps H H` at `y = 0`
/// (the modes are `sqrt 2` there, the zero mode 1), entering the `(T_H, Tbar_H)` positions.
pub fn kk_triplet_matrix(levels: usize, eps: f64, zero_mode: bool) -> Vec<Vec<f64>> {
    let extra = if zero_mode { 1 } else { 0 };
    let dim = extra + 2 * levels;
    let mut m = vec![vec![0.0; dim]; dim];
    let mut h_pos: Vec<(usize, f64)> = Vec::new();
    if zero_mode { h_pos.push((0, 1.0)); }
    for j in 0..levels {
        let mass = if zero_mode { 2.0 * (j as f64 + 1.0) } else { (2 * j + 1) as f64 };
        let i = extra + 2 * j;
        m[i][i + 1] = mass;
        m[i + 1][i] = mass;
        h_pos.push((i, 2f64.sqrt()));
    }
    if eps != 0.0 {
        for &(a, wa) in &h_pos {
            for &(b, wb) in &h_pos { m[a][b] += eps * wa * wb; }
        }
    }
    m
}

/// The same matrix with the brane mass on the partner: `eps H^c H^c` (the stake's second amendment). The partner
/// components are the odd indices. Returns `(hh, cc)`, the largest `|element|` of each block of the inverse.
pub fn hh_cc_max_partner(levels: usize, eps: f64) -> Option<(f64, f64)> {
    let mut m = kk_triplet_matrix(levels, 0.0, false);
    let w = 2f64.sqrt();
    for a in 0..levels {
        for b in 0..levels { m[2 * a + 1][2 * b + 1] += eps * w * w; }
    }
    let inv = invert(&m)?;
    let (mut hh, mut cc) = (0.0f64, 0.0f64);
    for (i, r) in inv.iter().enumerate() {
        for (j, v) in r.iter().enumerate() {
            if i % 2 == 0 && j % 2 == 0 { hh = hh.max(v.abs()); }
            if i % 2 == 1 && j % 2 == 1 { cc = cc.max(v.abs()); }
        }
    }
    Some((hh, cc))
}

/// Gauss-Jordan inverse with partial pivoting. `None` for a singular matrix.
pub fn invert(a: &[Vec<f64>]) -> Option<Vec<Vec<f64>>> {
    let n = a.len();
    let mut m: Vec<Vec<f64>> = a
        .iter()
        .enumerate()
        .map(|(i, r)| {
            let mut row = r.clone();
            row.extend((0..n).map(|j| if i == j { 1.0 } else { 0.0 }));
            row
        })
        .collect();
    for c in 0..n {
        let mut p = c;
        for r in (c + 1)..n {
            if m[r][c].abs() > m[p][c].abs() { p = r; }
        }
        if m[p][c].abs() < 1e-300 { return None; }
        m.swap(p, c);
        let pv = m[c][c];
        for j in 0..2 * n { m[c][j] /= pv; }
        for r in 0..n {
            if r == c { continue; }
            let f = m[r][c];
            if f != 0.0 {
                for j in 0..2 * n {
                    let t = m[c][j];
                    m[r][j] -= f * t;
                }
            }
        }
    }
    Some(m.into_iter().map(|r| r[n..].to_vec()).collect())
}

/// The number of massless modes: the dimension minus the numerical rank (tolerance `1e-12` of the largest entry).
pub fn massless_modes(a: &[Vec<f64>]) -> usize {
    let n = a.len();
    let mut m: Vec<Vec<f64>> = a.to_vec();
    let big = m.iter().flatten().fold(0.0f64, |x, y| x.max(y.abs())).max(1e-300);
    let mut rank = 0usize;
    let mut row = 0usize;
    for c in 0..n {
        if row >= n { break; }
        let mut p = row;
        for r in (row + 1)..n {
            if m[r][c].abs() > m[p][c].abs() { p = r; }
        }
        if m[p][c].abs() <= 1e-12 * big { continue; }
        m.swap(p, row);
        for r in (row + 1)..n {
            let f = m[r][c] / m[row][c];
            if f != 0.0 {
                for j in c..n {
                    let t = m[row][j];
                    m[r][j] -= f * t;
                }
            }
        }
        row += 1;
        rank += 1;
    }
    n - rank
}

/// The largest absolute element of the inverse in the `(T_H, Tbar_H)` block (even positions) and in the
/// `(T^c, Tbar^c)` block (odd positions), at `levels` levels. `None` if the matrix is singular.
pub fn hh_cc_max(levels: usize, eps: f64) -> Option<(f64, f64)> {
    let inv = invert(&kk_triplet_matrix(levels, eps, false))?;
    let (mut hh, mut cc) = (0.0f64, 0.0f64);
    for (i, r) in inv.iter().enumerate() {
        for (j, v) in r.iter().enumerate() {
            if i % 2 == 0 && j % 2 == 0 { hh = hh.max(v.abs()); }
            if i % 2 == 1 && j % 2 == 1 { cc = cc.max(v.abs()); }
        }
    }
    Some((hh, cc))
}

/// C5(c): the `(T_H, Tbar_H)` element of the inverse is exactly zero for `N = 1..64` levels.
pub fn c5c_all_levels_zero() -> bool {
    (1..=64usize).all(|n| matches!(hh_cc_max(n, 0.0), Some((hh, _)) if hh == 0.0))
}

// =============================== 7. C6: the Higgsino mass ===============================

/// `(a, b)`: (a) the `H_u H_d` terms allowed in the superpotential under unbroken `Z_4^R` (`R(H_u) = R(H_d) = 0`
/// against the required 2 mod 4); (b) with a constant superpotential `W_0` (charge 2) as the only breaking, the
/// Kahler term `H_u H_d` (required charge 0).
pub fn c6_counts() -> (usize, usize) {
    let r_pair = FIELDS[6].r + FIELDS[7].r;
    let a = usize::from(r_pair.rem_euclid(4) == 2);
    let b = usize::from(r_pair.rem_euclid(4) == 0);
    (a, b)
}

// =============================== 8. the verdicts ===============================

fn miss(s: impl Into<String>) -> Verdict { Verdict::Miss(s.into()) }

/// C1: roots at the median, shortest-tau and lowest-`T_SUSY` representatives and refusals at the longest-tau and
/// highest-`T_SUSY` ones; the fraction of survivors with a root in `[0.70, 0.97]`. `reps_root` is in the order
/// of [`representatives`].
pub fn c1(reps_root: [bool; 5], fraction: f64) -> Verdict {
    let want = [true, true, false, true, false];
    if reps_root != want {
        return miss(format!("MISS-reps: roots {reps_root:?}, staked {want:?}"));
    }
    if fraction >= 0.70 && fraction <= 0.97 { Verdict::Hit } else { miss(format!("MISS-fraction: {fraction:.3} outside [0.70, 0.97]")) }
}

/// C2: at the median survivor under the sharp rule, exactly one level and `ln(M_s/M_c)` in `[0.10, 0.45]`.
pub fn c2(levels: u32, ln_x: f64) -> Verdict {
    if levels == 0 { return miss("MISS-none: no level below the cutoff"); }
    if levels >= 2 { return miss(format!("MISS-long: {levels} levels below the cutoff")); }
    if ln_x >= 0.10 && ln_x <= 0.45 { Verdict::Hit } else { miss(format!("MISS-band: one level, ln x = {ln_x:.4} outside [0.10, 0.45]")) }
}

/// C2b: `alpha_s(M_Z)` solved at `x = 100` in `[0.105, 0.113]`.
pub fn c2b(alpha_s: f64) -> Verdict {
    if alpha_s > 0.113 { miss(format!("MISS-high: alpha_s {alpha_s:.4} above 0.113")) }
    else if alpha_s < 0.105 { miss(format!("MISS-low: alpha_s {alpha_s:.4} below 0.105")) }
    else { Verdict::Hit }
}

/// C3: `M_c` in `[5.5e15, 1.1e16]` and `M_s` in `[7e15, 1.25e16)` at the median survivor, sharp rule.
pub fn c3(m_c: f64, m_s: f64) -> Verdict {
    if m_s >= EPOCH_GEV.0 { return miss(format!("MISS-epoch: M_s {m_s:.3e} at or above {:.2e}", EPOCH_GEV.0)); }
    if m_c >= 5.5e15 && m_c <= 1.1e16 && m_s >= 7.0e15 { Verdict::Hit }
    else { miss(format!("MISS-band: M_c {m_c:.3e}, M_s {m_s:.3e}")) }
}

/// C4: the sharp fraction in `[0.5, 0.9]`, the zeta fraction in `[0.1, 0.5]`, and no `(6,2,2)` vector state
/// nonzero on the horizon wall. Every branch that fails is named.
pub fn c4(frac_sharp: f64, frac_zeta: f64, horizon_even: usize) -> Verdict {
    let mut m: Vec<String> = Vec::new();
    if frac_sharp > 0.9 { m.push(format!("MISS-sharp-high: {frac_sharp:.3}")); }
    if frac_sharp < 0.5 { m.push(format!("MISS-sharp-low: {frac_sharp:.3}")); }
    if frac_zeta > 0.5 { m.push(format!("MISS-zeta-high: {frac_zeta:.3}")); }
    if frac_zeta < 0.1 { m.push(format!("MISS-zeta-low: {frac_zeta:.3}")); }
    if horizon_even != 0 { m.push(format!("MISS-horizon: {horizon_even} gauge states nonzero on the horizon wall")); }
    if m.is_empty() { Verdict::Hit } else { miss(m.join("; ")) }
}

/// C5: 54 flavour monomials of 7 field types, none baryon-violating, none `H_u H_d`; zero bilinear-`H^c`
/// monomials; the `(T_H, Tbar_H)` element zero at every truncation.
pub fn c5(z: &MonomialCount, bilinear_hc: usize, hh_zero: bool) -> Verdict {
    let ok = z.total == 54 && z.types.len() == 7 && z.b_violating == 0 && z.hu_hd == 0 && bilinear_hc == 0 && hh_zero;
    if ok { Verdict::Hit } else {
        miss(format!("MISS-count: {} monomials of {} types, {} baryon-violating, {} H_u H_d, {} bilinear-H^c, (T_H, Tbar_H) zero: {}",
            z.total, z.types.len(), z.b_violating, z.hu_hd, bilinear_hc, hh_zero))
    }
}

/// C6: the counts `(0, 1)`.
pub fn c6(a: usize, b: usize) -> Verdict {
    if (a, b) == (0, 1) { Verdict::Hit } else { miss(format!("MISS-count: ({a}, {b}) against (0, 1)")) }
}
