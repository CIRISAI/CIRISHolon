//! Z0 of `kernel/briefs/WIDE.md`, its second half: the amplitudes and the triples of `amps4.rs` against the engine's
//! own exact solve, against the Hamiltonian over determinants, and against the triples' sum spin by spin.

use holon_chem::dual::D2;
use holon_chem::elements::by_z;
use holon_chem::fci::{ci_ints, jacobi_eigh, solve_determinant, FciSpace, MoIntegrals, Order};
use holon_chem::md::Basis;
use holon_chem::pair::{geometry_problem_from_basis, geometry_problem_reported};
use holon_kernel_ref::amps4::*;
use holon_kernel_ref::exact4::{PIN_X, PIN_Z};

/// One-electron and two-electron numbers over orbitals: `h[p][q]`, `g[p][q][r][s]`.
struct Over {
    n: usize,
    h: Vec<f64>,
    g: Vec<f64>,
}

impl Over {
    fn at(&self, p: usize, q: usize, r: usize, s: usize) -> f64 {
        self.g[(((p * self.n + q) * self.n) + r) * self.n + s]
    }

    /// The mean field's matrix with the first `o` orbitals filled.
    fn field(&self, o: usize) -> Vec<f64> {
        let n = self.n;
        let mut f = self.h.clone();
        for p in 0..n {
            for q in 0..n {
                for k in 0..o {
                    f[p * n + q] += 2.0 * self.at(p, q, k, k) - self.at(p, k, k, q);
                }
            }
        }
        f
    }

    /// The same numbers over the orbitals `sum_p c[p][q] p`.
    fn turned(&self, c: &[f64]) -> Over {
        let n = self.n;
        let mut h = vec![0.0; n * n];
        for (p, q, i, j) in (0..n * n * n * n).map(|k| (k / (n * n * n), (k / (n * n)) % n, (k / n) % n, k % n)) {
            h[p * n + q] += c[i * n + p] * c[j * n + q] * self.h[i * n + j];
        }
        let mut g = self.g.clone();
        // four quarter turns, each bringing the last letter to the front
        for _ in 0..4 {
            let mut t = vec![0.0; g.len()];
            for abc in 0..n * n * n {
                for q in 0..n {
                    t[q * n * n * n + abc] = (0..n).map(|d| g[abc * n + d] * c[d * n + q]).sum();
                }
            }
            g = t;
        }
        Over { n, h, g }
    }

    /// The largest number of `f` off its diagonal.
    fn off(&self, f: &[f64]) -> f64 {
        let n = self.n;
        (0..n * n).filter(|k| k / n != k % n).fold(0.0f64, |m, k| m.max(f[k].abs()))
    }

    /// The orbitals turned until the mean field is diagonal; the levels.
    fn settled(mut self, o: usize) -> (Over, Vec<f64>) {
        for _ in 0..200 {
            let f = self.field(o);
            if self.off(&f) < 1e-13 {
                break;
            }
            let (_, c) = jacobi_eigh(&f, self.n);
            self = self.turned(&c);
        }
        let f = self.field(o);
        let off = self.off(&f);
        assert!(off < 1e-11, "the mean field is off by {off:e}");
        let eps = (0..self.n).map(|p| f[p * self.n + p]).collect();
        (self, eps)
    }

    fn mean(&self, o: usize) -> f64 {
        let f = self.field(o);
        (0..o).map(|k| self.h[k * self.n + k] + f[k * self.n + k]).sum()
    }

    /// The seam's square.
    fn square(&self) -> Vec<f64> {
        let n = self.n;
        let np = n * (n + 1) / 2;
        let sp = (np + 1) & !1;
        let mut out = vec![0.0; np * sp];
        for (p, q) in (0..n).flat_map(|p| (0..=p).map(move |q| (p, q))) {
            for (r, s) in (0..n).flat_map(|r| (0..=r).map(move |s| (r, s))) {
                let (a, b) = (p * (p + 1) / 2 + q, r * (r + 1) / 2 + s);
                if a >= b {
                    out[a * sp + b] = self.at(p, q, r, s);
                    out[b * sp + a] = out[a * sp + b];
                }
            }
        }
        out
    }

    fn from(mo: &MoIntegrals) -> Over {
        Over { n: mo.n, h: mo.h.iter().map(|x| x.v).collect(), g: mo.g.iter().map(|x| x.v).collect() }
    }

