//! The walk in three axes (`engine/kernel/SPEC_S1.md` sections 1, 2 and 5): a two-component
//! complex spinor on a periodic 64^3 lattice of half-cells, one frame `S_1 S_2 S_3(2) S_2 S_1`.
//!
//! This is the referee for the hand-written kernel: every sum is left to right over the site
//! index, every formula is the SPEC's as written, nothing is fused, nothing runs in parallel.
//! In momentum space a frame is `U(k) = A B C B A` ([`frame_matrix`]) with
//! `cos w = cos k1 cos k2 cos k3`, and the second moment per frame squared tends to
//! `V = int (dw/dk_a)^2 d^3k / (2 pi)^3` ([`v_limit`]; an independent review found
//! 0.157947420952838 on every axis).

/// Half-cells per axis.
pub const L: usize = 64;
/// Sites.
pub const N: usize = L * L * L;
/// Centre coordinate on each axis.
pub const C: i32 = 32;
const STRIDE: [usize; 3] = [1, 64, 4096];

/// Four f64 per site: `u_re, u_im, d_re, d_im`; site `(x, y, z)` is `x + 64 (y + 64 z)`.
pub struct Walk3 {
    cells: Vec<f64>,
    scratch: Vec<f64>,
    t: u64,
    /// SPEC_S1P: run the beat with the axes cycled (false: S1's frame).
    pub cycle: bool,
}

impl Default for Walk3 {
    fn default() -> Self {
        Walk3::new()
    }
}

impl Walk3 {
    /// Every site zero; the centre has `u = (1, 0)`.
    pub fn new() -> Walk3 {
        let mut cells = vec![0.0f64; 4 * N];
        let c = 32 + 64 * (32 + 64 * 32);
        cells[4 * c] = 1.0;
        Walk3 { cells, scratch: vec![0.0f64; 4 * N], t: 0, cycle: false }
    }

    /// A walk in a GIVEN state (`4 N` f64, site `i` at `4 i ..`; the frame count `t`; `cycle`): the referee of kernel tier D1 pokes a state the scene never
    /// reaches by stepping (`holon-kernel-ref` `d1::poke_cells`). Nothing in the scene calls it.
    pub fn from_cells(cells: Vec<f64>, t: u64, cycle: bool) -> Walk3 {
        assert_eq!(cells.len(), 4 * N, "a walk has 4 N f64");
        Walk3 { cells, scratch: vec![0.0f64; 4 * N], t, cycle }
    }

    /// One sub-step `S_axis(n)`: `+` part moves `+n` half-cells, `-` part `-n`.
    fn sub(&mut self, axis: usize, n: usize) {
        let s = STRIDE[axis];
        let sh = 6 * axis;
        for i in 0..N {
            let c = (i >> sh) & 63;
            let base = i - c * s;
            let mi = base + ((c + 64 - n) & 63) * s;
            let pi = base + ((c + n) & 63) * s;
            let m = &self.cells[4 * mi..4 * mi + 4];
            let p = &self.cells[4 * pi..4 * pi + 4];
            let mut o = [0.0f64; 4];
            match axis {
                0 => {
                    for j in 0..2 {
                        let t1 = m[j] + m[j + 2];
                        let t2 = p[j] - p[j + 2];
                        o[j] = 0.5 * (t1 + t2);
                        o[j + 2] = 0.5 * (t1 - t2);
                    }
                }
                1 => {
                    let p_re = m[0] + m[3];
                    let p_im = m[1] - m[2];
                    let q_re = p[0] - p[3];
                    let q_im = p[1] + p[2];
                    o[0] = 0.5 * (p_re + q_re);
                    o[1] = 0.5 * (p_im + q_im);
                    o[2] = 0.5 * (q_im - p_im);
                    o[3] = 0.5 * (p_re - q_re);
                }
                _ => {
                    o = [m[0], m[1], p[2], p[3]];
                }
            }
            self.scratch[4 * i..4 * i + 4].copy_from_slice(&o);
        }
        // SCRATCH copied to CELLS: a swap leaves CELLS bit-identical to that copy
        std::mem::swap(&mut self.cells, &mut self.scratch);
    }

