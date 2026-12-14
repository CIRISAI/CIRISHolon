//! Referee for the arithmetic of `conformance/kernel_spike/SURVEY_RIPPLES.md` and
//! `conformance/omega/FIRST_RIPPLES_NOTE.md` (campaign 117).
//!
//! 1. The frame's eighteen digit kernels. `U(k) = A B C B A` (`walk3::frame_matrix`) is a product of five conditional
//!    hops: `A = exp(-i k1 s_x / 2)` moves half a cell along axis 1 by the sign of `s_x`, `B` half a cell along axis 2
//!    by `s_y`, `C` one cell along axis 3 by `s_z`. Expanding each factor into its two projectors gives one kernel
//!    `K(d)` per displacement `d` (3 x 3 x 2 = 18), with `U(k) = sum_d K(d) exp(-i k . d)`. The test checks that
//!    identity against `frame_matrix` at three momenta, then sums the channel `rho -> sum_d K(d) rho K(d)^dagger`
//!    (position traced out) on the Pauli basis: on frame 0 it is `diag(1, -1/2, -1/4, +1/4)`, and with the axes turned
//!    one place per frame the beat is `diag(1, 1/32, 1/32, 1/32)`.
//! 2. The W-SHARP window's centroid in `ln x`. For the sharp cube, the weight per `d ln x` is
//!    `x^3 <prod_i sinc^2(x n_i / 2)>`, whose mean of `ln x` is `E[ln r]` for `r = |x|` with independent coordinates
//!    of density `sinc^2(x/2) / (2 pi)`. With `phi(t) = E[exp(-t x_1^2)]` in closed form,
//!    `E[ln r] = int_0^inf (exp(-t) - phi(t)^3) / (2 t) dt`.

use holon_closure::walk3::frame_matrix;

type C = (f64, f64);
type M = [[C; 2]; 2];

fn cadd(a: C, b: C) -> C {
    (a.0 + b.0, a.1 + b.1)
}
fn cmul(a: C, b: C) -> C {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
fn conj(a: C) -> C {
    (a.0, -a.1)
}
fn mm(x: &M, y: &M) -> M {
    let mut o = [[(0.0, 0.0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cadd(cmul(x[i][0], y[0][j]), cmul(x[i][1], y[1][j]));
        }
    }
    o
}
fn dag(x: &M) -> M {
    [[conj(x[0][0]), conj(x[1][0])], [conj(x[0][1]), conj(x[1][1])]]
}
fn madd(x: &M, y: &M) -> M {
    let mut o = *x;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cadd(x[i][j], y[i][j]);
        }
    }
    o
}
fn scale(s: C, x: &M) -> M {
    let mut o = *x;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cmul(s, x[i][j]);
        }
    }
    o
}

fn pauli(a: usize) -> M {
    let z = (0.0, 0.0);
    match a {
        0 => [[(1.0, 0.0), z], [z, (1.0, 0.0)]],
        1 => [[z, (1.0, 0.0)], [(1.0, 0.0), z]],
        2 => [[z, (0.0, -1.0)], [(0.0, 1.0), z]],
        _ => [[(1.0, 0.0), z], [z, (-1.0, 0.0)]],
    }
}

/// The projector `(1 + s sigma_axis) / 2`, `axis` in `0..3`.
fn proj(axis: usize, s: f64) -> M {
    scale((0.5, 0.0), &madd(&pauli(0), &scale((s, 0.0), &pauli(axis + 1))))
}

/// The eighteen kernels of frame `r`: axes turned `r` places (axis `a` of frame 0 is axis `(a + r) % 3`).
fn kernels(r: usize) -> Vec<([i32; 3], M)> {
    let ax = [r % 3, (r + 1) % 3, (r + 2) % 3];
    let mut out: Vec<([i32; 3], M)> = Vec::new();
    for m in 0..32u32 {
        let s: Vec<f64> = (0..5).map(|i| if (m >> i) & 1 == 1 { 1.0 } else { -1.0 }).collect();
        // applied first: s[0] (A), then s[1] (B), s[2] (C), s[3] (B), s[4] (A)
        let mut k = proj(ax[0], s[0]);
        k = mm(&proj(ax[1], s[1]), &k);
        k = mm(&proj(ax[2], s[2]), &k);
        k = mm(&proj(ax[1], s[3]), &k);
        k = mm(&proj(ax[0], s[4]), &k);
        // twice the displacement, so half-cells stay integers
        let mut d2 = [0i32; 3];
        d2[ax[0]] = (s[0] + s[4]) as i32;
        d2[ax[1]] = (s[1] + s[3]) as i32;
        d2[ax[2]] = 2 * s[2] as i32;
        match out.iter_mut().find(|(d, _)| *d == d2) {
            Some((_, acc)) => *acc = madd(acc, &k),
            None => out.push((d2, k)),
        }
    }
    out
}

