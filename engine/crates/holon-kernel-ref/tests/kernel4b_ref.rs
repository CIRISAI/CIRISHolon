//! Z0, its first half, and Z2 to Z4 of `kernel/briefs/WIDE.md`: the referee of one, two and three molecules in a
//! wider space. The integrals stand against `holon-chem`'s own, three Gaussians a shell; the energies against the
//! kernel's exact pairs, against the engine's exact solve and against themselves, moved and turned.

use holon_chem::dual::D2;
use holon_chem::elements::{by_z, ShellKind};
use holon_chem::fci::{solve_determinant, FciSpace, MoIntegrals};
use holon_chem::md::{ao_integrals, prim_norm_l, Basis};
use holon_kernel_ref::exact4::{turned, PIN_X, PIN_Z};
use holon_kernel_ref::wide4::*;

const KJ: f64 = 2625.499639;

fn solved(basis: i32, reach: i32, tier: char, list: &[At]) -> Wide4 {
    let mut k = Wide4::new();
    k.space(basis);
    k.far(reach);
    for &n in list {
        assert!(run(&mut k, Call::Atom(tier, n)) >= 0);
    }
    assert_eq!(run(&mut k, Call::Solve(tier, 3)), 1, "code {}", k.head.why);
    k
}

/// The published space's functions on a molecule's nuclei as sums over `md.rs`'s shells, which hold three Gaussians
/// each: a row of `c` a function.
struct Apart {
    basis: Basis,
    n: usize,
    c: Vec<Vec<usize>>,
}

fn apart(space: usize, list: &[At]) -> Apart {
    let mut decls = Vec::new();
    let mut c: Vec<Vec<usize>> = Vec::new();
    let mut first = 0;
    for (m, n) in list.iter().enumerate() {
        for &(l, nc, np, x, _) in SPACES[space][if n.1 > 1 { 1 } else { 0 }] {
            let wide = 2 * l + 1;
            for k in 0..nc {
                let parts = np.div_ceil(3);
                for part in 0..parts {
                    let mut of = (m, l as u8, [1.0; 3], [0.0; 3]);
                    for i in 0..3.min(np - 3 * part) {
                        of.2[i] = x[3 * part + i];
                        of.3[i] = x[np * (k + 1) + 3 * part + i];
                    }
                    decls.push(of);
                }
                for f in 0..wide {
                    c.push((0..parts).map(|p| first + p * wide + f).collect());
                }
                first += parts * wide;
            }
        }
    }
    let centers = list.iter().map(|n| n.3.map(D2::c)).collect();
    let mut basis = Basis::assemble(centers, list.iter().map(|n| n.1 as f64).collect(), &decls);
    // a part of a function keeps its coefficients as published
    for (shell, of) in basis.shells.iter_mut().zip(&decls) {
        for i in 0..3 {
            shell.coeff[i] = of.3[i] * prim_norm_l(of.2[i], of.1);
        }
    }
    assert_eq!(basis.n, first);
    Apart { n: c.len(), basis, c }
}

fn most(a: f64, b: f64, worst: &mut f64) {
    *worst = worst.max((a - b).abs());
}

#[test]
fn z0_one_waters_integrals_are_the_engines_own() {
    // a water turned out of every plane
    let list: Vec<At> = water(0, [0.0; 3]).into_iter().map(|(s, z, a, r)| (s, z, a, turned(r))).collect();
    for space in [0, 1] {
        let t = apart(space, &list);
        let (n, w) = (t.n, t.basis.n);
        let ao = ao_integrals(&t.basis);
        let k = solved(space as i32, 0, 'e', &list);
        assert_eq!(k.n, n);
        let sum = |i: usize, j: usize, of: &dyn Fn(usize, usize) -> f64| -> f64 {
            t.c[i].iter().map(|&p| t.c[j].iter().map(|&q| of(p, q)).sum::<f64>()).sum()
        };
        // each function brought to unit overlap with itself
        let unit: Vec<f64> = (0..n).map(|i| 1.0 / sum(i, i, &|p, q| ao.s[p * w + q].v).sqrt()).collect();
        let one = k.numbers(2);
        let (mut a, mut b, mut c) = (0.0, 0.0, 0.0);
        for i in 0..n {
            for j in 0..=i {
                let u = unit[i] * unit[j];
                let o = place(i, j);
                most(one[o], u * sum(i, j, &|p, q| ao.s[p * w + q].v), &mut a);
                most(one[2 * k.w + o] + one[k.w + o], u * sum(i, j, &|p, q| ao.h(p, q).v), &mut b);
            }
        }
        // the repulsion, a quarter at a time
        let mut g = vec![0.0; ((w * w) * w) * w];
        for (k, x) in g.iter_mut().enumerate() {
            *x = ao.g(k / (w * w * w), (k / (w * w)) % w, (k / w) % w, k % w).v;
        }
        let mut size = [w, w, w, w];
        for _ in 0..4 {
            // the last letter becomes a function and goes to the front
            let rows = size[0] * size[1] * size[2];
            let mut to = vec![0.0; n * rows];
            for (i, sums) in t.c.iter().enumerate() {
                for r in 0..rows {
                    to[i * rows + r] = unit[i] * sums.iter().map(|&p| g[r * size[3] + p]).sum::<f64>();
                }
            }
            g = to;
            size = [n, size[0], size[1], size[2]];
        }
        let two = k.numbers(3);
        for i in 0..n {
            for j in 0..=i {
                for p in 0..n {
                    for q in 0..=p {
                        most(two[place(i, j) * k.w + place(p, q)], g[((i * n + j) * n + p) * n + q], &mut c);
                    }
                }
            }
        }
        println!("space {space}, {n} functions, off by {a:.1e} in overlap, {b:.1e} in one electron, {c:.1e} in two");
        assert!(a.max(b).max(c) < 1e-12);
    }
}

