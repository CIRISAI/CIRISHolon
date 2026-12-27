//! The referee's own checks of what pulls an arm (`engine/kernel/briefs/PULLS.md`, brief 32), read before any other
//! S4r test. A test that reads a formula also breaks it, and the broken one stands past the bar.
//!
//! (a) `pins4r.json` is what this referee computes; (b) with the rest unmoved the answers to S4d's pairs are
//! `arms4.rs`'s, and with it moved they are `arms4.rs`'s of the same energies read about the new rest; (c) a pair and
//! a triple turned, mirrored or in another order keep their word; (d) the columns are the products that this file
//! lists, and the odd ones turn with the arms; (e) a form gives its own numbers' pulls back; (f) far bodies have no
//! word, and the held water is the brief's; (g) the two numbers and the two solves.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel4r_ref -- --nocapture --test-threads=1
//! ```

#[path = "../examples/pin4r.rs"]
mod pins;

use holon_kernel_ref::arms4::{CV, XK};
use holon_kernel_ref::water5::form5::{self, Form, OWN, PULLS, ROW};
use holon_kernel_ref::water5::pull4::{self, Pull, Pulls, AT_FNV, DEL, HEAD, HELD};
use pins::{exchanged, head, pins_json, Laid, KERNEL, KJ, REST};
use std::sync::OnceLock;

fn laid() -> &'static Laid {
    static A: OnceLock<Laid> = OnceLock::new();
    A.get_or_init(Laid::read)
}
fn put(b: &mut [u8], k: usize, x: f64) {
    b[8 * k..][..8].copy_from_slice(&x.to_le_bytes());
}
fn word(b: &[u8], k: usize) -> f64 {
    f64::from_le_bytes(b[8 * k..][..8].try_into().unwrap())
}
/// The record with S4d's own states about a rest.
fn resting(del: [f64; 3]) -> Vec<u8> {
    let at = laid();
    let mut b = head(&at.maps.three, &at.arms, &at.field, del).0;
    b.resize(pull4::RECORD, 0);
    b
}
/// The words of rows of coordinates, kJ/mol, by a record.
fn words(rec: &[u8], rows: &[Vec<f64>]) -> Vec<f64> {
    let mut f = Form::new([0.0; 6]);
    f.pulls = rec.to_vec();
    for (i, x) in rows.iter().enumerate() {
        x.iter().enumerate().for_each(|(k, &x)| put(&mut f.room[ROW * i..], k, x));
    }
    assert_eq!(f.r_words(rows.len() as i32), 0, "code {}", f.why);
    (0..rows.len()).map(|i| KJ * word(&f.room[ROW * i..], 28)).collect()
}
fn sealed(mut rec: Vec<u8>) -> Vec<u8> {
    let mut f = Form::new([0.0; 6]);
    f.pulls = rec.clone();
    let h = f.r_hash();
    rec[8 * AT_FNV..].copy_from_slice(&h.to_le_bytes());
    rec
}

#[test]
fn a_the_pins_are_the_referees() {
    let stood = std::fs::read_to_string(format!("{KERNEL}/pins4r.json")).expect("read pins4r.json");
    assert!(stood == pins_json(laid()), "pins4r.json is not what the referee computes: run examples/pin4r.rs");
}

/// `arms4.rs`'s answer to an energy `v` of the three coordinates, read about the rest `del`.
fn by_arms(del: [f64; 3], v: &dyn Fn([f64; 3]) -> f64) -> f64 {
    let at = laid();
    let mut a = holon_kernel_ref::arms4::Arms { h: at.arms.h, m: at.arms.m.clone() };
    let own = |k: usize| a.m[holon_kernel_ref::arms4::EN + 32 + 196 + k];
    let h = [a.m[CV + 10], a.m[CV + 10], a.m[CV + 138]];
    let e: [f64; 6] = std::array::from_fn(|j| {
        let mut x = del;
        x[j / 2] += [-1.0, 1.0][j % 2] * h[j / 2];
        (v(x) - v(del)) + (own([1, 2, 1, 2, 3, 4][j]) - own(0))
    });
    a.answer(e).expect("an answer") + v(del)
}

