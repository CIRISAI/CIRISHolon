//! L0 of `kernel/briefs/LIMIT.md`: the referee of the space's own limit. An f shell's integrals stand against
//! `holon-chem`'s own, three Gaussians a shell; the columns against the integrals that they stand for; the wider
//! tier's numbers against S4b's.

use holon_chem::dual::D2;
use holon_chem::md::{ao_integrals, prim_norm_l, Basis};
use holon_kernel_ref::exact4::turned;
use holon_kernel_ref::lim4::*;
use holon_kernel_ref::wide4::{self, place, Wide4};

const KJ: f64 = 2625.4996394799;

fn solved(basis: i32, reach: i32, tier: char, depth: i32, list: &[At]) -> Lim4 {
    let mut k = Lim4::new();
    k.space(basis);
    k.far(reach);
    for &n in list {
        assert!(run(&mut k, Call::Atom(tier, n)) >= 0);
    }
    assert_eq!(run(&mut k, Call::Solve(tier, depth)), 1, "code {}", k.head.why);
    k
}

/// A water turned out of every plane.
fn askew() -> Vec<At> {
    water(0, [0.0; 3]).into_iter().map(|(s, z, a, r)| (s, z, a, turned(r))).collect()
}

/// Some shells of the widest space on a molecule's nuclei as sums over `md.rs`'s shells, which hold three Gaussians
/// each: a function's place in the referee's order, then its parts.
fn apart(list: &[At], keep: impl Fn(usize, usize) -> bool) -> (Basis, Vec<(usize, Vec<usize>)>) {
    let mut decls = Vec::new();
    let mut c = Vec::new();
    let (mut first, mut all) = (0, 0);
    for (m, n) in list.iter().enumerate() {
        for (at, &(l, nc, np, x, _)) in SPACES[2][if n.1 > 1 { 1 } else { 0 }].iter().enumerate() {
            let wide = 2 * l + 1;
            if keep(m, at) {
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
                        c.push((all + k * wide + f, (0..parts).map(|p| first + p * wide + f).collect()));
                    }
                    first += parts * wide;
                }
            }
            all += nc * wide;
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
    (basis, c)
}

#[test]
fn l0_an_f_shells_integrals_are_the_engines_own() {
    let list = askew();
    let k = solved(2, 0, 'e', 0, &list);
    let all = k.in_full();
    let one = k.numbers(2);
    // oxygen's s of eight Gaussians, its p of three and its two f; the first hydrogen's wider p and its d; the
    // second's s of three
    let (basis, c) = apart(&list, |m, at| [vec![0, 4, 11, 12], vec![6, 7], vec![0]][m].contains(&at));
    let ao = ao_integrals(&basis);
    let (n, w) = (c.len(), basis.n);
    let sum = |i: usize, j: usize, of: &dyn Fn(usize, usize) -> f64| -> f64 {
        c[i].1.iter().map(|&p| c[j].1.iter().map(|&q| of(p, q)).sum::<f64>()).sum()
    };
    // each function brought to unit overlap with itself
    let unit: Vec<f64> = (0..n).map(|i| 1.0 / sum(i, i, &|p, q| ao.s[p * w + q].v).sqrt()).collect();
    let mut off = [0.0f64; 3];
    let mut most = |k: usize, a: f64, b: f64| off[k] = off[k].max((a - b).abs());
    let pairs: Vec<(usize, usize)> = (0..n * n).map(|x| (x / n, x % n)).filter(|(i, j)| i >= j).collect();
    for &(i, j) in &pairs {
        let u = unit[i] * unit[j];
        let o = place(c[i].0, c[j].0);
        most(0, one[o], u * sum(i, j, &|p, q| ao.s[p * w + q].v));
        most(1, one[2 * k.w + o] + one[k.w + o], u * sum(i, j, &|p, q| ao.h(p, q).v));
        for &(p, q) in &pairs {
            let v = unit[p] * unit[q] * sum(i, j, &|a, b| sum(p, q, &|x, y| ao.g(a, b, x, y).v));
            most(2, all[o * k.w + place(c[p].0, c[q].0)], u * v);
        }
    }
    let [a, b, g] = off;
    println!("{n} functions, 14 of them f: off by {a:.1e} in overlap, {b:.1e} in one electron, {g:.1e} in two");
    assert!(a.max(b).max(g) < 1e-12);
}

#[test]
fn l0_no_sum_of_squares_is_past_the_bar_off_its_integral() {
    for basis in [1, 2] {
        let k = solved(basis, 0, 'e', 0, &askew());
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
        println!("space {basis}: {} functions, {} columns, {off:.2e} hartree at the most", k.n, k.columns);
        assert!(off <= BAR + 1e-12);
    }
}

#[test]
fn l0_no_set_of_shells_passes_the_rows_room() {
    // four oxygens a sixtieth of a bohr apart are 184 functions, all of whose Gaussians meet; their overlap is
    // refused
    let mut k = Lim4::new();
    k.space(2);
    for i in 0..4 {
        assert_eq!(k.atom(1, 0, 8, 16, (i as f64) / 60.0, 0.0, 0.0), i);
    }
    assert_eq!((k.solve_one(), k.head.why), (0, 7));
    println!("{} numbers, {} columns", k.numbers(1).len(), k.columns);
    assert!(k.numbers(1).len() <= ROOM);
}

#[test]
fn l0_two_waters_are_s4bs() {
    let mut old = Wide4::new();
    old.far(1);
    for n in bond() {
        assert!(wide4::run(&mut old, wide4::Call::Atom('p', n)) >= 0);
    }
    assert_eq!(old.solve_pair(4), 1);
    let new = solved(1, 1, 'p', 4, &bond());
    // the overlap, the kinetic energy and the moments, by bits
    let (a, b, w) = (old.numbers(2), new.numbers(2), new.w);
    assert_eq!(a.len(), b.len());
    for m in (0..9 * w).filter(|m| m / w != 2) {
        assert_eq!(a[m].to_bits(), b[m].to_bits());
    }
    for (name, parts) in [("as solved", [0, 1]), ("in the pair's functions", [3, 4])] {
        let e = |l: &[[f64; 4]; 7], j: usize| ((l[2][j] - l[parts[0]][j]) - l[parts[1]][j]) * KJ;
        for j in 0..2 {
            let off = e(&new.head.level, j) - e(&old.head.level, j);
            println!("{name}, level {j}: {:.5} kJ/mol, off S4b's by {off:.1e}", e(&new.head.level, j));
            assert!(off.abs() < 0.02);
        }
    }
}

/// The text of a record's file.
fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))).expect(name)
}

#[test]
fn l0_the_table_and_the_pins_are_what_the_referee_computes() {
    assert!(file("src_s4l/98b_table4l.wat") == table_wat(), "98b_table4l.wat is another");
    let pins = file("pins4l.json");
    // the two waters' limit and the ring's third are the gate's, by bits
    for (name, calls) in scripts().iter().filter(|s| (s.0 != "limit") && (s.0 != "third")) {
        assert!(pins.contains(&format!("\"{name}\":[\n{}\n],\n", records(calls))), "{name} is another");
    }
}
