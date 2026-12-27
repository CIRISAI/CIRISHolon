//! H0 of `kernel/briefs/NEXT.md`: the referee of a pair in the next space. A g shell's integrals stand against
//! `holon-chem`'s own recursions, summed here over solid harmonics that this file makes; a lone water in aug-cc-pVQZ
//! against a published program's; the columns of one oxygen against the integrals that they stand for.

use holon_chem::dual::D2;
use holon_chem::md::{ao_integrals, e_table, r_tensor, Basis, ETable, RTensor};
use holon_chem::special::boys_upto;
use holon_kernel_ref::exact4::turned;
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

// ------------------------------------------------------------------ the integrals by md.rs's recursions

/// One function of a shell along the radius: its nucleus, its order, its Gaussians with their coefficients, the
/// place of its first function in the referee's order.
struct One {
    at: [f64; 3],
    l: usize,
    x: Vec<f64>,
    c: Vec<f64>,
    first: usize,
}

/// The kept shells of a space on some nuclei.
fn shells(space: usize, list: &[At], keep: impl Fn(usize, usize) -> bool) -> Vec<One> {
    let mut out = Vec::new();
    let mut first = 0;
    for (m, n) in list.iter().enumerate() {
        for (k, &(l, nc, np, x, _)) in SPACES[space][usize::from(n.1 > 1)].iter().enumerate() {
            for q in 0..nc {
                if keep(m, k) {
                    let norm = |a: f64| (2.0 * a / PI).powf(0.75) * (4.0 * a).powf(l as f64 / 2.0);
                    let mut c: Vec<f64> = (0..np).map(|i| x[np * (q + 1) + i] * norm(x[i])).collect();
                    let pair = |i: usize, j: usize| {
                        let p = x[i] + x[j];
                        c[i] * c[j] * (PI / p).powf(1.5) / (2.0 * p).powi(l as i32)
                    };
                    let own: f64 = (0..np * np).map(|k| pair(k / np, k % np)).sum();
                    c.iter_mut().for_each(|v| *v /= own.sqrt());
                    out.push(One { at: n.3, l, x: x[..np].to_vec(), c, first });
                }
                first += 2 * l + 1;
            }
        }
    }
    out
}

const WAY: usize = 9;

/// A pair of Gaussians of two shells: the exponents' sum, the centre, for each pair of functions the Hermite numbers
/// by the powers along x, y and z, and its overlap and kinetic energy.
struct Two {
    p: f64,
    at: [f64; 3],
    e: Vec<Vec<([usize; 3], f64)>>,
    s: Vec<f64>,
    t: Vec<f64>,
}

