//! I0 and I2 of `kernel/briefs/INNER.md`: the referee of the inner electrons and of the light's first order. The
//! momentum's fourth power stands against the motion on both sides, the Laplacian of one function over the Laplacian
//! of the other, which this file forms from each function's own sum of powers; a function at a nucleus against that
//! sum; a lone water in aug-cc-pwCVTZ on oxygen against a published program's.

use holon_kernel_ref::lim4::*;
use holon_kernel_ref::wide4::place;
use std::collections::BTreeMap;
use std::f64::consts::PI;

// ------------------------------------------------------------------ real solid harmonics as sums of powers

type Sum = BTreeMap<[usize; 3], f64>;

fn add(a: &Sum, b: &Sum, by: f64) -> Sum {
    let mut out = a.clone();
    b.iter().for_each(|(p, c)| *out.entry(*p).or_insert(0.0) += by * c);
    out.retain(|_, c| *c != 0.0);
    out
}

/// A sum times `by` and an axis.
fn along(a: &Sum, d: usize, by: f64) -> Sum {
    let up = |p: &[usize; 3]| std::array::from_fn(|k| p[k] + usize::from(k == d));
    a.iter().map(|(p, c)| (up(p), by * c)).collect()
}

/// The functions of a shell in the order `m = 0, 1, -1, 2, -2, ...`, a p shell's as x, y, z, each brought to unit
/// overlap with itself under the norm `(4a)^(l/2)`.
fn harmonics(l: usize) -> Vec<Sum> {
    if l == 1 {
        return (0..3).map(|d| along(&Sum::from([([0; 3], 1.0)]), d, 1.0)).collect();
    }
    let mut out = Vec::new();
    // (x + i y)^m, its real and its imaginary part
    let (mut re, mut im) = (Sum::from([([0; 3], 1.0)]), Sum::new());
    for m in 0..=l {
        for start in [&re, &im].into_iter().take(1 + usize::from(m > 0)) {
            // (k - m + 1) R(k + 1) = (2k + 1) z R(k) - (k + m) r^2 R(k - 1)
            let (mut last, mut now) = (Sum::new(), start.clone());
            for k in m..l {
                let r2 = (0..3).fold(Sum::new(), |s, d| add(&s, &along(&along(&last, d, 1.0), d, 1.0), 1.0));
                let next = add(&along(&now, 2, (2 * k + 1) as f64), &r2, -((k + m) as f64));
                last = now;
                now = next.into_iter().map(|(p, c)| (p, c / (k - m + 1) as f64)).collect();
            }
            // the mean of x^2a is (2a - 1)!!
            let odd = |p: usize| (1..p).step_by(2).map(|v| v as f64).product::<f64>();
            let mean = |p: [usize; 3]| if p.iter().any(|v| v % 2 == 1) { 0.0 } else { p.map(odd).iter().product() };
            let both = |p: &[usize; 3], q: &[usize; 3]| mean(std::array::from_fn(|d| p[d] + q[d]));
            let own: f64 = now.iter().map(|(p, a)| now.iter().map(|(q, b)| a * b * both(p, q)).sum::<f64>()).sum();
            out.push(now.into_iter().map(|(p, c)| (p, c / own.sqrt())).collect());
        }
        let (x, y) = (add(&along(&re, 0, 1.0), &along(&im, 1, 1.0), -1.0), along(&re, 1, 1.0));
        (re, im) = (x, add(&y, &along(&im, 0, 1.0), 1.0));
    }
    out
}

// ------------------------------------------------------------------ the functions of a scene, each its own sum

/// One function: its nucleus, and for each of its Gaussians the exponent and the powers with their numbers.
struct One {
    at: [f64; 3],
    parts: Vec<(f64, Sum)>,
}

/// The functions of a space on some nuclei, in the referee's order.
fn functions(space: usize, list: &[At]) -> Vec<One> {
    let mut out = Vec::new();
    for n in list {
        for &(l, nc, np, x, _) in SPACES_I[space][usize::from(n.1 > 1)] {
            for q in 0..nc {
                let norm = |a: f64| (2.0 * a / PI).powf(0.75) * (4.0 * a).powf(l as f64 / 2.0);
                let mut c: Vec<f64> = (0..np).map(|i| x[np * (q + 1) + i] * norm(x[i])).collect();
                let pair = |i: usize, j: usize| {
                    let p = x[i] + x[j];
                    c[i] * c[j] * (PI / p).powf(1.5) / (2.0 * p).powi(l as i32)
                };
                let own: f64 = (0..np * np).map(|k| pair(k / np, k % np)).sum();
                c.iter_mut().for_each(|v| *v /= own.sqrt());
                for f in harmonics(l) {
                    let scaled = |by: f64| f.iter().map(|(p, v)| (*p, by * v)).collect::<Sum>();
                    out.push(One { at: n.3, parts: (0..np).map(|i| (x[i], scaled(c[i]))).collect() });
                }
            }
        }
    }
    out
}

