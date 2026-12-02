use holon_kernel_ref::links2::*;

type M = Vec<Vec<[f64; 2]>>;

fn cmat(a: &[Vec<f64>]) -> M {
    a.iter().map(|r| r.iter().map(|&x| [x, 0.0]).collect()).collect()
}

fn mul(a: &M, b: &M) -> M {
    let n = a.len();
    let mut c = vec![vec![[0.0; 2]; n]; n];
    for i in 0..n {
        for k in 0..n {
            let x = a[i][k];
            for j in 0..n {
                let y = b[k][j];
                c[i][j][0] += x[0] * y[0] - x[1] * y[1];
                c[i][j][1] += x[0] * y[1] + x[1] * y[0];
            }
        }
    }
    c
}

fn ident(n: usize) -> M {
    let mut m = vec![vec![[0.0; 2]; n]; n];
    for i in 0..n {
        m[i][i] = [1.0, 0.0];
    }
    m
}

fn u_matrix() -> M {
    let t = tables();
    (0..36).map(|s| (0..36).map(|j| t.prop[s * 36 + j]).collect()).collect()
}

/// exp(-i W) by scaling and squaring with a Taylor series.
fn exp_minus_i(w: &[Vec<f64>]) -> M {
    let n = w.len();
    let frob: f64 = w.iter().flatten().map(|x| x * x).sum::<f64>().sqrt();
    let mut s = 0;
    while frob / (1u64 << s) as f64 > 0.25 {
        s += 1;
    }
    let sc = (1u64 << s) as f64;
    // A = -i W / 2^s
    let a: M = w.iter().map(|r| r.iter().map(|&x| [0.0, -x / sc]).collect()).collect();
    let mut term = ident(n);
    let mut sum = ident(n);
    for k in 1..=24 {
        term = mul(&term, &a);
        for i in 0..n {
            for j in 0..n {
                term[i][j][0] /= k as f64;
                term[i][j][1] /= k as f64;
                sum[i][j][0] += term[i][j][0];
                sum[i][j][1] += term[i][j][1];
            }
        }
    }
    for _ in 0..s {
        sum = mul(&sum, &sum);
    }
    sum
}

fn maxdiff(a: &M, b: &M) -> f64 {
    let mut m = 0.0f64;
    for i in 0..a.len() {
        for j in 0..a.len() {
            m = m.max((a[i][j][0] - b[i][j][0]).abs()).max((a[i][j][1] - b[i][j][1]).abs());
        }
    }
    m
}

#[test]
fn propagator_is_unitary_and_commutes_with_the_casimir() {
    let u = u_matrix();
    let mut worst = 0.0f64;
    for a in 0..36 {
        for b in 0..36 {
            let (mut re, mut im) = (0.0, 0.0);
            for s in 0..36 {
                let x = u[s][a];
                let y = u[s][b];
                re += x[0] * y[0] + x[1] * y[1]; // conj(x) y
                im += x[0] * y[1] - x[1] * y[0];
            }
            let want = if a == b { 1.0 } else { 0.0 };
            worst = worst.max((re - want).abs()).max(im.abs());
        }
    }
    assert!(worst < 1e-12, "U†U - 1: {worst}");
    let c = cmat(&tables().casimir.to_dense());
    let d = maxdiff(&mul(&u, &c), &mul(&c, &u));
    assert!(d < 1e-12, "[U, C]: {d}");
}

#[test]
fn eighth_power_is_the_unit_time_exponential() {
    let u = u_matrix();
    let mut p = u.clone();
    for _ in 0..7 {
        p = mul(&p, &u);
    }
    let e = exp_minus_i(&tables().w.to_dense());
    let d = maxdiff(&p, &e);
    assert!(d < 1e-10, "U^8 vs exp(-iW): {d}");
}

#[test]
fn lowest_eigenvalue_is_links_one() {
    let ch = chain();
    let sp = ch.spectrum(3, 1e-12, 200, false);
    let (vals, _) = jacobi(&tables().w.to_dense());
    assert!((vals[0] - sp.values[0]).abs() < 1e-9, "{} vs {}", vals[0], sp.values[0]);
}

#[test]
fn w_rebuilt_from_the_parts() {
    let ch = chain();
    let wd = ch.dense(&ch.coef_w0());
    // our own construction of every part
    let hop = hop_dense();
    let mass = mass_dense();
    let fl = [flux_dense(0), flux_dense(1), flux_dense(2)];
    let mut worst = 0.0f64;
    for i in 0..36 {
        for j in 0..36 {
            let mut v = 1.0 * hop[i][j] + 0.5 * mass[i][j];
            for n in 0..3 {
                v += fl[n][i][j];
            }
            worst = worst.max((v - wd[i][j]).abs());
        }
    }
    assert!(worst < 1e-12, "W vs parts: {worst}");
    // hop = W - mass - fluxes has no diagonal and entries of magnitude 1 only
    for i in 0..36 {
        for j in 0..36 {
            let mut v = wd[i][j] - 0.5 * mass[i][j];
            for n in 0..3 {
                v -= fl[n][i][j];
            }
            if i == j {
                assert!(v.abs() < 1e-12, "diagonal of hop at {i}: {v}");
            } else {
                assert!(v.abs() < 1e-12 || (v.abs() - 1.0).abs() < 1e-12, "hop entry {v} at ({i},{j})");
            }
        }
    }
    // the same parts against links.rs through its own coefficient selection
    let hop_l = ch.dense(&holon_unify::links::Coef { hop: 1.0, mass: 0.0, elec: 0.0, lam: 0.0 });
    let mass_l = ch.dense(&holon_unify::links::Coef { hop: 0.0, mass: 1.0, elec: 0.0, lam: 0.0 });
    for i in 0..36 {
        for j in 0..36 {
            assert!((hop_l[i][j] - hop[i][j]).abs() < 1e-12);
            assert!((mass_l[i][j] - mass[i][j]).abs() < 1e-12);
        }
    }
    // the total flux L_3·L_3 is the Casimir
    let cd = ch.dense(&ch.coef_casimir());
    let f3 = flux_dense(3);
    for i in 0..36 {
        for j in 0..36 {
            assert!((cd[i][j] - f3[i][j]).abs() < 1e-12, "Casimir vs L_3^2 at ({i},{j})");
        }
    }
    // the table W is the dense W
    let t = tables();
    let back = t.w.to_dense();
    for i in 0..36 {
        for j in 0..36 {
            assert!((back[i][j] - wd[i][j]).abs() < 1e-12);
        }
    }
}