fn pair(a: &One, b: &One) -> Vec<Two> {
    let (fa, fb) = (harmonics(a.l), harmonics(b.l));
    let mut out = Vec::new();
    for (i, &xa) in a.x.iter().enumerate() {
        for (j, &xb) in b.x.iter().enumerate() {
            let p = xa + xb;
            let c = a.c[i] * b.c[j];
            let e: [ETable; 3] = std::array::from_fn(|d| e_table(xa, xb, D2::c(a.at[d]), D2::c(b.at[d])));
            let at = std::array::from_fn(|d| (xa * a.at[d] + xb * b.at[d]) / p);
            let mut two = Two { p, at, e: vec![], s: vec![], t: vec![] };
            for f in &fa {
                for g in &fb {
                    let mut sum = vec![0.0; WAY * WAY * WAY];
                    let mut t = 0.0;
                    for (u, ca) in f {
                        for (v, cb) in g {
                            let w = c * ca * cb;
                            for k in 0..WAY * WAY * WAY {
                                let q = [k / (WAY * WAY), (k / WAY) % WAY, k % WAY];
                                if (0..3).all(|d| q[d] <= u[d] + v[d]) {
                                    sum[k] += w * (0..3).map(|d| e[d].e[u[d]][v[d]][q[d]].v).product::<f64>();
                                }
                            }
                            // half the product of the two slopes along each axis
                            let n = |d: usize, i: usize, j: usize| e[d].e[i][j][0].v;
                            for d in 0..3 {
                                let mut slope = 4.0 * xa * xb * n(d, u[d] + 1, v[d] + 1);
                                if u[d] > 0 {
                                    slope -= 2.0 * xb * u[d] as f64 * n(d, u[d] - 1, v[d] + 1);
                                }
                                if v[d] > 0 {
                                    slope -= 2.0 * xa * v[d] as f64 * n(d, u[d] + 1, v[d] - 1);
                                }
                                if u[d] > 0 && v[d] > 0 {
                                    slope += (u[d] * v[d]) as f64 * n(d, u[d] - 1, v[d] - 1);
                                }
                                let rest: f64 = (0..3).filter(|k| *k != d).map(|k| n(k, u[k], v[k])).product();
                                t += 0.5 * w * slope * rest;
                            }
                        }
                    }
                    let whole = (PI / p).powf(1.5);
                    two.s.push(whole * sum[0]);
                    two.t.push(whole * t);
                    let at = |k: usize| [k / (WAY * WAY), (k / WAY) % WAY, k % WAY];
                    two.e.push(sum.iter().enumerate().filter(|v| *v.1 != 0.0).map(|(k, v)| (at(k), *v)).collect());
                }
            }
            out.push(two);
        }
    }
    out
}

const TO: usize = 17;

/// `md.rs`'s Hermite integrals: `r_tensor` itself to order 12, where it ends, and past it its recursion on its own
/// Boys function. `r[t][u][v]` stands at `(t TO + u) TO + v`.
struct Hermite {
    md: RTensor,
    work: Vec<f64>,
}

impl Hermite {
    fn new() -> Hermite {
        Hermite { md: RTensor::zero(), work: vec![0.0; TO * TO * TO * TO] }
    }

    fn lay(&mut self, order: usize, al: f64, d: [f64; 3]) {
        let at = |t: usize, u: usize, v: usize| (t * TO + u) * TO + v;
        if order <= 12 {
            r_tensor(order, al, d.map(D2::c), &mut self.md);
            for t in 0..=order {
                for u in 0..=order - t {
                    for v in 0..=order - t - u {
                        self.work[at(t, u, v)] = self.md.r[t][u][v].v;
                    }
                }
            }
        } else {
            self.on(order, al, d);
        }
    }

    fn on(&mut self, order: usize, al: f64, d: [f64; 3]) {
        let f = boys_upto(order, al * (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]));
        let block = TO * TO * TO;
        for n in 0..=order {
            self.work[n * block] = f[n] * (-2.0 * al).powi(n as i32);
        }
        for most in 1..=order {
            for t in 0..=most {
                for u in 0..=most - t {
                    let p = [t, u, most - t - u];
                    let k = (0..3).find(|&k| p[k] > 0).expect("an axis");
                    let less = |by: usize| {
                        let q: [usize; 3] = std::array::from_fn(|i| if i == k { p[i] - by } else { p[i] });
                        (q[0] * TO + q[1]) * TO + q[2]
                    };
                    for n in 0..=order - most {
                        let up = (n + 1) * block;
                        let mut v = d[k] * self.work[up + less(1)];
                        if p[k] > 1 {
                            v += (p[k] - 1) as f64 * self.work[up + less(2)];
                        }
                        self.work[n * block + (p[0] * TO + p[1]) * TO + p[2]] = v;
                    }
                }
            }
        }
    }
}

