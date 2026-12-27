//! The referee's own checks of law 7 (`engine/kernel/briefs/FINE.md`, brief 31), read before any other S5s test.
//!
//! (a) `pins5s.json` is what this referee computes, and its `refuse` meets every code of the law; (b) the force and
//! the turning on every molecule asked are the energy's slope, by eight places 2^-12 bohr apart: a near look, a whole
//! one with waves, a weighed one, and one with each part left out; the same of the pair's function alone, near and
//! past 12 bohr; (c) a weighed look is the sum of looks: `wf` of the whole and `wn - wf` of the near; (d) two waters'
//! near third is the pair's own squares alone, `1/2 (f D f)` of both, with the sign of `D`; (e) the 68 numbers,
//! summed line by line in this file, make the near third of a slab; (f) the module's own pass is the pass that (b) to
//! (e) read, and its pushes are the slope through the pairs' weights.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5s_ref -- --nocapture --test-threads=1
//! ```
//!
//! The numbers of (b) to (f) are random, so no test of the pass waits for the forming.

#[path = "../examples/pin5s.rs"]
mod pins;

use holon_kernel_ref::water5::fine5::*;
use holon_kernel_ref::water5::law::Record;
use holon_kernel_ref::water5::whole5::{Scene, COL_FAR, COL_NEAR, COL_SECOND, COL_WAVES};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5z::Hashes;
use pins::five::read;
use pins::{dice, fields, forming, hashes, pins_json, run_all, Dice, Laid};
use std::sync::OnceLock;

type P3 = [f64; 3];

fn laid() -> &'static Laid {
    static A: OnceLock<Laid> = OnceLock::new();
    A.get_or_init(Laid::read)
}
fn named() -> &'static Hashes {
    static A: OnceLock<Hashes> = OnceLock::new();
    A.get_or_init(|| hashes(laid()))
}

/// The module with law 7 of the random numbers under the mask `off`.
fn module(off: i32) -> Module {
    let mut s = laid().module();
    s.numbers = dice(&laid().s.triples);
    let h = digest(&s.numbers);
    assert_eq!(s.s_law(SEVEN, off, h), 0, "law 7 is laid, code {}", s.s_reason());
    s
}
/// Its pass, in bohr and hartree.
fn law(off: i32) -> Law {
    let mut l = *module(off).u.m.fine.law.expect("law 7 stands");
    (l.form.p0, l.form.p1) = (1.0, 1.0);
    l
}

/// Half of it is over the clouds' reach and two of the arm, so that no pair of sites has a second image in reach.
const SIDE: f64 = 45.0;
/// The cells' side, bohr.
const CELL: f64 = 34.0 / 6.0;

/// `n` rigid waters in a slab of side `SIDE` bohr, an oxygen a cell, shifted and turned at random.
fn slab(f: &Law, n: usize) -> Vec<P3> {
    let mut d = Dice(0x1234_5678_9abc_def1);
    let mut r = Vec::new();
    for i in 0..n {
        let cell = [i % 6, (i / 6) % 6, i / 36];
        let o: P3 = std::array::from_fn(|c| (cell[c] as f64) * CELL + (0.5 * d.next()));
        r.extend(water(f, o, &mut d));
    }
    r
}
/// A rigid water at `o`, turned at random.
fn water(f: &Law, o: P3, d: &mut Dice) -> [P3; 3] {
    let unit = |v: P3| {
        let l = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        v.map(|x| x / l)
    };
    let z = unit([d.next(), d.next(), d.next()]);
    let a = [d.next(), d.next(), d.next()];
    let t = a[0] * z[0] + a[1] * z[1] + a[2] * z[2];
    let x = unit(std::array::from_fn(|c| a[c] - t * z[c]));
    let h = |s: f64| std::array::from_fn(|c| o[c] + f.arm * (s * f.sine * x[c] + f.cosine * z[c]));
    [o, h(1.0), h(-1.0)]
}