    /// One frame, then `t += 1`. `cycle = false`: `S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)`. `cycle = true`
    /// (SPEC_S1P section 1): by `r = t mod 3` before the frame, `r = 0` as above;
    /// `r = 1`: `S_2(1) S_3(1) S_1(2) S_3(1) S_2(1)`; `r = 2`: `S_3(1) S_1(1) S_2(2) S_1(1) S_3(1)`.
    pub fn step(&mut self) {
        let r = if self.cycle { self.t % 3 } else { 0 };
        match r {
            0 => {
                self.sub(0, 1);
                self.sub(1, 1);
                self.sub(2, 2);
                self.sub(1, 1);
                self.sub(0, 1);
            }
            1 => {
                self.sub(1, 1);
                self.sub(2, 1);
                self.sub(0, 2);
                self.sub(2, 1);
                self.sub(1, 1);
            }
            _ => {
                self.sub(2, 1);
                self.sub(0, 1);
                self.sub(1, 2);
                self.sub(0, 1);
                self.sub(2, 1);
            }
        }
        self.t += 1;
    }

    pub fn frames(&self) -> u64 {
        self.t
    }

    /// Site `i`: `[u_re, u_im, d_re, d_im]`.
    pub fn cell(&self, i: usize) -> [f64; 4] {
        [self.cells[4 * i], self.cells[4 * i + 1], self.cells[4 * i + 2], self.cells[4 * i + 3]]
    }

    /// The 8 388 608 bytes of the cells, each f64 little-endian, in site order.
    pub fn cells_bytes(&self) -> Vec<u8> {
        let mut out = Vec::with_capacity(self.cells.len() * 8);
        for v in &self.cells {
            out.extend_from_slice(&v.to_le_bytes());
        }
        out
    }

