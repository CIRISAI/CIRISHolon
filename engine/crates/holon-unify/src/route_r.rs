//! LORENTZ-3C route R, the evaluator, as a library (moved from `examples/lorentz3c_formula.rs` WITHOUT changing the arithmetic of any
//! function that carries an undriven number; BANDPRICE-DIAL-1 needs the same quadrature for driven models). WRITTEN WITHOUT BEING
//! COMPILED OR RUN.
//!
//!   X_j = -[ (2 pi)^-3 PV Int_F g_j(l) d^3 l + 1/(24 pi^2) ],  F = {s(l) > 0, component of 0},  s(l) = (1/2) Re tr U_photon(l/2),
//!   g_j(l) = (1/2) tr d_Z Sigma(Z,0;l)|_{Z=1} + Re[(i/3) d_{p_j} c_j(1,p;l)]_{p=0},  c_j = (1/2) tr(sigma_j Sigma).
//!
//! What changed from the example (everything else is a verbatim move):
//!  * `Ctx` carries a [`Model`] (plain list, arm-E pair, polarisation-weighted list, windowed list) instead of a list, and the constants
//!    `RMIN`, `R_IN`, the core tag radius `8e-6` (`7.39 RMIN` for driven runs), the thread count (16 as before, `NTHREADS`) and the peak of
//!    the boundary test function are fields.
//!  * `derivative` divides by `ctx.speed[j]` where it divided by `3.0` (`speed_axis` of the list: exactly `3.0` for the undriven beat).
//!  * `gen_points` builds its directions with [`directions`] (the same arithmetic, factored so the shell rule can use the live directions).
//!  * `run_full` returns what `run` printed; `run` is `selfcheck` then `run_full`.
//!  * New: [`shell`], [`shell_pieces`], [`band_integral`], [`shape_delta`], [`ball`], [`region_volume`], [`Ctx::fac`].

use crate::bandprice_dial::WinModel;
use crate::lorentz::{gauss_legendre, C, M2};
use crate::lorentz3::*;
use std::f64::consts::PI;

pub const R_IN: f64 = 1.0;
pub const RMIN: f64 = 1e-6;
pub const NTHREADS: usize = 16;

/// The model whose `Sigma`, walk and photon band the evaluator reads.
#[derive(Clone, Debug)]
pub enum Model {
    /// One list for the electron and the photon (the undriven beat, arm H).
    Plain(Vec<Sub>),
    /// Arm E: `e` the electron's list (walk, vertices, contact, electron band), `p` the photon's band list.
    Two { e: Vec<Sub>, p: Vec<Sub> },
    /// The undriven list with the pieces of the origin weighted `[w_phi, w_0, w_1, w_2]` (G-POL, G-PRP, G-MAP right side, `calib`).
    Pol { list: Vec<Sub>, w: [f64; 4] },
    /// Arm W.
    Win(WinModel),
}

impl Model {
    pub fn sigma(&self, z: f64, p: [f64; 3], l: [f64; 3], po: &PlantOpts) -> M2 {
        match self {
            Model::Plain(list) => sigma_total_band(list, z, p, l, po),
            Model::Two { e, p: pl } => sigma_total_band_two(e, pl, z, p, l, po),
            Model::Pol { list, w } => sigma_total_band_pol(list, z, p, l, *w, po),
            Model::Win(m) => m.sigma(z, p, l, po),
        }
    }
    /// The electron's `U(k)`.
    pub fn walk(&self, k: [f64; 3]) -> M2 {
        match self {
            Model::Plain(list) => walk_matrix(list, k),
            Model::Two { e, .. } => walk_matrix(e, k),
            Model::Pol { list, .. } => walk_matrix(list, k),
            Model::Win(m) => m.walk(k),
        }
    }
    /// The photon's phase per frame `w_B(l)/nb`.
    pub fn photon_w(&self, l: [f64; 3]) -> f64 {
        match self {
            Model::Plain(list) => photon_w_band(list, l),
            Model::Two { p, .. } => photon_w_band(p, l),
            Model::Pol { list, .. } => photon_w_band(list, l),
            Model::Win(m) => m.photon_w(l),
        }
    }
    /// `s(l) = (1/2) Re tr U_photon(l/2)`: the first band `F = {s > 0}` is the photon-side list's.
    pub fn sval(&self, l: [f64; 3]) -> f64 {
        let h = [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]];
        match self {
            Model::Plain(list) => vs_of(walk_matrix(list, h)).1,
            Model::Two { p, .. } => vs_of(walk_matrix(p, h)).1,
            Model::Pol { list, .. } => vs_of(walk_matrix(list, h)).1,
            Model::Win(m) => vs_of(m.photon_matrix(l)).1,
        }
    }
    /// The analytic divisor of `v_j = speed p_j` at the node: `sum alpha` over axis `j` of the electron's list.
    pub fn speed(&self, j: usize) -> f64 {
        match self {
            Model::Plain(list) => speed_axis(list, j),
            Model::Two { e, .. } => speed_axis(e, j),
            Model::Pol { list, .. } => speed_axis(list, j),
            Model::Win(m) => speed_axis(&m.driven_list(), j),
        }
    }
}

