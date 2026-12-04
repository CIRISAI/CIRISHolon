//! LORENTZ-3C route R (amendment 3): X_j = -[ (2 pi)^-3 PV Int_F g_j(l) d^3 l + 1/(24 pi^2) ] over the first band F = {s(l) > 0, component of 0},
//! s(l) = (1/2) Re tr U_beat(l/2),  g_j(l) = (1/2) tr d_Z Sigma(Z,0;l)|_{Z=1} + Re[(i/3) d_{p_j} c_j(1,p;l)]_{p=0},  c_j = (1/2) tr(sigma_j Sigma).
//! Written without being built or run. Modes (argv):
//!   rg1            g_j at 100 fixed LCG points (and the derivative self-check at 10 of them)
//!   pt             stdin lines `l0 l1 l2 z p0 p1 p2` -> the 8 half-trace numbers (Re, Im of (1/2)tr(sigma_i Sigma), i = 0..3) at %.17e
//!   test           gates of the quadrature rule on functions with known answers (run before `run`)
//!   run <1|2|3>    the formula: PV integral, X_j, volume of F, the quadrupole consistency integral, the dropped-core estimate
//!
//! QUADRATURE (all on the beat list, photon W, the one integrand sigma_total_band):
//!  * Partition of unity. chi_i(l) = C^inf bump of |l - c_i| (1 for |.| <= RHO1 = 0.08, 0 beyond RHO_C = 0.25) at the six boundary points c_i = +-(pi/3) e_a.
//!    The balls are disjoint (centres are 1.48 apart), so g = g (1 - sum chi) + sum g chi exactly. The first part has its only singular point at l = 0.
//!  * Main part, inner ball r < R_IN = 1.0 (F contains it: gated in `test`): spherical shells, r on a log mesh (Gauss-Legendre panels of width 1, 1/2, 1/4 in ln r
//!    from RMIN = 1e-6), angular rule = product Gauss-Legendre in cos(theta) x uniform phi (nph = 2 nth), which integrates every harmonic up to l = 2nth-1 exactly.
//!    Each shell therefore integrates the l = 2 quadrupole (1/4)(r^2 - 3 l_j^2)/r^5 to rounding BEFORE the radial integral (the PV is a spherical exclusion).
//!    Dropped core: r < RMIN. The quadrupole part of it is zero by the same rule; the rest is degree -2 (r^2 * r^-2): ~ RMIN * c, estimated by (shell [RMIN, 7.39 RMIN])/6.39,
//!    printed as `dropped core`.
//!  * Main part, wedge R_IN < r < R(n): R(n) = first zero of s on the ray (scan 0.01, bisection to 1e-14); r = R_IN + tau (R(n) - R_IN), Gauss-Legendre in tau.
//!  * Patches: around each c_i, polar coordinates c + rho w, w = cos(th) e_in + sin(th)(cos ph b1 + sin ph b2), e_in the inward axis. The integrand rho^2 g chi is bounded
//!    and smooth in rho (g ~ 1/rho^2). The fold (tangent to the cube face, delta_in = 0.43 |delta_T|^2) cuts the ray at rho_f(w) <= RHO_C: for each ph the cos(th) range is split at
//!    x_k (where the ray just reaches the fold at RHO_C, by bisection), so rho_max is smooth on each piece (rho_f on [0, x_k], RHO_C on [x_k, 1]); rho in three graded panels
//!    (fractions 1/8, 1/4, 5/8 of rho_max). No kink is integrated across.
//! Expected error: the integrand is smooth on every piece, so the rule converges spectrally in the angular and radial directions and algebraically only through the O(1e-8)
//! finite-difference error of g (see `derivative`) and the dropped core (~1e-5 absolute). Gate RG2 compares levels; levels are about 3.5-4.5x apart in point count.

use holon_unify::lorentz::{gauss_legendre, C, M2};
use holon_unify::lorentz3::*;
use std::f64::consts::PI;
use std::io::Read;

const R_IN: f64 = 1.0;
const RMIN: f64 = 1e-6;
const RHO1: f64 = 0.08;
const RHO_C: f64 = 0.25;
const NTHREADS: usize = 16;

