//! The small statistics ARRAY-DRIVE-1 needs, in-crate and dependency-free: a seeded RNG,
//! percentiles, Spearman, OLS with Student-t p-values, Pearson correlation, average-linkage
//! clustering and the adjusted Rand index.

/// xoshiro256** seeded through splitmix64.
#[derive(Clone, Debug)]
pub struct Rng {
    s: [u64; 4],
}

impl Rng {
    pub fn new(seed: u64) -> Self {
        let mut z = seed;
        let mut next = || {
            z = z.wrapping_add(0x9E3779B97F4A7C15);
            let mut x = z;
            x = (x ^ (x >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
            x = (x ^ (x >> 27)).wrapping_mul(0x94D049BB133111EB);
            x ^ (x >> 31)
        };
        Rng { s: [next(), next(), next(), next()] }
    }
    /// A derived stream: the same seed and label always give the same stream.
    pub fn derive(seed: u64, label: &str) -> Self {
        let mut h: u64 = 0xcbf29ce484222325;
        for b in label.bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x100000001b3);
        }
        Rng::new(seed ^ h)
    }
    pub fn next_u64(&mut self) -> u64 {
        let r = self.s[1].wrapping_mul(5).rotate_left(7).wrapping_mul(9);
        let t = self.s[1] << 17;
        self.s[2] ^= self.s[0];
        self.s[3] ^= self.s[1];
        self.s[1] ^= self.s[2];
        self.s[0] ^= self.s[3];
        self.s[2] ^= t;
        self.s[3] = self.s[3].rotate_left(45);
        r
    }
    pub fn uniform(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 / (1u64 << 53) as f64
    }
    pub fn below(&mut self, n: usize) -> usize {
        (self.next_u64() % n as u64) as usize
    }
    pub fn shuffle<T>(&mut self, v: &mut [T]) {
        for i in (1..v.len()).rev() {
            let j = self.below(i + 1);
            v.swap(i, j);
        }
    }
    pub fn normal(&mut self) -> f64 {
        let u1 = self.uniform().max(1e-300);
        let u2 = self.uniform();
        (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
    }
    /// Student-t with `df` degrees of freedom (ratio of a normal to a chi).
    pub fn student_t(&mut self, df: f64) -> f64 {
        let z = self.normal();
        // chi-square(df) as a gamma(df/2, 2) by Marsaglia-Tsang
        let g = self.gamma(df / 2.0) * 2.0;
        z / (g / df).sqrt()
    }
    pub fn gamma(&mut self, k: f64) -> f64 {
        if k < 1.0 {
            let u = self.uniform().max(1e-300);
            return self.gamma(k + 1.0) * u.powf(1.0 / k);
        }
        let d = k - 1.0 / 3.0;
        let c = 1.0 / (9.0 * d).sqrt();
        loop {
            let x = self.normal();
            let v = (1.0 + c * x).powi(3);
            if v <= 0.0 {
                continue;
            }
            let u = self.uniform();
            if u.ln() < 0.5 * x * x + d - d * v + d * v.ln() {
                return d * v;
            }
        }
    }
}

/// The `p`-quantile (0..1) of `v`, linear interpolation between order statistics.
pub fn quantile(v: &[f64], p: f64) -> f64 {
    let mut s: Vec<f64> = v.iter().copied().filter(|x| x.is_finite()).collect();
    if s.is_empty() {
        return f64::NAN;
    }
    s.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let h = p * (s.len() - 1) as f64;
    let lo = h.floor() as usize;
    let hi = h.ceil() as usize;
    s[lo] + (s[hi] - s[lo]) * (h - lo as f64)
}

pub fn mean(v: &[f64]) -> f64 {
    v.iter().sum::<f64>() / v.len() as f64
}

pub fn ranks(v: &[f64]) -> Vec<f64> {
    let mut idx: Vec<usize> = (0..v.len()).collect();
    idx.sort_by(|&a, &b| v[a].partial_cmp(&v[b]).unwrap());
    let mut r = vec![0.0; v.len()];
    let mut i = 0;
    while i < idx.len() {
        let mut j = i;
        while j + 1 < idx.len() && v[idx[j + 1]] == v[idx[i]] {
            j += 1;
        }
        let avg = (i + j) as f64 / 2.0 + 1.0;
        for k in i..=j {
            r[idx[k]] = avg;
        }
        i = j + 1;
    }
    r
}

/// Pearson correlation; NaN if either side has zero variance (an undefined statistic).
pub fn pearson(x: &[f64], y: &[f64]) -> f64 {
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let (mut sxy, mut sxx, mut syy) = (0.0, 0.0, 0.0);
    for i in 0..x.len() {
        let a = x[i] - mx;
        let b = y[i] - my;
        sxy += a * b;
        sxx += a * a;
        syy += b * b;
    }
    if sxx <= 0.0 || syy <= 0.0 {
        return f64::NAN;
    }
    sxy / (sxx * syy).sqrt()
}

pub fn spearman(x: &[f64], y: &[f64]) -> f64 {
    pearson(&ranks(x), &ranks(y))
}

/// ln Gamma by Lanczos.
fn ln_gamma(x: f64) -> f64 {
    let g = 7.0;
    let c = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ];
    if x < 0.5 {
        return (std::f64::consts::PI / (std::f64::consts::PI * x).sin()).ln() - ln_gamma(1.0 - x);
    }
    let x = x - 1.0;
    let mut a = c[0];
    let t = x + g + 0.5;
    for (i, &ci) in c.iter().enumerate().skip(1) {
        a += ci / (x + i as f64);
    }
    0.5 * (2.0 * std::f64::consts::PI).ln() + (x + 0.5) * t.ln() - t + a.ln()
}