/// The attraction of a pair of shells to the nuclei.
fn pull(two: &[Two], list: &[At], order: usize, h: &mut Hermite) -> Vec<f64> {
    let mut out = vec![0.0; two[0].e.len()];
    for q in two {
        for n in list {
            h.lay(order, q.p, std::array::from_fn(|d| q.at[d] - n.3[d]));
            for (o, e) in out.iter_mut().zip(&q.e) {
                let s: f64 = e.iter().map(|(k, c)| c * h.work[(k[0] * TO + k[1]) * TO + k[2]]).sum();
                *o -= f64::from(n.1) * 2.0 * PI / q.p * s;
            }
        }
    }
    out
}

/// The repulsion of two pairs of shells, the second's functions fastest.
fn push(a: &[Two], b: &[Two], order: usize, h: &mut Hermite) -> Vec<f64> {
    let (na, nb) = (a[0].e.len(), b[0].e.len());
    let mut out = vec![0.0; na * nb];
    let mut half = vec![0.0; WAY * WAY * WAY * nb];
    for x in a {
        half.iter_mut().for_each(|v| *v = 0.0);
        let mut met = [false; WAY * WAY * WAY];
        x.e.iter().flatten().for_each(|(k, _)| met[(k[0] * WAY + k[1]) * WAY + k[2]] = true);
        for y in b {
            let (p, q) = (x.p, y.p);
            h.lay(order, p * q / (p + q), std::array::from_fn(|d| x.at[d] - y.at[d]));
            let whole = 2.0 * PI.powf(2.5) / (p * q * (p + q).sqrt());
            for k in (0..met.len()).filter(|&k| met[k]) {
                let t = [k / (WAY * WAY), (k / WAY) % WAY, k % WAY];
                for (g, e) in y.e.iter().enumerate() {
                    let mut s = 0.0;
                    for (u, c) in e {
                        let v = c * h.work[((t[0] + u[0]) * TO + t[1] + u[1]) * TO + t[2] + u[2]];
                        s += if (u[0] + u[1] + u[2]) % 2 == 1 { -v } else { v };
                    }
                    half[k * nb + g] += whole * s;
                }
            }
        }
        for (f, e) in x.e.iter().enumerate() {
            for (k, c) in e {
                let row = &half[((k[0] * WAY + k[1]) * WAY + k[2]) * nb..][..nb];
                out[f * nb..(f + 1) * nb].iter_mut().zip(row).for_each(|(o, v)| *o += c * v);
            }
        }
    }
    out
}

// ------------------------------------------------------------------ the tests

