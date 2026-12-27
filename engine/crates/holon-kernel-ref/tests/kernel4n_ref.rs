//! N0 of `kernel/briefs/NATURAL.md`: the referee of CCSD(T) on the orbitals that second order fills. S4l's and S4b's
//! pins stand under limits that name amplitudes. The kept orbitals are orthonormal, every one of them or those over a
//! bar, and their electrons with those left out are second order's own count. With every orbital, and with squares
//! down to 2^-30 hartree, the energies are S4b's. A limit one past refuses with its code.

use holon_kernel_ref::lim4::{self, run, Call, Lim4, Limits, S4L, S4N};
use holon_kernel_ref::wide4::{self, place, three_pairs, water, At, Wide4};

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

/// Two of hydrogen's pairs in general position.
fn pairs() -> Vec<At> {
    three_pairs()[..4].to_vec()
}

fn laid(limits: Limits, reach: i32, list: &[At]) -> Lim4 {
    let mut k = Lim4::within(limits);
    k.far(reach);
    for &n in list {
        assert!(run(&mut k, Call::Atom('p', n)) >= 0);
    }
    k
}

/// The records of S4n as S4l writes them: the first 89 fields.
fn front(records: &str) -> String {
    let cut = |r: &str| format!("[{}]", r.trim_matches(['[', ']']).split(',').take(89).collect::<Vec<_>>().join(","));
    records.split(",\n").map(cut).collect::<Vec<_>>().join(",\n")
}

#[test]
fn n0_the_older_pins_are_what_they_were() {
    let pins = file("pins4l.json");
    for (name, calls) in lim4::scripts().iter().filter(|s| ["small", "bent", "refuse"].contains(&s.0)) {
        let held = |r: String| pins.contains(&format!("\"{name}\":[\n{r}\n],\n"));
        assert!(held(lim4::records(calls)), "S4l's {name} is another");
        // the reach of `refuse` goes past 1 within S4n's limits
        assert!((*name == "refuse") || held(front(&lim4::records_in(S4N, calls))), "S4l's {name} is another in S4n");
    }
    let pins = file("pins4b.json");
    for (name, calls) in wide4::scripts().iter().filter(|s| ["small", "bent", "refuse"].contains(&s.0)) {
        assert!(pins.contains(&format!("\"{name}\":[\n{}\n],\n", wide4::records(calls))), "S4b's {name} is another");
    }
    // S4l has no amplitudes: its reach ends at 1
    let mut k = Lim4::within(S4L);
    k.far(3);
    assert_eq!(k.reach, 1);
}

#[test]
fn n0_the_kept_orbitals_are_orthonormal_and_their_electrons_are_second_orders() {
    for (list, bar) in [(water(0, [0.0; 3]), 17), (pairs(), 17), (water(0, [0.0; 3]), 0), (pairs(), 0)] {
        let mut k = laid(S4N, 2, &list);
        k.over(bar);
        let ret = if list.len() == 3 { k.solve_one() } else { k.solve_pair(3) };
        assert_eq!(ret, 1, "code {}", k.head.why);
        let (n, o, v, st) = (k.n, k.o, k.v, (k.n + 1) & !1);
        let m = o + k.nat.kept;
        // the filled orbitals that are not frozen, then the kept, against the overlap
        let c = |p: usize, i: usize| {
            if p < o {
                k.numbers(4)[(k.nf + p) * st + i]
            } else {
                k.nat.keep[(p - o) * st + i]
            }
        };
        let s = &k.numbers(2)[..k.w];
        let mut off = 0.0f64;
        for p in 0..m {
            let row: Vec<f64> = (0..n).map(|j| (0..n).map(|i| c(p, i) * s[place(i, j)]).sum()).collect();
            for q in 0..=p {
                let x: f64 = (0..n).map(|j| row[j] * c(q, j)).sum();
                off = off.max((x - if p == q { 1.0 } else { 0.0 }).abs());
            }
        }
        // the kept and the left out against the trace of D, and against a sum of its own over t (2 t - t')
        let v4 = (v + 3) & !3;
        let trace: f64 = (0..v).map(|a| k.nat.dn[wide4::panel(a, a, v4)]).sum();
        let held: f64 = k.nat.full[..k.nat.kept].iter().sum::<f64>() + k.nat.lost;
        let (nk4, b, eps) = ((k.columns + 3) & !3, k.numbers(7), k.numbers(6));
        let mut own = 0.0;
        for i in 0..o {
            for j in 0..o {
                let t = |a: usize, c: usize| -> f64 {
                    let at = |i: usize, k: usize, a: usize| b[i * nk4 * v4 + wide4::panel(k, a, nk4)];
                    let g: f64 = (0..k.columns).map(|l| at(i, l, a) * at(j, l, c)).sum();
                    g / (eps[i] + eps[j] - eps[o + a] - eps[o + c])
                };
                let t: Vec<f64> = (0..v * v).map(|x| t(x / v, x % v)).collect();
                own += (0..v * v).map(|x| 2.0 * t[x] * (2.0 * t[x] - t[(x % v) * v + x / v])).sum::<f64>();
            }
        }
        println!("{} of {v} kept, {:.3e} electrons left out of {trace:.6}", k.nat.kept, k.nat.lost);
        println!("off by {off:.1e}, {:.1e}, {:.1e}", held - trace, own - trace);
        assert!(off < 1e-10);
        assert!((held - trace).abs() < 1e-12 && (own - trace).abs() < 1e-12);
        if bar == 0 {
            assert!((k.nat.kept == v) && (k.nat.lost == 0.0));
        } else {
            let over = f64::from(bar).exp2().recip();
            assert!((k.nat.kept < v) && (k.nat.kept > 0) && (k.bar == over));
            assert!(k.nat.full.iter().enumerate().all(|(p, &f)| (f > over) == (p < k.nat.kept)));
        }
    }
}