#[test]
fn b_the_answers_are_the_arms() {
    let at = laid();
    let (still, moved) = (Pulls::read(&resting([0.0; 3])), Pulls::read(&resting(REST)));
    let wrong = Pulls::read(&resting(REST.map(|x| -x)));
    let mut a = holon_kernel_ref::arms4::Arms { h: at.arms.h, m: at.arms.m.clone() };
    let (mut off, mut turned, mut sign, mut half) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    for p in &at.pairs {
        for (i, e) in p.all.iter().enumerate() {
            assert_eq!(a.put(3, i as i32, *e), 1);
        }
        for w in 0..2 {
            let q = pull4::pulled(&resting(REST), p.e[w]);
            let said = a.water(3, w as i32).expect("an answer");
            off = off.max((still.answer(&q).unwrap().0 - said).abs());
            // the same energy read about the moved rest
            let v = |x: [f64; 3]| (0..3).map(|k| (q.g[k] * x[k]) + ((0.5 * q.c[k]) * (x[k] * x[k]))).sum::<f64>();
            let by = by_arms(REST, &v);
            turned = turned.max((moved.answer(&q).unwrap().0 - by).abs());
            sign = sign.max((wrong.answer(&q).unwrap().0 - by).abs());
            let twice = Pull { g: q.g, c: q.c.map(|c| 2.0 * c) };
            half = half.max((moved.answer(&twice).unwrap().0 - by).abs());
        }
    }
    println!("off arms4.rs by {off:.1e} hartree with the rest unmoved, {turned:.1e} with it moved;");
    println!("  with its other sign by {:.3} kJ/mol, and the curve without its half by {:.3}", KJ * sign, KJ * half);
    assert!(off < 1e-12 && turned < 1e-12);
    assert!(KJ * sign > 0.01 && KJ * half > 0.01);
    // no pull, no answer, by bits
    assert_eq!(moved.answer(&Pull::default()).unwrap().0, 0.0);
    // the states are S4d's own, and the mean place is the lone water's about the moved rest
    let m = moved.answer(&Pull::default()).unwrap().1;
    assert_eq!(m[0], REST[0] + at.arms.m[XK]);
}

/// A row turned, and mirrored where `flip` stands.
fn turn(x: &[f64], flip: bool) -> Vec<f64> {
    let (c, s) = (0.6f64, 0.8f64);
    x.chunks_exact(3)
        .flat_map(|r| {
            let y = [(c * r[0]) - (s * r[1]), (s * r[0]) + (c * r[1]), if flip { -r[2] } else { r[2] }];
            [y[0] + 1.0, (c * y[1]) - (s * y[2]), (s * y[1]) + (c * y[2])]
        })
        .collect()
}
/// The hydrogens of water `w` exchanged.
fn swapped(x: &[f64], w: usize) -> Vec<f64> {
    let mut o = x.to_vec();
    (0..3).for_each(|c| o.swap((9 * w) + 3 + c, (9 * w) + 6 + c));
    o
}
fn order(x: &[f64], by: [usize; 3]) -> Vec<f64> {
    by.iter().flat_map(|&w| x[9 * w..(9 * w) + 9].to_vec()).collect()
}
fn apart(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).fold(0.0, |m, (a, b)| m.max((a - b).abs()))
}
fn triples(n: usize) -> Vec<Vec<f64>> {
    let b = laid().rows(OWN, n);
    (0..n).map(|i| (0..27).map(|k| word(&b[ROW * i..], k)).collect()).collect()
}

#[test]
fn c_a_body_turned_keeps_its_word() {
    let at = laid();
    let two: Vec<Vec<f64>> = at.pairs.iter().map(|p| p.x.to_vec()).collect();
    let three = triples(60);
    let rec = &at.numbers;
    let (a, b) = (words(rec, &two), words(rec, &three));
    let of = |rows: &[Vec<f64>], f: &dyn Fn(&[f64]) -> Vec<f64>| rows.iter().map(|x| f(x)).collect::<Vec<_>>();
    let mut worst = 0.0f64;
    for f in [
        &(|x: &[f64]| turn(x, false)) as &dyn Fn(&[f64]) -> Vec<f64>,
        &|x| turn(x, true),
        &|x| swapped(x, 0),
        &|x| swapped(x, 1),
    ] {
        worst = worst.max(apart(&a, &words(rec, &of(&two, f)))).max(apart(&b, &words(rec, &of(&three, f))));
    }
    worst = worst.max(apart(&a, &words(rec, &of(&two, &|x| exchanged(x)))));
    for by in [[1, 0, 2], [2, 1, 0], [1, 2, 0]] {
        worst = worst.max(apart(&b, &words(rec, &of(&three, &|x| order(x, by)))));
    }
    println!("a body turned, mirrored or in another order keeps its word within {worst:.1e} kJ/mol");
    assert!(worst < 1e-9);
    // the arms exchanged, each has the other's slope and curve; an odd target on the even columns does not turn so
    let p = Pulls::read(rec);
    let pull = |x: &[f64], wrong: bool| {
        let mut z = pull4::blank();
        pull4::columns(&p.lines, x, &mut z);
        if wrong {
            let n = z[1].len();
            z[1] = z[0][..n].to_vec();
        }
        p.said(&z)
    };
    let miss = |x: &[f64], wrong: bool| {
        let (a, b) = (pull(x, wrong), pull(&swapped(x, 0), wrong));
        KJ * ((a.g[0] - b.g[1]).abs()).max((a.c[1] - b.c[0]).abs()).max((a.g[2] - b.g[2]).abs())
    };
    let worst = |wrong: bool| two.iter().fold(0.0f64, |m, x| m.max(miss(x, wrong)));
    let (right, wrong) = (worst(false), worst(true));
    println!("the first water's arms exchanged: {right:.1e} kJ/mol a bohr; an odd target on even columns: {wrong:.3}");
    assert!(right < 1e-9 && wrong > 0.01);
}