struct Ctx {
    list: Vec<Sub>,
    po: PlantOpts,
}

struct Pt {
    l: [f64; 3],
    w: f64,
    tag: u8, // 1: inner core shell used for the dropped-core estimate
}

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
}

// ---------------------------------------------------------------- the integrand

fn sig(ctx: &Ctx, z: f64, p: [f64; 3], l: [f64; 3]) -> M2 {
    sigma_total_band(&ctx.list, z, p, l, &ctx.po)
}
fn half_tr(m: M2) -> C {
    m.tr() * C::new(0.5, 0.0)
}
fn comp(m: M2, i: usize) -> C {
    // (1/2) tr(sigma_i m), i = 0 is the identity
    let b = if i == 0 { M2::id() } else { M2::sigma(i - 1) };
    half_tr(b.mul(m))
}
fn sval(ctx: &Ctx, l: [f64; 3]) -> f64 {
    vs_of(walk_matrix(&ctx.list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]])).1
}
fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    // fourth-order central difference: (-f(2h) + 8 f(h) - 8 f(-h) + f(-2h)) / 12h
    (fm2 - fp2 + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 * h))
}

/// Steps (comment = justification). Z: Sigma is analytic in Z near 1 away from the resonance (c_part, c_hole are rational in Z e^{+-i w_B}; the closed forms are algebraic
/// identities, so Z > 1 is as valid as Z < 1 and the stencil is symmetric); its nearest singularity in x = -ln Z is at distance rho_res = min(t, 2 pi - t), t = w_B + Omega_electron.
/// h_Z = 0.01 rho_res: the truncation error of the 5-point rule is (h/rho_res)^4/30 ~ 3e-10 relative, roundoff ~ 1e-16 / 0.01 relative. p_j: the electron cone has radius
/// |v(k)| = vn; h_p = 0.01 min(vn, rho_res). `fac` scales both steps (self-check).
fn steps(ctx: &Ctx, l: [f64; 3], fac: f64) -> (f64, f64) {
    let wb = 3.0 * photon_w_band(&ctx.list, l);
    let m = walk_matrix(&ctx.list, [-l[0], -l[1], -l[2]]);
    let (v, _) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let t = wb + omega_of(m);
    let rho = t.min(2.0 * PI - t).max(0.0);
    let hz = (0.01 * rho).clamp(1e-13, 0.02) * fac;
    let hp = (0.01 * vn.min(rho)).clamp(1e-12, 0.02) * fac;
    (hz, hp)
}

