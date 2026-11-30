//! STABFID-6B minimiser (`conformance/rank/STABFID6B_PREREG.md` section 4.3), the family
//! generators of 4.2, the rational rounding and the planted-hole constructor of G7.
//!
//! STUB: the signatures the failing tests of `tests/stabfid6b.rs` are written against.
#![allow(unused_variables)]

use crate::stabalign::Zi;
use crate::stabfid::StabTable;

/// `[re_0..re_{d-1}, im_0..im_{d-1}]`, unit norm.
pub fn haar_state(seed: u64, dim: usize) -> Vec<f64> {
    todo!()
}
/// `round(phi * S)`, `S = 2^bits / max|phi_x|`, so every `|v_x| <= 2^bits`.
pub fn round_zi(phi: &[f64], bits: u32) -> Vec<Zi> {
    todo!()
}
/// Float of a `Z[i]` vector, normalised, in the layout of [`haar_state`].
pub fn zi_to_f64(v: &[Zi]) -> Vec<f64> {
    todo!()
}

pub struct Obj {
    pub dim: usize,
    pub m: usize,
}
impl Obj {
    pub fn new(t: &StabTable) -> Obj {
        todo!()
    }
    /// `p_s` for every state; `phi` need not be normalised.
    pub fn overlaps(&self, phi: &[f64], out: &mut [f64]) {
        todo!()
    }
    pub fn max_p(&self, phi: &[f64]) -> f64 {
        todo!()
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Exit {
    Converged,
    Stalled,
    StepLimit,
    Failed,
}

#[derive(Clone, Debug)]
pub struct Cfg {
    pub betas: Vec<f64>,
    pub smooth_iters: usize,
    pub mu0: f64,
    pub mu_min: f64,
    pub eps0: f64,
    pub eps_max: f64,
    pub cap: usize,
    pub max_accepted: usize,
    pub max_steps: usize,
    pub qp_iters: usize,
    pub qp_tol: f64,
}
impl Cfg {
    /// The parameters of section 4.3, frozen.
    pub fn frozen() -> Cfg {
        todo!()
    }
}

#[derive(Clone, Debug)]
pub struct MinResult {
    pub phi: Vec<f64>,
    pub f: f64,
    pub exit: Exit,
    pub near_active: usize,
    pub cap_bound: bool,
    pub accepted: usize,
    pub steps: usize,
    pub smooth_iters: usize,
}

/// The full pipeline: smoothing stage then polish.
pub fn minimise(obj: &Obj, phi0: &[f64], cfg: &Cfg) -> MinResult {
    todo!()
}
/// The polish alone, from `phi0`, with initial trust parameter `mu0`.
pub fn polish(obj: &Obj, phi0: &[f64], mu0: f64, cfg: &Cfg) -> MinResult {
    todo!()
}
/// Dense primal active-set QP: `min tau + |d|^2/(2 mu)` s.t. `p_s + g_s . d <= tau`. Returns `(d, tau, iterations)`.
pub fn solve_qp(p: &[f64], g: &[Vec<f64>], mu: f64, iters: usize, tol: f64) -> (Vec<f64>, f64, usize) {
    todo!()
}
/// Planted hole (G7): the states with `p >= tn/td` against `centre`, removed. `(keep mask, removed count)`.
pub fn planted_reduction(full: &StabTable, centre: &[Zi], tn: u128, td: u128) -> (Vec<bool>, usize) {
    todo!()
}
/// `Flat` start (4.2b): Haar seed, then L-BFGS on `sum_P <P>^4`. `(phi, iterations, f, grad_norm)`.
pub fn flat_start(seed: u64, n: usize) -> (Vec<f64>, usize, f64, f64) {
    todo!()
}
/// `sum_P <P>^4` over the non-identity Paulis of a unit vector.
pub fn pauli_fourth(phi: &[f64], n: usize) -> f64 {
    todo!()
}