pub struct Ctx {
    pub model: Model,
    /// If set, the region `F` (the fold) is read from this model instead (plant P4: region built for `+eps`, integrand for `-eps`).
    pub region: Option<Model>,
    pub po: PlantOpts,
    /// The readout divisor (plant P2 sets it to `[3; 3]`).
    pub speed: [f64; 3],
    pub rmin: f64,
    pub r_in: f64,
    /// Radius below which a point is tagged for the dropped-core estimate (`8e-6` for `RMIN = 1e-6`; the driven runs use `7.39 RMIN`).
    pub tag_r: f64,
    pub nthreads: usize,
    /// The centre of the boundary-resolution test function `1/|l - peak|^2` of `test` (`(pi/3) e_0` undriven; `(pi/3)/(1+eps) e_a` driven).
    pub peak: [f64; 3],
    /// Multiplier of the derivative steps (plant P9 sets 10; 1 is the evaluator's).
    pub fac: f64,
}

impl Ctx {
    pub fn new(model: Model, po: PlantOpts) -> Ctx {
        let speed = [model.speed(0), model.speed(1), model.speed(2)];
        Ctx { model, region: None, po, speed, rmin: RMIN, r_in: R_IN, tag_r: 8e-6, nthreads: NTHREADS, peak: [PI / 3.0, 0.0, 0.0], fac: 1.0 }
    }
    pub fn plain(list: Vec<Sub>, po: PlantOpts) -> Ctx {
        Ctx::new(Model::Plain(list), po)
    }
    fn region_model(&self) -> &Model {
        self.region.as_ref().unwrap_or(&self.model)
    }
}

pub struct Pt {
    pub l: [f64; 3],
    pub w: f64,
    pub tag: u8, // 1: inner core shell used for the dropped-core estimate
}

pub struct Lcg(pub u64);
impl Lcg {
    pub fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    pub fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
}

// ---------------------------------------------------------------- the integrand

pub fn sig(ctx: &Ctx, z: f64, p: [f64; 3], l: [f64; 3]) -> M2 {
    ctx.model.sigma(z, p, l, &ctx.po)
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
    ctx.region_model().sval(l)
}
pub fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    // fourth-order central difference: (-f(2h) + 8 f(h) - 8 f(-h) + f(-2h)) / 12h
    (fm2 - fp2 + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 * h))
}

/// Steps (comment = justification). Z: Sigma is analytic in Z near 1 away from the resonance (c_part, c_hole are rational in Z e^{+-i w_B}; the closed forms are algebraic
/// identities, so Z > 1 is as valid as Z < 1 and the stencil is symmetric); its nearest singularity in x = -ln Z is at distance rho_res = min(t, 2 pi - t), t = w_B + Omega_electron.
/// h_Z = 0.01 rho_res: the truncation error of the 5-point rule is (h/rho_res)^4/30 ~ 3e-10 relative, roundoff ~ 1e-16 / 0.01 relative. p_j: the electron cone has radius
/// |v(k)| = vn; h_p = 0.01 min(vn, rho_res). `fac` scales both steps (self-check); `ctx.fac` is the plant P9's extra factor (1 in the evaluator).
pub fn steps(ctx: &Ctx, l: [f64; 3], fac: f64) -> (f64, f64) {
    let fac = fac * ctx.fac;
    let wb = 3.0 * ctx.model.photon_w(l);
    let m = ctx.model.walk([-l[0], -l[1], -l[2]]);
    let (v, _) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let t = wb + omega_of(m);
    let rho = t.min(2.0 * PI - t).max(0.0);
    let hz = (0.01 * rho).clamp(1e-13, 0.02) * fac;
    let hp = (0.01 * vn.min(rho)).clamp(1e-12, 0.02) * fac;
    (hz, hp)
}

