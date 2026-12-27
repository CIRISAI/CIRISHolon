//! Z0 of S5z (`engine/kernel/briefs/THIRD.md`, brief 16): the referee's own checks of what a third water adds, read
//! before any other S5z test.
//!
//! (a) `pins5z.json` is what this referee computes, and the laws laid after law 4 leave S5y's own records; (b) every
//! fitted value is that of a QR of the rows and the ridge together; (c) the left-out errors of three triples are
//! those of a fit without each; (d) the term's force is the slope of its energy, and the pass serves both; (e) over
//! 120 waters the term is the plain sum over every triple, and what In and Out pairs change of it is that sum's
//! change; (f) the energy holds in walks at 2.5, 1.25 and 0.625 fs, and with a window the ledger does; (g) the fit is
//! as good as the trial's.
//!
//! The 18 numbers, the columns, the remainder, the scales and the sum over triples are this file's own arithmetic,
//! with the host's exponential and powers.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5z_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::fit5z::{row, NUMS};
use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::sum5::{Read, Served, Work, AT, LBANK5_BYTES, LEN, MATRIX, MOL, OFF, PHI, REC4};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{parse_map_wat, BOX, BOX_BATH, WINDOW};
use holon_kernel_ref::water5y;
use holon_kernel_ref::water5z::*;
use std::sync::OnceLock;

