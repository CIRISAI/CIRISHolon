//! The referee's own checks of law 6 (`engine/kernel/briefs/WHOLE.md`, brief 26), read before any other S5u test.
//!
//! (a) `pins5u.json` is what this referee computes, and its `refuse` meets every code of the law; (b) the force and
//! the turning on every molecule asked are the energy's slope: a whole look with waves, a near look, one with each
//! part left out; (c) a weighed look is the sum of looks: `wf` of the whole and `wn - wf` of the near; (d) a planted
//! `b3`, a round left out of the seats' push, and the own clouds left in the waves each break the slope; (e) the
//! pass on two waters and on three is the fits' own reading of the row.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5u_ref -- --nocapture --test-threads=1
//! ```
//!
//! The form of (b) to (d) is laid here from random symmetric squares, so no test of the pass waits for a map.

#[path = "../examples/pin5u.rs"]
mod pins;

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::fit5u::{HEAD, ROW2, ROW3};
use holon_kernel_ref::water5::law::{Record, LNODE_HEAD};
use holon_kernel_ref::water5::seat5::REC5;
use holon_kernel_ref::water5::whole5::*;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5z::{rows, Hashes};
use pins::{fields, hashes, pins_json, read, run_all, From};
use std::sync::OnceLock;

type P3 = [f64; 3];

fn all() -> &'static (From, Hashes, Module) {
    static A: OnceLock<(From, Hashes, Module)> = OnceLock::new();
    A.get_or_init(|| {
        let s = From::read();
        let (h, u) = hashes(&s);
        (s, h, u)
    })
}

/// A row of numbers in `[-1, 1)`, one after another.
struct Dice(u64);
impl Dice {
    fn next(&mut self) -> f64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 11) as f64) / ((1u64 << 52) as f64) - 1.0
    }
}

/// A form with random symmetric squares, the seat's three squares at 0.0.
fn form(off: i32) -> Form {
    let mut d = Dice(0x9e37_79b9_7f4a_7c15);
    let mut c = vec![0.0f64; SQUARES];
    for k in KINDS {
        for a in 0..k.n {
            for b in a..k.n {
                let x = 0.05 * d.next();
                if a == b && a == k.contacts && k.n > 4 {
                    continue;
                }
                c[k.square + (k.row * a) + b] = x;
                c[k.square + (k.row * b) + a] = x;
            }
        }
    }
    let half = 0.91f64;
    Form {
        rc: RC,
        r1: R1,
        kmax: KMAX,
        rs: RS,
        damp: 2.0,
        c9: 300.0,
        q: 0.58,
        w0: 0.2,
        arm: 1.81,
        sine: half.sin(),
        cosine: half.cos(),
        al: [9.9, 8.7, 9.1],
        p0: 1.0,
        p1: 1.0,
        off,
        c,
        far: far_table(2.0),
    }
}

/// Half of it is over the clouds' reach and two of the arm, so that no pair of sites has a second image in reach.
const SIDE: f64 = 45.0;
/// The cells' side, bohr.
const CELL: f64 = 34.0 / 6.0;

/// `n` rigid waters in a slab of side `SIDE` bohr, an oxygen a cell, shifted and turned at random.
fn slab(f: &Form, n: usize) -> Vec<P3> {
    let mut d = Dice(0x1234_5678_9abc_def1);
    let mut r = Vec::new();
    for i in 0..n {
        let cell = [i % 6, (i / 6) % 6, i / 36];
        let o: P3 = std::array::from_fn(|c| (cell[c] as f64) * CELL + (0.5 * d.next()));
        let unit = |v: P3| {
            let l = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            v.map(|x| x / l)
        };
        let z = unit([d.next(), d.next(), d.next()]);
        let a = [d.next(), d.next(), d.next()];
        let t = a[0] * z[0] + a[1] * z[1] + a[2] * z[2];
        let x = unit(std::array::from_fn(|c| a[c] - t * z[c]));
        r.push(o);
        for s in [1.0, -1.0] {
            r.push(std::array::from_fn(|c| o[c] + f.arm * (s * f.sine * x[c] + f.cosine * z[c])));
        }
    }
    r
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
            if k < 3 { f[k] } else { (x[a] - o[a]) * f[b] - (x[b] - o[b]) * f[a] }
        })
        .sum()
}