/// Molecule `i` drawn along axis `k`, or for `k` over 2 turned about its oxygen.
fn moved(r: &[P3], i: usize, k: usize, by: f64) -> Vec<P3> {
    let mut r = r.to_vec();
    let o = r[3 * i];
    for s in 0..3 {
        let x = &mut r[3 * i + s];
        if k < 3 {
            x[k] += by;
            continue;
        }
        let (a, b) = ((k + 1) % 3, (k + 2) % 3);
        let (u, v) = (x[a] - o[a], x[b] - o[b]);
        (x[a], x[b]) = (o[a] + (by.cos() * u - by.sin() * v), o[b] + (by.sin() * u + by.cos() * v));
    }
    r
}
/// What the forces do along that move.
fn along(r: &[P3], f: &[P3], i: usize, k: usize) -> f64 {
    (0..3)
        .map(|s| {
            let (x, o, f) = (r[3 * i + s], r[3 * i], f[3 * i + s]);
            let (a, b) = ((k + 1) % 3, (k + 2) % 3);
            if k < 3 {
                f[k]
            } else {
                (x[a] - o[a]) * f[b] - (x[b] - o[b]) * f[a]
            }
        })
        .sum()
}

/// The largest miss between the forces and the slope of the energy, from eight places 2^-12 apart about each point,
/// and the largest slope, over the molecules asked and the six moves of each.
fn miss(r: &[P3], ask: &[usize], run: impl Fn(&[P3]) -> (f64, Vec<P3>)) -> (f64, f64) {
    let (_, f) = run(r);
    let h = 2f64.powi(-12);
    let (mut most, mut top) = (0.0f64, 0.0f64);
    for &i in ask {
        for k in 0..6 {
            let e = |s: i32| {
                let of = |s: f64| run(&moved(r, i, k, s * h)).0;
                of(f64::from(s)) - of(-f64::from(s))
            };
            let slope = (((0.8 * e(1) - 0.2 * e(2)) + (4.0 / 105.0) * e(3)) - e(4) / 280.0) / h;
            most = most.max((along(r, &f, i, k) + slope).abs());
            top = top.max(slope.abs());
        }
    }
    (most, top)
}

fn scene<'a>(r5: &'a [P3], f: &Law, column: bool) -> Scene<'a> {
    Scene { r5, n: r5.len() / 3, side: SIDE, ext: f.arm, column }
}

/// The energy whose slope a look's pushes are: `wf` times the whole's and `wn - wf` times the near one's. A near look
/// tells no energy: the near one's is a whole look whose clouds are the near ones, with neither waves nor a far
/// third.
fn weighed(f: &Law, r: &[P3], column: bool, wn: f64, wf: f64) -> f64 {
    let whole = if wf == 0.0 { 0.0 } else { wf * f.run(&scene(r, f, column), 1.0, 1.0).0.pot };
    if wn == wf {
        return whole;
    }
    let mut twin = f.clone();
    twin.form.rc = twin.form.r1;
    twin.form.off |= COL_FAR | COL_WAVES;
    whole + ((wn - wf) * twin.run(&scene(r, f, column), 1.0, 1.0).0.pot)
}

#[test]
fn b_the_force_is_the_slope() {
    const N: usize = 40;
    let ask = [0, 13, 26, 39];
    let read = |off: i32, column: bool, wn: f64, wf: f64| {
        let f = law(off);
        let r = slab(&f, N);
        let (most, top) =
            miss(&r, &ask, |r| (weighed(&f, r, column, wn, wf), f.run(&scene(r, &f, column), wn, wf).0.f));
        println!("(b): off {off}, waves {column}, wn {wn}, wf {wf}: within {most:.1e} of {top:.3} hartree a bohr");
        assert!(most < 1e-9 * top.max(1.0), "off {off}, wn {wn}, wf {wf}");
    };
    // near, whole and weighed; a near look is a whole one whose clouds are the near ones
    for (wn, wf) in [(1.0, 0.0), (1.0, 1.0), (1.0, 4.0), (0.0, 1.0)] {
        read(0, true, wn, wf);
    }
    read(COL_OWN, false, 1.0, 1.0);
    read(COL_FAR | COL_WAVES | COL_SECOND, true, 1.0, 1.0);
    read(COL_NEAR, true, 1.0, 1.0);
}

/// Two waters along x with `gap` bohr of their oxygens, and the pair's function on them.
fn two(f: &Law, gap: f64, seed: u64) -> Vec<P3> {
    let mut d = Dice(0x9e37_79b9_7f4a_7c15 ^ seed);
    let to = [0.96, 0.2, -0.196].map(|x| gap * x);
    [water(f, [0.0; 3], &mut d), water(f, to, &mut d)].concat()
}

