//! Y0 of S5y (`engine/kernel/briefs/GROWN.md`, brief 14): the referee's own checks of the contact's function, read
//! before any other S5y test.
//!
//! (a) `pins5y.json` is what this referee computes, and the laws laid after law 3 leave S5x's own records; (b) every
//! fitted value is that of a QR of the rows and the ridge together; (c) the left-out errors of three pairs are those
//! of a fit without each; (d) the term is a pair's row times the numbers, its force is the slope of its energy, and
//! the pass serves both; (e) the fit is the trial's.
//!
//! The rows, the remainder, the scales and the weights of (b), (c) and (d) are this file's own arithmetic, with the
//! host's exponential and powers.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5y_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::cross::Sites;
use holon_kernel_ref::water5::fit5y::{row, EB, KT};
use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::poly5::{y_read, Served, BAND, CUT, NUMS, REC3};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{self, parse_map_wat};
use holon_kernel_ref::water5y::*;
use std::sync::OnceLock;

fn kernel_file(name: &str) -> String {
    let path = format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

/// The boot image, the law's tables, the two maps, the hashes, the Mirror after its two fits, and the scripts' runs.
struct All {
    t: Table5,
    l: Table5l,
    xmap: Vec<u8>,
    map: Vec<u8>,
    h: Hashes,
    m: Mirror,
    runs: Vec<YRun>,
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let t = parse_table_wat(&kernel_file("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let l = Table5l::new(&t, shape(), &dimers());
        let xmap = parse_map_wat(&kernel_file("src_s5x/9y_map5x.wat"));
        let map = parse_map_wat(&kernel_file("src_s5y/9r_map5y.wat"));
        let (h, m) = hashes((&t, &l, &xmap, &map));
        let runs = run_all((&t, &l, &xmap, &map), &h);
        All { t, l, xmap, map, h, m, runs }
    })
}

fn rms(v: &[f64]) -> f64 {
    (v.iter().map(|x| x * x).sum::<f64>() / v.len() as f64).sqrt()
}

// ------------------------------------------------------------------------------------- the test's own arithmetic

fn less(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn along(a: [f64; 3], b: [f64; 3]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}
fn unit(a: [f64; 3]) -> [f64; 3] {
    a.map(|x| x / along(a, a).sqrt())
}
fn normal(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

/// The six sites of a row of the map.
fn six(m: &[f64; 20]) -> [[f64; 3]; 6] {
    std::array::from_fn(|s| [m[3 * s], m[3 * s + 1], m[3 * s + 2]])
}

/// The 136 sums of a pair at a rate: over its contacts under 8 bohr, the switch, a power of `e^(-a r)` and the
/// monomials of the cosine at the hydrogen, of the direction on the bisector and of the azimuth.
fn sums(s: &[[f64; 3]; 6], rate: f64) -> [f64; NUMS] {
    let mut v = [0.0; NUMS];
    for [h, od, oa, h1, h2] in [[1, 0, 3, 4, 5], [2, 0, 3, 4, 5], [4, 3, 0, 1, 2], [5, 3, 0, 1, 2]] {
        let d = less(s[h], s[oa]);
        let r = along(d, d).sqrt();
        if r >= CUT {
            continue;
        }
        let (u, v1, v2) = (unit(d), less(s[h1], s[oa]), less(s[h2], s[oa]));
        let c = -along(unit(less(s[od], s[h])), u);
        let p = along(u, unit([v1[0] + v2[0], v1[1] + v2[1], v1[2] + v2[2]]));
        let w = 2.0 * along(u, unit(normal(v1, v2))).powi(2) + p * p - 1.0;
        let x = ((r - CUT + BAND) / BAND).max(0.0);
        let sw = 1.0 - 10.0 * x.powi(3) + 15.0 * x.powi(4) - 6.0 * x.powi(5);
        let mut j = 0;
        for k in 1..=4 {
            for d in 0..3 {
                for b in 0..6 - 2 * d {
                    for a in 0..6 - 2 * d - b {
                        v[j] += sw * (-rate * r).exp().powi(k) * w.powi(d) * p.powi(b) * c.powi(a);
                        j += 1;
                    }
                }
            }
        }
        assert_eq!(j, NUMS);
    }
    v
}

/// What the field without a cut and the walls leave of a row's energy.
fn left_over(m: &[f64; 20], q: f64, walls: &[f64; 6]) -> f64 {
    let s = six(m);
    let charge = [-2.0 * q, q, q];
    let mut y = m[18];
    for (a, b) in (0..9).map(|k| (k / 3, k % 3)) {
        let d = less(s[a], s[3 + b]);
        let r = along(d, d).sqrt();
        let c = 2 * ((a > 0) as usize + (b > 0) as usize);
        y -= charge[a] * charge[b] / r + walls[c] * (-walls[c + 1] * r).exp();
    }
    y
}

/// The least square of `A x - b` by Householder's reflections.
fn least(mut a: Vec<[f64; NUMS]>, mut b: Vec<f64>) -> [f64; NUMS] {
    let n = a.len();
    for j in 0..NUMS {
        let size = (j..n).map(|i| a[i][j] * a[i][j]).sum::<f64>().sqrt();
        let mut v: Vec<f64> = (j..n).map(|i| a[i][j]).collect();
        v[0] += if v[0] < 0.0 { -size } else { size };
        let vv: f64 = v.iter().map(|x| x * x).sum();
        let (mut on, mut to) = ([0.0; NUMS], 0.0);
        for (i, x) in v.iter().enumerate() {
            (j..NUMS).for_each(|c| on[c] += x * a[j + i][c]);
            to += x * b[j + i];
        }
        for (i, x) in v.iter().enumerate() {
            (j..NUMS).for_each(|c| a[j + i][c] -= 2.0 * x * on[c] / vv);
            b[j + i] -= 2.0 * x * to / vv;
        }
    }
    let mut x = [0.0; NUMS];
    for j in (0..NUMS).rev() {
        x[j] = (b[j] - (j + 1..NUMS).map(|c| a[j][c] * x[c]).sum::<f64>()) / a[j][j];
    }
    x
}

/// The fit's system at the kernel's own rate and ridge: the pairs' sums, their scales, the weighted rows with the
/// ridge's under them, and the weighted remainders.
struct System {
    v: Vec<[f64; NUMS]>,
    s: [f64; NUMS],
    a: Vec<[f64; NUMS]>,
    b: Vec<f64>,
}

fn system(m: &mut Mirror, map: &[u8]) -> System {
    let n = rows(map) as usize;
    let (rate, ridge, q) = (m.y_const(1), m.y_const(2), m.y_const(7));
    let walls: [f64; 6] = std::array::from_fn(|k| m.x_const(k as i32));
    let v: Vec<[f64; NUMS]> = (0..n).map(|i| sums(&six(&row(map, i)), rate)).collect();
    let s = std::array::from_fn(|j| 1.0 / rms(&v.iter().map(|v| v[j]).collect::<Vec<_>>()));
    let (mut a, mut b) = (Vec::new(), Vec::new());
    for (i, v) in v.iter().enumerate() {
        let r = row(map, i);
        let w = 1.0 / (1.0 + r[18].max(0.0) / (4.0 * KT));
        a.push(std::array::from_fn(|j| v[j] * s[j] * w));
        b.push(w * left_over(&r, q, &walls));
    }
    for j in 0..NUMS {
        a.push(std::array::from_fn(|c| if c == j { (ridge * NUMS as f64).sqrt() } else { 0.0 }));
        b.push(0.0);
    }
    System { v, s, a, b }
}

// ---------------------------------------------------------------------------------------------- (a)

#[test]
fn y0a_the_pins_are_what_this_referee_computes() {
    if cfg!(debug_assertions) {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let s = all();
    let field = |name: &str| fields().iter().position(|x| *x == name).expect("a field");
    // every code of B3 and B6, and the refusals counted: this tier's, x_law's and x_fit's, the law's
    let refuse = &s.runs[6].recs;
    let codes: std::collections::BTreeSet<_> = refuse.iter().map(|r| format!("{:?}", r[field("y_why")])).collect();
    assert_eq!(codes.len(), 8, "0 and the seven codes: {codes:?}");
    let last = refuse.last().unwrap();
    let counts = ["y_refusals", "x_refusals", "l_refusals"].map(|n| last[field(n)].clone());
    assert_eq!(counts, [Cell::Int(26), Cell::Int(2), Cell::Int(22)]);
    // laws 2, 1 and 0 after law 3 leave S5x's own records of its `back`, which pins5x.json holds
    let (h, _) = water5x::hashes(&s.t, &s.l, &s.xmap);
    let theirs = water5x::run("back", (&s.t, &s.l, &s.xmap), &h).recs;
    let mine = &s.runs[5].recs;
    for (a, b) in mine.iter().rev().zip(theirs.iter().rev()).take(theirs.len() - 3) {
        assert_eq!(a[..X_CELLS], b[..X_CELLS], "a law laid after law 3 is not S5x's");
    }
    let pins = pins_json(&s.h, &s.m, &s.map, &s.runs);
    assert!(kernel_file("pins5y.json") == pins, "pins5y.json is not what this referee computes");
    let n: usize = s.runs.iter().map(|r| r.recs.len()).sum();
    println!("Y0 (a): pins5y.json is what this referee computes, {n} records; laws 2, 1 and 0 after law 3 are S5x's");
}

// ---------------------------------------------------------------------------------------------- (b) and (c)

#[test]
fn y0b_the_fit_is_a_second_arithmetics() {
    let s = all();
    let mut m = s.m.clone();
    let sys = system(&mut m, &s.map);
    let x = least(sys.a.clone(), sys.b.clone());
    let mut most = 0.0f64;
    for (i, v) in sys.v.iter().enumerate() {
        let theirs: f64 = (0..NUMS).map(|j| v[j] * sys.s[j] * x[j]).sum();
        most = most.max((m.y_pair(i as i32) - theirs).abs());
    }
    println!("Y0 (b): the {} fitted values are the QR's within {most:.1e} hartree", sys.v.len());
    assert!(most <= 1.0e-9);
}

#[test]
fn y0c_three_pairs_left_out() {
    let s = all();
    let mut m = s.m.clone();
    let sys = system(&mut m, &s.map);
    // a pair of the engine's record, one of most doubt, one the law's walk visited
    for i in [7usize, 200, 400] {
        let (mut a, mut b) = (sys.a.clone(), sys.b.clone());
        let (z, y) = (a.remove(i), b.remove(i));
        let x = least(a, b);
        let theirs = (0..NUMS).map(|j| z[j] * x[j]).sum::<f64>() - y;
        let mine = m.y_left(i as i32);
        println!("Y0 (c): pair {i} left out is off by {mine:.10e} hartree, and by {theirs:.10e} in a fit without it");
        assert!((mine - theirs).abs() <= 1.0e-9);
    }
}

// ---------------------------------------------------------------------------------------------- (d)

/// The splitmix64 stream, in [0, 1).
struct Rng(u64);
impl Rng {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        ((z ^ (z >> 31)) >> 11) as f64 / (1u64 << 53) as f64
    }
    /// A direction.
    fn way(&mut self) -> [f64; 3] {
        loop {
            let v = [(); 3].map(|_| 2.0 * self.u() - 1.0);
            if (0.01..1.0).contains(&along(v, v)) {
                return unit(v);
            }
        }
    }
    /// The law's molecule with its oxygen at `o`, turned at chance.
    fn water(&mut self, o: [f64; 3]) -> [[f64; 3]; 3] {
        let s = shape();
        let b = self.way();
        let side = unit(normal(b, self.way()));
        let at = |k: f64| [0, 1, 2].map(|c| o[c] + s.arm * (s.cosine * b[c] + k * s.sine * side[c]));
        [o, at(1.0), at(-1.0)]
    }
}

#[test]
fn y0d_the_term() {
    let s = all();
    let mut m = s.m.clone();
    let rate = m.y_const(1);
    let numbers: Vec<f64> = (0..NUMS as i32).map(|j| m.y_number(j)).collect();
    let energy = |p: &[[f64; 3]; 6]| sums(p, rate).iter().zip(&numbers).map(|(v, c)| v * c).sum::<f64>();
    let served = Served::new(&m.poly.tab, [1.0, 1.0, rate, 0.0, CUT - BAND, CUT], f64::exp);
    let read = |p: &[[f64; 3]; 6], out: bool| {
        let (ri, rj): (Sites, Sites) = ([p[0], p[1], p[2]], [p[3], p[4], p[5]]);
        let (mut fi, mut fj) = ([[0.0; 3]; 3], [[0.0; 3]; 3]);
        let (e, size) = y_read(&served, &ri, &rj, [0.0, 0.0], out, &mut fi, &mut fj);
        (e, size, [fi[0], fi[1], fi[2], fj[0], fj[1], fj[2]])
    };
    // pairs at chance, O-O from 4.4 to 10.6 bohr, in bohr and hartree
    let mut rng = Rng(14);
    let (mut off, mut slope, mut sum, mut top) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let (cases, step) = (2000, 1.0e-3);
    for _ in 0..cases {
        let r = 4.4 + 6.2 * rng.u();
        let way = rng.way().map(|x| x * r);
        let (a, b) = (rng.water([0.0; 3]), rng.water(way));
        let mut p = [a[0], a[1], a[2], b[0], b[1], b[2]];
        let (e, size, f) = read(&p, false);
        let (out, none, still) = read(&p, true);
        assert_eq!((out.to_bits(), none, still), (e.to_bits(), 0.0, [[0.0; 3]; 6]), "an Out pair");
        off = off.max((e - energy(&p)).abs());
        let mut sizes = 0.0;
        for c in 0..3 {
            sum = sum.max(f.iter().map(|v| v[c]).sum::<f64>().abs());
            for i in 0..6 {
                // four places of the test's own energy about the site
                let at = p[i][c];
                let mut away = |k: f64| {
                    p[i][c] = at + k * step;
                    energy(&p)
                };
                let fall = (8.0 * (away(-1.0) - away(1.0)) - (away(-2.0) - away(2.0))) / (12.0 * step);
                p[i][c] = at;
                slope = slope.max((f[i][c] - fall).abs());
                top = top.max(f[i][c].abs());
                sizes += f[i][c].abs();
            }
        }
        assert!(size >= sizes * (1.0 - 1.0e-12), "the sum of sizes {size:e} is under the forces' {sizes:e}");
    }
    println!("Y0 (d): at {cases} pairs the term is the row times the numbers within {off:.1e} hartree; its force");
    println!("Y0 (d): is the slope within {slope:.1e} hartree a bohr of {top:.1e}; the six forces sum to {sum:.1e}");
    assert!(off <= 1.0e-12 && slope <= 1.0e-9 && sum <= 1.0e-13);

    // the pass at the map's rows, with the term less without it, in the window's units
    let nodes = &s.runs[1].recs;
    let law = Record::read(&m.laws.bank[REC3..]);
    let bits = |c: &Cell| match c {
        Cell::Bits(x) => vec![f64::from_bits(*x)],
        Cell::Row(v) => v.iter().map(|x| f64::from_bits(*x)).collect(),
        other => panic!("{other:?} is no double"),
    };
    let places: Vec<usize> = (0..rows(&s.map) as usize).step_by(EVERY).collect();
    let (mut at, mut e_off, mut f_off) = (4, 0.0f64, 0.0f64);
    for batch in places.chunks(BATCH) {
        let k = batch.len();
        for (g, &i) in batch.iter().enumerate() {
            let (with, without) = (&nodes[at + 2 + g], &nodes[at + 4 + k + g]);
            let (e, _, f) = read(&six(&row(&s.map, i)), false);
            e_off = e_off.max((bits(&with[4])[0] - bits(&without[4])[0] - e * law.unit_e).abs());
            let (with, without) = (bits(&with[24]), bits(&without[24]));
            for x in 0..18 {
                let mine = f[x / 3][x % 3] * law.unit_e / law.unit_l;
                f_off = f_off.max((with[x] - without[x] - mine).abs());
            }
        }
        at += 2 * (k + 2);
    }
    let n = places.len();
    println!(
        "Y0 (d): the pass serves it at {n} rows of the map within {e_off:.1e} kJ/mol and {f_off:.1e} kJ/mol a Å"
    );
    assert!(e_off <= 1.0e-9 && f_off <= 1.0e-8);
}

// ---------------------------------------------------------------------------------------------- (e)

#[test]
fn y0e_the_fit_is_the_trials() {
    let s = all();
    let mut m = s.m.clone();
    let n = rows(&s.map);
    if m.y_const(6) != 0.0 {
        println!("Y0 (e): the map holds the kernel's own pairs; the trial's prints are of its own: not read");
        return;
    }
    let unit = Record::read(&m.laws.bank[REC3..]).unit_e;
    let (q, walls) = (m.y_const(7), std::array::from_fn(|k| m.x_const(k as i32)));
    let energies: Vec<f64> = (0..n).map(|i| row(&s.map, i as usize)[18]).collect();
    let bound: Vec<i32> = (0..n).filter(|&i| energies[i as usize] < 0.0).collect();
    let mut lines = vec![
        ("the rate, one over bohr", m.y_const(1), 0.5, 0.0),
        ("the ridge", m.y_const(2), 1.0e-7, 0.0),
        ("a pair left out, kJ/mol", m.y_const(3) * unit, 0.433, 5.0e-4),
        ("the same at the rate 0.4", m.y_const(8 + 3).sqrt() * unit, 0.437, 5.0e-4),
        ("the same at the rate 0.8", m.y_const(8 + 27).sqrt() * unit, 0.473, 5.0e-4),
        ("the bound pairs", bound.len() as f64, 282.0, 0.0),
    ];
    let at: Vec<f64> = bound.iter().map(|&i| m.poly.work.w[EB + i as usize] * unit).collect();
    let left: Vec<f64> = bound.iter().map(|&i| m.y_left(i) * unit).collect();
    lines.push(("their error at the pairs", rms(&at), 0.197, 5.0e-4));
    lines.push(("their error left out", rms(&left), 0.319, 5.0e-4));
    // the numbers of the first pairs, read at the last walks'
    assert_eq!(m.y_fit(FIRST, s.h.get("fy336")), 0);
    let over: Vec<f64> = (FIRST..n).map(|i| left_over(&row(&s.map, i as usize), q, &walls)).collect();
    let miss: Vec<f64> = (FIRST..n).map(|i| (m.y_pair(i) - over[(i - FIRST) as usize]) * unit).collect();
    lines.push(("the last pairs read by the first's numbers", rms(&miss), 0.301, 5.0e-4));
    lines.push(("the largest miss", miss.iter().fold(0.0, |a, x| a.max(x.abs())), 1.31, 5.0e-3));
    let none: Vec<f64> =
        (FIRST..n).filter(|&i| m.y_pair(i) == 0.0).map(|i| over[(i - FIRST) as usize] * unit).collect();
    lines.push(("those with no contact inside the cut", none.len() as f64, 21.0, 0.0));
    lines.push(("the field and the walls alone there", rms(&none), 0.055, 5.0e-4));
    for (name, mine, theirs, bar) in lines {
        let print = if mine < 1.0e-3 { format!("{mine:e}") } else { format!("{mine:.4}") };
        println!("Y0 (e): {name}: {print}, the trial's {theirs}");
        assert!((mine - theirs).abs() <= bar, "{name}: {mine} against {theirs}");
    }
}
