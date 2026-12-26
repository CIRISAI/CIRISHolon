//! X0 of `kernel/briefs/EXACT.md`: the referee of the exact solve of a molecule's electrons, against the engine's own
//! solve, the served curve, and water's Hamiltonian formed element by element.

use holon_chem::elements::by_z;
use holon_chem::embed::{solve_embedded, water_centers};
use holon_kernel_ref::exact4::*;
use holon_render::field::{water_charge_at_pin, WATER_PIN_R_BOHR, WATER_PIN_THETA_RAD};

const STOP: f64 = 1.0 / (1u64 << 36) as f64;

/// A molecule of a script, solved.
fn solved(script: &str, name: &str) -> Exact4 {
    let all = molecules();
    let list = &all.iter().find(|s| s.0 == script).expect("a script").1;
    let mut k = Exact4::new();
    for &(z, a, r) in &list.iter().find(|m| m.0 == name).expect("a molecule").1 {
        assert!(k.atom(z, a, r[0], r[1], r[2]) >= 0);
    }
    assert_eq!(k.solve(), 1, "{script} {name}");
    k
}

#[test]
fn x0_energies_are_the_engines_own() {
    let mut worst = 0.0f64;
    for (script, list) in molecules() {
        for (name, m) in list {
            if script == "turned" || name.starts_with("H2 ") || name == "C2" {
                continue;
            }
            let species: Vec<_> = m.iter().map(|n| by_z(n.0 as u32).expect("one of the ten")).collect();
            let at: Vec<[f64; 3]> = m.iter().map(|n| n.2).collect();
            let theirs = solve_embedded(&species, &at, &[]).e_total;
            let off = solved(script, &name).head.energy - theirs;
            println!("{name}: {theirs:.12}, off by {off:.1e} hartree");
            assert!(off.abs() < 1e-9, "{name} is off by {off:e}");
            worst = worst.max(off.abs());
        }
    }
    println!("the most {worst:.1e} hartree");
}

#[test]
fn x0_waters_charge_at_the_pin_is_the_engines() {
    let at = water_centers(WATER_PIN_R_BOHR, WATER_PIN_THETA_RAD);
    assert_eq!(at, [[0.0; 3], [PIN_X, 0.0, PIN_Z], [-PIN_X, 0.0, PIN_Z]]);
    let q = solved("many", "H2O").head.dipole[2] / (PIN_Z + PIN_Z);
    let theirs = water_charge_at_pin();
    println!("{q:.15} against {theirs:.15}, off by {:.1e} e", q - theirs);
    assert!((q - theirs).abs() < 1e-9);
}

#[test]
fn x0_every_solve_ends_under_the_stop_and_counts_whole() {
    let choose = |n: i64, k: i64| (0..k).fold(1i64, |c, i| (c * (n - i)) / (i + 1));
    for (script, calls) in scripts() {
        let mut k = Exact4::new();
        for c in calls {
            let (before, ret) = (k.head.clone(), run(&mut k, c));
            let h = &k.head;
            let stood = matches!(c, Call::Solve | Call::Bent(..)) && ret == 1;
            if stood {
                let (n, e) = (h.orbitals as i64, h.electrons as i64);
                assert_eq!(h.dets as i64, choose(n, (e + 1) / 2) * choose(n, e / 2), "{script} {c:?}");
                assert!((h.trace - (h.electrons as f64)).abs() < 1e-12, "{script} {c:?}: the trace is {}", h.trace);
                assert!(h.resid < STOP, "{script} {c:?}: {:e}", h.resid);
            }
            if h.refusals > before.refusals {
                assert_eq!(h.refusals, before.refusals + 1);
                assert_eq!(ret, if matches!(c, Call::Atom(..)) { -1 } else { 0 });
                let mut same = before.clone();
                (same.refusals, same.why) = (h.refusals, h.why);
                if !matches!(c, Call::Bent(..)) {
                    assert_eq!(format!("{same:?}"), format!("{h:?}"), "{script} {c:?} moved a reading");
                }
            }
        }
        if script == "refuse" {
            assert_eq!((k.head.dets, k.head.atoms, k.head.why), (63_504, 10, 3));
        }
    }
}

#[test]
fn x0_hydrogens_pair_is_the_served_curve() {
    let two = 2.0 * solved("atoms", "Z=1").head.energy;
    let worst = (0..CURVE_KNOTS)
        .map(|k| ((solved("pairs", &format!("H2 {k}")).head.energy - two) - knot(k).1).abs())
        .fold(0.0, f64::max);
    println!("two hydrogens {two:.12} hartree; the most off the curve {worst:.1e} hartree");
    assert!(worst < 1e-11);
}

#[test]
fn x0_the_frame_does_not_matter() {
    let water = solved("turned", "H2O").head;
    for name in ["H2O moved", "H2O turned", "H2O exchanged"] {
        let h = solved("turned", name).head;
        let d = if name == "H2O turned" { turned(water.dipole) } else { water.dipole };
        let off = (0..3).map(|i| (h.dipole[i] - d[i]).abs()).fold(0.0, f64::max);
        println!("{name}: energy off by {:.1e} hartree, dipole by {off:.1e}", h.energy - water.energy);
        assert!((h.energy - water.energy).abs() < 1e-11 && off < 1e-10);
    }
}

/// The numbers over the orbitals, `h` and `(pq|rs)`, as stage 5 lays them.
struct Over<'a> {
    v: &'a [f64],
    sp: usize,
}

fn tri(i: usize, j: usize) -> usize {
    if i >= j { ((i * (i + 1)) / 2) + j } else { ((j * (j + 1)) / 2) + i }
}

/// The places of a mask that are full.
fn full(m: u32) -> Vec<usize> {
    (0..32).filter(|&i| ((m >> i) & 1) == 1).collect()
}