#[test]
fn d_the_columns_are_these_products() {
    let at = laid();
    let l = Pulls::read(&at.numbers).lines;
    // the 68 words of a neighbour stand in the first 28 and 20 columns and in two of the odd ones' factors: the
    // products are read from the columns themselves
    for p in &at.pairs[..40] {
        let mut z = pull4::blank();
        let r = pull4::columns(&l, &p.x, &mut z);
        let (ev, ac) = (z[0][..28].to_vec(), z[1][..20].to_vec());
        let mut want = Vec::new();
        for a in 0..28 {
            for b in a..28 {
                if !((13..19).contains(&a) && b >= 24) {
                    want.push(ev[a] * ev[b]);
                }
            }
        }
        for a in 0..20 {
            for b in a..20 {
                if !((8..12).contains(&a) && b >= 16) {
                    want.push(ac[a] * ac[b]);
                }
            }
        }
        assert_eq!(want.len(), 382 + 194);
        assert_eq!(want[..], z[0][28..28 + want.len()]);
        let mut want = Vec::new();
        for a in 0..28 {
            for b in 0..20 {
                if !(((13..19).contains(&a) && b >= 16) || (a >= 24 && (8..12).contains(&b))) {
                    want.push(ev[a] * ac[b]);
                }
            }
        }
        assert_eq!(want.len(), 520);
        assert_eq!(want[..], z[1][20..540]);
        // the far pull: f, and its two parts by the way that the arm points
        let f = -z[0][731];
        let mut sum = 0.0;
        let mut t = 1.0;
        for m in 0..7 {
            sum += t;
            t *= r / (m as f64 + 1.0);
        }
        assert!((f - (1.0 - ((-r).exp() * sum)) * (9.0 / r).powi(6)).abs() < 1e-13 * f.max(1.0));
        assert!(((z[1][615] * z[1][615]) * f - ((z[0][732] * z[0][733]) * f)).abs() < 1e-12 * f.max(1.0).powi(3));
        // the arms exchanged: the even stay and the odd turn
        let mut y = pull4::blank();
        pull4::columns(&l, &swapped(&p.x, 0), &mut y);
        let odd: Vec<f64> = y[1].iter().map(|x| -x).collect();
        assert!(apart(&z[0], &y[0]) < 1e-10 && apart(&z[1], &odd) < 1e-10);
    }
    assert_eq!(pull4::at(OWN), 9_124);
    assert_eq!(pull4::at(PULLS), HEAD);
}

#[test]
fn e_a_form_gives_its_numbers_back() {
    let at = laid();
    let rec = resting(REST);
    // energies whose pulls are 28 and 20 numbers of the columns
    let l = Pulls::read(&rec).lines;
    let h = [word(&rec, 26), word(&rec, 26), word(&rec, 27)];
    let number = |t: usize, j: usize| 1e-3 * (((7 * t) + (3 * j)) as f64 * 0.7).sin();
    let mut rows = at.rows(PULLS, 240);
    for i in 0..240 {
        let x: Vec<f64> = (0..18).map(|k| word(&rows[ROW * i..], k)).collect();
        let mut z = pull4::blank();
        pull4::columns(&l, &x, &mut z);
        let wide = |t: usize| if t < 4 { 28 } else { 20 };
        let y: [f64; 6] = std::array::from_fn(|t| (0..wide(t)).map(|j| number(t, j) * z[t / 4][j]).sum());
        let (g, c) = ([y[0] + y[4], y[0] - y[4], y[1]], [y[2] + y[5], y[2] - y[5], y[3]]);
        for k in 0..3 {
            for (s, sign) in [-1.0, 1.0].into_iter().enumerate() {
                let e = (sign * (g[k] * h[k])) + ((0.5 * c[k]) * (h[k] * h[k]));
                put(&mut rows[ROW * i..], (18 + (2 * k)) + s, e);
            }
        }
    }
    let mut f = Form::new([0.0; 6]);
    f.room[..8 * HEAD].copy_from_slice(&rec[..8 * HEAD]);
    assert_eq!(f.r_head(), 0);
    f.room[..rows.len()].copy_from_slice(&rows);
    for t in 0..6 {
        let kind = 16 + t;
        for p in 0..form5::PASSES as i32 {
            assert_eq!((f.s_open(kind, p), f.s_sum(240), f.s_close(), f.s_read(240)), (0, 0, 0, 0), "code {}", f.why);
        }
        assert_eq!(f.s_form(), 0);
        let v = &f.left[64 * kind as usize..][..64];
        let most = |v: &[f64]| v.iter().cloned().fold(0.0, f64::max);
        let (left, all) = (most(&v[8..20]), most(&v[32..44]));
        println!("target {t}: left out {left:.4} of {all:.3} kJ/mol a bohr at the most, the ridge {:.0e}", v[2]);
        assert!(left < 0.05 * all && v[0] == 240.0);
    }
}

