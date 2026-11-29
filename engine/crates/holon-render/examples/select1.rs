//! `select1` — SELECT-1 (GitHub issue #4, `conformance/scene/SELECT1_PREREG.md`):
//! 1. SEL-1: Linear-Gaussian compression rule `ΔL = (N/2)·log₂(RSS_without / RSS_with)` with
//!    derived time-shuffled null floor (`3 * max_null`), gated on planted P-COUPLED and P-DECOUPLED.
//! 2. SEL-2 & SEL-3: ACUITY-B (`holon-render` 64-atom periodic H lattice, `spacing = 3.0` and `10.0` bohr)
//!    bits allocator vs. geometric box allocator across fine-atom budgets `k ∈ {8,12,16,20,24,32,40,48,56}`.

use holon_render::acuity::AcuityFrame;
use holon_render::sim::{Boundary, Dims, Sim};

const N_SIDE: usize = 4;
const SUBSTEPS: u32 = 64;
const FRAMES: usize = 32;
const BUDGETS: [usize; 9] = [8, 12, 16, 20, 24, 32, 40, 48, 56];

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
    fn normal(&mut self) -> f64 {
        let u1 = self.f01().max(1e-12);
        let u2 = self.f01();
        (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
    }
    fn shuffle<T>(&mut self, slice: &mut [T]) {
        for i in (1..slice.len()).rev() {
            let j = (self.next_u64() as usize) % (i + 1);
            slice.swap(i, j);
        }
    }
}

