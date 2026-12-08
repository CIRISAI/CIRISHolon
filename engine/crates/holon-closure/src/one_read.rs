//! ONE-READ-1's shared code path (`conformance/omega/ONE_READ1_STAKE.md`, section 5, frozen 2026-12-07).
//!
//! The read is ONE operation: a damping about an axis. Every floor's read goes through this file.
//!
//! - **Kraus form** ([`kraus`]): for a Hermitian generator `A` with `A^2` a projector,
//!   `K0 = I - (1 - sqrt((1 + e)/2)) A^2`, `K1 = sqrt((1 - e)/2) A`.
//!   With `A = n . sigma` the channel is the read about `n` with width `e`; with `A = P_on (n . sigma)` it is
//!   MOVING-READ-1's channel (a) on the plane, with `e = 2 exp(-h) - 1`.
//! - **Bloch form** ([`bloch`]): the Pauli transfer matrix of `kraus(n . sigma, e)`, which equals
//!   `R_n(e) = e I + (1 - e) n n^T` (`held_reads::read_matrix`; `CIRISHolon.Read.read`). It is COMPUTED from the Kraus
//!   form, not written down, so gate G0 (i) compares two independent routes.
//! - **Dilation** ([`dilation`], [`reduce`]): `U = exp(-i theta A (x) sigma_x)` on the system and a fresh bath in `|0>`,
//!   `cos 2 theta = e`; traced over the bath it gives the same `K0`, `K1` (`CIRISHolon.Read.read_mixture`).
//!
//! - **Carrier forms** ([`apply_flavour`], [`apply_sector`]): the same map applied in each carrier's own operation order, so that a
//!   carrier calling it keeps its bits (the flavour vector's `read_vec`; the two-sector state's `readop`). G0 checks each bit for bit
//!   against the copy it replaces and within `1e-15` against [`bloch`].
//! - [`bloch_minus_identity`]: `R_n(e) - I` from the same Kraus form with `beta = 1 - e` given, for rates far below the width.
//!
//! Std only. Nothing here prints.

use crate::held_reads::M3;

/// A complex number as `(re, im)`.
pub type Cx = [f64; 2];

fn cadd(a: Cx, b: Cx) -> Cx {
    [a[0] + b[0], a[1] + b[1]]
}
fn cmul(a: Cx, b: Cx) -> Cx {
    [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}
fn cconj(a: Cx) -> Cx {
    [a[0], -a[1]]
}
fn cscale(a: Cx, s: f64) -> Cx {
    [a[0] * s, a[1] * s]
}

/// A dense complex square matrix, row-major.
#[derive(Clone, Debug, PartialEq)]
pub struct CMat {
    pub n: usize,
    pub a: Vec<Cx>,
}

impl CMat {
    pub fn zeros(n: usize) -> CMat {
        CMat { n, a: vec![[0.0, 0.0]; n * n] }
    }
    pub fn identity(n: usize) -> CMat {
        let mut m = CMat::zeros(n);
        for i in 0..n {
            m.a[i * n + i] = [1.0, 0.0];
        }
        m
    }
    pub fn at(&self, i: usize, j: usize) -> Cx {
        self.a[i * self.n + j]
    }
    pub fn set(&mut self, i: usize, j: usize, v: Cx) {
        self.a[i * self.n + j] = v;
    }
    pub fn mul(&self, o: &CMat) -> CMat {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut r = CMat::zeros(n);
        for i in 0..n {
            for k in 0..n {
                let x = self.a[i * n + k];
                if x == [0.0, 0.0] {
                    continue;
                }
                for j in 0..n {
                    r.a[i * n + j] = cadd(r.a[i * n + j], cmul(x, o.a[k * n + j]));
                }
            }
        }
        r
    }
    pub fn dag(&self) -> CMat {
        let n = self.n;
        let mut r = CMat::zeros(n);
        for i in 0..n {
            for j in 0..n {
                r.a[j * n + i] = cconj(self.a[i * n + j]);
            }
        }
        r
    }
    /// Entrywise complex conjugate: `Theta X Theta^-1` for `Theta = K` in this basis.
    pub fn conj(&self) -> CMat {
        CMat { n: self.n, a: self.a.iter().map(|x| cconj(*x)).collect() }
    }
    pub fn add(&self, o: &CMat) -> CMat {
        CMat { n: self.n, a: self.a.iter().zip(&o.a).map(|(x, y)| cadd(*x, *y)).collect() }
    }
    pub fn scale(&self, s: Cx) -> CMat {
        CMat { n: self.n, a: self.a.iter().map(|x| cmul(*x, s)).collect() }
    }
    pub fn trace(&self) -> Cx {
        (0..self.n).fold([0.0, 0.0], |acc, i| cadd(acc, self.a[i * self.n + i]))
    }
    /// Largest entrywise modulus of `self - o`.
    pub fn max_diff(&self, o: &CMat) -> f64 {
        self.a.iter().zip(&o.a).map(|(x, y)| ((x[0] - y[0]).powi(2) + (x[1] - y[1]).powi(2)).sqrt()).fold(0.0, f64::max)
    }
}

/// `n . sigma` for a real unit vector (any `n`; the T-odd part is `n[1]`).
pub fn pauli_dot(n: [f64; 3]) -> CMat {
    CMat { n: 2, a: vec![[n[2], 0.0], [n[0], -n[1]], [n[0], n[1]], [-n[2], 0.0]] }
}

/// Why [`kraus`] refused.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Refusal {
    /// `e` outside `[0, 1]`.
    Width,
    /// `A` is not Hermitian within `1e-12`.
    NotHermitian,
    /// `A^2` is not a projector within `1e-12`.
    NotProjectorSquare,
}

