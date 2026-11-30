//! The open-box law `gap(N) = M_inf + c / N^2` by least squares in `u = 1/N^2`, with a
//! leave-one-out error: the largest `|M_inf(refit without size i) - M_inf(all sizes)|`.
//!
//! The record's older linear-in-`1/N` extrapolation is the form `M-REFEREE-FIT-FORM` refused: an
//! open-box level of a particle with momentum `pi/L` approaches its continuum value as `1/L^2`.

#[derive(Clone, Copy, Debug)]
pub struct BoxFit {
    pub m_inf: f64,
    pub c: f64,
    /// Largest shift of `m_inf` when one size is left out (three sizes: the three pair fits).
    pub loo: f64,
}

/// Least squares of `g = M + c u` on the points `(u_i, g_i)`; at least two points.
fn lsq(u: &[f64], g: &[f64]) -> (f64, f64) {
    let n = u.len() as f64;
    let su: f64 = u.iter().sum();
    let suu: f64 = u.iter().map(|v| v * v).sum();
    let sg: f64 = g.iter().sum();
    let sug: f64 = u.iter().zip(g).map(|(a, b)| a * b).sum();
    let det = n * suu - su * su;
    let m = (suu * sg - su * sug) / det;
    let c = (n * sug - su * sg) / det;
    (m, c)
}

/// Fit `gap(N) = M_inf + c/N^2`. Needs at least three sizes (so that a leave-one-out refit
/// is still a two-parameter fit); panics otherwise, since a fit without an error is not a reading.
pub fn box_fit(sizes: &[usize], gaps: &[f64]) -> BoxFit {
    assert_eq!(sizes.len(), gaps.len(), "one gap per size");
    assert!(sizes.len() >= 3, "a box-law reading needs at least three sizes, got {}", sizes.len());
    let u: Vec<f64> = sizes.iter().map(|&n| 1.0 / (n as f64 * n as f64)).collect();
    let (m, c) = lsq(&u, gaps);
    let mut loo = 0.0f64;
    for i in 0..u.len() {
        let ur: Vec<f64> = u.iter().enumerate().filter(|&(k, _)| k != i).map(|(_, &v)| v).collect();
        let gr: Vec<f64> = gaps.iter().enumerate().filter(|&(k, _)| k != i).map(|(_, &v)| v).collect();
        let (mi, _) = lsq(&ur, &gr);
        loo = loo.max((mi - m).abs());
    }
    BoxFit { m_inf: m, c, loo }
}