/// (A part, [B_j]) with g_j = A + B_j: A = Re (1/2) tr d_Z Sigma at Z = 1 (p = 0), B_j = Re[(i/3) d_{p_j} c_j] = -Im(d_{p_j} c_j)/3 (v_j = 3 p_j exactly at the node).
fn derivative(ctx: &Ctx, l: [f64; 3], fac: f64) -> (f64, [f64; 3]) {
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
        b[j] = -dc.im / 3.0;
    }
    (dz.re, b)
}
fn g_all(ctx: &Ctx, l: [f64; 3]) -> [f64; 3] {
    let (a, b) = derivative(ctx, l, 1.0);
    [a + b[0], a + b[1], a + b[2]]
}
/// one-sided check of the Z derivative from Z <= 1 only (backward 5-point stencil)
fn dz_backward(ctx: &Ctx, l: [f64; 3], h: f64) -> f64 {
    let f = |k: f64| half_tr(sig(ctx, 1.0 - k * h, [0.0; 3], l));
    ((f(0.0).scale(25.0) - f(1.0).scale(48.0) + f(2.0).scale(36.0) - f(3.0).scale(16.0) + f(4.0).scale(3.0)).scale(1.0 / (12.0 * h))).re
}
fn selfcheck(ctx: &Ctx) {
    let mut g = Lcg(0x5e1f);
    println!("self-check of the derivatives at 10 points of F (steps h and h/2; backward one-sided Z derivative):");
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

fn centres() -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for a in 0..3 {
        for s in [1.0, -1.0] {
            let mut c = [0.0; 3];
            c[a] = s * PI / 3.0;
            v.push(c);
        }
    }
    v
}
fn hfun(t: f64) -> f64 {
    if t > 0.0 { (-1.0 / t).exp() } else { 0.0 }
}
fn chi(d: f64) -> f64 {
    let x = (d - RHO1) / (RHO_C - RHO1);
    if x <= 0.0 {
        1.0
    } else if x >= 1.0 {
        0.0
    } else {
        let (a, b) = (hfun(x), hfun(1.0 - x));
        1.0 - a / (a + b)
    }
}
fn chi_tot(cs: &[[f64; 3]], l: [f64; 3]) -> f64 {
    cs.iter().map(|c| chi(((l[0] - c[0]).powi(2) + (l[1] - c[1]).powi(2) + (l[2] - c[2]).powi(2)).sqrt())).sum()
}
/// first zero of s on the ray r n from R_IN (R_IN is assumed inside; gated in `test`)
fn fold_radius(ctx: &Ctx, n: [f64; 3]) -> f64 {
    let sv = |r: f64| sval(ctx, [r * n[0], r * n[1], r * n[2]]);
    let (mut lo, mut hi) = (R_IN, R_IN);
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
fn fold_along(ctx: &Ctx, c: [f64; 3], w: [f64; 3], rmax: f64) -> f64 {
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
fn in_f(ctx: &Ctx, l: [f64; 3]) -> bool {
    let r = (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt();
    if r < R_IN {
        return true;
    }
    if r > 1.12 {
        return false;
    }
    let rf = fold_radius(ctx, [l[0] / r, l[1] / r, l[2] / r]);
    r < rf
}

// ---------------------------------------------------------------- the point set

struct Lv {
    nth: usize,
    panel: f64,
    ng: usize,
    nw: usize,
    npr: usize,
    npx: usize,
    npphi: usize,
}
fn level(k: usize) -> Lv {
    match k {
        1 => Lv { nth: 12, panel: 1.0, ng: 8, nw: 6, npr: 6, npx: 8, npphi: 16 },
        2 => Lv { nth: 18, panel: 0.5, ng: 8, nw: 8, npr: 8, npx: 12, npphi: 24 },
        3 => Lv { nth: 26, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
        _ => Lv { nth: 34, panel: 0.25, ng: 8, nw: 10, npr: 10, npx: 16, npphi: 32 },
    }
}
fn sphere_rule(nth: usize) -> Vec<([f64; 3], f64)> {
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
fn dyadic(m: usize) -> Vec<f64> {
    let mut e = vec![0.0];
    for i in (0..=m).rev() {
        e.push(0.5f64.powi(i as i32));
    }
    e
}

/// The point set (the lead's rule, replacing the partition-of-unity patches, which did not pass gate B). Directions on the six
/// pyramids of the cube, `n ~ sigma e_a + u e_b + v e_c`, `u, v` in [-1, 1], `dOmega = du dv / |e|^3`, panels dyadic toward `u = 0` and
/// `v = 0` on both sides (so toward the six axis directions, where the boundary points sit); the rule is invariant under the cube's group,
/// so every l = 2 harmonic sums to zero on a shell. Radius: `r < R_IN` on log panels common to all directions (the quadrupole cancels
/// shell by shell); `R_IN < r < R(n)` on panels dyadic toward the fold. Gauss-Legendre on every panel.
fn gen_points(ctx: &Ctx, lv: &Lv) -> Vec<Pt> {
    let (m, ng) = match lv.nth {
        12 => (6usize, 4usize),
        18 => (9, 5),
        26 => (12, 6),
        _ => (15, 6),
    };
    let (xg, wg) = gauss_legendre(ng);
    let ed = dyadic(m);
    // one-dimensional graded rule on [-1, 1]
    let mut uw: Vec<(f64, f64)> = Vec::new();
    for sg in [-1.0, 1.0] {
        for i in 0..ed.len() - 1 {
            let (a, b) = (ed[i], ed[i + 1]);
            for q in 0..ng {
                uw.push((sg * (0.5 * (xg[q] + 1.0) * (b - a) + a), 0.5 * (b - a) * wg[q]));
            }
        }
    }
    // inner radial rule in u = ln r
    let (u0, u1) = (RMIN.ln(), R_IN.ln());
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
    let dirs: Vec<([f64; 3], f64)> = {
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
    };
    let chunk = ((dirs.len() + NTHREADS - 1) / NTHREADS).max(1);
    let mut parts: Vec<Vec<Pt>> = (0..dirs.len().div_ceil(chunk)).map(|_| Vec::new()).collect();
    std::thread::scope(|sc| {
        for (ch, out) in dirs.chunks(chunk).zip(parts.iter_mut()) {
            let (rin, ed, xg, wg) = (&rin, &ed, &xg, &wg);
            sc.spawn(move || {
                for &(n, wo) in ch {
                    for &(r, wr) in rin.iter() {
                        out.push(Pt { l: [r * n[0], r * n[1], r * n[2]], w: wo * wr, tag: if r < 8e-6 { 1 } else { 0 } });
                    }
                    let rf = fold_radius(ctx, n);
                    assert!(rf.is_finite());
                    let len = rf - R_IN;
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

#[allow(dead_code)]
fn gen_points_patches(ctx: &Ctx, lv: &Lv) -> Vec<Pt> {
    let cs = centres();
    let mut pts: Vec<Pt> = Vec::new();
    let ang = sphere_rule(lv.nth);
    // inner ball: u = ln r from ln RMIN to ln R_IN, weight r^3 du
    let (xg, wg) = gauss_legendre(lv.ng);
    let (u0, u1) = (RMIN.ln(), R_IN.ln());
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
                let w = wr * wa * (1.0 - chi_tot(&cs, l));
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
            let r = R_IN + tau * (rf - R_IN);
            let l = [r * n[0], r * n[1], r * n[2]];
            let w = ww[q] * 0.5 * (rf - R_IN) * r * r * wa * (1.0 - chi_tot(&cs, l));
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
                sval(ctx, [c[0] + RHO_C * w[0], c[1] + RHO_C * w[1], c[2] + RHO_C * w[2]]) > 0.0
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
                    let rmax = if folded { fold_along(ctx, *c, w3, RHO_C) } else { RHO_C };
                    for (f0, f1) in fr {
                        for qr in 0..lv.npr {
                            let rho = (0.5 * (xr[qr] + 1.0) * (f1 - f0) + f0) * rmax;
                            let wrho = wr_[qr] * 0.5 * (f1 - f0) * rmax;
                            let w = wph * wxq * wrho * rho * rho * chi(rho);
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

fn par_sum(pts: &[Pt], f: &(dyn Fn([f64; 3]) -> [f64; 8] + Sync)) -> ([f64; 8], [f64; 8]) {
    let chunk = ((pts.len() + NTHREADS - 1) / NTHREADS).max(1);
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

fn run(ctx: &Ctx, lev: usize) -> [f64; 3] {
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
    let (tot, inn) = par_sum(&pts, &f);
    let c0 = 1.0 / (24.0 * PI * PI);
    let mut x = [0.0; 3];
    println!("level {lev}: {} points, {:.0} s", pts.len(), t0.elapsed().as_secs_f64());
    for j in 0..3 {
        x[j] = -(tot[j] / (2.0 * PI).powi(3) + c0);
        println!("  j={j}: PV integral {:+.10}   X_j = {:+.10}   (in units 1/(16 pi^2): X_j {:+.8})", tot[j], x[j], x[j] * 16.0 * PI * PI);
    }
    println!("  volume of F {:.8}   quadrupole integral over F (expect 0 to rounding) {:+.3e} {:+.3e} {:+.3e}", tot[3], tot[4], tot[5], tot[6]);
    println!("  dropped core estimate (shell [{:.1e}, 8e-6] / 6.39): {:+.2e} {:+.2e} {:+.2e} in the PV integral", RMIN, inn[0] / 6.39, inn[1] / 6.39, inn[2] / 6.39);
    x
}

fn test(ctx: &Ctx) {
    // gate 0: the geometry assumptions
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
            if sval(ctx, [t * R_IN * n[0], t * R_IN * n[1], t * R_IN * n[2]]) <= 0.0 {
                bad += 1;
            }
        }
    }
    println!("gate 0: fold radius over 4000 directions in [{rmin:.6}, {rmax:.6}] (need >= R_IN = {R_IN}, <= 1.12), failures {bad}  {}", if bad == 0 && rmin >= R_IN && rmax <= 1.12 { "PASS" } else { "FAIL" });
    // own rule on three functions, three levels
    let fns = |l: [f64; 3]| -> [f64; 8] {
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let d2 = (l[0] - PI / 3.0).powi(2) + l[1] * l[1] + l[2] * l[2];
        [1.0, 1.0 / (r2 + 0.01), 1.0 / d2, 0.0, 0.0, 0.0, 0.0, 0.0]
    };
    let mut own = [[0.0; 3]; 4];
    for lev in 1..=4 {
        let pts = gen_points(ctx, &level(lev));
        let (t, _) = par_sum(&pts, &fns);
        own[lev - 1] = [t[0], t[1], t[2]];
        println!("rule level {lev}: {} points  volume {:.9}  Int 1/(r^2+0.01) {:.9}  Int 1/|l - (pi/3)e_0|^2 {:.9}", pts.len(), t[0], t[1], t[2]);
    }
    // brute force: midpoint rule on a uniform grid of [-1.1, 1.1]^3 with the indicator in_f (bisection on the shell 1 < r < 1.12 only); error ~ h^2 on the
    // smooth integrand plus ~ boundary area x h / 2 sqrt(N) random from the indicator, i.e. ~1e-3 relative at n = 200 (h = 0.011). 1/|l - c|^2 is not gated (the grid cannot resolve it).
    let n = 200usize;
    let h = 2.2 / n as f64;
    let mut part = vec![[0.0f64; 2]; n];
    std::thread::scope(|s| {
        let chunk = n.div_ceil(NTHREADS);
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
    println!("gate A (level 4 vs brute force, 3e-3): {}   gate B (level 4 vs level 3: volume and f2 to 1e-6, f3 to 1e-4 relative): {}", if ok1 { "PASS" } else { "FAIL" }, if ok2 { "PASS" } else { "FAIL" });
}

/// Pre-run consistency check of route R (not a staked reading): `delta_j(mu) = A - B_j` over F at a finite regulator by the stake's own
/// definitions (Z = e^{-3 mu}; Z_B = e^{-1.8 mu}, p = +-0.8 mu e_j, v_j from the walk matrix), on the same point set.
fn ladder(ctx: &Ctx, mu: f64, lev: usize) {
    let t0 = std::time::Instant::now();
    let pts = gen_points(ctx, &level(lev));
    let za = (-3.0 * mu).exp();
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
    let (tot, _) = par_sum(&pts, &f);
    let n = 1.0 / (2.0 * PI).powi(3);
    println!("ladder mu={mu} level {lev}: {} points, {:.0} s  A={:.10}  B=({:.10}, {:.10}, {:.10})  delta=({:.8}, {:.8}, {:.8})",
        pts.len(), t0.elapsed().as_secs_f64(), tot[3] * n, tot[0] * n, tot[1] * n, tot[2] * n, (tot[3] - tot[0]) * n, (tot[3] - tot[1]) * n, (tot[3] - tot[2]) * n);
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    // optional trailing words: `rev` (the reversed beat, its own band) and `mirror` (scalar links on the right edge of each block)
    let rev = a.iter().skip(2).any(|w| w == "rev");
    let mirror = a.iter().skip(2).any(|w| w == "mirror");
    let ctx = Ctx { list: if rev { beat_rev_list() } else { beat_list() }, po: PlantOpts { mirror_links: mirror, ..PlantOpts::default() } };
    if rev || mirror {
        println!("list: {}  links: {}", if rev { "beat_rev_list" } else { "beat_list" }, if mirror { "mirrored" } else { "after each frame" });
    }
    match a.get(1).map(|s| s.as_str()).unwrap_or("") {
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
        "test" => test(&ctx),
        "run" => {
            let lev: usize = a.get(2).and_then(|s| s.parse().ok()).unwrap_or(1);
            selfcheck(&ctx);
            run(&ctx, lev);
        }
        "ladder" => ladder(&ctx, a[2].parse().unwrap(), a[3].parse().unwrap()),
        _ => eprintln!("modes: rg1 pt test run <1|2|3|4> ladder <mu> <level>"),
    }
}