/// The tolerance of [`kraus`]'s checks on the generator.
pub const GENERATOR_TOL: f64 = 1e-12;

/// THE READ, Kraus form: `K0 = I - (1 - sqrt((1 + e)/2)) A^2`, `K1 = sqrt((1 - e)/2) A`.
pub fn kraus(a: &CMat, e: f64) -> Result<[CMat; 2], Refusal> {
    if !(0.0..=1.0).contains(&e) {
        return Err(Refusal::Width);
    }
    if a.max_diff(&a.dag()) > GENERATOR_TOL {
        return Err(Refusal::NotHermitian);
    }
    let a2 = a.mul(a);
    if a2.mul(&a2).max_diff(&a2) > GENERATOR_TOL {
        return Err(Refusal::NotProjectorSquare);
    }
    let c0 = 1.0 - ((1.0 + e) / 2.0).sqrt();
    let k0 = CMat::identity(a.n).add(&a2.scale([-c0, 0.0]));
    let k1 = a.scale([((1.0 - e) / 2.0).sqrt(), 0.0]);
    Ok([k0, k1])
}

/// The channel of a Kraus pair on a density matrix: `K0 rho K0^dag + K1 rho K1^dag`.
pub fn apply(k: &[CMat; 2], rho: &CMat) -> CMat {
    let a = k[0].mul(rho).mul(&k[0].dag());
    let b = k[1].mul(rho).mul(&k[1].dag());
    a.add(&b)
}

/// THE READ, Bloch form: the Pauli transfer matrix `B_ij = (1/2) Re Tr(sigma_i Phi(sigma_j))` of `kraus(n . sigma, e)`.
/// Panics only if `kraus` refuses (a non-unit `n` or `e` outside `[0, 1]`).
pub fn bloch(n: [f64; 3], e: f64) -> M3 {
    let k = kraus(&pauli_dot(n), e).expect("one_read::bloch: kraus refused the axis or the width");
    let units = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let mut b = [[0.0; 3]; 3];
    for j in 0..3 {
        let out = apply(&k, &pauli_dot(units[j]));
        for i in 0..3 {
            b[i][j] = 0.5 * pauli_dot(units[i]).mul(&out).trace()[0];
        }
    }
    b
}


/// THE READ, Bloch form minus the identity, from the Kraus form with the width given as `beta = 1 - e` (so a narrow read keeps its
/// digits): `Phi(sigma_j) - sigma_j = (K0^2 - 1) sigma_j + K1 sigma_j K1^dag` with `K0^2 - 1 = -beta/2` and `K1 = sqrt(beta/2) n . sigma`,
/// which is `-beta (I - n n^T)` (`R_n(e) - I`). For carriers that must resolve rates far below the width (G9's approach to the origin).
pub fn bloch_minus_identity(n: [f64; 3], beta: f64) -> M3 {
    assert!((0.0..=1.0).contains(&beta), "one_read::bloch_minus_identity: beta outside [0, 1]");
    let a = pauli_dot(n);
    assert!(a.mul(&a).max_diff(&CMat::identity(2)) <= GENERATOR_TOL, "one_read::bloch_minus_identity: n is not a unit axis");
    let k1 = a.scale([(beta / 2.0).sqrt(), 0.0]);
    let units = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    let mut d = [[0.0; 3]; 3];
    for j in 0..3 {
        let sj = pauli_dot(units[j]);
        let out = sj.scale([-beta / 2.0, 0.0]).add(&k1.mul(&sj).mul(&k1.dag()));
        for i in 0..3 {
            d[i][j] = 0.5 * pauli_dot(units[i]).mul(&out).trace()[0];
        }
    }
    d
}