#[test]
fn b_the_pairs_function_is_a_slope() {
    let f = law(0);
    let pair = f.pair.clone();
    // the units bohr and hartree, and the cut with them
    let served = holon_kernel_ref::water5::poly5::Served {
        t: [0.0; 136],
        p: [1.0, 1.0, RATE, 1.0, 10.0, 12.0],
        exp: holon_kernel_ref::atom4::exp_k,
    };
    let run = |of: &Pair, r: &[P3]| {
        let at = |i: usize| -> [P3; 3] { std::array::from_fn(|k| r[(3 * i) + k]) };
        let mut g = [[[0.0f64; 3]; 3]; 2];
        let [a, b] = &mut g;
        let (e, _) = of.term(&served, [&at(0), &at(1)], [0.0; 2], false, [a, b]);
        (e, g.concat())
    };
    let zero = |b: &mut Pair, parts: [bool; 4]| {
        if parts[0] {
            b.t.fill(0.0);
        }
        if parts[1] {
            b.turns = [[0.0; 19]; 4];
        }
        if parts[2] {
            b.k = [0.0; 4];
        }
        if parts[3] {
            b.finer = [0.0; 3];
        }
    };
    let parts = [
        ("whole", [false; 4]),
        ("the contacts", [false, true, true, true]),
        ("the turnings", [true, false, true, true]),
        ("the sources", [true, true, false, true]),
        ("the finer pull", [true, true, true, false]),
    ];
    for (name, out) in parts {
        let mut of = pair.clone();
        zero(&mut of, out);
        let (mut worst, mut top) = (0.0f64, 0.0f64);
        for (k, gap) in [4.9, 5.4, 7.0, 9.5, 11.7, 12.6, 13.4].into_iter().enumerate() {
            let (m, t) = miss(&two(&f, gap, k as u64), &[0, 1], |r| run(&of, r));
            (worst, top) = (worst.max(m), top.max(t));
        }
        println!("(b): the pair, {name}: within {worst:.1e} of {top:.2e} hartree a bohr");
        assert!(worst < 1e-9 * top.max(1e-3) && top > 0.0, "{name}");
    }
}

#[test]
fn c_a_weighed_look_is_the_sum_of_looks() {
    let f = law(0);
    let r = slab(&f, 60);
    let s = scene(&r, &f, true);
    let [near, whole] = [0.0, 1.0].map(|wf| f.run(&s, 1.0, wf).0);
    for (wn, wf) in [(1.0, 2.0), (1.0, 4.0), (0.0, 1.0)] {
        let (w, _) = f.run(&s, wn, wf);
        let mut off = 0.0f64;
        for (k, x) in w.f.iter().enumerate() {
            for c in 0..3 {
                off = off.max((x[c] - (wf * whole.f[k][c] + (wn - wf) * near.f[k][c])).abs());
            }
        }
        println!("(c): wn {wn}, wf {wf}: the forces are the looks' sum within {off:.1e} hartree a bohr");
        assert!(off < 1e-11 && w.pot.to_bits() == whole.pot.to_bits(), "the potential is the whole's, by bits");
    }
}