#[test]
fn f_far_bodies_and_the_held_water() {
    let at = laid();
    let far = |x: &[f64], w: usize| {
        let mut o = x.to_vec();
        (0..3).for_each(|s| o[(9 * w) + (3 * s)] += 60.0 / form5::UNIT);
        o
    };
    let two: Vec<Vec<f64>> = at.pairs[..20].iter().map(|p| far(&p.x, 1)).collect();
    let past: Vec<Vec<f64>> = at.pairs[..20]
        .iter()
        .map(|p| {
            let mut x = p.x.to_vec();
            (0..3).for_each(|s| x[9 + (3 * s)] += 15.0 * (x[9] - x[0]).signum());
            x
        })
        .collect();
    let (a, b) = (words(&at.numbers, &two), words(&at.numbers, &past));
    let top = |v: &[f64]| v.iter().fold(0.0f64, |m, x| m.max(x.abs()));
    println!("pairs 60 angstrom off: {:.1e} kJ/mol at the most; past 14 bohr: {:.4}", top(&a), top(&b));
    assert!(top(&a) < 1e-3 && top(&b) > 0.0 && top(&b) < 0.5);
    // a third 60 angstrom off, and near again: the word is the third's own
    let three = triples(20);
    let off: Vec<Vec<f64>> = three.iter().map(|x| far(x, 2)).collect();
    let (a, b) = (words(&at.numbers, &three), words(&at.numbers, &off));
    println!("triples whose third stands 60 angstrom off: {:.1e} kJ/mol at the most, of {:.3}", top(&b), top(&a));
    assert!(top(&b) < 1e-3 && top(&a) > 0.1);
    let own = |k: usize| word(&at.numbers, HELD + k);
    println!("held: {:.5} e; {:.3}, {:.3}, {:.3} bohr^3", own(0), own(1), own(2), own(3));
    for (k, (want, bar)) in [(0.57990, 2e-5), (10.329, 2e-3), (8.725, 2e-3), (9.993, 2e-3)].into_iter().enumerate() {
        assert!((own(k) - want).abs() < bar, "the held water's number {k}: {}", own(k));
    }
    let still = resting([0.0; 3]);
    assert!((word(&still, HELD) - 0.58160).abs() < 2e-5);
    assert_eq!(word(&still, DEL), 0.0);
}

#[test]
fn g_the_two_numbers() {
    let mut f = Form::new([0.0; 6]);
    f.room[..8 * HEAD].copy_from_slice(&resting(REST)[..8 * HEAD]);
    assert_eq!(f.r_head(), 0);
    for (i, x) in triples(120).iter().enumerate() {
        x.iter().enumerate().for_each(|(k, &x)| put(&mut f.room[ROW * i..], k, x));
        let half = 1e-4 * ((i as f64) - 40.5);
        put(&mut f.room[ROW * i..], 27, half);
        put(&mut f.room[ROW * i..], 28, 1.327 * half);
    }
    let k = f.r_share(0, 120);
    assert!((k - 1.327).abs() < 1e-14, "{k}");
    // the solves by minus and by plus the way, and the word that they give
    let s = f.r_share(1, 120);
    for i in 0..120 {
        put(&mut f.room[ROW * i..], 27, -1e-3);
        put(&mut f.room[ROW * i..], 28, 3e-3);
    }
    assert_eq!(f.r_moved(120), 0);
    assert!((word(&f.room, 27) - (((k * s) * 4e-3) * 0.5)).abs() < 1e-18);
    // a third that no move gains has no own word, and its slopes alone have the sign of the third's
    f.pulls = sealed(laid().numbers.clone());
    let x = &triples(1)[0];
    f.room[..ROW * 2].fill(0);
    x.iter().enumerate().for_each(|(k, &x)| put(&mut f.room, k, x));
    assert_eq!(f.r_own(2), 0);
    assert_eq!(word(&f.room, 27), 0.0);
}