/// The Laplacian of a sum of powers times `e^(-a r^2)`, as the powers that stand before the same Gaussian: along an
/// axis `x^i` gives `i (i - 1) x^(i-2) - 2a (2i + 1) x^i + 4 a^2 x^(i+2)`.
fn laplacian(f: &Sum, a: f64) -> Sum {
    let mut out = Sum::new();
    for (p, c) in f {
        for d in 0..3 {
            let i = p[d];
            let mut put = |to: usize, by: f64| {
                let mut q = *p;
                q[d] = to;
                *out.entry(q).or_insert(0.0) += c * by;
            };
            if i > 1 {
                put(i - 2, (i * (i - 1)) as f64);
            }
            put(i, -2.0 * a * (2 * i + 1) as f64);
            put(i + 2, 4.0 * a * a);
        }
    }
    out
}

/// Along one axis, `(x - A)^i e^(-a (x - A)^2)` over `(x - B)^j e^(-b (x - B)^2)` without the Gaussian of the two
/// places' distance: each power opened about the place between them, where the mean of `x^(2k)` is `(2k - 1)!! /
/// (2p)^k`.
fn over(i: usize, j: usize, a: f64, b: f64, ab: f64) -> f64 {
    let p = a + b;
    let (pa, pb) = (-(b / p) * ab, (a / p) * ab);
    let choose = |n: usize, k: usize| (0..k).fold(1.0, |c, t| c * (n - t) as f64 / (t + 1) as f64);
    let mut sum = 0.0;
    for s in 0..=i {
        for t in (0..=j).filter(|t| (s + t) % 2 == 0) {
            let mean = (0..(s + t) / 2).fold(1.0, |m, k| m * (2 * k + 1) as f64 / (2.0 * p));
            sum += choose(i, s) * choose(j, t) * pa.powi((i - s) as i32) * pb.powi((j - t) as i32) * mean;
        }
    }
    sum * (PI / p).sqrt()
}

/// The Laplacian of one function over the Laplacian of another.
fn fourth(f: &One, g: &One) -> f64 {
    let d: [f64; 3] = std::array::from_fn(|k| f.at[k] - g.at[k]);
    let r2: f64 = d.iter().map(|v| v * v).sum();
    let mut sum = 0.0;
    for (a, u) in &f.parts {
        let u = laplacian(u, *a);
        for (b, v) in &g.parts {
            let v = laplacian(v, *b);
            let mut part = 0.0;
            for (p, cu) in &u {
                for (q, cv) in &v {
                    part += cu * cv * (0..3).map(|k| over(p[k], q[k], *a, *b, d[k])).product::<f64>();
                }
            }
            sum += part * (-(a * b / (a + b)) * r2).exp();
        }
    }
    sum
}

/// A function at a place.
fn value(f: &One, at: [f64; 3]) -> f64 {
    let d: [f64; 3] = std::array::from_fn(|k| at[k] - f.at[k]);
    let r2: f64 = d.iter().map(|v| v * v).sum();
    let power = |p: &[usize; 3]| (0..3).map(|k| d[k].powi(p[k] as i32)).product::<f64>();
    f.parts.iter().map(|(a, u)| (-a * r2).exp() * u.iter().map(|(p, c)| c * power(p)).sum::<f64>()).sum()
}

/// A water out of every plane of the axes, one arm longer than the other.
const MOVED: [At; 3] = [(0, 8, 16, [0.3, -0.2, 0.1]), (0, 1, 1, [1.9, 0.1, 1.2]), (0, 1, 1, [-1.1, 0.3, 1.25])];

/// I0: the tenth and the eleventh matrix of stage 2, in the two spaces that have the tight shells. Each number is
/// held within 1e-12 of the two functions' own, the root of the product of their diagonals, and of 1.
#[test]
fn i0_the_fourth_power_is_the_motion_on_both_sides_and_the_contact_each_functions_own_sum() {
    for space in [2, 3] {
        let mut k = Lim4::within(S4I);
        k.space(space);
        for &(_, z, a, r) in &MOVED {
            assert!(k.atom(1, 0, z, a, r[0], r[1], r[2]) >= 0);
        }
        assert_eq!(k.lay_numbers(), 0);
        let (n, w, one) = (k.n, k.w, k.numbers(2));
        assert_eq!(one.len(), 11 * w);
        let all = functions(space as usize, &MOVED);
        assert_eq!(all.len(), n);
        let own: Vec<f64> = all.iter().map(|f| fourth(f, f)).collect();
        let at: Vec<Vec<f64>> = MOVED.iter().map(|m| all.iter().map(|f| value(f, m.3)).collect()).collect();
        let touch = |i: usize, j: usize| (0..3).map(|c| f64::from(MOVED[c].1) * at[c][i] * at[c][j]).sum::<f64>();
        let mut off = [0.0f64; 2];
        for i in 0..n {
            for j in 0..=i {
                let m = place(i, j);
                let p = fourth(&all[i], &all[j]);
                off[0] = off[0].max((one[9 * w + m] - p).abs() / (1.0 + (own[i] * own[j]).sqrt()));
                let c = touch(i, j);
                off[1] = off[1].max((one[10 * w + m] - c).abs() / (1.0 + (touch(i, i) * touch(j, j)).sqrt()));
            }
        }
        let (power, contact) = (off[0], off[1]);
        println!("space {space}, {n} functions: the fourth power is {power:.1e} off, the contact {contact:.1e}");
        assert!(off[0] < 1e-12);
        assert!(off[1] < 1e-12);
    }
}

