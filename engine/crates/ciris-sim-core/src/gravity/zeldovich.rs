//! The cosmic web, grown.
//!
//! A Gaussian random field of initial displacements is made on a 32^3 grid by Fourier
//! transform from random numbers, with a power spectrum falling as k^-1.5 (about what cold
//! dark matter has on the scales of clusters) and cut off below the grid's own scale. Each
//! grid point is a particle, and the particles move by the Zel'dovich approximation: `x = q +
//! D(a) Psi(q)`, the first-order solution of gravity in an expanding universe, with `D` the
//! linear growth factor (the caller's: `holon_closure::frame::Universe::growth_factor`). Sheets, filaments and knots form where
//! the displacement flows converge. A particle's density is `1 / |det(1 + D dPsi/dq)|`.
#[allow(unused_imports)]
use super::{Fm, Rng};
use alloc::vec;
use alloc::vec::Vec;
use core::f64::consts::PI;

/// Grid points on a side.
pub const NG: usize = 32;

/// In-place radix-2 FFT of `n` points (`inverse` without the 1/n).
fn fft(re: &mut [f64], im: &mut [f64], inverse: bool) {
    let n = re.len();
    let mut j = 0;
    for i in 1..n {
        let mut bit = n >> 1;
        while j & bit != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j ^= bit;
        if i < j {
            re.swap(i, j);
            im.swap(i, j);
        }
    }
    let mut len = 2;
    while len <= n {
        let ang = 2.0 * PI / len as f64 * if inverse { 1.0 } else { -1.0 };
        let (wr, wi) = (ang.cos(), ang.sin());
        let mut i = 0;
        while i < n {
            let (mut cr, mut ci) = (1.0, 0.0);
            for k in 0..len / 2 {
                let (a, b) = (i + k, i + k + len / 2);
                let (tr, ti) = (re[b] * cr - im[b] * ci, re[b] * ci + im[b] * cr);
                re[b] = re[a] - tr;
                im[b] = im[a] - ti;
                re[a] += tr;
                im[a] += ti;
                let nr = cr * wr - ci * wi;
                ci = cr * wi + ci * wr;
                cr = nr;
            }
            i += len;
        }
        len <<= 1;
    }
}

/// A 3D FFT of an `NG^3` field stored `[x][y][z]`.
fn fft3(re: &mut [f64], im: &mut [f64], inverse: bool) {
    let n = NG;
    let (mut br, mut bi) = (vec![0.0; n], vec![0.0; n]);
    for axis in 0..3 {
        for a in 0..n {
            for b in 0..n {
                let idx = |k: usize| match axis {
                    0 => (k * n + a) * n + b,
                    1 => (a * n + k) * n + b,
                    _ => (a * n + b) * n + k,
                };
                for k in 0..n {
                    br[k] = re[idx(k)];
                    bi[k] = im[idx(k)];
                }
                fft(&mut br, &mut bi, inverse);
                for k in 0..n {
                    re[idx(k)] = br[k];
                    im[idx(k)] = bi[k];
                }
            }
        }
    }
}

/// One box of the web: the displacement field and the particles drawn from it.
#[derive(Clone, Debug)]
pub struct Web {
    /// Displacement of each grid point, in grid spacings, unit rms at `D = 1`.
    pub psi: Vec<[f32; 3]>,
    /// The grid points drawn (a fixed subset of those inside the sphere), as indices.
    pub drawn: Vec<u32>,
}

fn index(i: usize, j: usize, k: usize) -> usize {
    (i * NG + j) * NG + k
}

impl Web {
    /// `drawn` of the grid points inside the ball inscribed in the box.
    pub fn new(seed: u64, drawn: usize) -> Web {
        let n = NG;
        let mut g = Rng(seed | 1);
        let (mut re, mut im) = (vec![0.0; n * n * n], vec![0.0; n * n * n]);
        for v in re.iter_mut() {
            *v = g.g();
        }
        fft3(&mut re, &mut im, false);
        // the wave number of index i
        let kk = |i: usize| -> f64 { if i <= n / 2 { i as f64 } else { i as f64 - n as f64 } };
        let mut psi = vec![[0.0f32; 3]; n * n * n];
        let mut field: [(Vec<f64>, Vec<f64>); 3] = [(vec![0.0; n * n * n], vec![0.0; n * n * n]), (vec![0.0; n * n * n], vec![0.0; n * n * n]), (vec![0.0; n * n * n], vec![0.0; n * n * n])];
        for i in 0..n {
            for j in 0..n {
                for k in 0..n {
                    let kv = [kk(i), kk(j), kk(k)];
                    let k2 = kv[0] * kv[0] + kv[1] * kv[1] + kv[2] * kv[2];
                    if k2 == 0.0 {
                        continue;
                    }
                    let kn = k2.sqrt();
                    // delta_k = sqrt(P) w_k with P = k^-1.5 and a Gaussian cut at k = 6 grid modes
                    let amp = kn.powf(-0.75) * (-k2 / (2.0 * 36.0)).exp();
                    let x = index(i, j, k);
                    // Psi_k = i k delta_k / k^2
                    for c in 0..3 {
                        let f = kv[c] / k2 * amp;
                        field[c].0[x] = -f * im[x];
                        field[c].1[x] = f * re[x];
                    }
                }
            }
        }
        for c in 0..3 {
            let (r, i) = &mut field[c];
            fft3(r, i, true);
        }
        let mut var = 0.0;
        for x in 0..n * n * n {
            for c in 0..3 {
                var += field[c].0[x] * field[c].0[x];
            }
        }
        let norm = (var / (n * n * n) as f64).sqrt();
        for x in 0..n * n * n {
            psi[x] = [(field[0].0[x] / norm) as f32, (field[1].0[x] / norm) as f32, (field[2].0[x] / norm) as f32];
        }
        // the drawn subset: grid points inside the sphere, thinned by a fixed random choice
        let mut inside = Vec::new();
        let half = n as f64 / 2.0;
        for i in 0..n {
            for j in 0..n {
                for k in 0..n {
                    let q = [i as f64 + 0.5 - half, j as f64 + 0.5 - half, k as f64 + 0.5 - half];
                    if q[0] * q[0] + q[1] * q[1] + q[2] * q[2] < half * half {
                        inside.push(index(i, j, k) as u32);
                    }
                }
            }
        }
        let keep = drawn.min(inside.len());
        for i in 0..keep {
            let j = i + (g.f() * (inside.len() - i) as f64) as usize % (inside.len() - i);
            inside.swap(i, j);
        }
        inside.truncate(keep);
        inside.sort_unstable();
        Web { psi, drawn: inside }
    }

