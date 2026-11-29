//! The lowest charge-zero excitation gap of the Schwinger chain, by two-site DMRG on the engine's
//! own sweep with an ORTHOGONALITY PENALTY, and the centre electric field with its linear
//! response to a small uniform background — the VACUUM-GAP-1 instrument
//! (`conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md`).
//!
//! **The gap.** `ground_energy` gives `E0` and `|psi0>` (the vacuum product state is a `Q = 0`
//! state and `H` conserves `Q`, so the sweep stays in `Q = 0`; the `lam Q^2` penalty is a second
//! guard). The first excited state is the ground state of `H + w |psi0><psi0|` started from a
//! DIFFERENT `Q = 0` product state (a neighbouring pair flipped at the chain centre): in the
//! two-site effective problem at bond `j` the projector is `w |phi><phi|`, with `phi` the image of
//! `psi0` in the effective basis, built from OVERLAP environments `<psi0|(left basis)>` and
//! `<(right basis)|psi0>` that are carried along the sweep like the Hamiltonian's. `w = 20 max(1,
//! sqrt x)` in `W` units, several times the gap. The gap is reported from `<psi1|H|psi1>`, not
//! from the penalised energy, and the residual overlap `<psi0|psi1>` is reported beside it.
//!
//! **The field.** `E_n = <L_n> + alpha` on the `N - 1` links, from the single-site charges
//! `<q_k>` (one pass of identity environments, `O(N chi^3)`); `E_c` is the mean of the two links
//! at `c = N/2 - 1, N/2`; `w0 = dE_c/d alpha` is the odd part of the difference at `+-delta`.

use crate::dmrg::{dmrg_sweep, DmrgConfig, Refusal, RefusalPolicy};
use crate::mps::{self, Env, TensorSite};
use crate::schwinger::Schwinger;

/// Options of the gap and response runs. `chi_max` is the declared bond ledger.
#[derive(Clone, Copy, Debug)]
pub struct GapOptions {
    pub chi_max: usize,
    pub max_sweeps: usize,
    /// Absolute sweep tolerance on the energy (two consecutive sweeps must both stay within it
    /// for the excited state; the ground state uses the engine's single-sweep exit).
    pub tol: f64,
}

impl GapOptions {
    /// The campaign's setting: `chi = 32`, 14 sweeps at most, `1e-9`.
    pub fn campaign(chi_max: usize) -> Self {
        Self { chi_max, max_sweeps: 14, tol: 1e-9 }
    }
}

/// One gap point, with the diagnostics the crate provides.
#[derive(Clone, Debug)]
pub struct GapReading {
    pub e0: f64,
    /// The penalised local solve's energy at the last bond, constant added back.
    pub e1: f64,
    /// `<psi1|H|psi1> / <psi1|psi1>`, constant added back.
    pub e1_expectation: f64,
    /// `E1 - E0` from the expectation value, in `W` units.
    pub gap: f64,
    /// `gap / (2 sqrt x)`: `M/g`.
    pub gap_over_g: f64,
    /// `<psi0|psi1>` normalised.
    pub overlap: f64,
    pub sweeps0: usize,
    pub sweeps1: usize,
    pub converged0: bool,
    pub converged1: bool,
    /// Last-sweep energy change of the excited state, absolute.
    pub last_delta1: f64,
    pub worst_lanczos_residual: f64,
    /// The excited state's worst local Lanczos residual in its LAST sweep only (the early sweeps,
    /// before the bonds have grown, can sit at 1e-2 and say nothing about the result).
    pub last_sweep_residual1: f64,
    /// Mean Lanczos iterations per local solve of the excited sweeps.
    pub lanczos_mean_iters1: f64,
    /// Largest discarded weight over the bonds of the last sweep, ground and excited.
    pub max_discarded0: f64,
    pub max_discarded1: f64,
    pub max_bond: usize,
}

