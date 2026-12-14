//! LORENTZ-3C route R (amendment 3): X_j = -[ (2 pi)^-3 PV Int_F g_j(l) d^3 l + 1/(24 pi^2) ] over the first band F = {s(l) > 0, component of 0},
//! s(l) = (1/2) Re tr U_beat(l/2),  g_j(l) = (1/2) tr d_Z Sigma(Z,0;l)|_{Z=1} + Re[(i/J) d_{p_j} c_j(1,p;l)]_{p=0},  c_j = (1/2) tr(sigma_j Sigma).
//! Written without being built or run. Modes (argv; `<name>` is a beat of BEAT-SURVEY-2: P Pmirror b1 b2 d6 d7 d9 PP e2 e4 PPrev S control; no name is P):
//!   rg1 [name]                  g_j at 100 fixed LCG points (and the derivative self-check at 10 of them)
//!   pt [name]                   stdin lines `l0 l1 l2 z p0 p1 p2` -> the 8 half-trace numbers (Re, Im of (1/2)tr(sigma_i Sigma), i = 0..3) at %.17e
//!   test [name]                 G-F and G-test (`gates <name> --only G-F,G-test`)
//!   run <1|2|3|4|5> [name]      the formula (level 5: PRICE-FORM-1): PV integral, X_j, volume of F, the quadrupole consistency integral, the dropped-core estimate, E2 (and G-P on P)
//!   gates <name> [--only G-L,G-D,...] [--pchange x]   every gate of BEAT_SURVEY2_STAKE.md for the beat, `GATE <tag> PASS|FAIL <detail>` lines
//!   table <dir>                 reads <name>_L<level>.txt (the `run` output) and <name>_gates.txt (the `gates` output) from <dir>: outcomes and the branch
//!   ladder <mu> <level> [name]  the finite-regulator consistency check
//!   price <sub>                 PRICE-FORM-1's main test: gates, plants, G-CAL, FP, FP-dir and the read (see the section's header)
//! Any mode takes `--plant <name>` (BEAT_SURVEY2_CODE_NOTES.md lists them). The words `rev` and `mirror` of amendment 4 still work.
//!
//! BEAT-SURVEY-2 generalisation. `N = frame_blocks(list).len()`, `J` = the per-axis sum of `alpha` (asserted equal on the axes) replace the
//! 3 of beat P in `steps`, in the divisor of `B_j` and in `Z = exp(-N mu)`; `R_IN` is 0.9 x the minimum first-fold radius of a ray scan,
//! except on P and the d family (and the old `rev`), which keep `R_IN = 1.0` by an explicit branch; the fold scan is capped at 2 pi.
//! On P every constant is the old one, so its arithmetic is bitwise the old arithmetic.
//!
//! QUADRATURE (all on the beat list, photon W, the one integrand sigma_total_band):
//!  * Partition of unity (the retired patch variant, kept as `gen_points_patches`).
//!  * Main part, inner ball r < R_IN: spherical shells, r on a log mesh (Gauss-Legendre panels of width 1, 1/2, 1/4 in ln r from RMIN = 1e-6),
//!    directions on the six pyramids of the cube, dyadic toward the six axis directions. Each shell integrates the l = 2 quadrupole
//!    (1/4)(r^2 - 3 l_j^2)/r^5 to rounding BEFORE the radial integral (the PV is a spherical exclusion).
//!    Dropped core: r < RMIN, estimated by (shell [RMIN, 7.39 RMIN])/6.39, printed as `dropped core`.
//!  * Main part, wedge R_IN < r < R(n): R(n) = first zero of s on the ray (scan 0.01, bisection to 1e-14); radial panels dyadic toward the fold.

#![allow(dead_code, unused_imports)]

use holon_unify::lorentz::{gauss_legendre, C, M2};
use holon_unify::lorentz3::*;
use std::f64::consts::PI;
use std::io::Read;

pub const RMIN: f64 = 1e-6;
/// the retired patch variant only (BEAT_SURVEY2 stake, Code owed item 6); production `gen_points` does not read them
pub const RHO1: f64 = 0.08;
pub const RHO_C: f64 = 0.25;
/// Patch radii if the retired variant is revived: scaled by `min(1, 3/J)` (scale 1, so the constants themselves, for `J <= 3`, P included).
#[allow(dead_code)]
pub fn patch_radii(j: f64) -> (f64, f64) {
    let s = (3.0 / j).min(1.0);
    (RHO1 * s, RHO_C * s)
}
pub fn nthreads() -> usize {
    std::env::var("LORENTZ3C_THREADS").ok().and_then(|v| v.parse().ok()).unwrap_or(16)
}

// ---------------------------------------------------------------- the beat, its tier, its plants

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Tier {
    Fine,
    Coarse,
}

/// One switch per row of the stake's Plants table: it re-installs the old value or the fault. All false is the production evaluator.
#[derive(Clone, Copy, Default, Debug)]
pub struct Plants {
    pub broken_reversal: bool,
    pub control_covariant: bool,
    pub vj3: bool,
    pub div3: bool,
    pub steps_n3: bool,
    pub rin1: bool,
    pub cut112: bool,
    pub cap06: bool,
    pub split_bad: bool,
    pub split_merge: bool,
    pub table_frames: bool,
    // PRICE-FORM-1 plants (stake, "Plants for the main test"; amendment 1 section 3): M1 one direction cell dropped at level 5; M2 level(5) on the
    // catch-all; M3 level 5's wedge depth left at 15; M4 level 5's u edges misnumbered; M5 dir_rule's catch-all (18, 6); M6 an FP path that
    // ignores the decoupled settings; P11 the census's plant 11 (X_1 raised by 2e-7 at level 5, read by G-AX5)
    pub pf_m1: bool,
    pub pf_m2: bool,
    pub pf_m3: bool,
    pub pf_m4: bool,
    pub pf_m5: bool,
    pub pf_m6: bool,
    pub pf_p11: bool,
}
pub const PLANT_NAMES: [&str; 11] = ["broken_reversal", "control_covariant", "vj3", "div3", "steps_n3", "rin1", "cut112", "cap06", "split_bad", "split_merge", "table_frames"];
pub fn plants_from(name: Option<&str>) -> Plants {
    let mut p = Plants::default();
    match name {
        None => {}
        Some("broken_reversal") => p.broken_reversal = true,
        Some("control_covariant") => p.control_covariant = true,
        Some("vj3") => p.vj3 = true,
        Some("div3") => p.div3 = true,
        Some("steps_n3") => p.steps_n3 = true,
        Some("rin1") => p.rin1 = true,
        Some("cut112") => p.cut112 = true,
        Some("cap06") => p.cap06 = true,
        Some("split_bad") => p.split_bad = true,
        Some("split_merge") => p.split_merge = true,
        Some("table_frames") => p.table_frames = true,
        Some("M1") => p.pf_m1 = true,
        Some("M2") => p.pf_m2 = true,
        Some("M3") => p.pf_m3 = true,
        Some("M4") => p.pf_m4 = true,
        Some("M5") => p.pf_m5 = true,
        Some("M6") => p.pf_m6 = true,
        Some("P11") => p.pf_p11 = true,
        Some(x) => panic!("unknown plant {x}; known: {:?} and the PRICE-FORM-1 plants M1 to M6, P11", PLANT_NAMES),
    }
    p
}
/// The gates a plant must make fail (those this binary can evaluate), and whether they must be the ONLY failures.
pub fn plant_expect(p: &str) -> (&'static [&'static str], bool) {
    match p {
        "broken_reversal" => (&["G-screw"], false), // and G-P, read from `run` (S1 compare printed there)
        "control_covariant" => (&["G-screw"], false), // then E2, printed by `run`
        "vj3" | "div3" => (&["G-L"], false),
        "steps_n3" => (&["G-N"], false),
        "rin1" => (&["G-F"], false),
        "cut112" => (&["G-F", "G-test"], false), // gate 0 inside G-F and gate A inside G-test
        "cap06" => (&["G-F"], false),
        "split_bad" => (&["G-U"], false),
        "split_merge" => (&["G-V"], true), // "and nothing else"
        "table_frames" => (&["G-table"], false),
        _ => (&[], false),
    }
}

pub const BEATS: [&str; 13] = ["P", "Pmirror", "b1", "b2", "d6", "d7", "d9", "PP", "e2", "e4", "PPrev", "S", "control"];
pub fn is_beat_name(w: &str) -> bool {
    BEATS.contains(&w) || is_census_name(w)
}
/// WORLDS-CENSUS-1 names: `<C|R>c<hex>o<n>` (a world of the census) and `NUc<hex>` (a cut in frame 0 only, the shift lemma's test).
pub fn is_census_name(w: &str) -> bool {
    World::parse(w).is_some() || nu_mask(w).is_some()
}
pub fn nu_mask(w: &str) -> Option<u8> {
    let h = w.strip_prefix("NUc")?;
    let m = u8::from_str_radix(h, 16).ok()?;
    if h.len() == 2 && m <= 0x7f { Some(m) } else { None }
}
/// Tier of a beat (the stake's bar table). b2 and control are fine.
pub fn tier_of(name: &str) -> Tier {
    match name {
        "b1" | "PP" | "e4" | "PPrev" | "S" => Tier::Coarse,
        _ => Tier::Fine,
    }
}
/// Covariant by construction (the candidates table; G-screw checks it). The non-covariant lists are e2, e4, PPrev, S, control.
pub fn covariant_of(name: &str) -> bool {
    !matches!(name, "e2" | "e4" | "PPrev" | "S" | "control") && nu_mask(name).is_none()
}
/// Beats that keep P's constants (`R_IN = 1.0`) by an explicit branch: P, the d family (same `U`, same photon, same first band) and the old `rev`.
pub fn keeps_p_constants(name: &str) -> bool {
    // WORLDS-CENSUS-1: every census world (and the shift lemma's test lists) keeps P's R_IN = 1.0 and P's first band F, by name
    matches!(name, "P" | "d6" | "d7" | "d9" | "rev") || is_census_name(name)
}

pub struct Ctx {
    pub list: Vec<Sub>,
    pub po: PlantOpts,
    pub name: String,
    /// number of frames: `frame_blocks(list).len()`
    pub n: usize,
    /// hop weight per axis over the beat (the per-axis sum of `alpha`, equal on the axes)
    pub j: f64,
    /// radius of the inner ball (P: 1.0)
    pub r_in: f64,
    /// shell cut of the gate-A indicator (infinity: the measured maximum fold radius is used; the plant `cut112` sets 1.12)
    pub cut: f64,
    /// number of 0.01 steps of the fold search from `r_in` (cap 2 pi; the plant `cap06` sets 60, the old 0.6)
    pub scan_steps: usize,
    pub tier: Tier,
    pub covariant: bool,
    pub pl: Plants,
    /// P's observed change on the surface-peak tests (for the fine-tier bar of the other beats)
    pub pchange: Option<f64>,
    /// the plant switch given on the command line, if any
    pub plant: Option<String>,
}

pub struct Pt {
    pub l: [f64; 3],
    pub w: f64,
    /// 1: inner core shell used for the dropped-core estimate; 2: wedge point (R_IN < r < R(n)); 0: other inner points
    pub tag: u8,
}

pub struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
    /// a unit vector, uniform enough on the sphere (rejection from the cube)
    fn dir(&mut self) -> [f64; 3] {
        loop {
            let v = [self.s(1.0), self.s(1.0), self.s(1.0)];
            let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            if n > 0.2 && n <= 1.0 {
                return [v[0] / n, v[1] / n, v[2] / n];
            }
        }
    }
}

pub fn nrm3(v: [f64; 3]) -> f64 {
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt()
}
pub fn unit3(v: [f64; 3]) -> [f64; 3] {
    let n = nrm3(v);
    [v[0] / n, v[1] / n, v[2] / n]
}
pub fn cross3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
pub fn tangent_basis(n: [f64; 3]) -> ([f64; 3], [f64; 3]) {
    let a = if n[0].abs() < 0.9 { [1.0, 0.0, 0.0] } else { [0.0, 1.0, 0.0] };
    let e1 = unit3(cross3(n, a));
    let e2 = cross3(n, e1);
    (e1, e2)
}
pub fn fib_dirs(m: usize) -> Vec<[f64; 3]> {
    let ga = PI * (3.0 - 5.0f64.sqrt());
    (0..m)
        .map(|i| {
            let z = 1.0 - (2.0 * i as f64 + 1.0) / m as f64;
            let r = (1.0 - z * z).max(0.0).sqrt();
            let ph = ga * i as f64;
            [r * ph.cos(), r * ph.sin(), z]
        })
        .collect()
}
/// The six axes, the eight diagonals, the twelve edge directions, and 4000 LCG directions (the old gate 0's sample).
pub fn probe_dirs() -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for a in 0..3 {
        for sg in [1.0, -1.0] {
            let mut e = [0.0; 3];
            e[a] = sg;
            v.push(e);
        }
    }
    let s3 = 1.0 / 3.0f64.sqrt();
    for sx in [-1.0, 1.0] {
        for sy in [-1.0, 1.0] {
            for sz in [-1.0, 1.0] {
                v.push([sx * s3, sy * s3, sz * s3]);
            }
        }
    }
    let s2 = 1.0 / 2.0f64.sqrt();
    for (a, b) in [(0usize, 1usize), (1, 2), (0, 2)] {
        for sa in [-1.0, 1.0] {
            for sb in [-1.0, 1.0] {
                let mut e = [0.0; 3];
                e[a] = sa * s2;
                e[b] = sb * s2;
                v.push(e);
            }
        }
    }
    let mut g = Lcg(0x7e57);
    for _ in 0..4000 {
        v.push(g.dir());
    }
    v
}

// ---------------------------------------------------------------- the integrand

pub fn sig(ctx: &Ctx, z: f64, p: [f64; 3], l: [f64; 3]) -> M2 {
    sigma_total_band(&ctx.list, z, p, l, &ctx.po)
}
pub fn half_tr(m: M2) -> C {
    m.tr() * C::new(0.5, 0.0)
}
pub fn comp(m: M2, i: usize) -> C {
    // (1/2) tr(sigma_i m), i = 0 is the identity
    let b = if i == 0 { M2::id() } else { M2::sigma(i - 1) };
    half_tr(b.mul(m))
}
pub fn sval(ctx: &Ctx, l: [f64; 3]) -> f64 {
    vs_of(walk_matrix(&ctx.list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]])).1
}
pub fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    // fourth-order central difference: (-f(2h) + 8 f(h) - 8 f(-h) + f(-2h)) / 12h
    (fm2 - fp2 + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 * h))
}

/// Steps (comment = justification). Z: Sigma is analytic in Z near 1 away from the resonance (c_part, c_hole are rational in Z e^{+-i w_B}; the closed forms are algebraic
/// identities, so Z > 1 is as valid as Z < 1 and the stencil is symmetric); its nearest singularity in x = -ln Z is at distance rho_res = min(t, 2 pi - t), t = N w_B + Omega_electron,
/// `N = frame_blocks(list).len()` (P: 3; the plant `steps_n3` leaves the 3 in place). h_Z = 0.01 rho_res: the truncation error of the 5-point rule is (h/rho_res)^4/30 ~ 3e-10
/// relative, roundoff ~ 1e-16 / 0.01 relative. p_j: the electron cone has radius |v(k)| = vn; h_p = 0.01 min(vn, rho_res). `fac` scales both steps (self-check).
pub fn steps(ctx: &Ctx, l: [f64; 3], fac: f64) -> (f64, f64) {
    let nn = if ctx.pl.steps_n3 { 3.0 } else { ctx.n as f64 };
    let wb = nn * photon_w_band(&ctx.list, l);
    let m = walk_matrix(&ctx.list, [-l[0], -l[1], -l[2]]);
    let (v, _) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let t = wb + omega_of(m);
    let rho = t.min(2.0 * PI - t).max(0.0);
    let hz = (0.01 * rho).clamp(1e-13, 0.02) * fac;
    let hp = (0.01 * vn.min(rho)).clamp(1e-12, 0.02) * fac;
    (hz, hp)
}

/// (A part, [B_j]) with g_j = A + B_j: A = Re (1/2) tr d_Z Sigma at Z = 1 (p = 0), B_j = Re[(i/J) d_{p_j} c_j] = -Im(d_{p_j} c_j)/J (v_j = J p_j exactly at the node;
/// P: J = 3). The plants `vj3` and `div3` leave the 3 in place (the same number at P; they differ only in where the stake names the 3).
pub fn derivative(ctx: &Ctx, l: [f64; 3], fac: f64) -> (f64, [f64; 3]) {
    let (hz, hp) = steps(ctx, l, fac);
    let bdiv = if ctx.pl.vj3 || ctx.pl.div3 { 3.0 } else { ctx.j };
    let fz = |z: f64| half_tr(sig(ctx, z, [0.0; 3], l));
    let dz = st5(fz(1.0 + 2.0 * hz), fz(1.0 + hz), fz(1.0 - hz), fz(1.0 - 2.0 * hz), hz);
    let mut b = [0.0; 3];
    for j in 0..3 {
        let fc = |p: f64| {
            let mut pv = [0.0; 3];
            pv[j] = p;
            comp(sig(ctx, 1.0, pv, l), j + 1)
        };
        let dc = st5(fc(2.0 * hp), fc(hp), fc(-hp), fc(-2.0 * hp), hp);
        b[j] = -dc.im / bdiv;
    }
    (dz.re, b)
}
pub fn g_all(ctx: &Ctx, l: [f64; 3]) -> [f64; 3] {
    let (a, b) = derivative(ctx, l, 1.0);
    [a + b[0], a + b[1], a + b[2]]
}
/// one-sided check of the Z derivative from Z <= 1 only (backward 5-point stencil)
pub fn dz_backward(ctx: &Ctx, l: [f64; 3], h: f64) -> f64 {
    let f = |k: f64| half_tr(sig(ctx, 1.0 - k * h, [0.0; 3], l));
    ((f(0.0).scale(25.0) - f(1.0).scale(48.0) + f(2.0).scale(36.0) - f(3.0).scale(16.0) + f(4.0).scale(3.0)).scale(1.0 / (12.0 * h))).re
}
pub fn selfcheck(ctx: &Ctx) {
    let mut g = Lcg(0x5e1f);
    println!("self-check of the derivatives at 10 points of the cube [-0.55, 0.55]^3 (steps h and h/2; backward one-sided Z derivative); G-D (`gates`) samples the beat's own F:");
    for _ in 0..10 {
        let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
        let (a1, b1) = derivative(ctx, l, 1.0);
        let (a2, b2) = derivative(ctx, l, 0.5);
        let (hz, _) = steps(ctx, l, 1.0);
        let ab = dz_backward(ctx, l, 0.5 * hz);
        let rel = |x: f64, y: f64| (x - y).abs() / (x.abs().max(y.abs()).max(1e-300));
        println!("  l=({:+.4},{:+.4},{:+.4})  A={:+.12e}  relA(h,h/2)={:.1e}  relA(central,one-sided)={:.1e}  B=({:+.6e},{:+.6e},{:+.6e})  relB(h,h/2)={:.1e},{:.1e},{:.1e}",
            l[0], l[1], l[2], a1, rel(a1, a2), rel(a1, ab), b1[0], b1[1], b1[2], rel(b1[0], b2[0]), rel(b1[1], b2[1]), rel(b1[2], b2[2]));
    }
}

// ---------------------------------------------------------------- the region and the partition of unity