/// What molecule `i` gathers of `j` by B4's own table, in this file's lines, the plain nine with their switch or, for
/// `plain` false, 0.0 in their places.
fn gathers(f: &Law, a: &[P3], b: &[P3], shift: P3, plain: bool) -> [f64; 68] {
    let dot = |a: P3, b: P3| a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let less = |a: P3, b: P3| [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    let fade = |r: f64, on: f64| {
        let t = ((r - on) / 2.0).clamp(0.0, 1.0);
        1.0 - t.powi(3) * (10.0 - 15.0 * t + 6.0 * t * t)
    };
    let b: Vec<P3> = b.iter().map(|x| [x[0] + shift[0], x[1] + shift[1], x[2] + shift[2]]).collect();
    let axes = |m: &[P3]| {
        let z: P3 = std::array::from_fn(|c| (m[1][c] + m[2][c] - 2.0 * m[0][c]) / (2.0 * f.arm * f.cosine));
        let x: P3 = std::array::from_fn(|c| (m[1][c] - m[2][c]) / (2.0 * f.arm * f.sine));
        [x, [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], z]
    };
    let seat = |m: &[P3]| {
        let h = |c: usize| f.w0 * (m[1][c] + m[2][c]);
        [std::array::from_fn(|c| (1.0 - 2.0 * f.w0) * m[0][c] + h(c)), m[1], m[2]]
    };
    let (ea, eb) = (axes(a), axes(&b));
    let (xa, xb): ([P3; 3], [P3; 3]) = (seat(a), seat(&b));
    let line = less(b[0], a[0]);
    let far = dot(line, line).sqrt();
    let mut v = [0.0f64; 68];
    let (ev, ac, ou, bo) = (0, 28, 48, 63);
    // the contacts: the giver's hydrogen, the taker's oxygen and axes
    for h in 1..3 {
        let sign = if h == 1 { 1.0 } else { -1.0 };
        let one = |giver: &[P3], taker: &[P3], e: &[P3; 3]| {
            let d = less(giver[h], taker[0]);
            let l = dot(d, d).sqrt();
            let u = d.map(|x| x / l);
            let c = -dot(u, less(giver[h], giver[0])) / f.arm;
            let on = fade(l, 6.0);
            let (s, t) = (on * (-(l - 3.6)).exp(), on * (-1.5 * (l - 3.6)).exp());
            (s, t, c, dot(u, e[0]), dot(u, e[1]), dot(u, e[2]), u)
        };
        let (s, t, c, _, _, p, u) = one(a, &b, &eb);
        let e = -dot(u, ea[1]);
        for (k, x) in [s, s * c, s * p].into_iter().enumerate() {
            v[ev + k] += x;
            v[ac + k] += sign * x;
        }
        for (k, x) in [t, t * c, t * p].into_iter().enumerate() {
            v[ev + 13 + k] += x;
            v[ac + 8 + k] += sign * x;
        }
        v[ou + 1] += s * e;
        v[ou + 7] += t * e;
        v[bo + 1] += sign * s * e;
        let (s, t, c, x, y, p, _) = one(&b, a, &ea);
        for (k, g) in [s, s * c, s * p, s * p * p, s * x * x, s * c * p].into_iter().enumerate() {
            v[ev + 3 + k] += g;
        }
        for (k, g) in [t, t * c, t * p].into_iter().enumerate() {
            v[ev + 16 + k] += g;
        }
        for (k, g) in [s * x, s * x * p, s * x * c].into_iter().enumerate() {
            v[ac + 3 + k] += g;
        }
        v[ac + 11] += t * x;
        v[ou] += s * y;
        v[ou + 2] += s * y * p;
        v[ou + 3] += s * y * c;
        v[ou + 6] += t * y;
        v[bo] += s * x * y;
    }
    let on = fade(far, 8.0);
    let (h, w) = (on * (-1.4 * (far - 5.0)).exp(), on * (-(far - 5.0)).exp());
    let u = ea.map(|e| dot(line, e) / far);
    for (at, x) in [
        (ev + 9, h),
        (ev + 10, w * u[2]),
        (ev + 11, w * u[2] * u[2]),
        (ev + 12, w * u[0] * u[0]),
        (ac + 6, w * u[0]),
        (ac + 7, w * u[0] * u[2]),
        (ou + 4, w * u[1]),
        (ou + 5, w * u[1] * u[2]),
        (bo + 2, w * u[0] * u[1]),
    ] {
        v[at] = x;
    }
    // the field at the three charges, its slopes at the seat, the sources by differences of their potentials
    let on = fade(far, 12.0);
    let charge = [-2.0 * f.q, f.q, f.q];
    let cloud = |r2: f64| {
        let (r, a) = (r2.sqrt(), f.rs);
        if r < a {
            let u = r2 / (a * a);
            return ((4.375 - 5.25 * u + 1.875 * u * u) / a.powi(3), (10.5 - 7.5 * u) / a.powi(5));
        }
        (1.0 / r.powi(3), 3.0 / r.powi(5))
    };
    let mut e = [[0.0f64; 3]; 3];
    let mut g = [[0.0f64; 3]; 3];
    for (m, q) in charge.into_iter().enumerate() {
        for k in 0..3 {
            let d = less(xa[k], xb[m]);
            let (b1, b2) = cloud(dot(d, d));
            for x in 0..3 {
                e[k][x] += on * q * b1 * dot(d, ea[x]);
                for y in 0..3 {
                    if k == 0 {
                        g[x][y] += on * q * (b2 * dot(d, ea[x]) * dot(d, ea[y]) - if x == y { b1 } else { 0.0 });
                    }
                }
            }
        }
    }
    if plain {
        v[ev + 19] = e[0][2];
        v[ev + 20] = e[1][2] + e[2][2] - 2.0 * e[0][2];
        v[ev + 21] = e[1][0] - e[2][0];
        v[ac + 12] = e[0][0];
        v[ac + 13] = e[1][0] + e[2][0] - 2.0 * e[0][0];
        v[ac + 14] = e[1][2] - e[2][2];
        v[ou + 8] = e[0][1];
        v[ou + 9] = e[1][1] + e[2][1] - 2.0 * e[0][1];
        v[bo + 3] = e[1][1] - e[2][1];
    }
    (v[ev + 22], v[ev + 23], v[ac + 15], v[ou + 10], v[bo + 4]) = (g[2][2], g[0][0], g[0][2], g[1][2], g[0][1]);
    let potential = |d: P3| {
        let r2 = dot(d, d);
        let (a, b, c) = (dot(d, eb[2]), dot(d, eb[0]), dot(d, eb[1]));
        let (r5, r7) = (r2.powf(2.5), r2.powf(3.5));
        let q = b * b - c * c;
        [
            100.0 * (3.0 * a * a - r2) / r5,
            100.0 * q / r5,
            300.0 * (5.0 * a * a * a - 3.0 * a * r2) / r7,
            300.0 * a * q / r7,
        ]
    };
    let d = less(xa[0], xb[0]);
    let step = 0.01;
    for (x, at) in [(2, ev + 24), (0, ac + 16), (1, ou + 11)] {
        let of = |s: f64| potential(std::array::from_fn(|c| d[c] + s * step * ea[x][c]));
        let p: Vec<[f64; 4]> = (1..5)
            .map(|s| [of(f64::from(s)), of(-f64::from(s))])
            .map(|[a, b]| [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]])
            .collect();
        for m in 0..4 {
            v[at + m] = -on * (0.8 * p[0][m] - 0.2 * p[1][m] + 4.0 / 105.0 * p[2][m] - p[3][m] / 280.0) / step;
        }
    }
    v
}

