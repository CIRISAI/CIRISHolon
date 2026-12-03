//! Exploration for LORENTZ-1R: the order-`s^0` vertex sums of a list on each image (the photon momentum shifted by `2 pi` on a set
//! of axes), in the Pauli basis, with the walk matrix. No integral.
use holon_unify::lorentz::{C, M2};
use holon_unify::lorentz3::{beat_list, frame_list, vertex_spatial_l, walk_matrix, Sub};

fn pauli(m: M2) -> String {
    let mut out = String::new();
    let names = ["1", "s0", "s1", "s2"];
    for (i, nm) in names.iter().enumerate() {
        let b = if i == 0 { M2::id() } else { M2::sigma(i - 1) };
        let c = b.mul(m).tr();
        let c = C { re: 0.5 * c.re, im: 0.5 * c.im };
        if c.re.abs() > 1e-6 || c.im.abs() > 1e-6 {
            out += &format!(" ({:+.3}{:+.3}i){}", c.re, c.im, nm);
        }
    }
    if out.is_empty() {
        " 0".into()
    } else {
        out
    }
}

fn table(name: &str, list: &[Sub]) {
    println!("== {name}");
    let tp = 2.0 * std::f64::consts::PI;
    let s = 1e-9;
    let n = [0.36, 0.48, 0.8];
    for e in 0..8usize {
        let l = [s * n[0] + tp * (e & 1) as f64, s * n[1] + tp * ((e >> 1) & 1) as f64, s * n[2] + tp * ((e >> 2) & 1) as f64];
        let k = [-l[0], -l[1], -l[2]];
        // out-vertex: photon absorbed, momentum transfer +l onto k (p = k + l = 0)
        let u = walk_matrix(list, k);
        print!("image ({},{},{})  U:{}", e & 1, (e >> 1) & 1, (e >> 2) & 1, pauli(u));
        for a in 0..3 {
            print!("  V{a}:{}", pauli(vertex_spatial_l(list, a, l, k)));
        }
        println!();
    }
}

fn main() {
    table("single frame", &frame_list());
    table("beat P", &beat_list());
}
