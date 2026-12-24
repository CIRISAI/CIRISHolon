//! The referee of the reasoning tier's process against arithmetic formed again here in whole numbers
//! (`engine/kernel/briefs/REASON.md`, part 5: T3 the counter, T4 the beat, T5 refusals), and the pins.

use holon_kernel_ref::reason::{apply, fill, scripts, Mix, Op, Reason, KMAX};

/// T3: with one map `c <- c + 1` the chart reads `t` after every step.
#[test]
fn t3_counter() {
    let mut r = Reason::new();
    r.a[0][0][0] = 1.0;
    r.b[0][0] = 1.0;
    assert_eq!(r.r_law(1, 1, 1, 1), 1);
    for t in 1..=4096i64 {
        assert_eq!(r.r_step((t % 256) as i32), t);
        assert_eq!(r.c[0].to_bits(), (t as f64).to_bits());
    }
}

/// Whole-number tables: entries in -2 ..= 2, so a beat stays far inside 2^53.
fn whole(r: &mut Reason, seed: u64, k: usize, maps: usize) {
    let mut m = Mix(seed);
    let mut d = |span: u64| (m.next() % (2 * span + 1)) as i64 - span as i64;
    for i in 0..k {
        r.c0[i] = d(2) as f64;
    }
    for j in 0..maps {
        for i in 0..k {
            r.b[j][i] = d(2) as f64;
            for q in 0..k {
                r.a[j][i][q] = if d(1) == 0 { d(1) as f64 } else { 0.0 };
            }
        }
    }
    for v in 0..256 {
        for i in 0..k {
            r.e[v][i] = d(2) as f64;
        }
    }
}

/// T4: fifteen sub-steps of the beat equal the product formed here in i64, the frame's order kept by
/// this test's own permutation; three turns return every group.
#[test]
fn t4_beat_in_whole_numbers() {
    let (g, k) = (3usize, 9usize);
    for n in [1, 5, 15] {
        let mut r = Reason::new();
        whole(&mut r, 77 + n as u64, k, 5);
        assert_eq!(r.r_law(0, k as i32, 5, n), 1);
        let mut c: Vec<i64> = (0..k).map(|i| r.c0[i] as i64).collect();
        let mut s = 0usize;
        let bytes: Vec<i32> = (0..45).map(|q| (q * 37 + 11) % 256).collect();
        for &v in &bytes[..(45 / n as usize)] {
            for q in 0..n as usize {
                let j = s % 5;
                let mut x = vec![0i64; k];
                for i in 0..k {
                    let mut acc = r.b[j][i] as i64;
                    if q == 0 {
                        acc += r.e[v as usize][i] as i64;
                    }
                    for m in 0..k {
                        acc += r.a[j][i][m] as i64 * c[m];
                    }
                    x[i] = acc;
                }
                if j == 4 {
                    for i in 0..g {
                        c[g + i] = x[i];
                        c[2 * g + i] = x[g + i];
                        c[i] = x[2 * g + i];
                    }
                } else {
                    c = x;
                }
                s = (s + 1) % 15;
            }
            assert!(r.r_step(v) > 0);
            for i in 0..k {
                assert!(c[i].abs() < 1 << 52);
                assert_eq!(r.c[i].to_bits(), (c[i] as f64).to_bits(), "n {n} i {i}");
            }
            assert_eq!(r.s as usize, s);
        }
    }
    // three turns are the identity: with every map the identity and nothing added, a beat returns the chart
    let mut r = Reason::new();
    for j in 0..5 {
        for i in 0..k {
            r.a[j][i][i] = 1.0;
        }
    }
    for i in 0..k {
        r.c0[i] = (i + 1) as f64;
    }
    assert_eq!(r.r_law(0, k as i32, 5, 5), 1);
    r.r_step(0);
    for i in 0..g {
        assert_eq!(r.c[g + i], (i + 1) as f64);
        assert_eq!(r.c[i], (2 * g + i + 1) as f64);
    }
    r.r_step(0);
    r.r_step(0);
    for i in 0..k {
        assert_eq!(r.c[i], (i + 1) as f64);
    }
    assert_eq!(r.s, 0);
}

/// T4: mode 0, turned back by the reader, equals mode 1 at P = 15 given the fifteen turned maps.
#[test]
fn t4_beat_is_fifteen_turned_maps() {
    let (g, k) = (2usize, 6usize);
    let mut r0 = Reason::new();
    whole(&mut r0, 5, k, 5);
    // where the frame-order index i stands in the fixed order after f turns: the copy's turn undone f times
    let turn = |f: usize, i: usize| (i + k - (f * g) % k) % k;
    let mut r1 = Reason::new();
    for f in 0..3 {
        for j in 0..5 {
            for i in 0..k {
                r1.b[5 * f + j][turn(f, i)] = r0.b[j][i];
                for m in 0..k {
                    r1.a[5 * f + j][turn(f, i)][turn(f, m)] = r0.a[j][i][m];
                }
            }
        }
    }
    r1.c0 = r0.c0;
    // E is zero here: a byte's row is in the frame's order, which mode 1 has no one table for
    r0.e = vec![[0.0; KMAX]; 256];
    assert_eq!(r0.r_law(0, k as i32, 5, 1), 1);
    assert_eq!(r1.r_law(1, k as i32, 15, 1), 1);
    for q in 0..60usize {
        r0.r_step(0);
        r1.r_step(0);
        let f = ((q + 1) / 5) % 3;
        for i in 0..k {
            assert_eq!(r0.c[i].to_bits(), r1.c[turn(f, i)].to_bits(), "q {q} i {i}");
        }
    }
}

