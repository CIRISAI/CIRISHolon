//! A9b-1 ENCOUNTER-1, gate G4 (HOP-REF): the referee `kept9.rs` (`KeptG::new(9, 1.0)`, the read's turn `PI/60` after
//! every hop) printing its beat quaternion `w(sg, p)` at the 27 box momenta of `Z_3^3`, `p_a = k_a * (4.0 * PI / 3.0)`,
//! `k` an integer triple in {0,1,2}^3 in base-3 order `k0 k1 k2`, for `sg = -1` and `sg = +1`
//! (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`, section 7, G4). One line per (k, sg): `w,<k0k1k2>,<sg>,<q0>,<q1>,<q2>,<q3>`.
use holon_unify::kept9::KeptG;
use std::f64::consts::PI;

fn main() {
    let g = KeptG::new(9, 1.0);
    let pp = 4.0 * PI / 3.0;
    let mut n = 0;
    for idx in 0..27usize {
        let k = [idx / 9, (idx / 3) % 3, idx % 3];
        let p = [k[0] as f64 * pp, k[1] as f64 * pp, k[2] as f64 * pp];
        for sg in [-1.0f64, 1.0] {
            let q = g.w(sg, p);
            println!("w,{}{}{},{},{:.17e},{:.17e},{:.17e},{:.17e}", k[0], k[1], k[2], sg as i32, q[0], q[1], q[2], q[3]);
            n += 1;
        }
    }
    eprintln!("a9b_kept9_box: {n} lines");
}