#[test]
fn n0_with_every_orbital_kept_the_energies_are_s4bs() {
    for list in [water(0, [0.0; 3]), pairs()] {
        let one = list.len() == 3;
        let mut b = Wide4::new();
        b.far(3);
        for &n in &list {
            assert!(wide4::run(&mut b, wide4::Call::Atom('p', n)) >= 0);
        }
        assert_eq!(if one { b.solve_one() } else { b.solve_pair(4) }, 1, "code {}", b.head.why);
        // S4n's own squares leave a water's field 7.5e-6 hartree off S4b's; squares down to 2^-30 leave none of it
        for least in [S4N.least, f64::from_bits(0x3e10_0000_0000_0000)] {
            let mut a = laid(Limits { least, ..S4N }, 3, &list);
            assert_eq!(if one { a.solve_one() } else { a.solve_pair(4) }, 1, "code {}", a.head.why);
            assert_eq!(a.nat.kept, a.v);
            for j in 0..if one { 1 } else { 5 } {
                let off: Vec<f64> = (0..4).map(|l| a.head.level[j][l] - b.head.level[j][l]).collect();
                let said: Vec<String> = off.iter().map(|v| format!("{v:.1e}")).collect();
                println!("{} columns, solve {j}: {:.8}, off by {}", a.columns, a.head.level[j][3], said.join(", "));
                assert!((least == S4N.least) || off.iter().all(|v| v.abs() < 1e-6));
            }
            if !one {
                // each part of the pair, as solved and in the pair's functions: a reading, for N2 has the bar
                for l in 0..4 {
                    let part = |e: &[[f64; 4]; 7], x: usize, y: usize| (e[2][l] - e[x][l]) - e[y][l];
                    for (x, y) in [(0, 1), (3, 4)] {
                        let off = (part(&a.head.level, x, y) - part(&b.head.level, x, y)) * 2625.4996394799;
                        println!("level {l}: the pair less {x} and {y} is off by {off:.1e} kJ/mol");
                        assert!((least == S4N.least) || off.abs() < 1e-5);
                    }
                }
            }
        }
    }
}

#[test]
fn n0_a_limit_one_past_refuses_with_its_code() {
    let mut k = laid(S4N, 2, &pairs());
    assert_eq!(k.solve_pair(3), 1);
    let (o, kept, e) = (k.o, k.nat.kept, k.head.level[2][2]);
    let of = |filled, empty| Limits { cluster: [filled, empty], ..S4N };
    let mut k = laid(of(o, kept), 2, &pairs());
    assert_eq!((k.solve_pair(3), k.head.level[2][2].to_bits()), (1, e.to_bits()));
    for (limits, solves) in [(of(o - 1, kept), 0), (of(o, kept - 1), 2)] {
        let mut k = laid(limits, 2, &pairs());
        assert_eq!((k.solve_pair(3), k.head.why), (0, 11), "{limits:?}");
        assert_eq!((k.head.solves, k.head.level[2][2]), (solves, 0.0));
        // second order has no such limit
        k.far(1);
        assert_eq!(k.solve_pair(3), 1);
    }
}

#[test]
fn n0_the_pins_are_what_the_referee_computes() {
    let pins = file("pins4n.json");
    for (name, calls) in lim4::scripts_n() {
        let r = lim4::records_in(S4N, &calls);
        assert!(pins.contains(&format!("\"{name}\":[\n{r}\n],\n")), "{name} is another");
    }
}
