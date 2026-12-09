//! FIRST-HEAT-2 (campaign 117): the stake's `first_heat2_cosmo.rs` (stake `conformance/omega/FIRST_HEAT2_STAKE.md`, "Instrument"):
//! A1 (the first frame), A3 (a thermal graviton start), B's arithmetic (the tensor bound against the bath, with G-B1 and G-B2), and F0
//! (one Dirac mass makes the one-loop CP asymmetry exactly zero). Std only; no walk is run here. C1, C2 and E's seesaw table, which the
//! stake also lists for this file, were computed and gated in `examples/first_heat2.rs` (G-C1, G-E3) and are not repeated.
//!
//! B's branch is B-BLOCKED, recorded at freeze: the record gives no expansion history before the radiation era and no tensor sector on
//! the walk. This file computes only the arithmetic the stake writes under B and F item 2, and the gates the stake names for B (G-B1 on
//! the textbook de Sitter formula; G-B2 on the textbook history the stake's assumptions (i) to (v) state). It states no early epoch.
//!
//! Gates (the stake's): G-A1, G-B1, G-B2, G-F0, each with its plant. Added (RULING2-11): G-AR, every **[arithmetic]** number of the stake
//! under A, B and F reproduced to its printed figures; plant: the review's off-point `g* = 106.75` in place of `228.75`.
//! Points the stake leaves open are `RULING2-n` in `conformance/omega/FIRST_HEAT2_RULINGS2_DRAFT.md`.
//!
//! Subcommands: `gates` (writes `gates_green_cosmo.txt` with this binary's fingerprint only when every clean gate is green and every
//! plant convicts), `gates --plant NAME`, `read` (refuses, exit 3, without the marker). `--out DIR`, default
//! `../conformance/omega/first_heat2/`. Single-threaded, deterministic (fixed seed).
use std::f64::consts::PI;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::exit;

// ---- Inputs, each with its source ----
/// FRAME-JOIN-1's Planck mass, GeV (`holon_closure::frame::PLANCK_MASS_GEV`; this file is std only, so it is restated).
const M_PL: f64 = 1.220890e19;
const G_STAR: f64 = 228.75;
/// The record's `h = 1.66 sqrt(g*)` coefficient.
const H_COEF: f64 = 1.66;
/// `r < 0.036` (arXiv:2110.00483); labelled `r < 0.032` (arXiv:2112.07961 Eq. 7).
const R_BOUND: f64 = 0.036;
const R_BOUND_LABELLED: f64 = 0.032;
/// `ln(1e10 A_s) = 3.044 +- 0.014` (Planck 2018 VI, arXiv:1807.06209).
const LN_1E10_AS: f64 = 3.044;
const LN_1E10_AS_ERR: f64 = 0.014;
/// The record's rounding of `T_max` (FIRST-HEAT-1's `z0 = 3.910`).
const T_MAX_RECORD: f64 = 4.8e15;
/// The heavy masses (CELL_WIDTH1_RESULTS.md, tan beta 50) and the measured width.
const M_A1: f64 = 1.8767e16;
const M_A353: f64 = 6.4268e15;
const A_MEAS: f64 = 3.53;
/// The record's 15 rows `(a, tan beta, T*)` (CELL_WIDTH1_RESULTS.md).
const ROWS: [(f64, u32, f64); 15] = [
    (1.0, 50, 1.8767e16),
    (2.0, 50, 1.0210e16),
    (3.25, 50, 6.8586e15),
    (3.53, 50, 6.4268e15),
    (3.71, 50, 6.1825e15),
    (1.0, 45, 2.8506e16),
    (2.0, 45, 1.4821e16),
    (3.25, 45, 9.5353e15),
    (3.53, 45, 8.8619e15),
    (3.71, 45, 8.4820e15),
    (1.0, 55, 1.2099e16),
    (2.0, 55, 7.2415e15),
    (3.25, 55, 5.2352e15),
    (3.53, 55, 4.9677e15),
    (3.71, 55, 4.8153e15),
];
/// E's spectrum (stake, candidate E): `m1 = 2.2404` meV, the rule `1 : 4 : 22.3923`, `M1` the heaviest; `K` of the lightest (record column).
const M1_LIGHT_GEV: f64 = 2.2404e-12;
const RULE: [f64; 3] = [1.0, 4.0, 22.3923];
const K_LIGHTEST: f64 = 64.2;
const V_GEV: f64 = 174.0;
const SIN2B: f64 = 0.9996;
const ETA_OBS: f64 = 6.1e-10;
const D_CONV: f64 = 8.92e-3;
/// Units. `hbar` in GeV s; `hbar c` in GeV m; one megaparsec in m; Boltzmann's constant in GeV/K.
const HBAR_GEV_S: f64 = 6.582_119_569e-25;
const HBARC_GEV_M: f64 = 1.973_269_804e-16;
const MPC_M: f64 = 3.085_677_581_491_367e22;
const KB_GEV_K: f64 = 8.617_333_262e-14;
/// RULING2-8: `T_CMB = 2.7255` K (Fixsen 2009, ApJ 707, 916; from memory) and `g*s` today from its definition, `2 + (7/8) 2 3 (4/11)`.
const T_CMB_K: f64 = 2.7255;
/// The pivot `k* = 0.05 Mpc^-1`.
const K_PIVOT_MPC: f64 = 0.05;
/// G-A1's textbook coefficient: `t = 2.42 g*^(-1/2) (T/MeV)^(-2)` s (RULING2-7: the standard form, printed to three figures).
const T_TEXTBOOK_S: f64 = 2.42;
/// The review's off-point (G-AR's plant).
const G_STAR_OFF: f64 = 106.75;
/// F0: draws, seed, and the gate's and plant's thresholds.
const F0_DRAWS: usize = 1000;
const F0_SEED: u64 = 0x0117_0F00_5EED_0001;
const F0_REL_MAX: f64 = 1e-13;
const F0_PLANT_MIN: f64 = 1e-3;
const F0_PLANT_SV: [f64; 3] = [1.0, 0.5, 0.1];

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant {
    None,
    A1OneOverH,
    B1MPl,
    B2BathFirst,
    F0Hier,
    ArGStar,
}
const GATE_PLANTS: [Plant; 5] = [Plant::A1OneOverH, Plant::B1MPl, Plant::B2BathFirst, Plant::F0Hier, Plant::ArGStar];
impl Plant {
    fn parse(s: &str) -> Option<Plant> {
        Some(match s {
            "a1-one-over-h" => Plant::A1OneOverH,
            "b1-mpl" => Plant::B1MPl,
            "b2-bath-first" => Plant::B2BathFirst,
            "f0-hier" => Plant::F0Hier,
            "ar-gstar106" => Plant::ArGStar,
            _ => return None,
        })
    }
    fn name(self) -> &'static str {
        match self {
            Plant::None => "none",
            Plant::A1OneOverH => "a1-one-over-h",
            Plant::B1MPl => "b1-mpl",
            Plant::B2BathFirst => "b2-bath-first",
            Plant::F0Hier => "f0-hier",
            Plant::ArGStar => "ar-gstar106",
        }
    }
    fn gate(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::A1OneOverH => "G-A1",
            Plant::B1MPl => "G-B1",
            Plant::B2BathFirst => "G-B2",
            Plant::F0Hier => "G-F0",
            Plant::ArGStar => "G-AR",
        }
    }
    fn what(self) -> &'static str {
        match self {
            Plant::None => "",
            Plant::A1OneOverH => "t = 1/H in place of 1/(2H); must miss the textbook t(T) and move z by sqrt 2",
            Plant::B1MPl => "M_Pl in place of M_red; must change P_t by 8 pi at fixed H and T_max by (8 pi)^(1/2) = 5.01 (both checked)",
            Plant::B2BathFirst => "a history with the bath before the pivot's exit (the de Sitter epoch cut to 50 e-folds); must be flagged route (iv), not scored under (i)",
            Plant::F0Hier => "singular values 1, 0.5, 0.1 in place of one Dirac mass; must give |epsilon| > 1e-3",
            Plant::ArGStar => "g* = 106.75 in place of 228.75 (the review's off-point); must miss the printed arithmetic",
        }
    }
}