/// T4: the frame's order is the kernel's own: a chart set at sub-step 5 steps on by the bits it steps
/// by from sub-step 0.
#[test]
fn t4_a_frame_on() {
    let k = 12usize;
    let mut a = Reason::new();
    fill(&mut a, 9, k, 5, 1.0);
    let mut b = a.clone();
    assert_eq!(a.r_law(0, 12, 5, 1), 1);
    assert_eq!(b.r_law(0, 12, 5, 1), 1);
    for v in 0..5 {
        b.r_step(v);
    }
    assert_eq!(b.s, 5);
    for i in 0..k {
        assert_eq!(b.r_set(i as i32, a.c[i]), 1);
    }
    for v in 0..40 {
        a.r_step(v * 5 % 256);
        b.r_step(v * 5 % 256);
        for i in 0..k {
            assert_eq!(a.c[i].to_bits(), b.c[i].to_bits());
        }
    }
}

/// T5: each code on its call, and a refusal changes no bit of `c`, `s`, `t` and `lg`.
#[test]
fn t5_refusals() {
    let mut r = Reason::new();
    fill(&mut r, 12, 12, 5, 100.0);
    let want: [(i64, i32); 37] = [
        (0, 1), (-1, 1), (0, 1), (0, 1), (0, 8), (0, 8), (0, 2), (0, 2), (0, 2), (0, 2), (0, 2), (0, 2), (0, 2),
        (1, 2), (-1, 3), (-1, 3), (1, 3), (0, 7), (0, 7), (0, 7), (0, 7), (1, 7), (2, 7), (256, 7), (1, 7),
        (1, 7), (-1, 6), (-1, 6), (1, 6), (1, 6), (256, 6), (1, 6), (1, 6), (1, 6), (0, 9), (1, 9), (256, 9),
    ];
    let sc = scripts().into_iter().find(|s| s.name == "refusals").unwrap();
    assert_eq!(sc.ops.len(), want.len());
    let mut refusals = 0;
    for (op, (ret, why)) in sc.ops.iter().zip(want) {
        let (c, s, t, lg) = (r.c, r.s, r.t, r.lg_digest());
        let row = apply(&mut r, *op);
        assert_eq!((row.ret, row.why), (ret, why), "{op:?}");
        let refused = match op {
            Op::Step(_) => ret == -1,
            _ => ret == 0,
        };
        if refused {
            refusals += 1;
            assert!(c.iter().zip(r.c.iter()).all(|(x, y)| x.to_bits() == y.to_bits()), "{op:?}");
            assert_eq!((s, t, lg), (r.s, r.t, r.lg_digest()), "{op:?}");
        }
        assert_eq!(row.refusals, refusals);
    }
    // code 4: a table entry that is not finite, in the part k and P use; outside it, no refusal
    let mut r = Reason::new();
    fill(&mut r, 1, 6, 5, 1.0);
    r.a[4][5][5] = f64::NAN;
    assert_eq!((r.r_law(0, 6, 5, 1), r.why), (0, 4));
    r.a[4][5][5] = 0.0;
    r.a[5][0][0] = f64::NAN;
    r.w[9][6] = f64::INFINITY;
    assert_eq!(r.r_law(0, 6, 5, 1), 1);
    // code 5: t at 2^62
    r.t = 1 << 62;
    assert_eq!((r.r_step(0), r.why), (-1, 5));
    // code 9: one sum of the 256 that is not finite, the last; the logits last read stand
    r.w[9][6] = 0.0;
    assert_eq!(r.r_law(0, 6, 5, 1), 1);
    assert_eq!(r.r_logits(), 256);
    let lg = r.lg.clone();
    r.w[255][5] = f64::MAX;
    assert_eq!(r.r_set(5, 2.0), 1);
    assert_eq!((r.r_logits(), r.why), (0, 9));
    assert!(lg.iter().zip(r.lg.iter()).all(|(x, y)| x.to_bits() == y.to_bits()));
}

/// The pins are the referee's values: `pinrsn --print` and the committed file agree (checked by
/// `pinsrsn.sha256` in CI); here every script runs and no step of a law script is refused.
#[test]
fn scripts_run() {
    for sc in scripts() {
        let mut r = Reason::new();
        fill(&mut r, sc.seed, sc.k, sc.maps, sc.gain);
        let mut last = None;
        for op in &sc.ops {
            last = Some(apply(&mut r, *op));
        }
        if sc.name != "refusals" {
            assert_eq!(r.refusals, 0, "{}", sc.name);
        }
        assert!(last.is_some());
    }
}
