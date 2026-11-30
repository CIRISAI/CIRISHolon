//! `select1_hetero` — SELECT-1 Heterogeneous Carrier (`conformance/scene/SELECT1_HETERO_PREREG.md`):
//! 32-holon 3D Velocity-Verlet symplectic scene where 12 distant holons carry strong coupling
//! (`k_strong = 4.0`) to the 4 observed consumer holons while 12 nearer holons are weak
//! spectators (`k_weak = 0.01`). Compares `SELECT-1` bits allocator vs. geometric box allocator
//! at equal fine-holon budgets `k ∈ {4, 8, 12, 16, 20, 24, 28, 32}`, plus `P-HETERO-SWAP`.

const N: usize = 32;
const N_OBS: usize = 4;
const DT: f64 = 0.01;
const BUDGETS: [usize; 8] = [4, 8, 12, 16, 20, 24, 28, 32];

struct Rng(u64);
impl Rng {
    fn new(seed: u64) -> Self {
        Self(seed)
    }
    fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    fn f01(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) / ((1u64 << 53) as f64)
    }
    fn shuffle<T>(&mut self, slice: &mut [T]) {
        for i in (1..slice.len()).rev() {
            let j = (self.next_u64() as usize) % (i + 1);
            slice.swap(i, j);
        }
    }
}

fn ols1_rss(x1_tr: &[f64], y_tr: &[f64], x1_te: &[f64], y_te: &[f64]) -> f64 {
    let n = y_tr.len() as f64;
    let mx = x1_tr.iter().sum::<f64>() / n;
    let my = y_tr.iter().sum::<f64>() / n;
    let (mut sxx, mut sxy) = (0.0, 0.0);
    for (&x, &y) in x1_tr.iter().zip(y_tr) {
        sxx += (x - mx) * (x - mx);
        sxy += (x - mx) * (y - my);
    }
    let b = if sxx > 1e-18 { sxy / (sxx + 1e-12) } else { 0.0 };
    let a = my - b * mx;
    x1_te
        .iter()
        .zip(y_te)
        .map(|(&x, &y)| {
            let r = y - (a + b * x);
            r * r
        })
        .sum::<f64>()
        .max(1e-30)
}

fn ols2_rss(
    x1_tr: &[f64],
    x2_tr: &[f64],
    y_tr: &[f64],
    x1_te: &[f64],
    x2_te: &[f64],
    y_te: &[f64],
) -> f64 {
    let n = y_tr.len() as f64;
    let m1 = x1_tr.iter().sum::<f64>() / n;
    let m2 = x2_tr.iter().sum::<f64>() / n;
    let my = y_tr.iter().sum::<f64>() / n;
    let (mut s11, mut s12, mut s22, mut s1y, mut s2y) = (0.0, 0.0, 0.0, 0.0, 0.0);
    for i in 0..y_tr.len() {
        let d1 = x1_tr[i] - m1;
        let d2 = x2_tr[i] - m2;
        let dy = y_tr[i] - my;
        s11 += d1 * d1;
        s12 += d1 * d2;
        s22 += d2 * d2;
        s1y += d1 * dy;
        s2y += d2 * dy;
    }
    s11 += 1e-10;
    s22 += 1e-10;
    let det = s11 * s22 - s12 * s12;
    let (b1, b2) = if det.abs() > 1e-24 {
        ((s22 * s1y - s12 * s2y) / det, (-s12 * s1y + s11 * s2y) / det)
    } else {
        (0.0, 0.0)
    };
    let a = my - b1 * m1 - b2 * m2;
    let mut rss = 0.0;
    for i in 0..y_te.len() {
        let r = y_te[i] - (a + b1 * x1_te[i] + b2 * x2_te[i]);
        rss += r * r;
    }
    rss.max(1e-30)
}

fn delta_bits(y_prev: &[f64], y_next: &[f64], s_cand: &[f64]) -> f64 {
    let mid = y_next.len() / 2;
    let rss_wo = ols1_rss(&y_prev[..mid], &y_next[..mid], &y_prev[mid..], &y_next[mid..]);
    let rss_w = ols2_rss(
        &y_prev[..mid],
        &s_cand[..mid],
        &y_next[..mid],
        &y_prev[mid..],
        &s_cand[mid..],
        &y_next[mid..],
    );
    0.5 * (y_next.len() - mid) as f64 * (rss_wo / rss_w).log2()
}