pub fn centres(j: f64) -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for a in 0..3 {
        for s in [1.0, -1.0] {
            let mut c = [0.0; 3];
            c[a] = s * PI / j;
            v.push(c);
        }
    }
    v
}
pub fn hfun(t: f64) -> f64 {
    if t > 0.0 { (-1.0 / t).exp() } else { 0.0 }
}
pub fn chi(d: f64, rho1: f64, rho_c: f64) -> f64 {
    let x = (d - rho1) / (rho_c - rho1);
    if x <= 0.0 {
        1.0
    } else if x >= 1.0 {
        0.0
    } else {
        let (a, b) = (hfun(x), hfun(1.0 - x));
        1.0 - a / (a + b)
    }
}
pub fn chi_tot(cs: &[[f64; 3]], l: [f64; 3], rho1: f64, rho_c: f64) -> f64 {
    cs.iter().map(|c| chi(((l[0] - c[0]).powi(2) + (l[1] - c[1]).powi(2) + (l[2] - c[2]).powi(2)).sqrt(), rho1, rho_c)).sum()
}
/// first zero of s on the ray r n from `r_in` (R_IN is assumed inside; G-F checks it); NaN if the scan (`scan_steps` steps of 0.01 from R_IN) finds none
pub fn fold_radius(ctx: &Ctx, n: [f64; 3]) -> f64 {
    let sv = |r: f64| sval(ctx, [r * n[0], r * n[1], r * n[2]]);
    let (mut lo, mut hi) = (ctx.r_in, ctx.r_in);
    let mut found = false;
    for _ in 0..ctx.scan_steps {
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
        if sv(m) > 0.0 { lo = m } else { hi = m }
        if hi - lo < 1e-14 {
            break;
        }
    }
    0.5 * (lo + hi)
}
/// first zero of s on the ray from the origin (scan 0.01 up to the cap 2 pi, bisection to 1e-14): the ray scan that fixes `R_IN`
pub fn first_zero(ctx: &Ctx, n: [f64; 3]) -> f64 {
    let sv = |r: f64| sval(ctx, [r * n[0], r * n[1], r * n[2]]);
    let (mut lo, mut hi) = (0.0f64, 0.0f64);
    let mut found = false;
    for _ in 0..((2.0 * PI) / 0.01).ceil() as usize {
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
        if sv(m) > 0.0 { lo = m } else { hi = m }
        if hi - lo < 1e-14 {
            break;
        }
    }
    0.5 * (lo + hi)
}
/// minimum and maximum first-fold radius over the probe rays and 6000 Fibonacci rays, and the number of rays with no zero below 2 pi
pub fn first_fold_range(ctx: &Ctx) -> (f64, f64, usize) {
    let mut dirs = probe_dirs();
    dirs.extend(fib_dirs(6000));
    let (mut lo, mut hi, mut bad) = (f64::INFINITY, 0.0f64, 0usize);
    for n in dirs {
        let r = first_zero(ctx, n);
        if r.is_finite() {
            lo = lo.min(r);
            hi = hi.max(r);
        } else {
            bad += 1;
        }
    }
    (lo, hi, bad)
}
pub fn fold_along(ctx: &Ctx, c: [f64; 3], w: [f64; 3], rmax: f64) -> f64 {
    let sv = |r: f64| sval(ctx, [c[0] + r * w[0], c[1] + r * w[1], c[2] + r * w[2]]);
    if sv(rmax) > 0.0 {
        return rmax;
    }
    let (mut lo, mut hi) = (0.0, rmax);
    for _ in 0..80 {
        let m = 0.5 * (lo + hi);
        if sv(m) > 0.0 { lo = m } else { hi = m }
        if hi - lo < 1e-14 {
            break;
        }
    }
    0.5 * (lo + hi)
}
/// indicator of F for gate A: inside `r_in` yes, beyond `rcut` no (the measured maximum fold radius, or the plant's 1.12), else bisection
pub fn in_f(ctx: &Ctx, l: [f64; 3], rcut: f64) -> bool {
    let r = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
    if r < ctx.r_in {
        return true;
    }
    if r > rcut {
        return false;
    }
    let rf = fold_radius(ctx, [l[0] / r, l[1] / r, l[2] / r]);
    r < rf
}

// ---------------------------------------------------------------- the point set

pub struct Lv {
    pub nth: usize,
    pub panel: f64,
    pub ng: usize,
    pub nw: usize,
    pub npr: usize,
    pub npx: usize,
    pub npphi: usize,
}
pub fn level(k: usize) -> Lv {
    match k {
        1 => Lv { nth: 12, panel: 1.0, ng: 8, nw: 6, npr: 6, npx: 8, npphi: 16 },
        2 => Lv { nth: 18, panel: 0.5, ng: 8, nw: 8, npr: 8, npx: 12, npphi: 24 },
        3 => Lv { nth: 26, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
        // PRICE-FORM-1 level 5 (stake, "Level 5, defined now"): the key `nth 42` maps to dyadic depth `m = 18`, `ng 6` in `dir_m_ng`;
        // inner panel 0.25 and `R_IN` as at levels 3 and 4. Levels 3, 4, 5 are one sequence in `m = 12, 15, 18`.
        5 => Lv { nth: 42, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
        // PRICE-FORM-1 level 6 (amendment 1 (b), unconditional by amendment 2): `nth 50` -> `m = 21`, `ng 6`
        6 => Lv { nth: 50, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
        _ => Lv { nth: 34, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
    }
}
/// `level` with the PRICE-FORM-1 plant M2: `level(5)` left on the catch-all (level 4's rule, the code before the stake).
pub fn level_pl(k: usize, pl: &Plants) -> Lv {
    if pl.pf_m2 && k == 5 {
        return level(4);
    }
    level(k)
}
pub fn sphere_rule(nth: usize) -> Vec<([f64; 3], f64)> {
    let (x, w) = gauss_legendre(nth);
    let nph = 2 * nth;
    let mut v = Vec::new();
    for i in 0..nth {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.5) / nph as f64;
            v.push(([st * ph.cos(), st * ph.sin(), x[i]], w[i] * 2.0 * PI / nph as f64));
        }
    }
    v
}
/// Dyadic panel edges on [0, 1] graded toward 0: 0, 2^-m, ..., 1/2, 1.
pub fn dyadic(m: usize) -> Vec<f64> {
    let mut e = vec![0.0];
    for i in (0..=m).rev() {
        e.push(0.5f64.powi(i as i32));
    }
    e
}

/// The direction rule of `gen_points` (moved out of it verbatim): the 18 pyramid grids `(n, solid-angle weight)`, the dyadic edges, the panel rule.
pub struct Rule {
    dirs: Vec<([f64; 3], f64)>,
    ed: Vec<f64>,
    xg: Vec<f64>,
    wg: Vec<f64>,
}
/// The direction rule's `(dyadic depth m, Gauss order ng)` by `nth`. PRICE-FORM-1 adds the key 42 (level 5, `m = 18`). The plant M5
/// edits the catch-all to `(18, 6)`, so level 4 silently becomes level 5 (G-OLD convicts it).
pub fn dir_m_ng(nth: usize, catch18: bool) -> (usize, usize) {
    match nth {
        12 => (6usize, 4usize),
        18 => (9, 5),
        26 => (12, 6),
        42 => (18, 6),
        50 => (21, 6),
        _ => {
            if catch18 { (18, 6) } else { (15, 6) }
        }
    }
}
pub fn dir_rule(lv: &Lv) -> Rule {
    let (m, ng) = dir_m_ng(lv.nth, false);
    dir_rule_mn(m, ng, false, false)
}
/// One-dimensional graded rule on [-1, 1] with dyadic depth `m`, order `ng`: `(node, weight, panel lower edge, panel upper edge)`, the edges unsigned.
/// The plant M4 misnumbers the edges `2^-i` (i >= 1) as `2^-(i+1)` (same count, every inner panel shifted by one).
pub fn rule_1d(m: usize, ng: usize, shift: bool) -> Vec<(f64, f64, f64, f64)> {
    let (xg, wg) = gauss_legendre(ng);
    let mut ed = dyadic(m);
    if shift {
        let k = ed.len();
        for e in ed.iter_mut().take(k - 1).skip(1) {
            *e *= 0.5;
        }
    }
    let mut uw = Vec::new();
    for sg in [-1.0, 1.0] {
        for i in 0..ed.len() - 1 {
            let (a, b) = (ed[i], ed[i + 1]);
            for q in 0..ng {
                uw.push((sg * (0.5 * (xg[q] + 1.0) * (b - a) + a), 0.5 * (b - a) * wg[q], a, b));
            }
        }
    }
    uw
}
/// The direction on the pyramid `(a, sg)` at `(u, v)` and its solid-angle weight (the formula of the rule, shared with G-SUB).
pub fn pyramid_dir(a: usize, sg: f64, u: f64, wu: f64, v: f64, wv: f64) -> ([f64; 3], f64) {
    let mut e = [0.0; 3];
    e[a] = sg;
    e[(a + 1) % 3] = u;
    e[(a + 2) % 3] = v;
    let nn = (1.0 + u * u + v * v).sqrt();
    ([e[0] / nn, e[1] / nn, e[2] / nn], wu * wv / (nn * nn * nn))
}
/// The direction rule at depth `m`, order `ng`. `drop_cell` is the plant M1 (the panel pair `u, v in [1/2, 1]` on the pyramid `+e_0` left out);
/// `shift_u` is the plant M4 (the `u` edges misnumbered; `v` keeps the true edges).
pub fn dir_rule_mn(m: usize, ng: usize, drop_cell: bool, shift_u: bool) -> Rule {
    let (xg, wg) = gauss_legendre(ng);
    let ed = dyadic(m);
    let uw = rule_1d(m, ng, shift_u);
    let vw = rule_1d(m, ng, false);
    let dirs: Vec<([f64; 3], f64)> = {
        let mut d = Vec::new();
        for a in 0..3 {
            for sg in [-1.0, 1.0] {
                for &(u, wu, ua, _) in &uw {
                    for &(v, wv, va, _) in &vw {
                        if drop_cell && a == 0 && sg > 0.0 && u > 0.0 && v > 0.0 && ua == 0.5 && va == 0.5 {
                            continue;
                        }
                        d.push(pyramid_dir(a, sg, u, wu, v, wv));
                    }
                }
            }
        }
        d
    };
    Rule { dirs, ed, xg, wg }
}

/// The point set's settings, the direction rule and the radial rules decoupled (PRICE-FORM-1, code owed for FP and FP-dir).
/// `spec_of` couples them as `gen_points` always did: one `ng` (from the direction rule) for the direction panels, the inner log panels and the
/// wedge panels, and the wedge's dyadic depth equal to the directions'.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Spec {
    pub m_dir: usize,
    pub ng_dir: usize,
    pub panel: f64,
    pub ng_in: usize,
    pub m_wedge: usize,
    pub ng_wedge: usize,
    /// plant M1
    pub drop_cell: bool,
    /// plant M4
    pub shift_u: bool,
}
pub fn spec_of(lv: &Lv, pl: &Plants) -> Spec {
    let (m, ng) = dir_m_ng(lv.nth, pl.pf_m5);
    // plant M3: at level 5 the wedge's depth left at 15 while the directions go to 18
    let m_wedge = if pl.pf_m3 && m == 18 { 15 } else { m };
    Spec { m_dir: m, ng_dir: ng, panel: lv.panel, ng_in: ng, m_wedge, ng_wedge: ng, drop_cell: pl.pf_m1 && m == 18, shift_u: pl.pf_m4 && m == 18 }
}
/// A decoupled spec (FP, FP-dir, G-FP, G-CAL). The plant M6 ignores the decoupling: radial `ng` and wedge depth from the direction rule.
pub fn spec_dec(m_dir: usize, ng_dir: usize, panel: f64, ng_in: usize, m_wedge: usize, ng_wedge: usize, pl: &Plants) -> Spec {
    if pl.pf_m6 {
        return Spec { m_dir, ng_dir, panel, ng_in: ng_dir, m_wedge: m_dir, ng_wedge: ng_dir, drop_cell: false, shift_u: false };
    }
    Spec { m_dir, ng_dir, panel, ng_in, m_wedge, ng_wedge, drop_cell: false, shift_u: false }
}
/// The inner radial rule in `u = ln r` from `RMIN` to `R_IN`: `(r, weight r^3 du)`.
pub fn inner_rule(r_in: f64, panel: f64, ng: usize) -> Vec<(f64, f64)> {
    let (xg, wg) = gauss_legendre(ng);
    let (u0, u1) = (RMIN.ln(), r_in.ln());
    let npan = ((u1 - u0) / panel).ceil() as usize;
    let mut rin: Vec<(f64, f64)> = Vec::new();
    for ip in 0..npan {
        let a = u0 + (u1 - u0) * ip as f64 / npan as f64;
        let b = u0 + (u1 - u0) * (ip + 1) as f64 / npan as f64;
        for q in 0..xg.len() {
            let u = 0.5 * (xg[q] + 1.0) * (b - a) + a;
            let r = u.exp();
            rin.push((r, 0.5 * (b - a) * wg[q] * r * r * r));
        }
    }
    rin
}
/// The radial rules of a spec: the inner rule, the wedge's dyadic edges and its Gauss rule.
pub struct Radial {
    pub rin: Vec<(f64, f64)>,
    pub ed: Vec<f64>,
    pub xg: Vec<f64>,
    pub wg: Vec<f64>,
}
pub fn radial_of(ctx: &Ctx, s: &Spec) -> Radial {
    let (xg, wg) = gauss_legendre(s.ng_wedge);
    Radial { rin: inner_rule(ctx.r_in, s.panel, s.ng_in), ed: dyadic(s.m_wedge), xg, wg }
}
/// Every point on the ray `n` (solid-angle weight `wo`): the inner shells, then the wedge toward the fold. `gen_points` and the streaming sum both use it.
pub fn ray_points(ctx: &Ctx, n: [f64; 3], wo: f64, rd: &Radial, emit: &mut dyn FnMut(Pt)) {
    for &(r, wr) in rd.rin.iter() {
        emit(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * wr, tag: if r < 8e-6 { 1 } else { 0 } });
    }
    let rf = fold_radius(ctx, n);
    assert!(rf.is_finite(), "gen_points: the fold search returned NaN on the ray {n:?} (R_IN {}, scan steps {})", ctx.r_in, ctx.scan_steps);
    let len = rf - ctx.r_in;
    let ed = &rd.ed;
    for i in 0..ed.len() - 1 {
        let (a, b) = (ed[i] * len, ed[i + 1] * len);
        for q in 0..rd.xg.len() {
            let x = 0.5 * (rd.xg[q] + 1.0) * (b - a) + a;
            let r = rf - x;
            emit(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * 0.5 * (b - a) * rd.wg[q] * r * r, tag: 2 });
        }
    }
}
/// The point set of a spec, held in memory (as `gen_points` always held it).
pub fn gen_points_spec(ctx: &Ctx, s: &Spec) -> Vec<Pt> {
    let dirs = dir_rule_mn(s.m_dir, s.ng_dir, s.drop_cell, s.shift_u).dirs;
    let rd = radial_of(ctx, s);
    let chunk = ((dirs.len() + nthreads() - 1) / nthreads()).max(1);
    let mut parts: Vec<Vec<Pt>> = (0..dirs.len().div_ceil(chunk)).map(|_| Vec::new()).collect();
    std::thread::scope(|sc| {
        for (ch, out) in dirs.chunks(chunk).zip(parts.iter_mut()) {
            let rd = &rd;
            sc.spawn(move || {
                for &(n, wo) in ch {
                    ray_points(ctx, n, wo, rd, &mut |p| out.push(p));
                }
            });
        }
    });
    parts.into_iter().flatten().collect()
}
/// The point set of a spec summed as it is generated (nothing held): `(total, tag-1 part, tag-2 part, number of points, number of directions)`.
pub fn stream_sum(ctx: &Ctx, s: &Spec, f: &(dyn Fn([f64; 3], u8) -> [f64; 8] + Sync)) -> ([f64; 8], [f64; 8], [f64; 8], usize, usize) {
    let dirs = dir_rule_mn(s.m_dir, s.ng_dir, s.drop_cell, s.shift_u).dirs;
    let rd = radial_of(ctx, s);
    let chunk = ((dirs.len() + nthreads() - 1) / nthreads()).max(1);
    let mut res = vec![([0.0f64; 8], [0.0f64; 8], [0.0f64; 8], 0usize); dirs.len().div_ceil(chunk)];
    std::thread::scope(|sc| {
        for (ch, out) in dirs.chunks(chunk).zip(res.iter_mut()) {
            let rd = &rd;
            sc.spawn(move || {
                let (mut tot, mut inn, mut shell, mut np) = ([0.0f64; 8], [0.0f64; 8], [0.0f64; 8], 0usize);
                for &(n, wo) in ch {
                    ray_points(ctx, n, wo, rd, &mut |p| {
                        let v = f(p.l, p.tag);
                        for k in 0..8 {
                            tot[k] += p.w * v[k];
                            if p.tag == 1 {
                                inn[k] += p.w * v[k];
                            }
                            if p.tag == 2 {
                                shell[k] += p.w * v[k];
                            }
                        }
                        np += 1;
                    });
                }
                *out = (tot, inn, shell, np);
            });
        }
    });
    let (mut tot, mut inn, mut shell, mut np) = ([0.0f64; 8], [0.0f64; 8], [0.0f64; 8], 0usize);
    for (t, i, o, n) in res {
        for k in 0..8 {
            tot[k] += t[k];
            inn[k] += i[k];
            shell[k] += o[k];
        }
        np += n;
    }
    (tot, inn, shell, np, dirs.len())
}

/// The point set (the lead's rule, replacing the partition-of-unity patches, which did not pass gate B). Directions on the six
/// pyramids of the cube, `n ~ sigma e_a + u e_b + v e_c`, `u, v` in [-1, 1], `dOmega = du dv / |e|^3`, panels dyadic toward `u = 0` and
/// `v = 0` on both sides (so toward the six axis directions, where the boundary points sit); the rule is invariant under the cube's group,
/// so every l = 2 harmonic sums to zero on a shell. Radius: `r < R_IN` on log panels common to all directions (the quadrupole cancels
/// shell by shell); `R_IN < r < R(n)` on panels dyadic toward the fold (these points carry `tag` 2). Gauss-Legendre on every panel.
pub fn gen_points(ctx: &Ctx, lv: &Lv) -> Vec<Pt> {
    // PRICE-FORM-1: the body moved into `ray_points` / `gen_points_spec` with the rules coupled exactly as before (`spec_of`); G-OLD checks it
    gen_points_spec(ctx, &spec_of(lv, &ctx.pl))
}

