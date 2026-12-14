//! Tier LINE's referee (`kernel/SPEC_LINE.md`) on its own: the read's law on an empty mirror (G-LN3's clauses at a
//! subset of its points), the step run backward (G-LN4), one copy only (G-LN5), the clear (G-LN7), the scene's
//! numbers (G-LN8 at `u = 1/8` about `z`), and COPIES' bytes when no line read is made.

use holon_kernel_ref::copies::Copies;
use holon_kernel_ref::line::{Line, CELLS, N};

fn lanes(l: &Line, v: usize) -> Vec<f64> {
    (0..N).flat_map(|i| (0..2).flat_map(move |ln| l.cell(i, v, ln))).collect()
}
fn b(l: &Line, c: usize) -> [f64; 3] {
    let o = l.out_values();
    [o[44 + 3 * c], o[45 + 3 * c], o[46 + 3 * c]]
}
fn n(l: &Line, c: usize) -> f64 {
    let o = l.out_values();
    o[c] + o[3 + c]
}

#[test]
fn law_back_and_one_copy() {
    let mut l = Line::new();
    l.cp_init(4);
    l.cp_frame(2);
    let base = l.memory().to_vec();
    for c in 0..3usize {
        for a in 0..3i32 {
            for &u in &[0.125, 1.7] {
                let mut x = Line::new();
                x.cp_init(4);
                x.cp_frame(2);
                assert_eq!(x.memory(), &base[..]);
                x.ln_clear(c as i32);
                let (b0, n0, l0) = (b(&x, c), n(&x, c), lanes(&x, c));
                let others: Vec<Vec<f64>> = (0..3).filter(|&v| v != c).map(|v| lanes(&x, v)).collect();
                x.ln_now(c as i32, u, a);
                let o = x.out_values();
                let e = (o[53] * o[53]) - (o[54] * o[54]);
                let b1 = b(&x, c);
                for k in 0..3 {
                    let w = if k == a as usize { b0[k] } else { e * b0[k] };
                    assert!((b1[k] - w).abs() <= 2e-12, "c {c} a {a} u {u} k {k}: {} against {w}", b1[k]);
                }
                assert!((n(&x, c) - n0).abs() <= 2e-12);
                for (q, v) in (0..3).filter(|&v| v != c).enumerate() {
                    let now = lanes(&x, v);
                    assert!(now.iter().zip(&others[q]).all(|(p, r)| p.to_bits() == r.to_bits()), "copy {v} moved");
                }
                x.ln_now(c as i32, -u, a);
                let worst = lanes(&x, c).iter().zip(&l0).map(|(p, r)| (p - r).abs()).fold(0.0, f64::max);
                assert!(worst <= 2.5e-15, "back off by {worst}");
            }
        }
    }
}

#[test]
fn clear_and_scene_numbers() {
    let mut x = Line::new();
    x.cp_init(4);
    let before = lanes(&x, 0);
    x.ln_clear(0);
    let after = lanes(&x, 0);
    for (k, (p, r)) in after.iter().zip(&before).enumerate() {
        if (k / 4) % 2 == 1 {
            assert_eq!(p.to_bits(), 0);
        } else {
            assert_eq!(p.to_bits(), r.to_bits());
        }
    }
    let (b0, n0) = (b(&x, 0), n(&x, 0));
    assert_eq!(b0, [0.75, 0.375, 0.25]);
    assert_eq!(n0, 0.875);
    x.ln_now(0, 0.125, 2);
    let (b1, n1) = (b(&x, 0), n(&x, 0));
    let along = b1[2] / n1;
    let across = b1[0].hypot(b1[1]) / n1;
    let want = (0.75f64.hypot(0.375) / 0.875) * (3713.0 / 4225.0);
    assert!((along - 0.25 / 0.875).abs() <= 2e-12);
    assert!((across - want).abs() <= 2e-12, "across {across} against {want}");
    println!("scene: along {along:.6}, across before {:.6}, after {across:.6}", b0[0].hypot(b0[1]) / n0);
}

#[test]
fn copies_bytes_without_a_line_read() {
    for start in 1..=3 {
        let mut l = Line::new();
        let mut c = Copies::new();
        l.cp_init(start);
        c.cp_init(start);
        l.cp_set_read(1, 0.5);
        c.cp_set_read(1, 0.5);
        l.cp_frame(5);
        c.cp_frame(5);
        l.cp_back(2);
        c.cp_back(2);
        assert_eq!(l.memory(), c.memory(), "start {start}");
        let _ = CELLS;
    }
}