/// THE READ on a flavour vector, in the carrier's own operation order (`held_reads::read_vec`'s, so a carrier that calls it keeps its
/// bits): the kept part `n (f . n)` is formed once and the read multiplies only what lies across it, `f -> n d + e (f - n d)`.
/// Its map is `bloch(n, e)` (G0 (ii) checks both: bit for bit against `read_vec`, and against `bloch` within `1e-15`).
pub fn apply_flavour(f: &mut [f64; 3], n: &[f64; 3], e: f64) {
    let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
    for q in 0..3 {
        f[q] = n[q] * d + e * (f[q] - n[q] * d);
    }
}

/// THE READ on a two-sector state `y = (A, B, X)` (the `(p, perp)` density matrix), in the carrier's own operation order
/// (`two_sector::sector_walk`'s `readop`): the damped component `c = m . u` along `m = (x: c2, z: s2)` is formed once and the read
/// adds `(e - 1) c` along it, leaving every bit of the kept part alone. Its map on `u = (X, 0, (A - B)/2)` is `bloch(n, e)` with
/// `n = (s2, 0, -c2)` on states with no `y` part. Because the kept part is never rewritten, the exact rows the stake stakes on this
/// carrier (G2's offset-1 equality, G3's A4, G7's `p` edges) hold bit for bit, as the record's own instrument makes them.
pub fn apply_sector(y: &mut [f64; 3], s2: f64, c2: f64, e: f64) {
    let vec3 = [s2, -s2, c2];
    let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
    let f = (e - 1.0) * c;
    for j in 0..3 {
        y[j] += f * vec3[j];
    }
}

/// The read on a Bloch vector through the Bloch form.
pub fn read_bloch(b: &M3, f: [f64; 3]) -> [f64; 3] {
    [0, 1, 2].map(|i| b[i][0] * f[0] + b[i][1] * f[1] + b[i][2] * f[2])
}

/// The dilation `U = exp(-i theta A (x) sigma_x)` on system (x) bath, index `2 i + k` (system `i`, bath `k`), for `A^2` a projector:
/// `U = I - (1 - cos theta) (A^2 (x) I) - i sin theta (A (x) sigma_x)`.
pub fn dilation(a: &CMat, theta: f64) -> CMat {
    let n = a.n;
    let a2 = a.mul(a);
    let (c, s) = (theta.cos(), theta.sin());
    let mut u = CMat::identity(2 * n);
    for i in 0..n {
        for j in 0..n {
            for k in 0..2 {
                for l in 0..2 {
                    let mut v = u.at(2 * i + k, 2 * j + l);
                    if k == l {
                        v = cadd(v, cscale(a2.at(i, j), -(1.0 - c)));
                    } else {
                        v = cadd(v, cmul([0.0, -s], a.at(i, j)));
                    }
                    u.set(2 * i + k, 2 * j + l, v);
                }
            }
        }
    }
    u
}

/// `U (rho (x) |0><0|) U^dag`, the bath traced.
pub fn reduce(u: &CMat, rho: &CMat) -> CMat {
    let n = rho.n;
    let mut big = CMat::zeros(2 * n);
    for i in 0..n {
        for j in 0..n {
            big.set(2 * i, 2 * j, rho.at(i, j));
        }
    }
    let o = u.mul(&big).mul(&u.dag());
    let mut r = CMat::zeros(n);
    for i in 0..n {
        for j in 0..n {
            r.set(i, j, cadd(o.at(2 * i, 2 * j), o.at(2 * i + 1, 2 * j + 1)));
        }
    }
    r
}

/// G0 (ii)'s handle on `held_reads::read_vec`, which is crate-private: the inline copy, called as it stands.
pub fn inline_read_vec(f: &mut [f64; 3], n: &[f64; 3], e: f64) {
    crate::held_reads::read_vec(f, n, e)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::held_reads::read_matrix;

    #[test]
    fn bloch_is_read_matrix() {
        let n = [0.6, 0.0, 0.8];
        let (b, r) = (bloch(n, 0.37), read_matrix(n, 0.37));
        for i in 0..3 {
            for j in 0..3 {
                assert!((b[i][j] - r[i][j]).abs() < 1e-15);
            }
        }
    }

    #[test]
    fn kraus_refuses() {
        assert_eq!(kraus(&pauli_dot([0.6, 0.0, 0.8]), 1.5).err(), Some(Refusal::Width));
        assert_eq!(kraus(&pauli_dot([1.0, 0.0, 1.0]), 0.5).err(), Some(Refusal::NotProjectorSquare));
    }

    #[test]
    fn dilation_reduces_to_kraus() {
        let a = pauli_dot([0.0, 0.6, 0.8]);
        let th = 0.41f64;
        let mut rho = CMat::zeros(2);
        rho.a = vec![[0.7, 0.0], [0.1, -0.2], [0.1, 0.2], [0.3, 0.0]];
        let d = reduce(&dilation(&a, th), &rho);
        let k = apply(&kraus(&a, (2.0 * th).cos()).unwrap(), &rho);
        assert!(d.max_diff(&k) < 1e-15);
    }
}