#[allow(dead_code)]
pub fn gen_points_patches(ctx: &Ctx, lv: &Lv) -> Vec<Pt> {
    let cs = centres(ctx.j);
    let (rho1, rho_c) = patch_radii(ctx.j);
    let mut pts: Vec<Pt> = Vec::new();
    let ang = sphere_rule(lv.nth);
    // inner ball: u = ln r from ln RMIN to ln R_IN, weight r^3 du
    let (xg, wg) = gauss_legendre(lv.ng);
    let (u0, u1) = (RMIN.ln(), ctx.r_in.ln());
    let npan = ((u1 - u0) / lv.panel).ceil() as usize;
    let edge_tag = 8e-6f64.ln();
    for ip in 0..npan {
        let a = u0 + (u1 - u0) * ip as f64 / npan as f64;
        let b = u0 + (u1 - u0) * (ip + 1) as f64 / npan as f64;
        for q in 0..lv.ng {
            let u = 0.5 * (xg[q] + 1.0) * (b - a) + a;
            let r = u.exp();
            let wr = wg[q] * 0.5 * (b - a) * r * r * r;
            for (n, wa) in &ang {
                let l = [r * n[0], r * n[1], r * n[2]];
                let w = wr * wa * (1.0 - chi_tot(&cs, l, rho1, rho_c));
                if w != 0.0 {
                    pts.push(Pt { l, w, tag: if b <= edge_tag { 1 } else { 0 } });
                }
            }
        }
    }
    // wedge R_IN < r < R(n)
    let (xw, ww) = gauss_legendre(lv.nw);
    for (n, wa) in &ang {
        let rf = fold_radius(ctx, *n);
        for q in 0..lv.nw {
            let tau = 0.5 * (xw[q] + 1.0);
            let r = ctx.r_in + tau * (rf - ctx.r_in);
            let l = [r * n[0], r * n[1], r * n[2]];
            let w = ww[q] * 0.5 * (rf - ctx.r_in) * r * r * wa * (1.0 - chi_tot(&cs, l, rho1, rho_c));
            if w != 0.0 {
                pts.push(Pt { l, w, tag: 0 });
            }
        }
    }
    // patches around the six boundary points
    let (xr, wr_) = gauss_legendre(lv.npr);
    let (xx, wx_) = gauss_legendre(lv.npx);
    let fr = [(0.0, 0.125), (0.125, 0.375), (0.375, 1.0)];
    for c in &cs {
        let a = if c[0] != 0.0 { 0 } else if c[1] != 0.0 { 1 } else { 2 };
        let sg = c[a].signum();
        let mut e = [0.0; 3];
        e[a] = -sg; // inward
        let mut b1 = [0.0; 3];
        b1[(a + 1) % 3] = 1.0;
        let mut b2 = [0.0; 3];
        b2[(a + 2) % 3] = 1.0;
        for kph in 0..lv.npphi {
            let ph = 2.0 * PI * (kph as f64 + 0.5) / lv.npphi as f64;
            let wph = 2.0 * PI / lv.npphi as f64;
            let om = |x: f64| -> [f64; 3] {
                let st = (1.0 - x * x).sqrt();
                [0, 1, 2].map(|i| e[i] * x + st * (ph.cos() * b1[i] + ph.sin() * b2[i]))
            };
            let inside = |x: f64| -> bool {
                let w = om(x);
                sval(ctx, [c[0] + rho_c * w[0], c[1] + rho_c * w[1], c[2] + rho_c * w[2]]) > 0.0
            };
            // x_k: smallest cos(theta) for which the ray still reaches RHO_C inside F (x = 0 outside, x = 1 inside)
            let (mut lo, mut hi) = (0.0f64, 1.0f64);
            for _ in 0..80 {
                let m = 0.5 * (lo + hi);
                if inside(m) { hi = m } else { lo = m }
                if hi - lo < 1e-14 {
                    break;
                }
            }
            let xk = hi;
            for (xa, xb, folded) in [(0.0, xk, true), (xk, 1.0, false)] {
                for qx in 0..lv.npx {
                    let x = 0.5 * (xx[qx] + 1.0) * (xb - xa) + xa;
                    let wxq = wx_[qx] * 0.5 * (xb - xa);
                    let w3 = om(x);
                    let rmax = if folded { fold_along(ctx, *c, w3, rho_c) } else { rho_c };
                    for (f0, f1) in fr {
                        for qr in 0..lv.npr {
                            let rho = (0.5 * (xr[qr] + 1.0) * (f1 - f0) + f0) * rmax;
                            let wrho = wr_[qr] * 0.5 * (f1 - f0) * rmax;
                            let w = wph * wxq * wrho * rho * rho * chi(rho, rho1, rho_c);
                            if w != 0.0 {
                                pts.push(Pt { l: [c[0] + rho * w3[0], c[1] + rho * w3[1], c[2] + rho * w3[2]], w, tag: 0 });
                            }
                        }
                    }
                }
            }
        }
    }
    pts
}

pub fn par_sum(pts: &[Pt], f: &(dyn Fn([f64; 3]) -> [f64; 8] + Sync)) -> ([f64; 8], [f64; 8], [f64; 8]) {
    let chunk = ((pts.len() + nthreads() - 1) / nthreads()).max(1);
    let mut res = vec![([0.0f64; 8], [0.0f64; 8], [0.0f64; 8]); pts.len().div_ceil(chunk)];
    std::thread::scope(|s| {
        for (ch, out) in pts.chunks(chunk).zip(res.iter_mut()) {
            s.spawn(move || {
                let (mut tot, mut inn, mut shell) = ([0.0f64; 8], [0.0f64; 8], [0.0f64; 8]);
                for p in ch {
                    let v = f(p.l);
                    for k in 0..8 {
                        tot[k] += p.w * v[k];
                        if p.tag == 1 {
                            inn[k] += p.w * v[k];
                        }
                        if p.tag == 2 {
                            shell[k] += p.w * v[k];
                        }
                    }
                }
                *out = (tot, inn, shell);
            });
        }
    });
    let (mut tot, mut inn, mut shell) = ([0.0f64; 8], [0.0f64; 8], [0.0f64; 8]);
    for (t, i, o) in res {
        for k in 0..8 {
            tot[k] += t[k];
            inn[k] += i[k];
            shell[k] += o[k];
        }
    }
    (tot, inn, shell)
}
/// As `par_sum` but the integrand sees the point's tag, and only the total is returned (the surface-peak tests need the wedge points alone).
pub fn par_sum2(pts: &[Pt], f: &(dyn Fn([f64; 3], u8) -> [f64; 8] + Sync)) -> [f64; 8] {
    let chunk = ((pts.len() + nthreads() - 1) / nthreads()).max(1);
    let mut res = vec![[0.0f64; 8]; pts.len().div_ceil(chunk)];
    std::thread::scope(|s| {
        for (ch, out) in pts.chunks(chunk).zip(res.iter_mut()) {
            s.spawn(move || {
                let mut tot = [0.0f64; 8];
                for p in ch {
                    let v = f(p.l, p.tag);
                    for k in 0..8 {
                        tot[k] += p.w * v[k];
                    }
                }
                *out = tot;
            });
        }
    });
    let mut tot = [0.0f64; 8];
    for t in res {
        for k in 0..8 {
            tot[k] += t[k];
        }
    }
    tot
}

// ---------------------------------------------------------------- the readings (BEAT_SURVEY2_STAKE.md, "The readings")

/// P's contact constant: `X = -[(2 pi)^-3 PV + c0]`, `c0 = 1/(24 pi^2) = (2/3)/(16 pi^2)`. Kept at P's value at every beat (not tested elsewhere).
pub fn c0_p() -> f64 {
    1.0 / (24.0 * PI * PI)
}
pub fn x_of_pv(pv: f64) -> f64 {
    -(pv / (2.0 * PI).powi(3) + c0_p())
}
pub fn pv_of_x(x: f64) -> f64 {
    -(2.0 * PI).powi(3) * (x + c0_p())
}

pub const RL: [&str; 5] = ["A", "B", "B'", "I", "C"];

/// `m` sub-steps per frame, `f` frames, the readings defined at the beat, `ln rho` of the cone ratio for C (None: C undefined).
#[derive(Clone, Debug)]
pub struct BeatP {
    pub m: usize,
    pub f: usize,
    pub avail: [bool; 5],
    pub rho_ln: Option<f64>,
}
/// The stake's readings tables, by beat. `None`: no reading is predicted (b2, control, unknown names). PPrev and S carry A, B, B' only (the
/// stake's tier table gives their `gap_min` as `A = B` against `B'`); I and C are n/a there.
pub fn beat_params(name: &str) -> Option<BeatP> {
    let all = [true; 5];
    let abb = [true, true, true, false, false];
    match name {
        "P" | "Pmirror" => Some(BeatP { m: 5, f: 3, avail: all, rho_ln: Some(3.0f64.ln()) }),
        "b1" => Some(BeatP { m: 3, f: 3, avail: [true, true, true, false, true], rho_ln: Some(0.0) }),
        "d6" => Some(BeatP { m: 6, f: 3, avail: all, rho_ln: Some(3.0f64.ln()) }),
        "d7" => Some(BeatP { m: 7, f: 3, avail: all, rho_ln: Some(3.0f64.ln()) }),
        "d9" => Some(BeatP { m: 9, f: 3, avail: all, rho_ln: Some(3.0f64.ln()) }),
        "PP" => Some(BeatP { m: 5, f: 6, avail: [true, true, true, true, false], rho_ln: None }),
        "e2" => Some(BeatP { m: 5, f: 2, avail: abb, rho_ln: None }),
        "e4" => Some(BeatP { m: 5, f: 4, avail: abb, rho_ln: None }),
        "PPrev" | "S" => Some(BeatP { m: 5, f: 6, avail: abb, rho_ln: None }),
        _ => None,
    }
}

/// A class of equal predicted value: its readings and `K ln f` (the count term; `PV = -(pi/2) K ln f`, `X = (K ln f - 2/3)/(16 pi^2)`).
#[derive(Clone, Debug)]
pub struct Class {
    labels: Vec<&'static str>,
    kln: f64,
}
impl Class {
    fn x(&self) -> f64 {
        (self.kln - 2.0 / 3.0) / (16.0 * PI * PI)
    }
    fn pv(&self) -> f64 {
        -0.5 * PI * self.kln
    }
}
/// The readings function: A `K = 2^m/f^2`, B `2^5/f^2`, B' `2^(f+2)/f^2`, I P's value (`2^5/9 ln 3`), C `2^5/f^2` with `ln rho` for `ln f`; classes are
/// readings equal to `1e-9` in `X`, sorted by value. `table_frames` is the plant: frames where sub-steps belong in A.
pub fn classes_of(bp: &BeatP, table_frames: bool) -> Vec<Class> {
    let f = bp.f as f64;
    let m = if table_frames { bp.f } else { bp.m };
    let lnf = f.ln();
    let mut vals: Vec<(usize, f64)> = Vec::new();
    if bp.avail[0] {
        vals.push((0, 2.0f64.powi(m as i32) / (f * f) * lnf));
    }
    if bp.avail[1] {
        vals.push((1, 32.0 / (f * f) * lnf));
    }
    if bp.avail[2] {
        vals.push((2, 2.0f64.powi(bp.f as i32 + 2) / (f * f) * lnf));
    }
    if bp.avail[3] {
        vals.push((3, 32.0 / 9.0 * 3.0f64.ln()));
    }
    if bp.avail[4] {
        if let Some(r) = bp.rho_ln {
            vals.push((4, 32.0 / (f * f) * r));
        }
    }
    vals.sort_by(|a, b| a.1.partial_cmp(&b.1).unwrap());
    let mut out: Vec<Class> = Vec::new();
    for (i, v) in vals {
        let merge = out.last().map_or(false, |c| (c.kln - v).abs() / (16.0 * PI * PI) < 1e-9);
        if merge {
            out.last_mut().unwrap().labels.push(RL[i]);
        } else {
            out.push(Class { labels: vec![RL[i]], kln: v });
        }
    }
    for c in out.iter_mut() {
        c.labels.sort_by_key(|l| RL.iter().position(|x| x == l).unwrap());
    }
    out
}
pub fn classes_for(name: &str) -> Vec<Class> {
    beat_params(name).map(|b| classes_of(&b, false)).unwrap_or_default()
}
/// The stake's printed table (predicted `X`, seven digits), by beat, ascending.
pub fn expected_classes(name: &str) -> Vec<(Vec<&'static str>, f64)> {
    let abbic = vec!["A", "B", "B'", "I", "C"];
    match name {
        "P" | "Pmirror" => vec![(abbic, 0.0205144)],
        "b1" => vec![(vec!["C"], -0.0042217), (vec!["A"], 0.0019623), (vec!["B", "B'"], 0.0205144)],
        "d6" => vec![(vec!["B", "B'", "I", "C"], 0.0205144), (vec!["A"], 0.0452506)],
        "d7" => vec![(vec!["B", "B'", "I", "C"], 0.0205144), (vec!["A"], 0.0947229)],
        "d9" => vec![(vec!["B", "B'", "I", "C"], 0.0205144), (vec!["A"], 0.3915568)],
        "PP" => vec![(vec!["A", "B"], 0.0058640), (vec!["I"], 0.0205144), (vec!["B'"], 0.0764641)],
        "e2" => vec![(vec!["B'"], 0.0133359), (vec!["A", "B"], 0.0308935)],
        "e4" => vec![(vec!["A", "B"], 0.0133359), (vec!["B'"], 0.0308935)],
        "PPrev" | "S" => vec![(vec!["A", "B"], 0.0058640), (vec!["B'"], 0.0764641)],
        _ => vec![],
    }
}
/// smallest gap between two predicted classes of the beat, in `X`
pub fn gap_min_x(name: &str) -> f64 {
    let c = classes_for(name);
    c.windows(2).map(|w| w[1].x() - w[0].x()).fold(f64::INFINITY, f64::min)
}
pub const FINE_WINDOW_X: f64 = 2.0 * 4.4e-5;
/// the beat's window half-width in `X` at its assigned tier: fine `2 x 4.4e-5`, coarse `gap_min/8`
pub fn x_window(name: &str) -> f64 {
    match tier_of(name) {
        Tier::Fine => FINE_WINDOW_X,
        Tier::Coarse => gap_min_x(name) / 8.0,
    }
}
/// the other tier's window, for the report of an O result
pub fn x_window_other(name: &str) -> f64 {
    match tier_of(name) {
        Tier::Fine => {
            let g = gap_min_x(name);
            if g.is_finite() { g / 8.0 } else { f64::NAN }
        }
        Tier::Coarse => FINE_WINDOW_X,
    }
}

/// Banked P (S1, `X_0, X_1, X_2` per level)
pub const BANKED_P: [(usize, [f64; 3]); 3] = [
    (2, [0.0204695950, 0.0204696000, 0.0204695958]),
    (3, [0.0205132497, 0.0205132448, 0.0205132440]),
    (4, [0.0205137979, 0.0205137930, 0.0205137922]),
];

// ---------------------------------------------------------------- modes

/// Everything one band integral gives (no printing): the PV integrals, `X_j` with P's `c0`, the inner-ball and fold-shell parts of `PV`
/// (`PV_in`: points with `r < R_IN`, tags 0 and 1; `PV_out`: the fold shell, tag 2), the volume of F, the quadrupole integrals, the dropped-core estimate.
#[derive(Clone, Debug)]
pub struct RunOut {
    pub pv: [f64; 3],
    pub x: [f64; 3],
    pub pv_in: [f64; 3],
    pub pv_out: [f64; 3],
    pub vol: f64,
    pub quad: [f64; 3],
    pub core: [f64; 3],
    pub npts: usize,
    pub secs: f64,
}

pub fn run_core(ctx: &Ctx, lev: usize) -> RunOut {
    let t0 = std::time::Instant::now();
    let lv = level_pl(lev, &ctx.pl);
    let pts = gen_points(ctx, &lv);
    let f = |l: [f64; 3]| -> [f64; 8] {
        let g = g_all(ctx, l);
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let r5 = r2 * r2 * r2.sqrt();
        // the N = J local form of the quadrupole (correct for every beat but b2, where `expect 0` fails: that is the plant, read as such)
        let q = |j: usize| 0.25 * (r2 - 3.0 * l[j] * l[j]) / r5;
        [g[0], g[1], g[2], 1.0, q(0), q(1), q(2), 0.0]
    };
    let (tot, inn, shell) = par_sum(&pts, &f);
    let c0 = 1.0 / (24.0 * PI * PI);
    let mut x = [0.0; 3];
    let mut pv = [0.0; 3];
    let mut pv_in = [0.0; 3];
    let mut pv_out = [0.0; 3];
    let mut core = [0.0; 3];
    for j in 0..3 {
        x[j] = -(tot[j] / (2.0 * PI).powi(3) + c0);
        pv[j] = tot[j];
        pv_out[j] = shell[j];
        pv_in[j] = tot[j] - shell[j];
        core[j] = inn[j] / 6.39;
    }
    RunOut { pv, x, pv_in, pv_out, vol: tot[3], quad: [tot[4], tot[5], tot[6]], core, npts: pts.len(), secs: t0.elapsed().as_secs_f64() }
}

pub fn run(ctx: &Ctx, lev: usize) -> [f64; 3] {
    println!("beat {}: N = {}, J = {}, R_IN = {}, tier {:?}, covariant {}, plant {:?}", ctx.name, ctx.n, ctx.j, ctx.r_in, ctx.tier, ctx.covariant, ctx.pl);
    let r = run_core(ctx, lev);
    let (tot, x) = (r.pv, r.x);
    println!("level {lev}: {} points, {:.0} s", r.npts, r.secs);
    for j in 0..3 {
        println!("  j={j}: PV integral {:+.10}   X_j = {:+.10}   (in units 1/(16 pi^2): X_j {:+.8})", tot[j], x[j], x[j] * 16.0 * PI * PI);
    }
    println!("  X (P's c0) = {:+.10} {:+.10} {:+.10}: at a beat other than P this is PV rescaled; the contact constant -2/3 is carried from P and not tested here", x[0], x[1], x[2]);
    println!("  volume of F {:.8}   quadrupole integral over F (expect 0 to rounding; at b2 the N = J form is wrong, so a failure there is the plant) {:+.3e} {:+.3e} {:+.3e}", r.vol, r.quad[0], r.quad[1], r.quad[2]);
    println!("  dropped core estimate (shell [{:.1e}, 8e-6] / 6.39): {:+.2e} {:+.2e} {:+.2e} in the PV integral", RMIN, r.core[0], r.core[1], r.core[2]);
    println!("  PV_in (r < R_IN) {:+.10} {:+.10} {:+.10}   PV_out (fold shell) {:+.10} {:+.10} {:+.10}", r.pv_in[0], r.pv_in[1], r.pv_in[2], r.pv_out[0], r.pv_out[1], r.pv_out[2]);
    // PRICE-FORM-1: the machine line `price read` parses (full precision): level, points, PV_j, X_j, core_j, volume, quadrupole_j
    println!("PF RUN {lev} {} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e} {:.17e}", r.npts,
        r.pv[0], r.pv[1], r.pv[2], x[0], x[1], x[2], r.core[0], r.core[1], r.core[2], r.vol, r.quad[0], r.quad[1], r.quad[2]);
    // E2: the three axes alike
    let spread = x.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - x.iter().cloned().fold(f64::INFINITY, f64::min);
    let win = x_window(&ctx.name);
    if ctx.covariant {
        println!("GATE E2 {} spread of X_0..X_2 {spread:.3e} (bar 1e-6 on a covariant list; above it is outcome G)", if spread <= 1e-6 { "PASS" } else { "FAIL" });
    } else {
        println!("GATE E2 {} spread of X_0..X_2 {spread:.3e} (bar: the beat's window {win:.3e}; above it is outcome D on a non-covariant list)", if spread <= win { "PASS" } else { "FAIL" });
    }
    // G-P: S1, P reproduces the banked values (levels 2 and 3 to 1e-9; level 4 shown, banked not rerun)
    if ctx.name == "P" {
        if let Some((_, b)) = BANKED_P.iter().find(|(l, _)| *l == lev) {
            let dev = (0..3).map(|j| (x[j] - b[j]).abs()).fold(0.0, f64::max);
            let gate = lev == 2 || lev == 3;
            println!("GATE G-P {} max |X_j - banked| = {dev:.3e} (bar 1e-9 at levels 2 and 3{})", if dev < 1e-9 { "PASS" } else if gate { "FAIL" } else { "INFO" }, if gate { "" } else { "; level 4 is banked, not a gate" });
        }
    }
    x
}

/// Pre-run consistency check of route R (not a staked reading): `delta_j(mu) = A - B_j` over F at a finite regulator by the stake's own
/// definitions (Z = e^{-N mu}; Z_B = e^{-1.8 mu}, p = +-0.8 mu e_j, v_j from the walk matrix), on the same point set. Z_B and p keep P's numbers.
pub fn ladder(ctx: &Ctx, mu: f64, lev: usize) {
    let t0 = std::time::Instant::now();
    let pts = gen_points(ctx, &level(lev));
    let za = (-(ctx.n as f64) * mu).exp();
    let zb = (-1.8 * mu).exp();
    let mut vj = [0.0; 3];
    for j in 0..3 {
        let mut p = [0.0; 3];
        p[j] = 0.8 * mu;
        vj[j] = vs_of(walk_matrix(&ctx.list, p)).0[j];
    }
    let f = |l: [f64; 3]| -> [f64; 8] {
        let a = -half_tr(sig(ctx, za, [0.0; 3], l).sub(sig(ctx, 1.0, [0.0; 3], l))).re / (za - 1.0);
        let mut o = [0.0; 8];
        o[3] = a;
        for j in 0..3 {
            let mut p = [0.0; 3];
            p[j] = 0.8 * mu;
            let m = [-p[0], -p[1], -p[2]];
            let d = comp(sig(ctx, zb, p, l), j + 1) - comp(sig(ctx, zb, m, l), j + 1);
            o[j] = (C::I * d).re * 0.5 / vj[j];
        }
        o
    };
    let (tot, _, _) = par_sum(&pts, &f);
    let n = 1.0 / (2.0 * PI).powi(3);
    println!("ladder mu={mu} level {lev}: {} points, {:.0} s  A={:.10}  B=({:.10}, {:.10}, {:.10})  delta=({:.8}, {:.8}, {:.8})",
        pts.len(), t0.elapsed().as_secs_f64(), tot[3] * n, tot[0] * n, tot[1] * n, tot[2] * n, (tot[3] - tot[0]) * n, (tot[3] - tot[1]) * n, (tot[3] - tot[2]) * n);
}