fn m_red() -> f64 {
    M_PL / (8.0 * PI).sqrt()
}
fn hh(gs: f64) -> f64 {
    H_COEF * gs.sqrt()
}
fn a_s(ln_as: f64) -> f64 {
    ln_as.exp() * 1e-10
}
/// Radiation-era Hubble rate at `T`, GeV.
fn hubble(t: f64, gs: f64) -> f64 {
    hh(gs) * t * t / M_PL
}
/// `rho^(1/4)` of a bath at `T`.
fn rho_quarter(t: f64, gs: f64) -> f64 {
    (PI * PI / 30.0 * gs).powf(0.25) * t
}

// ---- A1: the first frame ----
/// Cosmic time at `T` in a radiation era, seconds: `t = 1/(2H)` (`one_over_h`: G-A1's plant, `t = 1/H`).
fn t_of_temp(t_gev: f64, gs: f64, one_over_h: bool) -> f64 {
    let f = if one_over_h { 1.0 } else { 0.5 };
    f / hubble(t_gev, gs) * HBAR_GEV_S
}
/// The first frame, `t = a t_Pl`, inverted through `t_of_temp`: `T = M_Pl/sqrt(2 h a)` (clean).
fn t_first(a: f64, gs: f64, one_over_h: bool) -> f64 {
    let f = if one_over_h { 1.0 } else { 0.5 };
    // t = f/(h T^2/M_Pl) [GeV^-1] = a/M_Pl  ->  T^2 = f M_Pl^2/(h a)
    (f * M_PL * M_PL / (hh(gs) * a)).sqrt()
}
fn t_planck_s() -> f64 {
    HBAR_GEV_S / M_PL
}

// ---- B: the tensor bound ----
/// G-B1: the de Sitter mode function, integrated. `v'' + (k^2 - 2/tau^2) v = 0` (`k = H = 1`), Bunch-Davies at `tau0 = -200`, RK4 to
/// `tau1 = -1e-4` with step `1e-3 min(1, |tau|)`; returns `P_phi = k^3/(2 pi^2) |v/a|^2`, `a = -1/(H tau)`, which de Sitter makes
/// `H^2/(4 pi^2)` once the mode is frozen.
fn p_phi_numeric() -> f64 {
    #[derive(Clone, Copy)]
    struct S {
        vr: f64,
        vi: f64,
        dr: f64,
        di: f64,
    }
    let k = 1.0f64;
    let bd = |tau: f64| -> S {
        // v = e^{-ik tau}/sqrt(2k) (1 - i/(k tau)), v' = e^{-ik tau}/sqrt(2k) (-ik - 1/tau + i/(k tau^2))
        let (c, s) = ((k * tau).cos(), -(k * tau).sin());
        let n = 1.0 / (2.0 * k).sqrt();
        let (ar, ai) = (1.0, -1.0 / (k * tau));
        let (br, bi) = (-1.0 / tau, -k + 1.0 / (k * tau * tau));
        S { vr: n * (c * ar - s * ai), vi: n * (c * ai + s * ar), dr: n * (c * br - s * bi), di: n * (c * bi + s * br) }
    };
    let f = |tau: f64, y: S| -> S {
        let w = k * k - 2.0 / (tau * tau);
        S { vr: y.dr, vi: y.di, dr: -w * y.vr, di: -w * y.vi }
    };
    let add = |y: S, d: S, h: f64| S { vr: y.vr + h * d.vr, vi: y.vi + h * d.vi, dr: y.dr + h * d.dr, di: y.di + h * d.di };
    let (mut tau, tau1) = (-200.0f64, -1e-4f64);
    let mut y = bd(tau);
    while tau < tau1 {
        let h = (1e-3 * tau.abs().min(1.0)).min(tau1 - tau);
        let k1 = f(tau, y);
        let k2 = f(tau + 0.5 * h, add(y, k1, 0.5 * h));
        let k3 = f(tau + 0.5 * h, add(y, k2, 0.5 * h));
        let k4 = f(tau + h, add(y, k3, h));
        y = S {
            vr: y.vr + h / 6.0 * (k1.vr + 2.0 * k2.vr + 2.0 * k3.vr + k4.vr),
            vi: y.vi + h / 6.0 * (k1.vi + 2.0 * k2.vi + 2.0 * k3.vi + k4.vi),
            dr: y.dr + h / 6.0 * (k1.dr + 2.0 * k2.dr + 2.0 * k3.dr + k4.dr),
            di: y.di + h / 6.0 * (k1.di + 2.0 * k2.di + 2.0 * k3.di + k4.di),
        };
        tau += h;
    }
    let a = -1.0 / tau; // H = 1
    k.powi(3) / (2.0 * PI * PI) * (y.vr * y.vr + y.vi * y.vi) / (a * a)
}
/// Tensor power at `H` from `P_phi/H^2` (numeric or exact): two polarisations, `h = (2/M) phi` each. `mass` is `M_red` clean.
fn p_t(h: f64, p_phi_over_h2: f64, mass: f64) -> f64 {
    2.0 * 4.0 / (mass * mass) * p_phi_over_h2 * h * h
}
/// `T_max` from `r`: `P_t = r A_s`, `H` from `p_t`, `V = 3 mass^2 H^2`, `(pi^2/30) g* T^4 = V`. Returns `(T_max, V, H_inf)`.
fn t_max_via(r: f64, ln_as: f64, p_phi_over_h2: f64, mass: f64, gs: f64) -> (f64, f64, f64) {
    let pt = r * a_s(ln_as);
    let h = (pt / p_t(1.0, p_phi_over_h2, mass)).sqrt();
    let v = 3.0 * mass * mass * h * h;
    ((30.0 * v / (PI * PI * gs)).powf(0.25), v, h)
}
fn t_max(gs: f64) -> f64 {
    t_max_via(R_BOUND, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), gs).0
}