fn select_test(y_prev: &[f64], y_next: &[f64], s_cand: &[f64], seed: u64) -> (f64, f64, bool) {
    let bits = delta_bits(y_prev, y_next, s_cand);
    let mut rng = Rng::new(seed);
    let mut max_null = 0.0f64;
    let mut shuf = s_cand.to_vec();
    for _ in 0..20 {
        rng.shuffle(&mut shuf);
        let nb = delta_bits(y_prev, y_next, &shuf);
        if nb > max_null {
            max_null = nb;
        }
    }
    let thr = (3.0 * max_null).max(1e-9);
    (bits, thr, bits > thr)
}

#[derive(Clone)]
struct Scene {
    pos: [[f64; 3]; N],
    vel: [[f64; 3]; N],
    /// Rest equilibrium positions for harmonic pair springs `F_ij = -k_ij * ((r_i - r_j) - (r0_i - r0_j))`
    rest: [[f64; 3]; N],
    /// Each unobserved holon `i >= N_OBS` couples to consumer holon `i % N_OBS` with strength `k_couple[i]`.
    k_couple: [f64; N],
    /// Weak internal coupling among consumer holons.
    k_obs: f64,
    /// Per-holon fine mask (true = active coupling, false = frozen/coarse).
    fine: [bool; N],
}

impl Scene {
    fn new(swapped: bool, seed: u64) -> Self {
        let mut rng = Rng::new(seed);
        let mut pos = [[0.0; 3]; N];
        let mut vel = [[0.0; 3]; N];
        let mut k_couple = [0.0; N];

        let rand_dir = |r: &mut Rng| -> [f64; 3] {
            let u = 2.0 * r.f01() - 1.0;
            let phi = 2.0 * std::f64::consts::PI * r.f01();
            let s = (1.0 - u * u).max(0.0).sqrt();
            [s * phi.cos(), s * phi.sin(), u]
        };

        // 0..4: observed consumer holons at r < 0.8
        for i in 0..N_OBS {
            let d = rand_dir(&mut rng);
            let rad = 0.3 + 0.4 * rng.f01();
            pos[i] = [d[0] * rad, d[1] * rad, d[2] * rad];
        }
        // 4..16: 12 near holons (r in [1.0, 2.5])
        for i in 4..16 {
            let d = rand_dir(&mut rng);
            let rad = 1.0 + 1.5 * rng.f01();
            pos[i] = [d[0] * rad, d[1] * rad, d[2] * rad];
            k_couple[i] = if swapped { 4.0 } else { 0.01 };
        }
        // 16..20: 4 medium holons (r in [3.0, 4.5])
        for i in 16..20 {
            let d = rand_dir(&mut rng);
            let rad = 3.0 + 1.5 * rng.f01();
            pos[i] = [d[0] * rad, d[1] * rad, d[2] * rad];
            k_couple[i] = 0.2;
        }
        // 20..32: 12 distant holons (r in [5.0, 8.0])
        for i in 20..32 {
            let d = rand_dir(&mut rng);
            let rad = 5.0 + 3.0 * rng.f01();
            pos[i] = [d[0] * rad, d[1] * rad, d[2] * rad];
            k_couple[i] = if swapped { 0.01 } else { 4.0 };
        }

        let rest = pos;
        // Initial displacements & velocities (zero net momentum)
        let mut p_tot = [0.0; 3];
        for i in 0..N {
            for a in 0..3 {
                pos[i][a] += 0.25 * (2.0 * rng.f01() - 1.0);
                vel[i][a] = 0.5 * (2.0 * rng.f01() - 1.0);
                p_tot[a] += vel[i][a];
            }
        }
        for i in 0..N {
            for a in 0..3 {
                vel[i][a] -= p_tot[a] / N as f64;
            }
        }

        Scene {
            pos,
            vel,
            rest,
            k_couple,
            k_obs: 0.5,
            fine: [true; N],
        }
    }

    fn forces_and_pe(&self) -> ([[f64; 3]; N], f64) {
        let mut f = [[0.0; 3]; N];
        let mut pe = 0.0;
        // Internal consumer pairs (always fine)
        for i in 0..N_OBS {
            for j in (i + 1)..N_OBS {
                for a in 0..3 {
                    let dr = (self.pos[i][a] - self.pos[j][a]) - (self.rest[i][a] - self.rest[j][a]);
                    let fij = -self.k_obs * dr;
                    f[i][a] += fij;
                    f[j][a] -= fij;
                    pe += 0.5 * self.k_obs * dr * dr;
                }
            }
        }
        // Unobserved -> consumer pair springs (active iff self.fine[u])
        for u in N_OBS..N {
            if !self.fine[u] {
                continue;
            }
            let o = u % N_OBS;
            let k = self.k_couple[u];
            for a in 0..3 {
                let dr = (self.pos[u][a] - self.pos[o][a]) - (self.rest[u][a] - self.rest[o][a]);
                let f_uo = -k * dr;
                f[u][a] += f_uo;
                f[o][a] -= f_uo;
                pe += 0.5 * k * dr * dr;
            }
        }
        (f, pe)
    }