/// The centre-field response at one point.
#[derive(Clone, Debug)]
pub struct FieldResponse {
    /// `dE_c/d alpha` at the centre links, by the odd part at `+-delta`.
    pub w0_centre: f64,
    /// The same for the mean over all `N - 1` links.
    pub w0_mean: f64,
    /// `E0''(alpha) / (2 (N - 1))` from the second difference; equals `w0_mean` exactly.
    pub e0_second_over_2n1: f64,
    pub e_centre_zero: f64,
    pub max_discarded: f64,
}

// ------------------------------------------------------------------ overlap environments

/// `new[r0][r1] = sum_{s,l0,l1} ol[l0][l1] a0[s][l0][r0] a1[s][l1][r1]`; `ol` is `a0.chi_l x a1.chi_l`.
pub(crate) fn grow_left_ov(ol: &[f64], a0: &TensorSite, a1: &TensorSite) -> Vec<f64> {
    let (c0l, c1l, c0r, c1r) = (a0.chi_l, a1.chi_l, a0.chi_r, a1.chi_r);
    let mut new = vec![0.0; c0r * c1r];
    let mut tmp = vec![0.0; c0l * c1r];
    for s in 0..2 {
        tmp.iter_mut().for_each(|v| *v = 0.0);
        for l0 in 0..c0l {
            for l1 in 0..c1l {
                let o = ol[l0 * c1l + l1];
                if o == 0.0 {
                    continue;
                }
                for r1 in 0..c1r {
                    tmp[l0 * c1r + r1] += o * a1.get(s, l1, r1);
                }
            }
        }
        for l0 in 0..c0l {
            for r0 in 0..c0r {
                let av = a0.get(s, l0, r0);
                if av == 0.0 {
                    continue;
                }
                for r1 in 0..c1r {
                    new[r0 * c1r + r1] += av * tmp[l0 * c1r + r1];
                }
            }
        }
    }
    new
}

/// `new[l0][l1] = sum_{s,r0,r1} a0[s][l0][r0] a1[s][l1][r1] or[r0][r1]`; `or` is `a0.chi_r x a1.chi_r`.
pub(crate) fn grow_right_ov(or: &[f64], a0: &TensorSite, a1: &TensorSite) -> Vec<f64> {
    let (c0l, c1l, c0r, c1r) = (a0.chi_l, a1.chi_l, a0.chi_r, a1.chi_r);
    let mut new = vec![0.0; c0l * c1l];
    let mut tmp = vec![0.0; c0r * c1l];
    for s in 0..2 {
        tmp.iter_mut().for_each(|v| *v = 0.0);
        for r0 in 0..c0r {
            for r1 in 0..c1r {
                let o = or[r0 * c1r + r1];
                if o == 0.0 {
                    continue;
                }
                for l1 in 0..c1l {
                    tmp[r0 * c1l + l1] += o * a1.get(s, l1, r1);
                }
            }
        }
        for l0 in 0..c0l {
            for r0 in 0..c0r {
                let av = a0.get(s, l0, r0);
                if av == 0.0 {
                    continue;
                }
                for l1 in 0..c1l {
                    new[l0 * c1l + l1] += av * tmp[r0 * c1l + l1];
                }
            }
        }
    }
    new
}

/// `<psi0|psi1>` (raw, not normalised).
pub fn raw_overlap(psi0: &[TensorSite], psi1: &[TensorSite]) -> f64 {
    let mut ol = vec![1.0];
    for (a0, a1) in psi0.iter().zip(psi1) {
        ol = grow_left_ov(&ol, a0, a1);
    }
    ol[0]
}

/// `<psi0|psi1> / sqrt(<psi0|psi0><psi1|psi1>)`.
pub fn normalised_overlap(psi0: &[TensorSite], psi1: &[TensorSite]) -> f64 {
    raw_overlap(psi0, psi1) / (raw_overlap(psi0, psi0) * raw_overlap(psi1, psi1)).sqrt()
}

// ------------------------------------------------------------------ the penalised sweep