/// `g*s` today from its definition: photons 2, three neutrino species at `T_nu/T = (4/11)^(1/3)`.
fn g_s0() -> f64 {
    2.0 + 7.0 / 8.0 * 2.0 * 3.0 * 4.0 / 11.0
}
fn t0_gev() -> f64 {
    T_CMB_K * KB_GEV_K
}
/// `k*/a_0` in GeV.
fn k_pivot_gev() -> f64 {
    K_PIVOT_MPC * HBARC_GEV_M / MPC_M
}
/// `a_0/a(T)` by entropy conservation, `g*s(T) = gs`.
fn a0_over_a(t: f64, gs: f64) -> f64 {
    (gs / g_s0()).powf(1.0 / 3.0) * t / t0_gev()
}

/// G-B2's history: a de Sitter epoch at `H_inf` lasting `n_ds` e-folds, then instant reheating to a bath at `t_rh`, then radiation.
/// The pivot's horizon exit is placed where `k* = a H`; returns `(N_*, exit placed, route)`: `N_*` e-folds before the end of de Sitter,
/// and the route: "scored under (i)-(v)" if the exit lies inside the de Sitter epoch, "(iv)" if the pivot is already outside the horizon
/// at the history's start (the bath, or the de Sitter start, precedes its exit; in the radiation era `aH` only falls, so no exit follows).
fn place_exit(h_inf: f64, n_ds: f64, t_rh: f64, gs: f64) -> (f64, f64, &'static str) {
    // ln(k*/(a_end H_inf)) with a_end = a_RH
    let n_star = -((k_pivot_gev() * a0_over_a(t_rh, gs)) / h_inf).ln();
    // consistency: at N_* before the end, a H = a_end e^{-N_*} H_inf, which must equal k*.
    let check = (k_pivot_gev() * a0_over_a(t_rh, gs)) / (h_inf * (-n_star).exp());
    let route = if n_star <= n_ds { "scored under (i)-(v): the exit lies inside the stated epoch of superhorizon growth" } else { "route (iv): the pivot is outside the horizon at the history's start; its tensors are the initial state's" };
    (n_star, check, route)
}

// ---- F0 ----
#[derive(Clone, Copy, Debug)]
struct C {
    re: f64,
    im: f64,
}
impl C {
    fn new(re: f64, im: f64) -> C {
        C { re, im }
    }
    fn conj(self) -> C {
        C::new(self.re, -self.im)
    }
    fn mul(self, o: C) -> C {
        C::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
    }
    fn add(self, o: C) -> C {
        C::new(self.re + o.re, self.im + o.im)
    }
    fn sub(self, o: C) -> C {
        C::new(self.re - o.re, self.im - o.im)
    }
    fn scale(self, s: f64) -> C {
        C::new(self.re * s, self.im * s)
    }
    fn abs2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}
type M3 = [[C; 3]; 3];

struct Rng(u64);
impl Rng {
    /// splitmix64.
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    fn unif(&mut self) -> f64 {
        ((self.next() >> 11) as f64 + 0.5) / (1u64 << 53) as f64
    }
    /// Box-Muller.
    fn gauss(&mut self) -> f64 {
        let (u, v) = (self.unif(), self.unif());
        (-2.0 * u.ln()).sqrt() * (2.0 * PI * v).cos()
    }
}

/// A Haar-random unitary: a complex Gaussian matrix, modified Gram-Schmidt on its columns (R's diagonal real and positive).
fn haar(rng: &mut Rng) -> M3 {
    let mut m: M3 = [[C::new(0.0, 0.0); 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            m[r][c] = C::new(rng.gauss(), rng.gauss());
        }
    }
    for c in 0..3 {
        for p in 0..c {
            // proj = <q_p, m_c> = sum conj(q_p) m_c
            let mut pr = C::new(0.0, 0.0);
            for r in 0..3 {
                pr = pr.add(m[r][p].conj().mul(m[r][c]));
            }
            for r in 0..3 {
                m[r][c] = m[r][c].sub(m[r][p].mul(pr));
            }
        }
        let n = (0..3).map(|r| m[r][c].abs2()).sum::<f64>().sqrt();
        for r in 0..3 {
            m[r][c] = m[r][c].scale(1.0 / n);
        }
    }
    m
}
fn matmul(a: &M3, b: &M3) -> M3 {
    let mut o: M3 = [[C::new(0.0, 0.0); 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            let mut s = C::new(0.0, 0.0);
            for k in 0..3 {
                s = s.add(a[r][k].mul(b[k][c]));
            }
            o[r][c] = s;
        }
    }
    o
}
fn dagger(a: &M3) -> M3 {
    let mut o: M3 = [[C::new(0.0, 0.0); 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            o[r][c] = a[c][r].conj();
        }
    }
    o
}
/// Loop functions (Covi, Roulet and Vissani, hep-ph/9605319; RULING2-9: the form from memory). `x = M_j^2/M_i^2`.
fn f_vertex(x: f64) -> f64 {
    x.sqrt() * (1.0 - (1.0 + x) * ((1.0 + x) / x).ln())
}
fn f_self(x: f64) -> f64 {
    x.sqrt() / (1.0 - x)
}
fn g_lfv(x: f64) -> f64 {
    1.0 / (1.0 - x)
}
/// Flavoured one-loop asymmetries `eps[i][alpha]` for `Y[alpha][i]` (lepton row, heavy column) and heavy masses `m`:
/// `eps_ia = 1/(8 pi (Y^dag Y)_ii) sum_{j != i} { Im[Y*_ai Y_aj (Y^dag Y)_ij] (f_V + f_S)(x_j) + Im[Y*_ai Y_aj (Y^dag Y)_ji] g(x_j) }`.
/// Also returns the largest `|Im[...]|` interference term and the unflavoured sum check `max_i |sum_a eps_ia - eps_i|`.
fn crv(y: &M3, m: &[f64; 3]) -> ([[f64; 3]; 3], f64, f64) {
    let yy = matmul(&dagger(y), y);
    let mut eps = [[0.0f64; 3]; 3];
    let mut term = 0.0f64;
    let mut sumdev = 0.0f64;
    for i in 0..3 {
        let mut unfl = 0.0;
        for j in 0..3 {
            if j == i {
                continue;
            }
            let x = (m[j] / m[i]).powi(2);
            unfl += yy[i][j].mul(yy[i][j]).im * (f_vertex(x) + f_self(x));
        }
        unfl /= 8.0 * PI * yy[i][i].re;
        let mut s = 0.0;
        for al in 0..3 {
            let mut e = 0.0;
            for j in 0..3 {
                if j == i {
                    continue;
                }
                let x = (m[j] / m[i]).powi(2);
                let b = y[al][i].conj().mul(y[al][j]);
                let t1 = b.mul(yy[i][j]).im;
                let t2 = b.mul(yy[j][i]).im;
                term = term.max(t1.abs()).max(t2.abs());
                e += t1 * (f_vertex(x) + f_self(x)) + t2 * g_lfv(x);
            }
            eps[i][al] = e / (8.0 * PI * yy[i][i].re);
            s += eps[i][al];
        }
        sumdev = sumdev.max((s - unfl).abs());
    }
    (eps, term, sumdev)
}
/// E's heavy masses at `a = 1`: `m_D = sqrt(m1 M1)`, `M_i = m_D^2/m_i`.
fn e_masses() -> ([f64; 3], f64) {
    let m_d2 = M1_LIGHT_GEV * M_A1;
    let m = [m_d2 / (M1_LIGHT_GEV * RULE[0]), m_d2 / (M1_LIGHT_GEV * RULE[1]), m_d2 / (M1_LIGHT_GEV * RULE[2])];
    (m, m_d2.sqrt())
}
/// F0 over `F0_DRAWS` draws: `Y = W diag(sv) V` with `W`, `V` Haar. Returns `(max |eps|, max |eps|/(y_max^2/(8 pi)), max term,
/// max unflavoured-sum deviation, draws with max |eps| > F0_PLANT_MIN)`.
fn f0_run(sv: [f64; 3]) -> (f64, f64, f64, f64, usize) {
    let (m, _) = e_masses();
    let mut rng = Rng(F0_SEED);
    let ymax2 = sv.iter().fold(0.0f64, |a, &b| a.max(b * b));
    let (mut emax, mut tmax, mut smax, mut above) = (0.0f64, 0.0f64, 0.0f64, 0usize);
    for _ in 0..F0_DRAWS {
        let w = haar(&mut rng);
        let v = haar(&mut rng);
        let mut d: M3 = [[C::new(0.0, 0.0); 3]; 3];
        for k in 0..3 {
            d[k][k] = C::new(sv[k], 0.0);
        }
        let y = matmul(&matmul(&w, &d), &v);
        let (eps, term, sd) = crv(&y, &m);
        let e = eps.iter().flat_map(|r| r.iter()).fold(0.0f64, |a, &b| a.max(b.abs()));
        emax = emax.max(e);
        tmax = tmax.max(term);
        smax = smax.max(sd);
        if e > F0_PLANT_MIN {
            above += 1;
        }
    }
    (emax, emax / (ymax2 / (8.0 * PI)), tmax, smax, above)
}
/// The one-Dirac-mass Yukawa: `m_D / v_u`, `v_u = v sin beta`.
fn y_dirac() -> f64 {
    e_masses().1 / (V_GEV * SIN2B.sqrt())
}