/// The 20 fixed `(k, q)` of G-V (the stake's `gv_points.txt`): `(min over points of max_a |V_a,d - V_a,P|, max at q = 1e-6, number of points)`.
pub fn gv_check(list: &[Sub]) -> (f64, f64, usize) {
    let p = beat_list();
    let txt = include_str!("../../../../conformance/unify/beat_survey2/gv_points.txt");
    let (mut vmin, mut vsoft, mut npt) = (f64::INFINITY, 0.0f64, 0usize);
    for line in txt.lines().filter(|l| l.starts_with('[')) {
        let v: Vec<f64> = line.split(|c: char| c == '[' || c == ']' || c == ',' || c == ' ').filter_map(|w| w.parse().ok()).collect();
        let (k, q) = ([v[0], v[1], v[2]], [v[3], v[4], v[5]]);
        let qn = (q[0] * q[0] + q[1] * q[1] + q[2] * q[2]).sqrt();
        let qs = [q[0] / qn * 1e-6, q[1] / qn * 1e-6, q[2] / qn * 1e-6];
        let (mut m, mut ms) = (0.0f64, 0.0f64);
        for ax in 0..3 {
            m = m.max(maxnorm(vertex_spatial_l(list, ax, q, k).sub(vertex_spatial_l(&p, ax, q, k))));
            ms = ms.max(maxnorm(vertex_spatial_l(list, ax, qs, k).sub(vertex_spatial_l(&p, ax, qs, k))));
        }
        vmin = vmin.min(m);
        vsoft = vsoft.max(ms);
        npt += 1;
    }
    (vmin, vsoft, npt)
}

/// BEAT-SURVEY-2 gates for a d-family list, printed before anything is integrated: G-U (the walk is P's), G-V (the vertex is not P's),
/// G-screw (the general screw residual), G-Ward. Fixed seed; a failure stops the run. (Part 1; `gates` prints the same as GATE lines.)
pub fn survey_gates(list: &[Sub]) {
    let p = beat_list();
    let mut g = Lcg(0xbea7);
    let (mut du, mut ds, mut dw) = (0.0f64, 0.0f64, 0.0f64);
    let mut dv = f64::INFINITY;
    for _ in 0..1000 {
        let k = [g.s(3.1), g.s(3.1), g.s(3.1)];
        let q = [g.s(1.0), g.s(1.0), g.s(1.0)];
        du = du.max(maxnorm(walk_matrix(list, k).sub(walk_matrix(&p, k))));
        ds = ds.max(screw_residual_list(list, k));
        dw = dw.max(ward_residual_l(list, q, k));
        let mut m = 0.0f64;
        for ax in 0..3 {
            m = m.max(maxnorm(vertex_spatial_l(list, ax, q, k).sub(vertex_spatial_l(&p, ax, q, k))));
        }
        dv = dv.min(m);
    }
    println!("G-U  max |U_d - U_P| over 1000 k: {du:.2e} (bar 1e-14)");
    println!("G-screw max residual: {ds:.2e} (bar 1e-12)");
    println!("G-Ward max residual: {dw:.2e} (bar 1e-12)");
    println!("     min over 1000 random (k, q) of max_a |V_a,d - V_a,P|: {dv:.3e} (reported)");
    // G-V at the stake's 20 fixed points: the vertex differs from P's by more than 0.05, and by less than 1e-9 at q = 1e-6 q/|q|
    let (vmin, vsoft, npt) = gv_check(list);
    println!("G-V  {npt} fixed points: min difference {vmin:.3} (bar > 0.05), largest at q = 1e-6: {vsoft:.1e} (bar < 1e-9)");
    assert!(du < 1e-14 && ds < 1e-12 && dw < 1e-12 && npt == 20 && vmin > 0.05 && vsoft < 1e-9, "a survey gate failed");
}

// ================================================================ the gates (BEAT_SURVEY2_STAKE.md, "Gates" and "Run order")
//
// Every gate prints one line `GATE <tag> <PASS|FAIL|NA|SKIP|INFO> <detail>`; `table` reads those lines from `<name>_gates.txt`.

pub struct Gates {
    pub rows: Vec<(String, String)>,
    pub only: Option<Vec<String>>,
    /// set by G-F when the fold search returned NaN or `s <= 0` on the sphere `r = R_IN`: the point set cannot be built, so G-test and G-sing are skipped
    pub geom_bad: bool,
}
impl Gates {
    fn want(&self, tag: &str) -> bool {
        self.only.as_ref().map_or(true, |o| o.iter().any(|t| t == tag))
    }
    fn put(&mut self, tag: &str, status: &str, detail: String) {
        println!("GATE {tag} {status} {detail}");
        self.rows.push((tag.to_string(), status.to_string()));
    }
    fn ok(&mut self, tag: &str, ok: bool, detail: String) {
        self.put(tag, if ok { "PASS" } else { "FAIL" }, detail);
    }
    fn failed(&self, tag: &str) -> bool {
        self.rows.iter().any(|(t, s)| t == tag && s == "FAIL")
    }
}

/// The run order of the stake (run order 1 and 3): instrument gates first, then the beat gates, then C3 and E1. E2 is printed by `run`.
pub const ORDER: [&str; 13] = ["G-L", "G-D", "G-N", "G-Ward", "G-table", "G-U", "G-V", "G-screw", "G-F", "C3", "G-test", "G-sing", "E1"];

pub fn is_d(name: &str) -> bool {
    matches!(name, "d6" | "d7" | "d9")
}

/// G-L: at 20 points `r` in [1e-5, 1e-4] over the sphere, the exact `g_j` against the local form `N [3 N^2 - J^2 - 3 (N^2 + J^2) n_j^2] / (8 J^3 r^3)` within 1e-3
/// (relative to the largest `|local form|` over the three `j` at the point, so a zero of one component cannot divide by zero); the residual at `r = 1e-3`
/// is 5 to 20 times its value at `1e-4` (maximum over the same 20 directions).
pub fn gate_l(ctx: &Ctx, g: &mut Gates) {
    let (nn, jj) = (ctx.n as f64, ctx.j);
    let local = |n: [f64; 3], r: f64| -> [f64; 3] {
        let d = 8.0 * jj * jj * jj * r * r * r;
        [0usize, 1, 2].map(|j| nn * (3.0 * nn * nn - jj * jj - 3.0 * (nn * nn + jj * jj) * n[j] * n[j]) / d)
    };
    let resid = |n: [f64; 3], r: f64| -> f64 {
        let ex = g_all(ctx, [r * n[0], r * n[1], r * n[2]]);
        let lo = local(n, r);
        let sc = lo.iter().fold(0.0f64, |a, x| a.max(x.abs()));
        (0..3).map(|j| (ex[j] - lo[j]).abs() / sc).fold(0.0, f64::max)
    };
    let mut rng = Lcg(0x6c01);
    let mut dirs: Vec<[f64; 3]> = Vec::new();
    let mut radii: Vec<f64> = Vec::new();
    for _ in 0..20 {
        dirs.push(rng.dir());
        radii.push(1e-5 * 10.0f64.powf(rng.u()));
    }
    let res_a = (0..20).map(|i| resid(dirs[i], radii[i])).fold(0.0, f64::max);
    let res4 = dirs.iter().map(|&n| resid(n, 1e-4)).fold(0.0, f64::max);
    let res3 = dirs.iter().map(|&n| resid(n, 1e-3)).fold(0.0, f64::max);
    let ratio = res3 / res4;
    let ok = res_a < 1e-3 && ratio >= 5.0 && ratio <= 20.0;
    g.ok("G-L", ok, format!("N = {}, J = {}: max relative residual at 20 points r in [1e-5,1e-4] {res_a:.3e} (bar 1e-3); at r=1e-4 {res4:.3e}, at r=1e-3 {res3:.3e}, ratio {ratio:.2} (bar 5 to 20)", ctx.n, ctx.j));
}

/// G-D: at 10 points inside F (directions over the sphere, radius between 0.3 and 0.9 of `r_f(n)`): `relA(h, h/2)` and `relA(central, one-sided)` at most 1e-6,
/// `|B_j(h) - B_j(h/2)|` at most 5e-5 absolute for each `j`.
pub fn gate_d(ctx: &Ctx, g: &mut Gates) {
    let mut rng = Lcg(0xd1ff);
    let (mut w1, mut w2, mut wb) = (0.0f64, 0.0f64, 0.0f64);
    let mut nan = 0;
    let rel = |x: f64, y: f64| (x - y).abs() / (x.abs().max(y.abs()).max(1e-300));
    for _ in 0..10 {
        let n = rng.dir();
        let rf = fold_radius(ctx, n);
        let frac = 0.3 + 0.6 * rng.u();
        if !rf.is_finite() {
            nan += 1;
            continue;
        }
        let r = frac * rf;
        let l = [r * n[0], r * n[1], r * n[2]];
        let (a1, b1) = derivative(ctx, l, 1.0);
        let (a2, b2) = derivative(ctx, l, 0.5);
        let (hz, _) = steps(ctx, l, 1.0);
        let ab = dz_backward(ctx, l, 0.5 * hz);
        let r1 = rel(a1, a2);
        let r2 = rel(a1, ab);
        let db = (0..3).map(|j| (b1[j] - b2[j]).abs()).fold(0.0, f64::max);
        w1 = w1.max(r1);
        w2 = w2.max(r2);
        wb = wb.max(db);
        println!("  G-D point r/r_f = {:.3}, n = ({:+.3},{:+.3},{:+.3}): relA(h,h/2) {r1:.1e}, relA(central,one-sided) {r2:.1e}, max|dB| {db:.1e}", frac, n[0], n[1], n[2]);
    }
    g.ok("G-D", nan == 0 && w1 <= 1e-6 && w2 <= 1e-6 && wb <= 5e-5, format!("worst relA(h,h/2) {w1:.2e} (bar 1e-6), relA(central,one-sided) {w2:.2e} (bar 1e-6), |B_j(h)-B_j(h/2)| {wb:.2e} (bar 5e-5 absolute); NaN rays {nan}"));
}

/// The pointwise `(hz, hp)` computed independently of `steps`: `N w_B = 2 asin sqrt(1 - s^2)` straight from `s` (no `photon_w_band`, no `N`), `t = N w_B + Omega`.
pub fn steps_independent(ctx: &Ctx, l: [f64; 3]) -> (f64, f64) {
    let s = vs_of(walk_matrix(&ctx.list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]])).1;
    let tw = 2.0 * (1.0 - s * s).max(0.0).sqrt().min(1.0).asin();
    let m = walk_matrix(&ctx.list, [-l[0], -l[1], -l[2]]);
    let (v, _) = vs_of(m);
    let vn = nrm3(v);
    let t = tw + omega_of(m);
    let rho = t.min(2.0 * PI - t).max(0.0);
    ((0.01 * rho).clamp(1e-13, 0.02), (0.01 * vn.min(rho)).clamp(1e-12, 0.02))
}
/// G-N: at 100 points of F, 50 interior and 50 at radial fractions `1 - 1e-2` and `1 - 1e-3` of `r_f` within 0.3 rad of the six axes, `steps()` equals the independent
/// pointwise computation to 1e-12 relative.
pub fn gate_n(ctx: &Ctx, g: &mut Gates) {
    let mut rng = Lcg(0x6e01);
    let mut pts: Vec<[f64; 3]> = Vec::new();
    let mut nan = 0;
    for _ in 0..50 {
        let n = rng.dir();
        let rf = fold_radius(ctx, n);
        let fr = 0.2 + 0.7 * rng.u();
        if rf.is_finite() { pts.push([fr * rf * n[0], fr * rf * n[1], fr * rf * n[2]]) } else { nan += 1 }
    }
    for i in 0..50 {
        let a = i % 3;
        let sg = if (i / 3) % 2 == 0 { 1.0 } else { -1.0 };
        let mut e = [0.0; 3];
        e[a] = sg;
        let (b1, b2) = tangent_basis(e);
        let th = 0.3 * rng.u();
        let ph = 2.0 * PI * rng.u();
        let n = [0usize, 1, 2].map(|c| e[c] * th.cos() + th.sin() * (ph.cos() * b1[c] + ph.sin() * b2[c]));
        let n = unit3(n);
        let rf = fold_radius(ctx, n);
        let fr = if i % 2 == 0 { 1.0 - 1e-2 } else { 1.0 - 1e-3 };
        if rf.is_finite() { pts.push([fr * rf * n[0], fr * rf * n[1], fr * rf * n[2]]) } else { nan += 1 }
    }
    let mut worst = 0.0f64;
    for l in &pts {
        let (hz, hp) = steps(ctx, *l, 1.0);
        let (ez, ep) = steps_independent(ctx, *l);
        worst = worst.max((hz - ez).abs() / ez).max((hp - ep).abs() / ep);
    }
    g.ok("G-N", nan == 0 && worst <= 1e-12, format!("{} points, N = {}: max relative difference of (hz, hp) from the independent rho_res = min(t, 2 pi - t), t = N w_B + Omega: {worst:.2e} (bar 1e-12); NaN rays {nan}", pts.len(), ctx.n));
}

pub fn gate_ward(ctx: &Ctx, g: &mut Gates) {
    let mut rng = Lcg(0xbea7);
    let mut dw = 0.0f64;
    for _ in 0..1000 {
        let k = [rng.s(3.1), rng.s(3.1), rng.s(3.1)];
        let q = [rng.s(1.0), rng.s(1.0), rng.s(1.0)];
        dw = dw.max(ward_residual_l(&ctx.list, q, k));
    }
    g.ok("G-Ward", dw < 1e-12, format!("max ward_residual_l over 1000 (q, k): {dw:.2e} (bar 1e-12)"));
}

/// G-table: the bookkeeping reproduces the P row (every reading `0.0205144` to 1e-6) and the beat's class table of the stake (to 1e-7 in `X`, labels equal).
/// `m` and `f` are the table's (`f` is checked against the list's block count); the plant `table_frames` forms A from the frame count.
pub fn gate_table(ctx: &Ctx, g: &mut Gates) {
    let prow = classes_of(&beat_params("P").unwrap(), ctx.pl.table_frames);
    let p_ok = prow.len() == 1 && prow[0].labels.len() == 5 && (prow[0].x() - 0.0205144).abs() < 1e-6;
    let mut detail = format!("P row: {} class(es), X = {:?}", prow.len(), prow.iter().map(|c| format!("{:.7}", c.x())).collect::<Vec<_>>());
    let mut ok = p_ok;
    match beat_params(&ctx.name) {
        None => detail += &format!("; beat {} has no predicted classes", ctx.name),
        Some(bp) => {
            let fl = frame_count(&ctx.list);
            let cl = classes_of(&bp, ctx.pl.table_frames);
            let ex = expected_classes(&ctx.name);
            let same = cl.len() == ex.len() && cl.iter().zip(ex.iter()).all(|(c, e)| c.labels == e.0 && (c.x() - e.1).abs() < 1e-7);
            ok = ok && same && fl == bp.f;
            detail += &format!("; {}: f = {} (list {}), m = {} (list {} / {}), classes {:?} vs the stake {:?}", ctx.name, bp.f, fl, bp.m, ctx.list.len(), fl, cl.iter().map(|c| (c.labels.clone(), (c.x() * 1e7).round() / 1e7)).collect::<Vec<_>>(), ex);
        }
    }
    g.ok("G-table", ok, detail);
}

pub fn gate_u(ctx: &Ctx, g: &mut Gates) {
    if !is_d(&ctx.name) {
        g.put("G-U", "NA", "not a d-family beat".into());
        return;
    }
    let p = beat_list();
    let mut rng = Lcg(0xbea7);
    let mut du = 0.0f64;
    for _ in 0..1000 {
        let k = [rng.s(3.1), rng.s(3.1), rng.s(3.1)];
        du = du.max(maxnorm(walk_matrix(&ctx.list, k).sub(walk_matrix(&p, k))));
    }
    g.ok("G-U", du < 1e-14, format!("max |U_d - U_P| over 1000 k: {du:.2e} (bar 1e-14)"));
}
pub fn gate_v(ctx: &Ctx, g: &mut Gates) {
    if !is_d(&ctx.name) {
        g.put("G-V", "NA", "not a d-family beat".into());
        return;
    }
    let (vmin, vsoft, npt) = gv_check(&ctx.list);
    g.ok("G-V", npt == 20 && vmin > 0.05 && vsoft < 1e-9, format!("{npt} fixed points: min difference {vmin:.3} (bar > 0.05), largest at q = 1e-6: {vsoft:.1e} (bar < 1e-9)"));
}
/// G-screw: the general `screw_residual_list` (first frame by label; the function takes the smaller of the two senses of `R`) over 1000 random `k`:
/// below 1e-12 on a list marked covariant; on a list marked non-covariant its maximum must exceed 1e-3 (an expected-fail check: passing it is the fault).
pub fn gate_screw(ctx: &Ctx, g: &mut Gates) {
    let mut rng = Lcg(0x5c4e);
    let mut mx = 0.0f64;
    for _ in 0..1000 {
        let k = [rng.s(3.1), rng.s(3.1), rng.s(3.1)];
        mx = mx.max(screw_residual_list(&ctx.list, k));
    }
    if ctx.covariant {
        g.ok("G-screw", mx < 1e-12, format!("covariant list: max residual over 1000 k {mx:.2e} (bar < 1e-12)"));
    } else {
        g.ok("G-screw", mx > 1e-3, format!("non-covariant list (expected-fail check): max residual over 1000 k {mx:.2e} (must exceed 1e-3)"));
    }
}

// ---------------------------------------------------------------- geometry gates

