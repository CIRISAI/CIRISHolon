//! LORENTZ-3D route R with the Yukawa term (stake `conformance/unify/LORENTZ3D_STAKE.md`, notes `LORENTZ3D_CODE_NOTES.md`). WRITTEN WITHOUT BEING BUILT OR RUN.
//!
//! The gauge half of this file is `lorentz3c_formula.rs` copied unchanged in its arithmetic (every function between `sig` and `run`'s gauge pass is that file's, so that
//! GY-G is bitwise on the same code path); the only differences are the thread plumbing (16 logical chunks as there, executed by `L3D_THREADS` workers, default 4: the
//! chunk partition, hence the summation order, does not depend on the worker count) and the partner passes. Route R for the partners:
//!   X^Y_j = -[ (2 pi)^-3 PV Int_F g^Y_j d^3 l + C_Y ],  C_Y = -1/(24 pi^2) at the readout (`origin_constant_y`),  X_tot,j = X_F,j + X^Y_j.
//! Modes (argv; env `L3D_THREADS` workers, default 4):
//!   gates [nogg]           every pointwise gate and ball of sections 2.1 and 2.2 (GY-N1, GY-S1..S3, GY-T2, G3Y, GY-R2, GY-SH, GY-O, GY-B, GY-C, the free gate), then GY-G
//!                          (levels 2, 3, 4 of the gauge number; `nogg` skips it)
//!   gy_g                   GY-G alone (Yukawa term off)
//!   run <level> [P|A]      the gauge pass (X_F,j, as 3C's `run`), then the partner pass (X^Y_j, the PV integrals, the quadrupole check, the dropped core) and X_tot,j
//!   plant <name> [level]   PP0 PP0b PP0c PP0d PP1 .. PP13c: the gate the plant must fail, its value and the stake's margin; PP7 / PP11 / PP13* with a level also run the evaluator
//!   rg1 | pt | test | ladder as `lorentz3c_formula`, with `--partners off|only|sum` (default off = the original) selecting the integrand
//!   sphere                 GY-O and the fold points: G_A, G_B,j by the sphere measurement (partner loop)
//!   rays                   GY-B on 64 Fibonacci directions at rho = 1e-3, 1e-4, 1e-5
//!   const                  GY-C, the nine (R, mu) balls, axes j = 0 and 1, arm P
//!   t2int [level]          SY6: the integral of Sigma^Y(1, 0; l) over F (scalar and sigma parts)
//!   n1pieces               GY-N1's stored pieces (`Y_A_split_mu0.2`, `Y_B*_split_mu0.2`) against the new code on frame_list()
//! The quadrature description of `lorentz3c_formula` follows unchanged.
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
use holon_unify::lorentz::Closing;
use holon_unify::lorentz2;
use holon_unify::lorentz3::*;
use holon_unify::lorentz3d::*;
use std::f64::consts::PI;
use std::io::Read;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

const R_IN: f64 = 1.0;
const RMIN: f64 = 1e-6;
const RHO1: f64 = 0.08;
const RHO_C: f64 = 0.25;
/// logical chunks of every parallel reduction (3C's `NTHREADS`): the partition, hence the order of the floating-point sums, is fixed
const NCHUNK: usize = 16;

/// Worker count: `L3D_THREADS`, default 4.
fn nthreads() -> usize {
    std::env::var("L3D_THREADS").ok().and_then(|s| s.parse::<usize>().ok()).filter(|&n| n >= 1).unwrap_or(4)
}

/// `f(0), .., f(n-1)` computed by `nthreads()` workers; the results come back in index order.
fn run_chunks<R: Send, F: Fn(usize) -> R + Sync>(n: usize, f: F) -> Vec<R> {
    let workers = nthreads().min(n).max(1);
    let next = AtomicUsize::new(0);
    let out: Mutex<Vec<Option<R>>> = Mutex::new((0..n).map(|_| None).collect());
    let fr = &f;
    std::thread::scope(|s| {
        for _ in 0..workers {
            s.spawn(|| loop {
                let i = next.fetch_add(1, Ordering::SeqCst);
                if i >= n {
                    break;
                }
                let r = fr(i);
                out.lock().unwrap()[i] = Some(r);
            });
        }
    });
    out.into_inner().unwrap().into_iter().map(|x| x.unwrap()).collect()
}

#[derive(Clone, Copy, PartialEq, Debug)]
enum Partners {
    Off,
    Only,
    Sum,
}