#[test]
fn op_round_trips() {
    let t = tables();
    for op in [&t.w, &t.casimir, &t.site[0], &t.site[3], &t.flux[0], &t.flux[1], &t.flux[2]] {
        let again = Op::from_dense(&op.to_dense());
        assert_eq!(&again, op);
    }
    assert_eq!(t.w.pairs.len(), 84);
    assert_eq!(t.casimir.pairs.len(), 24);
    for w in t.w.pairs.windows(2) {
        assert!((w[0].0, w[0].1) < (w[1].0, w[1].1));
    }
}

#[test]
fn table_bytes_have_the_declared_sizes() {
    let (i, o, p) = table_bytes();
    assert_eq!(i.len(), 1728);
    assert_eq!(o.len(), 9 * 4096);
    assert_eq!(p.len(), 20736);
}

#[test]
fn the_starts_have_the_stated_casimir() {
    let t = tables();
    for (k, want) in [0.0, 0.0, 2.0].iter().enumerate() {
        let c = t.casimir.expect(&t.init[k]);
        assert!((c - want).abs() < 1e-12, "start {k}: Casimir {c}");
        let n: f64 = t.init[k].iter().map(|a| a[0] * a[0] + a[1] * a[1]).sum();
        assert!((n - 1.0).abs() < 1e-15);
    }
}

#[test]
fn conservation_over_64_frames() {
    for (kind, c0) in [(0, 0.0), (1, 0.0), (2, 2.0)] {
        let mut k = Kernel2::new();
        k.init(kind);
        let e0 = k.energy();
        for f in 1..=64u64 {
            let n = k.frame(1);
            assert_eq!(n, 8);
            assert_eq!(k.t(), f);
            assert!((k.norm() - 1.0).abs() <= 1e-11, "norm kind {kind} frame {f}");
            assert!((k.energy() - e0).abs() <= 1e-10, "energy kind {kind} frame {f}");
            assert!((k.casimir() - c0).abs() <= 1e-9, "casimir kind {kind} frame {f}");
        }
    }
}

#[test]
fn zoom2_ends_on_the_straight_state_with_two_rows() {
    let mut s = Kernel2::new();
    s.init(1);
    for _ in 0..64 {
        s.frame(1);
    }
    let mut k = Kernel2::new();
    k.init(1);
    for _ in 0..16 {
        k.frame(1);
    }
    let e16 = k.energy();
    k.set_view(4.0);
    k.frame(32);
    assert_eq!(k.state(), 1);
    assert_eq!(k.mark_count(), 1);
    assert_eq!(k.energy().to_bits(), e16.to_bits());
    assert_eq!(k.norm(), 1.0);
    assert_eq!(k.casimir(), 0.0);
    k.set_view(1.0);
    for _ in 0..16 {
        k.frame(1);
    }
    assert_eq!(k.t(), 64);
    assert_eq!(k.ledger_count(), 2);
    assert_eq!(k.refusals(), 0);
    assert_eq!(k.state_digest(), s.state_digest());
    let l = k.ledger_bytes();
    let q1 = f64::from_le_bytes(l[16..24].try_into().unwrap());
    let q2 = f64::from_le_bytes(l[48..56].try_into().unwrap());
    assert!((q1 - q2).abs() < 1e-10);
    assert_eq!(i64::from_le_bytes(l[0..8].try_into().unwrap()), 16);
    assert_eq!(i64::from_le_bytes(l[32..40].try_into().unwrap()), 48);
}

#[test]
fn refuse2_keeps_the_open_state_and_posts_nothing() {
    let mut s = Kernel2::new();
    s.init(2);
    let mut want = Vec::new();
    for _ in 0..64 {
        s.frame(1);
        want.push(s.state_digest());
    }
    let mut k = Kernel2::new();
    k.init(2);
    let mut got = Vec::new();
    let mut go = |k: &mut Kernel2, got: &mut Vec<u64>| {
        k.frame(1);
        assert_eq!(k.state(), 0);
        assert_eq!(k.mark_count(), 8);
        got.push(k.state_digest());
    };
    for _ in 0..16 {
        go(&mut k, &mut got);
    }
    k.set_view(4.0);
    for _ in 0..8 {
        go(&mut k, &mut got);
    }
    k.set_view(1.0);
    for _ in 0..40 {
        go(&mut k, &mut got);
    }
    assert_eq!(got, want);
    assert_eq!(k.refusals(), 8);
    assert_eq!(k.ledger_count(), 0);
}