#[test]
fn z0_the_smaller_space_is_the_engines_own() {
    for (k, z) in [(0, 1), (1, 8)] {
        let theirs: Vec<(u8, [f64; 3], [f64; 3])> = by_z(z)
            .unwrap()
            .shells
            .iter()
            .map(|s| (if matches!(s.kind, ShellKind::P2) { 1 } else { 0 }, s.alpha, s.coeff))
            .collect();
        assert_eq!(theirs.len(), SPACES[0][k].len());
        for (mine, (l, a, c)) in SPACES[0][k].iter().zip(theirs) {
            assert_eq!((mine.0, mine.1, mine.2), (l as usize, 1, 3));
            assert_eq!(mine.3, &[a[0], a[1], a[2], c[0], c[1], c[2]][..]);
        }
    }
}

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

#[test]
fn z0_the_table_and_the_pins_are_what_the_referee_computes() {
    assert!(file("src_s4b/98b_table4b.wat") == table_wat(), "98b_table4b.wat is another");
    let pins = file("pins4b.json");
    // two scripts at a time; the shape in the wide space is `z4`'s
    let all = scripts();
    let next = std::sync::atomic::AtomicUsize::new(0);
    std::thread::scope(|s| {
        for _ in 0..2 {
            s.spawn(|| loop {
                let i = next.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
                if i >= all.len() {
                    return;
                }
                let (name, calls) = &all[i];
                if *name != "shape" {
                    assert!(pins.contains(&format!("\"{name}\":[\n{}\n],\n", records(calls))), "{name} is another");
                }
            });
        }
    });
}

/// Every f64 that stands by its bits in `text`.
fn bits(text: &str) -> Vec<f64> {
    text.split("0x").skip(1).map(|t| f64::from_bits(u64::from_str_radix(&t[..16], 16).unwrap())).collect()
}

#[test]
fn z2_the_65_pairs_are_the_kernels_exact_ones() {
    let map = file("map4p.json");
    let map = &map[..map.find("\"walls\"").unwrap()];
    let pairs: Vec<&str> = map.split("\"node\"").skip(1).collect();
    assert_eq!(pairs.len(), 65);
    let part = |t: &str, key: &str| -> Vec<f64> {
        let from = t.find(&format!("\"{key}\"")).unwrap() + key.len() + 2;
        let end = from + t[from..].find("_bohr\"").or_else(|| t[from..].find("_hartree\"")).unwrap();
        bits(&t[from..end])
    };
    let next = std::sync::atomic::AtomicUsize::new(0);
    let off = std::sync::Mutex::new(Vec::new());
    std::thread::scope(|s| {
        for _ in 0..2 {
            s.spawn(|| loop {
                let i = next.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
                if i >= pairs.len() {
                    return;
                }
                let mut list = Vec::new();
                for (side, key) in ["donor", "acceptor"].iter().enumerate() {
                    for (m, r) in part(pairs[i], key).chunks(3).enumerate() {
                        let (z, a) = if m == 0 { (8, 16) } else { (1, 1) };
                        list.push((side as i32, z, a, [r[0], r[1], r[2]]));
                    }
                }
                assert_eq!(list.len(), 6);
                let e = solved(0, 3, 'p', &list).head.energy;
                let x = part(pairs[i], "energies");
                off.lock().unwrap().push((((e[2] - e[0]) - e[1]) - ((x[5] - x[0]) - x[1])) * KJ);
            });
        }
    });
    let off = off.into_inner().unwrap();
    let rms = (off.iter().map(|x| x * x).sum::<f64>() / 65.0).sqrt();
    let worst = off.iter().fold(0.0f64, |m, x| m.max(x.abs()));
    println!("65 pairs: {rms:.4} kJ/mol rms, {worst:.4} at the most");
    assert!((rms < 0.15) && (worst < 0.40));
}