// ---- G-AR: the stake's arithmetic, reproduced ----
/// `(label, computed, printed, significant figures printed)`; an entry with `sig = 0` is an order of magnitude (log10 within 0.5).
fn arith_table(gs: f64) -> Vec<(String, f64, f64, i32)> {
    let tm = t_max_via(R_BOUND, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), gs);
    let (tmax, _, h_inf) = tm;
    let tlo = t_max_via(R_BOUND, LN_1E10_AS - LN_1E10_AS_ERR, 1.0 / (4.0 * PI * PI), m_red(), gs).0;
    let thi = t_max_via(R_BOUND, LN_1E10_AS + LN_1E10_AS_ERR, 1.0 / (4.0 * PI * PI), m_red(), gs).0;
    let t032 = t_max_via(R_BOUND_LABELLED, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), gs).0;
    let req = |t: f64| R_BOUND * (t / tmax).powi(4);
    let sreq = |t: f64| (tmax / t).powi(4);
    let mut v: Vec<(String, f64, f64, i32)> = Vec::new();
    let mut p = |l: &str, c: f64, pr: f64, s: i32| v.push((l.to_string(), c, pr, s));
    // The ceiling and B's quantity
    p("P_t,max = 0.036 A_s", R_BOUND * a_s(LN_1E10_AS), 7.56e-11, 3);
    p("T_max (GeV)", tmax, 4.78e15, 3);
    p("T_max at ln(1e10 A_s) - 0.014", tlo, 4.765e15, 4);
    p("T_max at ln(1e10 A_s) + 0.014", thi, 4.799e15, 4);
    p("A_s moves T_max by (%)", 100.0 * (thi / tmax - 1.0), 0.35, 2);
    p("T_max at r < 0.032 (GeV)", t032, 4.64e15, 3);
    p("H_inf (GeV)", h_inf, 4.70e13, 3);
    // The question's table
    p("a = 1: T*/T_max", M_A1 / tmax, 3.925, 4);
    p("a = 1: T*/4.8e15", M_A1 / T_MAX_RECORD, 3.910, 4);
    p("a = 1: r_equiv at T*", req(M_A1), 8.54, 3);
    p("a = 1: S_req at T*", sreq(M_A1), 4.2e-3, 2);
    p("a = 1: 100 T* (GeV)", 100.0 * M_A1, 1.877e18, 4);
    p("a = 1: r_equiv at 100 T*", req(100.0 * M_A1), 8.5e8, 2);
    p("a = 1: S_req at 100 T*", sreq(100.0 * M_A1), 4.2e-11, 2);
    p("a = 1: rho^(1/4) at 100 T* (GeV)", rho_quarter(100.0 * M_A1, gs), 5.5e18, 2);
    p("M_red (GeV)", m_red(), 2.44e18, 3);
    p("a = 3.53: T*/T_max", M_A353 / tmax, 1.344, 4);
    p("a = 3.53: r_equiv at T*", req(M_A353), 0.117, 3);
    p("a = 3.53: S_req at T*", sreq(M_A353), 0.31, 2);
    p("a = 3.53: 100 T* (GeV)", 100.0 * M_A353, 6.43e17, 3);
    p("a = 3.53: r_equiv at 100 T*", req(100.0 * M_A353), 1.2e7, 2);
    p("a = 3.53: S_req at 100 T*", sreq(100.0 * M_A353), 3.1e-9, 2);
    p("a = 3.53: rho^(1/4) at 100 T* (GeV)", rho_quarter(100.0 * M_A353, gs), 1.9e18, 2);
    p("a = 3.53: rho^(1/4) at 100 T* / M_red", rho_quarter(100.0 * M_A353, gs) / m_red(), 0.78, 2);
    // The lattice paragraph and H(T*)
    let np = M_PL * M_PL / (hh(gs) * M_A1 * M_A1);
    p("a = 1: n' at T*", np, 1.69e4, 3);
    p("a = 1: H/M_Pl at T*", hubble(M_A1, gs) / M_PL, 5.9e-5, 2);
    p("a = 1: H(T*) (GeV)", hubble(M_A1, gs), 7.24e14, 3);
    p("a = 1: 1/S_req, bath at T*", 1.0 / sreq(M_A1), 237.0, 3);
    p("a = 1: 1/S_req, the record's start", 1.0 / sreq(100.0 * M_A1), 2.4e10, 2);
    // B's bar across the rows
    let (mut lo, mut hi) = (f64::INFINITY, 0.0f64);
    for &(_, _, ts) in ROWS.iter() {
        lo = lo.min(ts / tmax);
        hi = hi.max(ts / tmax);
    }
    p("rows: smallest T*/T_max (a = 3.71, tan beta 55)", lo, 1.007, 4);
    p("rows: largest T*/T_max (a = 1, tan beta 45)", hi, 5.96, 3);
    p("rows: S_req at the smallest", lo.powi(-4), 0.97, 2);
    p("rows: S_req at the largest", hi.powi(-4), 7.9e-4, 2);
    p("rows: r_equiv at T*, smallest (F item 2)", R_BOUND * lo.powi(4), 0.037, 2);
    p("rows: r_equiv at T*, largest (F item 2)", R_BOUND * hi.powi(4), 45.5, 3);
    // A1
    let t1 = t_first(1.0, gs, false);
    let t3 = t_first(A_MEAS, gs, false);
    let z1 = M_A1 / t1;
    let z3 = M_A353 / t3;
    p("A1: first-frame T at a = 1 (GeV)", t1, 1.723e18, 4);
    p("A1: first-frame T at a = 3.53 (GeV)", t3, 9.17e17, 3);
    p("A1: first-frame z at a = 1", z1, 0.0109, 3);
    p("A1: first-frame z at a = 3.53", z3, 0.0070, 2);
    p("A1: Z0 = 0.01 after t = 0, a = 1 (frames = Planck times)", (0.01 / z1).powi(2), 0.84, 2);
    p("A1: Z0 = 0.01 after t = 0, a = 3.53 (Planck times; RULING2-5)", A_MEAS * (0.01 / z3).powi(2), 7.2, 2);
    p("A1: gauge Gamma/H = 1 at alpha = 1/25 (GeV)", (1.0f64 / 25.0).powi(2) * M_PL / hh(gs), 8e14, 1);
    p("A1: graviton Gamma/H ~ (T/M_Pl)^3 at the first frame, a = 1", (t1 / M_PL).powi(3), 2.8e-3, 2);
    p("A1: heavy-state washout W ~ K z^2/4 at z = 0.01, K = 2.864", 2.864 * 0.01 * 0.01 / 4.0, 7e-5, 1);
    // A3
    let dn = |g: f64| 8.0 / 7.0 * (11.0f64 / 4.0).powf(4.0 / 3.0) * (g_s0() / g).powf(4.0 / 3.0);
    p("A3: g*s today", g_s0(), 3.909, 4);
    p("A3: Delta N_eff at g*s = g*", dn(gs), 0.0194, 3);
    p("A3: Delta N_eff at g*s = 240", dn(240.0), 0.0182, 3);
    p("A3: T_grav today (K) at g*s = g*", T_CMB_K * (g_s0() / gs).powf(1.0 / 3.0), 0.70, 2);
    // B's route (iv) row and the first frame's horizon
    let kphys = k_pivot_gev() * a0_over_a(t1, gs);
    p("B (iv): pivot power k T/M_Pl^2 at the first frame, a = 1 (order of magnitude)", kphys * t1 / (M_PL * M_PL), 1e-28, 0);
    p("B: the pivot's 1/k at the first frame, in Planck lengths (order of magnitude)", M_PL / kphys, 1e27, 0);
    // F
    let (m, m_d) = e_masses();
    let m3 = m[2];
    let z_b = 2.0 + 4.0 * K_LIGHTEST.powf(0.13) * (-2.5 / K_LIGHTEST).exp();
    let kf = 2.0 / (z_b * K_LIGHTEST) * (1.0 - (-0.5 * K_LIGHTEST * z_b).exp());
    let eps = ETA_OBS / (D_CONV * kf);
    let v_u2 = V_GEV * V_GEV * SIN2B;
    let di = |mi: f64| 3.0 / (16.0 * PI) * mi * (M1_LIGHT_GEV * (RULE[2] - RULE[0])) / v_u2;
    let m3_a353 = M1_LIGHT_GEV * M_A353 / (M1_LIGHT_GEV * RULE[2]);
    p("F: m_D (GeV)", m_d, 205.1, 4);
    p("F: z_B at K = 64.2 (BDP)", z_b, 8.61, 3);
    p("F: kappa_f at K = 64.2 (BDP)", kf, 3.62e-3, 3);
    p("F: epsilon the lightest needs", eps, 1.89e-5, 3);
    p("F: Davidson-Ibarra maximum, the lightest (a = 1)", di(m3), 0.079, 2);
    p("F: Davidson-Ibarra maximum, the lightest (a = 3.53)", di(m3_a353), 0.027, 2);
    p("F: Davidson-Ibarra maximum, the record's state", di(M_A1), 1.77, 3);
    p("F: epsilon / DI maximum", eps / di(m3), 2.4e-4, 2);
    p("F: M3 / z_i^max (z_i^max = 6.70 cited, RULING2-12) (GeV)", m3 / 6.70, 1.25e14, 3);
    p("F: r_equiv at M3 / z_i^max", req(m3 / 6.70), 1.7e-8, 2);
    v
}
fn matches_printed(x: f64, printed: f64, sig: i32) -> bool {
    if sig == 0 {
        return x > 0.0 && (x.log10() - printed.log10()).abs() <= 0.5;
    }
    let e = printed.abs().log10().floor() as i32;
    let half = 0.5 * 10f64.powi(e - sig + 1);
    x.is_finite() && (x - printed).abs() <= half * (1.0 + 1e-9)
}