/// `(r_min, r_max, NaN rays, points with s <= 0 inside R_IN)` of the fold radius over the probe rays
pub fn geom_stats(ctx: &Ctx) -> (f64, f64, usize, usize) {
    let (mut rmin, mut rmax, mut nan, mut bad) = (f64::INFINITY, 0.0f64, 0usize, 0usize);
    for n in probe_dirs() {
        let r = fold_radius(ctx, n);
        if !r.is_finite() {
            nan += 1;
            continue;
        }
        rmin = rmin.min(r);
        rmax = rmax.max(r);
        for t in [0.2, 0.5, 0.9, 0.999] {
            if sval(ctx, [t * ctx.r_in * n[0], t * ctx.r_in * n[1], t * ctx.r_in * n[2]]) <= 0.0 {
                bad += 1;
            }
        }
    }
    (rmin, rmax, nan, bad)
}
/// largest change of the finite-difference slope of `r_f` between consecutive steps of 1e-3 rad along six full great circles (the three coordinate planes
/// and the three planes through the diagonals), and the number of NaN steps
pub fn rf_jump(ctx: &Ctx) -> (f64, usize) {
    let s2 = 1.0 / 2.0f64.sqrt();
    let circles: [([f64; 3], [f64; 3]); 6] = [
        ([1.0, 0.0, 0.0], [0.0, 1.0, 0.0]),
        ([0.0, 1.0, 0.0], [0.0, 0.0, 1.0]),
        ([0.0, 0.0, 1.0], [1.0, 0.0, 0.0]),
        ([s2, s2, 0.0], [0.0, 0.0, 1.0]),
        ([0.0, s2, s2], [1.0, 0.0, 0.0]),
        ([s2, 0.0, s2], [0.0, 1.0, 0.0]),
    ];
    let nst = (2.0 * PI / 1e-3).ceil() as usize;
    let (mut jump, mut nan) = (0.0f64, 0usize);
    for (e1, e2) in circles {
        let (mut prev_r, mut prev_s) = (f64::NAN, f64::NAN);
        for i in 0..=nst {
            let th = i as f64 * 1e-3;
            let n = [0usize, 1, 2].map(|c| th.cos() * e1[c] + th.sin() * e2[c]);
            let r = fold_radius(ctx, n);
            if !r.is_finite() {
                nan += 1;
                prev_r = f64::NAN;
                prev_s = f64::NAN;
                continue;
            }
            if prev_r.is_finite() {
                let s = (r - prev_r) / 1e-3;
                if prev_s.is_finite() {
                    jump = jump.max((s - prev_s).abs());
                }
                prev_s = s;
            } else {
                prev_s = f64::NAN;
            }
            prev_r = r;
        }
    }
    (jump, nan)
}
/// G-F, geometry hygiene: `s > 0` at 2000 points of the sphere `r = R_IN`; no ray returns NaN; `s > 0` on `0.2, 0.5, 0.9, 0.999 R_IN`; the measured fold radii lie in
/// `[R_IN, cut]` (`cut` infinite except in the plant `cut112`, where it is the old 1.12); `r_f` is C^1 (slope change per 1e-3 rad step at most 0.05).
/// Also prints the sign counts of `s` on `(0, 2 pi]` along 300 rays (information).
pub fn gate_f(ctx: &Ctx, g: &mut Gates) {
    let (rmin, rmax, nan, bad_in) = geom_stats(ctx);
    let bad_s = fib_dirs(2000).iter().filter(|n| sval(ctx, [ctx.r_in * n[0], ctx.r_in * n[1], ctx.r_in * n[2]]) <= 0.0).count();
    let (jump, jn) = rf_jump(ctx);
    let mut maxsc = 0usize;
    for n in probe_dirs().iter().take(300) {
        let (mut prev, mut cnt) = (true, 0usize);
        let mut r = 0.01;
        while r <= 2.0 * PI {
            let pos = sval(ctx, [r * n[0], r * n[1], r * n[2]]) > 0.0;
            if pos != prev {
                cnt += 1;
            }
            prev = pos;
            r += 0.01;
        }
        maxsc = maxsc.max(cnt);
    }
    let ok = bad_s == 0 && nan == 0 && bad_in == 0 && rmin >= ctx.r_in && rmax <= ctx.cut && jump <= 0.05 && jn == 0;
    g.geom_bad = nan > 0 || bad_s > 0;
    g.ok("G-F", ok, format!("R_IN {:.6}: s <= 0 at {bad_s}/2000 sphere points and {bad_in} inner points; NaN rays {nan}; fold radius in [{rmin:.6}, {rmax:.6}] (need >= R_IN and <= cut {}); max slope change of r_f per step {jump:.3e} (bar 0.05, NaN steps {jn}); most sign changes of s on (0, 2 pi] over 300 rays {maxsc} (information)", ctx.r_in, ctx.cut));
}

/// local minima (on the 41^3 grid of `[-h, h]^3`) of `1 - s` outside `|l| < 0.1`, refined by pattern search: the soft points of `F` other than the origin
pub fn soft_points(ctx: &Ctx, h: f64) -> Vec<[f64; 3]> {
    let n = 41usize;
    let step = 2.0 * h / (n as f64 - 1.0);
    let fval = |l: [f64; 3]| {
        let s = sval(ctx, l);
        if s > 0.0 { 1.0 - s } else { f64::INFINITY }
    };
    let node = |i: usize| -h + i as f64 * step;
    let mut f = vec![f64::INFINITY; n * n * n];
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                f[(i * n + j) * n + k] = fval([node(i), node(j), node(k)]);
            }
        }
    }
    let mut out: Vec<[f64; 3]> = Vec::new();
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                let v = f[(i * n + j) * n + k];
                let l = [node(i), node(j), node(k)];
                if !v.is_finite() || nrm3(l) <= 0.1 {
                    continue;
                }
                let mut is_min = true;
                for (di, dj, dk) in [(1i64, 0i64, 0i64), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
                    let (a, b, c) = (i as i64 + di, j as i64 + dj, k as i64 + dk);
                    if a < 0 || b < 0 || c < 0 || a >= n as i64 || b >= n as i64 || c >= n as i64 {
                        continue;
                    }
                    if f[((a as usize) * n + b as usize) * n + c as usize] < v {
                        is_min = false;
                    }
                }
                if !is_min {
                    continue;
                }
                // pattern search from the grid minimum
                let (mut p, mut fv, mut st) = (l, v, 0.5 * step);
                let mut origin = false;
                while st > 1e-10 {
                    let mut improved = false;
                    for ax in 0..3 {
                        for sg in [-1.0, 1.0] {
                            let mut c = p;
                            c[ax] += sg * st;
                            let fc = fval(c);
                            if fc < fv {
                                p = c;
                                fv = fc;
                                improved = true;
                            }
                        }
                    }
                    if nrm3(p) < 0.05 {
                        origin = true;
                        break;
                    }
                    if !improved {
                        st *= 0.5;
                    }
                }
                if !origin && fv < 1e-12 {
                    out.push(p);
                }
            }
        }
    }
    out
}
/// C3 (first band): `s > 0` all along each ray (step 0.001) from `R_IN` to `r_f` on 600 rays; the `81^3` grid component of the origin equals the star set
/// `{|l| < r_f(n)}`; no soft point of `F` but `l = 0`. Failing it is outcome N.
pub fn gate_c3(ctx: &Ctx, g: &mut Gates) {
    let (_, rmax, nan, _) = geom_stats(ctx);
    if nan > 0 || g.geom_bad {
        g.put("C3", "SKIP", format!("the fold search found no zero on {nan} rays (see G-F)"));
        return;
    }
    let mut viol = 0usize;
    for n in probe_dirs().iter().take(600) {
        let rf = fold_radius(ctx, *n);
        let mut r = ctx.r_in;
        while r < rf - 1e-6 {
            if sval(ctx, [r * n[0], r * n[1], r * n[2]]) <= 0.0 {
                viol += 1;
                break;
            }
            r += 0.001;
        }
    }
    let hb = 1.05 * rmax;
    let rcut = 1.01 * rmax;
    let n = 81usize;
    let step = 2.0 * hb / (n as f64 - 1.0);
    let node = |i: usize| -hb + i as f64 * step;
    let idx = |i: usize, j: usize, k: usize| (i * n + j) * n + k;
    let mut pos = vec![false; n * n * n];
    let mut star = vec![false; n * n * n];
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                let l = [node(i), node(j), node(k)];
                pos[idx(i, j, k)] = sval(ctx, l) > 0.0;
                let r = nrm3(l);
                star[idx(i, j, k)] = if r < ctx.r_in {
                    true
                } else if r > rcut {
                    false
                } else {
                    r < fold_radius(ctx, [l[0] / r, l[1] / r, l[2] / r])
                };
            }
        }
    }
    let mut comp = vec![false; n * n * n];
    let c0 = idx(n / 2, n / 2, n / 2);
    let mut stack: Vec<(usize, usize, usize)> = Vec::new();
    if pos[c0] {
        comp[c0] = true;
        stack.push((n / 2, n / 2, n / 2));
    }
    while let Some((i, j, k)) = stack.pop() {
        for (di, dj, dk) in [(1i64, 0i64, 0i64), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
            let (a, b, c) = (i as i64 + di, j as i64 + dj, k as i64 + dk);
            if a < 0 || b < 0 || c < 0 || a >= n as i64 || b >= n as i64 || c >= n as i64 {
                continue;
            }
            let (a, b, c) = (a as usize, b as usize, c as usize);
            if pos[idx(a, b, c)] && !comp[idx(a, b, c)] {
                comp[idx(a, b, c)] = true;
                stack.push((a, b, c));
            }
        }
    }
    let mism = comp.iter().zip(star.iter()).filter(|(a, b)| a != b).count();
    let soft = soft_points(ctx, hb);
    g.ok("C3", viol == 0 && mism == 0 && soft.is_empty(), format!("rays with a second sign change of s between R_IN and r_f (600 rays, step 0.001): {viol}; 81^3 grid: cells where the component of 0 differs from the star set: {mism} of {}; soft points of F off the origin: {} {:?}", n * n * n, soft.len(), soft.iter().take(3).collect::<Vec<_>>()));
}

// ---------------------------------------------------------------- G-test

/// `D(l) = (pi - w_B(l)) + (pi - Omega(-l))`, `w_B = N` photon phases per frame: the real one-sided denominator (resonance at `D = 0`, `t = w_B + Omega = 2 pi`).
pub fn d_of(ctx: &Ctx, l: [f64; 3]) -> f64 {
    let wtot = ctx.n as f64 * photon_w_band(&ctx.list, l);
    let om = omega_of(walk_matrix(&ctx.list, [-l[0], -l[1], -l[2]]));
    (PI - wtot) + (PI - om)
}
/// `(r_f, dev, b)` along the ray `n`: `dev = |Omega(-l_f) - pi|` at the fold point, `b = |d w_B/dr| + |d Omega/dr|` there by central differences, `h = 1e-6`.
pub fn peak_data(ctx: &Ctx, n: [f64; 3]) -> (f64, f64, f64) {
    let rf = fold_radius(ctx, n);
    let wtot = |r: f64| ctx.n as f64 * photon_w_band(&ctx.list, [r * n[0], r * n[1], r * n[2]]);
    let om = |r: f64| omega_of(walk_matrix(&ctx.list, [-r * n[0], -r * n[1], -r * n[2]]));
    let h = 1e-6;
    let dw = (wtot(rf + h) - wtot(rf - h)) / (2.0 * h);
    let dom = (om(rf + h) - om(rf - h)) / (2.0 * h);
    (rf, (om(rf) - PI).abs(), dw.abs() + dom.abs())
}
/// `[volume, Int 1/(r^2+0.01), Int 1/|l - (pi/J) e_0|^2, wedge Int T, wedge Int T_lin, ...]` on the production point set of `lev`, and its point count
pub fn quad_pass(ctx: &Ctx, lev: usize) -> ([f64; 8], usize) {
    let pts = gen_points(ctx, &level(lev));
    let pj = PI / ctx.j;
    let f = |l: [f64; 3], tag: u8| -> [f64; 8] {
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let d2 = (l[0] - pj).powi(2) + l[1] * l[1] + l[2] * l[2];
        let (t, tl) = if tag == 2 {
            let r = r2.sqrt();
            let n = [l[0] / r, l[1] / r, l[2] / r];
            let dd = d_of(ctx, l);
            let (rf, dev, b) = peak_data(ctx, n);
            let den = dev + b * (rf - r);
            (1.0 / (r2 * dd * dd), 1.0 / (r2 * den * den))
        } else {
            (0.0, 0.0)
        };
        [1.0, 1.0 / (r2 + 0.01), 1.0 / d2, t, tl, 0.0, 0.0, 0.0]
    };
    (par_sum2(&pts, &f), pts.len())
}
/// the exact radial integral of `T_lin` summed over the level's directions: `Sum wo (1/b)[1/dev - 1/(dev + b (r_f - R_IN))]`
pub fn tlin_exact(ctx: &Ctx, lv: &Lv) -> f64 {
    let mut s = 0.0;
    for (n, wo) in dir_rule(lv).dirs {
        let (rf, dev, b) = peak_data(ctx, n);
        s += wo * (1.0 / b) * (1.0 / dev - 1.0 / (dev + b * (rf - ctx.r_in)));
    }
    s
}
/// gate A's box: midpoint grid on `[-hw, hw]^3`, `hw = 1.05 r_max`, `n` with `h <= 0.01 r_min`, the indicator `in_f` with the shell `[R_IN, rcut]`
pub fn brute(ctx: &Ctx, rmin: f64, rmax: f64) -> ([f64; 2], usize, f64) {
    let hw = 1.05 * rmax;
    let n = (2.0 * hw / (0.01 * rmin)).ceil() as usize;
    let h = 2.0 * hw / n as f64;
    let rcut = if ctx.cut.is_finite() { ctx.cut } else { 1.01 * rmax };
    let mut part = vec![[0.0f64; 2]; n];
    std::thread::scope(|s| {
        let chunk = n.div_ceil(nthreads());
        for (ci, out) in part.chunks_mut(chunk).enumerate() {
            s.spawn(move || {
                for (di, o) in out.iter_mut().enumerate() {
                    let i = ci * chunk + di;
                    let x = -hw + (i as f64 + 0.5) * h;
                    for j in 0..n {
                        let y = -hw + (j as f64 + 0.5) * h;
                        for k in 0..n {
                            let z = -hw + (k as f64 + 0.5) * h;
                            if in_f(ctx, [x, y, z], rcut) {
                                o[0] += h * h * h;
                                o[1] += h * h * h / (x * x + y * y + z * z + 0.01);
                            }
                        }
                    }
                }
            });
        }
    });
    (part.iter().fold([0.0f64; 2], |a, p| [a[0] + p[0], a[1] + p[1]]), n, hw)
}
/// G-test: volume and `Int 1/(r^2+0.01)` between levels 3 and 4 to 1e-9 (relative); gate A (level 4 against the brute-force grid, 3e-3); the `1/d^2` peak at the
/// boundary resonance `(pi/J) e_0` between levels 3 and 4 (5e-6 fine, 1e-3 coarse); the surface-peak tests on the wedge `T` and `T_lin` between levels 3 and 4
/// (fine: `max(5e-6, 2 x P's observed change)` and, on P itself, at most 2e-5; coarse: 1e-3). Prints the radial rule against the exact `T_lin` integral.
pub fn gate_test(ctx: &Ctx, g: &mut Gates) {
    let (rmin, rmax, nan, _) = geom_stats(ctx);
    if nan > 0 || g.geom_bad {
        g.put("G-test", "SKIP", format!("the fold search found no zero on {nan} rays (see G-F)"));
        return;
    }
    let rel = |a: f64, b: f64| (a - b).abs() / b.abs().max(1e-300);
    let (s3, n3) = quad_pass(ctx, 3);
    let ex3 = tlin_exact(ctx, &level(3));
    println!("  G-test level 3: {n3} points  volume {:.10}  Int 1/(r^2+.01) {:.10}  peak {:.9}  Int T {:.9}  Int T_lin {:.9} (exact radial {:.9})", s3[0], s3[1], s3[2], s3[3], s3[4], ex3);
    let (s4, n4) = quad_pass(ctx, 4);
    let ex4 = tlin_exact(ctx, &level(4));
    println!("  G-test level 4: {n4} points  volume {:.10}  Int 1/(r^2+.01) {:.10}  peak {:.9}  Int T {:.9}  Int T_lin {:.9} (exact radial {:.9})", s4[0], s4[1], s4[2], s4[3], s4[4], ex4);
    let (b, nb, hw) = brute(ctx, rmin, rmax);
    println!("  G-test gate A box: half-width {hw:.4}, n = {nb}, brute force (midpoint) volume {:.6}  Int 1/(r^2+.01) {:.6}", b[0], b[1]);
    let (cv, cf2, cpk, ct, ctl) = (rel(s4[0], s3[0]), rel(s4[1], s3[1]), rel(s4[2], s3[2]), rel(s4[3], s3[3]), rel(s4[4], s3[4]));
    let (av, af2) = (rel(s4[0], b[0]), rel(s4[1], b[1]));
    let pk_bar = if ctx.tier == Tier::Fine { 5e-6 } else { 1e-3 };
    let sf_bar = match ctx.tier {
        Tier::Coarse => 1e-3,
        Tier::Fine => {
            if ctx.name == "P" { 2e-5 } else { 5e-6f64.max(2.0 * ctx.pchange.unwrap_or(0.0)) }
        }
    };
    let obs = ct.max(ctl);
    let ok = cv <= 1e-9 && cf2 <= 1e-9 && av <= 3e-3 && af2 <= 3e-3 && cpk <= pk_bar && ct <= sf_bar && ctl <= sf_bar;
    let note = if ctx.tier == Tier::Fine && ctx.name != "P" && ctx.pchange.is_none() { " [P's row not supplied (--pchange): the bar is the floor 5e-6]" } else { "" };
    g.ok("G-test", ok, format!("levels 3 to 4 relative change: volume {cv:.2e}, Int 1/(r^2+.01) {cf2:.2e} (bar 1e-9); peak at (pi/J)e_0 {cpk:.2e} (bar {pk_bar:.0e}); surface-peak T {ct:.2e}, T_lin {ctl:.2e} (bar {sf_bar:.1e}; the observed change to quote as --pchange: {obs:.3e}){note}; gate A (level 4 vs brute force) volume {av:.2e}, f2 {af2:.2e} (bar 3e-3); T_lin rule vs exact radial: level 3 {:.2e}, level 4 {:.2e}", rel(s3[4], ex3), rel(s4[4], ex4)));
}

// ---------------------------------------------------------------- G-sing

/// `|Omega(-l_f) - pi|` at the fold point of the ray `n`
pub fn dev_at(ctx: &Ctx, n: [f64; 3]) -> f64 {
    let rf = fold_radius(ctx, n);
    if !rf.is_finite() {
        return f64::NAN;
    }
    (omega_of(walk_matrix(&ctx.list, [-rf * n[0], -rf * n[1], -rf * n[2]])) - PI).abs()
}
/// G-sing: the zeros of `dev` on the fold found by refinement from a 6000-ray scan (local minima below 0.1, plus the six axes), the number off the six axis points
/// (an exact resonance point off the six is G), and `s_res`, the median of `dev/dist` over the fold for `0.02 < dist < 0.3`, `dist` from the nearest boundary point `+-(pi/J) e_a`.
pub fn gate_sing(ctx: &Ctx, g: &mut Gates) {
    if g.geom_bad {
        g.put("G-sing", "SKIP", "geometry invalid (see G-F)".into());
        return;
    }
    let mut dirs = fib_dirs(6000);
    for a in 0..3 {
        for sg in [1.0, -1.0] {
            let mut e = [0.0; 3];
            e[a] = sg;
            dirs.push(e);
        }
    }
    let dev: Vec<f64> = dirs.iter().map(|&n| dev_at(ctx, n)).collect();
    let cosr = 0.12f64.cos();
    let mut cands: Vec<usize> = Vec::new();
    for i in 0..dirs.len() {
        if !dev[i].is_finite() || dev[i] >= 0.1 {
            continue;
        }
        let mut is_min = true;
        for j in 0..dirs.len() {
            if j != i && dev[j].is_finite() && dev[j] < dev[i] && dirs[i][0] * dirs[j][0] + dirs[i][1] * dirs[j][1] + dirs[i][2] * dirs[j][2] > cosr {
                is_min = false;
                break;
            }
        }
        if is_min {
            cands.push(i);
        }
    }
    for i in dirs.len() - 6..dirs.len() {
        if !cands.contains(&i) {
            cands.push(i);
        }
    }
    cands.truncate(300);
    let mut zeros: Vec<[f64; 3]> = Vec::new();
    for &i in &cands {
        let (mut n, mut fv, mut st) = (dirs[i], dev[i], 0.02);
        while st > 1e-14 && fv > 1e-13 {
            let (e1, e2) = tangent_basis(n);
            let mut best = (n, fv);
            for (a, b) in [(1.0, 0.0), (-1.0, 0.0), (0.0, 1.0), (0.0, -1.0), (1.0, 1.0), (1.0, -1.0), (-1.0, 1.0), (-1.0, -1.0)] {
                let c = unit3([0usize, 1, 2].map(|k| n[k] + st * (a * e1[k] + b * e2[k])));
                let fc = dev_at(ctx, c);
                if fc < best.1 {
                    best = (c, fc);
                }
            }
            if best.1 < fv {
                n = best.0;
                fv = best.1;
            } else {
                st *= 0.5;
            }
        }
        if fv < 1e-6 && !zeros.iter().any(|z| nrm3([z[0] - n[0], z[1] - n[1], z[2] - n[2]]) < 1e-5) {
            zeros.push(n);
        }
    }
    let axis_dist = |n: [f64; 3]| (0..3).map(|a| (n[a].abs() - 1.0).abs().max(nrm3([n[(a + 1) % 3], n[(a + 2) % 3], 0.0]))).fold(f64::INFINITY, f64::min);
    let off: Vec<&[f64; 3]> = zeros.iter().filter(|z| axis_dist(**z) > 1e-6).collect();
    let on = zeros.len() - off.len();
    let mut ratios: Vec<f64> = Vec::new();
    for (i, &n) in dirs.iter().take(6000).enumerate() {
        let rf = fold_radius(ctx, n);
        if !rf.is_finite() {
            continue;
        }
        let l = [rf * n[0], rf * n[1], rf * n[2]];
        let dist = (0..3)
            .flat_map(|a| [1.0f64, -1.0].map(move |sg| (a, sg)))
            .map(|(a, sg)| {
                let mut c = [0.0; 3];
                c[a] = sg * PI / ctx.j;
                nrm3([l[0] - c[0], l[1] - c[1], l[2] - c[2]])
            })
            .fold(f64::INFINITY, f64::min);
        if dist > 0.02 && dist < 0.3 && dev[i].is_finite() {
            ratios.push(dev[i] / dist);
        }
    }
    ratios.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let s_res = if ratios.is_empty() { f64::NAN } else { ratios[ratios.len() / 2] };
    g.ok("G-sing", off.is_empty() && on == 6, format!("{} candidates refined; zeros of dev (< 1e-6): {} on the six axis points, {} off them {:?} (an exact resonance point off the six is G); s_res = median dev/dist over {} fold points {s_res:.3} (a report)", cands.len(), on, off.len(), off, ratios.len()));
}