/// The largest miss between the forces and the slope of the energy, from eight places about each point, and the
/// largest slope, over seven molecules and the six moves of each.
fn miss(f: &Form, n: usize, column: bool, plant: Plant) -> (f64, f64) {
    let r = slab(f, n);
    let run = |r: &[P3]| f.run(&Scene { r5: r, n, side: SIDE, ext: f.arm, column }, 1.0, 1.0, plant);
    let at = run(&r);
    let h = 2f64.powi(-8);
    let (mut most, mut top) = (0.0f64, 0.0f64);
    for i in (0..n).step_by(n.div_ceil(5)) {
        for k in 0..6 {
            let e = |s: i32| {
                let of = |s: f64| run(&moved(&r, i, k, s * h)).pot;
                of(f64::from(s)) - of(-f64::from(s))
            };
            let slope = (((0.8 * e(1) - 0.2 * e(2)) + (4.0 / 105.0) * e(3)) - e(4) / 280.0) / h;
            most = most.max((along(&r, &at.f, i, k) + slope).abs());
            top = top.max(slope.abs());
        }
    }
    (most, top)
}

#[test]
fn b_the_force_is_the_slope() {
    let full = COL_NEAR | COL_FAR | COL_WAVES | COL_SECOND;
    let looks = [(0, true), (0, false), (COL_NEAR, true), (COL_SECOND, true), (COL_WAVES, true), (full, true)];
    for (off, column) in looks {
        let (most, top) = miss(&form(off), 45, column, Plant::None);
        println!("(b): off {off}, waves {column}: the slope is met within {most:.1e} of {top:.3} hartree a bohr");
        assert!(most < 1e-9 * top.max(1.0), "off {off}");
    }
    // a near look is a whole one whose clouds are the near ones, with neither waves nor a far third
    let f = form(0);
    let r = slab(&f, 45);
    let s = Scene { r5: &r, n: 45, side: SIDE, ext: f.arm, column: true };
    let near = f.run(&s, 1.0, 0.0, Plant::None);
    let twin = Form { rc: R1, off: COL_FAR | COL_WAVES, ..form(0) };
    let whole = twin.run(&s, 1.0, 1.0, Plant::None);
    assert!(near.f == whole.f && near.pot == 0.0, "the near look is the near clouds' own pass, by bits");
    let (most, top) = miss(&twin, 45, true, Plant::None);
    println!("(b): the near look: the slope is met within {most:.1e} of {top:.3} hartree a bohr");
    assert!(most < 1e-9 * top.max(1.0));
}

