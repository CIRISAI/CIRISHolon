use holon_chem::elements::{by_z, NUCLEI};
use holon_kernel_ref::nucleus3::*;

#[test]
fn n2_table_equals_elements_by_bits() {
    let r = rows();
    assert_eq!(r.len(), NUCLEI.len());
    for (row, n) in r.iter().zip(NUCLEI.iter()) {
        let s = by_z(n.z).unwrap();
        assert_eq!(row.z, n.z as i32);
        assert_eq!(row.spin_2, n.spin_2 as i32);
        assert_eq!(row.flags, 1);
        assert_eq!(row.mass_u.to_bits(), s.mass_u.to_bits());
        assert_eq!(row.radius_fm.to_bits(), n.charge_radius_fm.to_bits());
        let digits: String = n.isotope.chars().take_while(|c| c.is_ascii_digit()).collect();
        assert_eq!(row.a, digits.parse::<i32>().unwrap());
    }
    assert_eq!(table_bytes().len(), 384);
}

#[test]
fn n3_sum_rule() {
    let mut k = Kernel3n::new();
    let bands: [(i32, i32, f64, f64); 3] = [(2, 4, 7.07, 7.08), (6, 12, 7.67, 7.69), (8, 16, 7.97, 7.98)];
    for r in rows() {
        assert_eq!(k.assemble(r.z, r.a), 1);
        let b = k.binding();
        let p = k.binding_per_nucleon();
        if r.z == 1 {
            assert_eq!(b.to_bits(), 0.0f64.to_bits());
        }
        if r.z == 6 {
            assert!((b - 92.1617).abs() < 1e-3, "carbon-12 binding {}", b);
        }
        for &(z, a, lo, hi) in &bands {
            if r.z == z && r.a == a {
                assert!(p >= lo && p <= hi, "Z={} per nucleon {}", z, p);
            }
        }
        assert!((0.0..=8.1).contains(&p), "Z={} per nucleon {}", r.z, p);
    }
}

#[test]
fn mark_flags_are_pin_coarse_declared() {
    let mut k = Kernel3n::new();
    assert_eq!(k.frame(1), 0);
    assert_eq!(k.assemble(6, 12), 1);
    assert_eq!(k.frame(1), 1);
    let m = k.marks_bytes();
    assert_eq!(m.len(), 52);
    assert_eq!(m[50], 7);
    assert_eq!(m[48], 7); // kind Sphere
}

#[test]
fn fence_script_ends_at_ten_refusals() {
    let mut k = Kernel3n::new();
    assert_eq!(k.assemble(2, 3), 0);
    assert_eq!((k.z(), k.a()), (-1, -1));
    assert_eq!(k.frame(1), 0);
    assert_eq!(k.assemble(92, 238), 0);
    assert_eq!(k.assemble(6, 12), 1);
    assert_eq!(k.frame(1), 1);
    assert_eq!(k.refusals(), 2);
    k.set_view(0.01);
    for _ in 0..5 {
        k.frame(1);
    }
    assert_eq!(k.refusals(), 7);
    k.set_view(0.5);
    k.frame(1);
    assert_eq!(k.refusals(), 8);
    assert_eq!(k.assemble(1, 1), 1);
    k.frame(1);
    assert_eq!(k.refusals(), 8);
    k.set_view(0.01);
    assert_eq!(k.assemble(6, 13), 0);
    assert_eq!((k.z(), k.a()), (1, 1));
    k.frame(1);
    assert_eq!(k.refusals(), 10);
    assert_eq!(k.ledger_count(), 2);
}