const KIND: [(usize, usize, usize); 4] = [(0, 28, 0), (28, 20, 784), (48, 15, 1184), (63, 5, 1409)];
/// `v m w` over the four squares.
fn through(m: &[f64], v: &[f64; 68], w: &[f64; 68]) -> f64 {
    KIND.iter().map(|&(at, n, sq)| (0..n * n).map(|k| (v[at + k / n] * m[sq + k]) * w[at + k % n]).sum::<f64>()).sum()
}

#[test]
fn d_two_waters_hold_the_pairs_own_squares_alone() {
    // the plain field of two waters: the far charges' clouds past every pair, and no wave
    let plain = |mut f: Law| {
        f.form.rc = 1.0e6;
        f
    };
    let f = plain(law(0));
    // the squares again with the sign of D turned
    let turned = plain({
        let mut l = f.clone();
        l.own = f.c.iter().zip(&f.own).map(|(c, own)| c + (c - own)).collect();
        l
    });
    let d: Vec<f64> = f.c.iter().zip(&f.own).map(|(c, own)| c - own).collect();
    let (mut worst, mut top, mut planted) = (0.0f64, 0.0f64, 0.0f64);
    for (k, gap) in [4.9, 5.3, 6.1, 7.7, 9.2, 10.8, 11.9].into_iter().enumerate() {
        let r = two(&f, gap, 77 + k as u64);
        let (a, b) = r.split_at(3);
        let of = [gathers(&f, a, b, [0.0; 3], true), gathers(&f, b, a, [0.0; 3], true)];
        let own = 0.5 * of.iter().map(|v| through(&d, v, v)).sum::<f64>();
        let s = Scene { side: 1.0e4, ..scene(&r, &f, false) };
        let [good, bad] = [&f, &turned].map(|f| f.run(&s, 1.0, 1.0).0.e[0]);
        worst = worst.max((good - own).abs());
        planted = planted.max((bad - own).abs());
        top = top.max(own.abs());
    }
    println!(
        "(d): two waters: 1/2 f D f within {worst:.1e} of {top:.2e} hartree; D's sign turned misses by {planted:.1e}"
    );
    assert!(worst < 1e-12 && top > 1e-6, "the near third of two waters is the pair's own squares");
    assert!(planted > 1e3 * worst, "the sign of D is not met");
}