// ---------------------------------------------------------------- E1

/// `D_j(r) = r^3 <g_j>` over the sphere of radius `r` (the Gauss-Legendre sphere rule, `nth = 26`, exact to harmonic 51)
pub fn shell_d(ctx: &Ctx, r: f64, rule: &[([f64; 3], f64)]) -> [f64; 3] {
    let mut s = [0.0f64; 3];
    for (n, w) in rule {
        let g = g_all(ctx, [r * n[0], r * n[1], r * n[2]]);
        for j in 0..3 {
            s[j] += w * g[j];
        }
    }
    [0usize, 1, 2].map(|j| r * r * r * s[j] / (4.0 * PI))
}
/// E1 (C1, shell flat): at `r = 1e-5` and `3e-5` `|D_j| <= 3e-5`, `|D_j(3e-5) - D_j(1e-5)| <= 3e-5`, and the dropped-core estimate below `1e-5`
/// (the shell `[RMIN, 8e-6]` of the `D_j` over `6.39`). Failing it is outcome N.
pub fn gate_e1(ctx: &Ctx, g: &mut Gates) {
    let (d1, d3, core) = e1_values(ctx);
    e1_verdict(g, d1, d3, core);
}
/// `(D_j(1e-5), D_j(3e-5), dropped-core estimate)` of E1 (no verdict).
pub fn e1_values(ctx: &Ctx) -> ([f64; 3], [f64; 3], [f64; 3]) {
    let rule = sphere_rule(26);
    let d1 = shell_d(ctx, 1e-5, &rule);
    let d3 = shell_d(ctx, 3e-5, &rule);
    let (xg, wg) = gauss_legendre(3);
    let (u0, u1) = (RMIN.ln(), 8e-6f64.ln());
    let mut core = [0.0f64; 3];
    for q in 0..3 {
        let u = 0.5 * (xg[q] + 1.0) * (u1 - u0) + u0;
        let d = shell_d(ctx, u.exp(), &rule);
        for j in 0..3 {
            core[j] += 4.0 * PI * wg[q] * 0.5 * (u1 - u0) * d[j] / 6.39;
        }
    }
    (d1, d3, core)
}
/// The bars of E1 on the three arrays.
pub fn e1_ok(d1: [f64; 3], d3: [f64; 3], core: [f64; 3]) -> bool {
    let m1 = d1.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    let m3 = d3.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    let md = (0..3).map(|j| (d3[j] - d1[j]).abs()).fold(0.0, f64::max);
    let mc = core.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    m1 <= 3e-5 && m3 <= 3e-5 && md <= 3e-5 && mc < 1e-5
}
fn e1_verdict(g: &mut Gates, d1: [f64; 3], d3: [f64; 3], core: [f64; 3]) {
    let m1 = d1.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    let m3 = d3.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    let md = (0..3).map(|j| (d3[j] - d1[j]).abs()).fold(0.0, f64::max);
    let mc = core.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    g.ok("E1", m1 <= 3e-5 && m3 <= 3e-5 && md <= 3e-5 && mc < 1e-5, format!("D_j(1e-5) = ({:+.3e}, {:+.3e}, {:+.3e}), D_j(3e-5) = ({:+.3e}, {:+.3e}, {:+.3e}) (bar |D| <= 3e-5); max |D(3e-5) - D(1e-5)| {md:.2e} (bar 3e-5); dropped-core estimate {:+.2e} {:+.2e} {:+.2e} (bar < 1e-5); b2 predicted D = 1.5", d1[0], d1[1], d1[2], d3[0], d3[1], d3[2], core[0], core[1], core[2]));
}

/// All gates of the stake for the beat, in its run order. With a plant, stops when the named gates have failed (the plant is caught) and prints the verdict.
pub fn run_gates(ctx: &Ctx, only: Option<Vec<String>>) {
    println!("gates for beat {}: N = {}, J = {}, R_IN = {}, tier {:?}, covariant {}, plant {:?}", ctx.name, ctx.n, ctx.j, ctx.r_in, ctx.tier, ctx.covariant, ctx.plant);
    let mut g = Gates { rows: Vec::new(), only, geom_bad: false };
    let expect = ctx.plant.as_deref().map(plant_expect);
    for tag in ORDER {
        if !g.want(tag) {
            continue;
        }
        let t0 = std::time::Instant::now();
        match tag {
            "G-L" => gate_l(ctx, &mut g),
            "G-D" => gate_d(ctx, &mut g),
            "G-N" => gate_n(ctx, &mut g),
            "G-Ward" => gate_ward(ctx, &mut g),
            "G-table" => gate_table(ctx, &mut g),
            "G-U" => gate_u(ctx, &mut g),
            "G-V" => gate_v(ctx, &mut g),
            "G-screw" => gate_screw(ctx, &mut g),
            "G-F" => gate_f(ctx, &mut g),
            "C3" => gate_c3(ctx, &mut g),
            "G-test" => gate_test(ctx, &mut g),
            "G-sing" => gate_sing(ctx, &mut g),
            _ => gate_e1(ctx, &mut g),
        }
        println!("  ({tag}: {:.0} s)", t0.elapsed().as_secs_f64());
        if let Some((tags, excl)) = expect {
            if !excl && !tags.is_empty() && tags.iter().all(|t| g.failed(t)) {
                println!("  plant caught by {:?}: the remaining gates are not run", tags);
                break;
            }
        }
    }
    let fails: Vec<&str> = g.rows.iter().filter(|(_, s)| s == "FAIL").map(|(t, _)| t.as_str()).collect();
    println!("SUMMARY beat {}: failing gates {:?}; E2 is printed by `run`; G-P by `run` at levels 2 and 3 on P", ctx.name, fails);
    if let (Some(p), Some((tags, excl))) = (ctx.plant.as_deref(), expect) {
        let caught = tags.iter().all(|t| g.failed(t)) && (!excl || fails.iter().all(|f| tags.contains(f)));
        let extra = match p {
            "broken_reversal" => " (G-P is read from `run 2` and `run 3` on this list)",
            "control_covariant" => " (E2 is read from `run`)",
            _ => "",
        };
        println!("PLANT {p}: {} (named gate(s) {:?}{}){extra}", if caught { "CAUGHT" } else { "NOT CAUGHT" }, tags, if excl { ", and no other failing" } else { "" });
    }
}

// ================================================================ the table: outcomes per beat and the survey's branch

/// `(PV integral, X_j)` per axis from a saved `run` output (`  j=0: PV integral ... X_j = ...`)
pub fn read_level(dir: &std::path::Path, name: &str, lev: usize) -> Option<([f64; 3], [f64; 3])> {
    let txt = std::fs::read_to_string(dir.join(format!("{name}_L{lev}.txt"))).ok()?;
    let (mut pv, mut x) = ([f64::NAN; 3], [f64::NAN; 3]);
    for line in txt.lines() {
        let t: Vec<&str> = line.split_whitespace().collect();
        if t.len() >= 7 && t[0].starts_with("j=") && t[1] == "PV" && t[2] == "integral" {
            let j: usize = t[0].trim_start_matches("j=").trim_end_matches(':').parse().ok()?;
            let p = t.iter().position(|w| *w == "X_j")?;
            if j < 3 {
                pv[j] = t[3].parse().ok()?;
                x[j] = t[p + 2].parse().ok()?;
            }
        }
    }
    if pv.iter().chain(x.iter()).any(|v| v.is_nan()) { None } else { Some((pv, x)) }
}
/// the last `GATE <tag> <STATUS>` line per tag of `<name>_gates.txt`
pub fn read_gates(dir: &std::path::Path, name: &str) -> Option<Vec<(String, String)>> {
    let txt = std::fs::read_to_string(dir.join(format!("{name}_gates.txt"))).ok()?;
    let mut v: Vec<(String, String)> = Vec::new();
    for line in txt.lines() {
        let t: Vec<&str> = line.split_whitespace().collect();
        if t.len() >= 3 && t[0] == "GATE" {
            v.retain(|(tag, _)| tag != t[1]);
            v.push((t[1].to_string(), t[2].to_string()));
        }
    }
    Some(v)
}
pub fn mean3(v: [f64; 3]) -> f64 {
    (v[0] + v[1] + v[2]) / 3.0
}
pub fn spread3(v: [f64; 3]) -> f64 {
    v.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min)
}

#[derive(Clone, Debug)]
pub struct Outcome {
    /// "1" an instrument-validity gate failed (survey branch 1), "G", "N", "D", "H", "O", "PENDING"
    code: &'static str,
    q: Vec<&'static str>,
    note: String,
}

/// The readings that are n/a at a beat (undefined there): they are supported by any H there.
pub fn na_readings(name: &str) -> Vec<&'static str> {
    match beat_params(name) {
        None => RL.to_vec(),
        Some(bp) => (0..5).filter(|&i| !bp.avail[i] || (i == 4 && bp.rho_ln.is_none())).map(|i| RL[i]).collect(),
    }
}

/// The stake's order of decision for one beat: rule 1 (instrument gates; on P also G-test, G-F, C3, G-sing, E1, G-P), rule 2 (beat gates G-F, G-test, G-sing;
/// a covariant list's spread above 1e-6; level 4 or readability), rule 3 (E1, C3: N), rule 4 (spread above the window on a non-covariant list: D), rule 5 (H or O
/// on `PV`, the mean over the axes, at the beat's tier). Missing files give PENDING (or, with E1/C3 failing, N, which needs no run).
pub fn decide(dir: &std::path::Path, name: &str) -> Outcome {
    let mk = |code: &'static str, q: Vec<&'static str>, note: String| Outcome { code, q, note };
    let gates = read_gates(dir, name);
    let fail = |tag: &str| gates.as_ref().map_or(false, |g| g.iter().any(|(t, s)| t == tag && s == "FAIL"));
    let (l2, l3, l4) = (read_level(dir, name, 2), read_level(dir, name, 3), read_level(dir, name, 4));
    let mut nogate = String::new();
    if gates.is_none() {
        nogate = " (no gates file: the outcome assumes no gate failed)".to_string();
    }
    // rule 1
    let mut inst: Vec<&str> = vec!["G-L", "G-D", "G-N", "G-Ward", "G-U", "G-V", "G-table", "G-screw"];
    if name == "P" {
        inst.extend(["G-test", "G-F", "C3", "G-sing", "E1"]);
    }
    let mut f1: Vec<String> = inst.iter().filter(|t| fail(t)).map(|t| t.to_string()).collect();
    if name == "P" {
        for (lev, b) in BANKED_P.iter().take(2) {
            if let Some((_, x)) = read_level(dir, name, *lev) {
                let dev = (0..3).map(|j| (x[j] - b[j]).abs()).fold(0.0, f64::max);
                if dev >= 1e-9 {
                    f1.push(format!("G-P(level {lev}: {dev:.2e})"));
                }
            }
        }
        if let Some((_, x)) = l3 {
            if spread3(x) > 1e-6 {
                f1.push("E2".to_string());
            }
        }
    }
    if !f1.is_empty() {
        return mk("1", vec![], format!("instrument-validity gate failed: {f1:?}"));
    }
    // rule 2: beat gates
    let f2: Vec<&str> = ["G-F", "G-test", "G-sing"].iter().filter(|t| fail(t)).cloned().collect();
    if !f2.is_empty() {
        return mk("G", vec![], format!("beat gate failed: {f2:?}"));
    }
    let n_fail = fail("E1") || fail("C3");
    let Some((_, x3)) = l3 else {
        return if n_fail { mk("N", vec![], format!("E1 or C3 failed (no level-3 run needed){nogate}")) } else { mk("PENDING", vec![], "level 3 absent".into()) };
    };
    let (m3, sp3) = (mean3(x3), spread3(x3));
    let win = x_window(name);
    if covariant_of(name) && sp3 > 1e-6 {
        return mk("G", vec![], format!("covariant list, spread of X_j {sp3:.2e} above 1e-6"));
    }
    let classes = classes_for(name);
    let class_of = |xm: f64| -> Option<usize> { classes.iter().position(|c| (xm - c.x()).abs() <= win) };
    let c3 = class_of(m3);
    // level 4 and readability (needed for an H or O at level 3)
    let mut l4note = String::new();
    if let (Some((_, x4)), Some((_, x2))) = (l4, l2) {
        let (m4, m2) = (mean3(x4), mean3(x2));
        let same = class_of(m4) == c3;
        let shrink = (m4 - m3).abs() < (m3 - m2).abs();
        let coarse_ok = tier_of(name) == Tier::Fine || !gap_min_x(name).is_finite() || (m3 - m2).abs() <= gap_min_x(name) / 16.0;
        if !(same && shrink && coarse_ok) {
            return mk("G", vec![], format!("level 4 does not confirm: same class {same}, step shrinks {shrink} (|X4-X3| {:.2e} vs |X3-X2| {:.2e}), coarse step bar {coarse_ok}", (m4 - m3).abs(), (m3 - m2).abs()));
        }
        l4note = format!("; level 4 confirms (|X4-X3| {:.2e} < |X3-X2| {:.2e})", (m4 - m3).abs(), (m3 - m2).abs());
    }
    if n_fail {
        return mk("N", vec![], format!("E1 or C3 failed{nogate}"));
    }
    if !covariant_of(name) && sp3 > win {
        return mk("D", vec![], format!("axes differ: spread {sp3:.2e} above the window {win:.2e}"));
    }
    if l4.is_none() || l2.is_none() {
        let prov = match c3 { Some(i) => format!("H({})", classes[i].labels.join(",")), None => "O".to_string() };
        return mk("PENDING", vec![], format!("level-3 result {prov} awaits level 4 and level 2 (readability){nogate}"));
    }
    match c3 {
        Some(i) => mk("H", classes[i].labels.clone(), format!("PV {:+.5} within the window of class {} (PV {:+.5}); X {:.7} vs {:.7}, window {:.2e}{l4note}{nogate}", pv_of_x(m3), classes[i].labels.join(","), classes[i].pv(), m3, classes[i].x(), win)),
        None => {
            let (mut best, mut bi) = (f64::INFINITY, 0usize);
            for (i, c) in classes.iter().enumerate() {
                if (m3 - c.x()).abs() < best {
                    best = (m3 - c.x()).abs();
                    bi = i;
                }
            }
            let other = x_window_other(name);
            let near = if classes.is_empty() { "no predicted class".to_string() } else { format!("nearest class {} at {:.2} windows ({:.2e} in X); inside the other tier's window ({:.2e}): {}", classes[bi].labels.join(","), best / win, best, other, best <= other) };
            mk("O", vec![], format!("X {m3:.7} outside every window ({win:.2e}); {near}{l4note}{nogate}"))
        }
    }
}

pub fn table(dir: &std::path::Path) {
    println!("BEAT-SURVEY-2 table from {}", dir.display());
    let mut outs: Vec<(&str, Outcome)> = Vec::new();
    for name in BEATS {
        let o = decide(dir, name);
        let (l2, l3, l4) = (read_level(dir, name, 2), read_level(dir, name, 3), read_level(dir, name, 4));
        let show = |l: Option<([f64; 3], [f64; 3])>| l.map_or("      -".to_string(), |v| format!("{:+.7} (spread {:.1e})", mean3(v.1), spread3(v.1)));
        println!("{name:8} tier {:?}: X mean L2 {}  L3 {}  L4 {}", tier_of(name), show(l2), show(l3), show(l4));
        if let Some((pv, _)) = l3 {
            println!("{:8} PV (mean over j) at level 3 {:+.5}; classes: {}", "", mean3(pv), classes_for(name).iter().map(|c| format!("{} {:+.5}", c.labels.join(","), c.pv())).collect::<Vec<_>>().join("; "));
        }
        println!("{:8} outcome {}{}  {}", "", o.code, if o.q.is_empty() { String::new() } else { format!("({})", o.q.join(",")) }, o.note);
        outs.push((name, o));
    }
    // plants not caught
    let mut plant_fault: Vec<String> = Vec::new();
    if let Ok(rd) = std::fs::read_dir(dir) {
        for e in rd.flatten() {
            let fname = e.file_name().to_string_lossy().to_string();
            if fname.starts_with("plant_") {
                if let Ok(t) = std::fs::read_to_string(e.path()) {
                    if t.lines().any(|l| l.starts_with("PLANT") && l.contains("NOT CAUGHT")) {
                        plant_fault.push(fname);
                    }
                }
            }
        }
    }
    // the branch
    let pending: Vec<&str> = outs.iter().filter(|(_, o)| o.code == "PENDING").map(|(n, _)| *n).collect();
    let rule1: Vec<&str> = outs.iter().filter(|(_, o)| o.code == "1").map(|(n, _)| *n).collect();
    let w: Vec<&(&str, Outcome)> = outs.iter().filter(|(n, o)| *n != "P" && (o.code == "H" || o.code == "O") && !(*n == "Pmirror" && o.code == "H")).collect();
    let v: Vec<&str> = outs.iter().filter(|(n, o)| *n != "P" && (o.code == "N" || o.code == "D")).map(|(n, _)| *n).collect();
    let mut rstar: Vec<&'static str> = RL.to_vec();
    for (n, o) in &w {
        if o.code == "H" {
            let mut s: Vec<&'static str> = o.q.clone();
            s.extend(na_readings(n));
            rstar.retain(|r| s.contains(r));
        }
    }
    let any_o = w.iter().any(|(_, o)| o.code == "O");
    let (branch, what) = if !rule1.is_empty() || !plant_fault.is_empty() {
        (1, format!("instrument fault: beats {rule1:?}, plants not caught {plant_fault:?}"))
    } else if w.is_empty() && !v.is_empty() {
        (2, format!("beat P is singled out by the criterion: every other beat read is N or D ({v:?})"))
    } else if w.is_empty() {
        (3, "no second beat read (every other beat G or not run); R* = all five".to_string())
    } else if any_o || rstar.is_empty() {
        (4, format!("no reading general: W = {:?}; O in W: {any_o}; R* = {rstar:?}", w.iter().map(|(n, o)| format!("{n}:{}", o.code)).collect::<Vec<_>>()))
    } else if rstar.len() == 1 {
        (5, format!("one reading survives: {} (W = {:?})", rstar[0], w.iter().map(|(n, _)| *n).collect::<Vec<_>>()))
    } else {
        (6, format!("several survive: {rstar:?} (W = {:?}); the beats that would split them are those with an n/a or G outcome", w.iter().map(|(n, _)| *n).collect::<Vec<_>>()))
    };
    println!("W (H or O, Pmirror only as O) = {:?}; V (N or D) = {v:?}; R* = {rstar:?}", w.iter().map(|(n, o)| format!("{n}:{}", o.code)).collect::<Vec<_>>());
    if !pending.is_empty() {
        println!("PENDING beats (their level runs or gates are absent): {pending:?}; the branch below is provisional");
    }
    println!("SURVEY BRANCH {branch}: {what}");
}

// ================================================================ building the context, main

