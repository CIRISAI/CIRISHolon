//! C0 of `kernel/briefs/NUCLEUS.md`: the referee of the nucleus from closed sets, against things it does not compute the
//! same way.

use holon_kernel_ref::closed3::*;
use holon_kernel_ref::nucleus3::{rows, Kernel3n, M_N, U_MEV};

#[test]
fn c0_a_words_charge_is_the_closed_form() {
    // `Forced.lean`, `forced_charge`: 6 b + 2 |n| - 6
    let q: Vec<i32> = (0..16).map(|i| Word::at(i).unwrap().charge6()).collect();
    for i in 0..16i32 {
        assert_eq!(q[i as usize], 6 * (i >> 3) + 2 * (i & 7).count_ones() as i32 - 6);
        assert_eq!(Word::at(i).unwrap().number(), i);
    }
    assert!(Word::at(-1).is_none() && Word::at(16).is_none());
    assert_eq!((q.iter().sum::<i32>(), q.iter().map(|x| x * x).sum::<i32>()), (0, 192));
    let sq = |s: [Word; 3]| s.iter().map(|w| w.charge6().pow(2)).sum::<i32>();
    assert_eq!((sq(proton()), sq(neutron())), (36, 24));
    assert_eq!(proton().map(|w| w.number()), [14, 13, 3]);
    assert_eq!(neutron().map(|w| w.number()), [14, 5, 3]);
}

#[test]
fn c0_the_count_is_a_and_the_charge_is_z() {
    for a in 1..=A_MAX {
        for z in [0, 1, a / 2, a] {
            let mut k = Closed3::default();
            assert_eq!(k.nucleus(z, a), 1);
            assert_eq!((k.q6, k.words, k.leptons), (6 * z, 3 * a, z));
            assert_eq!(count(z, a), Some(a));
        }
    }
    assert_eq!((count(0, 0), count(2, 1), count(1, A_MAX + 1), count(-1, 1)), (None, None, None, None));
}

#[test]
fn c0_what_is_left_over_forms_s3s_binding_again() {
    let mut s3 = Kernel3n::new();
    let mut h = Closed3::default();
    h.nucleus(1, 1);
    for r in rows() {
        let mut k = Closed3::default();
        assert_eq!(k.nucleus(r.z, r.a), 1);
        assert_eq!(k.over.to_bits(), (r.mass_u - r.a as f64).to_bits());
        s3.assemble(r.z, r.a);
        let again = (r.z as f64 * h.over + (r.a - r.z) as f64 * (M_N - 1.0) - k.over) * U_MEV;
        let bound = 8.0 * f64::EPSILON / 2.0 * (r.a + 1) as f64 * U_MEV;
        assert!((again - s3.binding()).abs() <= bound, "Z={} {} against {}", r.z, again, s3.binding());
    }
}