    fn mo(&self) -> MoIntegrals {
        let up = |a: &[f64]| a.iter().map(|&x| D2::c(x)).collect();
        MoIntegrals { n: self.n, h: up(&self.h), g: up(&self.g) }
    }
}

/// Water in STO-3G near the served shape, one arm longer, over settled orbitals.
fn water() -> (Over, Vec<f64>) {
    let c = |x: f64, y: f64, z: f64| [D2::c(x), D2::c(y), D2::c(z)];
    let at = vec![c(0.0, 0.0, 0.0), c(PIN_X, 0.0, PIN_Z), c(-PIN_X - 0.1, 0.05, PIN_Z)];
    let species = [8, 1, 1].map(|z| by_z(z).unwrap());
    Over::from(&geometry_problem_reported(&species, at).mo).settled(5)
}

/// `t_i^a` and `t_ij^ab` of a solve.
fn t1(w: &Work, v: usize, i: usize, a: usize) -> f64 {
    w.x[i * v + a]
}

fn t2(w: &Work, o: usize, v: usize, i: usize, j: usize, a: usize, b: usize) -> f64 {
    let (i, j, a, b) = if i >= j { (i, j, a, b) } else { (j, i, b, a) };
    w.x[o * v + ((i * (i + 1) / 2 + j) * v + a) * v + b]
}

#[test]
fn z0_no_single_and_no_double_is_left_on_the_determinants() {
    let (over, eps) = water();
    let (o, v, n) = (5, 2, 7);
    let mut w = Work::new();
    let r = amps(o, v, &eps, &over.square(), 2, true, &mut w);
    assert_eq!(r.code, 0);
    let space = FciSpace::new(n, o, o);
    let (na, nb) = (space.alpha().len(), space.beta().len());
    // E_pq on a state over the determinants
    let lift = |p: usize, q: usize, c: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0; na * nb];
        for a in 0..na {
            for b in 0..nb {
                for &(pq, sign, to) in &space.alpha().singles[a] {
                    if pq as usize == p * n + q {
                        out[to as usize * nb + b] += sign * c[a * nb + b];
                    }
                }
                for &(pq, sign, to) in &space.beta().singles[b] {
                    if pq as usize == p * n + q {
                        out[a * nb + to as usize] += sign * c[a * nb + b];
                    }
                }
            }
        }
        out
    };
    // T = t_i^a E_ai + t_ij^ab E_ai E_bj / 2, and its exponential on the filled determinant
    let grow = |c: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0; na * nb];
        for j in 0..o {
            for b in 0..v {
                let one = lift(o + b, j, c);
                for (y, x) in out.iter_mut().zip(&one) {
                    *y += t1(&w, v, j, b) * x;
                }
                for i in 0..o {
                    for a in 0..v {
                        for (y, x) in out.iter_mut().zip(&lift(o + a, i, &one)) {
                            *y += 0.5 * t2(&w, o, v, i, j, a, b) * x;
                        }
                    }
                }
            }
        }
        out
    };
    let full = space.alpha().index_of((1 << o) - 1).unwrap() * nb + space.beta().index_of((1 << o) - 1).unwrap();
    let mut term = vec![0.0; na * nb];
    term[full] = 1.0;
    let mut psi = term.clone();
    for k in 1..=4 {
        term = grow(&term).iter().map(|x| x / k as f64).collect();
        for (y, x) in psi.iter_mut().zip(&term) {
            *y += x;
        }
    }
    let mut hpsi = vec![0.0; na * nb];
    space.sigma_reference(&ci_ints(&over.mo(), Order::Value), &psi, &mut hpsi);
    let e = hpsi[full];
    let (mut most, mut count, mut beyond) = (0.0f64, 0, 0.0f64);
    for a in 0..na {
        for b in 0..nb {
            let up = (space.alpha().masks[a] >> o).count_ones() + (space.beta().masks[b] >> o).count_ones();
            let left = (hpsi[a * nb + b] - e * psi[a * nb + b]).abs();
            if up == 1 || up == 2 {
                most = most.max(left);
                count += 1;
            } else if up > 2 {
                beyond = beyond.max(left);
            }
        }
    }
    let off = e - (over.mean(o) + r.ecc);
    println!("{count} singles and doubles, the most left {most:.1e}; beyond them {beyond:.1e}");
    println!("the energy off by {off:.1e}");
    println!("second order {:.9}, CCSD {:.9}, {} cycles", r.e2, r.ecc, r.cycles);
    assert!(most < 1e-9 && off.abs() < 1e-9 && beyond > 1e-6);
}

