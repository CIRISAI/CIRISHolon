//! DRIFT-2 amendment 2's mode arms (SPEC_S1X section 2, functions 20 to 22; `DRIFT2_AMEND2.md` at `6a4270f5`, sections 4 and 8),
//! written over the referee's mode switch (review M1: they are compositions of twinned functions, so they have a platform mode too).
//! There is no instrument: this file and the kernel's fragment are written together from the contract's table, and the order below
//! is the order both follow.
//! - fn 20 `shift`: `w_e = omega_of(beat_driven(k, a, eps))`, `w_0 = omega_of(beat_driven(k, a, 0))`; `O0 = w_e / w_0 - 1`, `O1 = w_e`,
//!   `O2 = w_0`.
//! - fn 21 `phase`: `q = beat_driven(k, a, eps)` once; `psi_0 = eig_plus(q)` (fn 9's `u_+`), `B = mat_of_q(q)`; for `t = 1 ..= beats`:
//!   `psi_t = m2apply(B, psi_(t-1))`, `z_t = vdot(psi_(t-1), psi_t)`, `s <- s + (-atan2(Im z_t, Re z_t))` from `s = 0`; `O0 = s`,
//!   `O1 = s / beats`, `O2 = sqrt((|psi_0|^2) + (|psi_1|^2))` of the last state (each `|.|^2` as `cnorm2`).
//! - fn 22 `train`: `psi = eig_plus(beat_driven(k, a, lam_start))`; for each `l` of the LAMS range `psi = m2apply(mat_of_q(beat_driven(k,
//!   a, l)), psi)`; `o = vdot(perp(eig_plus(beat_driven(k, a, lam_end))), psi)`; `O0, O1 = o`, `O2 = cnorm2(o)`, `O3` the norm as fn 21's.
use super::drift::{cnorm2, eig_plus, m2apply, mat_of_q, perp, vdot, V2};
use super::record::{Dec, Funcs, Out, NO};
use super::trig::{planted, Mode};

fn norm(p: V2) -> f64 {
    (cnorm2(p[0]) + cnorm2(p[1])).sqrt()
}

pub fn outputs<F: Funcs>(fx: &F, mode: Mode, f: u32, d: &Dec, lams: &[f64]) -> Option<Out> {
    let mut o = [0.0f64; NO];
    let (k, a) = (d.k, d.a);
    match f {
        20 => {
            let we = fx.omega_of(fx.beat_driven(k, a, d.s5));
            let w0 = fx.omega_of(fx.beat_driven(k, a, 0.0));
            // plant 75 (the referee's twin of the kernel's): shift returning eps
            o[0] = if planted("P75") { d.s5 } else { we / w0 - 1.0 };
            o[1] = we;
            o[2] = w0;
        }
        21 => {
            let q = fx.beat_driven(k, a, d.s5);
            let b = mat_of_q(q);
            let mut psi = eig_plus(q);
            let beats = d.i6 as usize;
            let mut s = 0.0f64;
            for _ in 0..beats {
                let nx = m2apply(&b, psi);
                let z = vdot(psi, nx);
                s += -mode.atan2(z.1, z.0);
                psi = nx;
            }
            o[0] = s;
            o[1] = s / d.i6;
            o[2] = norm(psi);
        }
        22 => {
            let lr = &lams[d.off..d.off + d.cnt];
            let mut psi = eig_plus(fx.beat_driven(k, a, d.i6));
            for &l in lr {
                psi = m2apply(&mat_of_q(fx.beat_driven(k, a, l)), psi);
            }
            let um = perp(eig_plus(fx.beat_driven(k, a, d.i7)));
            let z = vdot(um, psi);
            o[0] = z.0;
            o[1] = z.1;
            o[2] = cnorm2(z);
            o[3] = norm(psi);
        }
        _ => return None,
    }
    Some(o)
}
