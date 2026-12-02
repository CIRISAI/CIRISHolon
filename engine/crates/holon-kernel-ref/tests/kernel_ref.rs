use holon_kernel_ref::coarse;
use holon_kernel_ref::exact::Exact;
use holon_kernel_ref::Kernel;

fn bits(c: &[[f64; 4]]) -> Vec<u64> {
    c.iter().flat_map(|v| v.iter().map(|x| x.to_bits())).collect()
}

#[test]
fn k2_photon_reaches_t_and_norm_is_constant() {
    let mut k = Kernel::new(1.0);
    let n0 = k.norm().to_bits();
    for f in 1..=300u64 {
        k.frame(1);
        assert_eq!(k.t(), f);
        assert_eq!(k.reach() as u64, f, "photon reach at frame {f}");
        assert_eq!(k.norm().to_bits(), n0, "photon norm bits at frame {f}");
    }
}

#[test]
fn k2_massive_reach_within_cone() {
    let mut k = Kernel::new(0.9);
    for f in 1..=300u64 {
        k.frame(1);
        assert!(k.reach() as u64 <= f);
    }
}

#[test]
fn k3_second_moment_within_two_percent_at_300() {
    let a = 0.9f64;
    let b = (1.0 - a * a).sqrt();
    let mut k = Kernel::new(a);
    for _ in 0..300 {
        k.frame(1);
    }
    let fine = k.second_moment();
    let law = (1.0 - b) * (300.0 * 300.0);
    assert!(((fine - law) / law).abs() < 0.02, "fine {fine} law {law}");
}

#[test]
fn zoom_ledger_and_final_cells_match_straight() {
    for &a in &[1.0f64, 0.9] {
        let mut s = Kernel::new(a);
        for _ in 0..300 {
            s.frame(1);
        }
        let mut k = Kernel::new(a);
        for _ in 0..100 {
            k.frame(1);
        }
        k.set_view(2.0, 300);
        k.frame(50);
        k.set_view(8.0, 75);
        k.frame(50);
        k.set_view(1.0, 601);
        for _ in 0..100 {
            k.frame(1);
        }
        assert_eq!(k.ledger_count(), 2);
        let l = k.ledger_bytes();
        assert_eq!(l.len(), 64);
        let i64_at = |o: usize| i64::from_le_bytes(l[o..o + 8].try_into().unwrap());
        let i32_at = |o: usize| i32::from_le_bytes(l[o..o + 4].try_into().unwrap());
        let f64_at = |o: usize| f64::from_le_bytes(l[o..o + 8].try_into().unwrap());
        assert_eq!((i64_at(0), i32_at(8), i32_at(12)), (100, 0, 1));
        assert_eq!(f64_at(24), 2.0);
        assert_eq!((i64_at(32), i32_at(40), i32_at(44)), (200, 0, 2));
        assert_eq!(f64_at(56), 1.0);
        assert_eq!(k.t(), 300);
        assert_eq!(bits(&k.cells()), bits(&s.cells()));
    }
}

#[test]
fn x1_exact_norm_is_a_power_of_two() {
    let mut e = Exact::new();
    for t in 1..=60u32 {
        e.step();
        assert_eq!(e.t, t);
        assert_eq!(e.norm(), 1i64 << (t + 1));
    }
}

#[test]
fn coarse_bin_mass_totals_one() {
    for &a in &[1.0f64, 0.9, 0.5] {
        let b = (1.0 - a * a).sqrt();
        for &t in &[0u64, 1, 2, 50, 150, 299, 300] {
            for &n in &[2i32, 8] {
                let mut total = 0.0f64;
                let mut p = 0i32;
                while p * n <= 600 {
                    let i0 = p * n;
                    let i1 = (i0 + n - 1).min(600);
                    total += coarse::bin_mass(a, b, t, i0 - 300, i1 - 300);
                    p += 1;
                }
                assert!((total - 1.0).abs() < 1e-12, "a {a} t {t} cpp {n}: {total}");
            }
        }
    }
}