#[test]
fn z0_two_electrons_are_solved_exactly() {
    // H2 in three s shells and a p shell a nucleus, 12 functions
    let c = |z: f64| [D2::c(0.1), D2::c(-0.2), D2::c(z)];
    let mut decls = Vec::new();
    for at in 0..2 {
        decls.push((at, 0, [13.01, 1.962, 0.4446], [0.0196, 0.138, 0.478]));
        decls.push((at, 0, [0.122, 0.122, 0.122], [1.0, 0.0, 0.0]));
        decls.push((at, 0, [0.0297, 0.0297, 0.0297], [1.0, 0.0, 0.0]));
        decls.push((at, 1, [0.727, 0.727, 0.727], [1.0, 0.0, 0.0]));
    }
    let basis = Basis::assemble(vec![c(0.0), c(1.5)], vec![1.0, 1.0], &decls);
    let p = geometry_problem_from_basis(&basis, &[by_z(1).unwrap(), by_z(1).unwrap()]);
    let exact = solve_determinant(&p.space, &p.mo).e.v;
    let (over, eps) = Over::from(&p.mo).settled(1);
    let mut w = Work::new();
    let r = amps(1, basis.n - 1, &eps, &over.square(), 3, true, &mut w);
    let off = (over.mean(1) + r.ecc) - exact;
    println!("{} functions: {exact:.12}, off by {off:.1e} hartree; {} cycles", basis.n, r.cycles);
    assert_eq!(r.code, 0);
    assert!(off.abs() < 1e-9 && r.et == 0.0);
}

/// The triples spin by spin: orbital `2p` with one spin, `2p + 1` with the other.
fn spin_by_spin(o: usize, v: usize, eps: &[f64], over: &Over, w: &Work) -> f64 {
    let n = 2 * (o + v);
    let no = 2 * o;
    // <pq||rs> = (pr|qs) - (ps|qr)
    let one = |p: usize, r: usize, q: usize, s: usize| {
        if (p ^ r) & 1 == 0 && (q ^ s) & 1 == 0 {
            over.at(p / 2, r / 2, q / 2, s / 2)
        } else {
            0.0
        }
    };
    let mut anti = vec![0.0; n * n * n * n];
    for k in 0..n * n * n * n {
        let (p, q, r, s) = (k / (n * n * n), (k / (n * n)) % n, (k / n) % n, k % n);
        anti[k] = one(p, r, q, s) - one(p, s, q, r);
    }
    let anti = |p: usize, q: usize, r: usize, s: usize| anti[((p * n + q) * n + r) * n + s];
    let single = |i: usize, a: usize| if (i ^ a) & 1 == 0 { t1(w, v, i / 2, a / 2 - o) } else { 0.0 };
    let half = |i: usize, j: usize, a: usize, b: usize| {
        if (i ^ a) & 1 == 0 && (j ^ b) & 1 == 0 {
            t2(w, o, v, i / 2, j / 2, a / 2 - o, b / 2 - o)
        } else {
            0.0
        }
    };
    let double = |i: usize, j: usize, a: usize, b: usize| half(i, j, a, b) - half(i, j, b, a);
    let turns = [([0, 1, 2], 1.0), ([1, 0, 2], -1.0), ([2, 1, 0], -1.0)];
    let mut sum = 0.0;
    for i in 0..no {
        for j in 0..i {
            for k in 0..j {
                for a in no..n {
                    for b in no..a {
                        for c in no..b {
                            let (f, e) = ([i, j, k], [a, b, c]);
                            let (mut joined, mut apart) = (0.0, 0.0);
                            for (x, sx) in turns {
                                for (y, sy) in turns {
                                    let (i, j, k) = (f[x[0]], f[x[1]], f[x[2]]);
                                    let (a, b, c) = (e[y[0]], e[y[1]], e[y[2]]);
                                    let mut z = 0.0;
                                    for d in no..n {
                                        z += double(j, k, a, d) * anti(d, i, b, c);
                                    }
                                    for m in 0..no {
                                        z -= double(i, m, b, c) * anti(m, a, j, k);
                                    }
                                    joined += sx * sy * z;
                                    apart += sx * sy * single(i, a) * anti(j, k, b, c);
                                }
                            }
                            let level = |p: usize| eps[p / 2];
                            let d = level(i) + level(j) + level(k) - level(a) - level(b) - level(c);
                            sum += joined * (joined + apart) / d;
                        }
                    }
                }
            }
        }
    }
    sum
}