fn kernel_file(name: &str) -> String {
    let path = format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

/// The boot image, the law's tables, the three maps, the hashes, the Mirror after its fits, and the scripts' runs.
struct All {
    t: Table5,
    l: Table5l,
    xmap: Vec<u8>,
    ymap: Vec<u8>,
    map: Vec<u8>,
    h: Hashes,
    m: Mirror,
    runs: Vec<ZRun>,
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let t = parse_table_wat(&kernel_file("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let l = Table5l::new(&t, shape(), &dimers());
        let xmap = parse_map_wat(&kernel_file("src_s5x/9y_map5x.wat"));
        let ymap = parse_map_wat(&kernel_file("src_s5y/9r_map5y.wat"));
        let map = parse_map_wat(&kernel_file("src_s5z/9u_map5z.wat"));
        let (h, m) = hashes((&t, &l, &xmap, &ymap, &map));
        let runs = run_all((&t, &l, &xmap, &ymap, &map), &h);
        All { t, l, xmap, ymap, map, h, m, runs }
    })
}

fn rms(v: &[f64]) -> f64 {
    (v.iter().map(|x| x * x).sum::<f64>() / v.len() as f64).sqrt()
}

// ------------------------------------------------------------------------------------- the test's own arithmetic

type V = [f64; 3];
type Mol = [V; 3];

fn less(a: V, b: V) -> V {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn along(a: V, b: V) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}
fn unit(a: V) -> V {
    a.map(|x| x / along(a, a).sqrt())
}
fn normal(a: V, b: V) -> V {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

/// 1 up to `on`, 0 from `on + 2`.
fn switch(r: f64, on: f64) -> f64 {
    let x = ((r - on) / 2.0).clamp(0.0, 1.0);
    1.0 - 10.0 * x.powi(3) + 15.0 * x.powi(4) - 6.0 * x.powi(5)
}

/// What the numbers read beside the places: the rate of a contact, the charge, and the law's own shape (an arm in
/// bohr, the sine and the cosine of half the angle), by which a molecule's lines are long 1.
#[derive(Clone, Copy)]
struct Own {
    rate: f64,
    q: f64,
    arm: f64,
    sine: f64,
    cosine: f64,
}

impl Own {
    fn new(m: &mut Mirror) -> Own {
        let r = Record::read(&m.laws.bank[REC4..]);
        Own { rate: m.z_const(1), q: m.z_const(7), arm: r.oh, sine: r.sinh, cosine: r.cosh }
    }
    /// A molecule's x across its arms, y out of its plane and z along its bisector.
    fn frame(&self, m: &Mol) -> [V; 3] {
        let x = less(m[1], m[2]).map(|x| x / (2.0 * self.arm * self.sine));
        let z = [0, 1, 2].map(|c| (m[1][c] + m[2][c] - 2.0 * m[0][c]) / (2.0 * self.arm * self.cosine));
        [x, normal(z, x), z]
    }
    /// The 18 numbers that molecule `i` gathers from `j` (B4).
    fn gathers(&self, i: &Mol, j: &Mol) -> [f64; PHI] {
        let ([xi, yi, zi], [_, _, zj]) = (self.frame(i), self.frame(j));
        let mut v = [0.0; PHI];
        for (a, sign) in [(1, 1.0), (2, -1.0)] {
            // given: from i's hydrogen the contact points at j's oxygen
            let d = less(i[a], j[0]);
            let r = along(d, d).sqrt();
            let (u, s) = (unit(d), switch(r, 6.0) * (-self.rate * r).exp());
            let c = -along(less(i[a], i[0]), u) / self.arm;
            let p = along(u, zj);
            let out = -along(u, yi);
            for (k, x) in [s, s * c, s * p].into_iter().enumerate() {
                v[k] += x;
                v[8 + k] += sign * x;
            }
            v[14] += s * out;
            v[17] += sign * s * out;
            // taken: from i's oxygen the contact points at j's hydrogen
            let d = less(j[a], i[0]);
            let r = along(d, d).sqrt();
            let (u, s) = (unit(d), switch(r, 6.0) * (-self.rate * r).exp());
            let c = -along(less(j[a], j[0]), u) / self.arm;
            v[3] += s;
            v[4] += s * c;
            v[5] += s * along(u, zi);
            v[11] += s * along(u, xi);
            v[13] += s * along(u, yi);
            v[16] += s * along(u, xi) * along(u, yi);
        }
        let oo = less(i[0], j[0]);
        let r = along(oo, oo).sqrt();
        v[6] = switch(r, 8.0) * (-1.4 * (r - 5.0)).exp();
        let mut e = [0.0; 3];
        for (k, q) in [-2.0 * self.q, self.q, self.q].into_iter().enumerate() {
            let d = less(i[0], j[k]);
            (0..3).for_each(|c| e[c] += q * d[c] / along(d, d).powf(1.5));
        }
        let e = e.map(|x| x * switch(r, 12.0));
        (v[7], v[12], v[15]) = (along(e, zi), along(e, xi), along(e, yi));
        v
    }
}

/// `aᵀ C b`, `C` the matrix's 102 words, block by block.
fn form(c: &[f64], a: &[f64; PHI], b: &[f64; PHI]) -> f64 {
    let mut t = 0.0;
    for q in 0..4 {
        for m in 0..LEN[q] {
            for n in 0..LEN[q] {
                t += a[OFF[q] + m] * c[AT[q] + LEN[q] * m + n] * b[OFF[q] + n];
            }
        }
    }
    t
}

/// A pair of a scene: its two molecules, and the shift of the first's place less the second's (bohr).
type Pair = (usize, usize, [f64; 2]);

/// The plain sum over every triple: a molecule and each two of its neighbours.
fn plain(own: &Own, c: &[f64], at: &[Mol], pairs: &[Pair]) -> f64 {
    let mut near: Vec<Vec<[f64; PHI]>> = vec![Vec::new(); at.len()];
    for &(i, j, [x, y]) in pairs {
        let there = at[j].map(|s| [s[0] + x, s[1] + y, s[2]]);
        near[i].push(own.gathers(&at[i], &there));
        near[j].push(own.gathers(&there, &at[i]));
    }
    let mut e = 0.0;
    for v in &near {
        for k in 0..v.len() {
            for l in 0..k {
                e += form(c, &v[k], &v[l]);
            }
        }
    }
    e
}

/// The run of the term on a scene: `moved` a flag a pair, none where it is empty. With the slopes on every site.
fn run_of(t: &Served, at: &[Mol], pairs: &[Pair], moved: &[i32]) -> (Read, Vec<Mol>) {
    let mut w = Work::default();
    w.open(at.len());
    for (i, m) in at.iter().enumerate() {
        (0..9).for_each(|k| w.mol[MOL * i + k] = m[k / 3][k % 3]);
    }
    for (k, &(i, j, sh)) in pairs.iter().enumerate() {
        w.keep(i, j, sh, *moved.get(k).unwrap_or(&0));
    }
    let r = w.run(t, at.len());
    let slope = |i: usize| [0, 1, 2].map(|s| [0, 1, 2].map(|c| w.mol[MOL * i + 18 + 3 * s + c]));
    (r, (0..at.len()).map(slope).collect())
}

/// The three molecules of a row of the map.
fn three(map: &[u8], i: usize) -> Vec<Mol> {
    let r = row(map, i);
    (0..3).map(|m| [0, 1, 2].map(|s| [0, 1, 2].map(|c| r[9 * m + 3 * s + c]))).collect()
}
const TRIPLE: [Pair; 3] = [(0, 1, [0.0; 2]), (0, 2, [0.0; 2]), (1, 2, [0.0; 2])];

/// The matrix and what the term reads.
fn served(m: &mut Mirror) -> (Vec<f64>, Served) {
    let c = (0..MATRIX as i32).map(|j| m.z_number(j)).collect();
    (c, Served::new(&m.sum.tab, [0.0; 6], f64::exp))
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

/// The fit's system at the kernel's own rate and ridge: the triples' columns, their scales, the bending's part of
/// each third, the rows with the ridge's under them, and the remainders.
struct System {
    v: Vec<[f64; NUMS]>,
    s: [f64; NUMS],
    bent: Vec<f64>,
    a: Vec<[f64; NUMS]>,
    b: Vec<f64>,
}

fn system(m: &mut Mirror, map: &[u8]) -> System {
    let (n, own, ridge) = (rows(map) as usize, Own::new(m), m.z_const(2));
    let alpha = [33, 34, 35].map(|k| m.z_const(k));
    let (mut v, mut bent) = (Vec::new(), Vec::new());
    for i in 0..n {
        let at = three(map, i);
        let lots: Vec<_> = [(0, 1, 2), (1, 0, 2), (2, 0, 1)]
            .iter()
            .map(|&(k, a, b)| (own.gathers(&at[k], &at[a]), own.gathers(&at[k], &at[b])))
            .collect();
        let both = |f: &dyn Fn(&[f64; PHI], &[f64; PHI]) -> f64| lots.iter().map(|(a, b)| f(a, b)).sum::<f64>();
        bent.push(-both(&|a, b| alpha[0] * a[12] * b[12] + alpha[1] * a[15] * b[15] + alpha[2] * a[7] * b[7]));
        let (mut row, mut j) = ([0.0; NUMS], 0);
        for q in 0..4 {
            for m in OFF[q]..OFF[q] + LEN[q] {
                for n in m..OFF[q] + LEN[q] {
                    if m == n && [7, 12, 15].contains(&m) {
                        continue;
                    }
                    row[j] = both(&|a, b| if m == n { a[m] * b[m] } else { a[m] * b[n] + a[n] * b[m] });
                    j += 1;
                }
            }
        }
        assert_eq!(j, NUMS);
        v.push(row);
    }
    let s = std::array::from_fn(|j| 1.0 / rms(&v.iter().map(|v| v[j]).collect::<Vec<_>>()));
    let mut a: Vec<[f64; NUMS]> = v.iter().map(|v| std::array::from_fn(|j| v[j] * s[j])).collect();
    let mut b: Vec<f64> = (0..n).map(|i| row(map, i)[27] - bent[i]).collect();
    for j in 0..NUMS {
        a.push(std::array::from_fn(|c| if c == j { (ridge * n as f64).sqrt() } else { 0.0 }));
        b.push(0.0);
    }
    System { v, s, bent, a, b }
}

// ---------------------------------------------------------------------------------------------- (a)

#[test]
fn z0a_the_pins_are_what_this_referee_computes() {
    if cfg!(debug_assertions) {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let s = all();
    let field = |name: &str| fields().iter().position(|x| *x == name).expect("a field");
    // the eight codes of B6 and B7, and none
    let refuse = &s.runs[4].recs;
    let codes: std::collections::BTreeSet<_> = refuse.iter().map(|r| format!("{:?}", r[field("z_why")])).collect();
    assert_eq!(codes.len(), 9, "0 and the eight codes: {codes:?}");
    // laws 3 to 0 after law 4 leave S5y's own records of its `back`
    let (h, _) = water5y::hashes((&s.t, &s.l, &s.xmap, &s.ymap));
    let theirs = water5y::run("back", (&s.t, &s.l, &s.xmap, &s.ymap), &h).recs;
    let mine = &s.runs[3].recs;
    // S5y's opens with its boot, its reset and its two fits
    let same = theirs.len() - 4;
    for (a, b) in mine.iter().rev().zip(theirs.iter().rev()).take(same) {
        assert_eq!(a[..Y_CELLS], b[..Y_CELLS], "a law laid after law 4 is not S5y's");
    }
    let pins = pins_json(&s.h, &s.m, &s.ymap, &s.map, &s.runs);
    assert!(kernel_file("pins5z.json") == pins, "pins5z.json is not what this referee computes");
    let n: usize = s.runs.iter().map(|r| r.recs.len()).sum();
    println!("Z0 (a): pins5z.json is what this referee computes, {n} records; {same} after law 4 are S5y's own");
}

// ---------------------------------------------------------------------------------------------- (b) and (c)

#[test]
fn z0b_the_fit_is_a_second_arithmetics() {
    let s = all();
    let mut m = s.m.clone();
    let sys = system(&mut m, &s.map);
    let x = least(sys.a.clone(), sys.b.clone());
    let mut most = 0.0f64;
    for (i, v) in sys.v.iter().enumerate() {
        let theirs = sys.bent[i] + (0..NUMS).map(|j| v[j] * sys.s[j] * x[j]).sum::<f64>();
        most = most.max((m.z_triple(i as i32) - theirs).abs());
    }
    println!("Z0 (b): the {} fitted values are the QR's within {most:.1e} hartree", sys.v.len());
    assert!(most <= 1.0e-9);
}

#[test]
fn z0c_three_triples_left_out() {
    let s = all();
    let mut m = s.m.clone();
    let sys = system(&mut m, &s.map);
    // the first, one of the liquid's, one of the ice's
    for i in [0usize, 200, 340] {
        let (mut a, mut b) = (sys.a.clone(), sys.b.clone());
        let (z, y) = (a.remove(i), b.remove(i));
        let x = least(a, b);
        let theirs = (0..NUMS).map(|j| z[j] * x[j]).sum::<f64>() - y;
        let mine = m.z_left(i as i32);
        println!("Z0 (c): triple {i} left out is off by {mine:.10e} hartree, by {theirs:.10e} in a fit without it");
        assert!((mine - theirs).abs() <= 1.0e-9);
    }
}

// ---------------------------------------------------------------------------------------------- (d)

/// The slope of a scene's plain sum at one coordinate, from four places about it.
fn slope_at(own: &Own, c: &[f64], at: &mut [Mol], pairs: &[Pair], (i, s, x): (usize, usize, usize)) -> f64 {
    let (here, step) = (at[i][s][x], 1.0e-3);
    let mut away = |k: f64| {
        at[i][s][x] = here + k * step;
        plain(own, c, at, pairs)
    };
    let g = (8.0 * (away(1.0) - away(-1.0)) - (away(2.0) - away(-2.0))) / (12.0 * step);
    at[i][s][x] = here;
    g
}

#[test]
fn z0d_the_force_is_the_slope_and_the_pass_serves_both() {
    let s = all();
    let mut m = s.m.clone();
    let own = Own::new(&mut m);
    let (c, t) = served(&mut m);
    let law = Record::read(&m.laws.bank[REC4..]);
    let bits = |c: &Cell| match c {
        Cell::Bits(x) => vec![f64::from_bits(*x)],
        Cell::Row(v) => v.iter().map(|x| f64::from_bits(*x)).collect(),
        other => panic!("{other:?} is no double"),
    };
    let field = |name: &str| fields().iter().position(|x| *x == name).expect("a field");
    let (energy, forces) = (field("m_e_pot"), field("z_forces"));
    let places: Vec<usize> = (0..rows(&s.map) as usize).step_by(EVERY).collect();
    let n = places.len();
    let (mut off, mut slope, mut sum, mut top) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let (mut e_off, mut f_off) = (0.0f64, 0.0f64);
    let recs = &s.runs[1].recs;
    assert_eq!(recs.len(), 5 + 2 * (2 + n));
    for (g, &i) in places.iter().enumerate() {
        let mut at = three(&s.map, i);
        let (r, mine) = run_of(&t, &at, &TRIPLE, &[]);
        off = off.max((r.e - plain(&own, &c, &at, &TRIPLE)).abs());
        let mut sizes = 0.0;
        for x in 0..27 {
            let (mol, site, axis) = (x / 9, (x / 3) % 3, x % 3);
            let theirs = slope_at(&own, &c, &mut at, &TRIPLE, (mol, site, axis));
            let got = mine[mol][site][axis];
            slope = slope.max((got - theirs).abs());
            top = top.max(got.abs());
            sizes += got.abs();
        }
        for axis in 0..3 {
            sum = sum.max(mine.iter().flatten().map(|v| v[axis]).sum::<f64>().abs());
        }
        assert!(r.size >= sizes * (1.0 - 1.0e-12), "the sum of sizes {:e} is under the slopes' {sizes:e}", r.size);
        // the pass on the same row, with the term less without it, in the window's units: after the five calls
        // of the opening, a boot and a law stand before each lot
        let (with, without) = (&recs[7 + g], &recs[7 + n + 2 + g]);
        e_off = e_off.max((bits(&with[energy])[0] - bits(&without[energy])[0] - r.e * law.unit_e).abs());
        let (with, without) = (bits(&with[forces]), bits(&without[forces]));
        for x in 0..27 {
            let f = -mine[x / 9][(x / 3) % 3][x % 3] * law.unit_e / law.unit_l;
            f_off = f_off.max((with[x] - without[x] - f).abs());
        }
    }
    println!("Z0 (d): at {n} rows of the map the term is the test's own within {off:.1e} hartree; its force is the");
    println!("Z0 (d): slope within {slope:.1e} hartree a bohr of {top:.1e}; the nine forces sum to {sum:.1e}");
    println!("Z0 (d): the pass serves it within {e_off:.1e} kJ/mol and {f_off:.1e} kJ/mol a Å");
    assert!(off <= 1.0e-12 && slope <= 1.0e-9 && sum <= 1.0e-13);
    assert!(e_off <= 1.0e-9 && f_off <= 1.0e-8);
}

// ---------------------------------------------------------------------------------------------- (e)

/// The bench's 120 waters under law `k`, walked in the bath.
fn walked(k: i32, steps: i32) -> Mirror {
    let s = all();
    walked_on(s.m.clone(), k, s.h.get(if k == 4 { "lf4" } else { "lf3" }), steps)
}

/// The same on a Mirror whose record of the law has the hash `named`.
fn walked_on(mut m: Mirror, k: i32, named: u64, steps: i32) -> Mirror {
    let s = all();
    assert_eq!(m.z_law(k, 0, named), 0);
    let (nz, side, rise, head) = BOX;
    assert_eq!(m.k_column(nz, side, rise, head, s.h.get("fnv")), 1);
    m.m_set_bath(1, BOX_BATH.0, BOX_BATH.1);
    m.k_hold(1);
    assert_eq!(m.k_steps(steps), 0);
    m
}

/// The places of a scene (bohr), and by the test's own reading its pairs under 14 bohr, across the sides.
fn scene(m: &Mirror, unit: f64) -> (Vec<Mol>, Vec<Pair>) {
    let n = m.m_n() as usize;
    let side = m.m_side() / unit;
    let r = m.r5();
    let at: Vec<Mol> = (0..n).map(|i| [0, 1, 2].map(|s| r[3 * i + s].map(|x| x / unit))).collect();
    let mut pairs = Vec::new();
    for i in 0..n {
        for j in i + 1..n {
            let d = less(at[i][0], at[j][0]);
            let sh = [0, 1].map(|c| side * (d[c] / side).round());
            if along([d[0] - sh[0], d[1] - sh[1], d[2]], [d[0] - sh[0], d[1] - sh[1], d[2]]) < 196.0 {
                pairs.push((i, j, sh));
            }
        }
    }
    (at, pairs)
}

#[test]
fn z0e_the_plain_sum_over_every_triple() {
    let mut m = walked(4, 160);
    let own = Own::new(&mut m);
    let (c, t) = served(&mut m);
    let law = Record::read(&m.laws.bank[REC4..]);
    let (mut at, pairs) = scene(&m, law.unit_l);
    let n = at.len();
    let theirs = plain(&own, &c, &at, &pairs);
    let (r, mine) = run_of(&t, &at, &pairs, &[]);
    let pass = m.z_energy() / law.unit_e;
    assert_eq!((n, m.z_kept(0) as usize), (120, pairs.len()));
    println!("Z0 (e): {n} waters, {} pairs: the pass {pass:.12} hartree, the run off by", pairs.len());
    println!("Z0 (e): {:.1e} and the plain sum by {:.1e}", r.e - pass, theirs - pass);
    assert!((r.e - pass).abs() <= 1.0e-10 && (theirs - pass).abs() <= 1.0e-10);
    let mut slope = 0.0f64;
    for k in 0..45 {
        let place = ((37 * k) % n, k % 3, (k / 3) % 3);
        let g = slope_at(&own, &c, &mut at, &pairs, place);
        slope = slope.max((mine[place.0][place.1][place.2] - g).abs());
    }
    println!("Z0 (e): the force at 45 coordinates is the plain sum's slope within {slope:.1e} hartree a bohr");
    assert!(slope <= 1.0e-8);
    // In and Out pairs, every fifth and every seventh: an Out pair joins no sum, and an In pair joined none before
    let moved: Vec<i32> = (0..pairs.len()).map(|k| if k % 5 == 0 { 4 } else if k % 7 == 0 { 8 } else { 0 }).collect();
    let without = |flag: i32| -> Vec<Pair> {
        pairs.iter().zip(&moved).filter(|(_, m)| **m != flag).map(|(p, _)| *p).collect()
    };
    let (now, was) = (plain(&own, &c, &at, &without(8)), plain(&own, &c, &at, &without(4)));
    let (r, _) = run_of(&t, &at, &pairs, &moved);
    let (off, part, change) = ((r.e - now).abs(), r.moved, (r.moved - (now - was)).abs());
    println!("Z0 (e): with In and Out pairs the energy is the sum without the Out ones within {off:.1e} hartree,");
    println!("Z0 (e): and the ledger's part, {part:.6}, is the sum's change within {change:.1e}");
    assert!(off <= 1.0e-10 && change <= 1.0e-10);
}

// ---------------------------------------------------------------------------------------------- (f)

/// Two picoseconds free at a step from a walked state, a molecule's: the least-squares slope of the energy (kJ/mol a
/// ps), the rms of the energy about it, and the last temperature.
fn free(m: &Mirror, dt: f64) -> (f64, f64, f64) {
    let mut m = m.clone();
    let n = f64::from(m.m_n());
    let every = 0.02;
    let v: Vec<f64> = (0..100)
        .map(|_| {
            // a bath whose time is without end scales by 1
            m.m_run(dt, 1.0e300, (every / dt).round() as i32);
            m.m_energy() / n
        })
        .collect();
    let (mid, mean) = (49.5, v.iter().sum::<f64>() / 100.0);
    let up: f64 = v.iter().enumerate().map(|(i, x)| (i as f64 - mid) * (x - mean)).sum();
    let slope = up / (0..100).map(|i| (i as f64 - mid).powi(2)).sum::<f64>();
    let about: Vec<f64> = v.iter().enumerate().map(|(i, x)| x - mean - slope * (i as f64 - mid)).collect();
    (slope / every, rms(&about), m.m_temp())
}

#[test]
fn z0f_the_energy_holds() {
    if cfg!(debug_assertions) {
        println!("a walk is the release build's: not read under debug");
        return;
    }
    all();
    let walks = std::thread::scope(|s| {
        let runs = [3, 4].map(|k| {
            s.spawn(move || {
                let m = walked(k, 1600);
                [1.0, 2.0, 4.0].map(|q| free(&m, m.dt5() / q))
            })
        });
        runs.map(|r| r.join().expect("a walk"))
    });
    for (k, walk) in [3, 4].iter().zip(&walks) {
        println!("Z0 (f): law {k}, 120 waters, 4 ps bathed and 2 ps free, at 2.5, 1.25 and 0.625 fs: the energy");
        for (slope, about, warm) in walk {
            println!("Z0 (f):   {slope:.2e} kJ/mol a molecule a ps, {about:.2e} rms about it, {warm:.0} K after");
        }
    }
    // a slope of 100 readings a frame of 2 ps has the error `noise sqrt(12 / 100) / 2`, and it stays under two; each
    // half step takes the energy's own noise to 0.65 or under; law 4's noise is no more than three times law 3's
    for walk in &walks {
        for (slope, about, _) in walk {
            assert!(slope.abs() <= 2.0 * about * (12.0f64 / 100.0).sqrt() / 2.0);
        }
        assert!(walk[1].1 <= 0.65 * walk[0].1 && walk[2].1 <= 0.65 * walk[1].1);
    }
    assert!(walks[1][0].1 <= 3.0 * walks[0][0].1);
}

/// The window takes molecules in and lets them out, and the ledger's work is what their pairs and their triples cost:
/// the energy less the work stays. At half the law's step, laid in the record: at the step itself a molecule let in
/// beside another's place meets forces that a step of 2.5 fs does not follow, under law 3 as under law 4.
#[test]
fn z0f_the_window_keeps_its_ledger() {
    if cfg!(debug_assertions) {
        println!("a walk is the release build's: not read under debug");
        return;
    }
    let s = all();
    let mut m = s.m.clone();
    let dt = f64::from_le_bytes(m.laws.bank[REC4 + 48..][..8].try_into().unwrap()) / 2.0;
    m.laws.bank[REC4 + 48..][..8].copy_from_slice(&dt.to_le_bytes());
    let named = fnv_bytes(&m.laws.bank[REC4..LBANK5_BYTES]);
    let mut m = walked_on(m, 4, named, 3200);
    m.m_set_bath(0, BOX_BATH.0, BOX_BATH.1);
    let [x, y, z, half] = WINDOW;
    m.m_set_frame(x, y, z, half);
    let v: Vec<f64> = (0..80)
        .map(|_| {
            m.m_frame(2);
            m.m_energy() - m.m_work()
        })
        .collect();
    let stray = v.iter().fold(0.0f64, |a, x| a.max((x - v[0]).abs())) / f64::from(m.m_n());
    let (moves, work) = (m.m_transitions(), m.m_work());
    println!("Z0 (f): with a window, 1.6 ps at {dt} ps a step, {moves} transitions, a work of {work:.0} kJ/mol:");
    println!("Z0 (f): the energy less the work strays by {stray:.3} kJ/mol a molecule");
    // the count asks only that the window is crossed: a denser liquid crosses it less often in the same time
    assert!(moves > 50 && stray <= 0.25);
}

// ---------------------------------------------------------------------------------------------- (g)

/// The rows of the first map, which stand first in every map.
const FIRST_MAP: i32 = 360;

#[test]
fn z0g_the_fit_is_as_good_as_the_trials() {
    let s = all();
    let mut m = s.m.clone();
    let unit = Record::read(&m.laws.bank[REC4..]).unit_e;
    let n = rows(&s.map);
    let whole = rms(&(0..n).map(|i| m.z_left(i)).collect::<Vec<_>>()) * unit;
    let thirds = rms(&(0..n).map(|i| row(&s.map, i as usize)[27]).collect::<Vec<_>>()) * unit;
    assert!((whole - m.z_const(3) * unit).abs() <= 1.0e-9 && (thirds - m.z_const(36) * unit).abs() <= 1.0e-9);
    assert_eq!(m.z_fit(FIRST, s.h.get("fz300")), 0);
    // the first map, law 3's liquid and ice, is what the trial fitted: its first 300 rows and the 60 past them
    let left = m.z_const(3) * unit;
    let miss: Vec<f64> =
        (FIRST..FIRST_MAP).map(|i| (m.z_triple(i) - row(&s.map, i as usize)[27]) * unit).collect();
    let miss = rms(&miss);
    let source = m.z_const(6);
    println!("Z0 (g): {n} triples of source {source}: {thirds:.3} kJ/mol rms; one left out {whole:.3}");
    println!("Z0 (g): the first map's first {FIRST}: one left out {left:.3}, the trial's 0.26; they read its last");
    println!("Z0 (g): {} within {miss:.3}", FIRST_MAP - FIRST);
    assert!(left <= 0.30 && miss <= 0.61);
}