/// The channel on the Pauli basis: `R[i][j] = Tr(s_i sum_d K s_j K^dagger) / 2`.
fn bloch(ks: &[([i32; 3], M)]) -> [[f64; 4]; 4] {
    let mut r = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = (0.0, 0.0);
            for (_, k) in ks {
                let t = mm(&pauli(i), &mm(k, &mm(&pauli(j), &dag(k))));
                acc = cadd(acc, cadd(t[0][0], t[1][1]));
            }
            assert!(acc.1.abs() < 1e-14, "channel not real at ({i},{j}): {}", acc.1);
            r[i][j] = acc.0 / 2.0;
        }
    }
    r
}

fn mul4(a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let mut o = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            for k in 0..4 {
                o[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    o
}

#[test]
fn eighteen_kernels_rebuild_the_frame() {
    let ks = kernels(0);
    assert_eq!(ks.len(), 18);
    for k in [[0.7, 0.4, 1.1], [2.1, -0.9, 0.3], [0.2, 1.3, -2.5]] {
        let mut u = [[(0.0, 0.0); 2]; 2];
        for (d2, kd) in &ks {
            let ph = -(k[0] * d2[0] as f64 + k[1] * d2[1] as f64 + k[2] * d2[2] as f64) / 2.0;
            u = madd(&u, &scale((ph.cos(), ph.sin()), kd));
        }
        let f = frame_matrix(k);
        for i in 0..2 {
            for j in 0..2 {
                assert!((u[i][j].0 - f[i][j].0).abs() < 1e-13 && (u[i][j].1 - f[i][j].1).abs() < 1e-13);
            }
        }
    }
}

#[test]
fn the_frame_channel_contracts_by_half_and_the_beat_by_a_thirty_second() {
    let want = [
        [1.0, -0.5, -0.25, 0.25],
        [1.0, 0.25, -0.5, -0.25],
        [1.0, -0.25, 0.25, -0.5],
    ];
    let mut t = Vec::new();
    for r in 0..3 {
        let b = bloch(&kernels(r));
        for i in 0..4 {
            for j in 0..4 {
                let w = if i == j { want[r][i] } else { 0.0 };
                assert!((b[i][j] - w).abs() < 1e-14, "frame {r} ({i},{j}) = {} want {w}", b[i][j]);
            }
        }
        t.push(b);
    }
    let beat = mul4(&t[2], &mul4(&t[1], &t[0]));
    for i in 0..4 {
        for j in 0..4 {
            let w = if i == j { if i == 0 { 1.0 } else { 1.0 / 32.0 } } else { 0.0 };
            assert!((beat[i][j] - w).abs() < 1e-14);
        }
    }
}

fn erf(z: f64) -> f64 {
    if z > 6.0 {
        return 1.0;
    }
    let (mut term, mut s) = (z, z);
    for n in 1..400 {
        term *= -z * z / n as f64;
        let add = term / (2 * n + 1) as f64;
        s += add;
        if add.abs() < 1e-17 * s.abs() {
            break;
        }
    }
    2.0 / std::f64::consts::PI.sqrt() * s
}

/// `phi(t) = (1 / 2 pi) int sinc^2(x/2) exp(-t x^2) dx`
/// `= (2 / pi) [sqrt(pi t) (exp(-1/(4t)) - 1) + (pi / 2) erf(1 / (2 sqrt t))]`.
fn phi(t: f64) -> f64 {
    let pi = std::f64::consts::PI;
    (2.0 / pi) * ((pi * t).sqrt() * ((-1.0 / (4.0 * t)).exp() - 1.0) + (pi / 2.0) * erf(1.0 / (2.0 * t.sqrt())))
}

#[test]
fn w_sharp_centroid_in_ln_x() {
    // the closed form against a direct quadrature of its integral at t = 0.3
    let t: f64 = 0.3;
    let h: f64 = 1e-3;
    let mut q = 0.0;
    let mut x: f64 = h / 2.0;
    while x < 60.0 {
        q += (1.0 - x.cos()) * (-t * x * x).exp() / (x * x) * h;
        x += h;
    }
    assert!((phi(t) - 2.0 / std::f64::consts::PI * q).abs() < 1e-9);
    // E[ln r] over ln t from -40 to 40
    let h = 1e-3;
    let mut mu = 0.0;
    let mut u = -40.0;
    while u <= 40.0 {
        let t = f64::exp(u);
        mu += ((-t).exp() - phi(t).powi(3)) / 2.0 * h;
        u += h;
    }
    assert!((mu - 1.62547).abs() < 1e-4, "W-SHARP centroid {mu}");
}
