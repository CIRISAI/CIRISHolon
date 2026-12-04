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
//!
//! The evaluator itself (the integrand, the region, the point set, `run`, `test`, `ladder`) now lives in `holon_unify::route_r` (BANDPRICE-DIAL-1 moved it
//! there so that driven models run through the same quadrature; the arithmetic of every function was kept). This file keeps the entry point, the dead
//! partition-of-unity patch rule and its helpers.

use holon_unify::lorentz::{gauss_legendre, C};
use holon_unify::lorentz3::*;
use holon_unify::route_r::*;
use std::f64::consts::PI;
use std::io::Read;

const RHO1: f64 = 0.08;
const RHO_C: f64 = 0.25;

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

fn main() {
    let a: Vec<String> = std::env::args().collect();
    // optional trailing words: `rev` (the reversed beat, its own band) and `mirror` (scalar links on the right edge of each block)
    let rev = a.iter().skip(2).any(|w| w == "rev");
    let mirror = a.iter().skip(2).any(|w| w == "mirror");
    let ctx = Ctx::plain(if rev { beat_rev_list() } else { beat_list() }, PlantOpts { mirror_links: mirror, ..PlantOpts::default() });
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
