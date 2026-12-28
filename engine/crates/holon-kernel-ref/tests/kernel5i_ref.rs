//! I0's first part of S5i (`engine/kernel/briefs/RING.md`, brief 35): the referee's own checks of the ring, read
//! before any other S5i test.
//!
//! (a) `pins5i.json` is what this referee computes; (b) the series are the host's functions, and the part that `P`
//! copies hold is its closed sums; (c) the unit of action and the rigid molecule's constants are the brief's, from
//! moments that this file forms of the nuclei's places; (d) a ring has at least three copies; (e) the springs' kick
//! is minus the slope of the springs' energy; (f) both travels hold the arms and reach the same places; (g) the
//! middle's sums are the centre's own in a known spring; (h) the copy laid for the push and the push's form; (i) the
//! draws have mean 0, variance 1 and a Gaussian's fourth moment, 3.
//!
//! The moments, the closed sums and the forms of (b) to (h) are this file's own arithmetic, with the host's
//! exponential, logarithm and sine.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5i_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::ring5i::{self, *};

const LAW: [f64; 6] = [15.9994, 1.008, 0.9572, 1.5139006545273224, 2625.4996394798254, 0.529177210903];

fn kernel_file(name: &str) -> String {
    let path = format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

fn lawed() -> Ring {
    let mut r = Ring::new();
    assert_eq!(r.i_law(LAW[0], LAW[1], LAW[2], LAW[3], LAW[4], LAW[5]), 0);
    r
}

fn near(a: f64, b: f64, bar: f64, what: &str) {
    assert!((a - b).abs() <= bar * b.abs(), "{what}: {a} against {b}");
}

/// The three moments of a molecule about its centre, least first, from its nine places: this file's own.
fn moments(r: &[f64], mo: f64, mh: f64) -> [f64; 3] {
    let m = [mo, mh, mh];
    let mt = mo + 2.0 * mh;
    let c: Vec<f64> = (0..3).map(|x| (0..3).map(|k| m[k] * r[3 * k + x]).sum::<f64>() / mt).collect();
    // the molecule lies in a plane through its seat's axes: x along the hydrogens, z along the arms' middle line
    let mut i = [0.0; 3];
    for k in 0..3 {
        let d: Vec<f64> = (0..3).map(|x| r[3 * k + x] - c[x]).collect();
        i[0] += m[k] * (d[1] * d[1] + d[2] * d[2]);
        i[1] += m[k] * (d[0] * d[0] + d[2] * d[2]);
        i[2] += m[k] * (d[0] * d[0] + d[1] * d[1]);
    }
    i
}

#[test]
fn a_the_pins_are_what_the_referee_computes() {
    assert!(ring5i::pins() == kernel_file("pins5i.json"), "pins5i.json is another referee's");
    assert!(play() == play(), "the script reads twice the same");
    println!("I0 (a): {} calls", script().len());
}

#[test]
fn b_the_series_and_the_part_of_p_copies() {
    let mut most = 0.0f64;
    for k in 0..2000 {
        let x = -30.0 + 0.031 * k as f64;
        most = most.max((ring5i::exp(x) / x.exp() - 1.0).abs());
        let y = 1e-3 * (1.0 + 7.3 * k as f64);
        most = most.max((ring5i::ln(y) - y.ln()).abs() / y.ln().abs().max(1.0));
        let z = std::f64::consts::FRAC_PI_2 * k as f64 / 2000.0;
        most = most.max((ring5i::sin(z) - z.sin()).abs());
    }
    assert!(most < 4e-15, "a series is {most:e} from the host's");
    // the sum of 1/l_k over a ring is (P^2 - 1)/(12 P^2): the part's first order
    for p in 3..=16 {
        let pf = p as f64;
        let sum: f64 = (1..p).map(|k| 1.0 / mode(k, p)).sum();
        near(sum, (pf * pf - 1.0) / (12.0 * pf * pf), 1e-13, "the sum of the modes' inverses");
        let x = 1e-3;
        near(i_part(x, p, 1), x * x * sum, 1e-5, "the part's first order");
        // this file's own sums
        for x in [0.5, 1.0, 3.0, 5.0] {
            let (mut f, mut e) = (0.0, 0.0);
            for k in 1..p {
                let l = 4.0 * pf * pf * (std::f64::consts::PI * k as f64 / pf).sin().powi(2);
                f += 0.5 * (1.0 + x * x / l).ln();
                e += x * x / (l + x * x);
            }
            near(i_part(x, p, 0), f, 1e-13, "the free energy's part");
            near(i_part(x, p, 1), e, 1e-13, "the energy's part");
        }
    }
    for x in [0.5f64, 1.0, 3.0, 5.0, 12.0] {
        let h = 0.5 * x;
        near(i_all(x, 0), (h.sinh() / h).ln(), 1e-13, "the whole's free energy");
        near(i_all(x, 1), h / h.tanh() - 1.0, 1e-13, "the whole's energy");
    }
    near(i_part(1.0, 4, 0) / i_all(1.0, 0), 0.9322, 1e-4, "what four copies hold at x = 1");
    assert_eq!(i_part(1.0, 2, 0), 0.0, "a ring of two has no part");
    assert_eq!(i_part(1.0, 17, 1), 0.0);
    let held = i_part(1.0, 4, 0) / i_all(1.0, 0);
    println!("I0 (b): the series within {most:.1e}; four copies hold {held:.4} at x = 1");
}

#[test]
fn c_the_unit_of_action_and_the_rigid_constants() {
    let mut r = lawed();
    near(r.hbar, 0.0635078, 1e-6, "the unit of action");
    assert_eq!(r.i_open(3, 1, 240.0, 0.005, 8, 2.0, 1), 0);
    assert_eq!(r.i_seat(5.0), 0);
    let i = moments(&r.a[..9], LAW[0], LAW[1]);
    // the seat's axes: the hydrogens along x, the arms' middle line along z: I about x is I1, about z is I3
    near(r.i1, i[0], 1e-13, "the moment about the hydrogens' line");
    near(r.i2, i[1], 1e-13, "the moment across the plane");
    near(r.i3, i[2], 1e-13, "the moment about the arms' middle line");
    let hq = r.hbar * r.hbar * ACCEL;
    let a1 = 1.0 / i[0] + 1.0 / i[1] + 1.0 / i[2];
    let a2 = i[0] / (i[1] * i[2]) + i[1] / (i[2] * i[0]) + i[2] / (i[0] * i[1]);
    near(r.cs, hq * a1 / 8.0, 1e-13, "the springs' constant of many copies");
    near(r.cc, -hq * (a1 - 0.5 * a2) / 12.0, 1e-13, "the middle's constant");
    near(r.cp, hq * (a1 - 0.25 * a2) / (2.0 * 3.0), 1e-13, "what three copies lack");
    // three copies: the rigid part of a free molecule's springs is hbar^2 A1 / 24
    let rigid = r.i_free() - 6.0 * K_B * 240.0;
    near(rigid, hq * a1 / 24.0, 1e-9, "the rigid part at three copies");
    near(r.i_read(1), 3.0 * K_B * 240.0 + r.cc, 1e-13, "a free molecule read by the middle");
    near(r.ko, LAW[0] * (3.0 * K_B * 240.0 / r.hbar).powi(2) / ACCEL, 1e-13, "the oxygen's spring");
    near(r.mu, 3.0, 0.0, "a copy walks at P times its mass");
    let (hbar, cs, cc) = (r.hbar, r.cs, r.cc);
    println!("I0 (c): hbar {hbar} kJ/mol ps; cs {cs:.5}, cc {cc:.5}, the rigid part at three copies {rigid:.5}");
}

#[test]
fn d_a_ring_has_at_least_three_copies() {
    let mut r = Ring::new();
    assert_eq!(r.i_open(4, 8, 240.0, 0.005, 4, 2.0, 1), -1);
    assert_eq!(r.why, 2, "no law");
    r = lawed();
    for p in [2, 1, 0, -3, 17] {
        assert_eq!(r.i_open(p, 8, 240.0, 0.005, 4, 2.0, 1), -1, "{p} copies");
        assert_eq!(r.why, 1);
        assert_eq!(r.open, 0, "nothing opens");
    }
    for p in [3, 4, 8, 16] {
        assert_eq!(r.i_open(p, 8, 240.0, 0.005, 4, 2.0, 1), 0, "{p} copies");
    }
    assert_eq!(r.i_open(3, 1201, 240.0, 0.005, 4, 2.0, 1), -1);
    assert_eq!(r.why, 3);
    assert_eq!(r.i_open(3, 8, 240.0, 0.005, 5, 2.0, 1), -1);
    assert_eq!(r.why, 4);
    assert_eq!(r.i_open(3, 8, 240.0, 0.005, 4, 0.0, 1), -1);
    assert_eq!(r.why, 4);
    // one copy is no ring: every reading of a ring gives 0.0 on it
    assert_eq!(r.i_one(8, 0.005), 0);
    assert_eq!(r.i_seat(5.0), 0);
    assert_eq!(r.i_read(1), 0.0);
    assert_eq!(r.i_free(), 0.0);
    assert_eq!(r.i_walk(1), -1);
    assert_eq!(r.why, 5);
    println!("I0 (d): two copies, one and none are refused; three open");
}

#[test]
fn e_the_springs_kick_is_the_slope_of_their_energy() {
    let mut r = lawed();
    assert_eq!(r.i_open(5, 3, 240.0, 0.005, 4, 2.0, 9), 0);
    assert_eq!(r.i_seat(5.0), 0);
    assert_eq!(r.i_walk(40), 0);
    let (p, n) = (r.p, r.n);
    let energy = |q: &Ring| q.springs() * (p * n) as f64;
    let mut most = 0.0f64;
    for (s, j) in [(0usize, 0usize), (2, 4), (4, 13), (1, 26), (3, 8)] {
        let h = 1e-5;
        let mut up = r.clone();
        up.r[s][j] += h;
        let mut dn = r.clone();
        dn.r[s][j] -= h;
        let slope = (energy(&up) - energy(&dn)) / (2.0 * h);
        let mut k = r.clone();
        let t = 1e-3;
        k.skick(t);
        let m = if j % 9 >= 3 { LAW[1] } else { LAW[0] };
        let pull = (k.v[s][j] - r.v[s][j]) * (r.mu * m) / (ACCEL * t);
        most = most.max((pull + slope).abs() / slope.abs().max(1.0));
    }
    assert!(most < 1e-7, "the kick is {most:e} from the slope");
    println!("I0 (e): the springs' kick is minus the slope within {most:.1e}");
}

#[test]
fn f_both_travels_hold_the_arms_and_agree() {
    let mut r = lawed();
    assert_eq!(r.i_open(4, 6, 300.0, 0.005, 4, 2.0, 5), 0);
    assert_eq!(r.i_seat(5.0), 0);
    assert_eq!(r.i_well(2.0e4), 0);
    assert_eq!(r.i_walk(30), 0);
    let (mut most, mut apart) = (0.0f64, 0.0f64);
    for s in 0..r.p {
        for i in 0..r.n {
            // the bath's stroke lays velocity along the arms: the hardest travel
            for j in 0..9 {
                r.v[s][9 * i + j] += 3.0 * (((s + 2 * i + j) % 5) as f64 - 2.0);
            }
            let mut a = r.clone();
            let mut b = r.clone();
            a.travel_one(s, i, 0.00125);
            b.glide_one(s, i, 0.00125);
            for (q, w) in [(&a, 1e-11), (&b, 1e-11)] {
                let at = |k: usize, x: usize| q.r[s][9 * i + 3 * k + x];
                let d = |k: usize, l: usize| (0..3).map(|x| (at(k, x) - at(l, x)).powi(2)).sum::<f64>().sqrt();
                let arm = |a: usize, b: usize, len: f64| (d(a, b) / len - 1.0).abs();
                let off = arm(0, 1, LAW[2]).max(arm(0, 2, LAW[2])).max(arm(1, 2, LAW[3]));
                assert!(off < w, "an arm is {off:e} off");
                most = most.max(off);
            }
            for j in 0..9 {
                apart = apart.max((a.r[s][9 * i + j] - b.r[s][9 * i + j]).abs());
                apart = apart.max((a.v[s][9 * i + j] - b.v[s][9 * i + j]).abs() * 0.00125);
            }
        }
    }
    assert!(apart < 1e-11, "the two travels are {apart:e} A apart");
    println!("I0 (f): the arms within {most:.1e}; the two travels {apart:.1e} A apart");
}

#[test]
fn g_the_middles_sums_in_a_known_spring() {
    let mut r = lawed();
    let w2 = 3.0e4;
    assert_eq!(r.i_open(6, 5, 300.0, 0.005, 8, 5.0, 4), 0);
    assert_eq!(r.i_seat(5.0), 0);
    assert_eq!(r.i_well(w2), 0);
    r.i_field();
    assert_eq!(r.i_walk(60), 0);
    let kt = K_B * 300.0;
    let kc = (LAW[0] + 2.0 * LAW[1]) * w2 / ACCEL;
    // the centres' pull against their spread: sum F.(R - mean) = -kc sum |R - mean|^2
    near(r.i_read(4), 1.5 * kt + 0.5 * kc * r.i_read(6), 1e-11, "the centre's part by the middle");
    // the turnings' twist against the nuclei's spread about their centres, right to the second order of the angles
    let (p, n) = (r.p, r.n);
    let m = [LAW[0], LAW[1], LAW[1]];
    let mt = LAW[0] + 2.0 * LAW[1];
    let mut sum = 0.0;
    for i in 0..n {
        let mut d = vec![[[0.0f64; 3]; 3]; p];
        for s in 0..p {
            let at = |x: usize| (0..3).map(|k| m[k] * r.r[s][9 * i + 3 * k + x]).sum::<f64>() / mt;
            let c: Vec<f64> = (0..3).map(at).collect();
            for k in 0..3 {
                for x in 0..3 {
                    d[s][k][x] = r.r[s][9 * i + 3 * k + x] - c[x];
                }
            }
        }
        for k in 0..3 {
            for x in 0..3 {
                let mean: f64 = (0..p).map(|s| d[s][k][x]).sum::<f64>() / p as f64;
                sum += (0..p).map(|s| m[k] * (d[s][k][x] - mean).powi(2)).sum::<f64>();
            }
        }
    }
    let twist = r.mid()[1];
    near(twist, -(w2 / ACCEL) * sum, 0.03, "the twist against the turnings' spread");
    let whole = r.i_read(1);
    let by_the_middle = 3.0 * kt - (r.mid()[0] + twist) / (2.0 * (p * n) as f64) + r.cc;
    near(whole, by_the_middle, 1e-12, "the kinetic energy by the middle");
    let (centre, spread) = (r.i_read(4), -(w2 / ACCEL) * sum);
    println!("I0 (g): the centre's part {centre:.4} kJ/mol; the twist {twist:.4} against {spread:.4}");
}

#[test]
fn h_the_copy_laid_for_the_push() {
    let mut r = lawed();
    assert_eq!(r.i_open(3, 4, 240.0, 0.005, 4, 2.0, 2), 0);
    assert_eq!(r.i_seat(5.0), 0);
    assert_eq!(r.i_walk(10), 0);
    let k = 0.002;
    assert_eq!(r.i_spread(1, k), 1);
    assert_eq!(r.i_spread(3, k), 0, "no fourth copy");
    for i in 0..r.n {
        for x in 0..3 {
            let mid: f64 = (0..3).map(|c| r.r[c][9 * i + x]).sum::<f64>() / 3.0;
            for j in 0..3 {
                let want = r.r[1][9 * i + 3 * j + x] + if x < 2 { k * mid } else { 0.0 };
                near(r.w[9 * i + 3 * j + x], want, 1e-15, "a place laid for the push");
            }
        }
    }
    let (ep, em, rho) = (-55.10, -55.30, 0.93);
    let v = 18.015 * 1.66053907 / rho;
    let push = (2.0 * K_B * 240.0 - (ep - em) / (2.0 * k)) / (2.0 * v) * 1660.53906717;
    near(r.i_push(ep, em, k, rho), push, 1e-12, "the push");
    println!("I0 (h): the push of the script's two energies {:.2} MPa", r.i_push(ep, em, k, rho));
}

#[test]
fn i_the_draws() {
    let mut r = lawed();
    assert_eq!(r.i_open(3, 1, 240.0, 0.005, 4, 2.0, 77), 0);
    let n = 400_000;
    let (mut a, mut b, mut c) = (0.0, 0.0, 0.0);
    for _ in 0..n {
        let x = r.xi();
        a += x;
        b += x * x;
        c += x * x * x * x;
    }
    let (mean, var, fourth) = (a / n as f64, b / n as f64, c / n as f64);
    assert!(mean.abs() < 0.006, "the draws' mean {mean}");
    near(var, 1.0, 0.008, "the draws' variance");
    // a sum of four even draws has 3 - 0.3, and the two widths bring a Gaussian's 3
    near(fourth, 3.0, 0.02, "the draws' fourth moment");
    println!("I0 (i): the draws' mean {mean:.4}, variance {var:.4}, fourth moment {fourth:.3}");
}