/// A lone water in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen, its arms 1.826444 bohr and 103.94 degrees
/// apart, by a published program on the exact integrals: the mean field, second order without the inner orbital and
/// with it, the mass and the contact on the field's density, and the slope of the field in a share of the light, in
/// hartree. Constants of the trial, and no number of the referee's.
const WATER: [f64; 6] = [-76.05559754, -0.26862724, -0.32001739, -0.25146258, 0.19989004, -0.05157328];

/// I2 and I4: the known answers within 1e-5 hartree, and the slope against the mean within 2e-6.
#[test]
fn i2_a_waters_sums_and_its_light_are_a_published_programs() {
    let (x, z) = (1.4386685438495574, 1.1252246469366878);
    let mut field = [0.0f64; 3];
    let mut read = [0.0f64; 6];
    for (s, share) in [0.0, 0.25, -0.25].into_iter().enumerate() {
        let mut k = Lim4::within(S4I);
        k.space(2);
        for (c, a, r) in [(8, 16, [0.0; 3]), (1, 1, [x, 0.0, z]), (1, 1, [-x, 0.0, z])] {
            assert!(k.atom(1, 0, c, a, r[0], r[1], r[2]) >= 0);
        }
        k.lay_light(share);
        assert_eq!(k.solve_one(), 1, "code {}", k.head.why);
        let e = k.head.level[0];
        field[s] = e[0];
        if s == 0 {
            read = [e[0], e[1] - e[0], e[2] - e[0], k.head.light[0], k.head.light[1], 0.0];
            assert_eq!(e[3], k.head.light[0] + k.head.light[1]);
            println!("{} functions, {} columns, seconds {:.1?}", k.n, k.columns, k.time);
        }
    }
    read[5] = (field[1] - field[2]) * 2.0;
    for (name, (r, w)) in ["field", "outer", "whole", "mass", "contact", "slope"].iter().zip(read.iter().zip(WATER)) {
        println!("{name}: {r:.8} against {w:.8}, off by {:.1e} hartree", r - w);
        assert!((r - w).abs() < 1e-5, "{name}");
    }
    let mean = read[3] + read[4];
    println!("the slope less the mean: {:.1e} hartree", read[5] - mean);
    assert!((read[5] - mean).abs() < 2e-6);
}

#[test]
fn i0_no_set_of_shells_passes_the_rows_room() {
    // on one spot every pair of Gaussians meets: the oxygens and the hydrogens that fit in each space
    let mut most = (0, 0, 0, 0);
    for space in 0..4 {
        for o in 0..5usize {
            for h in 0..=20usize {
                let mut k = Lim4::within(Limits { columns: 0, ..S4I });
                k.space(space);
                let all = (0..o).map(|_| (8, 16)).chain((0..h).map(|_| (1, 1)));
                let mut stand = o + h > 0;
                for (i, (z, a)) in all.enumerate() {
                    stand &= k.atom(2, i32::from(i > 9), z, a, i as f64 / 60.0, 0.0, 0.0) >= 0;
                }
                if stand && (k.lay_numbers() == 0) {
                    most = most.max((k.numbers(1).len(), space as usize, o, h));
                }
            }
        }
    }
    println!("{} numbers in space {}, {} oxygens and {} hydrogens", most.0, most.1, most.2, most.3);
    assert!(most.0 <= S4I.room);
}

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

#[test]
fn i0_the_table_and_the_pins_are_what_the_referee_computes() {
    assert!(file("src_s4i/98b_table4i.wat") == table_wat_i(), "98b_table4i.wat is another");
    let pins = file("pins4i.json");
    for (name, calls) in scripts_i() {
        assert!(pins.contains(&format!("\"{name}\":[\n{}\n],\n", records_in(S4I, &calls))), "{name} is another");
    }
}