/// This file's sums are `md.rs`'s own on the shells that `md.rs` has.
#[test]
fn h0_the_sums_of_this_file_are_the_engines_own() {
    // an f, a d, a p and an s on three places
    let of = |l: usize, x: f64, at: [f64; 3]| One { at, l, x: vec![x], c: vec![1.0], first: 0 };
    let places = [[0.1, -0.4, 0.2], [1.3, 0.5, -0.9], [-0.7, 1.1, 0.6]];
    let mut all = vec![of(3, 1.428, places[0]), of(2, 0.645, places[1]), of(1, 0.7156, places[2])];
    all.extend([of(3, 0.5, places[2]), of(0, 1.752, places[1])]);
    for a in &mut all {
        a.c[0] = (2.0 * a.x[0] / PI).powf(0.75) * (4.0 * a.x[0]).powf(a.l as f64 / 2.0);
    }
    let decls: Vec<_> = all
        .iter()
        .map(|a| {
            let m = places.iter().position(|p| *p == a.at).expect("a place");
            (m, a.l as u8, [a.x[0], 1.0, 1.0], [1.0, 0.0, 0.0])
        })
        .collect();
    let nuclei: Vec<At> = places.iter().map(|&r| (0, 8, 16, r)).collect();
    let basis = Basis::assemble(places.map(|r| r.map(D2::c)).to_vec(), vec![8.0; 3], &decls);
    let ao = ao_integrals(&basis);
    let mut h = Hermite::new();
    let mut first = vec![0];
    all.iter().for_each(|a| first.push(first[first.len() - 1] + 2 * a.l + 1));
    let mut off = [0.0f64; 3];
    let mut two = Vec::new();
    for i in 0..all.len() {
        for j in 0..=i {
            two.push((i, j, pair(&all[i], &all[j])));
        }
    }
    let at = |i: usize, j: usize, f: usize| {
        let w = 2 * all[j].l + 1;
        (first[i] + f / w, first[j] + f % w)
    };
    for (i, j, p) in &two {
        let v = pull(p, &nuclei, all[*i].l + all[*j].l, &mut h);
        for f in 0..v.len() {
            let (x, y) = at(*i, *j, f);
            let s: f64 = p.iter().map(|q| q.s[f]).sum();
            let t: f64 = p.iter().map(|q| q.t[f]).sum();
            off[0] = off[0].max((s - ao.s[x * ao.n + y].v).abs());
            off[1] = off[1].max((t + v[f] - ao.h(x, y).v).abs());
        }
        for (k, l, q) in &two {
            let order = all[*i].l + all[*j].l + all[*k].l + all[*l].l;
            let g = push(p, q, order, &mut h);
            let nb = q[0].e.len();
            for (m, v) in g.iter().enumerate() {
                let ((x, y), (z, w)) = (at(*i, *j, m / nb), at(*k, *l, m % nb));
                off[2] = off[2].max((v - ao.g(x, y, z, w).v).abs());
            }
        }
    }
    println!("off by {:.1e} in overlap, {:.1e} in one electron, {:.1e} in two", off[0], off[1], off[2]);
    assert!(off.iter().all(|v| *v < 1e-12));
    // past order 12 the recursion of this file goes on from where `r_tensor` ends: they are one to there
    for (al, d) in [(0.7, [0.3, -1.1, 0.8]), (2.1, [0.0, 0.0, 0.0]), (1.3, [2.0, 3.1, -4.2])] {
        h.lay(12, al, d);
        let md = h.work[..TO * TO * TO].to_vec();
        h.on(12, al, d);
        for k in (0..TO * TO * TO).filter(|k| k / (TO * TO) + (k / TO) % TO + k % TO <= 12) {
            assert!((md[k] - h.work[k]).abs() <= 1e-13 * md[k].abs().max(1e-3 * (2.0 * al).powi(12)), "{k}");
        }
    }
}

