//! T0 of `kernel/briefs/THIRD.md`: the referee of three molecules solved together, against the equations of coupled
//! cluster over spin orbitals, where no symmetry of the spin is used, and against the exact solve where that is one
//! and the same.

use holon_kernel_ref::exact4::{Exact4, PIN_X, PIN_Z};
use holon_kernel_ref::triple4::*;

/// The nuclei of a script's scene.
fn scene(name: &str) -> Vec<At> {
    let all = scenes();
    all.iter().flat_map(|s| &s.1).find(|m| m.0 == name).expect("a scene").1.clone()
}

/// A scene, solved.
fn solved(list: &[At]) -> Triple4 {
    let mut t = Triple4::new();
    for &(s, z, a, r) in list {
        assert!(t.atom(s, z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(t.solve(), 1);
    t
}

/// An `m` by `n` table from a rule.
fn table(m: usize, n: usize, f: impl Fn(usize, usize) -> f64) -> Vec<f64> {
    (0..m * n).map(|k| f(k / n, k % n)).collect()
}

/// `a b`, `a` with `m` rows and `b` with `n` columns.
fn times(a: &[f64], b: &[f64], m: usize, n: usize) -> Vec<f64> {
    let count = a.len() / m;
    let mut c = vec![0.0; m * n];
    for (row, y) in a.chunks_exact(count).zip(c.chunks_exact_mut(n)) {
        for (x, r) in row.iter().zip(b.chunks_exact(n)) {
            for (y, r) in y.iter_mut().zip(r) {
                *y += x * r;
            }
        }
    }
    c
}

/// What the amplitudes add to the mean field's energy, by the spin orbitals of the solve's last part: the equations
/// of Stanton, Gauss, Watts and Bartlett (1991) from amplitudes of 0, every one stored and none folded by symmetry. A
/// spin orbital's lowest bit is its spin.
fn by_spin(t: &Triple4) -> (f64, usize) {
    let (n, filled) = t.last();
    let (o, v) = (2 * filled, 2 * (n - filled));
    let over = t.numbers(3);
    let sp = over.len() / ((n * (n + 1)) / 2);
    let level = &t.numbers(2)[n * ((n + 1) & !1)..];
    let tri = |i: usize, j: usize| if i >= j { (i * (i + 1)) / 2 + j } else { (j * (j + 1)) / 2 + i };
    // (pr|qs) where the spins agree
    let one = |p: usize, q: usize, r: usize, s: usize| {
        if ((p ^ r) & 1 == 1) || ((q ^ s) & 1 == 1) {
            0.0
        } else {
            over[tri(p / 2, r / 2) * sp + tri(q / 2, s / 2)]
        }
    };
    // <pq||rs>; the empty ones start at `o`
    let g = |p: usize, q: usize, r: usize, s: usize| one(p, q, r, s) - one(p, q, s, r);
    let (ov, oo, vv) = (o * v, o * o, v * v);
    let den = |i: usize, a: usize| level[i / 2] - level[(o + a) / 2];
    let oovv = table(oo, vv, |r, c| g(r / o, r % o, o + c / v, o + c % v));
    let oooo = table(oo, oo, |r, c| g(r / o, r % o, c / o, c % o));
    let vvvv = table(vv, vv, |r, c| g(o + r / v, o + r % v, o + c / v, o + c % v));
    // <mn||ie> [mn][ie]; <am||ef> [am][ef]; <mb||ej> [me][jb]; <mn||ef> [me][nf]
    let ooov = table(oo, ov, |r, c| g(r / o, r % o, c / v, o + c % v));
    let vovv = table(ov, vv, |r, c| g(o + r / o, r % o, o + c / v, o + c % v));
    let ovvo = table(ov, ov, |r, c| g(r / v, o + c % v, o + r % v, c / v));
    let side = table(ov, ov, |r, c| g(r / v, c / v, o + r % v, o + c % v));
    let mut t1 = vec![0.0; ov];
    let mut t2 = vec![0.0; oo * vv];
    let mut last = f64::INFINITY;
    for turn in 1..200 {
        let two = |i: usize, j: usize, a: usize, b: usize| t2[(i * o + j) * vv + a * v + b];
        let one = |i: usize, a: usize| t1[i * v + a];
        let tau = |i, j, a, b, c: f64| two(i, j, a, b) + c * (one(i, a) * one(j, b) - one(i, b) * one(j, a));
        let whole = table(oo, vv, |r, c| tau(r / o, r % o, c / v, c % v, 1.0));
        let half = table(oo, vv, |r, c| tau(r / o, r % o, c / v, c % v, 0.5));
        let pair = |k: usize| one(k / vv / o, k % vv / v) * one(k / vv % o, k % vv % v);
        let e = (0..oo * vv).map(|k| 0.25 * oovv[k] * (t2[k] + 2.0 * pair(k))).sum::<f64>();
        if (e - last).abs() < 1e-12 {
            return (e, turn);
        }
        last = e;
        // F_ae, F_mi, F_me
        let mut fae = vec![0.0; vv];
        for (r, c) in half.chunks_exact(vv).zip(oovv.chunks_exact(vv)) {
            for a in 0..v {
                for e in 0..v {
                    fae[a * v + e] -= 0.5 * (0..v).map(|f| r[a * v + f] * c[e * v + f]).sum::<f64>();
                }
            }
        }
        for a in 0..v {
            for e in 0..v {
                fae[a * v + e] += (0..ov).map(|k| t1[k] * -vovv[(a * o + k / v) * vv + (k % v) * v + e]).sum::<f64>();
            }
        }
        let mut fmi = vec![0.0; oo];
        for m in 0..o {
            for i in 0..o {
                let mut s = 0.0;
                for n in 0..o {
                    let (x, y) = (&half[(i * o + n) * vv..], &oovv[(m * o + n) * vv..]);
                    s += 0.5 * (0..vv).map(|k| x[k] * y[k]).sum::<f64>();
                    s += (0..v).map(|e| one(n, e) * ooov[(m * o + n) * ov + i * v + e]).sum::<f64>();
                }
                fmi[m * o + i] = s;
            }
        }
        let fme = times(&side, &t1, ov, 1);
        // W_mnij as [mn][ij], W_abef as [ab][ef], W_mbej as [me][jb]
        let mut wo = oooo.clone();
        for (r, w) in wo.chunks_exact_mut(oo).enumerate() {
            let x = &ooov[r * ov..];
            for i in 0..o {
                for j in 0..o {
                    w[i * o + j] += (0..v).map(|e| one(j, e) * x[i * v + e] - one(i, e) * x[j * v + e]).sum::<f64>();
                }
            }
        }
        let flat = table(vv, oo, |r, c| whole[c * vv + r]);
        for (w, x) in wo.iter_mut().zip(times(&oovv, &flat, oo, oo)) {
            *w += 0.25 * x;
        }
        let mut wv = vvvv.clone();
        for a in 0..v {
            for b in 0..v {
                for m in 0..o {
                    let (x, y) = (one(m, b), one(m, a));
                    for k in 0..vv {
                        wv[(a * v + b) * vv + k] -= x * vovv[(a * o + m) * vv + k] - y * vovv[(b * o + m) * vv + k];
                    }
                }
            }
        }
        for (w, x) in wv.iter_mut().zip(times(&flat, &oovv, vv, vv)) {
            *w += 0.25 * x;
        }
        let mut wx = ovvo.clone();
        for r in 0..ov {
            let (m, e) = (r / v, r % v);
            for j in 0..o {
                for b in 0..v {
                    let mut s = 0.0;
                    for f in 0..v {
                        s += one(j, f) * -vovv[(b * o + m) * vv + e * v + f];
                    }
                    for n in 0..o {
                        // <mn||ej> is -<mn||je>
                        s += one(n, b) * ooov[(m * o + n) * ov + j * v + e];
                    }
                    wx[r * ov + j * v + b] += s;
                }
            }
        }
        let mixed = table(ov, ov, |r, c| {
            0.5 * two(c / v, r / v, r % v, c % v) + one(c / v, r % v) * one(r / v, c % v)
        });
        for (w, x) in wx.iter_mut().zip(times(&side, &mixed, ov, ov)) {
            *w -= x;
        }
        // the singles
        let mut new1 = vec![0.0; ov];
        for i in 0..o {
            for a in 0..v {
                let mut s = 0.0;
                s += (0..v).map(|e| one(i, e) * fae[a * v + e]).sum::<f64>();
                s -= (0..o).map(|m| one(m, a) * fmi[m * o + i]).sum::<f64>();
                for m in 0..o {
                    s += (0..v).map(|e| two(i, m, a, e) * fme[m * v + e]).sum::<f64>();
                    // <na||if> is -<na||fi>; <ma||ef> is -<am||ef>
                    s += (0..v).map(|f| one(m, f) * ovvo[(m * v + f) * ov + i * v + a]).sum::<f64>();
                    let (x, y) = (&t2[(i * o + m) * vv..], &vovv[(a * o + m) * vv..]);
                    s += 0.5 * (0..vv).map(|k| x[k] * y[k]).sum::<f64>();
                    for n in 0..o {
                        // <nm||ei> is <mn||ie>
                        s -= 0.5 * (0..v).map(|e| two(m, n, a, e) * ooov[(m * o + n) * ov + i * v + e]).sum::<f64>();
                    }
                }
                new1[i * v + a] = s / den(i, a);
            }
        }
        // the doubles
        let ring = times(&table(ov, ov, |r, c| two(r / v, c / v, r % v, c % v)), &wx, ov, ov);
        let up = times(&flat, &wo, vv, oo);
        let out = times(&whole, &table(vv, vv, |r, c| wv[c * vv + r]), oo, vv);
        let fb = table(v, v, |b, e| fae[b * v + e] - 0.5 * (0..o).map(|m| one(m, b) * fme[m * v + e]).sum::<f64>());
        let fj = table(o, o, |m, j| fmi[m * o + j] + 0.5 * (0..v).map(|e| one(j, e) * fme[m * v + e]).sum::<f64>());
        // the products of two singles with <mb||ej>: first over m, [a e][j b]
        let mut step = vec![0.0; vv * ov];
        for m in 0..o {
            for a in 0..v {
                for e in 0..v {
                    for k in 0..ov {
                        step[(a * v + e) * ov + k] += one(m, a) * ovvo[(m * v + e) * ov + k];
                    }
                }
            }
        }
        let mut new2 = vec![0.0; oo * vv];
        for i in 0..o {
            for j in 0..o {
                let r = i * o + j;
                for a in 0..v {
                    for b in 0..v {
                        let c = a * v + b;
                        let mut s = oovv[r * vv + c] + 0.5 * up[c * oo + r] + 0.5 * out[r * vv + c];
                        for e in 0..v {
                            s += two(i, j, a, e) * fb[b * v + e] - two(i, j, b, e) * fb[a * v + e];
                            // <ab||ej> is <ej||ab>, -<je||ab>, and <am||ef> holds [ej][ab]
                            s += one(i, e) * vovv[(e * o + j) * vv + c] - one(j, e) * vovv[(e * o + i) * vv + c];
                        }
                        for m in 0..o {
                            s -= two(i, m, a, b) * fj[m * o + j] - two(j, m, a, b) * fj[m * o + i];
                            // <mb||ij> is <ij||mb>
                            s -= one(m, a) * ooov[r * ov + m * v + b] - one(m, b) * ooov[r * ov + m * v + a];
                        }
                        let part = |i: usize, j: usize, a: usize, b: usize| {
                            let slid = (0..v).map(|e| one(i, e) * step[(a * v + e) * ov + j * v + b]).sum::<f64>();
                            ring[(i * v + a) * ov + j * v + b] - slid
                        };
                        s += (part(i, j, a, b) - part(j, i, a, b)) - (part(i, j, b, a) - part(j, i, b, a));
                        new2[r * vv + c] = s / (den(i, a) + den(j, b));
                    }
                }
            }
        }
        t1 = new1;
        t2 = new2;
    }
    panic!("the spin orbitals' turns do not settle");
}

/// The sides `mask` names, all on side 0.
fn joined(list: &[At], mask: usize) -> Vec<At> {
    list.iter().filter(|n| ((mask >> n.0) & 1) == 1).map(|&(_, z, a, r)| (0, z, a, r)).collect()
}

/// The parts of a scene against the spin orbitals, and the most they stand apart in hartree.
fn against_spin(name: &str, parts: &[usize]) -> f64 {
    let list = scene(name);
    let whole = solved(&list);
    let mut worst = 0.0f64;
    for &k in parts {
        let t = solved(&joined(&list, PARTS[k]));
        let same = (t.head.energy[0] - whole.head.energy[k]).abs();
        let (e, turns) = by_spin(&t);
        let off = (whole.head.energy[k] - whole.head.mean[k]) - e;
        println!("{name}, part {k}: {e:.12} hartree, off by {off:.1e}, {turns} turns; as one side {same:.1e}");
        worst = worst.max(off.abs()).max(same);
    }
    worst
}

#[test]
fn t0_small_triples_are_the_spin_orbitals_own() {
    let all = [0, 1, 2, 3, 4, 5, 6];
    for name in ["H2 H2 H2", "as laid"] {
        assert!(against_spin(name, &all) < 1e-9, "{name}");
    }
}

#[test]
fn t0_two_waters_are_the_spin_orbitals_own() {
    assert!(against_spin("ring", &[0, 3]) < 1e-9);
}

#[test]
fn t0_three_waters_are_the_spin_orbitals_own() {
    assert!(against_spin("row", &[6]) < 1e-9);
}

/// Two electrons are solved whole by these equations; the sum over the seven parts is the third; the frame does not
/// matter; a side with no nucleus adds nothing.
#[test]
fn t0_two_electrons_the_sum_and_the_frame() {
    let t = solved(&scene("H2 H2 H2"));
    let mut e = Exact4::new();
    for &(_, z, a, r) in &joined(&scene("H2 H2 H2"), 1) {
        assert!(e.atom(z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(e.solve(), 1);
    println!("H2 off its exact energy by {:.1e} hartree", t.head.energy[0] - e.head.energy);
    assert!((t.head.energy[0] - e.head.energy).abs() < 1e-9);
    let e = t.head.energy;
    assert_eq!(t.head.third, e[6] - e[3] - e[4] - e[5] + e[0] + e[1] + e[2]);
    let (a, b) = (solved(&scene("as laid")).head, solved(&scene("turned")).head);
    println!("turned, the third moves by {:.1e} hartree", a.third - b.third);
    assert!((a.third - b.third).abs() < 1e-9);
    let he = solved(&scene("H2 He")).head;
    assert_eq!((he.third, he.energy[2], he.energy[1]), (0.0, 0.0, he.mean[1]));
}

/// One water bends along its arms' axis and its bisector, and nearly not out of its plane.
#[test]
fn t0_one_water_bends() {
    let mut t = Triple4::new();
    for (z, a, r) in [(8, 16, [0.0; 3]), (1, 1, [PIN_X, 0.0, PIN_Z]), (1, 1, [-PIN_X, 0.0, PIN_Z])] {
        assert!(t.atom(0, z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(t.bend(), 1);
    let cube = 0.529177210903f64.powi(3);
    println!("bending {:?} bohr3, {:?} angstrom3", t.head.alpha, t.head.alpha.map(|a| a * cube));
    let [x, y, z] = t.head.alpha;
    assert!((x > z) && (z > (20.0 * y)) && (y > 0.0));
}

#[test]
fn t0_a_refused_call_moves_no_reading() {
    let mut codes = Vec::new();
    for (script, calls) in scripts() {
        if (script == "waters") || (script == "rows") {
            continue;
        }
        let mut t = Triple4::new();
        for c in calls {
            let before = t.head;
            let ret = run(&mut t, c);
            let h = t.head;
            if h.refusals > before.refusals {
                assert_eq!(ret, if matches!(c, Call::Atom(_)) { -1 } else { 0 });
                let same = Head { refusals: h.refusals, why: h.why, ..before };
                assert_eq!(format!("{same:?}"), format!("{h:?}"), "{script} {c:?} moved a reading");
                codes.push(h.why);
            } else if matches!(c, Call::Solve | Call::Bend) {
                assert_eq!(ret, 1);
                assert!(h.resid <= 1.0 / 1_073_741_824.0);
            }
        }
    }
    println!("refused {codes:?}");
    assert!([1, 2, 3, 4, 5, 6, 7, 8, 10].iter().all(|k| codes.contains(k)));
}

#[test]
fn t0_the_pins_are_what_the_referee_computes() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4t.json");
    let pins = pins_json();
    assert!(std::fs::read_to_string(path).expect("the file stands") == pins, "pins4t.json is another");
}