#[test]
fn e_the_near_third_is_its_own_formula() {
    let f = law(0);
    let r = slab(&f, 60);
    // the near look's fields, summed here, so that every one of the 68 columns is this file's
    let mut near = f.clone();
    near.form.rc = near.form.r1;
    near.form.off |= COL_FAR | COL_WAVES;
    let (got, counts) = near.run(&scene(&r, &near, true), 1.0, 1.0);
    let n = r.len() / 3;
    let (mut e, mut pairs) = (0.0f64, 0);
    for i in 0..n {
        let mut all = [0.0f64; 68];
        for j in (0..n).filter(|&j| j != i) {
            let wrap = |c: usize| -SIDE * ((r[3 * j][c] - r[3 * i][c]) / SIDE).round();
            let t = [wrap(0), wrap(1), 0.0];
            let d: P3 = std::array::from_fn(|c| r[3 * j][c] + t[c] - r[3 * i][c]);
            if d[0] * d[0] + d[1] * d[1] + d[2] * d[2] >= 196.0 {
                continue;
            }
            pairs += 1;
            let (a, b) = (&r[3 * i..3 * i + 3], &r[3 * j..3 * j + 3]);
            let one = gathers(&f, a, b, t, true);
            e -= 0.5 * through(&f.own, &one, &one);
            let rest = gathers(&f, a, b, t, false);
            (0..68).for_each(|k| all[k] += rest[k]);
        }
        // the nine plain numbers of the pass's near field
        let field = gathered_field(&f, &r, i);
        (0..68).for_each(|k| all[k] += field[k]);
        e += 0.5 * through(&f.c, &all, &all);
    }
    let miss = (e - got.e[0]).abs();
    println!(
        "(e): {n} waters, {} pairs: the near third {:.6} hartree is the formula's within {miss:.1e}",
        counts[0], got.e[0]
    );
    assert_eq!(counts[0] * 2, pairs, "the pairs under 14 bohr");
    assert!(miss < 1e-11 * got.e[0].abs().max(1.0));
}

/// The nine plain places of the near field at molecule `i`: `b1` of the small cloud less that of the near one.
fn gathered_field(f: &Law, r: &[P3], i: usize) -> [f64; 68] {
    let dot = |a: P3, b: P3| a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let seat = |m: &[P3]| -> [P3; 3] {
        let h = |c: usize| f.w0 * (m[1][c] + m[2][c]);
        [std::array::from_fn(|c| (1.0 - 2.0 * f.w0) * m[0][c] + h(c)), m[1], m[2]]
    };
    let cloud = |r2: f64, a: f64| {
        if r2 < a * a {
            let u = r2 / (a * a);
            (4.375 - 5.25 * u + 1.875 * u * u) / a.powi(3)
        } else {
            r2.powf(-1.5)
        }
    };
    let m = &r[3 * i..3 * i + 3];
    let z: P3 = std::array::from_fn(|c| (m[1][c] + m[2][c] - 2.0 * m[0][c]) / (2.0 * f.arm * f.cosine));
    let x: P3 = std::array::from_fn(|c| (m[1][c] - m[2][c]) / (2.0 * f.arm * f.sine));
    let y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    let at = seat(m);
    let mut e = [[0.0f64; 3]; 3];
    for j in (0..r.len() / 3).filter(|&j| j != i) {
        let of = seat(&r[3 * j..3 * j + 3]);
        for k in 0..3 {
            for (s, q) in [-2.0 * f.q, f.q, f.q].into_iter().enumerate() {
                let mut d: P3 = std::array::from_fn(|c| at[k][c] - of[s][c]);
                for c in 0..2 {
                    d[c] -= SIDE * (d[c] / SIDE).round();
                }
                let r2 = dot(d, d);
                let b1 = cloud(r2, f.rs) - cloud(r2, f.r1);
                for (c, a) in [x, y, z].into_iter().enumerate() {
                    e[k][c] += q * b1 * dot(d, a);
                }
            }
        }
    }
    let mut v = [0.0f64; 68];
    let two = |c: usize| e[1][c] + e[2][c] - 2.0 * e[0][c];
    for (at, x) in [
        (19, e[0][2]),
        (20, two(2)),
        (21, e[1][0] - e[2][0]),
        (40, e[0][0]),
        (41, two(0)),
        (42, e[1][2] - e[2][2]),
        (56, e[0][1]),
        (57, two(1)),
        (66, e[1][1] - e[2][1]),
    ] {
        v[at] = x;
    }
    v
}