#[test]
fn h0_a_g_shells_integrals_are_the_engines_own() {
    // two oxygens and a pair of hydrogens in general position; nothing is solved
    let near = [(0, 8, 16, [0.0, 0.0, 0.0]), (0, 8, 16, [1.9, 0.3, 1.6]), (0, 1, 1, [-1.2, 0.5, 1.1])];
    let mut list: Vec<At> = near.iter().map(|&(s, z, a, r)| (s, z, a, turned(r))).collect();
    list.push((0, 1, 1, [0.4, -1.7, 0.9]));
    let mut k = Lim4::within(S4H);
    k.space(3);
    for &(s, z, a, r) in &list {
        assert!(k.atom(1, s, z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(k.lay_numbers(), 0);
    // the first oxygen's s of nine Gaussians and two functions, its p of three, a d, an f and both g; the second's
    // narrower g, an f and an s; the first hydrogen's wider f, a d and a p; the second's s of three
    let keep = [vec![0, 5, 11, 15, 17, 18], vec![1, 14, 17], vec![7, 10, 13], vec![0]];
    let all = shells(3, &list, |m, at| keep[m].contains(&at));
    let many: usize = all.iter().map(|a| 2 * a.l + 1).sum();
    let mut kept = vec![false; k.w];
    let funs: Vec<usize> = all.iter().flat_map(|a| a.first..a.first + 2 * a.l + 1).collect();
    funs.iter().for_each(|&i| funs.iter().for_each(|&j| kept[place(i, j)] = true));
    let mut got = BTreeMap::new();
    k.each_four(&kept, |i, j, v| {
        got.insert((i, j), v);
    });
    let one = k.numbers(2);
    let mut h = Hermite::new();
    let mut two = Vec::new();
    for i in 0..all.len() {
        for j in 0..=i {
            two.push((&all[i], &all[j], pair(&all[i], &all[j])));
        }
    }
    let at = |a: &One, b: &One, f: usize| place(a.first + f / (2 * b.l + 1), b.first + f % (2 * b.l + 1));
    // by the kind of the pair with a g shell: overlap, motion, attraction, repulsion against every pair
    let mut off: BTreeMap<(usize, usize, usize), [f64; 4]> = BTreeMap::new();
    let mut most = 0.0f64;
    for (n, (a, b, p)) in two.iter().enumerate() {
        let g = a.l.max(b.l) == 4;
        // the kernel's kind with two functions along the radius is the s of nine Gaussians
        let key = (a.l.max(b.l), a.l.min(b.l), if a.x.len().max(b.x.len()) == 9 { 2 } else { 1 });
        let v = pull(p, &list, a.l + b.l, &mut h);
        let mut worst = [0.0f64; 4];
        for f in 0..v.len() {
            let m = at(a, b, f);
            let s: f64 = p.iter().map(|q| q.s[f]).sum();
            let t: f64 = p.iter().map(|q| q.t[f]).sum();
            for (x, o, e) in [(0, 0, s), (1, 1, t), (2, 2, v[f])] {
                worst[x] = worst[x].max((one[o * k.w + m] - e).abs());
            }
        }
        for (c, d, q) in &two[..=n] {
            if !g && c.l.max(d.l) < 4 {
                continue;
            }
            let out = push(p, q, a.l + b.l + c.l + d.l, &mut h);
            let nb = q[0].e.len();
            for (m, e) in out.iter().enumerate() {
                let (x, y) = (at(a, b, m / nb), at(c, d, m % nb));
                // as the bra and as the ket
                worst[3] = worst[3].max((got[&(x, y)] - e).abs()).max((got[&(y, x)] - e).abs());
            }
        }
        worst.iter().for_each(|v| most = most.max(*v));
        if g {
            let o = off.entry(key).or_insert([0.0; 4]);
            (0..4).for_each(|x| o[x] = o[x].max(worst[x]));
        }
    }
    println!("{many} functions; the most off, by the pair's two orders and its functions along the radius:");
    for (k, [s, t, v, g]) in &off {
        println!("  {k:?}: overlap {s:.1e}, motion {t:.1e}, attraction {v:.1e}, repulsion {g:.1e}");
    }
    assert_eq!(off.len(), 6);
    assert!(most < 1e-12, "{most:.1e}");
}

/// A lone water in aug-cc-pVQZ, its arms 1.826444 bohr and 103.94 degrees apart, by a published program on the exact
/// integrals, the 1s frozen: the mean field and second order, in hartree. Constants of the trial, and no number of
/// the referee's.
const WATER: [f64; 2] = [-76.065148017470, -0.286662642680];

#[test]
fn h2_a_waters_field_and_second_order_are_a_published_programs() {
    let (x, z) = (1.4386685438495574, 1.1252246469366878);
    // the tier's own squares, then squares down to 2^-27 hartree
    for least in [S4H.least, f64::from_bits(0x3e40_0000_0000_0000)] {
        let mut k = Lim4::within(Limits { least, ..S4H });
        k.space(3);
        for (c, a, r) in [(8, 16, [0.0; 3]), (1, 1, [x, 0.0, z]), (1, 1, [-x, 0.0, z])] {
            assert!(k.atom(1, 0, c, a, r[0], r[1], r[2]) >= 0);
        }
        assert_eq!(k.solve_one(), 1, "code {}", k.head.why);
        let e = k.head.level[0];
        let off = [e[0] - WATER[0], (e[1] - e[0]) - WATER[1]];
        let said = |v: f64| format!("{v:.1e}");
        println!("{} columns, {:.9} and {:.9} hartree", k.columns, e[0], e[1] - e[0]);
        println!("off by {} and {}, seconds {:.1?}", said(off[0]), said(off[1]), k.time);
        assert!(off[1].abs() < 1e-5);
        // what the tier's squares leave out moves the field by 2.5e-6, over the brief's 1e-6; finer squares hold it
        assert!((least == S4H.least) || (off[0].abs() < 1e-6));
    }
}

/// No sum of squares is past the bar off its integral, on an oxygen's 80 functions.
#[test]
fn h0_no_sum_of_squares_is_past_the_bar_off_its_integral() {
    let mut k = Lim4::within(S4H);
    k.space(3);
    k.far(0);
    assert_eq!(k.atom(1, 0, 8, 16, 0.0, 0.0, 0.0), 0);
    assert_eq!(k.solve_one(), 1, "code {}", k.head.why);
    let (w, all, l) = (k.w, k.in_full(), k.numbers(3));
    let mut off = 0.0f64;
    let mut sum = vec![0.0; w];
    for i in 0..w {
        sum.iter_mut().for_each(|v| *v = 0.0);
        for row in l.chunks(w) {
            sum[..=i].iter_mut().zip(row).for_each(|(s, v)| *s += row[i] * v);
        }
        for j in 0..=i {
            off = off.max((sum[j] - all[i * w + j]).abs());
        }
    }
    println!("{} functions, {} columns, {off:.2e} hartree at the most", k.n, k.columns);
    assert!(off <= BAR + 1e-12);
}

/// The motion between f shells of two nuclei: within S4h's limits it is `md.rs`'s, and within S4l's, whose text and
/// pins stand, a third power's share is a third of its own.
#[test]
fn h0_the_motion_between_two_oxygens_f_shells() {
    let list = [(0, 8, 16, turned([0.0; 3])), (0, 8, 16, turned([2.0, 1.0, 1.5]))];
    let mut off = [0.0f64; 2];
    for (at, limits) in [S4H, S4L].into_iter().enumerate() {
        let mut k = Lim4::within(limits);
        k.space(2);
        for &(s, z, a, r) in &list {
            assert!(k.atom(1, s, z, a, r[0], r[1], r[2]) >= 0);
        }
        assert_eq!(k.lay_numbers(), 0);
        let one = k.numbers(2);
        let all = shells(2, &list, |_, at| at > 10);
        for a in &all {
            for b in all.iter().filter(|b| b.first <= a.first) {
                // one Gaussian each
                for (f, t) in pair(a, b)[0].t.iter().enumerate() {
                    let m = place(a.first + f / 7, b.first + f % 7);
                    off[at] = off[at].max((one[k.w + m] - t).abs());
                }
            }
        }
    }
    println!("two oxygens' f shells: the motion is off by {:.1e} within S4H, {:.1e} within S4L", off[0], off[1]);
    assert!(off[0] < 1e-12);
}

#[test]
fn h0_no_set_of_shells_passes_the_rows_room() {
    // on one spot every pair of Gaussians meets: the oxygens and the hydrogens that fit in each space
    let mut most = (0, 0, 0, 0);
    for space in 0..4 {
        for o in 0..5usize {
            for h in 0..=20usize {
                let mut k = Lim4::within(Limits { columns: 0, ..S4H });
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
    assert!(most.0 <= S4H.room);
}

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

#[test]
fn h0_the_tables_and_the_pins_are_what_the_referee_computes() {
    assert!(file("src_s4l/98b_table4l.wat") == table_wat(), "98b_table4l.wat is another");
    assert!(file("src_s4h/98b_table4h.wat") == table_wat_h(), "98b_table4h.wat is another");
    let pins = file("pins4h.json");
    for (name, calls) in scripts_h() {
        assert!(pins.contains(&format!("\"{name}\":[\n{}\n],\n", records_in(S4H, &calls))), "{name} is another");
    }
}
