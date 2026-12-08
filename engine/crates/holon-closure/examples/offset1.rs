//! OFFSET-1: the palindrome with an offset. Stake `conformance/omega/OFFSET1_STAKE.md`.
//! Exact arithmetic (`frames_exact`, `zeta = exp(i pi / 128)`) for every staked identity; `f64`
//! only for P5 and the reported speeds.
//!
//! `cargo run --release -p holon-closure --example offset1` (threads: `OFFSET1_THREADS`, default 4).

use holon_closure::frames_exact::*;
use std::collections::BTreeMap;

const N: usize = 128;
type M = Mx<N>;

fn threads() -> usize {
    std::env::var("OFFSET1_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(4).max(1)
}

/// Inner offset `d = j / 8`: `A B1 C B2 A`. `swap` exchanges `B1` and `B2` (the second plant).
fn u_inner(m: [i64; 3], j: i64, swap: bool) -> M {
    let j = if swap { -j } else { j };
    turn(0, 4 * m[0]).mul(&turn(1, (4 + j) * m[1])).mul(&turn(2, 8 * m[2])).mul(&turn(1, (4 - j) * m[1])).mul(&turn(0, 4 * m[0]))
}
/// Outer offset `e = j / 8`: `A1 B C B A2`.
fn u_outer(m: [i64; 3], j: i64) -> M {
    turn(0, (4 + j) * m[0]).mul(&turn(1, 4 * m[1])).mul(&turn(2, 8 * m[2])).mul(&turn(1, 4 * m[1])).mul(&turn(0, (4 - j) * m[0]))
}
/// `c1 c2 c3 - sign * s1 s3 sin(2 d k2)`, `d = j / 8`.
fn formula(m: [i64; 3], j: i64, sign: i64) -> Sc<N> {
    let ccc = two_cos::<N>(8 * m[0]).mul(&two_cos(8 * m[1])).mul(&two_cos(8 * m[2]));
    let sss = two_sin::<N>(8 * m[0]).mul(&two_sin(8 * m[2])).mul(&two_sin(2 * j * m[1]));
    Sc::new(3, if sign > 0 { ccc.sub(&sss) } else { ccc.add(&sss) })
}

#[derive(Default, Clone)]
struct Tally {
    modes: u64,
    g1_bad: u64,
    g2_bad: u64,
    p1_bad: [u64; 5],
    p2_bad: [u64; 3],
    p3_bad: u64,
    p4_bad: [u64; 2],
    plant_sign_fail: u64,
    plant_swap_fail: u64,
    plant_expected: u64,
}
const DJ: [i64; 5] = [1, 2, 3, 4, -2];
const EJ: [i64; 3] = [1, 2, 4];

fn exact_part(m1: i64) -> Tally {
    let mut t = Tally::default();
    for m2 in 0..32i64 {
        for m3 in 0..32i64 {
            let m = [m1, m2, m3];
            t.modes += 1;
            let u0 = frame::<N>(32, [m1 as usize, m2 as usize, m3 as usize]);
            let mut uni = u0.is_unitary();
            if u_inner(m, 0, false) != u0 || u_outer(m, 0) != u0 {
                t.g2_bad += 1;
            }
            for (i, &j) in DJ.iter().enumerate() {
                let u = u_inner(m, j, false);
                uni &= u.is_unitary();
                if u.half_trace() != formula(m, j, 1) {
                    t.p1_bad[i] += 1;
                }
                if j == 4 {
                    let a = turn::<N>(0, 4 * m1);
                    let w = turn::<N>(0, 8 * m1).mul(&turn(1, 8 * m2)).mul(&turn(2, 8 * m3));
                    uni &= w.is_unitary();
                    if u != a.dagger().mul(&w).mul(&a) {
                        t.p3_bad += 1;
                    }
                }
                if j == 2 {
                    // the two plants, at d = 1/4
                    if u.half_trace() != formula(m, j, -1) {
                        t.plant_sign_fail += 1;
                    }
                    if u_inner(m, j, true).half_trace() != formula(m, j, 1) {
                        t.plant_swap_fail += 1;
                    }
                    let z = two_sin::<N>(8 * m1).mul(&two_sin(8 * m3)).mul(&two_sin(4 * m2));
                    if z != Cyc::ZERO {
                        t.plant_expected += 1;
                    }
                }
            }
            for (i, &j) in EJ.iter().enumerate() {
                let u = u_outer(m, j);
                uni &= u.is_unitary();
                let v = turn::<N>(0, j * m1);
                if u != v.mul(&u0).mul(&v.dagger()) {
                    t.p2_bad[i] += 1;
                }
            }
            for (i, &j) in [1i64, 2].iter().enumerate() {
                let mirror = [(32 - m1) % 32, m2, m3];
                if u_inner(m, -j, false).half_trace() != u_inner(mirror, j, false).half_trace() {
                    t.p4_bad[i] += 1;
                }
            }
            if !uni {
                t.g1_bad += 1;
            }
        }
    }
    t
}

/// Return census in the ring of degree 32: the smallest `p` in 1..=128 with `U^p = 1` exactly.
/// A float pass proposes every `p` whose phase closes to `1e-6`; each is then checked exactly.
fn census(half_step: bool) -> BTreeMap<u32, u64> {
    let mut out: BTreeMap<u32, u64> = BTreeMap::new();
    for m1 in 0..32i64 {
        for m2 in 0..32i64 {
            for m3 in 0..32i64 {
                let u: Mx<32> = if half_step {
                    // d = 1/2: A B1 C A with B1 the whole middle turn
                    turn(0, m1).mul(&turn(1, 2 * m2)).mul(&turn(2, 2 * m3)).mul(&turn(0, m1))
                } else {
                    frame::<32>(32, [m1 as usize, m2 as usize, m3 as usize])
                };
                let e = u.to_f64();
                let s = 0.5 * (e[0].0 + e[3].0);
                let vx = -0.5 * (e[1].1 + e[2].1);
                let vy = 0.5 * (e[2].0 - e[1].0);
                let vz = -0.5 * (e[0].1 - e[3].1);
                let om = (vx * vx + vy * vy + vz * vz).sqrt().atan2(s);
                let mut found = 0u32;
                for p in 1..=128u32 {
                    let x = p as f64 * om;
                    if ((x.cos() - 1.0).powi(2) + x.sin().powi(2)).sqrt() < 1e-6 && u.powu(p) == Mx::id() {
                        found = p;
                        break;
                    }
                }
                *out.entry(found).or_insert(0) += 1;
            }
        }
    }
    out
}

// ---- f64: unit quaternions [w, x, y, z] for U = w - i (x s1 + y s2 + z s3) ----
type Q = [f64; 4];
fn qmul(a: Q, b: Q) -> Q {
    [
        a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
        a[0] * b[1] + b[0] * a[1] + a[2] * b[3] - a[3] * b[2],
        a[0] * b[2] + b[0] * a[2] + a[3] * b[1] - a[1] * b[3],
        a[0] * b[3] + b[0] * a[3] + a[1] * b[2] - a[2] * b[1],
    ]
}
fn rq(axis: usize, th: f64) -> Q {
    let mut q = [th.cos(), 0.0, 0.0, 0.0];
    q[1 + axis] = th.sin();
    q
}
/// `F_d(a,b,c) = R_a(k_a/2) R_b((1/2+d) k_b) R_c(k_c) R_b((1/2-d) k_b) R_a(k_a/2)`.
fn fq(k: [f64; 3], o: [usize; 3], d: f64) -> Q {
    let (a, b, c) = (o[0], o[1], o[2]);
    let mut q = rq(a, 0.5 * k[a]);
    q = qmul(q, rq(b, (0.5 + d) * k[b]));
    q = qmul(q, rq(c, k[c]));
    q = qmul(q, rq(b, (0.5 - d) * k[b]));
    qmul(q, rq(a, 0.5 * k[a]))
}
fn phase(q: Q) -> f64 {
    (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt().atan2(q[0])
}
fn w_frame(k: [f64; 3], d: f64) -> f64 {
    phase(fq(k, [0, 1, 2], d))
}
fn w_beat(k: [f64; 3], d: f64) -> f64 {
    phase(qmul(qmul(fq(k, [2, 0, 1], d), fq(k, [1, 2, 0], d)), fq(k, [0, 1, 2], d))) / 3.0
}

fn main() {
    println!("OFFSET-1  (stake conformance/omega/OFFSET1_STAKE.md)");
    let nt = threads();
    println!("threads {nt}");

    // ---- exact part, over the 32-grid ----
    let mut tot = Tally::default();
    std::thread::scope(|s| {
        let hs: Vec<_> = (0..nt)
            .map(|t| {
                s.spawn(move || {
                    let mut acc = Tally::default();
                    for m1 in (0..32i64).filter(|m| (*m as usize) % nt == t) {
                        let r = exact_part(m1);
                        acc.modes += r.modes;
                        acc.g1_bad += r.g1_bad;
                        acc.g2_bad += r.g2_bad;
                        acc.p3_bad += r.p3_bad;
                        acc.plant_sign_fail += r.plant_sign_fail;
                        acc.plant_swap_fail += r.plant_swap_fail;
                        acc.plant_expected += r.plant_expected;
                        for i in 0..5 {
                            acc.p1_bad[i] += r.p1_bad[i];
                        }
                        for i in 0..3 {
                            acc.p2_bad[i] += r.p2_bad[i];
                        }
                        for i in 0..2 {
                            acc.p4_bad[i] += r.p4_bad[i];
                        }
                    }
                    acc
                })
            })
            .collect();
        for h in hs {
            let r = h.join().expect("an exact thread panicked (G3 overflow if it says so)");
            tot.modes += r.modes;
            tot.g1_bad += r.g1_bad;
            tot.g2_bad += r.g2_bad;
            tot.p3_bad += r.p3_bad;
            tot.plant_sign_fail += r.plant_sign_fail;
            tot.plant_swap_fail += r.plant_swap_fail;
            tot.plant_expected += r.plant_expected;
            for i in 0..5 {
                tot.p1_bad[i] += r.p1_bad[i];
            }
            for i in 0..3 {
                tot.p2_bad[i] += r.p2_bad[i];
            }
            for i in 0..2 {
                tot.p4_bad[i] += r.p4_bad[i];
            }
        }
    });
    let hf = |b: bool| if b { "HOLDS" } else { "FAILS" };
    let g1 = tot.g1_bad == 0;
    let g2 = tot.g2_bad == 0;
    println!("modes {}", tot.modes);
    println!("G1 every exact matrix unitary: modes with a failure {}: {}", tot.g1_bad, hf(g1));
    println!("G2 offset zero is the frame: modes differing {}: {}", tot.g2_bad, hf(g2));

    let cen = census(false);
    let want: BTreeMap<u32, u64> = [(0, 26560), (1, 4), (2, 4), (3, 48), (4, 5768), (6, 48), (8, 48), (16, 96), (32, 192)].into_iter().collect();
    let g3 = cen == want;
    println!("G3 the frame's return census (0 = none): {:?}: {}", cen, hf(g3));

    let p1 = tot.p1_bad.iter().all(|b| *b == 0);
    println!("P1 half trace = c1 c2 c3 - s1 s3 sin(2 d k2); modes differing at d = 1/8, 1/4, 3/8, 1/2, -1/4: {:?}: {}", tot.p1_bad, hf(p1));
    let p2 = tot.p2_bad.iter().all(|b| *b == 0);
    println!("P2 U^e = V U V^-1; modes differing at e = 1/8, 1/4, 1/2: {:?}: {}", tot.p2_bad, hf(p2));
    let p3 = tot.p3_bad == 0;
    println!("P3 U_(1/2) = A^-1 W A; modes differing {}: {}", tot.p3_bad, hf(p3));
    let p4 = tot.p4_bad.iter().all(|b| *b == 0);
    println!("P4 tr U_(-d)(k) = tr U_d(mirror k); modes differing at d = 1/8, 1/4: {:?}: {}", tot.p4_bad, hf(p4));

    let plants = tot.plant_sign_fail == tot.plant_expected && tot.plant_swap_fail == tot.plant_expected && tot.plant_expected > 0;
    println!(
        "plants at d = 1/4: modes where s1 s3 sin(k2/2) is not zero {}; sign turned fails at {}; B1 and B2 exchanged fails at {}: {}",
        tot.plant_expected,
        tot.plant_sign_fail,
        tot.plant_swap_fail,
        if plants { "both convicted" } else { "A PLANT PASSES" }
    );

    // ---- P5, f64 ----
    let (t, n) = (0.01f64, [0.6f64, 0.48, 0.64]);
    let k = [t * n[0], t * n[1], t * n[2]];
    let reading = |w: f64| (w - t) * t / (k[0] * k[1] * k[2]);
    let mut p5 = true;
    for d in [0.05f64, 0.2, 0.5] {
        let r = reading(w_frame(k, d));
        let ok = (r - 2.0 * d).abs() <= 0.01;
        p5 &= ok;
        println!("P5 d = {d}: reading {:.6} against 2 d = {:.2}, difference {:+.6} (bar 0.01): {}", r, 2.0 * d, r - 2.0 * d, hf(ok));
    }
    let r0 = reading(w_frame(k, 0.0));
    p5 &= r0.abs() < 0.01;
    println!("P5 d = 0: reading {:+.6} (bar: size below 0.01): {}", r0, hf(r0.abs() < 0.01));
    println!("P5: {}", hf(p5));

    // ---- reported, not staked ----
    println!("reported: return census of U_(1/2) on the 32-grid (0 = none): {:?}", census(true));
    for d in [0.0f64, 0.05, 0.2, 0.5] {
        let (mut mx, mut mv, h) = ([0.0f64; 3], 0.0f64, 1e-6);
        for m1 in 0..32 {
            for m2 in 0..32 {
                for m3 in 0..32 {
                    let kk = [m1, m2, m3].map(|m| 2.0 * std::f64::consts::PI * m as f64 / 32.0);
                    if w_frame(kk, d).sin() <= 1e-3 {
                        continue;
                    }
                    let mut v = [0.0f64; 3];
                    for a in 0..3 {
                        let (mut kp, mut km) = (kk, kk);
                        kp[a] += h;
                        km[a] -= h;
                        v[a] = (w_frame(kp, d) - w_frame(km, d)) / (2.0 * h);
                        mx[a] = mx[a].max(v[a].abs());
                    }
                    mv = mv.max((v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt());
                }
            }
        }
        println!("reported: d = {d}: largest speed along directions 1, 2, 3: {:.6} {:.6} {:.6}; largest |v| {:.6}", mx[0], mx[1], mx[2], mv);
    }
    for d in [0.0f64, 0.05, 0.2, 0.5] {
        println!("reported: beat with offset frames, d = {d}: reading {:+.6} (2 d = {:.2})", reading(w_beat(k, d)), 2.0 * d);
    }

    println!("no checked operation overflowed (the run reached this line)");
    let outcome = if !(g1 && g2 && g3) {
        "B"
    } else if !plants {
        "E"
    } else if !(p1 && p2 && p3 && p4) {
        "C"
    } else if !p5 {
        "D"
    } else {
        "A"
    };
    println!("OUTCOME {outcome}");
}