#[test]
fn f_the_modules_pushes_are_a_slope() {
    // two waters laid as a dimer by the module's own call, every part of the law in the energy it tells
    let mut s = module(0);
    let unit = Record::read(&s.u.m.laws.bank[REC7..LBANK8_BYTES]).unit_l;
    let f = s.u.m.fine.law.as_deref().expect("law 7 stands").clone();
    s.u.m.laws.nodes[4..8].copy_from_slice(&SEVEN.to_le_bytes());
    let mut run = |r: &[P3]| {
        for (k, x) in r.iter().flatten().enumerate() {
            let at = holon_kernel_ref::water5::law::LNODE_HEAD + (8 * k);
            s.u.m.laws.nodes[at..at + 8].copy_from_slice(&x.to_le_bytes());
        }
        let h = holon_kernel_ref::nucleus3::fnv_bytes(&s.u.m.laws.nodes);
        assert_eq!(s.call(|m| m.l_dimer(0, 0.0, 0.0, 0.0, h)), 1, "the pair is laid, code {}", s.u.m.l_why());
        (s.u.m.m_e_pot(), s.u.m.f5()[..6].to_vec())
    };
    let (mut worst, mut top) = (0.0f64, 0.0f64);
    for (k, gap) in [5.2, 7.1, 9.9, 12.7].into_iter().enumerate() {
        let r = two(&f, gap, 500 + k as u64);
        let (_, at) = run(&r);
        let at: Vec<P3> = at.iter().map(|x| x.map(|x| x * unit)).collect();
        let h = 2f64.powi(-12);
        for i in 0..2 {
            for m in 0..6 {
                let mut e = |s: i32| {
                    let mut of = |s: f64| run(&moved(&r, i, m, s * h)).0;
                    of(f64::from(s)) - of(-f64::from(s))
                };
                let slope = (((0.8 * e(1) - 0.2 * e(2)) + (4.0 / 105.0) * e(3)) - e(4) / 280.0) / h;
                worst = worst.max((along(&r, &at, i, m) + slope).abs());
                top = top.max(slope.abs());
            }
        }
    }
    println!("(f): the module on two waters: the slope is met within {worst:.1e} of {top:.2} kJ/mol a bohr");
    assert!(worst < 1e-9 * top.max(1.0), "the module's pushes");
}

#[test]
fn a_the_pins_are_what_this_referee_computes() {
    if cfg!(debug_assertions) {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let (l, h) = (laid(), named());
    let runs = run_all(l, h);
    let at = fields().iter().position(|x| *x == "s_reason").expect("a field");
    let refuse = runs.iter().find(|r| r.name == "refuse").expect("a script");
    let met: std::collections::BTreeSet<i64> =
        refuse.recs.iter().map(|r| if let Cell::Int(x) = r[at] { x } else { -1 }).collect();
    println!("(a): refuse meets the codes {met:?}");
    assert!([1, 5, 6, 7, 13].iter().all(|c| met.contains(c)));
    let mine = pins_json(h, l, &runs, &forming(l));
    assert!(mine == read("pins5s.json"), "kernel/pins5s.json is not what this referee computes");
    let n: usize = runs.iter().map(|r| r.recs.len()).sum();
    println!("(a): pins5s.json, {n} records, by bits");
}
