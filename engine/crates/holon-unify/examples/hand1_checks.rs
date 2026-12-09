//! HAND-1 (`conformance/unify/HAND1_STAKE.md`): the referee's pointwise checks. No integral over the zone is taken here and no value of
//! `Z_E`, `Z_B` or `delta_gamma` is computed: G-H0 (symmetries of the beat's integrand), G-H1b (three equal frames against the single
//! frame, state by state), G-H2 (Ward), the single frame against `lorentz.rs`, and the pointwise parts of plants P-H1, P-H3 and P-H8.
use holon_unify::lorentz::{self, Field, Opts, M2};
use holon_unify::lorentz3::*;

struct Lcg(u64);
impl Lcg {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / ((1u64 << 53) as f64)
    }
    fn k(&mut self) -> [f64; 3] {
        let p = std::f64::consts::PI;
        [(2.0 * self.next() - 1.0) * p, (2.0 * self.next() - 1.0) * p, (2.0 * self.next() - 1.0) * p]
    }
}

const FIELDS: [FieldL; 4] = [FieldL::Phi, FieldL::A(0), FieldL::A(1), FieldL::A(2)];

fn qvec(axis: usize, q: f64) -> [f64; 3] {
    let mut v = [0.0; 3];
    v[axis] = q;
    v
}

fn main() {
    let none = PolPlant::default();
    let (beat, rev, triple, control, frame) = (beat_list(), beat_rev_list(), triple_list(), control_list(), frame_list());
    let mut red = 0;

    // the single frame through the list code against lorentz.rs
    let mut r = Lcg(1);
    let o = Opts::default();
    let mut worst = 0.0f64;
    for _ in 0..20 {
        let (k, j, q) = (r.k(), (r.next() * 3.0) as usize % 3, 0.05 + 0.35 * r.next());
        for (fl, f1) in [(FieldL::Phi, Field::Phi), (FieldL::A(0), Field::A(0)), (FieldL::A(1), Field::A(1)), (FieldL::A(2), Field::A(2))] {
            let a = pol_integrand_l(&frame, fl, qvec(j, q), k, &none);
            let b = lorentz::pol_integrand(f1, qvec(j, q), &o, k);
            worst = worst.max((a[0] - b[0]).abs()).max((a[1] - b[1]).abs());
        }
    }
    println!("FRAME  list code against lorentz.rs, 20 points x 4 fields: largest difference {:.3e}  {}", worst, if worst <= 1e-11 { "ok" } else { red += 1; "RED" });

    // G-H1b: state by state, three equal frames against the single frame
    for (name, plant) in [("G-H1b", none), ("P-H8 ", PolPlant { no_cross_frame: true, ..none })] {
        let mut r = Lcg(2);
        let (mut lo, mut hi) = (f64::INFINITY, f64::NEG_INFINITY);
        for _ in 0..20 {
            let (k, j, q) = (r.k(), (r.next() * 3.0) as usize % 3, 0.0125 + 0.3 * r.next());
            let p = band_l(&frame, k).pl;
            for f in FIELDS {
                if f == FieldL::A(j) {
                    continue;
                }
                let one = state_shift_l(&frame, p, f, qvec(j, q), k, &none);
                let three = state_shift_l(&triple, p, f, qvec(j, q), k, &plant);
                let ratio = three.re / one.re;
                lo = lo.min(ratio);
                hi = hi.max(ratio);
            }
        }
        let ok = (lo - 3.0).abs() <= 1e-9 && (hi - 3.0).abs() <= 1e-9;
        let want = name == "G-H1b";
        println!("{name}  shift on three equal frames over the single frame's, 20 points x 3 fields: {:.9} to {:.9}  {}", lo, hi,
            if ok == want { if want { "ok" } else { "caught" } } else { red += 1; "RED" });
    }

    // G-H2: Ward, and plant P-H3
    let mut r = Lcg(1);
    let (mut w1, mut w2, mut wp) = (0.0f64, 0.0f64, 0.0f64);
    for _ in 0..20 {
        let (k, q) = (r.k(), [0.4 * r.next(), 0.4 * r.next(), 0.4 * r.next()]);
        let c = [r.next(), r.next(), r.next(), r.next()];
        for l in [&beat, &rev, &control] {
            w1 = w1.max(ward_residual_l(l, q, k));
            w2 = w2.max(ward_residual_frames(l, q, k, c));
            wp = wp.max(ward_residual_l_opt(l, q, k, Some(7)));
        }
    }
    println!("G-H2   Ward residuals, 20 points x 3 lists: {:.2e} and {:.2e}  {}", w1, w2, if w1 <= 1e-12 && w2 <= 1e-12 { "ok" } else { red += 1; "RED" });
    println!("P-H3   one insertion dropped: the gate's statistic, the largest residual, {:.2e}  {}", wp, if wp > 1e-2 { "caught" } else { red += 1; "RED" });

    // G-H0: is the integrand odd (or even) under k -> M k + s, M a signed permutation, s in {0, pi}^3?
    let perms: [[usize; 3]; 6] = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
    let pi = std::f64::consts::PI;
    for (lname, l) in [("triple ", &triple), ("control", &control), ("beat   ", &beat), ("reverse", &rev)] {
        let mut odd_all = Vec::new();
        for f in FIELDS {
            for j in 0..3 {
                if f == FieldL::A(j) {
                    continue;
                }
                let mut r = Lcg(3);
                let pts: Vec<[f64; 3]> = (0..20).map(|_| r.k()).collect();
                let base: Vec<f64> = pts.iter().map(|&k| pol_integrand_l(l, f, qvec(j, 0.2), k, &none)[0]).collect();
                let mut odd = 0;
                for p in perms {
                    for sgn in 0..8 {
                        for sh in 0..8 {
                            if p == [0, 1, 2] && sgn == 0 && sh == 0 {
                                continue;
                            }
                            let map = |k: [f64; 3]| {
                                let mut o = [0.0; 3];
                                for a in 0..3 {
                                    o[a] = (if sgn >> a & 1 == 1 { -1.0 } else { 1.0 }) * k[p[a]] + (if sh >> a & 1 == 1 { pi } else { 0.0 });
                                }
                                o
                            };
                            let is_odd = pts.iter().zip(&base).all(|(&k, &b)| (pol_integrand_l(l, f, qvec(j, 0.2), map(k), &none)[0] + b).abs() <= 1e-9 * (1.0 + b.abs()));
                            odd += is_odd as usize;
                        }
                    }
                }
                odd_all.push(odd);
            }
        }
        println!("G-H0   {lname}: maps of 383 under which the integrand is odd, for the 9 (field, q axis) pairs: {:?}", odd_all);
    }
    let _ = M2::ZERO;
    println!("{}", if red == 0 { "ALL POINTWISE CHECKS GREEN" } else { "RED" });
    std::process::exit(if red == 0 { 0 } else { 1 });
}