pub fn list_by_name(name: &str, pl: &Plants) -> Vec<Sub> {
    if let Some(w) = World::parse(name) {
        return w.list().list;
    }
    if let Some(m) = nu_mask(name) {
        return beat_frames_list([Cut(m), Cut(0), Cut(0)]).list;
    }
    match name {
        "P" => {
            if pl.broken_reversal { broken_reversal_list() } else { beat_list() }
        }
        "rev" => beat_rev_list(),
        "Pmirror" => beat_mirror_list(),
        "b1" => beat_frame3_list(1.0),
        "b2" => beat_frame3_list(0.5),
        "d6" | "d7" | "d9" => {
            let kd: usize = name[1..].parse().unwrap();
            if pl.split_merge {
                beat_list() // the plant: the constructor returns P's list under the d name (a merge of the cut)
            } else if pl.split_bad && kd == 6 {
                let mut v = beat_split_list(6);
                for b in 0..3 {
                    v[b * 6 + 3].alpha = 0.4; // the central split .5 + .4 (changes U)
                }
                v
            } else {
                beat_split_list(kd)
            }
        }
        "e2" => beat_two_list(),
        "e4" => beat_four_list(),
        "PP" => beat_pp_list(),
        "PPrev" => beat_fwd_rev_list(),
        "S" => six_order_list(),
        "control" => control_list(),
        _ => panic!("unknown beat {name}; known: {:?}", BEATS),
    }
}

/// The beat's context: list, `N`, `J` (per-axis sums of `alpha`, asserted equal), `R_IN` (P's 1.0 on P, the d family and `rev`; else 0.9 x the minimum first-fold radius
/// of the ray scan, printed), the fold-scan cap (2 pi; 0.6 under `cap06`), the tier and the covariance status.
pub fn make_ctx(name: &str, plant: Option<&str>, mirror: bool, pchange: Option<f64>) -> Ctx {
    let pl = plants_from(plant);
    let list = list_by_name(name, &pl);
    let n = frame_count(&list);
    let mut h = [0.0f64; 3];
    for s in &list {
        h[s.axis] += s.alpha;
    }
    assert!((h[0] - h[1]).abs() < 1e-12 && (h[1] - h[2]).abs() < 1e-12, "hop weight per axis differs: {h:?}");
    let covariant = covariant_of(name) || (pl.control_covariant && name == "control");
    let mut ctx = Ctx {
        list,
        po: PlantOpts { mirror_links: mirror, ..PlantOpts::default() },
        name: name.to_string(),
        n,
        j: h[0],
        r_in: 1.0,
        cut: if pl.cut112 { 1.12 } else { f64::INFINITY },
        scan_steps: 60,
        tier: tier_of(name),
        covariant,
        pl,
        pchange,
        plant: plant.map(|s| s.to_string()),
    };
    if !keeps_p_constants(name) && !ctx.pl.rin1 {
        let (lo, hi, bad) = first_fold_range(&ctx);
        assert!(lo.is_finite(), "no first fold found on any ray");
        ctx.r_in = 0.9 * lo;
        println!("R_IN scan: first-fold radius over the probe and 6000 Fibonacci rays in [{lo:.6}, {hi:.6}] ({bad} rays without a zero below 2 pi); R_IN = 0.9 x min = {:.6}", ctx.r_in);
    }
    ctx.scan_steps = if ctx.pl.cap06 { 60 } else { ((2.0 * PI - ctx.r_in) / 0.01).ceil() as usize };
    ctx
}

// ================================================================ PRICE-FORM-1, the main test (PRICE_FORM1_STAKE.md with PRICE_FORM1_AMEND1.md)
//
// `price <sub> [--plant M1..M6|P11]`. Every gate prints `GATE <tag> PASS|FAIL <detail>` and a machine line `PF ...` that `price read <dir>` parses.
//   gold          G-OLD's half that is not a run: the point counts of levels 1 to 4 through the production path (level 2's X is `run 2`'s G-P)
//   count6        level 6's counts (amendment 2: level 6 is unconditional)
//   count5        G-COUNT5: level 5's directions, radial points per direction and points; the volume of F on level 5's points (G-F5's volume, geometry only)
//   sub           G-SUB: 10,000 level-4 points from the shared panels found among level 5's points, same position and weight, same integrand
//   gfp [counts]  G-FP: the decoupled path at level 2's settings against level 2's banked X_j (1e-9); the four arms' point counts
//   gcal          G-CAL: the boundary peak 1/|l - (pi/3) e_0|^2 at m = 9, 12, 15, 18 (ng 6, inner panel 0.25), Aitken on 9, 12, 15 against 18
//   fp            FP, the radial arm (level 2's directions; level 4's radial rules against refined ones): D_FP
//   fpdir         FP-dir, the direction arm (m = 12; direction ng 6 against ng 8; level 4's inner rule, wedge depth 12 ng 6): D_dir
//   read <dir>    every gate from the records in <dir>, G-MODE, then the branch (holon_unify::price_form1::read_main); no branch without level 6

pub const PF_COUNTS_OLD: [usize; 4] = [1_580_544, 11_400_000, 60_450_624, 95_551_488];
pub const PF_DIRS5: usize = 311_904;
pub const PF_RADIAL5: usize = 450;
pub const PF_POINTS5: usize = 140_356_800;
pub const PF_DIRS6: usize = 418_176;
pub const PF_RADIAL6: usize = 468;
pub const PF_POINTS6: usize = 195_706_368;
pub const PF_VOL_F: f64 = 4.95968318;

fn pf_integrand(ctx: &Ctx) -> impl Fn([f64; 3], u8) -> [f64; 8] + Sync + '_ {
    move |l: [f64; 3], _tag: u8| -> [f64; 8] {
        let g = g_all(ctx, l);
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let r5 = r2 * r2 * r2.sqrt();
        let q = |j: usize| 0.25 * (r2 - 3.0 * l[j] * l[j]) / r5;
        [g[0], g[1], g[2], 1.0, q(0), q(1), q(2), 0.0]
    }
}
fn pf_ones(_l: [f64; 3], _t: u8) -> [f64; 8] {
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
}
/// `(points, directions, volume)` of a spec, nothing held
pub fn pf_geometry(ctx: &Ctx, s: &Spec) -> (usize, usize, f64) {
    let (tot, _, _, np, nd) = stream_sum(ctx, s, &pf_ones);
    (np, nd, tot[0])
}
/// One band integral on a spec, streamed: `(PV_j, points, seconds)`; prints the arm and its `PF ARM` line.
pub fn pf_arm(ctx: &Ctx, tag: &str, s: &Spec) -> ([f64; 3], usize) {
    let t0 = std::time::Instant::now();
    let f = pf_integrand(ctx);
    let (tot, inn, _, np, nd) = stream_sum(ctx, s, &f);
    let pv = [tot[0], tot[1], tot[2]];
    let x = [x_of_pv(pv[0]), x_of_pv(pv[1]), x_of_pv(pv[2])];
    println!("  arm {tag}: {s:?}");
    println!("    {nd} directions, {np} points, {:.0} s; PV_j {:+.10} {:+.10} {:+.10} (mean {:+.10}); X_j {:+.10} {:+.10} {:+.10}; volume {:.10}; quadrupole {:+.2e} {:+.2e} {:+.2e}; core {:+.2e}",
        t0.elapsed().as_secs_f64(), pv[0], pv[1], pv[2], (pv[0] + pv[1] + pv[2]) / 3.0, x[0], x[1], x[2], tot[3], tot[4], tot[5], tot[6], (inn[0] + inn[1] + inn[2]) / 3.0 / 6.39);
    println!("PF ARM {tag} {np} {:.17e} {:.17e} {:.17e}", pv[0], pv[1], pv[2]);
    (pv, np)
}

pub fn pf_gold(ctx: &Ctx) {
    let mut ok = true;
    let mut det = String::new();
    for k in 1..=4usize {
        let lv = level_pl(k, &ctx.pl);
        let s = spec_of(&lv, &ctx.pl);
        let (np, nd, vol) = pf_geometry(ctx, &s);
        let want = PF_COUNTS_OLD[k - 1];
        ok &= np == want;
        det += &format!("level {k} (nth {}, m {}, ng {}): {np} points (want {want}), {nd} directions, volume {vol:.10}; ", lv.nth, s.m_dir, s.ng_dir);
    }
    for (nth, want) in [(12usize, (6usize, 4usize)), (18, (9, 5)), (26, (12, 6)), (34, (15, 6))] {
        let got = dir_m_ng(nth, ctx.pl.pf_m5);
        ok &= got == want;
        det += &format!("dir_rule nth {nth} -> {got:?} (want {want:?}); ");
    }
    println!("GATE G-OLD-COUNTS {} {det}(level 2's X_j against the banked values is `run 2`'s G-P line)", if ok { "PASS" } else { "FAIL" });
    println!("PF GATE G-OLD-COUNTS {}", if ok { "PASS" } else { "FAIL" });
}

pub fn pf_count5(ctx: &Ctx) {
    let lv = level_pl(5, &ctx.pl);
    let s = spec_of(&lv, &ctx.pl);
    let (np, nd, vol) = pf_geometry(ctx, &s);
    let per = if nd > 0 && np % nd == 0 { np / nd } else { 0 };
    let ok = nd == PF_DIRS5 && per == PF_RADIAL5 && np == PF_POINTS5;
    println!("GATE G-COUNT5 {} level 5 {s:?}: {nd} directions (want {PF_DIRS5}), {per} radial points per direction (want {PF_RADIAL5}; 0 = not constant), {np} points (want {PF_POINTS5})", if ok { "PASS" } else { "FAIL" });
    println!("PF GATE G-COUNT5 {}", if ok { "PASS" } else { "FAIL" });
    let vok = (vol - PF_VOL_F).abs() <= 1e-8;
    println!("GATE G-F5-VOLUME-GEOMETRY {} volume of F on level 5's points {vol:.10} (want {PF_VOL_F} to 1e-8; the run's own volume is read from `run 5`)", if vok { "PASS" } else { "FAIL" });
}

/// Level 6's counts (amendment 1 (b)): `418,176` directions x `468` radial points = `195,706,368`.
pub fn pf_count6(ctx: &Ctx) {
    let s = spec_of(&level_pl(6, &ctx.pl), &ctx.pl);
    let (np, nd, vol) = pf_geometry(ctx, &s);
    let per = if nd > 0 && np % nd == 0 { np / nd } else { 0 };
    let ok = nd == PF_DIRS6 && per == PF_RADIAL6 && np == PF_POINTS6;
    println!("GATE G-COUNT6 {} level 6 {s:?}: {nd} directions (want {PF_DIRS6}), {per} radial points per direction (want {PF_RADIAL6}), {np} points (want {PF_POINTS6}); volume {vol:.10}", if ok { "PASS" } else { "FAIL" });
    println!("PF GATE G-COUNT6 {}", if ok { "PASS" } else { "FAIL" });
}

pub fn pf_sub(ctx: &Ctx) {
    let s4 = spec_of(&level(4), &Plants::default());
    let s5 = spec_of(&level_pl(5, &ctx.pl), &ctx.pl);
    let cut = 0.5f64.powi(15);
    let u4 = rule_1d(s4.m_dir, s4.ng_dir, false);
    let u5 = rule_1d(s5.m_dir, s5.ng_dir, s5.shift_u);
    let v5 = rule_1d(s5.m_dir, s5.ng_dir, false);
    let shared: Vec<usize> = (0..u4.len()).filter(|&i| u4[i].2 >= cut).collect();
    let rd4 = radial_of(ctx, &s4);
    let rd5 = radial_of(ctx, &s5);
    let nin = rd4.rin.len();
    let ngw = rd4.xg.len();
    // radial indices on shared panels: every inner point, and the wedge panels whose lower edge is at least 2^-15 of the wedge
    let mut rad: Vec<usize> = (0..nin).collect();
    for i in 0..rd4.ed.len() - 1 {
        if rd4.ed[i] >= cut {
            for q in 0..ngw {
                rad.push(nin + i * ngw + q);
            }
        }
    }
    let mut g = Lcg(0x5ab5);
    let samples: Vec<(usize, f64, usize, usize, usize)> = (0..10_000)
        .map(|_| {
            let a = ((g.u() * 3.0) as usize).min(2);
            let sg = if g.u() < 0.5 { -1.0 } else { 1.0 };
            let iu = shared[((g.u() * shared.len() as f64) as usize).min(shared.len() - 1)];
            let iv = shared[((g.u() * shared.len() as f64) as usize).min(shared.len() - 1)];
            let ir = rad[((g.u() * rad.len() as f64) as usize).min(rad.len() - 1)];
            (a, sg, iu, iv, ir)
        })
        .collect();
    let rel = |x: f64, y: f64| (x - y).abs() / x.abs().max(y.abs()).max(1e-300);
    let find = |t: &[(f64, f64, f64, f64)], x: f64, w: f64| t.iter().find(|e| rel(e.0, x) <= 1e-15 && rel(e.1, w) <= 1e-15).map(|e| (e.0, e.1));
    let chunk = samples.len().div_ceil(nthreads());
    let mut res = vec![(0usize, 0usize, 0.0f64, 0.0f64, 0.0f64); samples.len().div_ceil(chunk)];
    std::thread::scope(|sc| {
        for (ch, out) in samples.chunks(chunk).zip(res.iter_mut()) {
            let (u4, u5, v5, rd4, rd5) = (&u4, &u5, &v5, &rd4, &rd5);
            sc.spawn(move || {
                let (mut miss_dir, mut miss_pt, mut wpos, mut wwt, mut wg) = (0usize, 0usize, 0.0f64, 0.0f64, 0.0f64);
                for &(a, sg, iu, iv, ir) in ch {
                    let (n4, wo4) = pyramid_dir(a, sg, u4[iu].0, u4[iu].1, u4[iv].0, u4[iv].1);
                    let mut p4: Vec<Pt> = Vec::new();
                    ray_points(ctx, n4, wo4, rd4, &mut |p| p4.push(p));
                    let p = &p4[ir];
                    let (fu, fv) = (find(u5, u4[iu].0, u4[iu].1), find(v5, u4[iv].0, u4[iv].1));
                    let (Some((uu, wu)), Some((vv, wv))) = (fu, fv) else {
                        miss_dir += 1;
                        continue;
                    };
                    let (n5, wo5) = pyramid_dir(a, sg, uu, wu, vv, wv);
                    let mut p5: Vec<Pt> = Vec::new();
                    ray_points(ctx, n5, wo5, rd5, &mut |q| p5.push(q));
                    let nl = nrm3(p.l);
                    let hit = p5.iter().find(|q| nrm3([q.l[0] - p.l[0], q.l[1] - p.l[1], q.l[2] - p.l[2]]) <= 1e-15 * nl && rel(q.w, p.w) <= 1e-15);
                    match hit {
                        None => miss_pt += 1,
                        Some(q) => {
                            wpos = wpos.max(nrm3([q.l[0] - p.l[0], q.l[1] - p.l[1], q.l[2] - p.l[2]]) / nl);
                            wwt = wwt.max(rel(q.w, p.w));
                            let (ga, gb) = (g_all(ctx, p.l), g_all(ctx, q.l));
                            let sc_ = ga.iter().chain(gb.iter()).fold(0.0f64, |m, x| m.max(x.abs())).max(1e-300);
                            wg = wg.max((0..3).map(|j| (ga[j] - gb[j]).abs() / sc_).fold(0.0, f64::max));
                        }
                    }
                }
                *out = (miss_dir, miss_pt, wpos, wwt, wg);
            });
        }
    });
    let (md, mp, wp, ww, wgr) = res.iter().fold((0, 0, 0.0f64, 0.0f64, 0.0f64), |a, r| (a.0 + r.0, a.1 + r.1, a.2.max(r.2), a.3.max(r.3), a.4.max(r.4)));
    let ok = md == 0 && mp == 0 && wp <= 1e-15 && ww <= 1e-15 && wgr <= 1e-12;
    println!("GATE G-SUB {} 10000 level-4 points (seed 0x5ab5; {} shared u-nodes of {}, {} shared radial indices of {}) against level 5 {s5:?}: direction not found {md}, point not found {mp}; worst relative position {wp:.1e}, weight {ww:.1e} (bars 1e-15); worst integrand difference {wgr:.1e} (bar 1e-12)",
        if ok { "PASS" } else { "FAIL" }, shared.len(), u4.len(), rad.len(), nin + (rd4.ed.len() - 1) * ngw);
    println!("PF GATE G-SUB {}", if ok { "PASS" } else { "FAIL" });
}

