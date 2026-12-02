//! KERNEL-READ-1: a read in the three-axis walk, mode picture. Stake `conformance/omega/KERNEL_READ1_STAKE.md`.
//! Each mode carries a Bloch vector; a sub-step `S_a(n)` rotates it about axis `a` by `n k_a`; a read of width `h` along `n` keeps the
//! part along `n` and multiplies the rest by `exp(-h)`.
const L: usize = 32;

fn rot(r: [f64; 3], axis: usize, ang: f64) -> [f64; 3] {
    let (c, s) = (ang.cos(), ang.sin());
    let (i, j) = ((axis + 1) % 3, (axis + 2) % 3);
    let mut o = r;
    o[i] = c * r[i] - s * r[j];
    o[j] = s * r[i] + c * r[j];
    o
}

/// The read: `Some(n)` damps the part across `n`; `None` damps all of `r` alike (plant i).
fn read(r: [f64; 3], n: Option<[f64; 3]>, h: f64) -> [f64; 3] {
    let e = (-h).exp();
    match n {
        None => [e * r[0], e * r[1], e * r[2]],
        Some(n) => {
            let d = r[0] * n[0] + r[1] * n[1] + r[2] * n[2];
            [0, 1, 2].map(|i| n[i] * d + e * (r[i] - n[i] * d))
        }
    }
}

/// Mean over modes of `r . obs` after `t_n` frames of `beat` (axis, size), the read after `j` sub-steps.
fn run(beat: &[(usize, f64)], n: Option<[f64; 3]>, start: [f64; 3], obs: [f64; 3], j: usize, t_n: usize) -> f64 {
    let pi = std::f64::consts::PI;
    let h: Vec<f64> = (0..t_n).map(|t| 4.0 / t_n as f64 * (pi * (t as f64 + 0.5) / t_n as f64).sin().powi(2)).collect();
    let mut acc = 0.0f64;
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * pi * (m as f64 + 0.5) / L as f64);
                let mut r = start;
                for t in 0..t_n {
                    for (i, (axis, size)) in beat.iter().enumerate() {
                        if i == j {
                            r = read(r, n, h[t]);
                        }
                        r = rot(r, *axis, size * k[*axis]);
                    }
                    if j == beat.len() {
                        r = read(r, n, h[t]);
                    }
                }
                acc += r[0] * obs[0] + r[1] * obs[1] + r[2] * obs[2];
            }
        }
    }
    acc / (L * L * L) as f64
}

/// `T x D(j)`, Richardson on 128 and 256, for every placement; also the three rungs of the last placement.
fn table(beat: &[(usize, f64)], n: Option<[f64; 3]>, start: [f64; 3], obs: [f64; 3]) -> (Vec<f64>, [f64; 3], f64) {
    let ts = [64usize, 128, 256];
    let mut d = vec![[0.0f64; 3]; beat.len() + 1];
    let mut p0_last = 0.0;
    for (ti, &t) in ts.iter().enumerate() {
        let p0 = run(beat, n, start, obs, 0, t);
        p0_last = p0;
        for j in 0..=beat.len() {
            d[j][ti] = t as f64 * (run(beat, n, start, obs, j, t) - p0);
        }
    }
    (d.iter().map(|x| 2.0 * x[2] - x[1]).collect(), d[beat.len()], p0_last)
}

fn main() {
    let z = [0.0, 0.0, 1.0];
    let s3 = 1.0 / 3.0f64.sqrt();
    let diag = [s3, s3, s3];
    let beat_k = [(0usize, 1.0f64), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0)];
    let beat_c = [(0usize, 1.0f64), (1, 1.0), (2, 1.0)];

    println!("=== beat K: S1(1) S2(1) S3(2) S2(1) S1(1), read along axis 3");
    let (dk, rk, p0k) = table(&beat_k, Some(z), z, z);
    println!("P(0) at T = 256: {:.9}; T x D(5) at T = 64, 128, 256: {:+.6e} {:+.6e} {:+.6e}", p0k, rk[0], rk[1], rk[2]);
    for j in 0..=5 {
        println!("  placement {}: T x D = {:+.9e}, fraction {:+.5}", j, dk[j], dk[j] / dk[5]);
    }
    let k1 = (dk[2] - dk[3]).abs();
    println!("  K1 placements 2 and 3 differ by {:.3e}  ({})", k1, if k1 < 1e-12 { "pass" } else { "FAIL" });

    println!("\n=== beat C: S1(1) S2(1) S3(1), read along (1,1,1)/sqrt 3");
    let (dc, rc, p0c) = table(&beat_c, Some(diag), diag, diag);
    println!("P(0) at T = 256: {:.9}; T x D(3) at T = 64, 128, 256: {:+.6e} {:+.6e} {:+.6e}", p0c, rc[0], rc[1], rc[2]);
    for j in 0..=3 {
        println!("  placement {}: T x D = {:+.9e}, fraction {:+.5}  (off the third by {:+.3} %)", j, dc[j], dc[j] / dc[3], if j > 0 { (dc[j] / dc[3] / (j as f64 / 3.0) - 1.0) * 100.0 } else { 0.0 });
    }
    let c1 = dc[3].abs() > 1e-6 && (dc[1] / dc[3] * 3.0 - 1.0).abs() < 0.02 && (dc[2] / dc[3] * 1.5 - 1.0).abs() < 0.02;
    println!("  C1: {}", if c1 { "holds" } else { "FAILS" });

    println!("\n=== plants");
    let (di, _, _) = table(&beat_c, None, diag, diag);
    let worst = di.iter().fold(0.0f64, |a, b| a.max(b.abs()));
    println!("(i) a read that damps all of r alike: largest |T x D| = {:.3e}  ({})", worst, if worst < 1e-12 { "pass" } else { "FAIL" });
    let (dz, _, _) = table(&beat_c, Some(z), z, z);
    println!("(ii) beat C, read along axis 3: fractions {:+.5} {:+.5} (T x D(3) = {:+.6e})  ({})", dz[1] / dz[3], dz[2] / dz[3], dz[3],
        if (dz[1] / dz[3] * 3.0 - 1.0).abs() < 0.02 && (dz[2] / dz[3] * 1.5 - 1.0).abs() < 0.02 { "thirds: NOT convicted" } else { "not thirds: convicted" });
}