#[test]
fn c_a_weighed_look_is_the_sum_of_looks() {
    let f = form(0);
    let r = slab(&f, 60);
    let s = Scene { r5: &r, n: 60, side: SIDE, ext: f.arm, column: true };
    let [near, whole] = [0.0, 1.0].map(|wf| f.run(&s, 1.0, wf, Plant::None));
    for (wn, wf) in [(1.0, 2.0), (1.0, 4.0), (0.0, 1.0)] {
        let w = f.run(&s, wn, wf, Plant::None);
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

#[test]
fn d_the_planted_faults_are_met() {
    let faults = [
        (Plant::Third, "b3 of the point inside the small cloud"),
        (Plant::OneRound, "one round in the seats' push"),
    ];
    for (plant, name) in faults {
        // the small cloud reaches the seats of the slab where its radius does
        let f = Form { rs: if plant == Plant::Third { 6.5 } else { RS }, ..form(0) };
        let (good, _) = miss(&f, 45, true, Plant::None);
        let (most, _) = miss(&f, 45, true, plant);
        println!("(d): {name}: the slope is missed by {most:.1e}, and by {good:.1e} with no fault");
        assert!(most > 1e3 * good && good < 1e-9, "{name} is not met");
    }
    // the own clouds left in are a law of their own, and its slope is right: a lone molecule bends in its own field
    let f = Form { kmax: 0.9, ..form(0) };
    let r = slab(&f, 1);
    let bent = |plant| f.run(&Scene { r5: &r, n: 1, side: 60.0, ext: f.arm, column: true }, 1.0, 1.0, plant).e[1];
    let [good, own] = [Plant::None, Plant::OwnLeft].map(|p| bent(p).abs());
    println!("(d): a lone molecule bends by {good:.1e} hartree, and by {own:.1e} with its own clouds left in");
    assert!(own > 100.0 * good, "the own clouds left in are not met");
}

/// The sites of a map's row, bohr.
fn sites(map: &[u8], at: usize, n: usize) -> Vec<P3> {
    let word = |k: usize| f64::from_le_bytes(map[at + (8 * k)..][..8].try_into().unwrap());
    (0..n).map(|s| std::array::from_fn(|c| word((3 * s) + c))).collect()
}

#[test]
fn e_the_pass_is_the_fits_own_reading() {
    let (s, h, own) = all();
    let unit = Record::read(&own.m.laws.bank[REC5..]).unit_e;
    let mut u = own.clone();
    assert_eq!(u.u_law(6, 0, h.get("uf6")), 0);
    // the plain field: the far charges' clouds past every pair
    u.f.words[32..40].copy_from_slice(&1.0e6f64.to_le_bytes());
    u.reform();
    u.m.laws.nodes[4..8].copy_from_slice(&6i32.to_le_bytes());
    let (mut worst, mut pairs) = (0.0f64, 0);
    for i in (0..rows(&s.pairs) as usize).step_by(9) {
        let r = sites(&s.pairs, HEAD + (ROW2 * i), 6);
        // the pass switches the walls and the far pull off from 12 bohr to 14, and the fit reads them whole
        let far = (0..9).map(|k| {
            let (a, b) = (r[k / 3], r[3 + (k % 3)]);
            (0..3).map(|c| (a[c] - b[c]) * (a[c] - b[c])).sum::<f64>().sqrt()
        });
        if far.fold(0.0, f64::max) >= 12.0 {
            continue;
        }
        // about its first oxygen: a row keeps the places of the frame it was drawn from
        for (k, x) in r.iter().flatten().enumerate() {
            u.m.laws.nodes[LNODE_HEAD + (8 * k)..][..8].copy_from_slice(&(x - r[0][k % 3]).to_le_bytes());
        }
        let fnv = fnv_bytes(&u.m.laws.nodes);
        assert_eq!(u.call(|m| m.l_dimer(0, 0.0, 0.0, 0.0, fnv)), 1, "pair {i} is laid, code {}", u.m.l_why());
        worst = worst.max((u.m.m_e_pot() - (u.f.u_pair(&u.m, i as i32) * unit)).abs());
        pairs += 1;
    }
    println!("(e): {pairs} pairs: the pass is the fit's reading within {worst:.1e} kJ/mol");
    assert!(worst < 1e-9 && pairs > 50);
    let form = u.m.whole.form.as_deref().expect("law 6 stands");
    let plain = Form { p0: unit, p1: 1.0, off: COL_FAR, ..form.clone() };
    let energy = |r: &[P3]| {
        let s = Scene { r5: r, n: r.len() / 3, side: 1.0e4, ext: form.arm, column: false };
        plain.run(&s, 1.0, 1.0, Plant::None).pot
    };
    let (mut worst, mut top) = (0.0f64, 0.0f64);
    for i in (0..rows(&s.triples) as usize).step_by(5) {
        let r = sites(&s.triples, HEAD + (ROW3 * i), 9);
        let two = |a: usize, b: usize| energy(&[&r[3 * a..3 * a + 3], &r[3 * b..3 * b + 3]].concat());
        let third = energy(&r) - ((two(0, 1) + two(0, 2)) + two(1, 2));
        let line = u.f.u_third(&u.m, i as i32) * unit;
        worst = worst.max((third - line).abs());
        top = top.max(line.abs());
    }
    println!("(e): the triples: the pass is the fit's reading within {worst:.1e} kJ/mol, the largest {top:.2}");
    assert!(worst < 1e-9);
}

#[test]
fn a_the_pins_are_what_this_referee_computes() {
    if cfg!(debug_assertions) {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let (s, h, u) = all();
    let runs = run_all(s, h);
    let at = fields().iter().position(|x| *x == "u_reason").expect("a field");
    let met: std::collections::BTreeSet<i64> = runs
        .iter()
        .find(|r| r.name == "refuse")
        .expect("a script")
        .recs
        .iter()
        .map(|r| if let Cell::Int(x) = r[at] { x } else { -1 })
        .collect();
    println!("(a): refuse meets the codes {met:?}");
    assert!([1, 3, 5, 6, 7, 9, 10, 11, 12].iter().all(|c| met.contains(c)));
    let mine = pins_json(h, u, s, &runs);
    assert!(mine == read("pins5u.json"), "kernel/pins5u.json is not what this referee computes");
    let n: usize = runs.iter().map(|r| r.recs.len()).sum();
    println!("(a): pins5u.json, {n} records, by bits");
}