/// (A part, [B_j]) with g_j = A + B_j: A = Re (1/2) tr d_Z Sigma at Z = 1 (p = 0), B_j = Re[(i/3) d_{p_j} c_j] = -Im(d_{p_j} c_j)/3 (v_j = speed_j p_j exactly at the node;
/// speed_j = sum alpha over axis j, `3` for the undriven beat).
pub fn derivative(ctx: &Ctx, l: [f64; 3], fac: f64) -> (f64, [f64; 3]) {
    let (hz, hp) = steps(ctx, l, fac);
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
        b[j] = -dc.im / ctx.speed[j];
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

/// One row of the derivative self-check (G-DERIV).
pub struct SelfRow {
    pub line: String,
    pub rel_a_h: f64,
    pub rel_a_os: f64,
    pub rel_b: [f64; 3],
}

/// The self-check rows at the given points (the evaluator's `selfcheck` is the ten points of `Lcg(0x5e1f)`).
pub fn selfcheck_rows_at(ctx: &Ctx, pts: &[[f64; 3]]) -> Vec<SelfRow> {
    let mut rows = Vec::new();
    for &l in pts {
        let (a1, b1) = derivative(ctx, l, 1.0);
        let (a2, b2) = derivative(ctx, l, 0.5);
        let (hz, _) = steps(ctx, l, 1.0);
        let ab = dz_backward(ctx, l, 0.5 * hz);
        let rel = |x: f64, y: f64| (x - y).abs() / (x.abs().max(y.abs()).max(1e-300));
        let line = format!(
            "  l=({:+.4},{:+.4},{:+.4})  A={:+.12e}  relA(h,h/2)={:.1e}  relA(central,one-sided)={:.1e}  B=({:+.6e},{:+.6e},{:+.6e})  relB(h,h/2)={:.1e},{:.1e},{:.1e}",
            l[0], l[1], l[2], a1, rel(a1, a2), rel(a1, ab), b1[0], b1[1], b1[2], rel(b1[0], b2[0]), rel(b1[1], b2[1]), rel(b1[2], b2[2])
        );
        rows.push(SelfRow { line, rel_a_h: rel(a1, a2), rel_a_os: rel(a1, ab), rel_b: [rel(b1[0], b2[0]), rel(b1[1], b2[1]), rel(b1[2], b2[2])] });
    }
    rows
}
/// The ten points of the self-check (`Lcg(0x5e1f)`, `l = (s, s, s)` in `[-0.55, 0.55]`).
pub fn selfcheck_points() -> Vec<[f64; 3]> {
    let mut g = Lcg(0x5e1f);
    let mut v = Vec::new();
    for _ in 0..10 {
        v.push([g.s(0.55), g.s(0.55), g.s(0.55)]);
    }
    v
}
/// Ten points on `|l| = r` (the `Lcg(0x5e1f)` directions, normalised), for the G-DERIV lines "reported" at `1e-4` and `1e-5`.
pub fn selfcheck_points_on_sphere(r: f64) -> Vec<[f64; 3]> {
    selfcheck_points()
        .into_iter()
        .map(|l| {
            let n = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
            [r * l[0] / n, r * l[1] / n, r * l[2] / n]
        })
        .collect()
}
pub fn selfcheck(ctx: &Ctx) {
    println!("self-check of the derivatives at 10 points of F (steps h and h/2; backward one-sided Z derivative):");
    for r in selfcheck_rows_at(ctx, &selfcheck_points()) {
        println!("{}", r.line);
    }
}

// ---------------------------------------------------------------- the region

pub fn fold_radius(ctx: &Ctx, n: [f64; 3]) -> f64 {
    let sv = |r: f64| sval(ctx, [r * n[0], r * n[1], r * n[2]]);
    let (mut lo, mut hi) = (ctx.r_in, ctx.r_in);
    let mut found = false;
    for _ in 0..60 {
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
pub fn in_f(ctx: &Ctx, l: [f64; 3]) -> bool {
    let r = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
    if r < ctx.r_in {
        return true;
    }
    if r > 1.12 {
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
        _ => Lv { nth: 34, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
    }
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

fn dir_params(lv: &Lv) -> (usize, usize) {
    match lv.nth {
        12 => (6usize, 4usize),
        18 => (9, 5),
        26 => (12, 6),
        _ => (15, 6),
    }
}

/// The live rule's directions with their solid-angle weights (they sum to `4 pi`): the six pyramids of the cube,
/// `n ~ sigma e_a + u e_b + v e_c`, `dOmega = du dv / |e|^3`, `u, v` graded dyadically toward 0 on both sides. (Factored out of `gen_points`
/// with the same arithmetic.)
pub fn directions(lv: &Lv) -> Vec<([f64; 3], f64)> {
    let (m, ng) = dir_params(lv);
    let (xg, wg) = gauss_legendre(ng);
    let ed = dyadic(m);
    let mut uw: Vec<(f64, f64)> = Vec::new();
    for sg in [-1.0, 1.0] {
        for i in 0..ed.len() - 1 {
            let (a, b) = (ed[i], ed[i + 1]);
            for q in 0..ng {
                uw.push((sg * (0.5 * (xg[q] + 1.0) * (b - a) + a), 0.5 * (b - a) * wg[q]));
            }
        }
    }
    let mut d = Vec::new();
    for a in 0..3 {
        for sg in [-1.0, 1.0] {
            for &(u, wu) in &uw {
                for &(v, wv) in &uw {
                    let mut e = [0.0; 3];
                    e[a] = sg;
                    e[(a + 1) % 3] = u;
                    e[(a + 2) % 3] = v;
                    let nn = (1.0 + u * u + v * v).sqrt();
                    d.push(([e[0] / nn, e[1] / nn, e[2] / nn], wu * wv / (nn * nn * nn)));
                }
            }
        }
    }
    d
}

/// The point set (the lead's rule, replacing the partition-of-unity patches, which did not pass gate B). Directions on the six
/// pyramids of the cube, `n ~ sigma e_a + u e_b + v e_c`, `u, v` in [-1, 1], `dOmega = du dv / |e|^3`, panels dyadic toward `u = 0` and
/// `v = 0` on both sides (so toward the six axis directions, where the boundary points sit); the rule is invariant under the cube's group,
/// so every l = 2 harmonic sums to zero on a shell. Radius: `r < R_IN` on log panels common to all directions (the quadrupole cancels
/// shell by shell); `R_IN < r < R(n)` on panels dyadic toward the fold. Gauss-Legendre on every panel.
pub fn gen_points(ctx: &Ctx, lv: &Lv) -> Vec<Pt> {
    let (m, ng) = dir_params(lv);
    let (xg, wg) = gauss_legendre(ng);
    let ed = dyadic(m);
    // inner radial rule in u = ln r
    let (u0, u1) = (ctx.rmin.ln(), ctx.r_in.ln());
    let npan = ((u1 - u0) / lv.panel).ceil() as usize;
    let mut rin: Vec<(f64, f64)> = Vec::new();
    for ip in 0..npan {
        let a = u0 + (u1 - u0) * ip as f64 / npan as f64;
        let b = u0 + (u1 - u0) * (ip + 1) as f64 / npan as f64;
        for q in 0..ng {
            let u = 0.5 * (xg[q] + 1.0) * (b - a) + a;
            let r = u.exp();
            rin.push((r, 0.5 * (b - a) * wg[q] * r * r * r));
        }
    }
    let dirs = directions(lv);
    let nthreads = ctx.nthreads;
    let tag_r = ctx.tag_r;
    let chunk = ((dirs.len() + nthreads - 1) / nthreads).max(1);
    let mut parts: Vec<Vec<Pt>> = (0..dirs.len().div_ceil(chunk)).map(|_| Vec::new()).collect();
    std::thread::scope(|sc| {
        for (ch, out) in dirs.chunks(chunk).zip(parts.iter_mut()) {
            let (rin, ed, xg, wg) = (&rin, &ed, &xg, &wg);
            sc.spawn(move || {
                for &(n, wo) in ch {
                    for &(r, wr) in rin.iter() {
                        out.push(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * wr, tag: if r < tag_r { 1 } else { 0 } });
                    }
                    let rf = fold_radius(ctx, n);
                    assert!(rf.is_finite());
                    let len = rf - ctx.r_in;
                    for i in 0..ed.len() - 1 {
                        let (a, b) = (ed[i] * len, ed[i + 1] * len);
                        for q in 0..xg.len() {
                            let x = 0.5 * (xg[q] + 1.0) * (b - a) + a;
                            let r = rf - x;
                            out.push(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * 0.5 * (b - a) * wg[q] * r * r, tag: 0 });
                        }
                    }
                }
            });
        }
    });
    parts.into_iter().flatten().collect()
}

pub fn par_sum(pts: &[Pt], f: &(dyn Fn([f64; 3]) -> [f64; 8] + Sync), nthreads: usize) -> ([f64; 8], [f64; 8]) {
    let chunk = ((pts.len() + nthreads - 1) / nthreads).max(1);
    let mut res = vec![([0.0f64; 8], [0.0f64; 8]); pts.len().div_ceil(chunk)];
    std::thread::scope(|s| {
        for (ch, out) in pts.chunks(chunk).zip(res.iter_mut()) {
            s.spawn(move || {
                let (mut tot, mut inn) = ([0.0f64; 8], [0.0f64; 8]);
                for p in ch {
                    let v = f(p.l);
                    for k in 0..8 {
                        tot[k] += p.w * v[k];
                        if p.tag == 1 {
                            inn[k] += p.w * v[k];
                        }
                    }
                }
                *out = (tot, inn);
            });
        }
    });
    let (mut tot, mut inn) = ([0.0f64; 8], [0.0f64; 8]);
    for (t, i) in res {
        for k in 0..8 {
            tot[k] += t[k];
            inn[k] += i[k];
        }
    }
    (tot, inn)
}

// ---------------------------------------------------------------- modes

/// What `run` prints, as numbers.
pub struct RunOut {
    pub npts: usize,
    pub secs: f64,
    pub pv: [f64; 3],
    pub x: [f64; 3],
    pub vol: f64,
    pub quad: [f64; 3],
    pub core: [f64; 3],
}

pub fn run_full(ctx: &Ctx, lev: usize, print: bool) -> RunOut {
    let t0 = std::time::Instant::now();
    let lv = level(lev);
    let pts = gen_points(ctx, &lv);
    let f = |l: [f64; 3]| -> [f64; 8] {
        let g = g_all(ctx, l);
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let r5 = r2 * r2 * r2.sqrt();
        let q = |j: usize| 0.25 * (r2 - 3.0 * l[j] * l[j]) / r5;
        [g[0], g[1], g[2], 1.0, q(0), q(1), q(2), 0.0]
    };
    let (tot, inn) = par_sum(&pts, &f, ctx.nthreads);
    let c0 = 1.0 / (24.0 * PI * PI);
    let mut x = [0.0; 3];
    let secs = t0.elapsed().as_secs_f64();
    if print {
        println!("level {lev}: {} points, {:.0} s", pts.len(), secs);
    }
    for j in 0..3 {
        x[j] = -(tot[j] / (2.0 * PI).powi(3) + c0);
        if print {
            println!("  j={j}: PV integral {:+.10}   X_j = {:+.10}   (in units 1/(16 pi^2): X_j {:+.8})", tot[j], x[j], x[j] * 16.0 * PI * PI);
        }
    }
    if print {
        println!("  volume of F {:.8}   quadrupole integral over F (expect 0 to rounding) {:+.3e} {:+.3e} {:+.3e}", tot[3], tot[4], tot[5], tot[6]);
        println!(
            "  dropped core estimate (shell [{:.1e}, {:e}] / 6.39): {:+.2e} {:+.2e} {:+.2e} in the PV integral",
            ctx.rmin, ctx.tag_r, inn[0] / 6.39, inn[1] / 6.39, inn[2] / 6.39
        );
    }
    RunOut { npts: pts.len(), secs, pv: [tot[0], tot[1], tot[2]], x, vol: tot[3], quad: [tot[4], tot[5], tot[6]], core: [inn[0] / 6.39, inn[1] / 6.39, inn[2] / 6.39] }
}

pub fn run(ctx: &Ctx, lev: usize) -> [f64; 3] {
    run_full(ctx, lev, true).x
}

/// The volume of `F` on the live rule at level `lev` (no integrand: only the fold radii are evaluated).
pub fn region_volume(ctx: &Ctx, lev: usize) -> f64 {
    let pts = gen_points(ctx, &level(lev));
    let f = |_l: [f64; 3]| -> [f64; 8] { [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0] };
    par_sum(&pts, &f, ctx.nthreads).0[0]
}

/// gate 0 of `test` (fold radius over 4000 directions): `(rmin, rmax, bad)`.
pub fn gate0_geometry(ctx: &Ctx) -> (f64, f64, usize) {
    let mut g = Lcg(0x7e57);
    let (mut rmin, mut rmax, mut bad) = (f64::MAX, 0.0f64, 0);
    for _ in 0..4000 {
        let n = [g.s(1.0), g.s(1.0), g.s(1.0)];
        let nn = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
        if nn < 0.2 {
            continue;
        }
        let n = [n[0] / nn, n[1] / nn, n[2] / nn];
        let r = fold_radius(ctx, n);
        if !(r.is_finite()) {
            bad += 1;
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
    (rmin, rmax, bad)
}

pub fn test(ctx: &Ctx) {
    // gate 0: the geometry assumptions
    let (rmin, rmax, bad) = gate0_geometry(ctx);
    println!(
        "gate 0: fold radius over 4000 directions in [{rmin:.6}, {rmax:.6}] (need >= R_IN = {}, <= 1.12), failures {bad}  {}",
        ctx.r_in,
        if bad == 0 && rmin >= ctx.r_in && rmax <= 1.12 { "PASS" } else { "FAIL" }
    );
    // own rule on three functions, three levels
    let pk = ctx.peak;
    let fns = |l: [f64; 3]| -> [f64; 8] {
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let d2 = (l[0] - pk[0]).powi(2) + (l[1] - pk[1]).powi(2) + (l[2] - pk[2]).powi(2);
        [1.0, 1.0 / (r2 + 0.01), 1.0 / d2, 0.0, 0.0, 0.0, 0.0, 0.0]
    };
    let mut own = [[0.0; 3]; 4];
    for lev in 1..=4 {
        let pts = gen_points(ctx, &level(lev));
        let (t, _) = par_sum(&pts, &fns, ctx.nthreads);
        own[lev - 1] = [t[0], t[1], t[2]];
        println!("rule level {lev}: {} points  volume {:.9}  Int 1/(r^2+0.01) {:.9}  Int 1/|l - peak|^2 {:.9}", pts.len(), t[0], t[1], t[2]);
    }
    // brute force: midpoint rule on a uniform grid of [-1.1, 1.1]^3 with the indicator in_f (bisection on the shell 1 < r < 1.12 only); error ~ h^2 on the
    // smooth integrand plus ~ boundary area x h / 2 sqrt(N) random from the indicator, i.e. ~1e-3 relative at n = 200 (h = 0.011). 1/|l - c|^2 is not gated (the grid cannot resolve it).
    let n = 200usize;
    let h = 2.2 / n as f64;
    let mut part = vec![[0.0f64; 2]; n];
    std::thread::scope(|s| {
        let chunk = n.div_ceil(ctx.nthreads);
        for (ci, out) in part.chunks_mut(chunk).enumerate() {
            s.spawn(move || {
                for (di, o) in out.iter_mut().enumerate() {
                    let i = ci * chunk + di;
                    let x = -1.1 + (i as f64 + 0.5) * h;
                    for j in 0..n {
                        let y = -1.1 + (j as f64 + 0.5) * h;
                        for k in 0..n {
                            let z = -1.1 + (k as f64 + 0.5) * h;
                            if in_f(ctx, [x, y, z]) {
                                o[0] += h * h * h;
                                o[1] += h * h * h / (x * x + y * y + z * z + 0.01);
                            }
                        }
                    }
                }
            });
        }
    });
    let b = part.iter().fold([0.0f64; 2], |a, p| [a[0] + p[0], a[1] + p[1]]);
    println!("brute force (midpoint, n={n}): volume {:.6}  Int 1/(r^2+0.01) {:.6}", b[0], b[1]);
    let l3 = own[3];
    let l2 = own[2];
    let ok1 = (l3[0] - b[0]).abs() / b[0] < 3e-3 && (l3[1] - b[1]).abs() / b[1] < 3e-3;
    let ok2 = (l3[0] - l2[0]).abs() < 1e-6 && (l3[1] - l2[1]).abs() < 1e-6 && (l3[2] - l2[2]).abs() / l3[2].abs() < 1e-4;
    println!(
        "gate A (level 4 vs brute force, 3e-3): {}   gate B (level 4 vs level 3: volume and f2 to 1e-6, f3 to 1e-4 relative): {}",
        if ok1 { "PASS" } else { "FAIL" },
        if ok2 { "PASS" } else { "FAIL" }
    );
}

/// Pre-run consistency check of route R (not a staked reading): `delta_j(mu) = A - B_j` over F at a finite regulator by the stake's own
/// definitions (Z = e^{-3 mu}; Z_B = e^{-1.8 mu}, p = +-0.8 mu e_j, v_j from the walk matrix), on the same point set.
pub fn ladder(ctx: &Ctx, mu: f64, lev: usize) {
    let t0 = std::time::Instant::now();
    let pts = gen_points(ctx, &level(lev));
    let za = (-3.0 * mu).exp();
    let zb = (-1.8 * mu).exp();
    let mut vj = [0.0; 3];
    for j in 0..3 {
        let mut p = [0.0; 3];
        p[j] = 0.8 * mu;
        vj[j] = vs_of(ctx.model.walk(p)).0[j];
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
    let (tot, _) = par_sum(&pts, &f, ctx.nthreads);
    let n = 1.0 / (2.0 * PI).powi(3);
    println!(
        "ladder mu={mu} level {lev}: {} points, {:.0} s  A={:.10}  B=({:.10}, {:.10}, {:.10})  delta=({:.8}, {:.8}, {:.8})",
        pts.len(), t0.elapsed().as_secs_f64(), tot[3] * n, tot[0] * n, tot[1] * n, tot[2] * n, (tot[3] - tot[0]) * n, (tot[3] - tot[1]) * n, (tot[3] - tot[2]) * n
    );
}

// ---------------------------------------------------------------- BANDPRICE-DIAL-1 readings on the same rule

/// Shell monopoles `m_j(r) = r^3 <g_j>_sphere` on the live rule's directions (`<.>` the normalised solid-angle average).
pub fn shell(ctx: &Ctx, lv: &Lv, r: f64) -> [f64; 3] {
    let dirs = directions(lv);
    let pts: Vec<Pt> = dirs.iter().map(|&(n, wo)| Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo, tag: 0 }).collect();
    let f = |l: [f64; 3]| -> [f64; 8] {
        let g = g_all(ctx, l);
        [g[0], g[1], g[2], 1.0, 0.0, 0.0, 0.0, 0.0]
    };
    let (tot, _) = par_sum(&pts, &f, ctx.nthreads);
    let r3 = r * r * r;
    [r3 * tot[0] / tot[3], r3 * tot[1] / tot[3], r3 * tot[2] / tot[3]]
}

/// The shell monopoles of the four pieces `[phi, axis 0, axis 1, axis 2]` of the origin on the undriven `list`:
/// `out[k][j] = m_j` of the piece-`k` integrand (the weights `e_k`). Stake G-POL: `phi +1/4`, axis `j` `-1/4`, the other axes `0` at `r -> 0`.
pub fn shell_pieces(list: &[Sub], po: PlantOpts, nthreads: usize, lv: &Lv, r: f64) -> [[f64; 3]; 4] {
    let mut out = [[0.0; 3]; 4];
    for k in 0..4 {
        let mut w = [0.0; 4];
        w[k] = 1.0;
        let mut c = Ctx::new(Model::Pol { list: list.to_vec(), w }, po);
        c.nthreads = nthreads;
        out[k] = shell(&c, lv, r);
    }
    out
}

/// `Int_{r0 < |l| < r1} g_j d^3 l` on the live directions and a Gauss-Legendre rule in `ln r` (panels of width 1, `ng` points).
pub fn band_integral(ctx: &Ctx, lv: &Lv, r0: f64, r1: f64) -> [f64; 3] {
    let dirs = directions(lv);
    let (xg, wg) = gauss_legendre(8);
    let (u0, u1) = (r0.ln(), r1.ln());
    let npan = ((u1 - u0) / 1.0).ceil().max(1.0) as usize;
    let mut rr: Vec<(f64, f64)> = Vec::new();
    for ip in 0..npan {
        let a = u0 + (u1 - u0) * ip as f64 / npan as f64;
        let b = u0 + (u1 - u0) * (ip + 1) as f64 / npan as f64;
        for q in 0..xg.len() {
            let u = 0.5 * (xg[q] + 1.0) * (b - a) + a;
            let r = u.exp();
            rr.push((r, 0.5 * (b - a) * wg[q] * r * r * r));
        }
    }
    let mut pts = Vec::new();
    for &(n, wo) in &dirs {
        for &(r, wr) in &rr {
            pts.push(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * wr, tag: 0 });
        }
    }
    let f = |l: [f64; 3]| -> [f64; 8] {
        let g = g_all(ctx, l);
        [g[0], g[1], g[2], 0.0, 0.0, 0.0, 0.0, 0.0]
    };
    let (tot, _) = par_sum(&pts, &f, ctx.nthreads);
    [tot[0], tot[1], tot[2]]
}

/// The exclusion-shape term. `PV^(Dl) - PV^(l) = Int dOmega Int_{rho/d(n)}^{rho} r^2 g_j(r n) dr`, `d(n) = |D n|`, `D = diag(dd)`:
/// returns this `Delta_j` (raw); then `X^(Dl) = X^(l) - Delta/(2 pi)^3`, so `X^(l) - X^(Dl) = Delta/(2 pi)^3` against `Sh eps` (stake S3).
pub fn shape_delta(ctx: &Ctx, lv: &Lv, dd: [f64; 3], rho: f64) -> [f64; 3] {
    let dirs = directions(lv);
    let (xg, wg) = gauss_legendre(8);
    let mut pts = Vec::new();
    for &(n, wo) in &dirs {
        let d = ((dd[0] * n[0]).powi(2) + (dd[1] * n[1]).powi(2) + (dd[2] * n[2]).powi(2)).sqrt();
        let (a, b) = (rho / d, rho);
        for q in 0..xg.len() {
            let r = 0.5 * (xg[q] + 1.0) * (b - a) + a;
            pts.push(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * 0.5 * (b - a) * wg[q] * r * r, tag: 0 });
        }
    }
    let f = |l: [f64; 3]| -> [f64; 8] {
        let g = g_all(ctx, l);
        [g[0], g[1], g[2], 0.0, 0.0, 0.0, 0.0, 0.0]
    };
    let (tot, _) = par_sum(&pts, &f, ctx.nthreads);
    [tot[0], tot[1], tot[2]]
}

/// G-LOC: `Int_{|Dl| < rad} g_j d^3 l`, `g_j = -(A_ladder - B_ladder)` (the sign of route R's g; see the comment at the integrand) (raw units) with the exact regulated integrand of `ladder` (`Z = e^{-3 mu}`, `Z_B = e^{-1.8 mu}`,
/// `p = 0.8 mu e_j`), `D = diag(dd)`. Coordinates `s = D l`, `d^3 l = d^3 s / det D`; `s` on shells in `ln |s|` from `1e-3 mu` to `rad`
/// (panels of width 1, `ngr` Gauss-Legendre points) times the product angular rule `sphere_rule(nth)` (`nth x 2 nth`).
pub fn ball(ctx: &Ctx, dd: [f64; 3], mu: f64, rad: f64, j: usize, nth: usize, ngr: usize) -> f64 {
    let za = (-3.0 * mu).exp();
    let zb = (-1.8 * mu).exp();
    let mut pj = [0.0; 3];
    pj[j] = 0.8 * mu;
    let vj = vs_of(ctx.model.walk(pj)).0[j];
    let (xg, wg) = gauss_legendre(ngr);
    let ang = sphere_rule(nth);
    // the photon's band `w_B` is not resolved below |l| ~ 1e-7 (s rounds to 1: sin(w/2) = 0, NaN), so the shells start at r0 = max(0.05 mu, 1e-7)
    // and the regular core inside is added as (r0^3/3) times the angular mean of g on the shell r0 (g is constant there to O((r0/mu)^2))
    let r0 = (0.05 * mu).max(1e-7);
    let (u0, u1) = (r0.ln(), rad.ln());
    let npan = ((u1 - u0) / 1.0).ceil().max(1.0) as usize;
    let det = dd[0] * dd[1] * dd[2];
    let mut pts = Vec::new();
    for ip in 0..npan {
        let a = u0 + (u1 - u0) * ip as f64 / npan as f64;
        let b = u0 + (u1 - u0) * (ip + 1) as f64 / npan as f64;
        for q in 0..ngr {
            let u = 0.5 * (xg[q] + 1.0) * (b - a) + a;
            let r = u.exp();
            let wr = wg[q] * 0.5 * (b - a) * r * r * r;
            for (n, wa) in &ang {
                pts.push(Pt { l: [r * n[0] / dd[0], r * n[1] / dd[1], r * n[2] / dd[2]], w: wr * wa / det, tag: 0 });
            }
        }
    }
    let f = |l: [f64; 3]| -> [f64; 8] {
        let a = -half_tr(sig(ctx, za, [0.0; 3], l).sub(sig(ctx, 1.0, [0.0; 3], l))).re / (za - 1.0);
        let m = [-pj[0], -pj[1], -pj[2]];
        let d = comp(sig(ctx, zb, pj, l), j + 1) - comp(sig(ctx, zb, m, l), j + 1);
        let b = (C::I * d).re * 0.5 / vj;
        // the ladder's delta_j = a - b equals -g_j (X ~ delta, X = -PV/(2 pi)^3 ...); the stake's integrand g is `b - a` (route R's g = A + B_j, B_j = out_j)
        [b - a, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
    };
    let shells = par_sum(&pts, &f, ctx.nthreads).0[0];
    let core: Vec<Pt> = ang.iter().map(|(n, wa)| Pt { l: [r0 * n[0] / dd[0], r0 * n[1] / dd[1], r0 * n[2] / dd[2]], w: *wa, tag: 0 }).collect();
    let tail = par_sum(&core, &f, ctx.nthreads).0[0] * r0 * r0 * r0 / 3.0 / det;
    shells + tail
}