/// Regularised incomplete beta I_x(a, b) by continued fraction.
fn betai(a: f64, b: f64, x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    if x >= 1.0 {
        return 1.0;
    }
    let bt = (ln_gamma(a + b) - ln_gamma(a) - ln_gamma(b) + a * x.ln() + b * (1.0 - x).ln()).exp();
    let cf = |a: f64, b: f64, x: f64| {
        let (mut c, mut d) = (1.0f64, 1.0 - (a + b) * x / (a + 1.0));
        if d.abs() < 1e-300 {
            d = 1e-300;
        }
        d = 1.0 / d;
        let mut h = d;
        for m in 1..300 {
            let m = m as f64;
            let aa = m * (b - m) * x / ((a + 2.0 * m - 1.0) * (a + 2.0 * m));
            d = 1.0 + aa * d;
            if d.abs() < 1e-300 { d = 1e-300; }
            c = 1.0 + aa / c;
            if c.abs() < 1e-300 { c = 1e-300; }
            d = 1.0 / d;
            h *= d * c;
            let aa = -(a + m) * (a + b + m) * x / ((a + 2.0 * m) * (a + 2.0 * m + 1.0));
            d = 1.0 + aa * d;
            if d.abs() < 1e-300 { d = 1e-300; }
            c = 1.0 + aa / c;
            if c.abs() < 1e-300 { c = 1e-300; }
            d = 1.0 / d;
            let del = d * c;
            h *= del;
            if (del - 1.0).abs() < 1e-14 {
                break;
            }
        }
        h
    };
    if x < (a + 1.0) / (a + b + 2.0) {
        bt * cf(a, b, x) / a
    } else {
        1.0 - bt * cf(b, a, 1.0 - x) / b
    }
}

/// Two-sided p-value of a Student-t statistic with `df` degrees of freedom.
pub fn t_two_sided_p(t: f64, df: f64) -> f64 {
    if !t.is_finite() {
        return if t.is_nan() { f64::NAN } else { 0.0 };
    }
    betai(df / 2.0, 0.5, df / (df + t * t))
}

/// OLS of `y` on an intercept and the columns of `x` (each a regressor over the same rows).
/// Returns (coefficients with the intercept first, two-sided p-values), or None if singular.
pub fn ols(y: &[f64], x: &[Vec<f64>]) -> Option<(Vec<f64>, Vec<f64>)> {
    let n = y.len();
    let k = x.len() + 1;
    if n <= k {
        return None;
    }
    let row = |i: usize, j: usize| if j == 0 { 1.0 } else { x[j - 1][i] };
    let mut xtx = vec![vec![0.0; k]; k];
    let mut xty = vec![0.0; k];
    for i in 0..n {
        for a in 0..k {
            xty[a] += row(i, a) * y[i];
            for b in 0..k {
                xtx[a][b] += row(i, a) * row(i, b);
            }
        }
    }
    let inv = invert(&xtx)?;
    let beta: Vec<f64> = (0..k).map(|a| (0..k).map(|b| inv[a][b] * xty[b]).sum()).collect();
    let mut rss = 0.0;
    for i in 0..n {
        let f: f64 = (0..k).map(|a| beta[a] * row(i, a)).sum();
        rss += (y[i] - f).powi(2);
    }
    let df = (n - k) as f64;
    let s2 = rss / df;
    let p = (0..k)
        .map(|a| {
            let se = (s2 * inv[a][a]).sqrt();
            if se > 0.0 { t_two_sided_p(beta[a] / se, df) } else { f64::NAN }
        })
        .collect();
    Some((beta, p))
}