/// The sign of the move of an electron of `m` from `q` to `p`: -1 where an odd count stands between the two.
fn sign(m: u32, p: usize, q: usize) -> f64 {
    let between = full(m).iter().filter(|&&i| (i > p.min(q)) && (i < p.max(q))).count();
    if between % 2 == 1 { -1.0 } else { 1.0 }
}

impl Over<'_> {
    fn h(&self, p: usize, q: usize) -> f64 {
        self.v[tri(p, q)]
    }
    fn g(&self, p: usize, q: usize, r: usize, s: usize) -> f64 {
        self.v[((tri(p, q) + 1) * self.sp) + tri(r, s)]
    }
    /// One spin's two masks in one place, the other spin's mask the same.
    fn one(&self, x: u32, y: u32, other: u32) -> f64 {
        let (q, p) = (full(x & !y)[0], full(y & !x)[0]);
        let mut s = self.h(p, q);
        for r in full(x) {
            s += self.g(p, q, r, r) - self.g(p, r, r, q);
        }
        for r in full(other) {
            s += self.g(p, q, r, r);
        }
        s * sign(x, p, q)
    }
    /// One spin's two masks in two places.
    fn two(&self, x: u32, y: u32) -> f64 {
        let (from, to) = (full(x & !y), full(y & !x));
        let (q, s, p, r) = (from[0], from[1], to[0], to[1]);
        let z = (x & !(1 << q)) | (1 << p);
        (sign(x, p, q) * sign(z, r, s)) * (self.g(p, q, r, s) - self.g(p, s, r, q))
    }
    /// The Hamiltonian between two determinants, by the rules for 0, 1 and 2 places that differ.
    fn element(&self, (a1, b1): (u32, u32), (a2, b2): (u32, u32)) -> f64 {
        match ((a1 & !a2).count_ones(), (b1 & !b2).count_ones()) {
            (0, 0) => {
                let (a, b) = (full(a1), full(b1));
                let mut s = 0.0;
                for f in [&a, &b] {
                    for &p in f {
                        s += self.h(p, p);
                        for &q in f {
                            s += 0.5 * (self.g(p, p, q, q) - self.g(p, q, q, p));
                        }
                    }
                }
                for &p in &a {
                    for &q in &b {
                        s += self.g(p, p, q, q);
                    }
                }
                s
            }
            (1, 0) => self.one(a1, a2, b1),
            (0, 1) => self.one(b1, b2, a1),
            (2, 0) => self.two(a1, a2),
            (0, 2) => self.two(b1, b2),
            (1, 1) => {
                let (q, p) = (full(a1 & !a2)[0], full(a2 & !a1)[0]);
                let (s, r) = (full(b1 & !b2)[0], full(b2 & !b1)[0]);
                (sign(a1, p, q) * sign(b1, r, s)) * self.g(p, q, r, s)
            }
            _ => 0.0,
        }
    }
}

/// Every element of the Hamiltonian by the rules. There the state gives the energy and its residual, and no state
/// lies lower by 1e-9 hartree: the matrix less that energy has no negative pivot.
#[test]
fn x0_the_matrix_by_the_rules() {
    for name in ["H2O", "NH2"] {
        let k = solved("many", name);
        let (n, e) = (k.head.orbitals as usize, k.head.electrons as usize);
        let over = Over { v: k.numbers(5), sp: (((n * (n + 1)) / 2) + 1) & !1 };
        let masks = |c: usize| (0..1u32 << n).filter(|m| m.count_ones() as usize == c).collect::<Vec<u32>>();
        let (a, b) = (masks((e + 1) / 2), masks(e / 2));
        let mut dets = Vec::new();
        let mut x = Vec::new();
        for i in 0..a.len() {
            for j in 0..b.len() {
                dets.push((a[i], b[j]));
                x.push(k.numbers(7)[(i * ((b.len() + 1) & !1)) + j]);
            }
        }
        let nd = dets.len();
        let mut m: Vec<Vec<f64>> = dets.iter().map(|&u| dets.iter().map(|&v| over.element(u, v)).collect()).collect();
        let hx: Vec<f64> = m.iter().map(|row| row.iter().zip(&x).map(|(h, v)| h * v).sum()).collect();
        let norm: f64 = x.iter().map(|v| v * v).sum();
        let energy = x.iter().zip(&hx).map(|(v, h)| v * h).sum::<f64>() / norm;
        let rest = x.iter().zip(&hx).map(|(v, h)| (h - (energy * v)).powi(2)).sum::<f64>().sqrt();
        let off = (energy + k.head.repulsion) - k.head.energy;
        // the pivots, a row after a row
        let mut least = f64::INFINITY;
        for u in 0..nd {
            m[u][u] -= energy - 1e-9;
        }
        for u in 0..nd {
            let top = m[u].clone();
            least = least.min(top[u]);
            for row in m[u + 1..].iter_mut() {
                let f = row[u] / top[u];
                if f != 0.0 {
                    for v in u..nd {
                        row[v] -= f * top[v];
                    }
                }
            }
        }
        println!("{name}: {nd} determinants, energy off by {off:.1e} hartree, residual {rest:.3e}, least pivot {least:.2e}");
        assert!(off.abs() < 1e-12 && rest < STOP + 1e-12 && least > 0.0);
    }
}

#[test]
fn x0_the_two_files_are_what_the_referee_computes() {
    let kernel = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
    let read = |f: &str| std::fs::read_to_string(format!("{kernel}/{f}")).expect("the file stands");
    assert!(read("src_s4e/98e_table4e.wat") == table_wat(), "98e_table4e.wat is another");
    let pins = pins_json();
    assert!(pins.len() < 1 << 20);
    assert!(read("pins4e.json") == pins, "pins4e.json is another");
}