struct Ctx {
    list: Vec<Sub>,
    po: PlantOpts,
    yo: YOpts3,
    partners: Partners,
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
    let chunk = ((dirs.len() + NCHUNK - 1) / NCHUNK).max(1);
    let nch = dirs.len().div_ceil(chunk);
    let parts: Vec<Vec<Pt>> = run_chunks(nch, |ci| {
        let mut out: Vec<Pt> = Vec::new();
        let (lo, hi) = (ci * chunk, ((ci + 1) * chunk).min(dirs.len()));
        for &(n, wo) in &dirs[lo..hi] {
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
        out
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
    let chunk = ((pts.len() + NCHUNK - 1) / NCHUNK).max(1);
    let res: Vec<([f64; 8], [f64; 8])> = run_chunks(pts.len().div_ceil(chunk), |ci| {
        let (mut tot, mut inn) = ([0.0f64; 8], [0.0f64; 8]);
        for p in &pts[ci * chunk..((ci + 1) * chunk).min(pts.len())] {
            let v = f(p.l);
            for k in 0..8 {
                tot[k] += p.w * v[k];
                if p.tag == 1 {
                    inn[k] += p.w * v[k];
                }
            }
        }
        (tot, inn)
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
    let part: Vec<[f64; 2]> = run_chunks(n, |i| {
        let mut o = [0.0f64; 2];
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
        o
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
fn ladder(ctx: &Ctx, mu: f64, lev: usize) -> [f64; 3] {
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
    [(tot[3] - tot[0]) * n, (tot[3] - tot[1]) * n, (tot[3] - tot[2]) * n]
}
// =====================================================================================================================
// LORENTZ-3D: the partner passes, the gates and the plants (everything below is new; nothing above this line is changed in its arithmetic)
// =====================================================================================================================

const GAUGE_REF: [(usize, [f64; 3]); 3] = [
    (2, [0.0204695950, 0.0204696000, 0.0204695958]),
    (3, [0.0205132497, 0.0205132448, 0.0205132440]),
    (4, [0.0205137979, 0.0205137930, 0.0205137922]),
];

fn mxa(m: M2) -> f64 {
    let mut r = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            r = r.max(m.m[i][j].norm2().sqrt());
        }
    }
    r
}

fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

fn half3(l: [f64; 3]) -> [f64; 3] {
    [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]
}

/// LORENTZ2's options as the new options map to them (valid for the plants that exist on one block).
fn y2(o: &YOpts3) -> lorentz2::YOpts {
    lorentz2::YOpts {
        e: o.e,
        after: o.after,
        z_one: o.z_one,
        eps: o.eps,
        contact: o.contact,
        photino_electron: o.photino_electron,
        swap_pole: o.swap_pole,
        sel_sign: o.sel_sign,
        coupling2: o.coupling2,
    }
}

struct Gates {
    n: usize,
    fails: usize,
}

impl Gates {
    fn check(&mut self, name: &str, ok: bool, detail: String) {
        self.n += 1;
        if !ok {
            self.fails += 1;
        }
        println!("{} {name}: {detail}", if ok { "PASS" } else { "FAIL" });
    }
    /// A plant that must fail its gate: `fails` is true when the gate was failed as required.
    fn plant(&mut self, name: &str, fails: bool, detail: String) {
        self.n += 1;
        if !fails {
            self.fails += 1;
        }
        println!("{} {name}: {detail}", if fails { "PLANT RETURNS" } else { "PLANT DOES NOT RETURN" });
    }
}

fn zone_pts(n: usize, seed: u64) -> Vec<[f64; 3]> {
    let mut r = Lcg3(seed);
    let mut v = Vec::new();
    while v.len() < n {
        let l = [r.s(PI), r.s(PI), r.s(PI)];
        if (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt() > 0.05 {
            v.push(l);
        }
    }
    v
}

fn pts_f(list: &[Sub], n: usize, seed: u64) -> Vec<[f64; 3]> {
    sample_f(list, n, &mut Lcg3(seed))
}

// ---------------------------------------------------------------- pointwise values, shared by the gates and the plants

fn val_shift(o: &YOpts3) -> f64 {
    let list = beat_list();
    sample_gate1(&list, 20, 20261204).into_iter().map(|(z, p, l)| shift_lemma_residual_y(&list, z, p, l, o)).fold(0.0, f64::max)
}

fn val_cycle(o: &YOpts3) -> f64 {
    let list = beat_list();
    pts_f(&list, 8, 20261203).into_iter().map(|l| cycle_summed_y(&list, l, o, 1e-3).0).fold(0.0, f64::max)
}

fn val_s2(o: &YOpts3) -> [f64; 5] {
    let list = beat_list();
    let mut w = [0.0f64; 5];
    for l in pts_f(&list, 200, 0x52) {
        let r = photino_s2_residuals(&list, l, o);
        for i in 0..5 {
            w[i] = w[i].max(r[i]);
        }
    }
    w
}

fn val_t2(o: &YOpts3) -> f64 {
    let list = beat_list();
    pts_f(&list, 1000, 0x7272).into_iter().map(|l| node_residual_y(&list, l, o)).fold(0.0, f64::max)
}

/// max relative `|inside - outside|` of the loop at 20 points on each of the three lists.
fn val_closing(o: &YOpts3) -> f64 {
    let mut r = Lcg3(0x3331);
    let mut w = 0.0f64;
    for list in [beat_list(), triple_list(), frame_list()] {
        for l in sample_f(&list, 20, &mut r) {
            let z = 0.3 + 0.6 * r.u();
            let p = [r.s(0.4), r.s(0.4), r.s(0.4)];
            let a = sigma_y_loop_l(&list, z, p, l, Closing::Inside, o);
            let b = sigma_y_loop_l(&list, z, p, l, Closing::Outside, o);
            w = w.max(mxa(a.sub(b)) / 1.0f64.max(mxa(a)));
        }
    }
    w
}

fn val_ref(o: &YOpts3) -> f64 {
    let mut r = Lcg3(0x3332);
    let mut w = 0.0f64;
    for list in [beat_list(), triple_list(), frame_list()] {
        let nb = frame_blocks(&list).len();
        for l in sample_f(&list, 20, &mut r) {
            let zbeat = 0.3 + 0.3 * r.u();
            let zf = zbeat.powf(1.0 / nb as f64);
            let p = [r.s(0.4), r.s(0.4), r.s(0.4)];
            let a = sigma_y_total_l(&list, zbeat, p, l, o);
            let b = sigma_y_ref(&list, C::new(zf, 0.0), p, l, 200, o);
            w = w.max(mxa(a.sub(b)) / 1.0f64.max(mxa(a)));
        }
    }
    w
}

fn mat_c(u: M2, w: C) -> M2 {
    M2::id().sc(w).sub(u)
}

fn inv2(m: M2) -> M2 {
    lorentz2::inv2(m)
}

/// GY-R2 residual at one `(z, p, l)`: `max | G1_b(Z) - (1/3) z^-2 sum_{r^3 = 1} r G1_f(z r) |`, `G1 = G0 Sigma G0`, `Sigma_b` the new code on `triple_list()`,
/// `Sigma_f` LORENTZ2's `sigma_y` at complex fugacity (`lorentz2::sigma_y_c`).
fn r2_residual(z: f64, p: [f64; 3], l: [f64; 3], o: &YOpts3) -> f64 {
    let tl = triple_list();
    let zb = z * z * z;
    let g0b = inv2(mat_c(walk_matrix(&tl, p), C::new(zb, 0.0)));
    let g1b = g0b.mul(sigma_y_total_l(&tl, zb, p, l, o)).mul(g0b);
    let fl = frame_list();
    let uf = walk_matrix(&fl, p);
    let mut acc = M2::ZERO;
    for r in 0..3 {
        let rr = C::exp_i(2.0 * PI * r as f64 / 3.0);
        let w = C::new(z, 0.0) * rr;
        let g0f = inv2(mat_c(uf, w));
        let sf = lorentz2::sigma_y_c(w, p, l, Closing::Inside, &lorentz2::YOpts::default());
        acc = acc.add(g0f.mul(sf).mul(g0f).sc(rr));
    }
    mxa(g1b.sub(acc.sc(C::new(1.0 / (3.0 * z * z), 0.0))))
}

/// Three `(p, k)` and two `z`; `Omega_f(k) < pi/3` and `3 omega(l/2) < pi/2` hold at each (printed by `gates`); a point outside would be printed and not asserted.
fn r2_points() -> Vec<(f64, [f64; 3], [f64; 3])> {
    let mut v = Vec::new();
    for (p, l) in [([0.10, -0.05, 0.12], [0.40, -0.30, 0.50]), ([-0.20, 0.15, 0.05], [-0.45, 0.20, 0.35]), ([0.0, 0.0, 0.0], [0.30, 0.45, -0.40])] {
        for z in [0.6, 0.85] {
            v.push((z, p, l));
        }
    }
    v
}

fn r2_valid(p: [f64; 3], l: [f64; 3]) -> bool {
    let fl = frame_list();
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    omega_of(walk_matrix(&fl, k)) < PI / 3.0 && 3.0 * omega_of(walk_matrix(&fl, half3(l))) < PI / 2.0
}

fn val_r2(o: &YOpts3) -> f64 {
    r2_points().into_iter().map(|(z, p, l)| r2_residual(z, p, l, o)).fold(0.0, f64::max)
}

/// (G_A, G_B,j, max |G_delta,j|) at the origin by the sphere measurement (`mu = 1e-7`).
fn val_origin(list: &[Sub], o: &YOpts3) -> (f64, [f64; 3]) {
    sphere_y(list, [0.0; 3], 1e-7, o)
}

// ---------------------------------------------------------------- GY-N1 (pointwise), GY-S1..S3, GY-T2

fn gy_n1_pointwise(g: &mut Gates) {
    let list = frame_list();
    let mut r = Lcg3(0x4444);
    let (mut wl, mut wc, mut wt) = (0.0f64, 0.0f64, 0.0f64);
    let mut n = 0;
    while n < 1000 {
        let z = 0.4 + 0.55 * r.u();
        let p = [r.s(0.5), r.s(0.5), r.s(0.5)];
        let l = [r.s(PI), r.s(PI), r.s(PI)];
        if (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt() < 0.05 {
            continue;
        }
        n += 1;
        let o = YOpts3::default();
        for cl in [Closing::Inside, Closing::Outside] {
            let a = sigma_y_loop_l(&list, z, p, l, cl, &o);
            let b = lorentz2::sigma_y_loop(z, p, l, cl, &y2(&o));
            wl = wl.max(mxa(a.sub(b)) / 1.0f64.max(mxa(b)));
        }
        let ca = sigma_y_contact_l(&list, p, l, &o);
        let cb = lorentz2::sigma_y_contact(p, l, &y2(&o));
        wc = wc.max(mxa(ca.sub(cb)) / 1.0f64.max(mxa(cb)));
        let ta = sigma_y_total_l(&list, z, p, l, &o);
        let tb = lorentz2::sigma_y(z, p, l, Closing::Inside, &y2(&o));
        wt = wt.max(mxa(ta.sub(tb)) / 1.0f64.max(mxa(tb)));
    }
    g.check("GY-N1 (one block, 1000 points, both closings, loop / contact / total)", wl <= 1e-13 && wc <= 1e-13 && wt <= 1e-13, format!("loop {wl:.2e} contact {wc:.2e} total {wt:.2e} (bar 1e-13)"));
}

fn gy_s(g: &mut Gates) {
    let mut r = Lcg3(0x51);
    let mut w = (0.0f64, 0.0f64);
    for list in [beat_list(), triple_list(), frame_list(), control_list()] {
        for _ in 0..500 {
            let k = [r.s(PI), r.s(PI), r.s(PI)];
            let z = 0.2 + 0.79 * r.u();
            let (a, b) = selectron_s1_residual(&list, k, z);
            let sc = 1.0f64.max(z + 1.0 / z);
            w.0 = w.0.max(a / sc);
            w.1 = w.1.max(b / (sc * sc));
        }
    }
    g.check("GY-S1 (selectron unfolds the beat resolvent)", w.0 <= 1e-11 && w.1 <= 1e-11, format!("product {:.2e}, determinant {:.2e}", w.0, w.1));
    let s2 = val_s2(&YOpts3::default());
    g.check(
        "GY-S2 (photino band, arm P)",
        s2.iter().all(|&v| v <= 1e-12),
        format!("angle(W_P) - w_B {:.1e}, trace M - trace W^-1 {:.1e}, max |M - W^-1| {:.1e}, band phase {:.1e}, clock {:.1e} (bar 1e-12)", s2[0], s2[1], s2[2], s2[3], s2[4]),
    );
    // S3 on arm A, 2000 random points of F
    let list = beat_list();
    let mut w3 = (0.0f64, 0.0f64, 0.0f64);
    let o = YOpts3::arm_a();
    let mut rr = Lcg3(0x53);
    for l in pts_f(&list, 2000, 0x54) {
        let steps = photino_steps(&list, l, &o);
        let (_, wb) = photino_beat(&list, l);
        for c in 0..3 {
            let wc = steps[c][0];
            let m = photino_monodromy(&list, l, &o, c, 0);
            w3.0 = w3.0.max(mxa(wc.mul(wc).mul(wc).sub(m)));
            w3.1 = w3.1.max((lorentz2::su2_angle(wc) * 3.0 - wb).abs());
            let zeta = C::new(0.3 + 1.7 * rr.u(), rr.s(1.0));
            let lhs = inv2(M2::id().sc(zeta).sub(wc));
            let cw = lorentz2::su2_angle(wc).cos();
            let rhs = M2::id().sub(wc.adj().sc(zeta.inv())).sc((zeta + zeta.inv() - C::new(2.0 * cw, 0.0)).inv());
            w3.2 = w3.2.max(mxa(lhs.sub(rhs)) / (1.0 + mxa(lhs)));
        }
    }
    g.check("GY-S3 (free vector multiplet, arm A, 2000 points of F)", w3.0 <= 1e-12 && w3.1 <= 1e-12 && w3.2 <= 1e-12, format!("W_c^3 - M_c {:.1e}, 3 angle(W_c) - w_B {:.1e}, resolvent identity {:.1e}", w3.0, w3.1, w3.2));
}

fn gy_t2(g: &mut Gates) {
    let t = val_t2(&YOpts3::default());
    g.check("GY-T2 / gate 3 (node condition, 1000 points of F)", t <= 1e-13, format!("{t:.2e} (bar 1e-13 max(1, 1/sin Omega~))"));
}

// ---------------------------------------------------------------- G3Y, GY-R2, GY-SH

fn gy_g3y(g: &mut Gates) {
    let c = val_closing(&YOpts3::default());
    g.check("G3Y(i) pointwise (inside = outside, beat / triple / frame, 20 points each)", c <= 1e-12, format!("{c:.2e} (bar 1e-12)"));
    let r = val_ref(&YOpts3::default());
    g.check("G3Y(ii) (closed form = time-domain sigma_y_ref, 20 points on each list)", r <= 1e-10, format!("{r:.2e} (bar 1e-10)"));
    let ra = val_ref(&YOpts3::arm_a());
    g.check("G3Y(ii) arm A", ra <= 1e-10, format!("{ra:.2e}"));
}

fn gy_r2(g: &mut Gates) {
    for (z, p, l) in r2_points() {
        if !r2_valid(p, l) {
            println!("note: GY-R2 point z={z} p={p:?} l={l:?} is outside the validity region (printed, not asserted)");
        }
    }
    for (name, o) in [("arm P", YOpts3::default()), ("arm A", YOpts3::arm_a()), ("PP0 uniform", YOpts3 { photino_def: PhDef::UniformRoot, ..YOpts3::default() }), ("PP0c squares", YOpts3 { photino_def: PhDef::Squares, ..YOpts3::default() })] {
        let r = val_r2(&o);
        g.check(&format!("GY-R2 aliasing tie on triple_list, {name}"), r <= 1e-10, format!("{r:.2e} (bar 1e-10)"));
    }
}

fn gy_sh(g: &mut Gates) {
    let (s1, s2) = (val_shift(&YOpts3::default()), val_cycle(&YOpts3::default()));
    g.check("GY-SH gate 1 (shift lemma, 20 points, arm P)", s1 <= 1e-12, format!("{s1:.2e} (bar 1e-12)"));
    g.check("GY-SH gate 2 (cycle-summed axes, 8 points, arm P)", s2 <= 1e-10, format!("{s2:.2e} (bar 1e-10)"));
    let (a1, a2) = (val_shift(&YOpts3::arm_a()), val_cycle(&YOpts3::arm_a()));
    println!("     arm A: gate 1 {a1:.2e}, gate 2 {a2:.2e} (reported)");
}

// ---------------------------------------------------------------- GY-O, GY-B

fn gy_o(g: &mut Gates, list: &[Sub]) {
    let (ga, gb) = val_origin(list, &YOpts3::default());
    let ok = (ga + 2.0).abs() <= 2e-3 && gb.iter().all(|v| (v + 2.0).abs() <= 2e-3) && gb.iter().all(|v| (ga - v).abs() <= 2e-3);
    g.check("GY-O (sphere at l = 0, 64 x 128, partner loop, units 1/(16 pi^2))", ok, format!("G_A {ga:+.5}, G_B,j ({:+.5}, {:+.5}, {:+.5}), G_delta,j ({:+.2e}, {:+.2e}, {:+.2e}) (bars: -2 and 0 to 2e-3)", gb[0], gb[1], gb[2], ga - gb[0], ga - gb[1], ga - gb[2]));
}

fn six_points() -> Vec<([f64; 3], [f64; 3])> {
    let mut v = Vec::new();
    for a in 0..3 {
        for s in [1.0, -1.0] {
            let mut c = [0.0; 3];
            c[a] = s * PI / 3.0;
            let mut e_in = [0.0; 3];
            e_in[a] = -s;
            v.push((c, e_in));
        }
    }
    v
}

/// `n` directions in the half space of `e_in`: `z_i = (i + 1/2)/n` along `e_in` (equal area), azimuth `i` times the golden angle.
fn fib_half(e_in: [f64; 3], n: usize) -> Vec<[f64; 3]> {
    let a = if e_in[0] != 0.0 { 0 } else if e_in[1] != 0.0 { 1 } else { 2 };
    let mut b1 = [0.0; 3];
    b1[(a + 1) % 3] = 1.0;
    let mut b2 = [0.0; 3];
    b2[(a + 2) % 3] = 1.0;
    let ga = PI * (3.0 - 5.0f64.sqrt());
    (0..n)
        .map(|i| {
            let z = (i as f64 + 0.5) / n as f64;
            let st = (1.0 - z * z).sqrt();
            let ph = ga * i as f64;
            [0, 1, 2].map(|c| z * e_in[c] + st * (ph.cos() * b1[c] + ph.sin() * b2[c]))
        })
        .collect()
}

/// GY-B: per point, per `rho`: the largest `|g^Y_j|` over the 64 directions in F (derivative step `min(rho/10, evaluator steps)`); returns (overall max, largest ratio, count in F per rho).
fn rays(list: &[Sub], o: &YOpts3, verbose: bool) -> (f64, f64) {
    let rhos = [1e-3, 1e-4, 1e-5];
    let mut gmax = 0.0f64;
    let mut rmax = 0.0f64;
    for (c, e_in) in six_points() {
        let dirs = fib_half(e_in, 64);
        let mut per = [0.0f64; 3];
        let mut inf = [0usize; 3];
        let mut prev: Vec<f64> = vec![0.0; dirs.len()];
        for (ir, &rho) in rhos.iter().enumerate() {
            let vals: Vec<f64> = run_chunks(dirs.len(), |i| {
                let d = dirs[i];
                let l = [c[0] + rho * d[0], c[1] + rho * d[1], c[2] + rho * d[2]];
                if s_band(list, l) <= 0.0 {
                    return -1.0;
                }
                let (hz, hp) = y_steps(list, l, 1.0);
                let h = (rho / 10.0).min(hz).min(hp);
                let g = g_y_h(list, l, o, h, h);
                g[0].abs().max(g[1].abs()).max(g[2].abs())
            });
            for (i, &v) in vals.iter().enumerate() {
                if v < 0.0 {
                    continue;
                }
                inf[ir] += 1;
                per[ir] = per[ir].max(v);
                if ir > 0 && prev[i] > 0.0 {
                    rmax = rmax.max(v / prev[i]);
                }
                prev[i] = v;
            }
            gmax = gmax.max(per[ir]);
        }
        if verbose {
            println!("  point ({:+.4},{:+.4},{:+.4}): max |g| at rho 1e-3, 1e-4, 1e-5 = {:.4}, {:.4}, {:.4} (directions in F: {}, {}, {})", c[0], c[1], c[2], per[0], per[1], per[2], inf[0], inf[1], inf[2]);
        }
    }
    (gmax, rmax)
}

fn gy_b(g: &mut Gates, list: &[Sub]) {
    let (gm, rm) = rays(list, &YOpts3::default(), true);
    g.check("GY-B (fold points: |g^Y_j| <= 1 on 64 Fibonacci directions, rho = 1e-3, 1e-4, 1e-5)", gm <= 1.0, format!("largest |g| {gm:.4}; largest ratio g(rho_k+1)/g(rho_k) {rm:.3}{}", if rm > 1.5 { " (above 1.5: reported)" } else { "" }));
    let mut lo = f64::MAX;
    for l in pts_f(list, 20274, 20261205) {
        lo = lo.min(scan_ratio(list, l));
    }
    g.check("scan ratio of REPORT 10 (20274 points of F)", lo >= 0.1, format!("minimum {lo:.4} (bar 0.1; REPORT 0.2147 at its sample)"));
}

// ---------------------------------------------------------------- GY-C

/// The 48 x 16 angular rule about `e_j` (REPORT_CY): weights sum to `4 pi`.
fn ball_angles(j: usize) -> Vec<([f64; 3], f64)> {
    let (x, w) = gauss_legendre(48);
    let nph = 16;
    let (a, b) = ((j + 1) % 3, (j + 2) % 3);
    let mut v = Vec::new();
    for i in 0..48 {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.5) / nph as f64;
            let mut n = [0.0; 3];
            n[j] = x[i];
            n[a] = st * ph.cos();
            n[b] = st * ph.sin();
            v.push((n, w[i] * 2.0 * PI / nph as f64));
        }
    }
    v
}

/// Radial nodes `(r, weight r^3 du)` on log-spaced Gauss panels (width at most 1/2 in `u = ln r`, six nodes) from `r0` to `r1`, with a panel edge at `edge` when it lies inside.
fn radial_nodes(r0: f64, r1: f64, edge: Option<f64>) -> Vec<(f64, f64)> {
    let (x, w) = gauss_legendre(6);
    let mut cuts = vec![r0.ln()];
    if let Some(e) = edge {
        if e > r0 && e < r1 {
            cuts.push(e.ln());
        }
    }
    cuts.push(r1.ln());
    let mut v = Vec::new();
    for s in 0..cuts.len() - 1 {
        let (u0, u1) = (cuts[s], cuts[s + 1]);
        let np = ((u1 - u0) / 0.5).ceil().max(1.0) as usize;
        for ip in 0..np {
            let a = u0 + (u1 - u0) * ip as f64 / np as f64;
            let b = u0 + (u1 - u0) * (ip + 1) as f64 / np as f64;
            for q in 0..6 {
                let u = 0.5 * (x[q] + 1.0) * (b - a) + a;
                let r = u.exp();
                v.push((r, w[q] * 0.5 * (b - a) * r * r * r));
            }
        }
    }
    v
}

/// GY-C at one `(R, mu)` and axis `j`: `(regulated ball integral, PV ball integral)` in raw units, in the route-R sign (`g = a + b`): the regulated integrand is
/// `-(A_Y - B_Y,j)(l)` at `mu` (`Z = e^{-3 mu}`, `Z_B = e^{-1.8 mu}`, `p = 0.8 mu e_j`), radial grid from `1e-4 mu` to `R` with an edge at `|p|`; the PV integrand is
/// `g^Y_j` with 4th-order stencils of step `r/100`, radial grid from `2e-4` to `R`. Angular rule 48 x 16 about `e_j`.
fn gyc_ball(list: &[Sub], o: &YOpts3, j: usize, rr: f64, mu: f64) -> (f64, f64) {
    let ang = ball_angles(j);
    let rad = radial_nodes(1e-4 * mu, rr, Some(0.8 * mu));
    let reg: Vec<f64> = run_chunks(rad.len(), |i| {
        let (r, wr) = rad[i];
        let mut s = 0.0;
        for (n, wa) in &ang {
            let l = [r * n[0], r * n[1], r * n[2]];
            s += wa * -(a_y_point(list, mu, l, o) - b_y_point(list, j, mu, l, o));
        }
        s * wr
    });
    let radp = radial_nodes(2e-4, rr, None);
    let pv: Vec<f64> = run_chunks(radp.len(), |i| {
        let (r, wr) = radp[i];
        let mut s = 0.0;
        for (n, wa) in &ang {
            let l = [r * n[0], r * n[1], r * n[2]];
            s += wa * g_y_h(list, l, o, r / 100.0, r / 100.0)[j];
        }
        s * wr
    });
    (reg.iter().sum::<f64>(), pv.iter().sum::<f64>())
}

/// The bar of GY-C: `0.4 mu (1 + ln(1/mu)) + 1.2e-3` raw.
fn gyc_bar(mu: f64) -> f64 {
    0.4 * mu * (1.0 + (1.0 / mu).ln()) + 1.2e-3
}

fn gyc_residual(list: &[Sub], o: &YOpts3, j: usize, rr: f64, mu: f64) -> f64 {
    let (reg, pv) = gyc_ball(list, o, j, rr, mu);
    reg - (pv + origin_integral_y(o))
}

fn gy_c(g: &mut Gates, list: &[Sub]) {
    let o = YOpts3::default();
    let mut ok = true;
    for j in [0usize, 1] {
        for (rr, mus) in [(0.05, [2e-3, 1e-3, 5e-4]), (0.03, [2e-3, 1e-3, 5e-4]), (0.02, [2e-3, 1e-3, 5e-4])] {
            for mu in mus {
                let d = gyc_residual(list, &o, j, rr, mu);
                let bar = gyc_bar(mu);
                ok &= d.abs() <= bar;
                println!("  GY-C j={j} R={rr} mu={mu:e}: regulated - (PV + I_0) = {d:+.3e} raw (bar {bar:.2e}) {}", if d.abs() <= bar { "ok" } else { "OVER" });
            }
        }
    }
    g.check("GY-C (ball test, R = 0.05, 0.03, 0.02; mu = 2e-3, 1e-3, 5e-4; axes 0 and 1)", ok, "see the residuals above".to_string());
}

// ---------------------------------------------------------------- the free gate, n1pieces

fn gy_free(g: &mut Gates) {
    let o = YOpts3 { e: 0.0, ..YOpts3::default() };
    let a = big_a_zone_y(&frame_list(), 0.2, Closing::Inside, &o, 1e-4);
    let mut ok = a == (0.0, 0.0);
    for j in 0..3 {
        ok &= big_b_zone_y(&frame_list(), j, 0.2, Closing::Inside, &o, 1e-4) == (0.0, 0.0);
    }
    let pts = vec![([0.3, 0.2, 0.1], 1.0)];
    ok &= big_a_piece_y(&beat_list(), 0.1, &o, &pts).re == 0.0 && big_b_piece_y(&beat_list(), 0, 0.1, &o, &pts).re == 0.0;
    g.check("Free (e = 0 gives Sigma^Y = 0, delta_Y = 0 exactly)", ok, String::new());
}

fn stored_value(name: &str) -> Option<f64> {
    let root = std::env::var("L3D_REPO").unwrap_or_else(|_| ".".to_string());
    let s = std::fs::read_to_string(format!("{root}/conformance/unify/lorentz2_runs/{name}.txt")).ok()?;
    let i = s.find("value=")? + 6;
    s[i..].split_whitespace().next()?.parse::<f64>().ok()
}

/// GY-N1's stored pieces (to 1e-7) and G3Y(i)'s integrated closings (to 1e-7) at `mu = 0.2` on `frame_list()` (`tol = 1e-5`, as the stored runs).
fn n1pieces(g: &mut Gates) {
    let list = frame_list();
    let o = YOpts3::default();
    let a_in = big_a_zone_y(&list, 0.2, Closing::Inside, &o, 1e-5);
    let a_out = big_a_zone_y(&list, 0.2, Closing::Outside, &o, 1e-5);
    match stored_value("Y_A_split_mu0.2") {
        Some(s) => g.check("GY-N1 stored piece Y_A_split_mu0.2", (a_in.0 - s).abs() <= 1e-7, format!("new {:.12e} stored {s:.12e} diff {:.2e} (bar 1e-7)", a_in.0, (a_in.0 - s).abs())),
        None => println!("GY-N1 stored piece Y_A_split_mu0.2 not found (set L3D_REPO to the repository root)"),
    }
    g.check("G3Y(i) integrated, A_Y(0.2) inside vs outside", (a_in.0 - a_out.0).abs() <= 1e-7, format!("{:.2e} (bar 1e-7)", (a_in.0 - a_out.0).abs()));
    for j in 0..3 {
        let b_in = big_b_zone_y(&list, j, 0.2, Closing::Inside, &o, 1e-5);
        if j == 0 {
            let b_out = big_b_zone_y(&list, j, 0.2, Closing::Outside, &o, 1e-5);
            g.check("G3Y(i) integrated, B_Y,0(0.2) inside vs outside", (b_in.0 - b_out.0).abs() <= 1e-7, format!("{:.2e} (bar 1e-7)", (b_in.0 - b_out.0).abs()));
        }
        match stored_value(&format!("Y_B{j}_split_mu0.2")) {
            Some(s) => g.check(&format!("GY-N1 stored piece Y_B{j}_split_mu0.2"), (b_in.0 - s).abs() <= 1e-7, format!("new {:.12e} stored {s:.12e} diff {:.2e} (bar 1e-7)", b_in.0, (b_in.0 - s).abs())),
            None => println!("GY-N1 stored piece Y_B{j}_split_mu0.2 not found"),
        }
    }
    println!("GY-N1 not done here: the four-mu pieces through LORENTZ2's fit (delta_f^Y = 0.0885434, 0.0775832, kappa = -6.5584 to 1e-6) need the pieces at mu = 0.025, 0.05, 0.1, 0.2 and `analyse_lorentz2`'s fit: see LORENTZ3D_CODE_NOTES.md");
}

// ---------------------------------------------------------------- GY-G, the passes

fn gy_g(g: &mut Gates, list_word: &str) {
    for (lev, want) in GAUGE_REF {
        let ctx = Ctx { list: beat_list(), po: PlantOpts::default(), yo: YOpts3::default(), partners: Partners::Off };
        let x = run(&ctx, lev);
        let d = (0..3).map(|j| (x[j] - want[j]).abs()).fold(0.0, f64::max);
        g.check(&format!("GY-G level {lev} ({list_word}, Yukawa term off)"), d <= 5e-11, format!("X = ({:.10}, {:.10}, {:.10}); stored ({:.10}, {:.10}, {:.10}); max difference {d:.2e} (to the ten digits stored)", x[0], x[1], x[2], want[0], want[1], want[2]));
    }
}

/// The partner pass of `run`: the integrand `g^Y`, the quadrupole check and the dropped core, as `run`'s gauge pass.
fn run_y(ctx: &Ctx, lev: usize) -> [f64; 3] {
    let t0 = std::time::Instant::now();
    let lv = level(lev);
    let pts = gen_points(ctx, &lv);
    let f = |l: [f64; 3]| -> [f64; 8] {
        let g = g_y(&ctx.list, l, &ctx.yo);
        let r2 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
        let r5 = r2 * r2 * r2.sqrt();
        let q = |j: usize| 0.25 * (r2 - 3.0 * l[j] * l[j]) / r5;
        [g[0], g[1], g[2], 1.0, q(0), q(1), q(2), 0.0]
    };
    let (tot, inn) = par_sum(&pts, &f);
    let cy = origin_constant_y(&ctx.yo);
    let mut x = [0.0; 3];
    println!("partners, level {lev} ({:?} / {:?}): {} points, {:.0} s", ctx.yo.photino_def, ctx.yo.photino_sign, pts.len(), t0.elapsed().as_secs_f64());
    for j in 0..3 {
        x[j] = -(tot[j] / (2.0 * PI).powi(3) + cy);
        println!("  j={j}: PV integral {:+.10}   X^Y_j = {:+.10}   (in units 1/(16 pi^2): X^Y_j {:+.8})", tot[j], x[j], x[j] * 16.0 * PI * PI);
    }
    println!("  volume of F {:.8}   quadrupole integral over F (expect 0 to rounding) {:+.3e} {:+.3e} {:+.3e}", tot[3], tot[4], tot[5], tot[6]);
    println!("  dropped core estimate (shell [{:.1e}, 8e-6] / 6.39): {:+.2e} {:+.2e} {:+.2e} in the PV integral", RMIN, inn[0] / 6.39, inn[1] / 6.39, inn[2] / 6.39);
    println!("  alike: max_j X^Y_j - min_j X^Y_j = {:.3e} (RG3 bar 1e-7)", x.iter().cloned().fold(f64::MIN, f64::max) - x.iter().cloned().fold(f64::MAX, f64::min));
    x
}

fn print_total(xf: [f64; 3], xy: [f64; 3]) {
    let mut xt = [0.0; 3];
    for j in 0..3 {
        xt[j] = xf[j] + xy[j];
        println!("  j={j}: X_tot = X_F + X^Y = {:+.10}   kappa = -4 pi^2 X_tot = {:+.6}   X^Y/X_F = {:+.6}", xt[j], -4.0 * PI * PI * xt[j], xy[j] / xf[j]);
    }
}

/// SY6: the integral of `Sigma^Y(1, 0; l)` over F: `(1/2) tr` and the three `(1/2) tr(sigma_a .)` components, each over `(2 pi)^3`.
fn t2int(ctx: &Ctx, lev: usize) {
    let pts = gen_points(ctx, &level(lev));
    let f = |l: [f64; 3]| -> [f64; 8] {
        let m = sigma_y_total_l(&ctx.list, 1.0, [0.0; 3], l, &ctx.yo);
        let mut o = [0.0; 8];
        for i in 0..4 {
            let c = comp(m, i);
            o[2 * i] = c.re;
            o[2 * i + 1] = c.im;
        }
        o
    };
    let (tot, _) = par_sum(&pts, &f);
    let n = 1.0 / (2.0 * PI).powi(3);
    let mag = |a: f64, b: f64| (a * a + b * b).sqrt() * n;
    println!("SY6, level {lev}: |Int_F (1/2) tr Sigma^Y(1,0)| = {:.3e}; sigma parts |Int| = {:.3e} {:.3e} {:.3e} (per e^2; bar 1e-11 for the total)", mag(tot[0], tot[1]), mag(tot[2], tot[3]), mag(tot[4], tot[5]), mag(tot[6], tot[7]));
}

// ---------------------------------------------------------------- plants

fn plant_opts(name: &str) -> Option<YOpts3> {
    let d = YOpts3::default();
    Some(match name {
        "PP0" => YOpts3 { photino_def: PhDef::UniformRoot, ..d },
        "PP0b" => YOpts3 { photino_sign: Label::Reflected, ..d },
        "PP0bU" => YOpts3 { photino_sign: Label::Reflected, photino_def: PhDef::UniformRoot, ..d },
        "PP0c" => YOpts3 { photino_def: PhDef::Squares, ..d },
        "PP0d" => YOpts3 { weight: Weight::ZTau, ..d },
        "PP1" => YOpts3 { photino_electron: true, ..d },
        "PP2" => YOpts3 { coupling2: 1.0, ..d },
        "PP3" => YOpts3 { sel_sign: -1.0, ..d },
        "PP4" => YOpts3 { swap_pole: true, ..d },
        "PP5" => YOpts3 { eps: false, ..d },
        "PP6" => YOpts3 { contact: 0.0, ..d },
        "PP7" => YOpts3 { z_one: true, ..d },
        "PP8" => YOpts3 { photino_clock: PhClock::Beat, ..d },
        "PP9" => YOpts3 { sel_clock: SelClock::Beat, ..d },
        "PP10" => YOpts3 { sites: Sites::BeatOnly { block: 0 }, ..d },
        "PP11" => d,
        "PP12" => d,
        "PP13" => YOpts3 { c_y: CyPlant::GaugeSign, ..d },
        "PP13b" => YOpts3 { c_y: CyPlant::Zero, ..d },
        "PP13c" | "PP13c2" => YOpts3 { c_y: CyPlant::Doubled, ..d },
        "PP13c1" => YOpts3 { c_y: CyPlant::Halved, ..d },
        _ => return None,
    })
}

fn plant(name: &str, lev: Option<usize>, ctx_base: &Ctx) {
    let o = match plant_opts(name) {
        Some(o) => o,
        None => {
            eprintln!("plants: PP0 PP0b PP0bU PP0c PP0d PP1 PP2 PP3 PP4 PP5 PP6 PP7 PP8 PP9 PP10 PP11 PP12 PP13 PP13b PP13c (doubled) PP13c1 (halved)");
            return;
        }
    };
    let list = beat_list();
    let mut g = Gates { n: 0, fails: 0 };
    let sh = |o: &YOpts3, g: &mut Gates, nm: &str| {
        let v = val_shift(o);
        g.plant(&format!("{nm}: gate 1 (shift lemma)"), v > 1e-6, format!("{v:.2e} (must exceed 1e-6)"));
    };
    let cy = |o: &YOpts3, g: &mut Gates, nm: &str| {
        let v = val_cycle(o);
        g.plant(&format!("{nm}: gate 2 (cycle-summed axes)"), v > 1e-6, format!("{v:.2e} (must exceed 1e-6)"));
    };
    let r2 = |o: &YOpts3, g: &mut Gates, nm: &str| {
        let v = val_r2(o);
        g.plant(&format!("{nm}: GY-R2"), v > 1e-6, format!("{v:.2e} absolute (bar 1e-10; stake: 1e-3 relative)"));
    };
    match name {
        "PP0" => {
            sh(&o, &mut g, name);
            cy(&o, &mut g, name);
        }
        "PP0b" => {
            sh(&o, &mut g, "PP0b (Pb, pair factorisation of W_P(-l))");
            sh(&plant_opts("PP0bU").unwrap(), &mut g, "PP0b (Ub, uniform root of W_P(-l))");
        }
        "PP0bU" => sh(&o, &mut g, name),
        "PP0c" => {
            let (a, b) = (val_shift(&o), val_cycle(&o));
            g.check("PP0c passes gate 1 (covariant)", a <= 1e-12, format!("{a:.2e}"));
            g.check("PP0c passes gate 2", b <= 1e-10, format!("{b:.2e}"));
            let s2 = val_s2(&o);
            g.plant("PP0c: GY-S2 band clause", s2[3] > 1e-5, format!("band phase differs from w_B by up to {:.2e} (stake: 4.9e-3)", s2[3]));
        }
        "PP0d" | "PP6" | "PP5" | "PP7" | "PP9" => {
            r2(&o, &mut g, name);
            if name == "PP6" {
                let v = val_t2(&o);
                g.plant("PP6: GY-T2 (fails by nb Z_ph/(2 sin Omega~))", v > 1e-6, format!("{v:.2e}"));
            }
            if name == "PP5" || name == "PP9" {
                let (ga, gb) = val_origin(&list, &o);
                g.plant(&format!("{name}: GY-O"), (ga + 2.0).abs() > 2e-3 || gb.iter().any(|v| (ga - v).abs() > 2e-3), format!("G_A {ga:+.5}, G_B,j ({:+.5}, {:+.5}, {:+.5})", gb[0], gb[1], gb[2]));
            }
            if name == "PP7" {
                println!("PP7: its shift of X^Y on the evaluator is reported, not required: run `plant PP7 <level>`");
            }
        }
        "PP1" => {
            let s2 = val_s2(&o);
            g.plant("PP1: GY-S2 (eigenphase differs from w_B)", s2[3] > 1e-6, format!("{:.2e}", s2[3]));
        }
        "PP2" | "PP3" => {
            let (ga, gb) = val_origin(&list, &o);
            let want = if name == "PP2" { -1.0 } else { 2.0 };
            g.plant(&format!("{name}: GY-O"), (ga + 2.0).abs() > 2e-3, format!("G_A {ga:+.5} (stake: {want:+.1}), G_B,j ({:+.5}, {:+.5}, {:+.5})", gb[0], gb[1], gb[2]));
            if name == "PP3" {
                let v = val_t2(&o);
                g.check("PP3: GY-T2 still holds", v <= 1e-13, format!("{v:.2e}"));
            }
        }
        "PP4" => {
            let v = val_closing(&o);
            g.plant("PP4: G3Y(i) pointwise", v > 1e-6, format!("{v:.2e} (bar 1e-12)"));
        }
        "PP8" => {
            let s2 = val_s2(&o);
            g.plant("PP8: GY-S2 (clock clause)", s2[4] > 1e-6, format!("{:.2e}", s2[4]));
            r2(&o, &mut g, name);
        }
        "PP10" => {
            sh(&o, &mut g, name);
            cy(&o, &mut g, name);
        }
        "PP11" => println!("PP11: broken axes (control_list with its own photon W and partners, F_c = {{s_control(l/2) > 0}}): result-dependent, reported. Run `run <level> control`."),
        "PP12" => println!("PP12: the lane (alpha of one sub-step changed by 1e-6 in the lane's partner integrand only): fails CG1Y on the GPU lane, not in this evaluator."),
        "PP13" | "PP13b" | "PP13c" | "PP13c1" | "PP13c2" => {
            let i0 = origin_integral_y(&YOpts3::default());
            let miss = (origin_integral_y(&o) - i0).abs();
            println!("{name}: C_Y = {:+.7}, I_0 = {:+.6} raw (derived {:+.6}); the constant misses by {miss:.4} raw, against GY-C's bars 7.0e-3 / 4.4e-3 / 2.9e-3", origin_constant_y(&o), origin_integral_y(&o), i0);
            // the ball test against this I_0 at the two ends of the stake's grid
            let ps = YOpts3::default();
            for (rr, mu) in [(0.05, 2e-3), (0.02, 5e-4)] {
                let (reg, pv) = gyc_ball(&list, &ps, 0, rr, mu);
                let d = reg - (pv + origin_integral_y(&o));
                g.plant(&format!("{name}: GY-C at R={rr}, mu={mu:e}"), d.abs() > gyc_bar(mu), format!("residual {d:+.4e} raw against bar {:.2e}", gyc_bar(mu)));
            }
        }
        _ => {}
    }
    if let Some(l) = lev {
        if matches!(name, "PP0" | "PP7" | "PP11" | "PP13" | "PP13b" | "PP13c" | "PP13c1" | "PP13c2") {
            let list = if name == "PP11" { control_list() } else { beat_list() };
            let ctx = Ctx { list, po: PlantOpts::default(), yo: o, partners: ctx_base.partners };
            let xy = run_y(&ctx, l);
            let ctx_p = Ctx { list: ctx.list.clone(), po: ctx.po, yo: YOpts3::default(), partners: ctx.partners };
            if name == "PP0" || name == "PP7" {
                let xp = run_y(&ctx_p, l);
                println!("{name} against arm P: X^Y differs by ({:+.3e}, {:+.3e}, {:+.3e})", xy[0] - xp[0], xy[1] - xp[1], xy[2] - xp[2]);
            }
        }
    }
    println!("{} plant lines, {} not as required", g.n, g.fails);
}

// ---------------------------------------------------------------- the gates

fn gates_all(skip_gg: bool) -> usize {
    let list = beat_list();
    let mut g = Gates { n: 0, fails: 0 };
    gy_n1_pointwise(&mut g);
    gy_s(&mut g);
    gy_t2(&mut g);
    gy_sh(&mut g);
    gy_g3y(&mut g);
    gy_r2(&mut g);
    gy_free(&mut g);
    // the plants of the pointwise gates
    for (nm, o) in [("PP0", plant_opts("PP0").unwrap()), ("PP10", plant_opts("PP10").unwrap())] {
        let (a, b) = (val_shift(&o), val_cycle(&o));
        g.plant(&format!("{nm}: gate 1"), a > 1e-6, format!("{a:.2e}"));
        g.plant(&format!("{nm}: gate 2"), b > 1e-6, format!("{b:.2e}"));
    }
    for nm in ["PP0b", "PP0bU"] {
        let a = val_shift(&plant_opts(nm).unwrap());
        g.plant(&format!("{nm}: gate 1"), a > 1e-6, format!("{a:.2e}"));
    }
    {
        let o = plant_opts("PP0c").unwrap();
        let (a, b, s2) = (val_shift(&o), val_cycle(&o), val_s2(&o));
        g.check("PP0c passes gates 1 and 2", a <= 1e-12 && b <= 1e-10, format!("{a:.2e}, {b:.2e}"));
        g.plant("PP0c: GY-S2 band clause", s2[3] > 1e-5, format!("{:.2e}", s2[3]));
    }
    for nm in ["PP0d", "PP5", "PP6", "PP7", "PP8", "PP9"] {
        let v = val_r2(&plant_opts(nm).unwrap());
        g.plant(&format!("{nm}: GY-R2"), v > 1e-6, format!("{v:.2e}"));
    }
    {
        let s2 = val_s2(&plant_opts("PP1").unwrap());
        g.plant("PP1: GY-S2", s2[3] > 1e-6, format!("{:.2e}", s2[3]));
        let s8 = val_s2(&plant_opts("PP8").unwrap());
        g.plant("PP8: GY-S2", s8[4] > 1e-6, format!("{:.2e}", s8[4]));
        let t6 = val_t2(&plant_opts("PP6").unwrap());
        g.plant("PP6: GY-T2", t6 > 1e-6, format!("{t6:.2e}"));
        let t3 = val_t2(&plant_opts("PP3").unwrap());
        g.check("PP3: GY-T2 still holds", t3 <= 1e-13, format!("{t3:.2e}"));
        let c4 = val_closing(&plant_opts("PP4").unwrap());
        g.plant("PP4: G3Y(i)", c4 > 1e-6, format!("{c4:.2e}"));
    }
    gy_o(&mut g, &list);
    for nm in ["PP2", "PP3", "PP5"] {
        let (ga, gb) = val_origin(&list, &plant_opts(nm).unwrap());
        g.plant(&format!("{nm}: GY-O"), (ga + 2.0).abs() > 2e-3 || gb.iter().any(|v| (ga - v).abs() > 2e-3), format!("G_A {ga:+.5}, G_B,j ({:+.5}, {:+.5}, {:+.5})", gb[0], gb[1], gb[2]));
    }
    for (c, _) in six_points() {
        let (ga, gb) = sphere_y(&list, c, 1e-7, &YOpts3::default());
        println!("     record: sphere at ({:+.4},{:+.4},{:+.4}): G_A {ga:+.5}, G_B,j ({:+.5}, {:+.5}, {:+.5})", c[0], c[1], c[2], gb[0], gb[1], gb[2]);
    }
    gy_b(&mut g, &list);
    gy_c(&mut g, &list);
    n1pieces(&mut g);
    for (nm, i) in [("PP13", 0), ("PP13b", 1)] {
        let _ = i;
        let o = plant_opts(nm).unwrap();
        let d = gyc_residual(&list, &YOpts3::default(), 0, 0.05, 2e-3) + origin_integral_y(&YOpts3::default()) - origin_integral_y(&o);
        g.plant(&format!("{nm}: GY-C at R=0.05, mu=2e-3"), d.abs() > gyc_bar(2e-3), format!("{d:+.4e} raw against bar {:.2e}", gyc_bar(2e-3)));
    }
    if !skip_gg {
        gy_g(&mut g, "beat_list");
    }
    println!("GATES: {} lines, {} not as required", g.n, g.fails);
    g.fails
}

// ---------------------------------------------------------------- argv helpers

fn flag(a: &[String], name: &str) -> Option<String> {
    a.iter().position(|w| w == name).and_then(|i| a.get(i + 1)).cloned()
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    // optional trailing words: `rev` (the reversed beat, its own band), `mirror` (scalar links on the right edge of each block), `control` (control_list, its own band: PP11)
    let rev = a.iter().skip(2).any(|w| w == "rev");
    let mirror = a.iter().skip(2).any(|w| w == "mirror");
    let control = a.iter().skip(2).any(|w| w == "control");
    let partners = match flag(&a, "--partners").as_deref() {
        Some("only") => Partners::Only,
        Some("sum") => Partners::Sum,
        Some("off") => Partners::Off,
        _ => Partners::Off,
    };
    let arm_a = a.iter().skip(2).any(|w| w == "A");
    let yo = if arm_a { YOpts3::arm_a() } else { YOpts3::default() };
    let list = if rev {
        beat_rev_list()
    } else if control {
        control_list()
    } else {
        beat_list()
    };
    let ctx = Ctx { list, po: PlantOpts { mirror_links: mirror, ..PlantOpts::default() }, yo, partners };
    if rev || mirror || control {
        println!("list: {}  links: {}", if rev { "beat_rev_list" } else if control { "control_list" } else { "beat_list" }, if mirror { "mirrored" } else { "after each frame" });
    }
    match a.get(1).map(|s| s.as_str()).unwrap_or("") {
        "rg1" => {
            let mut g = Lcg(0x4a11);
            for i in 0..100 {
                let l = [g.s(0.55), g.s(0.55), g.s(0.55)];
                match partners {
                    Partners::Off => {
                        let v = g_all(&ctx, l);
                        println!("{i:3} {:+.17e} {:+.17e} {:+.17e}   g = {:+.17e} {:+.17e} {:+.17e}", l[0], l[1], l[2], v[0], v[1], v[2]);
                    }
                    _ => {
                        let v = g_all(&ctx, l);
                        let y = g_y(&ctx.list, l, &ctx.yo);
                        // referee: the closed form against the time-domain sum at a fixed (Z, p)
                        let (z, p) = (0.5, [0.1, -0.2, 0.3]);
                        let nb = 3.0;
                        let cf = sigma_y_total_l(&ctx.list, z, p, l, &ctx.yo);
                        let rf = sigma_y_ref(&ctx.list, C::new(z.powf(1.0 / nb), 0.0), p, l, 200, &ctx.yo);
                        println!("{i:3} {:+.17e} {:+.17e} {:+.17e}   g = {:+.17e} {:+.17e} {:+.17e}   g_Y = {:+.17e} {:+.17e} {:+.17e}   referee |closed - time domain| = {:.2e}",
                            l[0], l[1], l[2], v[0], v[1], v[2], y[0], y[1], y[2], mxa(cf.sub(rf)));
                    }
                }
            }
            if partners == Partners::Off {
                selfcheck(&ctx);
            }
        }
        "pt" => {
            let mut s = String::new();
            std::io::stdin().read_to_string(&mut s).unwrap();
            let v: Vec<f64> = s.split_whitespace().map(|x| x.parse().unwrap()).collect();
            for c in v.chunks(7) {
                let (z, p, l) = (c[3], [c[4], c[5], c[6]], [c[0], c[1], c[2]]);
                let m = match partners {
                    Partners::Off => sig(&ctx, z, p, l),
                    Partners::Only => sigy(&ctx, z, p, l),
                    Partners::Sum => sig(&ctx, z, p, l).add(sigy(&ctx, z, p, l)),
                };
                let o: Vec<String> = (0..4).flat_map(|i| [format!("{:.17e}", comp(m, i).re), format!("{:.17e}", comp(m, i).im)]).collect();
                println!("{}", o.join(" "));
            }
        }
        "test" => {
            test(&ctx);
            // the partner shell-quadrupole check is printed by `run` (the `quadrupole integral over F` line of the partner pass)
        }
        "run" => {
            let lev: usize = a.get(2).and_then(|s| s.parse().ok()).unwrap_or(1);
            let run_g = flag(&a, "--partners").map(|s| s != "only").unwrap_or(true);
            let run_p = flag(&a, "--partners").map(|s| s != "off").unwrap_or(true);
            let mut xf = [0.0; 3];
            if run_g {
                selfcheck(&ctx);
                xf = run(&ctx, lev);
            }
            if run_p {
                let xy = run_y(&ctx, lev);
                if run_g {
                    print_total(xf, xy);
                }
            }
        }
        "gy_g" => {
            let mut g = Gates { n: 0, fails: 0 };
            gy_g(&mut g, "beat_list");
            println!("GY-G: {} lines, {} not as required", g.n, g.fails);
        }
        "gates" => {
            let fails = gates_all(a.iter().any(|w| w == "nogg"));
            if fails > 0 {
                std::process::exit(1);
            }
        }
        "plant" => {
            let name = a.get(2).cloned().unwrap_or_default();
            let lev: Option<usize> = a.get(3).and_then(|s| s.parse().ok());
            plant(&name, lev, &ctx);
        }
        "sphere" => {
            let o = YOpts3::default();
            gy_o(&mut Gates { n: 0, fails: 0 }, &ctx.list);
            for (c, _) in six_points() {
                let (ga, gb) = sphere_y(&ctx.list, c, 1e-7, &o);
                println!("sphere at ({:+.6},{:+.6},{:+.6}): G_A {ga:+.5}  G_B,j ({:+.5}, {:+.5}, {:+.5})  G_delta,j ({:+.2e}, {:+.2e}, {:+.2e})", c[0], c[1], c[2], gb[0], gb[1], gb[2], ga - gb[0], ga - gb[1], ga - gb[2]);
            }
        }
        "rays" => {
            let (gm, rm) = rays(&ctx.list, &ctx.yo, true);
            println!("GY-B: largest |g| {gm:.5}, largest ratio {rm:.4} -> {}", if gm <= 1.0 { "PASS" } else { "FAIL (outcome Q1)" });
        }
        "const" => {
            let mut g = Gates { n: 0, fails: 0 };
            gy_c(&mut g, &ctx.list);
            println!("GY-C: {} not as required", g.fails);
        }
        "t2int" => {
            let lev: usize = a.get(2).and_then(|s| s.parse().ok()).unwrap_or(2);
            t2int(&ctx, lev);
        }
        "n1pieces" => {
            let mut g = Gates { n: 0, fails: 0 };
            n1pieces(&mut g);
            println!("n1pieces: {} not as required", g.fails);
        }
        "ladder" => {
            let mu: f64 = a[2].parse().unwrap();
            let lev: usize = a[3].parse().unwrap();
            let mut dg = [0.0; 3];
            if partners != Partners::Only {
                dg = ladder(&ctx, mu, lev);
            }
            if partners != Partners::Off {
                let dy = ladder_y(&ctx, mu, lev);
                if partners == Partners::Sum {
                    println!("ladder total mu={mu} level {lev}: delta_tot = ({:.8}, {:.8}, {:.8})", dg[0] + dy[0], dg[1] + dy[1], dg[2] + dy[2]);
                }
            }
        }
        _ => eprintln!("modes: gates [nogg] | gy_g | run <1|2|3|4> [P|A] [--partners off|only|sum] | plant <name> [level] | rg1 | pt | test | ladder <mu> <level> | sphere | rays | const | t2int [level] | n1pieces   (add --partners ... to rg1 / pt / ladder; words rev mirror control)"),
    }
}

/// `sigma^Y` at the context's options (the integrand of the partner modes).
fn sigy(ctx: &Ctx, z: f64, p: [f64; 3], l: [f64; 3]) -> M2 {
    sigma_y_total_l(&ctx.list, z, p, l, &ctx.yo)
}

/// The ladder for the partner loop: `delta^Y_j(mu) = A_Y - B_Y,j` over F on the same point set, from `a_y_point` and `b_y_point`.
fn ladder_y(ctx: &Ctx, mu: f64, lev: usize) -> [f64; 3] {
    let t0 = std::time::Instant::now();
    let pts = gen_points(ctx, &level(lev));
    let f = |l: [f64; 3]| -> [f64; 8] {
        let mut o = [0.0; 8];
        o[3] = a_y_point(&ctx.list, mu, l, &ctx.yo);
        for j in 0..3 {
            o[j] = b_y_point(&ctx.list, j, mu, l, &ctx.yo);
        }
        o
    };
    let (tot, _) = par_sum(&pts, &f);
    let n = 1.0 / (2.0 * PI).powi(3);
    println!("ladder (partners) mu={mu} level {lev}: {} points, {:.0} s  A_Y={:.10}  B_Y=({:.10}, {:.10}, {:.10})  delta_Y=({:.8}, {:.8}, {:.8})",
        pts.len(), t0.elapsed().as_secs_f64(), tot[3] * n, tot[0] * n, tot[1] * n, tot[2] * n, (tot[3] - tot[0]) * n, (tot[3] - tot[1]) * n, (tot[3] - tot[2]) * n);
    [(tot[3] - tot[0]) * n, (tot[3] - tot[1]) * n, (tot[3] - tot[2]) * n]
}