fn invert(m: &[Vec<f64>]) -> Option<Vec<Vec<f64>>> {
    let n = m.len();
    let mut a: Vec<Vec<f64>> = m.to_vec();
    let mut inv: Vec<Vec<f64>> = (0..n).map(|i| (0..n).map(|j| if i == j { 1.0 } else { 0.0 }).collect()).collect();
    for c in 0..n {
        let piv = (c..n).max_by(|&i, &j| a[i][c].abs().partial_cmp(&a[j][c].abs()).unwrap())?;
        if a[piv][c].abs() < 1e-12 * (1.0 + a[c][c].abs()) {
            return None;
        }
        a.swap(c, piv);
        inv.swap(c, piv);
        let d = a[c][c];
        for j in 0..n {
            a[c][j] /= d;
            inv[c][j] /= d;
        }
        for i in 0..n {
            if i != c {
                let f = a[i][c];
                if f != 0.0 {
                    for j in 0..n {
                        a[i][j] -= f * a[c][j];
                        inv[i][j] -= f * inv[c][j];
                    }
                }
            }
        }
    }
    Some(inv)
}

/// Least-squares slope and intercept of y on x.
pub fn slope(x: &[f64], y: &[f64]) -> Option<(f64, f64)> {
    if x.len() < 2 {
        return None;
    }
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for i in 0..x.len() {
        sxx += (x[i] - mx).powi(2);
        sxy += (x[i] - mx) * (y[i] - my);
    }
    if sxx <= 0.0 {
        return None;
    }
    let b = sxy / sxx;
    Some((b, my - b * mx))
}

/// Average-linkage agglomerative clustering on a distance matrix, cut at `k` clusters.
/// Returns a label per item, labels 0..k in order of each cluster's smallest member.
pub fn average_linkage(dist: &[Vec<f64>], k: usize) -> Vec<usize> {
    let n = dist.len();
    let mut clusters: Vec<Vec<usize>> = (0..n).map(|i| vec![i]).collect();
    let mut d: Vec<Vec<f64>> = dist.to_vec();
    while clusters.len() > k {
        let m = clusters.len();
        let (mut bi, mut bj, mut bd) = (0, 1, f64::INFINITY);
        for i in 0..m {
            for j in i + 1..m {
                if d[i][j] < bd {
                    bd = d[i][j];
                    bi = i;
                    bj = j;
                }
            }
        }
        // merge bj into bi: average linkage (size-weighted)
        let (ni, nj) = (clusters[bi].len() as f64, clusters[bj].len() as f64);
        for t in 0..m {
            if t != bi && t != bj {
                let v = (d[bi][t] * ni + d[bj][t] * nj) / (ni + nj);
                d[bi][t] = v;
                d[t][bi] = v;
            }
        }
        let moved = clusters.remove(bj);
        clusters[bi].extend(moved);
        d.remove(bj);
        for row in d.iter_mut() {
            row.remove(bj);
        }
    }
    for c in clusters.iter_mut() {
        c.sort();
    }
    clusters.sort_by_key(|c| c[0]);
    let mut lab = vec![0; n];
    for (ci, c) in clusters.iter().enumerate() {
        for &i in c {
            lab[i] = ci;
        }
    }
    lab
}

/// Adjusted Rand index of two labellings of the same items.
pub fn adjusted_rand(a: &[usize], b: &[usize]) -> f64 {
    let n = a.len();
    let ka = a.iter().max().map(|m| m + 1).unwrap_or(0);
    let kb = b.iter().max().map(|m| m + 1).unwrap_or(0);
    let mut t = vec![vec![0u64; kb]; ka];
    for i in 0..n {
        t[a[i]][b[i]] += 1;
    }
    let c2 = |x: u64| (x * x.saturating_sub(1)) as f64 / 2.0;
    let sum_ij: f64 = t.iter().flatten().map(|&x| c2(x)).sum();
    let ai: f64 = t.iter().map(|r| c2(r.iter().sum())).sum();
    let bj: f64 = (0..kb).map(|j| c2(t.iter().map(|r| r[j]).sum())).sum();
    let tot = c2(n as u64);
    let exp = ai * bj / tot;
    let max = 0.5 * (ai + bj);
    if (max - exp).abs() < 1e-12 {
        return 1.0;
    }
    (sum_ij - exp) / (max - exp)
}