    /// Grid point `x`'s place at growth factor `d`, in units of the box's half-side (the
    /// box runs -1 to 1, periodic), and its density.
    pub fn at(&self, x: u32, d: f64, amp: f64) -> ([f64; 3], f64) {
        let n = NG;
        let x = x as usize;
        let (i, j, k) = (x / (n * n), (x / n) % n, x % n);
        let half = n as f64 / 2.0;
        let q = [i as f64 + 0.5 - half, j as f64 + 0.5 - half, k as f64 + 0.5 - half];
        let p = self.psi[x];
        let mut r = [0.0; 3];
        for c in 0..3 {
            let v = q[c] + d * amp * p[c] as f64;
            // wrap into [-half, half)
            let w = (v + half).rem_euclid(n as f64) - half;
            r[c] = w / half;
        }
        // the deformation tensor by central differences of the field on the grid
        let up = |c: usize, s: i64| -> usize {
            let mut ii = [i as i64, j as i64, k as i64];
            ii[c] = (ii[c] + s).rem_euclid(n as i64);
            index(ii[0] as usize, ii[1] as usize, ii[2] as usize)
        };
        let mut m = [[0.0f64; 3]; 3];
        for c in 0..3 {
            let (a, b) = (self.psi[up(c, 1)], self.psi[up(c, -1)]);
            for row in 0..3 {
                m[row][c] = d * amp * 0.5 * (a[row] as f64 - b[row] as f64) + if row == c { 1.0 } else { 0.0 };
            }
        }
        let det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
        (r, 1.0 / det.abs().max(0.02))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_fft_inverts_and_a_wave_has_one_peak() {
        let n = NG;
        let (mut re, mut im) = (vec![0.0; n], vec![0.0; n]);
        for i in 0..n {
            re[i] = (2.0 * PI * 3.0 * i as f64 / n as f64).cos();
        }
        let orig = re.clone();
        fft(&mut re, &mut im, false);
        let peaks: Vec<usize> = (0..n).filter(|&k| re[k].hypot(im[k]) > 1.0).collect();
        assert_eq!(peaks, vec![3, n - 3]);
        fft(&mut re, &mut im, true);
        for i in 0..n {
            assert!((re[i] / n as f64 - orig[i]).abs() < 1e-12);
        }
    }


    #[test]
    fn the_displacements_have_unit_rms_and_make_a_web_as_they_grow() {
        let w = Web::new(11, 4000);
        let rms = (w.psi.iter().map(|p| (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) as f64).sum::<f64>() / w.psi.len() as f64).sqrt();
        assert!((rms - 1.0).abs() < 1e-3, "{rms}");
        assert!(w.drawn.len() == 4000);
        // early on every particle is near its grid point and the density is uniform; later the
        // density spreads: the contrast between the densest tenth and the emptiest tenth grows
        let spread = |d: f64| {
            let mut v: Vec<f64> = w.drawn.iter().map(|&x| w.at(x, d, 1.0).1).collect();
            v.sort_by(|a, b| a.total_cmp(b));
            let n = v.len();
            v[n * 9 / 10] / v[n / 10]
        };
        let (a, b, c) = (spread(0.1), spread(0.4), spread(1.0));
        assert!(a < 1.8 && b > a && c > b && c > 2.5, "{a} {b} {c}");
        // mass is conserved: the average of the density over the grid is 1 while no stream has crossed
        let mean: f64 = (0..NG * NG * NG).map(|x| w.at(x as u32, 0.1, 1.0).1).sum::<f64>() / (NG * NG * NG) as f64;
        assert!((mean - 1.0).abs() < 0.02, "{mean}");
        // particles stay in the box
        for &x in w.drawn.iter().take(500) {
            let (p, _) = w.at(x, 1.2, 1.0);
            assert!(p.iter().all(|v| v.abs() <= 1.0 + 1e-9));
        }
    }
}