struct ExcitedRun {
    tensors: Vec<TensorSite>,
    e_pen: f64,
    sweeps: usize,
    converged: bool,
    last_delta: f64,
    worst_residual: f64,
    last_sweep_residual: f64,
    iterations: usize,
    solves: usize,
    discarded: Vec<f64>,
}

fn dot(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

/// The image of `psi0` in the two-site effective basis at bond `j`, scaled by `1/||psi0||`.
fn project_two_site(
    psi0: &[TensorSite],
    j: usize,
    ol: &[f64],
    or: &[f64],
    chi1_l: usize,
    chi1_r: usize,
    inv_norm: f64,
) -> Vec<f64> {
    let (a, b) = (&psi0[j], &psi0[j + 1]);
    let (c0l, c0m, c0r) = (a.chi_l, a.chi_r, b.chi_r);
    debug_assert_eq!(c0m, b.chi_l);
    // theta0[l0][a][b][r0]
    let mut theta0 = vec![0.0; c0l * 4 * c0r];
    for l0 in 0..c0l {
        for sa in 0..2 {
            for m in 0..c0m {
                let av = a.get(sa, l0, m);
                if av == 0.0 {
                    continue;
                }
                for sb in 0..2 {
                    let base = ((l0 * 2 + sa) * 2 + sb) * c0r;
                    for r0 in 0..c0r {
                        theta0[base + r0] += av * b.get(sb, m, r0);
                    }
                }
            }
        }
    }
    // t1[l1][a][b][r0] = sum_l0 ol[l0][l1] theta0[l0][a][b][r0]
    let mut t1 = vec![0.0; chi1_l * 4 * c0r];
    for l0 in 0..c0l {
        for l1 in 0..chi1_l {
            let o = ol[l0 * chi1_l + l1];
            if o == 0.0 {
                continue;
            }
            let (src, dst) = (l0 * 4 * c0r, l1 * 4 * c0r);
            for k in 0..4 * c0r {
                t1[dst + k] += o * theta0[src + k];
            }
        }
    }
    // phi[l1][a][b][r1] = sum_r0 t1[l1][a][b][r0] or[r0][r1]
    let mut phi = vec![0.0; chi1_l * 4 * chi1_r];
    for l1 in 0..chi1_l {
        for ab in 0..4 {
            let src = (l1 * 4 + ab) * c0r;
            let dst = (l1 * 4 + ab) * chi1_r;
            for r0 in 0..c0r {
                let v = t1[src + r0];
                if v == 0.0 {
                    continue;
                }
                for r1 in 0..chi1_r {
                    phi[dst + r1] += v * or[r0 * chi1_r + r1];
                }
            }
        }
    }
    phi.iter_mut().for_each(|v| *v *= inv_norm);
    phi
}

#[allow(clippy::too_many_arguments)]
fn excited_sweeps(
    mpo: &crate::mpo::Mpo,
    psi0: &[TensorSite],
    start: Vec<TensorSite>,
    w: f64,
    opts: &GapOptions,
) -> ExcitedRun {
    let l = mpo.sites.len();
    let inv_norm = 1.0 / raw_overlap(psi0, psi0).sqrt();
    let mut tensors = start;
    // right environments (Hamiltonian and overlap), built once from the start state
    let mut right_envs: Vec<Env> = vec![mps::trivial_right_env_mpo(mpo.sites[l - 1].d_r); l + 1];
    let mut right_ov: Vec<Vec<f64>> = vec![vec![1.0]; l + 1];
    for k in (0..l).rev() {
        right_envs[k] = mps::grow_right_mpo(&right_envs[k + 1], &mpo.sites[k], &tensors[k]);
        right_ov[k] = grow_right_ov(&right_ov[k + 1], &psi0[k], &tensors[k]);
    }

    let mut discarded = vec![0.0; l - 1];
    let mut worst_residual = 0.0f64;
    let mut last_sweep_residual = 0.0f64;
    let mut iterations = 0usize;
    let mut solves = 0usize;
    let mut prev = f64::INFINITY;
    let mut last = 0.0;
    let mut sweeps = 0;
    let mut quiet = 0;
    let mut last_delta = f64::INFINITY;
    let mut converged = false;

    // One bond's penalised two-site solve; returns (energy, discarded weight, residual).
    let update = |tensors: &mut Vec<TensorSite>,
                      j: usize,
                      absorb_s_left: bool,
                      left_env: &Env,
                      right_env: &Env,
                      ol: &[f64],
                      or: &[f64],
                      lanczos_tol: f64|
     -> (f64, f64, f64, usize) {
        let (chi_l, chi_r) = (tensors[j].chi_l, tensors[j + 1].chi_r);
        let mid = tensors[j].chi_r;
        let dim = chi_l * 4 * chi_r;
        let mut seed = vec![0.0; dim];
        for lft in 0..chi_l {
            for a in 0..2 {
                for m in 0..mid {
                    let av = tensors[j].get(a, lft, m);
                    if av == 0.0 {
                        continue;
                    }
                    let base = (lft * 2 + a) * 2 * chi_r;
                    for b in 0..2 {
                        for r in 0..chi_r {
                            seed[base + b * chi_r + r] += av * tensors[j + 1].get(b, m, r);
                        }
                    }
                }
            }
        }
        let phi = project_two_site(psi0, j, ol, or, chi_l, chi_r, inv_norm);
        let (live_l, live_r) = (mps::live_channels(left_env), mps::live_channels(right_env));
        let (g_energy, g_vector, g_resid, _it) = lowest_pair(
            |psi| {
                let mut out = mps::apply_effective_h_mpo_live(
                    left_env, &mpo.sites[j], &mpo.sites[j + 1], right_env, psi, chi_l, chi_r, &live_l, &live_r,
                );
                let c = w * dot(&phi, psi);
                for (o, p) in out.iter_mut().zip(&phi) {
                    *o += c * p;
                }
                out
            },
            &seed,
            dim,
            lanczos_tol,
        );
        let (a_left, a_right, dw, _) = mps::split_two_site(&g_vector, chi_l, chi_r, opts.chi_max, absorb_s_left);
        tensors[j] = a_left;
        tensors[j + 1] = a_right;
        (g_energy, dw, g_resid, _it)
    };

    for sweep in 0..opts.max_sweeps {
        sweeps = sweep + 1;
        let tol_now = sweep_tol_schedule(sweep);
        last_sweep_residual = 0.0;
        let mut left_envs: Vec<Env> = vec![mps::trivial_left_env_mpo(mpo.sites[0].d_l)];
        let mut left_ov: Vec<Vec<f64>> = vec![vec![1.0]];
        for j in 0..l - 1 {
            let (e, dw, res, its) =
                update(&mut tensors, j, false, &left_envs[j], &right_envs[j + 2], &left_ov[j], &right_ov[j + 2], tol_now);
            last = e;
            discarded[j] = dw;
            worst_residual = worst_residual.max(res);
            last_sweep_residual = last_sweep_residual.max(res);
            iterations += its;
            solves += 1;
            let grown = mps::grow_left_mpo(&left_envs[j], &mpo.sites[j], &tensors[j]);
            left_envs.push(grown);
            let gov = grow_left_ov(&left_ov[j], &psi0[j], &tensors[j]);
            left_ov.push(gov);
        }
        for j in (0..l - 1).rev() {
            let (e, dw, res, its) =
                update(&mut tensors, j, true, &left_envs[j], &right_envs[j + 2], &left_ov[j], &right_ov[j + 2], tol_now);
            last = e;
            discarded[j] = dw;
            worst_residual = worst_residual.max(res);
            last_sweep_residual = last_sweep_residual.max(res);
            iterations += its;
            solves += 1;
            right_envs[j + 1] = mps::grow_right_mpo(&right_envs[j + 2], &mpo.sites[j + 1], &tensors[j + 1]);
            right_ov[j + 1] = grow_right_ov(&right_ov[j + 2], &psi0[j + 1], &tensors[j + 1]);
        }
        last_delta = (last - prev).abs();
        quiet = if last_delta <= opts.tol && tol_now <= 1e-10 { quiet + 1 } else { 0 };
        if quiet >= 2 {
            converged = true;
            break;
        }
        prev = last;
    }
    ExcitedRun { tensors, e_pen: last, sweeps, converged, last_delta, worst_residual, last_sweep_residual, iterations, solves, discarded }
}

/// A `Q = 0` product state different from the vacuum: the neighbouring pair `(c, c+1)` flipped
/// to a `+1 / -1` charge pair (even site `sz = +1`, odd site `sz = -1`).
fn flipped_pair_start(s: &Schwinger, c: usize) -> Vec<TensorSite> {
    let mut t = s.vacuum();
    let c = if c % 2 == 0 { c } else { c - 1 };
    for k in [c, c + 1] {
        let mut site = TensorSite::zeros(1, 1);
        // vacuum has even sites s = 1 (sz = -1), odd sites s = 0 (sz = +1); flip both
        site.set(if k % 2 == 0 { 0 } else { 1 }, 0, 0, 1.0);
        t[k] = site;
    }
    t
}

// ------------------------------------------------------------------ single-site expectations

/// `<O_k> / <psi|psi>` for diagonal one-site operators `op(k, s)`, every site, in one pass.
pub fn diagonal_site_expectations(tensors: &[TensorSite], op: &dyn Fn(usize, usize) -> f64) -> Vec<f64> {
    let l = tensors.len();
    let mut left: Vec<Vec<f64>> = vec![vec![1.0]];
    for k in 0..l {
        let g = grow_left_ov(&left[k], &tensors[k], &tensors[k]);
        left.push(g);
    }
    let mut right: Vec<Vec<f64>> = vec![Vec::new(); l + 1];
    right[l] = vec![1.0];
    for k in (0..l).rev() {
        right[k] = grow_right_ov(&right[k + 1], &tensors[k], &tensors[k]);
    }
    let norm = left[l][0];
    (0..l)
        .map(|k| {
            let a = &tensors[k];
            let (cl, cr) = (a.chi_l, a.chi_r);
            let mut total = 0.0;
            for s in 0..2 {
                let o = op(k, s);
                if o == 0.0 {
                    continue;
                }
                // sum_{l,lp,r,rp} left[l][lp] a[s][l][r] a[s][lp][rp] right[r][rp]
                let mut acc = 0.0;
                for r in 0..cr {
                    for lp in 0..cl {
                        let mut t = 0.0;
                        for rp in 0..cr {
                            t += a.get(s, lp, rp) * right[k + 1][r * cr + rp];
                        }
                        if t == 0.0 {
                            continue;
                        }
                        let mut m = 0.0;
                        for ll in 0..cl {
                            m += left[k][ll * cl + lp] * a.get(s, ll, r);
                        }
                        acc += m * t;
                    }
                }
                total += o * acc;
            }
            total / norm
        })
        .collect()
}

impl Schwinger {
    /// The charge `q_k = (1/2)(sz + (-1)^k)` as a diagonal in the engine's physical index
    /// (`s = 0 <-> sz = +1`).
    fn q_diag(k: usize, s: usize) -> f64 {
        let stag = if k % 2 == 0 { 1.0 } else { -1.0 };
        0.5 * ((if s == 0 { 1.0 } else { -1.0 }) + stag)
    }

    /// The electric field on the `N - 1` links, `E_n = <L_n> + alpha`.
    pub fn link_field(&self, tensors: &[TensorSite]) -> Vec<f64> {
        let q = diagonal_site_expectations(tensors, &Self::q_diag);
        let mut acc = 0.0;
        (0..self.n - 1)
            .map(|k| {
                acc += q[k];
                acc + self.alpha
            })
            .collect()
    }

    /// The two-link mean of the field at the centre, links `c = N/2 - 1` and `c + 1`.
    pub fn centre_field(&self, tensors: &[TensorSite]) -> f64 {
        let f = self.link_field(tensors);
        let c = self.n / 2 - 1;
        0.5 * (f[c] + f[c + 1])
    }

    /// The charge-zero gap: `E0` by the engine's sweep, `E1` by the penalised sweep above.
    pub fn gap(&self, opts: &GapOptions) -> Result<GapReading, Refusal> {
        let config = DmrgConfig {
            chi_max: opts.chi_max,
            max_sweeps: opts.max_sweeps,
            sweep_tol: opts.tol,
            policy: RefusalPolicy::Silent,
        };
        let mpo = self.mpo();
        let g = dmrg_sweep(&mpo, self.vacuum(), &config)?;
        let e0 = g.energy + self.constant();
        let w = 20.0 * self.x.sqrt().max(1.0);
        let run = excited_sweeps(&mpo, &g.tensors, flipped_pair_start(self, self.n / 2 - 1), w, opts);
        let e1x = mpo.expectation(&run.tensors) + self.constant();
        let overlap = normalised_overlap(&g.tensors, &run.tensors);
        let max_bond = run.tensors.iter().map(|t| t.chi_r).chain(g.tensors.iter().map(|t| t.chi_r)).max().unwrap_or(1);
        let gap = e1x - e0;
        Ok(GapReading {
            e0,
            e1: run.e_pen + self.constant(),
            e1_expectation: e1x,
            gap,
            gap_over_g: gap / (2.0 * self.x.sqrt()),
            overlap,
            sweeps0: g.sweeps_used,
            sweeps1: run.sweeps,
            converged0: g.converged,
            converged1: run.converged,
            last_delta1: run.last_delta,
            worst_lanczos_residual: g.worst_lanczos_residual.max(run.worst_residual),
            last_sweep_residual1: run.last_sweep_residual,
            lanczos_mean_iters1: run.iterations as f64 / run.solves.max(1) as f64,
            max_discarded0: g.discarded_weight.iter().cloned().fold(0.0, f64::max),
            max_discarded1: run.discarded.iter().cloned().fold(0.0, f64::max),
            max_bond,
        })
    }

    /// `w0 = d E_c / d alpha` about this chain's own `alpha`, by the odd part at `+-delta`; the
    /// all-links mean and the second difference of the ground energy ride along (the exact
    /// identity `E0'' = 2 (N - 1) w0_mean`).
    pub fn field_response(&self, opts: &GapOptions, delta: f64) -> Result<FieldResponse, Refusal> {
        let config = DmrgConfig {
            chi_max: opts.chi_max,
            max_sweeps: opts.max_sweeps,
            sweep_tol: opts.tol,
            policy: RefusalPolicy::Silent,
        };
        let read = |a: f64| -> Result<(f64, f64, f64, f64), Refusal> {
            let s = self.clone().with_alpha(self.alpha + a);
            let r = dmrg_sweep(&s.mpo(), s.vacuum(), &config)?;
            let f = s.link_field(&r.tensors);
            let c = s.n / 2 - 1;
            let mean = f.iter().sum::<f64>() / f.len() as f64;
            let dw = r.discarded_weight.iter().cloned().fold(0.0, f64::max);
            Ok((r.energy + s.constant(), 0.5 * (f[c] + f[c + 1]), mean, dw))
        };
        let (ep, cp, mp, d1) = read(delta)?;
        let (em, cm, mm, d2) = read(-delta)?;
        let (e0, c0, _m0, d3) = read(0.0)?;
        Ok(FieldResponse {
            w0_centre: (cp - cm) / (2.0 * delta),
            w0_mean: (mp - mm) / (2.0 * delta),
            e0_second_over_2n1: (ep + em - 2.0 * e0) / (delta * delta) / (2.0 * (self.n as f64 - 1.0)),
            e_centre_zero: c0,
            max_discarded: d1.max(d2).max(d3),
        })
    }
}

// ------------------------------------------------------------------ a cheaper local eigensolver

/// Lowest eigenpair of a symmetric operator by Lanczos with FULL reorthogonalisation (a second
/// pass only when the first loses more than 30 % of the norm), the Ritz problem solved every
/// `every` steps from step `min_check`, the stop on the residual estimate `beta |y_m|` against
/// `tol * max(|e|, 1)`. Same shape as `lanczos::ground_state`, with a TUNABLE tolerance (the engine's is
/// fixed at `1e-10`) and without a Jacobi solve of the Ritz matrix at every step: the sweeps' early
/// bonds do not need machine-precision eigenvectors, and the Ritz solve was a large part of the cost.
/// Returns `(energy, vector, residual_estimate, iterations)`.
pub(crate) fn lowest_pair<F: Fn(&[f64]) -> Vec<f64>>(
    apply: F,
    seed: &[f64],
    dim: usize,
    tol: f64,
) -> (f64, Vec<f64>, f64, usize) {
    const MAX_ITERS: usize = 120;
    const MIN_CHECK: usize = 6;
    const EVERY: usize = 2;
    let sn = dot(seed, seed).sqrt();
    assert!(sn > 0.0, "Lanczos seed vector is exactly zero");
    let max_iters = MAX_ITERS.min(dim);
    let mut basis: Vec<Vec<f64>> = vec![seed.iter().map(|v| v / sn).collect()];
    let (mut alpha, mut beta): (Vec<f64>, Vec<f64>) = (Vec::new(), Vec::new());
    let mut out = (0.0, Vec::new(), f64::INFINITY, 0usize);
    for j in 0..max_iters {
        let mut w = apply(&basis[j]);
        let a = dot(&w, &basis[j]);
        alpha.push(a);
        for k in 0..dim {
            w[k] -= a * basis[j][k];
        }
        if j > 0 {
            let b = beta[j - 1];
            for k in 0..dim {
                w[k] -= b * basis[j - 1][k];
            }
        }
        let before = dot(&w, &w).sqrt();
        for pass in 0..2 {
            for u in basis.iter() {
                let c = dot(&w, u);
                for k in 0..dim {
                    w[k] -= c * u[k];
                }
            }
            if pass == 0 && dot(&w, &w).sqrt() > 0.7 * before {
                break;
            }
        }
        let b = dot(&w, &w).sqrt();
        let m = alpha.len();
        let last = j == max_iters - 1 || b <= 1e-13;
        if last || (m >= MIN_CHECK && m % EVERY == 0) {
            let mut tri = vec![0.0; m * m];
            for i in 0..m {
                tri[i * m + i] = alpha[i];
                if i + 1 < m {
                    tri[i * m + i + 1] = beta[i];
                    tri[(i + 1) * m + i] = beta[i];
                }
            }
            let eig = crate::eigen::jacobi_eigen(tri, m);
            let e0 = eig.values[0];
            let est = b * eig.vectors[0][m - 1].abs();
            if est <= tol * e0.abs().max(1.0) || last {
                let mut ritz = vec![0.0; dim];
                for (k, uk) in basis.iter().enumerate() {
                    let c = eig.vectors[0][k];
                    for i in 0..dim {
                        ritz[i] += c * uk[i];
                    }
                }
                let nr = dot(&ritz, &ritz).sqrt();
                ritz.iter_mut().for_each(|v| *v /= nr);
                out = (e0, ritz, est / e0.abs().max(1.0), m);
                break;
            }
        }
        beta.push(b);
        for k in 0..dim {
            w[k] /= b;
        }
        basis.push(w);
    }
    out
}

/// The local Lanczos tolerance by sweep: loose while the bonds are still growing, the engine's
/// `1e-10` once they have.
pub(crate) fn sweep_tol_schedule(sweep: usize) -> f64 {
    match sweep {
        0 | 1 => 1e-5,
        2 | 3 => 1e-8,
        _ => 1e-10,
    }
}