    fn step(&mut self, substeps: usize) {
        let (mut f, _) = self.forces_and_pe();
        for _ in 0..substeps {
            for i in 0..N {
                for a in 0..3 {
                    self.vel[i][a] += 0.5 * DT * f[i][a];
                    self.pos[i][a] += DT * self.vel[i][a];
                }
            }
            let (f_new, _) = self.forces_and_pe();
            for i in 0..N {
                for a in 0..3 {
                    self.vel[i][a] += 0.5 * DT * f_new[i][a];
                }
            }
            f = f_new;
        }
    }

    fn energy(&self) -> f64 {
        let (_, pe) = self.forces_and_pe();
        let ke: f64 = self
            .vel
            .iter()
            .map(|v| 0.5 * (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]))
            .sum();
        ke + pe
    }

    fn momentum_norm(&self) -> f64 {
        let mut p = [0.0; 3];
        for v in &self.vel {
            for a in 0..3 {
                p[a] += v[a];
            }
        }
        (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]).sqrt()
    }
}

/// 3-axis SELECT-1 compression test (Amendment 1): sums held-out bits across all 3 spatial axes
/// of the 3D consumer against the 3-axis time-shuffled null floor (`3 * max_null`, 20 shuffles).
fn select_test_3d(
    y_prev: &[Vec<f64>; 3],
    y_next: &[Vec<f64>; 3],
    cand: &[Vec<f64>; 3],
    seed: u64,
) -> (f64, f64, bool) {
    let bits: f64 = (0..3)
        .map(|a| delta_bits(&y_prev[a], &y_next[a], &cand[a]))
        .sum();
    let mut rng = Rng::new(seed);
    let mut max_null = 0.0f64;
    let mut idx: Vec<usize> = (0..y_next[0].len()).collect();
    for _ in 0..20 {
        rng.shuffle(&mut idx);
        let mut nb = 0.0;
        for a in 0..3 {
            let shuf: Vec<f64> = idx.iter().map(|&i| cand[a][i]).collect();
            nb += delta_bits(&y_prev[a], &y_next[a], &shuf);
        }
        if nb > max_null {
            max_null = nb;
        }
    }
    let thr = (3.0 * max_null).max(1e-9);
    (bits, thr, bits > thr)
}

/// Run pilot, score every unobserved holon with 3-axis SELECT-1 bits against its coupled
/// consumer's 3D velocity increment over 1-step (`dt`) strides, return `(post_pilot, scores)`.
fn run_pilot(swapped: bool, seed: u64) -> (Scene, Vec<(usize, f64, bool)>) {
    let mut s = Scene::new(swapped, seed);
    let n_snaps = 128usize;
    let mut y_prev: Vec<[Vec<f64>; 3]> = (0..N_OBS)
        .map(|_| [Vec::with_capacity(n_snaps), Vec::with_capacity(n_snaps), Vec::with_capacity(n_snaps)])
        .collect();
    let mut y_next: Vec<[Vec<f64>; 3]> = (0..N_OBS)
        .map(|_| [Vec::with_capacity(n_snaps), Vec::with_capacity(n_snaps), Vec::with_capacity(n_snaps)])
        .collect();
    let mut cand: Vec<[Vec<f64>; 3]> = (0..N)
        .map(|_| [Vec::with_capacity(n_snaps), Vec::with_capacity(n_snaps), Vec::with_capacity(n_snaps)])
        .collect();

    for _ in 0..n_snaps {
        let v_before = s.vel;
        for o in 0..N_OBS {
            for a in 0..3 {
                y_prev[o][a].push(s.pos[o][a] - s.rest[o][a]);
            }
        }
        for u in N_OBS..N {
            let o = u % N_OBS;
            for a in 0..3 {
                cand[u][a].push((s.pos[u][a] - s.pos[o][a]) - (s.rest[u][a] - s.rest[o][a]));
            }
        }
        s.step(1);
        for o in 0..N_OBS {
            for a in 0..3 {
                y_next[o][a].push(s.vel[o][a] - v_before[o][a]);
            }
        }
        // Advance 7 extra steps between snapshots so pilot spans ~10 rad of oscillation.
        s.step(7);
    }

    let mut out = Vec::new();
    for u in N_OBS..N {
        let o = u % N_OBS;
        let (bits, _thr, carried) =
            select_test_3d(&y_prev[o], &y_next[o], &cand[u], seed ^ (u as u64 * 131));
        out.push((u, bits, carried));
    }
    (s, out)
}

