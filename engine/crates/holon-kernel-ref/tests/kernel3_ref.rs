use holon_closure::walk3::{frame_matrix, v_limit, Walk3};
use holon_kernel_ref::exact3::Exact3;
use holon_kernel_ref::kernel3::Kernel3;

#[test]
fn norm_and_reach() {
    let mut k = Kernel3::new();
    for f in 1..=13u64 {
        k.frame(1);
        assert_eq!(k.t(), f);
        assert!((k.norm() - 1.0).abs() < 1e-10, "norm at {f}: {}", k.norm());
        assert_eq!(k.reach() as u64, 2 * f);
    }
}

#[test]
fn v_limit_axes_and_orders_agree() {
    let a = v_limit(32);
    let b = v_limit(64);
    for i in 0..3 {
        assert!((a[i] - b[i]).abs() < 1e-9, "orders differ on axis {i}: {} {}", a[i], b[i]);
        assert!((b[i] - b[0]).abs() < 1e-9, "axes differ: {} {}", b[i], b[0]);
    }
    assert!((b[0] - 0.157947420952838).abs() < 1e-6, "V = {}", b[0]);
}

#[test]
fn frame_matrix_is_unitary_with_the_dispersion() {
    for k in [[0.7, 0.4, 1.1], [2.1, -0.9, 0.3], [0.2, 1.3, -2.5]] {
        let u = frame_matrix(k);
        // U U^dagger = I
        for i in 0..2 {
            for j in 0..2 {
                let mut re = 0.0;
                let mut im = 0.0;
                for l in 0..2 {
                    let (a, b) = u[i][l];
                    let (c, d) = u[j][l]; // conj
                    re += a * c + b * d;
                    im += b * c - a * d;
                }
                let want = if i == j { 1.0 } else { 0.0 };
                assert!((re - want).abs() < 1e-12 && im.abs() < 1e-12);
            }
        }
        let tr = (u[0][0].0 + u[1][1].0) / 2.0;
        let cw = k[0].cos() * k[1].cos() * k[2].cos();
        assert!((tr - cw).abs() < 1e-12, "trace/2 {tr} vs {cw}");
        assert!((u[0][0].1 + u[1][1].1).abs() < 1e-12);
    }
}

#[test]
fn exact_norm_is_2_to_the_8t() {
    let mut e = Exact3::new();
    assert_eq!(e.norm(), 1);
    for t in 1..=7u32 {
        e.step();
        assert_eq!(e.t(), t);
        assert_eq!(e.norm(), 1i64 << (8 * t));
    }
    e.step();
    assert_eq!(e.t(), 7);
}

#[test]
fn float_cells_times_2_28_equal_the_integers_at_frame_7() {
    let mut w = Walk3::new();
    let mut e = Exact3::new();
    for _ in 0..7 {
        w.step();
        e.step();
    }
    let scale = 268435456.0f64;
    for z in 0..32usize {
        for y in 0..32usize {
            for x in 0..32usize {
                let xi = x + 32 * (y + 32 * z);
                let fi = (x + 16) + 64 * ((y + 16) + 64 * (z + 16));
                let f = w.cell(fi);
                let g = e.cells[xi];
                for c in 0..4 {
                    assert_eq!(f[c] * scale, g[c] as f64, "site {x},{y},{z} comp {c}");
                }
            }
        }
    }
}

#[test]
fn zoom3_ends_with_the_straight_cells_and_two_ledger_rows() {
    let mut s = Kernel3::new();
    for _ in 0..13 {
        s.frame(1);
    }
    let mut k = Kernel3::new();
    for _ in 0..5 {
        k.frame(1);
    }
    k.set_view(4.0);
    k.frame(4);
    assert_eq!(k.state(), 1);
    assert_eq!(k.mark_count(), 1);
    k.set_view(1.0);
    for _ in 0..4 {
        k.frame(1);
    }
    assert_eq!(k.t(), 13);
    assert_eq!(k.ledger_count(), 2);
    assert_eq!(k.cells_digest(), s.cells_digest());
}