/// Fit OLS `y ≈ a + b*x1` on train, return held-out RSS on test.
fn ols1_heldout_rss(x1_tr: &[f64], y_tr: &[f64], x1_te: &[f64], y_te: &[f64]) -> f64 {
    let n = y_tr.len() as f64;
    let mx = x1_tr.iter().sum::<f64>() / n;
    let my = y_tr.iter().sum::<f64>() / n;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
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

/// Fit 2-feature OLS `y ≈ a + b1*x1 + b2*x2` (with tiny ridge 1e-10) on train, return held-out RSS.
fn ols2_heldout_rss(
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

/// SELECT-1 compression gain in bits: `(N_te / 2) * log2(RSS_without / RSS_with)`.
fn delta_bits(y_prev: &[f64], y_next: &[f64], s_cand: &[f64]) -> f64 {
    let mid = y_next.len() / 2;
    let rss_wo = ols1_heldout_rss(&y_prev[..mid], &y_next[..mid], &y_prev[mid..], &y_next[mid..]);
    let rss_w = ols2_heldout_rss(
        &y_prev[..mid],
        &s_cand[..mid],
        &y_next[..mid],
        &y_prev[mid..],
        &s_cand[mid..],
        &y_next[mid..],
    );
    0.5 * (y_next.len() - mid) as f64 * (rss_wo / rss_w).log2()
}

/// Evaluate SELECT-1 decision `(bits, threshold, carried)` with 20 time-shuffled nulls.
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
    let threshold = (3.0 * max_null).max(1e-9);
    (bits, threshold, bits > threshold)
}

fn lattice(spacing: f64) -> Box<Sim> {
    let mut s = Box::new(Sim::empty());
    holon_render::json::load_into(
        s.table_mut(),
        &std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/viewer/h2_potential.json"))
            .expect("placeholder curve readable"),
    )
    .expect("table loads");
    s.adopt_table_timescale();
    s.dims = Dims::Three;
    s.boundary = Boundary::Periodic;
    let edge = N_SIDE as f64 * spacing;
    s.width = edge;
    s.height = edge;
    s.depth = edge;
    let n = N_SIDE * N_SIDE * N_SIDE;
    s.resize_storage(n);
    let mut st: u64 = 0x5341_5421;
    let mut lcg = || {
        st = st
            .wrapping_mul(6364136223846793005)
            .wrapping_add(1442695040888963407);
        ((st >> 11) as f64) / ((1u64 << 53) as f64)
    };
    let (mut px, mut py, mut pz) = (0.0, 0.0, 0.0);
    for i in 0..n {
        let ix = i % N_SIDE;
        let iy = (i / N_SIDE) % N_SIDE;
        let iz = i / (N_SIDE * N_SIDE);
        s.atoms[i].x = (ix as f64 + 0.5) * spacing;
        s.atoms[i].y = (iy as f64 + 0.5) * spacing;
        s.atoms[i].z = (iz as f64 + 0.5) * spacing;
        s.atoms[i].vx = 2e-3 * (2.0 * lcg() - 1.0);
        s.atoms[i].vy = 2e-3 * (2.0 * lcg() - 1.0);
        s.atoms[i].vz = 2e-3 * (2.0 * lcg() - 1.0);
        px += s.atoms[i].vx;
        py += s.atoms[i].vy;
        pz += s.atoms[i].vz;
    }
    for i in 0..n {
        s.atoms[i].vx -= px / n as f64;
        s.atoms[i].vy -= py / n as f64;
        s.atoms[i].vz -= pz / n as f64;
    }
    s.sync_species();
    s.rebase();
    s
}

fn min_image(d: f64, l: f64) -> f64 {
    d - l * (d / l).round()
}

fn run_acuity_curve(spacing: f64) -> (usize, usize, f64, f64) {
    let edge = N_SIDE as f64 * spacing;
    let c = 0.5 * edge;
    let frame = AcuityFrame {
        center: [c, c, c],
        half: spacing,
    };

    // 1. Short 8-frame pilot (32 snapshots at 16 substeps each) to rank unobserved atoms by
    //    SELECT-1 held-out description-length bits predicting observed velocity increments.
    let mut pilot = lattice(spacing);
    let n = pilot.n;
    let observed: Vec<usize> = (0..n)
        .filter(|&i| frame.contains([pilot.atoms[i].x, pilot.atoms[i].y, pilot.atoms[i].z]))
        .collect();
    let unobserved: Vec<usize> = (0..n).filter(|i| !observed.contains(i)).collect();

    let n_snaps = 32usize;
    let mut obs_speed_prev = Vec::with_capacity(n_snaps);
    let mut obs_dv_next = Vec::with_capacity(n_snaps);
    let mut cand_series: Vec<Vec<f64>> = vec![Vec::with_capacity(n_snaps); n];

    for _ in 0..n_snaps {
        let mut s_prev = 0.0;
        let v_before: Vec<[f64; 3]> = observed
            .iter()
            .map(|&o| {
                let a = &pilot.atoms[o];
                s_prev += a.vx * a.vx + a.vy * a.vy + a.vz * a.vz;
                [a.vx, a.vy, a.vz]
            })
            .collect();
        obs_speed_prev.push(s_prev.sqrt());

        // Candidate summary for unobserved atom i: inverse-squared minimum-image distance to
        // nearest observed atom (its instantaneous coupling coordinate in the pilot frame).
        for &u in &unobserved {
            let au = &pilot.atoms[u];
            let mut min_r2 = f64::INFINITY;
            for &o in &observed {
                let ao = &pilot.atoms[o];
                let dx = min_image(au.x - ao.x, edge);
                let dy = min_image(au.y - ao.y, edge);
                let dz = min_image(au.z - ao.z, edge);
                let r2 = dx * dx + dy * dy + dz * dz;
                if r2 < min_r2 {
                    min_r2 = r2;
                }
            }
            cand_series[u].push(1.0 / min_r2.max(1e-6));
        }

        pilot.step_frame(16); // 32 * 16 = 512 substeps = 8 frames

        let mut dv_sq = 0.0;
        for (idx, &o) in observed.iter().enumerate() {
            let a = &pilot.atoms[o];
            let dvx = a.vx - v_before[idx][0];
            let dvy = a.vy - v_before[idx][1];
            let dvz = a.vz - v_before[idx][2];
            dv_sq += dvx * dvx + dvy * dvy + dvz * dvz;
        }
        obs_dv_next.push(dv_sq.sqrt());
    }

    // Post-pilot checkpoint shared by full reference, Box allocator, and Bits allocator.
    let start = pilot.checkpoint();

    // Rank unobserved atoms by SELECT-1 held-out bits (descending).
    let mut by_bits: Vec<(usize, f64)> = unobserved
        .iter()
        .map(|&u| (u, delta_bits(&obs_speed_prev, &obs_dv_next, &cand_series[u])))
        .collect();
    by_bits.sort_by(|a, b| b.1.total_cmp(&a.1).then(a.0.cmp(&b.0)));

    // Rank unobserved atoms by Chebyshev distance from center (ascending = expanding AcuityFrame).
    let mut by_box: Vec<(usize, f64)> = unobserved
        .iter()
        .map(|&u| {
            let a = &pilot.atoms[u];
            let d = min_image(a.x - c, edge)
                .abs()
                .max(min_image(a.y - c, edge).abs())
                .max(min_image(a.z - c, edge).abs());
            (u, d)
        })
        .collect();
    by_box.sort_by(|a, b| a.1.total_cmp(&b.1).then(a.0.cmp(&b.0)));

    // Full 64-atom reference over 32 frames from post-pilot checkpoint.
    let mut full = lattice(spacing);
    full.restore(&start).expect("restore full");
    for _ in 0..FRAMES {
        full.step_frame(SUBSTEPS);
    }

    let mut gates_passed = 0usize;
    let mut gates_total = 0usize;
    let mut mid_box_sum = 0.0;
    let mut mid_bits_sum = 0.0;
    let mut mid_count = 0usize;

    for &k in &BUDGETS {
        for (alloc_name, ranked) in [("box", &by_box), ("bits", &by_bits)] {
            let mut mask = vec![false; n];
            for &o in &observed {
                mask[o] = true;
            }
            for &(u, _) in ranked.iter().take(k.saturating_sub(observed.len())) {
                mask[u] = true;
            }
            let mut sim = lattice(spacing);
            sim.restore(&start).expect("restore framed");
            sim.set_acuity_mask(Some(mask));
            for _ in 0..FRAMES {
                sim.step_frame(SUBSTEPS);
            }
            let mut sq = 0.0;
            for &o in &observed {
                let dx = min_image(sim.atoms[o].x - full.atoms[o].x, edge);
                let dy = min_image(sim.atoms[o].y - full.atoms[o].y, edge);
                let dz = min_image(sim.atoms[o].z - full.atoms[o].z, edge);
                sq += dx * dx + dy * dy + dz * dz;
            }
            let rms = (sq / observed.len() as f64).sqrt();
            let g1 = sim.momentum_gate();
            let g2 = sim.energy_gate() && sim.work_columns_ok();
            gates_total += 1;
            if g1 && g2 {
                gates_passed += 1;
            }
            let saving = sim.acuity_work.pair_saving();
            if matches!(k, 12 | 16 | 20 | 24 | 32) {
                if alloc_name == "box" {
                    mid_box_sum += rms;
                } else {
                    mid_bits_sum += rms;
                    mid_count += 1;
                }
            }
            println!(
                "{{\"phase\": \"acuity_b\", \"spacing\": {:.1}, \"k\": {}, \"allocator\": \"{}\", \
                 \"rms_bohr\": {:.12e}, \"pair_saving\": {:.6}, \"pairs_fine\": {}, \"pairs_skipped\": {}, \
                 \"g1\": {}, \"g2\": {}}}",
                spacing,
                k,
                alloc_name,
                rms,
                saving,
                sim.acuity_work.pairs_fine,
                sim.acuity_work.pairs_skipped,
                g1,
                g2
            );
        }
    }
    (
        gates_passed,
        gates_total,
        mid_box_sum / mid_count as f64,
        mid_bits_sum / mid_count as f64,
    )
}

fn main() {
    // -----------------------------------------------------------------------
    // Phase 1: SEL-1 compression rule plants (P-COUPLED & P-DECOUPLED)
    // -----------------------------------------------------------------------
    let mut coupled_kept = 0usize;
    let mut decoupled_rejected = 0usize;
    for seed in 1..=10u64 {
        // P-COUPLED
        let mut rng = Rng::new(0x5E1E_0000 ^ seed);
        let mut y = vec![0.0; 201];
        let mut s = vec![0.0; 201];
        for t in 0..200 {
            s[t] = (0.3 * t as f64 + seed as f64).cos() + 0.2 * rng.normal();
            y[t + 1] = 0.6 * y[t] + 0.5 * s[t] + 0.1 * rng.normal();
        }
        let (bits, thr, carried) = select_test(&y[..200], &y[1..], &s[..200], 0xAA00 ^ seed);
        if carried {
            coupled_kept += 1;
        }
        println!(
            "{{\"phase\": \"sel1_plant\", \"plant\": \"P-COUPLED\", \"seed\": {}, \"bits\": {:.6e}, \"threshold\": {:.6e}, \"carried\": {}}}",
            seed, bits, thr, carried
        );

        // P-DECOUPLED (closed cosine oscillator, zero coupling into Y)
        let mut rng2 = Rng::new(0x5E1F_0000 ^ seed);
        let mut y2 = vec![0.0; 201];
        let mut s2 = vec![0.0; 201];
        for t in 0..200 {
            s2[t] = (0.3 * t as f64 + seed as f64).cos();
            y2[t + 1] = 0.6 * y2[t] + 0.1 * rng2.normal();
        }
        let (bits2, thr2, carried2) = select_test(&y2[..200], &y2[1..], &s2[..200], 0xBB00 ^ seed);
        if !carried2 {
            decoupled_rejected += 1;
        }
        println!(
            "{{\"phase\": \"sel1_plant\", \"plant\": \"P-DECOUPLED\", \"seed\": {}, \"bits\": {:.6e}, \"threshold\": {:.6e}, \"carried\": {}}}",
            seed, bits2, thr2, carried2
        );
    }

    // -----------------------------------------------------------------------
    // Phase 2 & 3: SEL-2 (spacing=3.0 bohr) & SEL-3 (spacing=10.0 bohr)
    // -----------------------------------------------------------------------
    let (g3_ok, g3_tot, box3, bits3) = run_acuity_curve(3.0);
    let (g10_ok, g10_tot, box10, bits10) = run_acuity_curve(10.0);

    eprintln!(
        "select1: SEL-1 P-COUPLED {coupled_kept}/10, P-DECOUPLED {decoupled_rejected}/10 | \
         SEL-2 (3.0 bohr) gates {g3_ok}/{g3_tot}, mid mean RMS box={box3:.4e} bits={bits3:.4e} | \
         SEL-3 (10.0 bohr) gates {g10_ok}/{g10_tot}, mid mean RMS box={box10:.4e} bits={bits10:.4e}"
    );
}