fn main() {
    let seed = 0x5E1E_CAFE_0002u64;
    let (post_pilot, scores) = run_pilot(false, seed);

    // SH-2: classification accuracy on normal scene (4..16 weak near, 20..32 strong distant)
    let strong_carried = scores.iter().filter(|&&(u, _, c)| u >= 20 && c).count();
    let weak_rejected = scores.iter().filter(|&&(u, _, c)| (4..16).contains(&u) && !c).count();

    // Plant P-HETERO-SWAP: swapped scene (4..16 strong near, 20..32 weak distant)
    let (_, swap_scores) = run_pilot(true, seed ^ 0xFFFF);
    let swap_near_carried = swap_scores.iter().filter(|&&(u, _, c)| (4..16).contains(&u) && c).count();
    let swap_far_rejected = swap_scores.iter().filter(|&&(u, _, c)| u >= 20 && !c).count();

    // Rank unobserved holons by SELECT-1 bits (descending) vs geometric radius (ascending)
    let mut by_bits: Vec<(usize, f64)> = scores.iter().map(|&(u, b, _)| (u, b)).collect();
    by_bits.sort_by(|a, b| b.1.total_cmp(&a.1).then(a.0.cmp(&b.0)));

    let mut by_box: Vec<(usize, f64)> = (N_OBS..N)
        .map(|u| {
            let r = post_pilot.rest[u];
            (u, (r[0] * r[0] + r[1] * r[1] + r[2] * r[2]).sqrt())
        })
        .collect();
    by_box.sort_by(|a, b| a.1.total_cmp(&b.1).then(a.0.cmp(&b.0)));

    // Full 32-holon reference over 64 frames (32 substeps each) + SH-3 conservation check
    let mut full = post_pilot.clone();
    let e0 = full.energy();
    let mut max_rel_de = 0.0f64;
    let mut max_p = 0.0f64;
    for _ in 0..64 {
        full.step(32);
        let rel_de = (full.energy() - e0).abs() / e0.abs().max(1e-12);
        max_rel_de = max_rel_de.max(rel_de);
        max_p = max_p.max(full.momentum_norm());
    }

    let mut mid_box = 0.0;
    let mut mid_bits = 0.0;
    let mut mid_n = 0usize;

    for &k in &BUDGETS {
        for (name, ranked) in [("box", &by_box), ("bits", &by_bits)] {
            let mut sim = post_pilot.clone();
            sim.fine = [false; N];
            for o in 0..N_OBS {
                sim.fine[o] = true;
            }
            for &(u, _) in ranked.iter().take(k - N_OBS) {
                sim.fine[u] = true;
            }
            for _ in 0..64 {
                sim.step(32);
            }
            let mut sq = 0.0;
            for o in 0..N_OBS {
                for a in 0..3 {
                    let d = sim.pos[o][a] - full.pos[o][a];
                    sq += d * d;
                }
            }
            let rms = (sq / N_OBS as f64).sqrt();
            if matches!(k, 8 | 12 | 16 | 20) {
                if name == "box" {
                    mid_box += rms;
                } else {
                    mid_bits += rms;
                    mid_n += 1;
                }
            }
            println!(
                "{{\"phase\": \"hetero_curve\", \"k\": {}, \"allocator\": \"{}\", \"rms\": {:.12e}}}",
                k, name, rms
            );
        }
    }

    let ratio = (mid_bits / mid_n as f64) / (mid_box / mid_n as f64);
    eprintln!(
        "select1_hetero: SH-1 ratio={ratio:.4} (bits={:.4e} box={:.4e}) | \
         SH-2 strong={strong_carried}/12 weak_rej={weak_rejected}/12 | \
         P-HETERO-SWAP near={swap_near_carried}/12 far_rej={swap_far_rejected}/12 | \
         SH-3 rel_dE={max_rel_de:.3e} mom={max_p:.3e}",
        mid_bits / mid_n as f64,
        mid_box / mid_n as f64
    );
}