/// Exact test of homogeneity of `counts` across `k` arms with equal expected rates, conditional
/// on the total (multinomial; for two arms, the exact binomial). Returns the p-value: the total
/// probability of every table no more probable than the observed one.
pub fn exact_homogeneity_p(counts: &[u64]) -> f64 {
    let k = counts.len();
    let n: u64 = counts.iter().sum();
    if n == 0 || k < 2 {
        return 1.0;
    }
    let lnf = |m: u64| ln_gamma(m as f64 + 1.0);
    let lp = |c: &[u64]| lnf(n) - c.iter().map(|&x| lnf(x)).sum::<f64>() - n as f64 * (k as f64).ln();
    let obs = lp(counts);
    let mut total = 0.0;
    let mut cur = vec![0u64; k];
    fn rec(i: usize, left: u64, cur: &mut Vec<u64>, k: usize, obs: f64, total: &mut f64, lp: &dyn Fn(&[u64]) -> f64) {
        if i == k - 1 {
            cur[i] = left;
            let l = lp(cur);
            if l <= obs + 1e-9 {
                *total += l.exp();
            }
            return;
        }
        for c in 0..=left {
            cur[i] = c;
            rec(i + 1, left - c, cur, k, obs, total, lp);
        }
    }
    rec(0, n, &mut cur, k, obs, &mut total, &lp);
    total.min(1.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn quantile_and_ranks() {
        assert_eq!(quantile(&[1.0, 2.0, 3.0, 4.0, 5.0], 0.5), 3.0);
        assert_eq!(ranks(&[10.0, 30.0, 20.0, 20.0]), vec![1.0, 4.0, 2.5, 2.5]);
    }

    #[test]
    fn spearman_monotone_and_undefined() {
        let x = [1.0, 2.0, 3.0, 4.0];
        assert!((spearman(&x, &[2.0, 5.0, 7.0, 100.0]) - 1.0).abs() < 1e-12);
        assert!(spearman(&x, &[1.0, 1.0, 1.0, 1.0]).is_nan());
    }

    #[test]
    fn t_p_values() {
        // t = 2.0 with 10 df: two-sided p = 0.07339
        assert!((t_two_sided_p(2.0, 10.0) - 0.07339).abs() < 2e-4);
        assert!((t_two_sided_p(0.0, 5.0) - 1.0).abs() < 1e-12);
    }

    #[test]
    fn ols_recovers_a_plane() {
        let x1: Vec<f64> = (0..20).map(|i| i as f64).collect();
        let x2: Vec<f64> = (0..20).map(|i| ((i * 7) % 5) as f64).collect();
        let y: Vec<f64> = (0..20).map(|i| 1.0 + 2.0 * x1[i] - 3.0 * x2[i] + if i % 2 == 0 { 0.01 } else { -0.01 }).collect();
        let (b, p) = ols(&y, &[x1, x2]).unwrap();
        assert!((b[1] - 2.0).abs() < 1e-2 && (b[2] + 3.0).abs() < 1e-2);
        assert!(p[1] < 1e-6);
    }

    #[test]
    fn linkage_and_ari() {
        // two tight groups far apart
        let pts = [0.0, 0.1, 0.2, 10.0, 10.1, 10.3];
        let d: Vec<Vec<f64>> = pts.iter().map(|a| pts.iter().map(|b| (a - b).abs()).collect()).collect();
        let lab = average_linkage(&d, 2);
        assert_eq!(lab, vec![0, 0, 0, 1, 1, 1]);
        assert!((adjusted_rand(&lab, &[1, 1, 1, 0, 0, 0]) - 1.0).abs() < 1e-12);
    }

    #[test]
    fn exact_homogeneity() {
        assert!((exact_homogeneity_p(&[0, 0, 0, 0]) - 1.0).abs() < 1e-12);
        // two arms, 10 vs 0 out of 10: p = 2 * 0.5^10
        assert!((exact_homogeneity_p(&[10, 0]) - 2.0 * 0.5f64.powi(10)).abs() < 1e-9);
        assert!(exact_homogeneity_p(&[3, 2, 3, 2]) > 0.5);
    }
}