/// A made case: orthonormal orbitals whose two-electron numbers are a sum of squares, over settled orbitals.
fn made(o: usize, v: usize, parts: usize, size: f64, seed: u64) -> (Vec<f64>, Vec<f64>) {
    let m = o + v;
    let np = m * (m + 1) / 2;
    let sp = (np + 1) & !1;
    let mut s = seed;
    let mut draw = || {
        s ^= s << 13;
        s ^= s >> 7;
        s ^= s << 17;
        (s >> 11) as f64 / (1u64 << 53) as f64 - 0.5
    };
    let b: Vec<f64> = (0..parts * np).map(|k| size * draw() / (1.0 + (k / np) as f64 * 0.1)).collect();
    let mut g = vec![0.0; np * sp];
    for x in 0..np {
        for y in 0..=x {
            let mut p = 0.0;
            for k in 0..parts {
                p += b[k * np + x] * b[k * np + y];
            }
            g[x * sp + y] = p;
            g[y * sp + x] = p;
        }
    }
    let filled = (0..o).map(|p| -1.4 + 0.9 * p as f64 / o as f64);
    let empty = (0..v).map(|p| 0.2 + 3.0 * p as f64 / v as f64);
    (filled.chain(empty).collect(), g)
}

/// The made case's numbers as `Over`, for the sum spin by spin.
fn opened(m: usize, g: &[f64]) -> Over {
    let sp = ((m * (m + 1) / 2) + 1) & !1;
    let tri = |p: usize, q: usize| p.max(q) * (p.max(q) + 1) / 2 + p.min(q);
    let mut all = vec![0.0; m * m * m * m];
    for (k, y) in all.iter_mut().enumerate() {
        *y = g[tri(k / (m * m * m), (k / (m * m)) % m) * sp + tri((k / m) % m, k % m)];
    }
    Over { n: m, h: vec![0.0; m * m], g: all }
}

#[test]
fn z0_the_triples_are_their_sum_spin_by_spin() {
    let mut w = Work::new();
    let (over, eps) = water();
    let r = amps(5, 2, &eps, &over.square(), 3, true, &mut w);
    let them = spin_by_spin(5, 2, &eps, &over, &w);
    println!("water: {them:.15}, off by {:.1e} hartree", r.et - them);
    assert!((r.et - them).abs() < 1e-12 && r.et < 0.0);
    // three filled and five empty, two and four, so that no width is a multiple of the blocks'
    for (o, v) in [(3, 5), (2, 4), (4, 3)] {
        let (eps, g) = made(o, v, 6, 0.45, 77 + o as u64);
        let r = amps(o, v, &eps, &g, 3, true, &mut w);
        let them = spin_by_spin(o, v, &eps, &opened(o + v, &g), &w);
        println!("made, {o} and {v}: {} cycles; {them:.15}, off by {:.1e} hartree", r.cycles, r.et - them);
        assert_eq!(r.code, 0);
        assert!((r.et - them).abs() < 1e-12 && them.abs() > 1e-6);
    }
}

/// The seconds a stage. `SIZE=o,v,reach` names another size: 12,108,2 is three waters.
#[test]
#[ignore = "a timing, a pair's size by default"]
fn times() {
    let size = std::env::var("SIZE").unwrap_or("8,72,3".into());
    let n: Vec<usize> = size.split(',').map(|x| x.parse().unwrap()).collect();
    let (eps, g) = made(n[0], n[1], 12, 0.07, 5);
    let mut w = Work::new();
    let r = amps(n[0], n[1], &eps, &g, n[2] as u32, false, &mut w);
    println!("{r:?}");
    let [first, ladders, rest, last] = w.spent;
    println!("gathering {first:.2} s, ladders {ladders:.2} s, the rest {rest:.2} s, triples {last:.2} s");
    println!("a cycle {:.3} s", (ladders + rest) / r.cycles.max(1) as f64);
    println!("stages {:x?}", (0..4).map(|k| w.stage(k)).collect::<Vec<_>>());
    assert_eq!(r.code, 0);
}