// ---- Gates ----
/// G-A1: the first-frame `T` reproduces the textbook `t(T)` at `g* = 106.75`: the instrument's `t(T_first)` equals the textbook
/// `2.42 g*^(-1/2) (T/MeV)^(-2)` s to its three printed figures, and the first frame is `a t_Pl` (`5.39e-44` s at `a = 1`).
/// Plant: `t = 1/H`; it must miss, and move `z` by `sqrt 2` (checked).
fn gate_a1(plant: Plant) -> bool {
    let pl = plant == Plant::A1OneOverH;
    let gs = 106.75;
    let mut green = true;
    let tp = t_planck_s();
    println!("G-A1 t_Pl = hbar/M_Pl = {:.4e} s (OBJECT.md prints 5.39e-44: {})", tp, if matches_printed(tp, 5.39e-44, 3) { "ok" } else { "MISS" });
    green &= matches_printed(tp, 5.39e-44, 3);
    for a in [1.0, A_MEAS] {
        let tf = t_first(a, gs, pl);
        let t_instr = t_of_temp(tf, gs, pl);
        let t_text = T_TEXTBOOK_S / gs.sqrt() / (tf * 1e3).powi(2);
        let coef = t_instr * gs.sqrt() * (tf * 1e3).powi(2);
        let ok = matches_printed(coef, T_TEXTBOOK_S, 3);
        let frame_ok = (t_instr / (a * tp) - 1.0).abs() < 1e-12;
        println!(
            "G-A1 g* = {}, a = {}{}: T_first = {:.5e} GeV; t(T_first) = {:.5e} s; textbook 2.42 g*^-1/2 (T/MeV)^-2 = {:.5e} s; the instrument's coefficient {:.5} (printed 2.42: {}); t(T_first) = a t_Pl: {}",
            gs,
            a,
            if pl { " [plant: t = 1/H]" } else { "" },
            tf,
            t_instr,
            t_text,
            coef,
            if ok { "ok" } else { "MISS" },
            frame_ok
        );
        green &= ok && frame_ok;
    }
    if pl {
        let r = (t_first(1.0, G_STAR, true) / t_first(1.0, G_STAR, false)).recip();
        println!("G-A1 [plant] z(t = 1/H)/z(t = 1/(2H)) at a = 1, g* = {}: {:.10} (1/sqrt 2 = {:.10}: {})", G_STAR, r, 0.5f64.sqrt(), (r - 0.5f64.sqrt()).abs() < 1e-12);
    }
    println!("G-A1: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-B1: the instrument's tensor power for a de Sitter epoch (the mode function integrated) reproduces `2 H^2/(pi^2 M_red^2)`, and
/// returns `T_max = 4.78e15` GeV at `r = 0.036`, `g* = 228.75`. Plant: `M_Pl` in place of `M_red`; both factors checked.
fn gate_b1(plant: Plant) -> bool {
    let pl = plant == Plant::B1MPl;
    let mass = if pl { M_PL } else { m_red() };
    let pphi = p_phi_numeric();
    let exact_phi = 1.0 / (4.0 * PI * PI);
    let h = 4.7e13;
    let pt_num = p_t(h, pphi, mass);
    let pt_formula = 2.0 * h * h / (PI * PI * m_red() * m_red());
    let dev = (pt_num / pt_formula - 1.0).abs();
    let (tm, _, _) = t_max_via(R_BOUND, LN_1E10_AS, pphi, mass, G_STAR);
    let ok_pt = dev <= 1e-5;
    let ok_tm = matches_printed(tm, 4.78e15, 3);
    println!(
        "G-B1 de Sitter mode function (BD at tau = -200/k, RK4 to -1e-4/k): P_phi/H^2 = {:.10e} (exact 1/(4 pi^2) = {:.10e}, rel {:.2e})",
        pphi,
        exact_phi,
        (pphi / exact_phi - 1.0).abs()
    );
    println!(
        "G-B1{} P_t at H = 4.7e13 GeV: {:.6e}; 2 H^2/(pi^2 M_red^2) = {:.6e}; |ratio - 1| = {:.3e} (<= 1e-5: {}); T_max at r = 0.036, g* = 228.75: {:.5e} GeV (printed 4.78e15: {})",
        if pl { " [plant: M_Pl in place of M_red]" } else { "" },
        pt_num,
        pt_formula,
        dev,
        ok_pt,
        tm,
        if ok_tm { "ok" } else { "MISS" }
    );
    if pl {
        let f_pt = p_t(h, pphi, m_red()) / pt_num;
        let f_tm = tm / t_max_via(R_BOUND, LN_1E10_AS, pphi, m_red(), G_STAR).0;
        let ok1 = (f_pt / (8.0 * PI) - 1.0).abs() < 1e-9;
        let ok2 = matches_printed(f_tm, 5.01, 3);
        println!("G-B1 [plant] P_t falls by {:.6} (8 pi = {:.6}: {}); T_max rises by {:.5} ((8 pi)^(1/2) printed 5.01: {})", f_pt, 8.0 * PI, ok1, f_tm, ok2);
        if !(ok1 && ok2) {
            println!("G-B1 [plant] the plant's factors are not 8 pi and 5.01: the gate cannot convict as staked");
        }
    }
    let green = ok_pt && ok_tm;
    println!("G-B1: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-B2: the pivot's horizon exit is placed by the stated history (the textbook one the stake's assumptions (i) to (v) state: de Sitter
/// at `H_inf` from the bound, then instant reheating to `T_max`), and lies inside its superhorizon epoch, so it is scored under (i).
/// Clean: the de Sitter epoch lasts 70 e-folds. Plant: 50 e-folds, so the bath comes before the pivot's exit; it must be flagged (iv).
fn gate_b2(plant: Plant) -> bool {
    let (tm, _, h_inf) = t_max_via(R_BOUND, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), G_STAR);
    let n_ds = if plant == Plant::B2BathFirst { 50.0 } else { 70.0 };
    let (n_star, check, route) = place_exit(h_inf, n_ds, tm, G_STAR);
    let placed = (check - 1.0).abs() < 1e-12;
    let scored = route.starts_with("scored");
    println!(
        "G-B2 history: de Sitter at H_inf = {:.4e} GeV for {} e-folds{}, instant reheating to T_max = {:.4e} GeV, g*s = {} to g*s0 = {:.4}; k* = {} Mpc^-1 = {:.4e} GeV today",
        h_inf,
        n_ds,
        if plant == Plant::B2BathFirst { " [plant: the bath before the pivot's exit]" } else { "" },
        tm,
        G_STAR,
        g_s0(),
        K_PIVOT_MPC,
        k_pivot_gev()
    );
    println!("G-B2 the pivot exits N_* = {:.4} e-folds before the end of de Sitter; k*/(aH) there = {:.15} (placed: {}); route: {}", n_star, check, placed, route);
    let green = placed && scored;
    println!("G-B2: {}", if green { "pass" } else { "FAIL (not scored under (i))" });
    green
}

/// G-F0: the flavoured one-loop asymmetry on 1,000 Haar-random unitary matrices times the one Dirac Yukawa `m_D/v_u` gives
/// `|eps_ia| <= 1e-13` relative to `y^2/(8 pi)` (RULING2-9). Plant: singular values 1, 0.5, 0.1 must give `|eps| > 1e-3`.
fn gate_f0(plant: Plant) -> bool {
    let (m, m_d) = e_masses();
    let y = y_dirac();
    let sv = if plant == Plant::F0Hier { F0_PLANT_SV } else { [y, y, y] };
    let (emax, erel, tmax, sdev, above) = f0_run(sv);
    let green = erel <= F0_REL_MAX;
    println!(
        "G-F0 masses (E's a = 1 spectrum) {:.4e}, {:.4e}, {:.4e} GeV; m_D = {:.4} GeV, y = m_D/v_u = {:.6}; singular values {:?}{}; {} draws, seed {:#x}",
        m[0],
        m[1],
        m[2],
        m_d,
        y,
        sv,
        if plant == Plant::F0Hier { " [plant]" } else { "" },
        F0_DRAWS,
        F0_SEED
    );
    println!(
        "G-F0 max |eps_ia| = {:.3e}; relative to y_max^2/(8 pi): {:.3e} (<= 1e-13: {}); largest interference term |Im[...]| = {:.3e}; max |sum_a eps_ia - eps_i(unflavoured)| = {:.3e}; draws with max |eps| > 1e-3: {}",
        emax, erel, green, tmax, sdev, above
    );
    if plant == Plant::F0Hier {
        println!("G-F0 [plant] max |eps| over the draws > 1e-3: {}", emax > F0_PLANT_MIN);
        if emax <= F0_PLANT_MIN {
            println!("G-F0 [plant] the plant did not reach the stake's 1e-3");
        }
    }
    println!("G-F0: {}", if green { "pass" } else { "FAIL" });
    green
}

/// G-AR (added, RULING2-11): every **[arithmetic]** number of the stake under A, B and F reproduced to its printed figures.
fn gate_ar(plant: Plant) -> bool {
    let gs = if plant == Plant::ArGStar { G_STAR_OFF } else { G_STAR };
    let t = arith_table(gs);
    let mut miss = 0;
    for (l, c, pr, s) in t.iter() {
        let ok = matches_printed(*c, *pr, *s);
        if !ok {
            miss += 1;
        }
        println!("G-AR{} {}: {:.6e} (printed {:e}{}): {}", if plant == Plant::ArGStar { " [g* = 106.75]" } else { "" }, l, c, pr, if *s == 0 { ", order of magnitude" } else { "" }, if ok { "ok" } else { "MISS" });
    }
    println!("G-AR: {} of {} reproduced", t.len() - miss, t.len());
    let green = miss == 0;
    println!("G-AR: {}", if green { "pass" } else { "FAIL" });
    green
}

fn run_gate(plant: Plant, which: Plant) -> bool {
    match which {
        Plant::A1OneOverH => gate_a1(plant),
        Plant::B1MPl => gate_b1(plant),
        Plant::B2BathFirst => gate_b2(plant),
        Plant::F0Hier => gate_f0(plant),
        Plant::ArGStar => gate_ar(plant),
        Plant::None => true,
    }
}

fn fingerprint() -> String {
    let path = std::env::current_exe().expect("current_exe");
    let bytes = fs::read(&path).expect("read own binary");
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes.iter() {
        h ^= b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("{:016x}", h)
}
fn marker_path(out: &Path) -> PathBuf {
    out.join("gates_green_cosmo.txt")
}
fn check_marker(out: &Path, fp: &str) -> Result<(), String> {
    let t = fs::read_to_string(marker_path(out)).map_err(|_| format!("no gates marker at {}", marker_path(out).display()))?;
    if t.lines().any(|l| l == format!("binary {}", fp)) {
        Ok(())
    } else {
        Err("the gates marker was written by a different binary".to_string())
    }
}
fn print_header(fp: &str) {
    println!("FIRST-HEAT-2 cosmology instrument (examples/first_heat2_cosmo.rs); stake conformance/omega/FIRST_HEAT2_STAKE.md; rulings draft FIRST_HEAT2_RULINGS2_DRAFT.md");
    println!("binary fingerprint (FNV-1a 64 of the executable): {}", fp);
    println!("inputs: M_Pl = {:e} GeV, M_red = {:.6e} GeV, g* = {}, h = {:.4}, r < {}, ln(1e10 A_s) = {} +- {}, T_CMB = {} K, g*s0 = {:.6}", M_PL, m_red(), G_STAR, hh(G_STAR), R_BOUND, LN_1E10_AS, LN_1E10_AS_ERR, T_CMB_K, g_s0());
}

fn cmd_gates(out: &Path, plant: Plant, fp: &str) -> i32 {
    print_header(fp);
    if plant != Plant::None {
        println!("\n=== PLANT {} ON ({}): {}", plant.name(), plant.gate(), plant.what());
        let green = run_gate(plant, plant);
        println!("PLANT {}: {} is {}", plant.name(), plant.gate(), if green { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        return if green { 0 } else { 1 };
    }
    let _ = fs::remove_file(marker_path(out));
    let mut all = true;
    for &which in GATE_PLANTS.iter() {
        println!("\n=== {} (clean)", which.gate());
        let g = run_gate(Plant::None, which);
        println!("{} clean: {}", which.gate(), if g { "GREEN" } else { "RED" });
        all &= g;
    }
    let mut convicted = true;
    for &pl in GATE_PLANTS.iter() {
        println!("\n=== PLANT {} ON ({}): {}", pl.name(), pl.gate(), pl.what());
        let g = run_gate(pl, pl);
        println!("PLANT {}: {} is {}", pl.name(), pl.gate(), if g { "GREEN: THE PLANT FAILED TO CONVICT" } else { "RED (the plant convicts)" });
        convicted &= !g;
    }
    println!("\n=== GATES: clean gates {}; plants {}", if all { "all GREEN" } else { "RED" }, if convicted { "all convict" } else { "NOT ALL CONVICT" });
    if all && convicted {
        fs::write(marker_path(out), format!("FIRST-HEAT-2 cosmo gates green (G-A1, G-B1, G-B2, G-F0, G-AR clean; every plant convicts)\nbinary {}\n", fp)).expect("write marker");
        println!("marker written: gates_green_cosmo.txt");
        0
    } else {
        println!("no marker written: nothing is read");
        1
    }
}

fn cmd_read(out: &Path, fp: &str) -> i32 {
    print_header(fp);
    if let Err(e) = check_marker(out, fp) {
        println!("REFUSED: {}; no staked read is printed", e);
        return 3;
    }
    let (tm, v, h_inf) = t_max_via(R_BOUND, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), G_STAR);
    println!("\n=== A1, the first frame (t = a t_Pl, radiation era, g* = {})", G_STAR);
    for (a, m) in [(1.0, M_A1), (A_MEAS, M_A353)] {
        let tf = t_first(a, G_STAR, false);
        let np = M_PL * M_PL / (hh(G_STAR) * m * m);
        let z = m / tf;
        println!(
            "  a = {}: T_first = M_Pl/sqrt(2 h a) = {:.5e} GeV; z_first = M/T = {:.6}; sqrt(2a/n') = {:.6} (n' = {:.5e}); rho^(1/4) = {:.4e} GeV = {:.3} M_red; Z0 = 0.01 is reached {:.4} frames of a t_Pl (= {:.4} Planck times) after t = 0",
            a,
            tf,
            z,
            (2.0 * a / np).sqrt(),
            np,
            rho_quarter(tf, G_STAR),
            rho_quarter(tf, G_STAR) / m_red(),
            (0.01 / z).powi(2),
            a * (0.01 / z).powi(2)
        );
    }
    let t1 = t_first(1.0, G_STAR, false);
    println!(
        "  rates at the first frame (a = 1): gauge Gamma/H = 1 only below alpha^2 M_Pl/h = {:.3e} GeV; graviton Gamma/H ~ (T/M_Pl)^3 = {:.3e}; heavy-state washout W ~ K z^2/4 = {:.2e} at z = 0.01. An initial condition, not equilibration",
        (1.0f64 / 25.0).powi(2) * M_PL / hh(G_STAR),
        (t1 / M_PL).powi(3),
        2.864 * 1e-4 / 4.0
    );
    println!("\n=== A3, a thermal graviton start (a prediction; read against a measurement only when a bound with a stated uncertainty is opened)");
    let dn = |g: f64| 8.0 / 7.0 * (11.0f64 / 4.0).powf(4.0 / 3.0) * (g_s0() / g).powf(4.0 / 3.0);
    println!(
        "  g*s today = 2 + (7/8) 2 3 (4/11) = {:.6} [RULING2-8]; Delta N_eff = (8/7)(11/4)^(4/3)(g*s0/g*s)^(4/3) = {:.5} at g*s = {}, {:.5} at 240 (three heavy neutrino superfields); T_grav = T_CMB (g*s0/g*s)^(1/3) = {:.4} K (T_CMB = {} K)",
        g_s0(),
        dn(G_STAR),
        G_STAR,
        dn(240.0),
        T_CMB_K * (g_s0() / G_STAR).powf(1.0 / 3.0),
        T_CMB_K
    );
    println!("\n=== B's arithmetic (B itself: B-BLOCKED, recorded at freeze, at both widths)");
    println!(
        "  P_t,max = r A_s = {:.4e}; T_max = {:.5e} GeV (V^(1/4) = {:.4e}, H_inf = {:.4e}); A_s +-1 sigma moves T_max by {:+.3} % / {:+.3} %, S_req by about {:.2} %; r < 0.032: T_max = {:.4e}",
        R_BOUND * a_s(LN_1E10_AS),
        tm,
        v.powf(0.25),
        h_inf,
        100.0 * (t_max_via(R_BOUND, LN_1E10_AS - LN_1E10_AS_ERR, 1.0 / (4.0 * PI * PI), m_red(), G_STAR).0 / tm - 1.0),
        100.0 * (t_max_via(R_BOUND, LN_1E10_AS + LN_1E10_AS_ERR, 1.0 / (4.0 * PI * PI), m_red(), G_STAR).0 / tm - 1.0),
        100.0 * (4.0 * (t_max_via(R_BOUND, LN_1E10_AS + LN_1E10_AS_ERR, 1.0 / (4.0 * PI * PI), m_red(), G_STAR).0 / tm - 1.0)).abs(),
        t_max_via(R_BOUND_LABELLED, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), G_STAR).0
    );
    let t032 = t_max_via(R_BOUND_LABELLED, LN_1E10_AS, 1.0 / (4.0 * PI * PI), m_red(), G_STAR).0;
    println!("  the record's rows: a, tan beta, T*, T*/T_max, r_equiv at T*, S_req at T* (S_req at 100 T* is 1e-8 of it); S_req at r < 0.032 beside");
    for &(a, tb, ts) in ROWS.iter() {
        println!(
            "    a = {:<4} tan beta {}: T* = {:.4e}  T*/T_max = {:.4}  r_equiv = {:.4e}  S_req = {:.4e}  (100 T*: {:.3e})  [r < 0.032: S_req = {:.4e}]",
            a,
            tb,
            ts,
            ts / tm,
            R_BOUND * (ts / tm).powi(4),
            (tm / ts).powi(4),
            (tm / (100.0 * ts)).powi(4),
            (t032 / ts).powi(4)
        );
    }
    let (n_star, _, _) = place_exit(h_inf, 70.0, tm, G_STAR);
    let kphys = k_pivot_gev() * a0_over_a(t1, G_STAR);
    println!(
        "  the textbook history (assumptions (i) to (v), de Sitter at H_inf, instant reheating to T_max) places the pivot's exit N_* = {:.3} e-folds before the bath",
        n_star
    );
    println!(
        "  the walk's first frame (a = 1): the pivot's 1/k_phys = {:.3e} Planck lengths against a Hubble length 1/H = 2a = 2 Planck lengths; k T/M_Pl^2 = {:.2e} (order of magnitude only). Arithmetic the stake prints under route (iv); no route is assigned: the record states no history before the radiation era",
        M_PL / kphys,
        kphys * t1 / (M_PL * M_PL)
    );
    println!("    BRANCH (a = 1): B-BLOCKED (recorded at freeze; the record gives no expansion history before the radiation era and no tensor sector on the walk)");
    println!("    BRANCH (a = 3.53): B-BLOCKED (recorded at freeze; as above)");
    println!("\n=== F0, one Dirac mass for all three heavy states (an identity in the model, not a measurement)");
    let y = y_dirac();
    let (emax, erel, tmax, sdev, _) = f0_run([y, y, y]);
    let (pmax, prel, ptmax, psdev, pab) = f0_run(F0_PLANT_SV);
    println!(
        "  one Dirac mass (y = {:.5}), {} Haar draws: max |eps_ia| = {:.3e}, relative {:.3e}; largest interference term {:.3e}; flavoured sum vs unflavoured {:.2e}",
        y, F0_DRAWS, emax, erel, tmax, sdev
    );
    println!(
        "  singular values 1, 0.5, 0.1 (the separating case): max |eps_ia| = {:.3e}, relative {:.3e}; largest term {:.3e}; {} of {} draws above 1e-3; flavoured sum vs unflavoured {:.2e}",
        pmax, prel, ptmax, pab, F0_DRAWS, psdev
    );
    println!(
        "    F0: {} (with one Dirac mass the one-loop CP asymmetry is zero, flavoured and unflavoured, to {:.1e} relative on {} draws) [the identity does not depend on RULING2-9's loop functions; the separating case's size does]",
        if erel <= F0_REL_MAX { "HOLDS" } else { "FAILS" },
        erel,
        F0_DRAWS
    );
    0
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut out = PathBuf::from("../conformance/omega/first_heat2/");
    let mut plant = Plant::None;
    let mut pos: Vec<String> = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--out" => {
                i += 1;
                match args.get(i) {
                    Some(d) => out = PathBuf::from(d),
                    None => {
                        eprintln!("--out needs a directory");
                        exit(2);
                    }
                }
            }
            "--plant" => {
                i += 1;
                match args.get(i).and_then(|s| Plant::parse(s)) {
                    Some(p) => plant = p,
                    None => {
                        eprintln!("--plant needs one of: {}", GATE_PLANTS.iter().map(|p| p.name()).collect::<Vec<_>>().join(" "));
                        exit(2);
                    }
                }
            }
            s => pos.push(s.to_string()),
        }
        i += 1;
    }
    fs::create_dir_all(&out).expect("create the output directory");
    let fp = fingerprint();
    let code = match pos.first().map(|s| s.as_str()) {
        Some("gates") => cmd_gates(&out, plant, &fp),
        Some("read") if plant == Plant::None => cmd_read(&out, &fp),
        Some("read") => {
            eprintln!("read takes no plant; plants run under `gates --plant NAME`");
            2
        }
        _ => {
            eprintln!("usage: first_heat2_cosmo (gates [--plant NAME] | read) [--out DIR]");
            2
        }
    };
    exit(code);
}