    #[inline]
    fn rho(&self, i: usize) -> f64 {
        let c = &self.cells[4 * i..4 * i + 4];
        ((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3]
    }

    /// `sum rho`, left to right from `0.0`.
    pub fn norm(&self) -> f64 {
        let mut s = 0.0f64;
        for i in 0..N {
            s += self.rho(i);
        }
        s
    }

    /// `sum f64(c_a - 32)^2 * rho` in half-cells squared, left to right from `0.0`.
    pub fn m2(&self, axis: usize) -> f64 {
        let sh = 6 * axis;
        let mut s = 0.0f64;
        for i in 0..N {
            let f = (((i >> sh) & 63) as i32 - C) as f64;
            s += (f * f) * self.rho(i);
        }
        s
    }

    /// The largest `|c_a - 32|` over the three axes and all sites with any of the four values nonzero.
    pub fn reach(&self) -> i32 {
        let mut r = 0i32;
        for i in 0..N {
            let c = &self.cells[4 * i..4 * i + 4];
            if c[0] != 0.0 || c[1] != 0.0 || c[2] != 0.0 || c[3] != 0.0 {
                for a in 0..3 {
                    let d = (((i >> (6 * a)) & 63) as i32 - C).abs();
                    if d > r {
                        r = d;
                    }
                }
            }
        }
        r
    }
}

type Cx = (f64, f64);
type M2 = [[Cx; 2]; 2];

fn cmul(a: Cx, b: Cx) -> Cx {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}

fn mmul(x: &M2, y: &M2) -> M2 {
    let mut o = [[(0.0, 0.0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            let mut re = 0.0;
            let mut im = 0.0;
            for k in 0..2 {
                let p = cmul(x[i][k], y[k][j]);
                re += p.0;
                im += p.1;
            }
            o[i][j] = (re, im);
        }
    }
    o
}

/// `U(k) = A B C B A` from 2x2 complex products, `k` per cell:
/// `A = exp(-i k1 s1 / 2)`, `B = exp(-i k2 s2 / 2)`, `C = exp(-i k3 s3)`.
pub fn frame_matrix(k: [f64; 3]) -> [[(f64, f64); 2]; 2] {
    let (ca, sa) = ((k[0] / 2.0).cos(), (k[0] / 2.0).sin());
    let (cb, sb) = ((k[1] / 2.0).cos(), (k[1] / 2.0).sin());
    let a: M2 = [[(ca, 0.0), (0.0, -sa)], [(0.0, -sa), (ca, 0.0)]];
    let b: M2 = [[(cb, 0.0), (-sb, 0.0)], [(sb, 0.0), (cb, 0.0)]];
    let c: M2 = [[(k[2].cos(), -k[2].sin()), (0.0, 0.0)], [(0.0, 0.0), (k[2].cos(), k[2].sin())]];
    let ab = mmul(&a, &b);
    let abc = mmul(&ab, &c);
    let abcb = mmul(&abc, &b);
    mmul(&abcb, &a)
}

/// Gauss-Legendre nodes and weights on `[-1, 1]` by Newton iteration.
fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let nf = n as f64;
    let mut xs = Vec::with_capacity(n);
    let mut ws = Vec::with_capacity(n);
    let leg = |x: f64| -> (f64, f64) {
        let (mut p0, mut p1) = (1.0f64, x);
        for k in 2..=n {
            let kf = k as f64;
            let p2 = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
            p0 = p1;
            p1 = p2;
        }
        (p1, nf * (x * p1 - p0) / (x * x - 1.0))
    };
    for i in 0..n {
        let mut x = (std::f64::consts::PI * (i as f64 + 0.75) / (nf + 0.5)).cos();
        for _ in 0..100 {
            let (p, dp) = leg(x);
            let dx = p / dp;
            x -= dx;
            if dx.abs() < 1e-16 {
                break;
            }
        }
        let (_, dp) = leg(x);
        xs.push(x);
        ws.push(2.0 / ((1.0 - x * x) * dp * dp));
    }
    (xs, ws)
}

/// `(dw/dk_a)^2 = (sin k_a prod_{b != a} cos k_b)^2 / sin^2 w`, with `1 - cos w` summed from
/// positive terms so no digits cancel near the origin.
fn dw2(k: [f64; 3], a: usize) -> f64 {
    let c = [k[0].cos(), k[1].cos(), k[2].cos()];
    let mut num = k[a].sin();
    for b in 0..3 {
        if b != a {
            num *= c[b];
        }
    }
    let h = |x: f64| {
        let s = (x / 2.0).sin();
        2.0 * s * s
    };
    let om1 = h(k[0]) + c[0] * h(k[1]) + (c[0] * c[1]) * h(k[2]);
    let x = c[0] * c[1] * c[2];
    let den = om1 * (1.0 + x);
    (num * num) / den
}

/// `V_a = int (dw/dk_a)^2 d^3k / (2 pi)^3` in cells squared per frame squared, for each axis, by
/// tensor Gauss-Legendre of `order` nodes per direction. The integrand is even in each `k` and
/// unchanged by `k -> pi - k`, so the zone is `64` times the octant `[0, pi/2]^3`. The octant is
/// split into three pyramids on the largest coordinate `s`, the other two being `s u` and `s v`
/// (Jacobian `s^2`), which makes the integrand analytic at the corner where `sin w = 0` and
/// `dw/dk` is only homogeneous; even-order node sets never sit on it. A reviewer's independent
/// value is 0.157947420952838 on all three axes.
pub fn v_limit(order: usize) -> [f64; 3] {
    let n = order.max(2);
    let (xs, ws) = gauss_legendre(n);
    let q = std::f64::consts::FRAC_PI_4;
    let mut out = [0.0f64; 3];
    for a in 0..3 {
        let mut total = 0.0f64;
        for pyr in 0..3 {
            let mut others = [0usize; 2];
            let mut m = 0;
            for j in 0..3 {
                if j != pyr {
                    others[m] = j;
                    m += 1;
                }
            }
            for i in 0..n {
                let s = q * (1.0 + xs[i]);
                let wsn = q * ws[i] * (s * s);
                for j in 0..n {
                    let u = 0.5 * (1.0 + xs[j]);
                    for l in 0..n {
                        let v = 0.5 * (1.0 + xs[l]);
                        let mut k = [0.0f64; 3];
                        k[pyr] = s;
                        k[others[0]] = s * u;
                        k[others[1]] = s * v;
                        total += (wsn * (0.5 * ws[j]) * (0.5 * ws[l])) * dw2(k, a);
                    }
                }
            }
        }
        let pi = std::f64::consts::PI;
        out[a] = total * (8.0 / (pi * pi * pi));
    }
    out
}

/// `exp(-i theta sigma_axis)` for `axis` 0, 1, 2 (sigma_1, sigma_2, sigma_3), as the matrices of
/// [`frame_matrix`]: `A` (axis 0), `B` (axis 1), `C` (axis 2).
fn rot(axis: usize, theta: f64) -> M2 {
    let (c, s) = (theta.cos(), theta.sin());
    match axis {
        0 => [[(c, 0.0), (0.0, -s)], [(0.0, -s), (c, 0.0)]],
        1 => [[(c, 0.0), (-s, 0.0)], [(s, 0.0), (c, 0.0)]],
        _ => [[(c, -s), (0.0, 0.0)], [(0.0, 0.0), (c, s)]],
    }
}

/// `F(a, b, c) = A_a B_b C_c B_b A_a` (axes 0-based): half angle `k/2` on the outer four factors, the
/// full `k` on the middle one.
fn frame_abc(k: [f64; 3], a: usize, b: usize, c: usize) -> M2 {
    let ra = rot(a, k[a] / 2.0);
    let rb = rot(b, k[b] / 2.0);
    let rc = rot(c, k[c]);
    let ab = mmul(&ra, &rb);
    let abc = mmul(&ab, &rc);
    let abcb = mmul(&abc, &rb);
    mmul(&abcb, &ra)
}

/// `s_P`, half the trace of `P(k) = F(3,1,2) F(2,3,1) F(1,2,3)`: `cos omega_P = s_P`.
pub fn beat_p_s(k: [f64; 3]) -> f64 {
    let f123 = frame_abc(k, 0, 1, 2);
    let f231 = frame_abc(k, 1, 2, 0);
    let f312 = frame_abc(k, 2, 0, 1);
    let p = mmul(&mmul(&f312, &f231), &f123);
    0.5 * (p[0][0].0 + p[1][1].0)
}

fn omega_p(k: [f64; 3]) -> f64 {
    beat_p_s(k).clamp(-1.0, 1.0).acos()
}

/// `VP_a = (1/9) x mean over the zone of (d omega_P / d k_a)^2` (SPEC_S1P section 2), cells squared per
/// frame squared: midpoint rule on `n^3` points `k_a = 2 pi (j_a + 1/2) / n`, `d omega_P / d k_a` by a
/// central difference of step `1e-5`. Summed `j_1` outer to `j_3` inner, single-threaded.
pub fn vp_limit(n: usize) -> [f64; 3] {
    let h = 1e-5f64;
    let tp = 2.0 * std::f64::consts::PI;
    let nf = n as f64;
    let mut tot = [0.0f64; 3];
    for j1 in 0..n {
        let k1 = tp * (j1 as f64 + 0.5) / nf;
        for j2 in 0..n {
            let k2 = tp * (j2 as f64 + 0.5) / nf;
            for j3 in 0..n {
                let k3 = tp * (j3 as f64 + 0.5) / nf;
                let k = [k1, k2, k3];
                for a in 0..3 {
                    let mut kp = k;
                    let mut km = k;
                    kp[a] += h;
                    km[a] -= h;
                    let d = (omega_p(kp) - omega_p(km)) / (2.0 * h);
                    tot[a] += d * d;
                }
            }
        }
    }
    let pts = nf * nf * nf;
    [tot[0] / pts / 9.0, tot[1] / pts / 9.0, tot[2] / pts / 9.0]
}