/// The four arms' specs (stake, FP and FP-dir), through `spec_dec` (so the plant M6 reaches them).
pub fn pf_arm_specs(pl: &Plants) -> [(&'static str, Spec, usize); 4] {
    [
        ("FP-coarse", spec_dec(9, 5, 0.25, 6, 15, 6, pl), 25_920_000),
        ("FP-refined", spec_dec(9, 5, 0.125, 8, 15, 8, pl), 60_960_000),
        ("FPdir-ng8", spec_dec(12, 8, 0.25, 6, 12, 6, pl), 107_467_776),
        ("FPdir-ng6", spec_dec(12, 6, 0.25, 6, 12, 6, pl), 60_450_624),
    ]
}
pub fn pf_gfp(ctx: &Ctx, counts_only: bool) {
    let mut ok = true;
    let mut det = String::new();
    for (tag, s, want) in pf_arm_specs(&ctx.pl) {
        let (np, nd, _) = pf_geometry(ctx, &s);
        ok &= np == want;
        det += &format!("{tag} {np} points, {nd} directions (want {want}); ");
    }
    if !counts_only {
        let s2 = spec_dec(9, 5, 0.5, 5, 9, 5, &ctx.pl);
        let (pv, np) = pf_arm(ctx, "G-FP-level2", &s2);
        let b = BANKED_P[0].1;
        let dev = (0..3).map(|j| (x_of_pv(pv[j]) - b[j]).abs()).fold(0.0, f64::max);
        ok &= dev < 1e-9 && np == PF_COUNTS_OLD[1];
        det += &format!("decoupled path at level 2's settings: {np} points, max |X_j - banked| {dev:.3e} (bar 1e-9)");
    } else {
        det += "decoupled path at level 2's settings: not run (counts only)";
    }
    println!("GATE G-FP {} {det}", if ok { "PASS" } else { "FAIL" });
    println!("PF GATE G-FP {}", if ok { "PASS" } else { "FAIL" });
}

pub fn pf_gcal(ctx: &Ctx) {
    let pj = PI / ctx.j;
    let f = move |l: [f64; 3], _t: u8| -> [f64; 8] {
        let d2 = (l[0] - pj).powi(2) + l[1] * l[1] + l[2] * l[2];
        [1.0 / d2, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
    };
    let mut v = [0.0f64; 4];
    for (i, m) in [9usize, 12, 15, 18].into_iter().enumerate() {
        let s = spec_dec(m, 6, 0.25, 6, m, 6, &ctx.pl);
        let t0 = std::time::Instant::now();
        let (tot, _, _, np, nd) = stream_sum(ctx, &s, &f);
        v[i] = tot[0];
        println!("  G-CAL m = {m:2} (ng 6, inner panel 0.25, wedge depth {m}): {nd} directions, {np} points, {:.0} s: Int 1/|l - (pi/3) e_0|^2 = {:.12}  volume {:.10}", t0.elapsed().as_secs_f64(), tot[0], tot[1]);
    }
    let (q, land, corr, geo) = holon_unify::price_form1::gcal(v[0], v[1], v[2], v[3]);
    println!("  route R's record: level 3 (m = 12) 6.719985125, level 4 (m = 15) 6.720000248");
    println!("GATE G-CAL PASS ran; q = {q:.6} (d(12,15)/d(9,12)); Aitken on m = 9, 12, 15 lands at {land:.12}, its correction {corr:+.3e}; m = 18 value {:.12}; |landing - m18| = {:.3e}; geometric in m: {}",
        v[3], (land - v[3]).abs(), if geo { "YES" } else { "NO (the main test reads NOT-PINNED)" });
    println!("PF GCAL {:.17e} {:.17e} {:.17e} {:.17e} {}", v[0], v[1], v[2], v[3], if geo { 1 } else { 0 });
}

pub fn pf_fp(ctx: &Ctx) {
    let sp = pf_arm_specs(&ctx.pl);
    let (c, _) = pf_arm(ctx, sp[0].0, &sp[0].1);
    let (r, _) = pf_arm(ctx, sp[1].0, &sp[1].1);
    let d = [r[0] - c[0], r[1] - c[1], r[2] - c[2]];
    println!("  D_FP (refined - coarse) per axis {:+.3e} {:+.3e} {:+.3e}; axis mean {:+.6e}", d[0], d[1], d[2], (d[0] + d[1] + d[2]) / 3.0);
    println!("PF DFP {:.17e}", (d[0] + d[1] + d[2]) / 3.0);
}
pub fn pf_fpdir(ctx: &Ctx) {
    let sp = pf_arm_specs(&ctx.pl);
    let (a8, _) = pf_arm(ctx, sp[2].0, &sp[2].1);
    let (a6, _) = pf_arm(ctx, sp[3].0, &sp[3].1);
    let d = [a8[0] - a6[0], a8[1] - a6[1], a8[2] - a6[2]];
    println!("  D_dir (ng 8 - ng 6) per axis {:+.3e} {:+.3e} {:+.3e}; axis mean {:+.6e}; the ng 6 arm against banked level 3: {:+.3e} (mean)",
        d[0], d[1], d[2], (d[0] + d[1] + d[2]) / 3.0, (a6[0] + a6[1] + a6[2]) / 3.0 - holon_unify::price_form1::i3_banked());
    println!("PF DDIR {:.17e}", (d[0] + d[1] + d[2]) / 3.0);
}

/// `price read <dir>`: every `PF` line of the `.txt` files in `<dir>`, the gates, the branch.
pub fn pf_read(dir: &std::path::Path, pl: &Plants) {
    use holon_unify::price_form1 as pf;
    let mut lines: Vec<String> = Vec::new();
    let mut files: Vec<_> = std::fs::read_dir(dir).expect("price read <dir>").filter_map(|e| e.ok()).map(|e| e.path()).filter(|p| p.extension().map_or(false, |x| x == "txt")).collect();
    files.sort();
    for p in &files {
        for l in std::fs::read_to_string(p).unwrap_or_default().lines() {
            if l.starts_with("PF ") {
                lines.push(l.to_string());
            }
        }
    }
    let nums = |l: &str, skip: usize| -> Vec<f64> { l.split_whitespace().skip(skip).filter_map(|w| w.parse().ok()).collect() };
    let gate = |tag: &str| lines.iter().filter(|l| l.starts_with(&format!("PF GATE {tag} "))).last().map(|l| l.ends_with("PASS"));
    let run = |lev: usize| lines.iter().filter(|l| l.starts_with(&format!("PF RUN {lev} "))).last().map(|l| nums(l, 3));
    let one = |key: &str| lines.iter().filter(|l| l.starts_with(&format!("PF {key} "))).last().map(|l| nums(l, 2));
    let mut green = true;
    let mut put = |tag: &str, ok: Option<bool>, det: String| {
        let st = match ok { Some(true) => "PASS", Some(false) => "FAIL", None => "MISSING" };
        if ok != Some(true) {
            green = false;
        }
        println!("GATE {tag} {st} {det}");
    };
    // G-OLD: the counts (`price gold`) and level 2's X_j against the banked values (`run 2`)
    let r2 = run(2);
    let g2 = r2.as_ref().map(|v| (0..3).map(|j| (v[4 + j] - BANKED_P[0].1[j]).abs()).fold(0.0, f64::max));
    let gold = gate("G-OLD-COUNTS").and_then(|c| g2.map(|d| c && d < 1e-9 && r2.as_ref().unwrap()[0] as usize == PF_COUNTS_OLD[1]));
    put("G-OLD", gold, format!("counts {:?}; level 2 max |X_j - banked| {:?} (bar 1e-9)", gate("G-OLD-COUNTS"), g2));
    let r5 = run(5);
    let c5ok = gate("G-COUNT5").and_then(|c| r5.as_ref().map(|v| c && v[0] as usize == PF_POINTS5));
    put("G-COUNT5", c5ok, format!("count5 {:?}; run 5 points {:?}", gate("G-COUNT5"), r5.as_ref().map(|v| v[0] as usize)));
    put("G-SUB", gate("G-SUB"), String::new());
    let f5 = r5.as_ref().map(|v| (v[10] - PF_VOL_F).abs() <= 1e-8 && v[11..14].iter().all(|q| q.abs() < 1e-10));
    put("G-F5", f5, format!("run 5 volume {:?}, quadrupole {:?} (bars 1e-8, 1e-10; the derivative self-check is printed in the run record)", r5.as_ref().map(|v| v[10]), r5.as_ref().map(|v| [v[11], v[12], v[13]])));
    let x5 = r5.as_ref().map(|v| {
        let mut x = [v[4], v[5], v[6]];
        if pl.pf_p11 {
            x[1] += 2e-7;
        }
        x
    });
    put("G-AX5", x5.map(|x| pf::spread3(x) < 1e-7), format!("level 5 X_j {:?}, spread {:?} (bar 1e-7){}", x5, x5.map(pf::spread3), if pl.pf_p11 { " [plant P11: X_1 raised by 2e-7]" } else { "" }));
    put("G-FP", gate("G-FP"), String::new());
    let gc = one("GCAL");
    put("G-CAL", gc.as_ref().map(|_| true), format!("ran: {:?}", gc));
    let gcal_geo = gc.as_ref().map_or(false, |v| v[4] == 1.0);
    let r6 = run(6);
    let c6ok = gate("G-COUNT6").and_then(|c| r6.as_ref().map(|v| c && v[0] as usize == PF_POINTS6));
    put("G-COUNT6", c6ok, format!("count6 {:?}; run 6 points {:?}", gate("G-COUNT6"), r6.as_ref().map(|v| v[0] as usize)));
    if r6.is_none() {
        println!("level 6 is not in the records: amendment 2 holds the main test's branch until level 6 and G-MODE are in; nothing is read");
        return;
    }
    let pv6 = r6.as_ref().map(|v| [v[1], v[2], v[3]]).unwrap();
    let (dfp, ddir) = (one("DFP").map(|v| v[0]), one("DDIR").map(|v| v[0]));
    if dfp.is_none() || ddir.is_none() || r5.is_none() {
        println!("records incomplete: D_FP {dfp:?}, D_dir {ddir:?}, level 5 {}; the branch is NOT READ", if r5.is_some() { "present" } else { "missing" });
        green = false;
    }
    let pv5 = r5.as_ref().map(|v| [v[1], v[2], v[3]]).unwrap_or([f64::NAN; 3]);
    let core5 = r5.as_ref().map(|v| [v[7], v[8], v[9]]).unwrap_or([f64::NAN; 3]);
    let m = pf::MainIn {
        i3: pf::i3_banked(),
        i4: pf::i4_banked(),
        i5: pf::mean3(pv5),
        i6: pf::mean3(pv6),
        d_fp: dfp.unwrap_or(f64::NAN),
        d_dir: ddir.unwrap_or(f64::NAN),
        s5: pf::spread3(pv5),
        c5: pf::mean3(core5),
        gates_green: green,
        gcal_geometric: gcal_geo,
    };
    let o = pf::read_main(&m);
    println!("I3 {:.10}  I4 {:.10}  I5 {:.10}  I6 {:.10}   (axis means of the PV integral; I3, I4 banked)", m.i3, m.i4, m.i5, m.i6);
    println!("d34 {:+.6e}  d45 {:+.6e}  q {:.6}", o.d34, o.d45, o.q);
    println!("I_inf {:.10}  A_inf {:.7}   (I* {:.10}, A* = 32/9 = {:.7})", o.i_inf, o.a_inf, pf::i_star(), 32.0 / 9.0);
    println!("E {:.4e} in I ({:.4e} in A) = extrapolation {:.4e} + |D_FP| {:.4e} + |D_dir| {:.4e} + s5 {:.4e} + |c5| {:.4e}", o.e, 0.57948 * o.e, o.terms[0], o.terms[1], o.terms[2], o.terms[3], o.terms[4]);
    println!("delta = |I_inf - I*| {:.4e}   delta4 = |I_inf - I4| {:.4e}   (delta/E {:.3}, delta4/E {:.3})", o.delta, o.delta4, o.delta / o.e, o.delta4 / o.e);
    println!("GATE G-MODE {} q' = d56/d45 {:.6}; Aitken (4,5,6) {:.10} against Aitken (3,4,5) {:.10}: |difference| {:.4e} (bar E {:.4e})", if o.gmode_ok { "PASS" } else { "FAIL" }, o.q6, o.i_inf456, o.i_inf, o.mode_diff, o.e);
    println!("the second instrument ({}): {:?}", pf::SECOND_INSTRUMENT_LABEL, pf::SECOND_INSTRUMENT_QUOTED);
    println!("BRANCH {}{}", o.branch.name(), match o.why { 1 => " (q outside (0, 1))", 2 => " (delta <= E and delta4 <= E)", 3 => " (G-CAL not geometric in m)", 4 => " (G-MODE failed)", _ => "" });
}

pub fn main() {
    let a: Vec<String> = std::env::args().collect();
    let mode = a.get(1).map(|s| s.as_str()).unwrap_or("").to_string();
    let (mut pos, mut plant, mut only, mut pchange): (Vec<String>, Option<String>, Option<Vec<String>>, Option<f64>) = (Vec::new(), None, None, None);
    let mut i = 2;
    while i < a.len() {
        match a[i].as_str() {
            "--plant" => {
                plant = a.get(i + 1).cloned();
                i += 2;
            }
            "--only" => {
                only = a.get(i + 1).map(|s| s.split(',').map(|t| t.to_string()).collect());
                i += 2;
            }
            "--pchange" => {
                pchange = a.get(i + 1).and_then(|s| s.parse().ok());
                i += 2;
            }
            w => {
                pos.push(w.to_string());
                i += 1;
            }
        }
    }
    if mode == "table" {
        table(std::path::Path::new(pos.first().expect("table <dir>")));
        return;
    }
    // optional trailing words: `rev` (the reversed beat, its own band) and `mirror` (scalar links on the right edge of each block)
    let rev = pos.iter().any(|w| w == "rev");
    let mirror = pos.iter().any(|w| w == "mirror");
    let name: String = pos.iter().find(|w| is_beat_name(w)).cloned().unwrap_or_else(|| if rev { "rev".to_string() } else { "P".to_string() });
    let ctx = make_ctx(&name, plant.as_deref(), mirror, pchange);
    if is_d(&name) && mode != "gates" && ctx.plant.is_none() {
        println!("list: beat_split_list({}), {} sub-steps", &name[1..], ctx.list.len());
        survey_gates(&ctx.list);
    }
    if rev || mirror {
        println!("list: {}  links: {}", if rev { "beat_rev_list" } else { "beat_list" }, if mirror { "mirrored" } else { "after each frame" });
    }
    let nums: Vec<&String> = pos.iter().filter(|w| !is_beat_name(w) && *w != "rev" && *w != "mirror").collect();
    match mode.as_str() {
        "rg1" => {
            let mut g = Lcg(0x4a11);
            for i in 0..100 {
                let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                let v = g_all(&ctx, l);
                println!("{i:3} {:+.17e} {:+.17e} {:+.17e}   g = {:+.17e} {:+.17e} {:+.17e}", l[0], l[1], l[2], v[0], v[1], v[2]);
            }
            selfcheck(&ctx);
        }
        "pt" => {
            let mut s = String::new();
            std::io::stdin().read_to_string(&mut s).unwrap();
            let v: Vec<f64> = s.split_whitespace().map(|x| x.parse().unwrap()).collect();
            for c in v.chunks(7) {
                let m = sig(&ctx, c[3], [c[4], c[5], c[6]], [c[0], c[1], c[2]]);
                let o: Vec<String> = (0..4).flat_map(|i| [format!("{:.17e}", comp(m, i).re), format!("{:.17e}", comp(m, i).im)]).collect();
                println!("{}", o.join(" "));
            }
        }
        "test" => run_gates(&ctx, Some(vec!["G-F".to_string(), "G-test".to_string()])),
        "gates" => run_gates(&ctx, only),
        "run" => {
            let lev: usize = nums.first().and_then(|s| s.parse().ok()).unwrap_or(1);
            selfcheck(&ctx);
            run(&ctx, lev);
        }
        "ladder" => ladder(&ctx, nums[0].parse().unwrap(), nums[1].parse().unwrap()),
        "price" => match nums.first().map(|s| s.as_str()).unwrap_or("") {
            "gold" => pf_gold(&ctx),
            "count5" => pf_count5(&ctx),
            "count6" => pf_count6(&ctx),
            "sub" => pf_sub(&ctx),
            "gfp" => pf_gfp(&ctx, nums.iter().any(|w| w.as_str() == "counts")),
            "gcal" => pf_gcal(&ctx),
            "fp" => pf_fp(&ctx),
            "fpdir" => pf_fpdir(&ctx),
            "read" => pf_read(std::path::Path::new(nums.get(1).expect("price read <dir>").as_str()), &ctx.pl),
            _ => eprintln!("price <gold|count5|count6|sub|gfp [counts]|gcal|fp|fpdir|read <dir>> [--plant M1..M6|P11]"),
        },
        _ => eprintln!("modes: rg1 pt test run <1|2|3|4|5> price <sub> gates <name> table <dir> ladder <mu> <level>   [name] [--plant <name>] [--only tags] [--pchange x]"),
    }
}

#[cfg(test)]
mod tests {
    //! Structure and arithmetic of the bookkeeping only (no integrals).
    use super::*;

    #[test]
    fn classes_match_the_stakes_table() {
        for name in BEATS {
            let ex = expected_classes(name);
            let cl = classes_for(name);
            assert_eq!(cl.len(), ex.len(), "{name}");
            for (c, e) in cl.iter().zip(ex.iter()) {
                assert_eq!(c.labels, e.0, "{name}");
                assert!((c.x() - e.1).abs() < 1e-7, "{name}: {} vs {}", c.x(), e.1);
            }
        }
    }
    #[test]
    fn p_row_is_one_class_of_five() {
        let c = classes_for("P");
        assert_eq!(c.len(), 1);
        assert_eq!(c[0].labels, vec!["A", "B", "B'", "I", "C"]);
        assert!((c[0].x() - 0.0205144).abs() < 1e-6);
        assert!((c[0].pv() - (-6.13581)).abs() < 1e-4);
        // X and PV convert into each other with P's c0
        assert!((x_of_pv(c[0].pv()) - c[0].x()).abs() < 1e-14);
        assert!((pv_of_x(c[0].x()) - c[0].pv()).abs() < 1e-11);
    }
    #[test]
    fn gaps_and_windows() {
        assert!((gap_min_x("b1") - 0.006184).abs() < 1e-6);
        assert!((gap_min_x("PP") - 0.0146504).abs() < 1e-7);
        assert!((gap_min_x("e4") - 0.0175576).abs() < 1e-7);
        assert!((gap_min_x("PPrev") - 0.0706001).abs() < 1e-7);
        assert!((gap_min_x("d6") - 0.0247362).abs() < 1e-7);
        assert!((x_window("P") - 8.8e-5).abs() < 1e-12);
        assert!((x_window("b1") - 7.73e-4).abs() < 1e-6);
        assert!((x_window("PP") - 1.831e-3).abs() < 1e-6);
        assert!((x_window("e4") - 2.195e-3).abs() < 1e-6);
        assert!((x_window("S") - 8.83e-3).abs() < 1e-5);
    }
    #[test]
    fn tiers_and_constants() {
        for n in ["b1", "PP", "e4", "PPrev", "S"] {
            assert_eq!(tier_of(n), Tier::Coarse);
        }
        for n in ["P", "Pmirror", "d6", "d7", "d9", "b2", "e2", "control"] {
            assert_eq!(tier_of(n), Tier::Fine);
        }
        for n in ["P", "d6", "d7", "d9"] {
            assert!(keeps_p_constants(n));
        }
        assert!(!keeps_p_constants("Pmirror") && !keeps_p_constants("b1") && !keeps_p_constants("PP"));
        for n in ["e2", "e4", "PPrev", "S", "control"] {
            assert!(!covariant_of(n));
        }
        for p in PLANT_NAMES {
            let _ = plants_from(Some(p));
        }
    }
    #[test]
    fn table_frames_plant_breaks_the_p_row() {
        let c = classes_of(&beat_params("P").unwrap(), true);
        assert!(c.len() > 1);
    }
    /// PRICE-FORM-1: the coupled spec of levels 1 to 5, the direction counts `6 (2 (m+1) ng)^2`, the plants M1, M2, M3, M4, M5, M6 on the structure.
    #[test]
    fn price_form1_specs() {
        let d = Plants::default();
        for (k, m, ng, panel, ndir) in [(1usize, 6usize, 4usize, 1.0, 18_816usize), (2, 9, 5, 0.5, 60_000), (3, 12, 6, 0.25, 146_016), (4, 15, 6, 0.25, 221_184), (5, 18, 6, 0.25, 311_904), (6, 21, 6, 0.25, 418_176)] {
            let s = spec_of(&level(k), &d);
            assert_eq!((s.m_dir, s.ng_dir, s.ng_in, s.m_wedge, s.ng_wedge, s.panel), (m, ng, ng, m, ng, panel), "level {k}");
            assert_eq!(dir_rule_mn(m, ng, false, false).dirs.len(), ndir, "level {k}");
            assert_eq!(rule_1d(m, ng, false).len(), 2 * (m + 1) * ng);
        }
        assert_eq!(dir_rule_mn(18, 6, true, false).dirs.len(), 311_904 - 36);
        assert_eq!(rule_1d(18, 6, true).len(), rule_1d(18, 6, false).len());
        let pl = |n: &str| plants_from(Some(n));
        assert_eq!(spec_of(&level_pl(5, &pl("M2")), &pl("M2")).m_dir, 15);
        assert_eq!(spec_of(&level(5), &pl("M3")).m_wedge, 15);
        assert!(spec_of(&level(5), &pl("M4")).shift_u && !spec_of(&level(4), &pl("M4")).shift_u);
        assert_eq!(spec_of(&level(4), &pl("M5")).m_dir, 18);
        assert_eq!(spec_dec(9, 5, 0.125, 8, 15, 8, &pl("M6")).ng_in, 5);
        assert_eq!(spec_dec(9, 5, 0.125, 8, 15, 8, &d).ng_in, 8);
        // the inner rule: 56 x 6 at panel 0.25, 111 x 8 at panel 0.125, 28 x 5 at panel 0.5
        assert_eq!(inner_rule(1.0, 0.25, 6).len(), 336);
        assert_eq!(inner_rule(1.0, 0.125, 8).len(), 888);
        assert_eq!(inner_rule(1.0, 0.5, 5).len(), 140);
    }
    #[test]
    fn patch_radii_scale() {
        assert_eq!(patch_radii(3.0), (RHO1, RHO_C));
        let (a, b) = patch_radii(6.0);
        assert!((a - 0.04).abs() < 1e-15 && (b - 0.125).abs() < 1e-15);
        let (a, b) = patch_radii(4.0);
        assert!((a - 0.06).abs() < 1e-15 && (b - 0.1875).abs() < 1e-15);
    }
    #[test]
    fn j_and_n_from_the_lists() {
        for (name, n, j) in [("P", 3usize, 3.0f64), ("b1", 3, 3.0), ("b2", 3, 1.5), ("d9", 3, 3.0), ("PP", 6, 6.0), ("e2", 2, 2.0), ("e4", 4, 4.0), ("S", 6, 6.0), ("PPrev", 6, 6.0), ("control", 3, 3.0)] {
            let l = list_by_name(name, &Plants::default());
            let mut h = [0.0f64; 3];
            for s in &l {
                h[s.axis] += s.alpha;
            }
            assert_eq!(frame_blocks(&l).len(), n, "{name}");
            assert!((h[0] - j).abs() < 1e-12 && (h[1] - j).abs() < 1e-12 && (h[2] - j).abs() < 1e-12, "{name}: {h:?}");
        }
    }
}