#[test]
fn z3_hydrogens_pair_is_the_engines_exact_one() {
    let k = solved(1, 3, 'e', &hydrogen(0, [0.0; 3]));
    let (o, m) = (k.o, k.o + k.v);
    let (g, eps) = (k.numbers(7), k.numbers(6));
    let pair = |p: usize, q: usize| if p >= q { p * (p + 1) / 2 + q } else { q * (q + 1) / 2 + p };
    let at = |p: usize, q: usize, r: usize, s: usize| g[pair(p, q) * k.sp + pair(r, s)];
    let mut h = Vec::new();
    let mut two = Vec::new();
    for (p, q) in (0..m * m).map(|x| (x / m, x % m)) {
        let push: f64 = (0..o).map(|i| 2.0 * at(p, q, i, i) - at(p, i, i, q)).sum();
        h.push(D2::c(if p == q { eps[p] } else { 0.0 } - push));
        for (r, s) in (0..m * m).map(|x| (x / m, x % m)) {
            two.push(D2::c(at(p, q, r, s)));
        }
    }
    let exact = solve_determinant(&FciSpace::new(m, 1, 1), &MoIntegrals { n: m, h, g: two }).e.v + k.head.repulsion;
    println!("H2 in {m} functions: {exact:.12} hartree, off by {:.1e}", k.head.energy[0] - exact);
    assert!((k.head.energy[0] - exact).abs() < 1e-9);
}

#[test]
fn z3_far_apart_three_are_alone_and_a_turned_pair_is_itself() {
    let mut list = hydrogen(0, [0.0; 3]);
    list.extend(hydrogen(1, [200.0, 0.0, 0.0]));
    list.extend(hydrogen(2, [0.0, 200.0, 0.0]));
    let h = solved(1, 3, 't', &list).head;
    let off = h.energy[6] - ((h.energy[0] + h.energy[1]) + h.energy[2]);
    println!("three 200 bohr apart are off by {off:.1e} hartree, the third {:.1e}", h.third);
    assert!((off.abs() < 1e-8) && (h.third.abs() < 1e-8));
    let mut list = water(0, [0.0; 3]);
    list.extend(hydrogen(1, [0.0, 0.0, -5.9]));
    let a = solved(1, 3, 'p', &list).head.energy;
    let round: Vec<At> = list.iter().map(|&(s, z, a, r)| (s, z, a, turned(r))).collect();
    let b = solved(1, 3, 'p', &round).head.energy;
    let mut off = 0.0;
    for k in 0..3 {
        most(a[k], b[k], &mut off);
    }
    println!("a turned pair is off by {off:.1e} hartree");
    assert!(off < 1e-8);
}

/// The shape that a script's two calls of `e_bent` end in: the arm's length and the angle.
fn shapes(k: &mut Wide4, calls: &[Call]) -> Vec<[f64; 4]> {
    let mut out = Vec::new();
    for &c in calls {
        let ret = run(k, c);
        if let Call::Bent(..) = c {
            assert_eq!(ret, 1, "code {}", k.head.why);
            let [x, z] = k.head.arm;
            out.push([x, z, x.hypot(z), 2.0 * x.atan2(z).to_degrees()]);
        }
    }
    out
}

#[test]
fn z4_two_starts_end_in_one_shape() {
    for (name, calls) in scripts().into_iter().filter(|s| (s.0 == "bent") || (s.0 == "shape")) {
        let mut k = Wide4::new();
        let at = shapes(&mut k, &calls);
        let off = (at[0][0] - at[1][0]).abs().max((at[0][1] - at[1][1]).abs());
        let h = &k.head;
        println!(
            "{name}: {:.6} bohr, {:.4} degrees, the starts {off:.1e} bohr apart, {:?}",
            at[1][2], at[1][3], h.response
        );
        assert!(off < 1.0 / 262144.0);
        if name == "bent" {
            let (arm, angle) = (PIN_X.hypot(PIN_Z), 2.0 * PIN_X.atan2(PIN_Z).to_degrees());
            assert!((at[1][2] - arm).abs() < 4e-4, "S4e's arm is {arm:.6}");
            assert!((at[1][3] - angle).abs() < 0.02, "S4e's angle is {angle:.4}");
        }
    }
}
